# ATL V12 implementation source of truth: scopes 1A–3A

This document is the acceptance and evidence ledger for the first ATL V12 preview in DSH. It separates checked-in Marketplace behavior, reference fixtures, and observations from a running DSH host. A passing fixture is not evidence that a DSH slot works.

## Ownership and immutable inputs

- **Marketplace is the source of truth for the DSH plugin.** The adapter, client bundle, package metadata, install/upgrade procedures, and DSH regression tests live here.
- **ATL Core owns planning, tasks, runs, evidence, and learning.** The Marketplace adapter may call the pinned Core contract; it must not copy Core-owned behavior into a second implementation.
- **Verified Core input:** `585b0250efcdd80ec9279ac377f912d4e30e3990`.
- **Marketplace base:** `81851ac27fa9defee065c19c77ab0bdd961cabbb`. The tested source changes are Marketplace-owned and will be identified by the PR commit. Packaging does not read or build from the dirty `ATL-dsh-native-core` checkout.
- **Design input:** the reviewed ATL V12 interactive HTML reference, SHA-256 `1DD96B5052951203F72DBD41E390E0081171C3A197522E698102582B05D70029`.
- **Host inspected:** DSH `0.2.2-rc.3`, build `fecb99e8` (dirty local build); current slot documentation and source render sites were inspected before adapter changes.

## Acceptance ledger

| Scope | Acceptance evidence | State | Remaining gate |
|---|---|---|---|
| **1A — Reference journey** | `tests/dsh/scope-1a-reference.test.mjs` replays the reviewed V12 HTML in Chromium 156 at 1440×900 light. It records the composer, intake Board and List, issue plan, Evidence, Skills, and review footer in `artifacts/1a-reference/`; `reference-journey.json` records the click path and accessible labels. The issue intake toggle and plan data are design fixtures. Board/List navigation uses the mockup's documented `setView('issues')` control because selecting the scene resets its state. | **Passed as a reference capture** | A fresh-page replay by another engineer is not independently reviewed yet. These captures approve the reference flow only; they do not prove DSH parity. |
| **1B — DSH placement** | DSH slots source confirms `conversation.input.left`, `.right`, `.dock`, and `conversation.session.header.actions`; adapter source registers the toolbar and dock contributions. Current DSH slot docs and render sites were inspected. | **Partial** | Capture actual DSH placement in both the first-message and established-session composer. Record which slot receives draft/session state and a supported alternative if any slot is unavailable. No host DOM patching. |
| **2A — Package and recovery** | Package `0.6.25-native.8` is pinned to the Core SHA above. `tests/dsh/profile-recovery.test.mjs` exercised compatible `0.6.24 → 0.6.25-native.8`, backup, and restore in a fresh disposable `DSH_HOME`. Prior isolated install/rollback observations are in `artifacts/2a-baseline/reproduction.md`. | **Package and disposable recovery passed; user-data gate open** | Do not use the existing DSH profile for recovery tests. The earlier accidental changes to the user's ATL workspace/session state and repository-local daemon record, plus two local screenshots containing the repository path, still require manual review/recovery. The disposable drill does not resolve them. |
| **3A — Shared visual slice** | Marketplace adapter defines the shared ATL mode chip, primary action, and inline card with loading, disabled, failed, and success states. `tests/dsh/scope-3.test.mjs` checks source/bundle contents, keyboard activation, disabled action, fixture states, and 640/360 px geometry. `tests/dsh/scope-2a-3a-live.mjs` loaded the actual Marketplace client resource in DSH `0.2.2-rc.3`; its capture shows the composer contribution mounted behind the host's blocking preview dialog. | **Fixture checks passed; live host interaction blocked** | DSH's Preview Notice reappeared after the first acknowledgement and intercepted input; the server also reported a DeepSeek account profile read failure. The probe submitted no prompt and requested no model generation. DSH displayed its host-owned `Default workspace`, whose standard path is under `<Documents>/deepseek-harness`; its observed directory timestamp predated this run. No workspace contents were opened or changed. Redirect the host default path to a test-owned location before retrying. Complete the interaction at 1365, 820, and 360 px, light/dark, with keyboard checks. Compare matching V12 and DSH captures and document host-owned differences. |

## First preview interaction boundary

The current 3A component is a visual preview. The `Send to ATL` action remains disabled until a supported Marketplace Host route is implemented. No draft is captured, no Core plan/task/run/evidence/learning operation is simulated, and no fixture is available in production entry points. Those behaviors belong to later scopes and must use ATL Core as the owner.

The 3A live check is strictly a UI/setup probe. It uses a fresh temporary DSH home. With explicit operator authorization, only the configured DSH credential document may be copied into that temporary home to clear the host setup gate. The probe must not submit a prompt, invoke a model generation, read/copy the existing profile manifest, patch, workspace, or sessions, or print credential content. Browser requests outside the local DSH origin are blocked. The temporary home is removed by the test finalizer. DSH's host-owned default workspace can live under the real Documents directory even with a temporary DSH home; therefore the composer interaction remains unaccepted until the test overrides that host directory or selects a test-owned workspace through the supported picker.

## Commands and evidence

Run from the Marketplace checkout:

```powershell
npm run build:dsh
node tests/dsh/scope-1a-reference.test.mjs
node tests/dsh/scope-3.test.mjs
node tests/dsh/profile-recovery.test.mjs <0.6.24-archive.tgz> <candidate-archive.tgz>
$env:ATL_TEST_CREDENTIALS = '<path to configured DSH credentials file>'
node tests/dsh/scope-2a-3a-live.mjs <candidate-archive.tgz>
Remove-Item Env:ATL_TEST_CREDENTIALS
```

Never commit the credential file, a DSH home, a test browser profile, or unreviewed screenshots. The reference captures and curated live captures may be committed after checking them for sensitive content. The candidate archives remain local evidence unless the release owner chooses a release artifact flow.

## PR and completion rule

The live probe writes `artifacts/3a-live/live-result.json`; `status: "blocked"` is evidence that the host gate remains open, not a passing 3A interaction test. The captured page is local evidence only and should be checked for private UI data before sharing.

The PR must contain the Marketplace adapter and generated client, release provenance, this ledger, and focused regression tests. It must not change the Marketplace index or depend on an uncommitted Core checkout. Submit as a draft while any 1B or 3A live placement/visual check is unobserved, or while required recovery evidence is open. Do not mark the 1A–3A acceptance complete until the evidence table is updated from actual host observations and the unresolved user-data recovery issue is explicitly retained.

Before opening the PR, attach a delivery receipt with the current source content revision, exact commands and results, captured artifacts, host capabilities, unresolved findings, and independent-review status. Missing host observations and review remain open findings; a green fixture run does not close them.
