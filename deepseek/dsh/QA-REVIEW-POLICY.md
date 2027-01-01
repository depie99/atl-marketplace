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
2. Repeating the same `(lane, changeId, checker family, kind)` observation is
   ignored and counted once, even when the caller sends a new `eventId`.

History is append-only JSONL at `.trust/manager/dsh/lanes.jsonl`. The runtime
replays it on every read, so state and history survive restarts. A torn trailing
line is ignored rather than corrupting earlier history.

## Checker families

Checkers are resolved to a **family** at outcome intake using an
operator-managed mapping from checker id to family name. Two checkers in one
family are the same evidence source: a change reported clean by both counts
once. The resolved family is persisted with every observation, so editing the
mapping later never rewrites historical replay. The raw checker id is kept on
every observation for traceability.

- An **unmapped checker** can still report: the observation is recorded for
  follow-up, and a defect still applies. A clean observation from an unmapped
  checker earns **no clean credit** until the operator maps the checker to a
  family.
- Until the operator sets any mapping at all, unmapped checkers credit as in
  policy version 1 (compatibility with existing records); once a mapping
  exists, the follow-up rule above takes effect.
- The mapping is set through `lane-set-families`; re-setting the exact same
  mapping is idempotent.

## Policy values (version 2)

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

- **Promotion:** one rung up after `5` consecutive resolved clean outcomes.
  The streak resets on promotion and on any confirmed defect. Promotion stops
  at L5.
- **Demotion:** one rung down for the first confirmed defect on a change. If
  the last `5` resolved outcomes contain `2` or more confirmed defects (a
  cluster), demote two rungs in one decision. Demotion stops at L0.
- **Disputed outcomes:** an outcome recorded with `attribution: "disputed"` is
  pending. It is excluded from clean streaks, defect counts, resolved-outcome
  windows and rung changes until QA resolves it.

Changing any of these values requires incrementing `LANE_POLICY_VERSION` in
`lanes.mjs`; the version is part of the deterministic review draw.

## Per-change evidence counting

Resolved evidence counts **once per change**, regardless of how many checkers
or families reported it:

- A change earns **at most one clean credit**. A second clean observation for
  an already-credited change is recorded but not credited. A change that
  already has a confirmed defect earns no clean credit from a later clean.
- A change contributes **at most one defect** to the cluster window and to the
  defect count. The first confirmed defect on a change demotes (one rung, or
  two inside a cluster); further confirmed defects on the same change are
  recorded but do not demote again.
- A confirmed late defect (`source: "post-merge"`, `"revert"` or `"fixup"`)
  **supersedes** the change's clean evidence, decrements its clean credit and
  resets the current clean streak.
- Disputed evidence applies only when QA confirms it; a rejected dispute never
  counts.

## Per-change review selection at QA handoff

Selection stays inside the referee workflow (`lanes.mjs`). It is deterministic
and uses no clock or random source:

```
sha256(policyVersion | laneKey | changeId | revision | rung) mod 10000
```

The draw is computed **once, at QA handoff**, when the change arrives with its
revision locked:

- The referee persists exactly one decision per `(lane, changeId, revision)` in
  the lanes ledger, under the existing ledger lock. Concurrent submissions of
  the same revision return the same persisted decision; a new revision draws
  fresh.
- The persisted decision stores the rung, review rate and policy version used.
- **Missing provenance** — a handoff without the change id or without the
  locked revision — is never guessed: it routes the change to **manual review**
  with the missing field named. A **failed ledger write** (lock or disk) also
  routes to manual review.
- The decision is **private to the reviewer surface**: it can only be listed
  after it was recorded (`lane-decisions`). There is no way to ask the referee
  about an arbitrary id that was never handed off, and the aggregate Trust tab
  and `/trust` report keep showing only rung, rate and lane reason.
- A selected revision goes through the review workflow and is marked ready
  only after a completed review of **that revision** is recorded
  (`lane-complete-review`, then `lane-mark-ready`). An unselected revision is
  ready at handoff. Readiness survives restarts.

## Late defects and disputed attribution

- **Late post-merge defects:** record a `defect` outcome against the original
  `changeId` with `source: "post-merge"`, `"revert"` or `"fixup"`. It applies
  to the lane when it is ingested or confirmed, supersedes the change's clean
  evidence, and resets the streak; history keeps its own sequence and does not
  retroactively rewrite earlier per-change decisions. Duplicate late reports
  from the same family and change count once.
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
reason, clean/defect/pending/follow-up counts, pending disputed rows with
Confirm/Reject controls, an outcome form, and a **reviewer panel** that lists
decisions already recorded at handoff, records a completed review, and marks
revisions ready. The `/trust` text report lists lanes with rung, rate and last
reason (aggregate only).

Host route actions (all under `POST /api/atl/trust/action`):

- `lane-create` — `{ lane, eventId? }`
- `lane-record-outcome` — `{ lane, changeId, checkerId, kind, source?, attribution?, eventId? }`
- `lane-resolve-outcome` — `{ targetEventId | targetObservationKey, resolution, eventId? }`
- `lane-handoff` — `{ lane, changeId, revision, eventId? }`: persists or
  returns the recorded review decision; routes to manual review when
  provenance is missing or the ledger write fails.
- `lane-decisions` — `{ lane, changeId? }`: reviewer-only lookup of recorded
  decisions (never computes for arbitrary ids).
- `lane-complete-review` — `{ lane, changeId, revision, verdict, reviewer?, eventId? }`
- `lane-mark-ready` — `{ lane, changeId, revision, eventId? }`: gate that
  requires a completed review of the submitted revision when the handoff
  selected it.
- `lane-set-families` — `{ families, eventId? }`: operator mapping of checker
  id to family.

## Verification

- Automated policy matrix: `node --test deepseek/dsh/test/lane_review_policy_test.mjs`
- Refusal-copy regression: `node --test deepseek/dsh/test/refusal_message_test.mjs`
- Host wiring on a pinned host: `DSH_HOST_DIR=<release-pinned host> node --test deepseek/dsh/test/auto_review_order_test.mjs`
- Live walkthrough + screenshots: `node deepseek/dsh/test/lane_live_walkthrough.mjs`
