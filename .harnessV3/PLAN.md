# PlatePlus V3 Implementation Plan

## Expire old normal-location traffic — 2026-11-02

Completed a shared two-minute/non-future traffic selection for live monitoring and
explicit policy repricing. Old history no longer prevents a normal location from
following its current Malaysia-time profile. Independent location profiles and
Simulator's separate 60-second ALPR window remain intact. Live LDP changed from
the October 24% reading to 76.67%/Peak hour without altering historical traffic,
stored prices, scheduler settings or the paused feed. 134 backend unit tests and
43 relevant PostgreSQL cases passed. Work is on `codex/fix-stale-ldp-telemetry`;
no commit, push or main changes were made for this fix. See `docs/V3_STALE_TRAFFIC_FIX.md`.

## Upload stall containment and recovery — 2026-11-01

Completed local native-inference isolation, bounded timeout/worker replacement and
browser request cancellation with persistent safe retry identity. Slow/hung scans
cannot occupy the API event loop or make a late payment after worker timeout.
Actual cached fictional MY/SG scans, concurrent live health/location checks,
idempotent replay, synthetic hang/crash/busy recovery and browser refresh/retry
checks passed, alongside backend/database/frontend regressions and build. The API
was recovered without resetting history, changing dependencies or invoking Gemini.
See `docs/V3_UPLOAD_RECOVERY.md`.

## Map viewport and route geometry — 2026-11-01

Completed independent map sizing and continuous boundary-to-boundary highway paths.
Long recognition/payment outcomes can expand the details panel while map dimensions
remain stable. Lightweight SVG roads now use pavement, edges, dashed centre markings
and outline clipping; HTML route labels retain their proportions across viewports.
Four-size installed-Edge checks, 110 frontend tests and production build passed.
Existing map interactions, toll locations and simulated processing remain intact.
See `docs/V3_MAP_LAYOUT.md`.

## Congestion label consistency — 2026-11-01

Completed separation of normal live traffic classification from stored pricing
bands. Map, selected-location and current Overview/Prediction telemetry use the
configured range for the displayed percentage; the pricing explanation retains
the recorded price band independently. Verified actual NPE mixed telemetry changes
from high to moderate at ~33.5% while preserving its recorded RM5.60 toll. Existing
pricing safeguards and Simulator behavior are unchanged. 121 backend unit tests,
17 targeted PostgreSQL tests, 110 frontend tests, build and Ruff passed. Local API
restarted and feed running state restored. See `docs/V3_CONGESTION_LABEL_FIX.md`.

## Simulator congestion repricing fix — 2026-10-09

Completed event-driven Simulator repricing before payment and persistent expiry
reconciliation on canonical live reads. Fixed default traffic cooldown/hysteresis
holds and repeated held-price timestamp renewal; unchanged amount/band reuses
history without price spam. Exact prepared price ID feeds transactions, floor/cap
and normal/policy safeguards remain. Foreign charge/source semantics unchanged.
232 backend and 109 UI tests/build pass. API restarted, normal feed state preserved;
no plate/Gemini submission or Simulator charge in live smoke check. No commit/push.
See docs/V3_SIMULATOR_EVENT_REPRICING.md and TODO AD.

## Optional Gemini upload fallback — 2026-10-09

Live setup is now configured by the user. Corrected SDK schema request to JSON
Schema; working text-only model probe selects gemini-3.5-flash. Existing API restarted;
no images/evaluation data sent in troubleshooting. 39 focused mocked regressions
and Ruff passed. User-image verification remains separate. Earlier activation
limitations below describe the initial implementation stage.

Implemented the user-requested backend-only secondary recognition/origin path.
Local YOLO/PaddleOCR stays primary; default off, secret backend key, bounded schema
output, conservative PlatePlus validation and unchanged synthetic-payment controls.
Uploads can use external Gemini only when unresolved; webcam never does. SG remains
explicit, other foreign initially supports modern UK patterns/country registration.
Migration 0015 and audit/UI/disclosure are implemented; Gemini is excluded from
local evaluation metrics. All provider tests are mocked; activation still requires
SDK installation, development migration/configuration and API restart. No real
provider request or new accuracy claim, no dataset egress, commit or push. See
docs/GEMINI_FALLBACK.md and TODO AC for exact checks and security evidence.

## Upload runtime recovery — 2026-10-09

