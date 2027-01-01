// Tests for the #175 lane-based QA review policy: durable outcome history,
// idempotent family-resolved ingestion, per-change evidence counting, lane
// isolation, late defects that supersede clean evidence, disputed attribution,
// promotion/demotion boundaries, positive review floor, persisted handoff
// decisions shared across concurrent submissions, reviewer-only decision
// lookup, and the readiness gate.
//
// node --test deepseek/dsh/test/lane_review_policy_test.mjs   (Node 22, no deps)

import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CLUSTER_DEMOTION_STEP,
  PROMOTION_CLEAN_STREAK,
  REVIEW_RATES,
  REVIEW_RATE_FLOOR,
  TOP_RUNG,
  completeLaneReview,
  decideReview,
  getLaneState,
  laneReviewDecisions,
  markLaneReady,
  normalizeLane,
  openLane,
  readCheckerFamilies,
  readLaneEvents,
  readLaneState,
  recordHandoffDecision,
  recordLaneOutcome,
  replayLaneEvents,
  resolveLaneOutcome,
  reviewPolicy,
  setCheckerFamilies,
} from "../lib/lanes.mjs";
import { apply } from "../../plugins/atl-trust-host.mjs";

const LANE_A = { repository: "synthetic/repo-a", taskKind: "feature_work", model: "synthetic-model-a" };
const LANE_B = { repository: "synthetic/repo-b", taskKind: "feature_work", model: "synthetic-model-a" };
const NOW = Date.UTC(2026, 11, 24, 12, 0, 0);

function mkRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "atl-lane-policy-"));
}

function cleanup(root) {
  try { fs.rmSync(root, { recursive: true, force: true }); } catch (error) { /* best effort */ }
}

function clean(root, lane, count, prefix, now) {
  for (let i = 0; i < count; i += 1) {
    recordLaneOutcome(root, {
      lane, changeId: prefix + "-" + i, checkerId: "checker-" + prefix,
      kind: "clean", source: "check", attribution: "confirmed",
    }, { now: (now || NOW) + i });
  }
}

function fakeCtx() {
  const routes = [];
  const ctx = {
    on() { return () => {}; },
    commands: { register() { return () => {}; } },
    tools: { register() { return () => {}; } },
    jobs: { start() { return "job"; }, get() { return undefined; }, list() { return []; } },
    effect(fn) { try { const value = fn(); return typeof value === "function" ? value : () => {}; } catch (error) { return () => {}; } },
    connection: { fetch: { register(route) { routes.push(route); return () => {}; } } },
  };
  return { ctx, routes };
}

