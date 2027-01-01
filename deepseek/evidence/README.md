# Evidence: lane review policy (#175) and refusal copy (#174)

All data below is synthetic. No personal or production workspace was used.

## Automated checks

Run from the repository root with `TEMP`/`TMP` on `D:\AgentData\Temp`:

```text
node --test deepseek/dsh/test/lane_review_policy_test.mjs
  9/9 pass: new-lane defaults, lane isolation, duplicate events, late defect
  attribution, promotion boundary (4 vs 5), demotion boundaries (single vs
  cluster), disputed pending/resolution, deterministic selection and positive
  floor at every rung, host action wiring.

node --test deepseek/dsh/test/refusal_message_test.mjs
  4/4 pass: TC-RM-001 per-path, TC-RM-002 generic, TC-RM-003 alternate class,
  TC-RM-004 alternate code.

node --test deepseek/dsh/test/store_test.mjs deepseek/dsh/test/host_plugin_test.mjs
  pass: snapshot includes lanes; existing trust-tab, gate, route and command
  contracts remain intact.
```

## Live walkthrough

Command:

```text
node deepseek/dsh/test/lane_live_walkthrough.mjs
```

The script runs the real host plugin routes in-process, builds and drives the
real Trust tab client in headless Chromium, restarts the host runtime on the
same durable workspace, and writes `lane-live-walkthrough.json` plus the two
screenshots.

| Case | Expected | Observed |
| --- | --- | --- |
| Create fresh lane in Trust tab | L0, 100% review, new-lane reason | Pass |
| Promotion boundary | 4 clean stays L0; 5th promotes to L1 80% | Pass |
| Late post-merge defect | L1 80% -> L0 100%, reason names `SYN-C-001` | Pass |
| Review decision after defect | Review required at L0 100% with explanation | Pass (`SYN-C-010`, draw 35.20%) |
| Runtime restart | L0, 100%, 5 clean, 1 defect, 7 history entries persist | Pass |
| Refusal copy | Per-path and generic messages show class, ceiling, required level, `ATL_TOOL_CEILING` | Pass |

## Screenshots

- `lane-review-policy.png` — actual Trust tab after runtime restart showing the
  lane rung, review rate, last-change reason, counts, and deterministic review
  decision explanation.
- `refusal-message.png` — per-path and generic ceiling refusals rendered from
  the real exported host formatter (`ceilingRefusalMessage` + `guardDenial`).

## Scope note

The #174 coverage here is refusal-message presentation only. Shell command
classification / authorization enforcement (the other half of #174) is not
changed by this PR.