Final outcome: approved Microsoft x64 runtime installation is complete (14.51.36247.0,
exit 3010/reboot required, no reboot performed). Fresh imports and real upload pass
using the original failing API PATH without Codex dependencies. API restarted with
its original environment; ambiguous fixture replays zero-charge result, no new debit.
Windows setup prerequisite documented. This supersedes the pending note below.

Follow-up: normal-launcher verification remains blocked on approval to install/repair
Microsoft's x64 Visual C++ v14 Redistributable. Paddle's mkldnn.dll needs missing
VCOMP140.DLL; identical failing-launcher PATH plus only an existing Microsoft DLL
preload isolates the cause. Earlier successful API inherited Codex's extra PATH.
No installation or permanent DLL workaround performed; safe 503 handling works.

The local Simulator upload failure is recovered: running-API Paddle DLL errors were
masked as browser NetworkError. Windows search-handle retention and explicit native
initialization harden loading; shared inference exceptions now return safe readable
503 responses. Restarted only the existing API and verified a real cached ambiguous
fixture upload (HTTP 200/CORS, unknown origin, zero charge). Backend unit 90 and ML
49 tests passed; hardware camera remains deferred. The old-process DLL failure was
not reproducible in fresh processes. See `docs/V3_UPLOAD_RUNTIME_FIX.md`.

## Purpose

V3 aligns the current working PlatePlus repository with the latest capstone proposal and presentation feedback without rebuilding already-complete functionality.

The repository already contains a mature multi-location ALPR, simulated-payment, dynamic-pricing, Prediction, demo, and presentation stack. The V3 workstreams are:

1. Malaysian vs Singaporean plate-origin classification.
2. Synthetic Singaporean vehicles/accounts.
3. Separately itemized simulated foreign-vehicle charge.
4. Flat-rate-only product boundary.
5. Replace the normal generated network with LDP, AKLEH, NPE, and Grand Saga.
6. Surface origin/foreign-charge information through the existing three-page UI.
7. Add proposal-alignment tests and documentation.

As of 2026-10-02, the repository baseline and plate-origin slice (TODO sections A–C) are complete on `feature/sgimplementation`. Detection metadata now stores a conservative origin decision and reason. Overlapping patterns are rejected. Singaporean deduction is deliberately blocked until its separate foreign-charge configuration and transaction components are implemented. Baseline tests passed before changes; post-change verification passed with 89 backend tests (including 37 PostgreSQL integration), 34 ML tests, 43 frontend tests, and a frontend production build.

Origin evaluation (TODO section D) now has a separate, reproducible 32-case synthetic text fixture. It reports MY/SG/unknown confusion counts, cross-country errors, and safe rejection of overlapping or unsupported patterns. The 25/32 exact-origin result is a selected-fixture result only; OCR held-out and development results remain separate and untouched. No real-world origin accuracy is claimed.

Synthetic Singaporean records and the separate foreign-charge workflow (TODO sections E–F) are complete on this branch. Migration `20261002_0013` stores vehicle registration origin, itemized transaction components, and a separate persisted charge setting. The idempotent seed adds three fictional Singaporean-pattern vehicles/accounts; payment uses the final total for sufficiency, debit, ledger, notification, replay, and reversal. Simulator Toll Plaza accepts eligible Singaporean webcam/upload results through the same path. The RM20.00 seeded foreign charge is a configurable simulated proposal example, not a real-world fee. Backend PostgreSQL integration and unit tests passed; section I network alignment is now complete. Core origin/foreign-charge UI surfacing is now complete in J/L/N. Final capstone verification remains separate.

## V3 Target Architecture

G/H completed on 2026-10-06: flat-rate scope is explicit in README, architecture,
and `docs/FLAT_RATE_SCOPE.md`. After user-approved Docker Desktop/test-service startup,
125 backend tests passed (73 unit, 52 PostgreSQL integration). Dedicated migration tests
verify fresh/upgraded schema and seed convergence, historical Simulator ownership for
webcam/upload sources, backfills, and populated downgrade/re-upgrade. The fixture rejects
development targets and clears disposable rows before full legacy schema resets.
Historical migrations and development data were unchanged during G/H. Section I
network replacement was subsequently completed on 2026-10-07. See `docs/V3_DATABASE_MIGRATIONS.md`.

Recognition path:

`Camera / uploaded image -> YOLO11 -> crop -> PaddleOCR -> normalization -> confidence gate -> origin classification -> synthetic vehicle/account lookup -> simulated toll transaction`

Pricing path:

`location flat base toll -> congestion percentage -> pricing band/multiplier -> safeguarded dynamic toll`