function post(url, body) {
  return new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

const LANES_MODULE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../lib/lanes.mjs");

// A child process that performs one handoff against a workspace root, used to
// prove that two real concurrent submissions share one persisted decision.
function writeHandoffRunner(dir) {
  const runner = path.join(dir, "handoff_runner.mjs");
  fs.writeFileSync(runner, [
    'import { pathToFileURL } from "node:url";',
    "const mod = await import(pathToFileURL(process.env.RUNNER_LANES).href);",
    "const result = mod.recordHandoffDecision(process.env.RUNNER_ROOT, {",
    "  lane: JSON.parse(process.env.RUNNER_LANE),",
    "  changeId: process.env.RUNNER_CHANGE,",
    "  revision: process.env.RUNNER_REVISION,",
    "});",
    "process.stdout.write(JSON.stringify(result));",
  ].join("\n"));
  return runner;
}

function spawnHandoff(runner, root, lane, changeId, revision) {
  return new Promise(function (resolve, reject) {
    const child = spawn(process.execPath, [runner], {
      env: Object.assign({}, process.env, {
        RUNNER_LANES: LANES_MODULE,
        RUNNER_ROOT: root,
        RUNNER_LANE: JSON.stringify(lane),
        RUNNER_CHANGE: changeId,
        RUNNER_REVISION: revision,
        TEMP: "D:\\AgentData\\Temp",
        TMP: "D:\\AgentData\\Temp",
      }),
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    child.stdout.on("data", function (chunk) { out += chunk; });
    child.stderr.on("data", function (chunk) { err += chunk; });
    child.on("error", reject);
    child.on("close", function (code) {
      if (code !== 0) reject(new Error("handoff runner exited " + code + ": " + err));
      else resolve(JSON.parse(out));
    });
  });
}

test("policy: every rung has a positive review rate and a new lane starts at the most-reviewed rung", function () {
  const root = mkRoot();
  try {
    const policy = reviewPolicy();
    assert.equal(policy.initialRung, 0);
    assert.equal(policy.rates.length, TOP_RUNG + 1);
    for (const row of policy.rates) {
      assert.ok(row.reviewRate > 0, "rung " + row.label + " must have a positive floor");
      assert.ok(row.reviewRate >= REVIEW_RATE_FLOOR || row.reviewRate > 0);
    }
    assert.equal(REVIEW_RATES[0], 100);
    assert.equal(REVIEW_RATES[TOP_RUNG], REVIEW_RATE_FLOOR);
    assert.ok(REVIEW_RATE_FLOOR > 0);
    assert.deepEqual(reviewPolicy().rates.map((row) => row.reviewRate), [100, 80, 60, 40, 25, 10]);
    assert.equal(openLane(root, { lane: LANE_A }, { now: NOW }).duplicate, false);
    const lane = getLaneState(root, LANE_A);
    assert.equal(lane.rung, 0);
    assert.equal(lane.labelRung, "L0");
    assert.equal(lane.reviewRate, 100);
    assert.match(lane.reason, /most-reviewed rung L0/);
    assert.equal(decideReview({ root, lane: LANE_A, changeId: "fresh-1" }).reviewRequired, true);
  } finally {
    cleanup(root);
  }
});

test("lane isolation: outcomes in one lane never change another lane", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    openLane(root, { lane: LANE_B }, { now: NOW });
    clean(root, LANE_A, PROMOTION_CLEAN_STREAK, "a", NOW + 1);
    const a = getLaneState(root, LANE_A);
    const b = getLaneState(root, LANE_B);
    assert.equal(a.rung, 1);
    assert.equal(a.reviewRate, 80);
    assert.equal(b.rung, 0);
    assert.equal(b.reviewRate, 100);
    assert.equal(b.counts.clean, 0);
    assert.equal(b.history.length, 1, "only the lane-open change");
  } finally {
    cleanup(root);
  }
});

test("idempotent ingestion counts repeated reports and duplicate eventIds once", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    const first = recordLaneOutcome(root, {
      lane: LANE_A, changeId: "c-1", checkerId: "checker-1", kind: "clean", eventId: "evt-1",
    }, { now: NOW + 1 });
    assert.equal(first.duplicate, false);
    const sameEvent = recordLaneOutcome(root, {
      lane: LANE_A, changeId: "c-1", checkerId: "checker-1", kind: "clean", eventId: "evt-1",
    }, { now: NOW + 2 });
    assert.equal(sameEvent.duplicate, true);
    const sameObservation = recordLaneOutcome(root, {
      lane: LANE_A, changeId: "c-1", checkerId: "checker-1", kind: "clean", eventId: "evt-2",
    }, { now: NOW + 3 });
    assert.equal(sameObservation.duplicate, true);
    assert.equal(readLaneEvents(root).filter((event) => event.type === "outcome").length, 1);
    const lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.clean, 1);
    assert.equal(lane.counts.observations, 1);
    assert.equal(lane.cleanStreak, 1);
  } finally {
    cleanup(root);
  }
});

test("history survives a fresh read from disk (restart) and a late post-merge defect applies once", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    clean(root, LANE_A, PROMOTION_CLEAN_STREAK, "c", NOW + 1);
    assert.equal(getLaneState(root, LANE_A).rung, 1);
    const defect = recordLaneOutcome(root, {
      lane: LANE_A, changeId: "merged-old-change", checkerId: "post-merge-qa",
      kind: "defect", source: "fixup", attribution: "confirmed",
    }, { now: NOW + 20 });
    assert.equal(defect.duplicate, false);
    // A duplicate late report from the same checker about the same change is ignored.
    assert.equal(recordLaneOutcome(root, {
      lane: LANE_A, changeId: "merged-old-change", checkerId: "post-merge-qa",
      kind: "defect", source: "fixup", attribution: "confirmed",
    }, { now: NOW + 21 }).duplicate, true);
    const replayed = readLaneState(root);
    const lane = replayed.items.find((item) => item.key === getLaneState(root, LANE_A).key);
    assert.equal(lane.rung, 0);
    assert.equal(lane.reviewRate, 100);
    assert.equal(lane.counts.clean, PROMOTION_CLEAN_STREAK);
    assert.equal(lane.counts.defects, 1);
    assert.match(lane.reason, /Demoted L1/);
    assert.match(lane.reason, /merged-old-change/);
    assert.equal(lane.history.length, 1 + PROMOTION_CLEAN_STREAK + 1);
    assert.equal(replayLaneEvents(readLaneEvents(root)).items.length, 1);
  } finally {
    cleanup(root);
  }
});

