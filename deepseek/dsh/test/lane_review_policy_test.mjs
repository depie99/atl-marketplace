// Tests for the #175 lane-based QA review policy: durable outcome history,
// idempotent ingestion, lane isolation, late defects, disputed attribution,
// promotion/demotion boundaries, positive review floor and deterministic
// per-change review selection.
//
// node --test deepseek/dsh/test/lane_review_policy_test.mjs   (Node 22, no deps)

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  CLUSTER_DEMOTION_STEP,
  PROMOTION_CLEAN_STREAK,
  REVIEW_RATES,
  REVIEW_RATE_FLOOR,
  TOP_RUNG,
  decideReview,
  getLaneState,
  normalizeLane,
  openLane,
  readLaneEvents,
  readLaneState,
  recordLaneOutcome,
  replayLaneEvents,
  resolveLaneOutcome,
  reviewPolicy,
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
    const decision = await route.fetch(post(url, {
      action: "lane-decide-review", lane: LANE_A, changeId: "route-decision",
    }));
    const decisionBody = await decision.json();
    assert.equal(decisionBody.decision.rung, 0);
    assert.equal(decisionBody.decision.reviewRate, 100);
    assert.equal(decisionBody.decision.reviewRequired, true);
    // A fresh runtime on the same root reads the same durable history.
    const restarted = fakeCtx();
    apply(restarted.ctx, { root });
    const snapshotRoute = restarted.routes.find((row) => row.path === "/api/atl/trust/snapshot");
    const snapshotResponse = await snapshotRoute.fetch(new Request("http://127.0.0.1:3080/api/atl/trust/snapshot"));
    const snapshot = await snapshotResponse.json();
    assert.equal(snapshot.lanes.items.length, 1);
    assert.equal(snapshot.lanes.items[0].rung, 0);
    assert.equal(snapshot.lanes.items[0].reviewRate, 100);
    assert.match(snapshot.lanes.items[0].reason, /route-disputed/);
  } finally {
    cleanup(root);
  }
});
