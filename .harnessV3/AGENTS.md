# PlatePlus `.harnessV3` Agent Instructions

## Normal-location traffic freshness — 2026-11-02

Current work branch: `codex/fix-stale-ldp-telemetry`; main remains unchanged.
Normal live telemetry must not be pinned forever by historical traffic. Use the
shared `traffic.current.fresh_traffic_record` selection: timestamps within the last
two minutes, inclusive, and never future-dated. Otherwise use the current location's
minute-bucketed Malaysia-time profile and disclose fallback/mixed provenance.
Explicit pricing-policy propagation uses the same fresh/profile choice and does
not link a new price to an expired traffic record. This supersedes older guidance
that any persisted normal reading always outranks the current profile. Preserve
stored traffic/prices and separate pricing_category; do not enable the scheduler,
force all locations into one category or send profile traffic to Simulator.

LDP's old 24% record was from 2026-10-06 Malaysia time; live verification now shows
76.67%/high at 17:10 on 2026-11-02 with its original history and RM2 recorded toll
unchanged. 134 unit and 43 relevant PostgreSQL cases passed. The local API was
restarted; feed and scheduler stayed disabled/paused. See `docs/V3_STALE_TRAFFIC_FIX.md`.

## Bounded local inference and upload recovery — 2026-11-01

Never execute YOLO/PaddleOCR synchronously on an async API event loop. Local webcam
and upload inference now run through one cached, serialized child process, called
from a thread. `LOCAL_INFERENCE_TIMEOUT_SECONDS` defaults to 60 (range 1–120).
Terminate/reap a hung worker and lazily replace it on retry; native work must not
queue without bounds or continue into pricing/payment after timeout. The worker
has no database/provider/payment access and retains no image files. API shutdown
closes it. Optional Gemini remains parent-side, upload-only and separately bounded.

Uploads also have a 150-second browser transport deadline, cancellation/stale-result
guards and safe retry identity. Preserve an uncertain event's content hash/random
key in sessionStorage through refresh; never persist image bytes or filenames.
Clear that identity only after a complete successful HTTP response. Live local
recognition completed in 12.31s while 23 health/location probes stayed responsive
(max combined 94ms); replay returned in 78ms. Browser timeout/refresh/retry checks,
128 unit tests, relevant PostgreSQL tests, 114 frontend tests and build passed.
The wedged local API was replaced and its previously started feed restored.
See `docs/V3_UPLOAD_RECOVERY.md`; physical webcam remains deferred.

## Stable map viewport and continuous roads — 2026-11-01

Overview's map has a bounded responsive height independent of the selected-location
panel, including long upload outcomes. `network-map.css` owns that viewport and road
presentation. All four schematic routes extend beyond and are clipped to the Selangor
outline; do not restore floating road fragments or arbitrary interior endpoints.
Keep layered pavement/edges/dashed markings, readable HTML route labels, existing
location selection and the not-to-scale boundary. Desktop/laptop/tablet/mobile
mock-upload checks confirm unchanged map size, fitted marker containment and two
outline crossings per road. 110 frontend tests and build passed. No real inference,
external image transmission or backend change was needed for this UI task. See
`docs/V3_MAP_LAYOUT.md`.

## Traffic status versus recorded pricing band — 2026-11-01

Normal-location live `congestion_category` is derived from the displayed congestion
percentage and current configured ranges. Never overwrite traffic status with a
stored TollPrice category. `pricing_category` separately exposes the recorded price
band; Why this price? uses it and explains a mismatch without changing the toll.
This supersedes earlier normal-telemetry guidance coupling status to stored prices.
NPE's mixed telemetry reproduced ~33.5%/high before the fix and ~33.5%/moderate
afterwards, retaining RM5.60/high only for pricing. 121 backend unit, 17 targeted
PostgreSQL and 110 frontend tests plus build/Ruff passed. Local API restarted and
the prior running feed state restored; no reset, policy edit or hardware test.
See `docs/V3_CONGESTION_LABEL_FIX.md`.

## Simulator event pricing — 2026-10-09