test("promotion boundary: four clean outcomes do not promote; the fifth does", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    clean(root, LANE_A, PROMOTION_CLEAN_STREAK - 1, "p", NOW + 1);
    assert.equal(getLaneState(root, LANE_A).rung, 0);
    assert.equal(getLaneState(root, LANE_A).cleanStreak, PROMOTION_CLEAN_STREAK - 1);
    recordLaneOutcome(root, {
      lane: LANE_A, changeId: "p-final", checkerId: "checker-p", kind: "clean",
    }, { now: NOW + 50 });
    const lane = getLaneState(root, LANE_A);
    assert.equal(lane.rung, 1);
    assert.equal(lane.reviewRate, 80);
    assert.equal(lane.cleanStreak, 0);
    assert.match(lane.reason, /Promoted L0 .* L1/);
    assert.equal(lane.lastChange.action, "promote");
    // Promotion stops at the top rung.
    for (let i = 0; i < 40; i += 1) {
      recordLaneOutcome(root, {
        lane: LANE_A, changeId: "top-" + i, checkerId: "checker-top", kind: "clean",
      }, { now: NOW + 100 + i });
    }
    const top = getLaneState(root, LANE_A);
    assert.equal(top.rung, TOP_RUNG);
    assert.equal(top.reviewRate, REVIEW_RATES[TOP_RUNG]);
    assert.ok(top.reviewRate > 0);
  } finally {
    cleanup(root);
  }
});

test("demotion boundaries: one defect steps down one rung; clustered defects step down two", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    clean(root, LANE_A, 15, "promote", NOW + 1);
    const before = getLaneState(root, LANE_A);
    assert.equal(before.rung, 3);
    recordLaneOutcome(root, {
      lane: LANE_A, changeId: "defect-1", checkerId: "qa", kind: "defect", source: "revert",
    }, { now: NOW + 100 });
    const single = getLaneState(root, LANE_A);
    assert.equal(single.rung, 2);
    assert.equal(single.reviewRate, 60);
    assert.match(single.reason, /Demoted L3 .* L2/);
    assert.equal(single.cleanStreak, 0);
    recordLaneOutcome(root, {
      lane: LANE_A, changeId: "defect-2", checkerId: "qa", kind: "defect", source: "post-merge",
    }, { now: NOW + 101 });
    const clustered = getLaneState(root, LANE_A);
    assert.equal(clustered.rung, 2 - CLUSTER_DEMOTION_STEP);
    assert.equal(clustered.reviewRate, 100);
    assert.match(clustered.reason, /2 confirmed defects in the last 5 outcomes \(cluster\)/);
    // The demotion never goes below L0.
    recordLaneOutcome(root, {
      lane: LANE_A, changeId: "defect-3", checkerId: "qa-2", kind: "defect",
    }, { now: NOW + 102 });
    assert.equal(getLaneState(root, LANE_A).rung, 0);
    assert.equal(getLaneState(root, LANE_A).reviewRate, 100);
  } finally {
    cleanup(root);
  }
});

test("disputed outcomes stay pending and excluded until QA resolves them; resolution is idempotent", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    clean(root, LANE_A, PROMOTION_CLEAN_STREAK, "d", NOW + 1);
    assert.equal(getLaneState(root, LANE_A).rung, 1);
    const disputed = recordLaneOutcome(root, {
      lane: LANE_A, changeId: "claimed-defect", checkerId: "checker-x",
      kind: "defect", source: "post-merge", attribution: "disputed",
    }, { now: NOW + 20 });
    assert.equal(disputed.duplicate, false);
    const pending = getLaneState(root, LANE_A);
    assert.equal(pending.rung, 1, "pending dispute must not demote yet");
    assert.equal(pending.counts.defects, 0);
    assert.equal(pending.counts.pending, 1);
    assert.equal(pending.pending.length, 1);
    assert.match(pending.reason, /pending QA resolution/);
    const resolved = resolveLaneOutcome(root, {
      targetEventId: disputed.eventId, resolution: "confirmed",
    }, { now: NOW + 30 });
    assert.equal(resolved.duplicate, false);
    const confirmed = getLaneState(root, LANE_A);
    assert.equal(confirmed.rung, 0);
    assert.equal(confirmed.counts.defects, 1);
    assert.equal(confirmed.counts.pending, 0);
    assert.match(confirmed.reason, /claimed-defect/);
    const again = resolveLaneOutcome(root, {
      targetEventId: disputed.eventId, resolution: "rejected",
    }, { now: NOW + 31 });
    assert.equal(again.duplicate, true);
    assert.equal(getLaneState(root, LANE_A).counts.defects, 1);

    // A rejected dispute never enters clean/defect counts.
    const disputedClean = recordLaneOutcome(root, {
      lane: LANE_A, changeId: "claimed-clean", checkerId: "checker-y",
      kind: "clean", attribution: "disputed",
    }, { now: NOW + 40 });
    assert.equal(getLaneState(root, LANE_A).counts.pending, 1);
    resolveLaneOutcome(root, { targetEventId: disputedClean.eventId, resolution: "rejected" }, { now: NOW + 41 });
    const rejected = getLaneState(root, LANE_A);
    assert.equal(rejected.counts.pending, 0);
    assert.equal(rejected.counts.clean, PROMOTION_CLEAN_STREAK);
    assert.equal(rejected.rung, 0);
    assert.equal(rejected.lastChange.action, "dispute-rejected");
  } finally {
    cleanup(root);
  }
});