Final charge path:

`dynamic toll + foreign-vehicle charge (Singaporean only) = final simulated total`

Traffic path:

`Malaysia-time profile -> per-location demand -> congestion -> pricing`

Normal generated network:

- LDP
- AKLEH
- NPE
- Grand Saga

Special local-ALPR location:

- Simulator Toll Plaza

Simulator Toll Plaza is not part of normal generated network traffic.

---

## Phase 0 — Baseline Verification and V3 Branch

### Goal

Create a safe baseline before schema/domain changes.

### Tasks

- Confirm current `main` SHA.
- Create a V3 feature branch only with user approval.
- Run fast existing unit/frontend suites where environment is already available.
- Record currently failing tests before changes.
- Search repository for old location identifiers:
  - `PENCHALA`
  - `DUKE`
  - `KESAS`
  - old route labels
- Search repository for all current transaction amount assumptions.
- Search repository for all Malaysian-only plate validation assumptions.
- Confirm current migration head.
- Confirm current seed behavior.

### Exit criteria

- Known baseline documented.
- No accidental `main` changes.
- V3 gaps are mapped to concrete files.

---

## Phase 1 — V3 Domain Model and Migration

### Goal

Add the minimum schema needed for plate origin and separated foreign charges, and align the normal network.

### Proposed schema changes

Add an Alembic migration after current head.

Preferred additions:

- `vehicles.registration_origin`
- `detection_records.plate_origin`
- optional `detection_records.origin_rule` / reason
- `toll_transactions.dynamic_toll_amount`
- `toll_transactions.foreign_vehicle_charge`
- retain `toll_transactions.amount` as final total if compatible

Add a configurable foreign-vehicle charge setting using the most appropriate existing settings/configuration model.

### Network migration

Align the normal generated network to:

- `LDP`
- `AKLEH`
- `NPE`
- `GRAND_SAGA`

Keep `SIMULATOR` unchanged.

Do not rewrite old migrations. Add a new migration.

Implemented strategy (section I, 2026-10-07): retain the LDP/Penchala ID and its
configuration, retire DUKE/KESAS while preserving queryable original history, and
create independent AKLEH/Grand Saga IDs. Migration `20261007_0014` follows `0013`.
Current APIs, map/selectors, traffic generation, and Prediction use only the V3
network plus separate Simulator. A populated new-highway downgrade is refused
without deleting history. Local demo migration and repeated seed succeeded.
Verification passed: 127 backend tests, 35 ML tests, 60 frontend tests and production
build. Origin/foreign-charge display work was subsequently completed in J/L/N.

### Exit criteria

- Clean migration upgrade.
- Clean database seed converges to V3 state.
- Existing Simulator records remain attached to Simulator.
- Component fields have explicit defaults/backfill behavior.
- Downgrade path is defined.

---

## Phase 2 — Plate-Origin Classification

### Goal

Classify accepted OCR results as Malaysian, Singaporean, or unknown/unsupported.

### Implementation

Create a dedicated origin-classification module/service.

Keep YOLO one-class.

Pipeline order:

1. Detect plate.
2. Crop.
3. PaddleOCR.
4. Normalize.
5. Apply confidence gates.
6. Apply controlled OCR correction where already allowed.
7. Classify origin.
8. Reject ambiguous/unsupported origin.
9. Vehicle lookup.
10. Simulated payment.

### Malaysian rules

Reuse/improve current Malaysian validation.

### Singaporean rules

Implement explicit supported Singaporean registration patterns based on the proposal's prefix-number-suffix requirement.

Do not overgeneralize.

### Unknown/ambiguous behavior

- Never silently default to Malaysian.
- Never silently default to Singaporean.
- Do not process successful payment if origin is unresolved.
- Persist enough evidence for audit/error analysis.

### Evaluation

Create a separate origin-classification fixture/evaluation set.

Track:

- Malaysian correct.
- Singaporean correct.
- Unknown correct.
- MY -> SG confusion.
- SG -> MY confusion.
- rejected ambiguous cases.

Do not mix origin-classification accuracy with OCR exact-match accuracy.

### Exit criteria

- Deterministic origin classifier exists.
- Unit tests cover both countries and unknown cases.
- Existing Malaysian valid cases still work.
- Ambiguous cases fail safely.

---

## Phase 3 — Synthetic Singaporean Vehicles and Foreign Charge

### Goal

Complete the proposal's payment behavior.

### Seed data

Add fictional Singaporean-style demo plates and synthetic accounts.

