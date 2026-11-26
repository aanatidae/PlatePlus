# LDP stale traffic expiry

Verified 2026-11-02 on `codex/fix-stale-ldp-telemetry`.

## Cause

LDP had a stored 24% traffic record timestamped 2026-10-05 16:29 UTC, or 6 October
00:29 Malaysia time. It was over 664 hours old when inspected. Normal-location
telemetry always preferred any stored record, regardless of age, so this value
overrode LDP's current profile indefinitely. AKLEH, NPE and Grand Saga had no stored
traffic, so their current simulated profiles continued updating normally. The
persisted scheduler is disabled; the presentation feed generates crossings, not
fresh normal-network traffic measurements.

## Change

`app.services.traffic.current.fresh_traffic_record` selects only measurements in
the inclusive interval `[now - 2 minutes, now]`, matching the dashboard's existing
freshness boundary. Older/future measurements cannot pin live state. Normal live
telemetry uses the location's current minute-bucketed Malaysia-time profile when
no fresh reading exists. Each highway keeps its own configured profile; the fix
does not force every location into Severe.

Policy propagation uses the same selector. An explicit policy save therefore
reprices the current profile when stored traffic has expired, and does not attach
that decision to an expired record. Reading live telemetry does not force a new
price or change history. The separately stored toll and its pricing_category stay
authoritative until an explicit pricing/simulation operation replaces them.

Simulator Toll Plaza is unchanged: only accepted local ALPR crossings affect its
rolling 60-second window, and generated profile traffic never enters it.

This supersedes the historical stale-LDP description in
`V3_FINAL_DEMO_VERIFICATION.md`; that document records the prior verification state.

## Verification

- 134 backend unit tests passed, including recent/expiry/future selection,
  selected-location API and Overview consistency, historical record retention,
  unchanged prices and no writes from normal live reads.
- 43 relevant PostgreSQL cases passed across location, policy propagation,
  safeguards and Simulator coverage. The new focused policy case verifies profile
  repricing, no stale traffic link, no extra traffic and immutable old records.
- Changed Python Ruff and `git diff --check` passed. No frontend source or API
  field changes were required.
- Actual local API before/after at 17:10 Malaysia time: LDP changed from
  24%/low/persisted to 76.67%/high/mixed, with a current profile timestamp. Individual
  location endpoints agree with the network snapshot. AKLEH 83.04%/Severe, NPE
  77.10%/Peak hour and Grand Saga 81.28%/Severe retain independent current values.
- Exact snapshots of LDP's stored traffic IDs/timestamps/percentages and price
  IDs/amounts/categories are identical before and after the fix. RM2.00 remains
  its recorded toll; Why this price? explains the distinct recorded pricing band.

Only the verified local API was restarted. The feed was already paused and remains
paused; scheduler settings were not changed. Local read-only evidence is in ignored
`.plateplus-demo/qa-stale-ldp/`. No data reset, model/provider call, dependency change,
commit, push or main modification occurred. Existing user changes are preserved.