test("review selection is deterministic per lane, change and rung, and the rate is always positive", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    const first = decideReview({ root, lane: LANE_A, changeId: "change-001" });
    const second = decideReview({ root, lane: LANE_A, changeId: "change-001" });
    assert.deepEqual(first, second);
    assert.equal(first.reviewRequired, true);
    assert.equal(first.reviewRate, 100);
    const other = decideReview({ root, lane: LANE_B, changeId: "change-001" });
    assert.equal(other.reviewRate, 100);
    assert.notEqual(first.draw, other.draw, "lane key is part of the deterministic input");
    // At the top rung 10% of a fixed change set is reviewed; never all zero.
    const laneState = { key: normalizeLane(LANE_A).key, rung: TOP_RUNG };
    let checked = 0;
    let skipped = 0;
    for (let i = 0; i < 400; i += 1) {
      const decision = decideReview({
        state: { items: [laneState] }, lane: LANE_A, changeId: "sample-" + i,
      });
      assert.equal(decision.reviewRate, REVIEW_RATES[TOP_RUNG]);
      assert.ok(decision.reviewRate > 0);
      if (decision.reviewRequired) checked += 1; else skipped += 1;
    }
    assert.ok(checked > 0, "top rung still reviews some changes (positive floor)");
    assert.ok(skipped > 0, "top rung does not review every change");
    assert.ok(checked < 80, "top rung reviews a small deterministic sample, got " + checked + "/400");
    // The explanation names the rung, rate, deciding draw and change.
    assert.match(first.reason, /L0 reviews 100% of changes/);
    assert.match(first.reason, /change-001/);
  } finally {
    cleanup(root);
  }
});