Simulator congestion repricing and foreign-vehicle charging are independent:
active accepted crossings -> congestion -> dynamic toll; origin -> foreign charge;
final simulated total = dynamic toll + foreign charge. Prepare the active-window
count + incoming crossing before payment and pass the exact persisted/reused price
ID. Dedicated webcam_crossing/webcam_crossing_expiry contexts skip normal traffic
interval/hysteresis holds but preserve floor/cap; do not globally disable guards.
Canonical live Simulator reads persist only changed amount/band expiry transitions,
not duplicate prices per poll or generated traffic. Serialize per-plaza decisions.
Policy changes still reprice the actual window. Earlier held-Simulator-band guidance
is superseded. 232 backend (118 unit/114 PostgreSQL), 109 UI tests and build pass.
No fee edit, Gemini request, hardware test, commit/push or main/legacy change. See
docs/V3_SIMULATOR_EVENT_REPRICING.md for exact root cause and verification.

## Optional external upload fallback — 2026-10-09

Live-setup follow-up: user installed SDK 2.29.0 and privately enabled/configured
Gemini. Fixed provider HTTP 400 by using response_json_schema with the same strict
Pydantic schema. Central/default/private model now gemini-3.5-flash: text-only probe
passed; 3.8 returned 503, 2.5 returned 404. API restarted only; no images transmitted
in diagnostics. Only allowlisted provider HTTP codes appear in safe errors. 39
mocked schema/payment tests and Ruff pass. See docs/GEMINI_FALLBACK.md. Earlier
activation-pending/no-live-call statements below describe the original implementation.

The user explicitly authorized an opt-in Gemini multimodal upload fallback. This
supersedes uploaded-image local-only statements below only when fallback is enabled
and invoked. YOLO/PaddleOCR remains primary. Backend `google-genai` only; default
ENABLE_GEMINI_FALLBACK=false; GEMINI_API_KEY stays in backend environment/private
ignored root .env and never in frontend/source/logs/responses. No live Gemini call,
SDK installation, development migration, API restart, commit or push was performed.
Webcam is still exclusively local; no frame invokes Gemini. Do not enable external
processing or upload evaluation datasets silently. Describe the Google egress and
separate provider retention honestly. Model metrics remain local-model evidence.

Unread/no-plate or overlapping supported-origin uploads can invoke one bounded
15-second request (configurable 1–30 seconds, no retry). Structured high-confidence
output passes local format/country/text-consistency validation and is revalidated
by payment. Other-foreign acceptance is initially modern UK format with matching
declared synthetic country; unsupported countries fail safely. MY adds zero; SG
and accepted other-foreign origin add the configured separate charge after the
dynamic toll. Existing account, balance, ledger, refund, location and idempotency
rules remain mandatory. Completed upload replay skips local/provider inference.
Migration 20261009_0015 adds safe audit fields, nullable detector confidence and
other-foreign constraints; existing history is preserved. Update/activate only
after installing the declared dependency and applying the migration with approval.
See docs/GEMINI_FALLBACK.md and TODOLIST section AC for verification and limits.

## Simulator upload runtime recovery — 2026-10-09

Final outcome: user approved Microsoft x64 Visual C++ v14 runtime installation.
Microsoft-signed installer installed 14.51.36247.0 and system VCOMP140.DLL; exit 3010
reports reboot required, no reboot performed. Fresh Paddle import and actual upload
now pass with the original failing API PATH and no Codex DLL paths/preload. Restarted
only the existing API with its original environment. Existing ambiguous fixture/key
returns HTTP 200/CORS, correct OCR, unknown origin, duplicate RM0.00 rejection; no
new debit. Setup prerequisite documented. This supersedes the unresolved note below.

Follow-up supersedes the recovery claim below: normal-launcher OCR still fails
because **VCOMP140.DLL**, required by Paddle's mkldnn.dll, is missing from normal
64-bit runtime resolution. Codex's extra inherited PATH masked it in the successful
API check. Fresh process with the failing API PATH reproduces failure; preloading
only Codex's existing VCOMP140 DLL fixes import with identical PATH. No DLL copied
or installed at that diagnostic stage. Microsoft x64 Visual C++ v14 runtime approval,
installation and normal-launcher upload verification were subsequently completed above.

Simulator uploads were reaching the local API but failing during Paddle native DLL
loading, producing unhandled HTTP 500 and browser NetworkError. The OCR adapter now
retains Windows Paddle DLL search handles and explicitly loads Torch/Paddle; shared
inference failures become readable HTTP 503 before any payment. Only the existing API
was restarted. A real cached fictional ambiguous-plate upload returned HTTP 200 with
CORS, unknown origin and RM0.00; no successful debit. Backend unit 90 and ML 49 tests
passed. Fresh initialization also worked before the patch, so the exact old-process
DLL resolution cause remains unproven. No install/download/training, database reset,
physical camera test, commit/push or deployment. See `docs/V3_UPLOAD_RUNTIME_FIX.md`.

