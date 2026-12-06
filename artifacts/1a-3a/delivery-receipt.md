# Delivery receipt

Task: ATL-V12-Scopes-1A-3A
Source: implementation-guide ATL V12 implementation guide revision 1dd96b5052951203f72dbd41e390e0081171c3a197522e698102582b05d70029
Verdict: **blocked**
Reason: blocking findings are not closed with current evidence: dsh-live-composer-placement, user-profile-data-recovery, independent-review
Claimed verdict: blocked
Content revision: 476d2733ffe42b78eb788f802ff2074b27af2254ea81024f28b1f0613d17b0fe
Missing checks: scope-1b-live-slot-placement, scope-3a-live-interaction
Unresolved blocking findings: dsh-live-composer-placement, user-profile-data-recovery, independent-review
Host capabilities: execution=true, independent_review=false, visual_observation=true, budget_enforcement=false
Usage coverage: unknown
Boundary: local verification only; no PR, merge, deployment or remote write is implied.

## Acceptance evidence

| Check | Result | Coverage | Verified by | Command |
|---|---|---|---|---|
| build-dsh | pass | complete | Codex | npm run build:dsh |
| scope-1a-reference | pass | complete | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| scope-2a-disposable-recovery | pass | complete | Codex | node tests/dsh/profile-recovery.test.mjs <0.6.24> <0.6.25-native.8> |
| scope-3a-fixture-regression | pass | complete | Codex | node tests/dsh/scope-3.test.mjs |
| scope-1b-live-slot-placement | blocked | partial | Codex | node tests/dsh/scope-2a-3a-live.mjs <candidate-archive.tgz> |
| scope-3a-live-interaction | blocked | partial | Codex | node tests/dsh/scope-2a-3a-live.mjs <candidate-archive.tgz> |

## Changes

| Path | Status | Before | After |
|---|---|---|---|
| none recorded | - | - | - |

## Findings

| ID | Severity | Status | Blocking | Affected path | Recheck | Disposition |
|---|---|---|---|---|---|---|
| dsh-live-composer-placement | major | open | yes | tests/dsh/scope-2a-3a-live.mjs | none | Resolve host setup/modal and run both first-message and established-session composer observations at planned viewports/themes. |
| user-profile-data-recovery | blocker | open | yes | artifacts/2a-baseline/reproduction.md | none | Keep the recovery question open until the user-level artifacts are reviewed; do not use the existing profile for tests. |
| independent-review | major | open | yes | docs/atl-v12-scopes-1a-3a.md | none | Request review on the draft PR. |

## Artifacts

| ID | Kind | Path | Availability | Attribution | Command |
|---|---|---|---|---|---|
| 01-composer-atl-on.png | visual-capture | artifacts/1a-reference/01-composer-atl-on.png | available | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| 02-intake-board.png | visual-capture | artifacts/1a-reference/02-intake-board.png | available | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| 03-intake-list.png | visual-capture | artifacts/1a-reference/03-intake-list.png | available | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| 04-issue-plan-evidence-pending.png | visual-capture | artifacts/1a-reference/04-issue-plan-evidence-pending.png | available | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| 05-issue-plan-evidence-passed.png | visual-capture | artifacts/1a-reference/05-issue-plan-evidence-passed.png | available | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| 06-issue-plan-tasks-skills.png | visual-capture | artifacts/1a-reference/06-issue-plan-tasks-skills.png | available | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| 07-issue-plan-review-footer.png | visual-capture | artifacts/1a-reference/07-issue-plan-review-footer.png | available | Codex | node tests/dsh/scope-1a-reference.test.mjs |
| live-result | test-result | artifacts/3a-live/live-result.json | available | Codex | node tests/dsh/scope-2a-3a-live.mjs <candidate-archive.tgz> |
| dsh-live-modal-capture | visual-capture | artifacts/3a-live/dsh-after-notice.png | local-only | Codex | node tests/dsh/scope-2a-3a-live.mjs <candidate-archive.tgz> |
| candidate-archive | package | artifacts/2a-baseline/depie99-atl-plugin-0.6.25-native.8.tgz | local-only | Codex | npm pack --pack-destination ../artifacts/2a-baseline |

## Decisions

- none recorded