test("host action route wires lane-create, record, resolve and deterministic review decisions", async function () {
  const root = mkRoot();
  try {
    const { ctx, routes } = fakeCtx();
    apply(ctx, { root });
    const route = routes.find((row) => row.path === "/api/atl/trust/action");
    assert.ok(route, "action route registered");
    const url = "http://127.0.0.1:3080/api/atl/trust/action";
    const created = await route.fetch(post(url, { action: "lane-create", lane: LANE_A }));
    assert.equal((await created.json()).lane.rung, 0);
    for (let i = 0; i < PROMOTION_CLEAN_STREAK; i += 1) {
      const response = await route.fetch(post(url, {
        action: "lane-record-outcome", lane: LANE_A,
        changeId: "route-c-" + i, checkerId: "route-checker", kind: "clean",
      }));
      assert.equal((await response.json()).ok, true);
    }
    const disputed = await route.fetch(post(url, {
      action: "lane-record-outcome", lane: LANE_A,
      changeId: "route-disputed", checkerId: "route-checker-2", kind: "defect", attribution: "disputed",
    }));
    const disputedBody = await disputed.json();
    assert.equal(disputedBody.lane.rung, 1);
    assert.equal(disputedBody.lane.counts.pending, 1);
    const resolved = await route.fetch(post(url, {
      action: "lane-resolve-outcome", targetEventId: disputedBody.eventId, resolution: "confirmed",
    }));
    const resolvedBody = await resolved.json();
    assert.equal(resolvedBody.lane.rung, 0);
    // QA handoff persists one review decision; a retry returns the recorded one.
    const handoff = await route.fetch(post(url, {
      action: "lane-handoff", lane: LANE_A, changeId: "route-change", revision: "rev-1",
    }));
    const handoffBody = await handoff.json();
    assert.equal(handoffBody.ok, true);
    assert.equal(handoffBody.manual, false);
    assert.equal(handoffBody.decision.reviewRequired, true, "L0 reviews 100% of changes");
    assert.equal(handoffBody.decision.rung, 0);
    assert.equal(handoffBody.decision.reviewRate, 100);
    assert.equal(handoffBody.decision.policyVersion, 2);
    const retry = await route.fetch(post(url, {
      action: "lane-handoff", lane: LANE_A, changeId: "route-change", revision: "rev-1",
    }));
    const retryBody = await retry.json();
    assert.equal(retryBody.duplicate, true);
    assert.deepEqual(retryBody.decision, handoffBody.decision);
    // Reviewer-only lookup lists the recorded decision; the arbitrary preview
    // action is gone.
    const listed = await route.fetch(post(url, {
      action: "lane-decisions", lane: LANE_A, changeId: "route-change",
    }));
    const listedBody = await listed.json();
    assert.equal(listedBody.decisions.length, 1);
    assert.equal(listedBody.decisions[0].reviewRequired, true);
    assert.equal(listedBody.decisions[0].ready, false);
    const arbitrary = await route.fetch(post(url, {
      action: "lane-decisions", lane: LANE_A, changeId: "never-handed-off",
    }));
    assert.equal((await arbitrary.json()).decisions.length, 0);
    const removed = await route.fetch(post(url, {
      action: "lane-decide-review", lane: LANE_A, changeId: "route-decision",
    }));
    assert.equal(removed.status, 400);
    assert.match((await removed.json()).error, /Unknown action/);
    // The readiness gate: a selected revision needs a completed review first.
    const blocked = await route.fetch(post(url, {
      action: "lane-mark-ready", lane: LANE_A, changeId: "route-change", revision: "rev-1",
    }));
    const blockedBody = await blocked.json();
    assert.equal(blockedBody.ok, false);
    assert.equal(blockedBody.ready, false);
    assert.match(blockedBody.reason, /selected for review/);
    const completed = await route.fetch(post(url, {
      action: "lane-complete-review", lane: LANE_A, changeId: "route-change", revision: "rev-1", verdict: "approved",
    }));
    assert.equal((await completed.json()).ok, true);
    const marked = await route.fetch(post(url, {
      action: "lane-mark-ready", lane: LANE_A, changeId: "route-change", revision: "rev-1",
    }));
    const markedBody = await marked.json();
    assert.equal(markedBody.ok, true);
    assert.equal(markedBody.ready, true);
    // The operator mapping is its own action and persists across restarts.
    const families = await route.fetch(post(url, {
      action: "lane-set-families", families: { "route-checker": "route-family" },
    }));
    assert.equal((await families.json()).ok, true);
    // A fresh runtime on the same root reads the same durable history, the
    // recorded decision, its ready state and the operator mapping.
    const restarted = fakeCtx();
    apply(restarted.ctx, { root });
    const snapshotRoute = restarted.routes.find((row) => row.path === "/api/atl/trust/snapshot");
    const snapshotResponse = await snapshotRoute.fetch(new Request("http://127.0.0.1:3080/api/atl/trust/snapshot"));
    const snapshot = await snapshotResponse.json();
    assert.equal(snapshot.lanes.items.length, 1);
    assert.equal(snapshot.lanes.items[0].rung, 0);
    assert.equal(snapshot.lanes.items[0].reviewRate, 100);
    assert.match(snapshot.lanes.items[0].reason, /route-disputed/);
    assert.equal(snapshot.lanes.checkerFamilies["route-checker"], "route-family");
    const restartedDecisions = restarted.routes.find((row) => row.path === "/api/atl/trust/action");
    const afterRestart = await restartedDecisions.fetch(post(url, {
      action: "lane-decisions", lane: LANE_A, changeId: "route-change",
    }));
    const afterRestartBody = await afterRestart.json();
    assert.equal(afterRestartBody.decisions.length, 1);
    assert.equal(afterRestartBody.decisions[0].ready, true);
    assert.equal(afterRestartBody.decisions[0].reviewComplete, true);
  } finally {
    cleanup(root);
  }
});

test("a new revision draws its own decision; retry and restart replay the recorded ones", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    const rev1 = recordHandoffDecision(root, { lane: LANE_A, changeId: "ch-1", revision: "rev-1" }, { now: NOW + 1 });
    assert.equal(rev1.duplicate, false);
    assert.equal(rev1.persisted, true);
    assert.equal(rev1.decision.revision, "rev-1");
    assert.equal(rev1.decision.policyVersion, 2);
    const retry = recordHandoffDecision(root, { lane: LANE_A, changeId: "ch-1", revision: "rev-1" }, { now: NOW + 2 });
    assert.equal(retry.duplicate, true);
    assert.deepEqual(retry.decision, rev1.decision);
    const rev2 = recordHandoffDecision(root, { lane: LANE_A, changeId: "ch-1", revision: "rev-2" }, { now: NOW + 3 });
    assert.equal(rev2.duplicate, false, "a new revision gets its own decision");
    assert.equal(rev2.decision.revision, "rev-2");
    assert.notDeepEqual(rev2.decision, rev1.decision);
    // A fresh replay from disk (restart) keeps both recorded decisions.
    const state = readLaneState(root).items.find(function (item) { return item.key === normalizeLane(LANE_A).key; });
    assert.deepEqual(state.decisions.map(function (row) { return row.revision; }).sort(), ["rev-1", "rev-2"]);
    assert.equal(state.ready.length, 0);
  } finally {
    cleanup(root);
  }
});