## 1. Authority and Purpose

This folder is the authoritative Codex guidance for the current PlatePlus capstone hardening phase.

Instruction order:

1. The user's latest explicit request.
2. `.harnessV3/AGENTS.md`
3. `.harnessV3/PLAN.md`
4. `.harnessV3/TODOLIST.md`
5. Current repository code and tests.
6. Older `.harnessV2/` and `.harness/` files as historical context only.

Do not silently restore requirements that the user has explicitly removed from the product. In particular, the administrator UI remains intentionally simplified to three top-level pages unless the user explicitly changes that decision.

Repository:

- GitHub: `https://github.com/aanatidae/PlatePlus`
- Stable branch: `main`
- Repository state audited for this V3 harness: `main` at commit `d2c5c9e61b0ab2f8ca555768f62571e641c03e63`
- Formal project title: **PlatePlus: AI-Powered Automatic License Plate Recognition and Dynamic Toll Management System**

The current phase is not a rebuild. It is a proposal-alignment, capstone-hardening, and final-integration phase.

## 2. Git and Change-Control Rules

- Keep `main` stable.
- Prefer a feature branch for substantial V3 work. The active V3 branch is `feature/sgimplementation`.
- Do not commit, push, merge, open a pull request, tag, release, or modify `main` unless the user explicitly approves it.
- Never use Codex, ChatGPT, AI, bot, or automation identities as Git authors, committers, or co-authors.
- Do not commit trained model binaries or other intentionally Git-ignored local assets.
- Keep commits focused if/when the user later approves commits.
- Update `.harnessV3` when the implementation state materially changes.
- Do not modify legacy `.harness/` or `.harnessV2/` unless the user explicitly asks.

## 3. Current Implemented Baseline

Treat the following as already implemented unless repository inspection proves otherwise.

### ALPR

- One-class YOLO11 car-plate detection.
- Plate crop extraction.
- PaddleOCR recognition.
- Uppercase/alphanumeric normalization.
- Malaysian-style plate plausibility checks and constrained OCR-confusion correction.
- Detection/OCR confidence gates.
- Safe handling of unknown vehicles and low-confidence recognition.
- Duplicate/idempotency protection.
- Local laptop-webcam inference.
- Local still-image upload through the same Simulator Toll Plaza workflow.
- Uploaded image source tagging as `uploaded_image`.
- Webcam source tagging as `webcam_alpr`.
- Raw local webcam frames, uploaded images, and plate crops remain ephemeral by default.
- A separate deterministic plate-origin stage now runs after OCR normalization and confidence gates. It returns `malaysian`, `singaporean`, or `unknown`; overlapping supported shapes fail safely. Its outcome and reason are persisted on detection records by migration `20261002_0012`.
- Singaporean-pattern plates can create a successful simulated deduction only when an active synthetic vehicle has matching `singaporean` registration origin and the separately persisted foreign-charge setting is available. The dynamic toll and foreign charge are stored separately; the final amount is debited once.

### Simulator Toll Plaza

- Special local-ALPR-only toll location.
- Accepts laptop webcam and uploaded still images.
- Generated network traffic must never be sent to Simulator Toll Plaza.
- Capacity is 10 active crossings.
- Accepted crossings contribute to live congestion for a rolling 60-second window.
- Congestion is derived from active crossings and capped at 100%.
- Average speed remains unavailable rather than fabricated.
- Accepted crossings can create detection records, simulated transactions, traffic state, and dynamic pricing.
- Normal generated network traffic remains separate.

### Traffic and Dynamic Pricing

- Location-aware `toll_locations`.
- Per-location `base_toll`.
- Per-location traffic profile and capacity.
- Malaysia-time simulated demand profiles.
- Percentage-first congestion calculation.
- Four congestion bands: Normal, Moderate, Peak Hour, Severe.
- Rule-based dynamic pricing.
- Dynamic price calculation is based on the location base toll and congestion multiplier.
- Configurable minimum toll, maximum multiplier, minimum price-change interval, and hysteresis.
- Persisted traffic and price history.
- Network-wide and selected-location telemetry.
- Prediction remains isolated from live Overview state.