Requirements:

- No real owner data.
- Sufficient balances for success examples.
- At least one low/insufficient-balance scenario if useful for testing.
- Clear synthetic naming.

### Transaction calculation

For Malaysian vehicles:

`final total = dynamic toll`

For Singaporean vehicles:

`final total = dynamic toll + configured foreign charge`

Persist:

- dynamic toll component
- foreign-charge component
- final amount

### Balance and ledger

- Balance sufficiency must check the final amount.
- Debit ledger must use the final amount.
- Notifications must state the final simulated charge.
- Reversal/refund must reverse the actual final debit.
- Idempotency must prevent duplicate foreign charge.

### Failure behavior

- Unknown origin: fail before successful payment.
- Unknown vehicle: no successful deduction.
- Missing price: no successful deduction.
- Insufficient balance: do not partially charge.
- Duplicate event: return prior outcome, no second charge.

### Exit criteria

- Malaysian and Singaporean transaction tests pass.
- Charge components reconcile exactly to final amount.
- No real payment integration introduced.

---

## Phase 4 — Flat-Rate Network Alignment

### Goal

Make the implemented demo match the proposal's flat-rate scope.

### Backend

Seed/configure normal locations:

- LDP
- AKLEH
- NPE
- Grand Saga

For each location:

- unique code
- display name
- route/highway label
- prototype coordinates/map placement
- base toll
- road capacity
- simulation profile
- status

Do not claim prototype-configured base tolls are official real-world rates unless explicitly sourced/documented.

### Traffic

Retune profiles only as needed to retain:

- independent daily curves
- Normal/Moderate/Peak/Severe transitions
- Malaysia-time behavior
- deterministic tests

### Frontend

Update:

- network route definitions
- marker labels
- toll selector options
- Prediction fixtures
- pricing fixtures
- map tests
- any screenshots/copy

Remove active V3 references to:

- DUKE
- KESAS
- Penchala as a separate normal toll entry

`Simulator Toll Plaza` remains separate.

### Exit criteria

- Normal generated network has exactly the four proposal systems.
- Scheduler does not generate Simulator traffic.
- Map and API use consistent names.
- Prediction uses the four normal V3 locations only.
- Existing All Locations aggregation still works.

---

## J/L/N completion - 2026-10-07

Simulator webcam/upload regressions verify the exact (now - 60 seconds, now]
window, origin-independent expiry, future-record exclusion, unknown-origin safety,
shared cooldown, and replay without extra traffic/price records. Derived telemetry
is timestamped when calculated; last crossing remains historical. The held pricing
band agrees with its multiplier. V3 base tolls retain all existing safeguards.

Proposal information stays within Overview, Dynamic Pricing Management, Prediction,
and the Model Performance modal. Origin pattern labels/reasons and stored charge
components appear in recent records and both local-input results. Failed amounts
are attempted totals, and Malaysian zero-foreign-charge rows stay compact. Pricing
now includes expandable read-only recorded history and policy audit, with bounded
Malaysia-date/category/location filters and a table alternative to the chart.
Evidence distinguishes the synthetic origin fixture from OCR and corrects the
positive detector-review denominator to 146 scorable images.

Verification passed: 143 backend tests (74 unit, 69 dedicated PostgreSQL), 35 ML
and 80 frontend tests, production build, relevant Ruff and diff checks. Final targeted
window/history tests passed after small follow-ups. No dependency installation or
physical camera check was run. Final localhost presentation verification remains
separate. See `docs/V3_SIMULATOR_PRICING_NAVIGATION.md`.

## Phase 5 — Dashboard Proposal Alignment

### Goal

Expose the new origin and charge behavior without reintroducing removed pages.

### Overview

Recent detections should be able to show:

- plate
- origin
- location
- time
- status

Recent transactions should be able to show:

- plate
- location
- dynamic toll
- foreign charge when non-zero
- final amount
- status
- time

For normal Malaysian transactions, avoid cluttering every row with `RM0.00 foreign charge` unless useful.

### Simulator Toll Plaza

After webcam/upload recognition:

- show accepted plate
- show classified origin
- show payment result
- if Singaporean, show foreign charge in the result/transaction feedback
- congestion behavior remains based on accepted crossing state, not charge amount

### Pricing explanation

Keep `Why this price?` focused on congestion-based dynamic toll.

Where a transaction is shown, add a separate charge breakdown:

`Dynamic toll -> foreign charge -> final total`

Do not imply foreign charge affects congestion pricing.