test("the reviewer lookup lists recorded decisions and never computes for arbitrary ids", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    recordHandoffDecision(root, { lane: LANE_A, changeId: "listed", revision: "r1" }, { now: NOW + 1 });
    const before = readLaneEvents(root).filter(function (row) { return row.type === "handoff"; }).length;
    assert.deepEqual(laneReviewDecisions(root, LANE_A, "never-handed-off"), []);
    assert.deepEqual(laneReviewDecisions(root, LANE_B), [], "other lanes expose nothing");
    const all = laneReviewDecisions(root, LANE_A);
    assert.equal(all.length, 1);
    assert.equal(all[0].changeId, "listed");
    assert.equal(all[0].ready, false);
    assert.equal(all[0].reviewComplete, false);
    assert.equal(readLaneEvents(root).filter(function (row) { return row.type === "handoff"; }).length, before,
      "a lookup must not append or compute decisions");
    // The stored decision carries the rung, rate and policy version used.
    const event = readLaneEvents(root).find(function (row) { return row.type === "handoff"; });
    assert.equal(event.decision.rung, 0);
    assert.equal(event.decision.reviewRate, 100);
    assert.equal(event.decision.policyVersion, 2);
    assert.equal(event.decision.revision, "r1");
  } finally {
    cleanup(root);
  }
});

test("missing provenance and failed ledger writes route the change to manual review", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    const noRevision = recordHandoffDecision(root, { lane: LANE_A, changeId: "ch-x" }, { now: NOW + 1 });
    assert.equal(noRevision.manual, true);
    assert.equal(noRevision.persisted, false);
    assert.equal(noRevision.decision.reviewRequired, true);
    assert.match(noRevision.decision.reason, /missing its locked revision/);
    const noChange = recordHandoffDecision(root, { lane: LANE_A, revision: "rev-1" }, { now: NOW + 2 });
    assert.equal(noChange.manual, true);
    assert.match(noChange.decision.reason, /missing the change id/);
    assert.equal(readLaneEvents(root).filter(function (row) { return row.type === "handoff"; }).length, 0,
      "manual routing is never guessed into the ledger");
    // Ledger failure: the history path is a directory, so the decision cannot
    // be persisted and the handoff degrades to manual review with the error.
    const broken = mkRoot();
    try {
      fs.mkdirSync(path.join(broken, ".trust", "manager", "dsh", "lanes.jsonl"), { recursive: true });
      const failed = recordHandoffDecision(broken, { lane: LANE_A, changeId: "ch-y", revision: "rev-1" }, { now: NOW + 3 });
      assert.equal(failed.manual, true);
      assert.equal(failed.persisted, false);
      assert.ok(failed.error);
      assert.match(failed.decision.reason, /could not be persisted/);
    } finally {
      cleanup(broken);
    }
  } finally {
    cleanup(root);
  }
});

test("checker families dedupe aliases on one change; unknown checkers earn no clean credit", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    // Until the operator manages any mapping, unmapped checkers credit as in
    // policy version 1 (compatibility with existing records).
    const legacy = recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-0", checkerId: "legacy-checker", kind: "clean" }, { now: NOW + 1 });
    assert.equal(legacy.familyKnown, true);
    assert.equal(getLaneState(root, LANE_A).counts.clean, 1);
    const mapping = { "alias-a": "fam-q", "alias-b": "fam-q" };
    const set = setCheckerFamilies(root, { families: mapping }, { now: NOW + 2 });
    assert.equal(set.duplicate, false);
    const reset = setCheckerFamilies(root, { families: mapping }, { now: NOW + 3 });
    assert.equal(reset.duplicate, true, "re-setting the same mapping is idempotent");
    const first = recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-1", checkerId: "alias-a", kind: "clean" }, { now: NOW + 4 });
    assert.equal(first.family, "fam-q");
    assert.equal(first.familyKnown, true);
    const alias = recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-1", checkerId: "alias-b", kind: "clean" }, { now: NOW + 5 });
    assert.equal(alias.duplicate, true, "same family + change + kind counts once");
    let lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.clean, 2);
    assert.equal(lane.cleanStreak, 2);
    const unknown = recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-2", checkerId: "mystery-checker", kind: "clean" }, { now: NOW + 6 });
    assert.equal(unknown.duplicate, false);
    assert.equal(unknown.familyKnown, false);
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.followUp, 1, "unmapped checker is recorded for follow-up");
    assert.equal(lane.counts.clean, 2, "follow-up earns no clean credit");
    assert.equal(lane.cleanStreak, 2);
    assert.equal(lane.counts.observations, 3);
    // A defect from an unmapped checker still applies (first per change).
    recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-3", checkerId: "mystery-checker", kind: "defect" }, { now: NOW + 7 });
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.defects, 1);
    assert.equal(lane.rung, 0);
    // Mapping the checker later never rewrites the historical follow-up; the
    // next observation resolves to the new family and can credit its change.
    setCheckerFamilies(root, { families: { "alias-a": "fam-q", "alias-b": "fam-q", "mystery-checker": "fam-u" } }, { now: NOW + 8 });
    const replayed = readLaneState(root);
    const replayLane = replayed.items.find(function (item) { return item.key === normalizeLane(LANE_A).key; });
    assert.equal(replayLane.counts.followUp, 1, "history keeps the follow-up after a mapping change");
    assert.equal(replayed.checkerFamilies["mystery-checker"], "fam-u");
    const credited = recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-4", checkerId: "mystery-checker", kind: "clean" }, { now: NOW + 9 });
    assert.equal(credited.family, "fam-u");
    assert.equal(credited.familyKnown, true);
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.followUp, 1);
    assert.equal(lane.counts.clean, 3, "ch-4 earns its own first credit");
    assert.equal(lane.cleanStreak, 1, "the defect reset the streak; the mapped clean restarts it");
    // Alias defect reports on one change dedupe by family as well.
    const d1 = recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-5", checkerId: "alias-a", kind: "defect" }, { now: NOW + 9 });
    assert.equal(d1.duplicate, false);
    const d2 = recordLaneOutcome(root, { lane: LANE_A, changeId: "ch-5", checkerId: "alias-b", kind: "defect" }, { now: NOW + 10 });
    assert.equal(d2.duplicate, true);
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.defects, 2, "ch-5 adds one defect; the alias report is deduped");
    // Raw checker ids stay on the persisted observation for traceability.
    const stored = readLaneEvents(root).find(function (row) { return row.type === "outcome" && row.checkerId === "alias-a"; });
    assert.equal(stored.family, "fam-q");
    assert.equal(stored.familyKnown, true);
  } finally {
    cleanup(root);
  }
});