### Payment and Persistence

- V3 I completed on 2026-10-07 at migration `20261007_0014`: normal network LDP/AKLEH/NPE/Grand Saga, separate Simulator, preserved retired-highway history, updated map/Prediction/selectors and daily profiles. Verification passed: 127 backend tests (73 unit, 54 PostgreSQL integration), 35 ML tests, 60 frontend tests, and production build. Local demo database is upgraded and repeated seed succeeded; history counts remained unchanged. Downgrade is refused if new highways have linked history. Browser preview and physical webcam verification were not performed.

- V3 G/H verified on 2026-10-06: fresh and populated-V2-upgraded databases converge at `20261002_0013`; Simulator webcam/upload history retains ownership and links. Full backend verification passed (125 tests: 73 unit, 52 dedicated PostgreSQL integration). Flat-rate-only scope is documented in `docs/FLAT_RATE_SCOPE.md`; section I was subsequently completed on 2026-10-07. Migration test details are in `docs/V3_DATABASE_MIGRATIONS.md`. The disposable test fixture rejects development database targets and clears test rows before full legacy downgrades.

- PostgreSQL with SQLAlchemy and Alembic.
- Synthetic users, accounts, vehicles, detections, traffic, prices, and transactions.
- Simulated wallet ledger.
- Simulated top-ups and reversals/refunds.
- Per-location revenue/transaction summaries.
- Payment notifications.
- Idempotent simulated toll processing.
- No real banking or eWallet integration.

### Dashboard / Presentation

- P/Q/S implementation on 2026-10-07 adds a separate expandable simulated foreign-charge setting, explicit Malaysia-time Prediction initialization, and aggregate origin-rejection context in existing operational incidents. No foreign fee enters Prediction. Repeated-failure rollups use a stable location/type key, preserve history, recover/recur without per-detection event noise, and hide resolved incidents from active issues. Frontend/unit/ML/build checks pass; new PostgreSQL regressions await approval to start the stopped dedicated test service. See `docs/V3_PRICING_PREDICTION_ALERTS.md`.

- J/L/N completed on 2026-10-07: exact 60-second rolling window with no future crossings, origin-independent webcam/upload expiry, shared duplicate suppression without extra records, and payment replay without new pricing/traffic. Simulator telemetry reports the held band and fresh calculation time separately from last crossing. Origin/charge information is displayed contextually, with final versus attempted totals. Pricing has expandable read-only history/audit; Model Performance separates origin fixture from OCR and uses 146 positive scorable detector-review images. Keep three navigation pages. Tests: 143 backend, 35 ML, 80 frontend, production build; final targeted window/history checks passed. Physical camera remains deferred. See `docs/V3_SIMULATOR_PRICING_NAVIGATION.md`.

The administrator dashboard has exactly three top-level pages:

1. `Overview`
2. `Dynamic Pricing Management`
3. `Prediction`

Do not restore separate top-level pages for Plate Recognition, AI Intelligence, Simulator, Local Webcam, Traffic Analytics, or other retired routes unless the user explicitly requests them.

Current presentation features include:

- Interactive simulated toll network map.
- All Locations and selected-location context.
- Recent simulated detections and transactions.
- Congestion-paced demo feed for normal simulated tolls.
- Simulator Toll Plaza webcam/upload flow.
- Simulator Toll visual feedback.
- Pricing explanation / `Why this price?`.
- Prediction `Current -> Future`.
- Prediction horizon up to 12 hours.
- Compact Model Performance modal.
- Local one-command demo startup.
- Alerts / operational events.
- Historical analysis and CSV export.
- Demo Mode and reset/seed tooling.

## 4. Proposal Alignment Requirements and Status

These are V3 requirements. Origin classification and its synthetic fixture evaluation are complete. Synthetic Singaporean records and the separate foreign-charge payment path are also implemented; network and core origin/charge UI alignment are now complete; final capstone verification remains separate.

### 4.1 Malaysian vs Singaporean plate-origin classification (implemented in A–C)

The V3 origin stage is implemented for a conservative subset of Malaysian and Singaporean patterns. `docs/PLATE_ORIGIN.md` defines supported shapes and limitations. The origin evaluation is limited to its labelled synthetic text fixture.

