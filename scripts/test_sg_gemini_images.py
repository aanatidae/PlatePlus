"""Select validation images recognized by the configured Gemini upload fallback."""
import asyncio
import csv
import json
import os
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from dotenv import load_dotenv
from app.core.settings import Settings
from app.services.detection.gemini_fallback import GeminiFallback, GooglePlateProvider
from app.services.detection.webcam_processor import ProcessedFrame

SOURCE = ROOT / "SG License Plate.v2i.yolo26" / "valid" / "images"
DEST = ROOT / "SG License Plate.v2i.yolo26" / "gemini_detectable_sg"
REPORT = DEST / "results.jsonl"


class QuotaAwareProvider(GooglePlateProvider):
    daily_exhausted = False

    async def recognize(self, image, local_text, overlap):
        try:
            return await super().recognize(image, local_text, overlap)
        except Exception as error:
            # Read only structured quota IDs; never expose provider exception text or credentials.
            info = getattr(error, "details", {})
            if isinstance(info, dict):
                for detail in info.get("error", info).get("details", []):
                    for violation in detail.get("violations", []):
                        if "PerDay" in violation.get("quotaId", ""):
                            self.daily_exhausted = True
            raise


async def main():
    # Explicitly check resolved move boundaries before changing any files.
    assert SOURCE.resolve().is_relative_to(ROOT.resolve())
    assert DEST.resolve().is_relative_to(ROOT.resolve())
    load_dotenv(ROOT / ".env", override=False)
    settings = Settings(_env_file=ROOT / ".env")
    if not settings.enable_gemini_fallback or not os.environ.get("GEMINI_API_KEY"):
        raise RuntimeError("Gemini fallback must be enabled with a configured key")
    DEST.mkdir(exist_ok=True)
    previous = [json.loads(line) for line in REPORT.read_text().splitlines()] if REPORT.exists() else []
    tested = {row["filename"] for row in previous if "HTTP 429" not in row["message"]}
    selected = sum(row["selected"] for row in previous)
    files = iter(sorted(p for p in SOURCE.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png"} and p.name not in tested))
    completed = len(previous)
    provider = QuotaAwareProvider(settings)
    service = GeminiFallback(settings, provider)
    print(json.dumps({"model": settings.gemini_model, "timeout": settings.gemini_timeout_seconds,
                      "previously_selected": selected}), flush=True)

    async def worker():
        nonlocal selected, completed
        while selected < 30:
            path = next(files, None)
            if path is None:
                return
            start = time.monotonic()
            for attempt in range(4):
                result = await service.resolve(ProcessedFrame("no_plate_detected", "Test upload"), path.read_bytes())
                if provider.daily_exhausted:
                    print("Daily Gemini quota exhausted; resume after reset or quota increase.", flush=True)
                    return
                if "HTTP 429" not in result.message:
                    break
                print(json.dumps({"rate_limited": path.name, "retry_in_seconds": 60, "attempt": attempt + 1}), flush=True)
                if attempt < 3:
                    await asyncio.sleep(60)
            if "HTTP 429" in result.message:
                print("Quota still unavailable after three waits; stopping.", flush=True)
                return
            passed = result.fallback_status == "gemini_resolved" and result.plate_origin == "singaporean"
            chosen = passed and selected < 30
            row = {"filename": path.name, "selected": chosen, "validated_singaporean": passed,
                   "plate": result.plate_text, "origin": result.plate_origin,
                   "status": result.fallback_status, "message": result.message,
                   "seconds": round(time.monotonic() - start, 2), "model": settings.gemini_model,
                   "timeout_seconds": settings.gemini_timeout_seconds, "input": "full_image"}
            if chosen:
                destination = DEST / path.name
                if destination.exists():
                    raise RuntimeError("Destination already exists: " + path.name)
                path.rename(destination)
                selected += 1
                label = SOURCE.parent / "labels" / (path.stem + ".txt")
                if label.exists():
                    labels = DEST / "labels"
                    labels.mkdir(exist_ok=True)
                    import shutil
                    shutil.copy2(label, labels / label.name)
            with REPORT.open("a", encoding="utf-8") as handle:
                handle.write(json.dumps(row) + "\n")
            completed += 1
            print(json.dumps({"tested": completed, "selected": selected, "status": result.fallback_status,
                              "filename": path.name, "plate": result.plate_text}), flush=True)
            await asyncio.sleep(15)

    await worker()
    rows = [json.loads(line) for line in REPORT.read_text().splitlines()] if REPORT.exists() else []
    for filename, entries in (("results.csv", rows), ("selected.csv", [r for r in rows if r["selected"]])):
        with (DEST / filename).open("w", encoding="utf-8-sig", newline="") as handle:
            writer = csv.DictWriter(handle, fieldnames=list(rows[0]) if rows else ["filename"])
            writer.writeheader()
            writer.writerows(entries)
    (DEST / "README.txt").write_text(
        f"Selected {selected} images after {completed} tests using {settings.gemini_model}, "
        f"{settings.gemini_timeout_seconds:g}s timeout and the application's Gemini fallback validation.\n"
        "Inputs were full images, resized/re-encoded by the fallback; local YOLO/OCR was not run.\n"
        "Images were moved from valid/images. Corresponding labels were copied into labels/; originals remain.\n"
        "results.jsonl contains all tested outcomes. Results are model judgments, not independently verified ground truth.\n"
        "A successful test does not guarantee future requests will succeed or that a simulated payment is eligible.\n",
        encoding="utf-8")
    print(f"DONE: {selected} selected / {completed} tested", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