test("per-change evidence: one clean credit, one defect, late defect supersedes clean and resets the streak", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    setCheckerFamilies(root, { families: { "checker-a": "fam-1", "checker-b": "fam-2", "checker-c": "fam-3", "checker-tail": "fam-tail" } }, { now: NOW + 1 });
    recordLaneOutcome(root, { lane: LANE_A, changeId: "hero", checkerId: "checker-a", kind: "clean" }, { now: NOW + 2 });
    // A second family reporting clean on the same change is a new observation,
    // but the change keeps a single clean credit.
    const dup = recordLaneOutcome(root, { lane: LANE_A, changeId: "hero", checkerId: "checker-b", kind: "clean" }, { now: NOW + 3 });
    assert.equal(dup.duplicate, false, "different family means a new observation");
    let lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.clean, 1);
    assert.equal(lane.cleanStreak, 1);
    assert.equal(lane.counts.observations, 2);
    clean(root, LANE_A, 4, "tail", NOW + 4);
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.rung, 1);
    assert.equal(lane.counts.clean, 5);
    // A confirmed late defect on the first change supersedes its clean credit
    // and resets the streak.
    recordLaneOutcome(root, { lane: LANE_A, changeId: "hero", checkerId: "post-merge-qa", kind: "defect", source: "post-merge" }, { now: NOW + 40 });
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.rung, 0);
    assert.equal(lane.counts.clean, 4);
    assert.equal(lane.counts.defects, 1);
    assert.match(lane.reason, /Superseded clean evidence/);
    // A second defect report on the same change counts once, no extra demotion.
    recordLaneOutcome(root, { lane: LANE_A, changeId: "hero", checkerId: "post-merge-qa-2", kind: "defect", source: "fixup" }, { now: NOW + 41 });
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.defects, 1);
    assert.equal(lane.rung, 0);
    // A clean for a change that already has a confirmed defect earns no credit.
    recordLaneOutcome(root, { lane: LANE_A, changeId: "hero", checkerId: "checker-c", kind: "clean" }, { now: NOW + 42 });
    lane = getLaneState(root, LANE_A);
    assert.equal(lane.counts.clean, 4);
    assert.match(lane.reason, /already has a confirmed defect/);
    // Replay from disk is identical.
    const replayed = readLaneState(root).items.find(function (item) { return item.key === normalizeLane(LANE_A).key; });
    assert.equal(replayed.counts.clean, 4);
    assert.equal(replayed.counts.defects, 1);
    assert.equal(replayed.rung, 0);
  } finally {
    cleanup(root);
  }
});