Required output states:

- `malaysian`
- `singaporean`
- `unknown` / `unsupported`

Rules:

- YOLO remains a one-class plate detector. Do not retrain YOLO merely to classify countries.
- Country/origin classification happens after OCR text normalization.
- Malaysian and Singaporean validation rules must be separate and auditable.
- Ambiguous or unsupported results must fail safely.
- Do not claim that pattern classification legally verifies nationality, ownership, VEP status, or registration status.
- Do not query JPJ, LTA, VEP, or government owner databases.

### 4.2 Synthetic Singaporean vehicles/accounts

The proposal requires supported Singaporean plate inputs and synthetic Singaporean vehicle/account records.

V3 must add:

- Synthetic Singaporean test/demo plates.
- Synthetic vehicles/accounts that can be matched by the normal payment workflow.
- Seed data that is fictional and clearly prototype-only.
- Tests covering both Malaysian and Singaporean records.

Do not use real owner data.

### 4.3 Simulated foreign-vehicle charge

Singaporean vehicles must receive a separately itemized, configurable simulated foreign-vehicle charge.

Rules:

- The congestion-based toll and foreign-vehicle charge are separate concepts.
- Formula:
  `final_simulated_total = dynamic_toll_amount + foreign_vehicle_charge`
- Do not fold the foreign charge into the congestion multiplier.
- Persist the foreign charge separately from the dynamic toll amount.
- Dashboard/history should be able to show:
  - base toll
  - congestion multiplier/band
  - dynamic toll amount
  - foreign-vehicle charge
  - final simulated total
- Malaysian vehicles receive no foreign-vehicle charge.
- Unknown/unsupported origin does not proceed as a successful simulated deduction.
- Keep the charge configurable. Do not hard-code a real-world legal rule into the core pricing algorithm.
- If RM20 is used as seeded demo configuration, label it clearly as a **simulated foreign-vehicle charge inspired by the proposal**, not as a real toll-plaza fee.

### 4.4 Flat-rate toll-system scope

PlatePlus V3 is limited to flat-rate toll systems.

Required normal simulated toll systems:

- LDP
- AKLEH
- NPE
- Grand Saga

The current normal generated network is LDP, AKLEH, NPE, and Grand Saga. Migration `20261007_0014` retains the existing LDP ID, retires DUKE/KESAS as queryable historical entries, and creates independent AKLEH/Grand Saga IDs. Current selectors, aggregates and generation exclude retired locations; do not relabel their history. See `docs/MULTI_LOCATION.md`.

Rules:

- Normal simulated network = LDP, AKLEH, NPE, Grand Saga.
- `Simulator Toll Plaza` remains a separate special local-ALPR demo location and does not count as one of the four normal simulated toll systems.
- Each normal location has a configured base toll, traffic profile, road capacity, location metadata, and independent history.
- Do not implement entry/exit tracking.
- Do not implement distance-based toll calculation.
- Do not implement journey-length pricing.
- Dynamic pricing adjusts the configured flat base toll:
  `dynamic_toll = base_toll * congestion_multiplier` subject to existing safeguards.
- Treat all displayed operational rates as simulated configuration unless a source is intentionally documented.

### 4.5 Proposal-visible plate origin and foreign charge

The proposal requires the admin experience to expose plate origin and foreign-charge effects. This does not require adding a new top-level page.

Prefer integration into the existing three-page UI:

- Overview recent detections: plate + origin where useful.
- Overview recent transactions: toll amount, foreign charge, final amount where applicable.
- Selected-location or transaction detail: clear breakdown.
- Model/decision evidence: show origin classification result and reason.
- Dynamic Pricing Management remains responsible only for congestion pricing, not country classification.
- Prediction remains traffic/toll prediction only and must not fabricate future plate origins.

## 5. Data Model Guidance for V3

Before changing schema, inspect existing entities and migrations.

Preferred additions are minimal, explicit, and auditable.

Possible fields / concepts:

### Vehicle

- `registration_origin` or equivalent:
  - `malaysian`
  - `singaporean`

### DetectionRecord

Persist the classifier outcome so the decision is auditable:

- `plate_origin`
- optional `origin_rule` / `origin_reason`
- optional `origin_confidence` only if there is a defensible value; do not invent a probability for deterministic rules.

### TollTransaction

Persist charge components separately:

- `dynamic_toll_amount`
- `foreign_vehicle_charge`
- `amount` remains the final simulated total, if compatible with current semantics.

If changing `amount` semantics would break existing code, introduce explicit component fields and migrate carefully rather than silently changing behavior.

### Configuration

Use an explicit configuration source for the foreign-vehicle charge. It may live in database settings or another existing configuration model. Prefer an auditable/configurable value over a magic constant in transaction code.

## 6. Migration Rules

- Never rewrite already-applied historical migrations merely to make the current schema look cleaner.
- Add a new Alembic migration for V3 schema/network changes.
- Preserve existing records where possible.
- If renaming/replacing normal simulated locations, write a deterministic migration strategy.
- Do not accidentally reassign Simulator Toll Plaza history.
- Existing normal-location history may be migrated only when the mapping is semantically defensible; otherwise keep historical records and seed the new V3 locations separately.
- Migration downgrade behavior should be explicit.
- Update seed logic so a clean database and an upgraded database converge to the same intended V3 demo state.

## 7. ALPR Origin-Classification Rules

Implement country/origin classification as a separate function/service with focused tests.

Desired pipeline:

`image -> YOLO -> crop -> PaddleOCR -> normalization -> confidence gate -> origin classification -> vehicle lookup -> simulated pricing/payment`

Classification behavior:

- If a normalized plate clearly matches a supported Malaysian pattern: `malaysian`.
- If it clearly matches a supported Singaporean pattern: `singaporean`.
- If it matches both or neither: `unknown` / `unsupported`.
- Unknown/ambiguous classifications fail safely before successful deduction.
- Keep the raw OCR string, normalized value, and classification result available for audit/evaluation.
- Do not silently mutate a plate to force it into a country pattern.
- Existing constrained OCR confusion correction may be reused only when its result remains auditable and does not create cross-country ambiguity.

## 8. Dynamic Pricing Rules

Dynamic pricing remains rule-based and congestion-driven.

- Keep Normal / Moderate / Peak Hour / Severe.
- Keep location-specific `base_toll`.
- Keep minimum toll / maximum multiplier / hysteresis / minimum-change safeguards.
- Do not introduce ML pricing without explicit user approval.
- Do not make plate origin alter the congestion multiplier.
- Foreign charge is added after the dynamic toll decision.
- `Why this price?` must explain congestion pricing separately from foreign charge.

Example explanation:

`Base toll RM2.00 -> Moderate 1.5x -> Dynamic toll RM3.00 -> Singaporean foreign charge RM20.00 -> Final simulated total RM23.00`

Only use actual configured values in UI.

## 9. Traffic and Location Rules

Normal network generation must independently simulate only:

- LDP
- AKLEH
- NPE
- Grand Saga

Simulator Toll Plaza remains excluded from normal generation.

When locations are changed:

- Update database seed/migrations.
- Update location tests.
- Update map route definitions and labels.
- Update frontend fixtures.
- Update simulator/prediction fixtures.
- Update traffic profiles.
- Update docs.
- Update any hard-coded strings in errors, tests, or screenshots.
- Search the repository for `PENCHALA`, `DUKE`, `KESAS`, old route labels, and old location IDs.

Do not leave proposal/repository naming mismatches.

## 10. Simulator Toll Plaza Rules

Keep both current local input methods:

- laptop webcam
- uploaded JPG/JPEG/PNG/WebP still image

Do not remove either unless explicitly requested.

Both inputs:

- use local YOLO/PaddleOCR
- use the same confidence and origin-classification rules
- use the same duplicate protection
- use the same vehicle lookup/payment path
- use the same 60-second congestion window
- use the same pricing path
- persist metadata only
- do not persist raw image bytes by default

If a Singaporean image is accepted at Simulator Toll Plaza, it must follow the same foreign-charge logic as a Singaporean recognition elsewhere.

## 11. Prediction Rules

- Prediction is browser-local/sandboxed unless current code says otherwise.
- It may read canonical live current telemetry.
- It must not mutate Overview traffic, prices, detections, transactions, or wallets.
- Keep the time-based scenario only.
- Keep location, start time, duration, and playback speed controls.
- Keep up to 12-hour duration.
- Keep Malaysia-time rollover correct.
- Exclude Simulator Toll Plaza from time-profile prediction because its congestion is local-ALPR-derived.
- After V3 network alignment, Prediction location options must be LDP, AKLEH, NPE, and Grand Saga.