### Dynamic Pricing Management

- Keep rule editing focused on congestion.
- Policy propagation verified 2026-10-06: rule updates append canonical prices for every operational location in the same database transaction. Existing normal measurements and Simulator's real rolling crossing window supply congestion without simulation. Explicit policy context skips traffic-only hold mechanisms while retaining minimum toll and maximum multiplier. Overview uses persisted price/category; save invalidates shared telemetry. Feed never overwrites an existing canonical price from a stale snapshot. Historical prices/payments and the separate foreign charge remain unchanged. Validation: 119 backend tests (69 unit, 50 PostgreSQL integration), 59 frontend tests in 10 files, production build passed; real-browser KESAS RM7.20 and subsequent feed charges verified, pre-test policy restored.
- Hardening verified 2026-10-06: percentage fields use 0.01 steps; frontend integer-hundredth validation matches backend Decimal adjacency; API decimal strings are explicitly read as numbers; successful saves use the returned rules; shared FastAPI error formatting prevents object coercion. Browser save/reload persisted High 2.50x and Severe 3.00x. Backend tests: 113 passed (68 unit, 45 PostgreSQL integration); frontend: 58 passed in 9 files; production build passed with the existing bundle-size warning. No pricing algorithm or safeguard bypass was introduced.
- Do not add origin rules here unless explicitly requested.
- If the foreign-charge configuration needs an admin control, place it in a compact clearly separate configuration section or existing appropriate settings surface, not inside congestion bands.

### Prediction

- Keep origin/foreign charge out of traffic prediction.
- Prediction continues to forecast congestion and toll only.
- Use LDP/AKLEH/NPE/Grand Saga.

### Exit criteria

- No new sidebar page required.
- Origin/charge visible where operationally relevant.
- Existing three-page layout preserved.
- Simulator feedback remains presentation-friendly.

---

## Phase 6 — Proposal-Alignment Test Matrix

### Backend unit tests

Add:

- Malaysian origin classification.
- Singaporean origin classification.
- ambiguous/unknown classification.
- cross-country OCR confusion cases.
- Malaysian transaction has zero foreign charge.
- Singaporean transaction adds configured charge.
- final balance uses combined total.
- insufficient balance uses combined total.
- idempotency does not duplicate foreign charge.
- refund/reversal uses combined total.
- detection origin persistence.
- transaction component persistence.

### PostgreSQL integration tests

Add/extend:

- V3 migration.
- V3 location seed.
- Singaporean synthetic vehicle/account persistence.
- location-aware detection/transaction persistence.
- foreign-charge fields through APIs.
- cross-location isolation.
- migration from existing database state.

### ML tests

Add:

- origin classification helper tests.
- normalization compatibility.
- ambiguity handling.
- separate classification fixtures.

Do not retrain YOLO solely for this feature.

### Frontend tests

Add:

- four V3 normal locations.
- Simulator remains separate.
- origin display.
- Singaporean charge breakdown.
- Malaysian transaction without added charge.
- Prediction selector V3 options.
- map route/marker updates.
- no retired page/navigation regression.

### Exit criteria

- Relevant existing tests pass.
- New V3 tests pass.
- Frontend production build passes.

---

## Phase 7 — Documentation and Evaluation Alignment

### Update repository documentation

Update:

- `README.md`
- `docs/SETUP.md`
- `docs/TESTING_EVALUATION.md`
- `docs/MULTI_LOCATION.md`
- architecture documentation
- demo instructions
- API/database notes where applicable

### Required wording

Make clear:

- all payment and traffic are simulated
- PlatePlus is flat-rate-only
- normal V3 demo network is LDP/AKLEH/NPE/Grand Saga
- Simulator Toll Plaza is separate
- origin classification is pattern-based, not legal verification
- foreign charge is simulated and separately itemized
- no JPJ/LTA/VEP/owner-data integration
- no real banking/eWallet
- no distance/entry-exit charging

### Evaluation documentation

Add origin-classification evaluation only when labelled examples exist.

Do not fabricate metrics.

### Exit criteria

- Code, UI, tests, README, docs, and `.harnessV3` agree.
- No stale current-state claim says the normal network is Penchala/DUKE/KESAS/NPE.
- No stale current-state claim says PlatePlus is Malaysian-only.

---

## Phase 8 — Final Capstone Verification

### Local startup

Use existing one-command launcher where possible.

Verify:

1. PostgreSQL starts/is healthy.
2. migrations reach head.
3. seed succeeds idempotently.
4. FastAPI starts.
5. Vite starts.
6. admin can sign in.
7. normal live demo feed works for LDP/AKLEH/NPE/Grand Saga.
8. Simulator Toll Plaza webcam still works.
9. Simulator Toll Plaza image upload still works.
10. Malaysian plate produces normal simulated toll.
11. Singaporean plate produces normal simulated toll + separate foreign charge.
12. unknown origin fails safely.
13. congestion/dynamic pricing still works.
14. Prediction stays isolated.
15. Model Performance modal still works.
16. no real external data/payment dependency exists.

### Final evidence

Capture presentation screenshots only after the V3 UI is stable.

Recommended evidence:

- All Locations map with V3 toll systems.
- selected normal toll.
- Simulator Toll Plaza.
- Malaysian detection/transaction.
- Singaporean detection/transaction charge breakdown.
- `Why this price?`.
- Dynamic Pricing Management.
- Prediction now-vs-future.
- Model Performance modal.

---

## Recommended Implementation Order

1. Baseline verification.
2. New V3 migration/schema.
3. Origin classifier.
4. Singaporean seed data.
5. Foreign-charge transaction logic.
6. V3 network locations.
7. Frontend surfacing.
8. Unit/integration/frontend regression tests.
9. Docs.
10. Local presentation verification.

Do not start with cosmetic frontend changes before the backend data contract is defined.


## P/Q/S implementation status - 2026-10-07

Separate simulated foreign-charge admin configuration, Malaysia-time Prediction
defaults and fee-isolation regressions, and origin-aware aggregate incident lifecycle
are implemented. Keep origin failures inside existing rejection rollups, rather
than creating per-detection alerts. Frontend 89, backend unit 74, and ML 35 tests
and production build pass. Required PostgreSQL regressions await authorization
to start the stopped dedicated test service. See `docs/V3_PRICING_PREDICTION_ALERTS.md`.

## T/U/V testing completion - 2026-10-07

Backend, ML and frontend checklist sections are complete: 160 backend tests (82 unit, 78 dedicated PostgreSQL integration), 40 ML tests, 90 frontend tests and production build passed, together with changed-test Ruff and diff checks. New tests cover country-payment boundaries, Singaporean payment location isolation, normalized origin decisions, protected OCR manifest identity and rendered V3 selector options. The user approved only the dedicated postgres_test service, which remains running; development data was not targeted. The full integration run verifies the previously pending P/Q/S PostgreSQL cases and supersedes their earlier pending-verification notes. Final localhost presentation and physical webcam verification remain separate. See `docs/V3_TESTING_COMPLETION.md`.

## W/X completion - 2026-10-07

Accessibility/UX and documentation checklist sections are complete. Installed-Edge browser checks use synthetic API outcomes and a canvas video stream at six presentation/compact viewport sizes; they verify non-overlapping contained map markers, keyboard selection, wrapped result text and keyboard-scrollable camera totals without physical hardware or database writes. Focused UI fixes preserve the three-page design and local ALPR boundaries. README/setup, schema/API references, architecture flow diagram, evaluation and demo docs agree with V3 origin/charge/network scope. Frontend 94 tests and production build passed, alongside script syntax, documentation-link and diff checks. Existing bundle-size warning remains. The approved frontend server remains available at http://127.0.0.1:5173; section Y final localhost demo and physical webcam verification are still separate. See `docs/V3_ACCESSIBILITY_DOCUMENTATION.md`.

## Phase 8 / Y-Z verification outcome - 2026-10-07

Final localhost startup, migration/seed/login, network/feed, actual local optical MY/SG/ambiguous recognition, stored payment/ledger/replay/cooldown behavior, real Simulator expiry, pricing/explanation, complete midnight-rollover Prediction and Model Performance checks passed. Database snapshots verify Prediction does not change any counts or wallet balances. Real browser uploads and final screenshots use the running local API without intercepted responses. Compact header overflow was corrected and relevant desktop/mobile layouts verified. Backend 160, ML 40, frontend 94 tests and production build passed.

The user explicitly deferred physical webcam capture/inference; that remains the sole unchecked Y item. Z's final verification run is complete within this scope. No broader development work remains from Z. Current balances, paused feed, disabled separate scheduler/stale LDP telemetry and cold model warm-up are documented in `docs/V3_FINAL_DEMO_VERIFICATION.md`. No history/settings reset, dependency/model installation, training, commit, push or deployment occurred. Future hardware verification needs a fresh user request.