test("readiness gate: selected revisions need a completed review of that revision", function () {
  const root = mkRoot();
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    const ghost = markLaneReady(root, { lane: LANE_A, changeId: "ghost", revision: "r0" }, { now: NOW + 1 });
    assert.equal(ghost.ok, false);
    assert.match(ghost.reason, /No review decision/);
    const handoff = recordHandoffDecision(root, { lane: LANE_A, changeId: "ch-9", revision: "r1" }, { now: NOW + 2 });
    assert.equal(handoff.decision.reviewRequired, true, "L0 reviews everything");
    assert.equal(markLaneReady(root, { lane: LANE_A, changeId: "ch-9", revision: "r1" }, { now: NOW + 3 }).ok, false);
    // Completing the review of a different revision does not unlock this one.
    recordHandoffDecision(root, { lane: LANE_A, changeId: "ch-9", revision: "r2" }, { now: NOW + 4 });
    completeLaneReview(root, { lane: LANE_A, changeId: "ch-9", revision: "r2", verdict: "approved" }, { now: NOW + 5 });
    assert.equal(markLaneReady(root, { lane: LANE_A, changeId: "ch-9", revision: "r1" }, { now: NOW + 6 }).ok, false);
    completeLaneReview(root, { lane: LANE_A, changeId: "ch-9", revision: "r1", verdict: "changes-requested" }, { now: NOW + 7 });
    const ready = markLaneReady(root, { lane: LANE_A, changeId: "ch-9", revision: "r1" }, { now: NOW + 8 });
    assert.equal(ready.ok, true);
    assert.equal(ready.ready, true);
    assert.equal(markLaneReady(root, { lane: LANE_A, changeId: "ch-9", revision: "r1" }, { now: NOW + 9 }).duplicate, true);
    assert.throws(function () {
      completeLaneReview(root, { lane: LANE_A, changeId: "ch-9", revision: "r1", verdict: "maybe" }, { now: NOW + 10 });
    }, /verdict must be approved or changes-requested/);
    // An unselected revision is ready at handoff: find a change the 80% rung
    // deterministically does not review.
    clean(root, LANE_A, PROMOTION_CLEAN_STREAK, "promo", NOW + 20);
    assert.equal(getLaneState(root, LANE_A).rung, 1);
    let skipped = null;
    for (let i = 0; i < 300 && skipped === null; i += 1) {
      if (!decideReview({ root, lane: LANE_A, changeId: "skip-" + i, revision: "r1" }).reviewRequired) skipped = "skip-" + i;
    }
    assert.ok(skipped, "the 80% rung must skip some deterministic changes");
    const quietHandoff = recordHandoffDecision(root, { lane: LANE_A, changeId: skipped, revision: "r1" }, { now: NOW + 50 });
    assert.equal(quietHandoff.decision.reviewRequired, false);
    const quietReady = markLaneReady(root, { lane: LANE_A, changeId: skipped, revision: "r1" }, { now: NOW + 51 });
    assert.equal(quietReady.ok, true);
    assert.match(quietReady.reason, /Not selected/);
    // Decisions, completed reviews and readiness survive a fresh replay.
    const state = readLaneState(root).items.find(function (item) { return item.key === normalizeLane(LANE_A).key; });
    assert.equal(state.decisions.length, 3);
    assert.equal(state.reviews.length, 2);
    assert.equal(state.ready.length, 2);
    const listed = laneReviewDecisions(root, LANE_A, skipped);
    assert.equal(listed.length, 1);
    assert.equal(listed[0].reviewRequired, false);
    assert.equal(listed[0].ready, true);
  } finally {
    cleanup(root);
  }
});

test("concurrent handoffs of the same revision share one persisted decision", async function () {
  const root = mkRoot();
  const runnerDir = fs.mkdtempSync(path.join(os.tmpdir(), "atl-lane-runner-"));
  try {
    openLane(root, { lane: LANE_A }, { now: NOW });
    const runner = writeHandoffRunner(runnerDir);
    // Two real processes submit the same revision at the same time; the ledger
    // lock serialises them so exactly one decision is persisted and both
    // submissions return it.
    const [first, second] = await Promise.all([
      spawnHandoff(runner, root, LANE_A, "race-change", "rev-1"),
      spawnHandoff(runner, root, LANE_A, "race-change", "rev-1"),
    ]);
    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.equal(first.decision.reviewRequired, true, "L0 reviews 100% of changes");
    assert.deepEqual(first.decision, second.decision, "both submissions see the same recorded decision");
    assert.deepEqual([first.duplicate, second.duplicate].sort(), [false, true]);
    const events = readLaneEvents(root).filter(function (row) { return row.type === "handoff"; });
    assert.equal(events.length, 1, "exactly one handoff decision is persisted");
    assert.equal(events[0].decision.policyVersion, 2);
    assert.equal(events[0].decision.rung, 0);
  } finally {
    cleanup(root);
    try { fs.rmSync(runnerDir, { recursive: true, force: true }); } catch (error) { /* best effort */ }
  }
});