## 12. Evaluation and Evidence Rules

Current verified evidence must not be overstated.

Preserve:

- YOLO detector: user-reported 93.1% held-out test accuracy.
- PaddleOCR held-out exact-match: 37/44 = 84.1%.
- Development OCR exact-match: 125/146 = 85.6%.
- Angled development set: 30/31 = 96.8%.
- Low-light development set: 14/16 = 87.5%.
- Glare/overexposure development set: 4/7 = 57.1%.
- Positive detector review: 0 false negatives on 146 reviewed positive detector-evaluation images, not a general 100% detector-accuracy claim.
- False-positive rate remains unavailable without human-labelled negative images.

V3 adds a new evaluation requirement:

- Singaporean detector transfer evaluation must remain separate from Malaysian detector, OCR and origin-classification evidence. Display only genuinely evaluated aggregate results with split/count/model provenance and confidence/IoU definitions; do not label recall or mAP as general accuracy. Preserve the supplied Singaporean test split for evaluation, not tuning. Raw archives, extracted data and prediction artifacts stay local/ignored. Future Singaporean fine-tuning requires an explicit user request.

- Test Malaysian vs Singaporean origin classification with explicitly labelled synthetic or human-verified examples.
- Report origin-classification accuracy/confusion counts separately from OCR exact-match accuracy.
- Do not use the preserved 44-crop OCR held-out set for tuning.
- Do not fabricate Singaporean evaluation metrics before a labelled set exists.

As of 2026-10-02, a separate 32-case synthetic text fixture and reproducible evaluator provide the V3 origin confusion matrix: MY 9 correct/3 unknown, SG 8 correct/4 unknown, unsupported 8 unknown, and zero MY-to-SG or SG-to-MY classifications. All seven overlapping and eight unsupported cases were safely rejected. The 25/32 (78.1%) exact-origin figure is fixture-only and must never be presented as field accuracy, OCR accuracy, registration verification, or general Singaporean recognition accuracy. See `ml/evaluation/origin/README.md` and `docs/TESTING_EVALUATION.md`.

## 13. Dashboard Rules

Keep the current restrained dark presentation design.

- Exactly three top-level pages unless explicitly changed.
- Overview is the live operations surface.
- Dynamic Pricing Management edits congestion-pricing policy.
- Prediction explains now-vs-future time-profile behavior.
- Model Performance remains a modal/popover, not a new route.
- Local camera/upload stays tied to Simulator Toll Plaza.
- Avoid restoring UI bloat.
- Plate-origin and foreign-charge information should appear contextually, not through a new sidebar page.
- Respect keyboard navigation, visible focus, and reduced-motion behavior.

## 14. Testing Expectations

After each V3 vertical slice, add or update focused tests.

Minimum V3 coverage:

### Origin classification

- Valid Malaysian examples.
- Valid Singaporean examples.
- Ambiguous examples.
- Unsupported examples.
- OCR confusion cases that could cross country patterns.
- Unknown origin fails safely.

### Payment

- Malaysian accepted transaction has zero foreign charge.
- Singaporean accepted transaction adds configured foreign charge once.
- Insufficient balance checks use final simulated total.
- Idempotent replay does not charge twice.
- Failure transaction component amounts are consistent.
- Wallet ledger records final debit correctly.
- Reversal/refund uses the actual debited total.

### Location alignment

- Seeded normal network codes/names are LDP, AKLEH, NPE, GRAND_SAGA.
- Simulator remains separate.
- Normal scheduler excludes Simulator.
- No generated normal location retains DUKE/KESAS/Penchala as active V3 network context.
- Per-location isolation remains intact.

### Frontend

- Location selectors show the V3 network.
- Map labels/routes match the V3 network.
- Origin appears correctly for detections where required.
- Singaporean transaction shows separate foreign charge and final total.
- Malaysian transaction does not show a non-zero foreign charge.
- Prediction uses only the four normal V3 toll systems.
- Existing three-page navigation remains intact.

### Regression

Run the existing backend, PostgreSQL integration, ML, frontend, and build suites relevant to the changed area.

## 15. Local Commands

Do not install dependencies or start environment-changing services without approval unless the user explicitly asks.

Existing documented commands include:

Backend unit tests:

`cd backend && .\.venv\Scripts\python.exe -m pytest tests\unit -q`

ML tests:

`cd ml && ..\backend\.venv\Scripts\python.exe -m pytest tests -q`

Frontend tests/build:

`cd frontend && npm test && npm run build`

PostgreSQL integration tests require the dedicated test database and `RUN_POSTGRES_TESTS=1`.

Local capstone launcher:

`start_plateplus_demo.bat`

Do not point destructive integration fixtures at the development database.

## 16. Definition of Done for Proposal Alignment

Proposal-alignment work is not done until:

- Malaysian/Singaporean origin classification exists.
- Unknown/ambiguous origin fails safely.
- Synthetic Singaporean records exist.
- Foreign-vehicle charge is separately configurable and persisted.
- Final transaction total includes the separate foreign charge only for Singaporean vehicles.
- Dashboard/history can explain the charge breakdown.
- Normal simulated network is LDP, AKLEH, NPE, Grand Saga.
- Flat-rate scope is reflected in code, tests, and docs.
- Simulator Toll Plaza remains separate and local-ALPR-only.
- Existing pricing, prediction, demo, and three-page UI behavior has not regressed.
- Relevant automated tests pass.
- Documentation and `.harnessV3` status are updated truthfully.

## T/U/V testing completion - 2026-10-07

Backend, ML and frontend checklist sections are complete: 160 backend tests (82 unit, 78 dedicated PostgreSQL integration), 40 ML tests, 90 frontend tests and production build passed, together with changed-test Ruff and diff checks. New tests cover country-payment boundaries, Singaporean payment location isolation, normalized origin decisions, protected OCR manifest identity and rendered V3 selector options. The user approved only the dedicated postgres_test service, which remains running; development data was not targeted. The full integration run verifies the previously pending P/Q/S PostgreSQL cases and supersedes their earlier pending-verification notes. Final localhost presentation and physical webcam verification remain separate. See `docs/V3_TESTING_COMPLETION.md`.

## W/X completion - 2026-10-07

Accessibility/UX and documentation checklist sections are complete. Installed-Edge browser checks use synthetic API outcomes and a canvas video stream at six presentation/compact viewport sizes; they verify non-overlapping contained map markers, keyboard selection, wrapped result text and keyboard-scrollable camera totals without physical hardware or database writes. Focused UI fixes preserve the three-page design and local ALPR boundaries. README/setup, schema/API references, architecture flow diagram, evaluation and demo docs agree with V3 origin/charge/network scope. Frontend 94 tests and production build passed, alongside script syntax, documentation-link and diff checks. Existing bundle-size warning remains. The approved frontend server remains available at http://127.0.0.1:5173; section Y final localhost demo and physical webcam verification are still separate. See `docs/V3_ACCESSIBILITY_DOCUMENTATION.md`.

## Y/Z localhost verification - 2026-10-07

The final localhost verification has now run. All Y items other than physical webcam capture/inference passed; the user explicitly said “Leave physical webcam verification pending.” Do not mark that item complete or reopen camera permission without a later request. Z's final localhost verification task is complete within this authorized scope. See `docs/V3_FINAL_DEMO_VERIFICATION.md`.

Actual local YOLO/PaddleOCR recognized fictional MY/SG/ambiguous fixtures through upload and webcam frame APIs; real browser uploads showed stored separate charges. Ledger, idempotent replay, cross-input cooldown and real 60-second expiry passed. A complete 12-hour browser Prediction crossed midnight while all database counts/wallets remained unchanged. Startup, head `0014`, seed invariance, login, normal network/feed, pricing explanation and Model Performance were verified. Compact top-bar overflow was fixed. Backend 160, ML 40, frontend 94 tests and build passed. Model evidence remains unchanged; smoke fixtures are not a new accuracy metric.

Local API/frontend/PostgreSQL remain available; presentation feed is paused. Synthetic QA history/debits are retained, so use current balances or explicit simulated top-ups for later demos. Persisted scheduler remains disabled and old LDP traffic correctly appears stale; do not imply the crossing feed refreshes traffic. Initial cached OCR warm-up can be slow; a timed-out probe completed safely and replayed without double debit. New operator smoke script creates explicit simulated events only, requires a paused feed and existing cached models, and never accesses camera hardware. Legacy harnesses remain unchanged; no commit, push, deployment, install or training occurred.
