# QA review policy (issue #175)

This document records the lane-based QA review policy introduced for the DSH
trust gate. Tool authorization stays in `policy.mjs`; this policy only decides
how often a lane's changes are reviewed.

## Lane

A lane is the tuple **(repository, task kind, model)**. The tuple is normalised
case-sensitively after trimming whitespace and becomes the history key. Lane
records are independent: outcomes recorded in one lane never change another
lane.

A new lane starts at the **most-reviewed rung, L0**.

## Evidence

Two outcome kinds are recorded:

- `clean`: a completed check with no attributable defect.
- `defect`: an attributable defect, including a confirmed revert or fix-up.

Every outcome must name a `changeId` and a `checkerId`. Duplicate ingestion is
idempotent in two ways:

1. Re-sending the same `eventId` is ignored.
2. Repeating the same `(lane, changeId, checkerId, kind)` observation is
   ignored and counted once, even when the caller sends a new `eventId`.

History is append-only JSONL at `.trust/manager/dsh/lanes.jsonl`. The runtime
replays it on every read, so state and history survive restarts. A torn trailing
line is ignored rather than corrupting earlier history.

## Policy values (version 1)

| Rung | Review rate |
| --- | --- |
| L0 | 100% |
| L1 | 80% |
| L2 | 60% |
| L3 | 40% |
| L4 | 25% |
| L5 | 10% |

Every rung has a positive review floor: the lightest rung still reviews 10% of
changes. L0 is the most-reviewed rung and the starting rung for a new lane.

- **Promotion:** one rung up after `5` consecutive resolved clean outcomes. The
  streak resets on promotion and on any confirmed defect. Promotion stops at L5.
- **Demotion:** one rung down for a confirmed defect. If the last `5` resolved
  outcomes contain `2` or more confirmed defects (a cluster), demote two rungs in
  one decision. Demotion stops at L0.
- **Disputed outcomes:** an outcome recorded with `attribution: "disputed"` is
  pending. It is excluded from clean streaks, defect counts, resolved-outcome
  windows and rung changes until QA resolves it.

Changing any of these values requires incrementing `LANE_POLICY_VERSION` in
`lanes.mjs`; the version is part of the deterministic review draw.

## Per-change review selection

Selection stays inside the referee workflow (`decideReview` in `lanes.mjs`).
It is deterministic and uses no clock or random source:

```
sha256(policyVersion | laneKey | changeId | rung) mod 10000
```

The change is selected for review when the draw is below the current rung's
rate basis points. The same lane revision and change id always produce the same
decision; a rung change produces a new decision. The returned explanation names
the rung, review rate, draw and change id.

## Late defects and disputed attribution

- **Late post-merge defects:** record a `defect` outcome against the original
  `changeId` with `source: "post-merge"`, `"revert"` or `"fixup"`. It applies to
  the lane when it is ingested or confirmed; history keeps its own sequence and
  does not retroactively rewrite earlier per-change decisions. Duplicate late
  reports from the same checker and change count once.
- **Disputed attribution:** record the outcome with
  `attribution: "disputed"`. It stays in the lane's pending list and the lane
  reason says it is pending QA resolution. QA resolves it with a `resolve`
  event:
  - `resolution: "confirmed"` applies the outcome once at resolution time.
  - `resolution: "rejected"` records a rejection and never counts the outcome.
  - A second resolution for the same outcome is ignored.

## Operator surfaces

The Trust tab (`atl-trust-client.mjs`) renders a **QA review lanes** section
from `snapshot.lanes`. It shows each lane's rung, review rate, last change
reason, clean/defect/pending counts, pending disputed rows with Confirm/Reject
controls, an outcome form, and a deterministic review-decision check. The
`/trust` text report also lists lanes with rung, rate and last reason.

Host route actions (all under `POST /api/atl/trust/action`):

- `lane-create` — `{ lane, eventId? }`
- `lane-record-outcome` — `{ lane, changeId, checkerId, kind, source?, attribution?, eventId? }`
- `lane-resolve-outcome` — `{ targetEventId | targetObservationKey, resolution, eventId? }`
- `lane-decide-review` — `{ lane, changeId }`

## Verification

- Automated policy matrix: `node --test deepseek/dsh/test/lane_review_policy_test.mjs`
- Refusal-copy regression (4/4): `node --test deepseek/dsh/test/refusal_message_test.mjs`
- Live walkthrough + screenshots: `node deepseek/dsh/test/lane_live_walkthrough.mjs`
