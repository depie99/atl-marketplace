// ============================================================================
// ATL QA review lanes (issue #175): durable lane outcome history and the
// deterministic per-change review referee.
//
// A lane is (repository, task kind, model). Tool authorization stays in
// policy.mjs; this module only decides how often a lane's changes are reviewed.
// History lives in an append-only JSONL file under the workspace's existing
// DSH ledger directory, so duplicate ingestion is idempotent and a runtime
// restart replays the same state.
//
// Dependency-free: Node 22 stdlib only. No DSH imports.
// ============================================================================

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { acquireLock } from "./lock.mjs";

export const LANE_POLICY_VERSION = 1;
export const INITIAL_RUNG = 0;
export const TOP_RUNG = 5;
export const PROMOTION_CLEAN_STREAK = 5;
export const CLUSTER_WINDOW = 5;
export const CLUSTER_DEFECTS = 2;
export const CLUSTER_DEMOTION_STEP = 2;
export const SINGLE_DEFECT_DEMOTION_STEP = 1;
export const REVIEW_RATE_BASIS_POINTS = 10000;

// Approved review rates: every rung has a positive floor. L0 is the most
// reviewed rung and where a new lane starts; L5 is the lightest, never zero.
export const REVIEW_RATES = Object.freeze({
  0: 100,
  1: 80,
  2: 60,
  3: 40,
  4: 25,
  5: 10,
});

export const REVIEW_RATE_FLOOR = REVIEW_RATES[TOP_RUNG];

const NL = "\n";
const VALID_KINDS = new Set(["clean", "defect"]);
const VALID_SOURCES = new Set(["check", "post-merge", "revert", "fixup"]);
const VALID_ATTRIBUTIONS = new Set(["confirmed", "disputed"]);
const VALID_RESOLUTIONS = new Set(["confirmed", "rejected"]);

export function reviewPolicy() {
  return {
    version: LANE_POLICY_VERSION,
    initialRung: INITIAL_RUNG,
    topRung: TOP_RUNG,
    promotionCleanStreak: PROMOTION_CLEAN_STREAK,
    clusterWindow: CLUSTER_WINDOW,
    clusterDefects: CLUSTER_DEFECTS,
    clusterDemotionStep: CLUSTER_DEMOTION_STEP,
    singleDefectDemotionStep: SINGLE_DEFECT_DEMOTION_STEP,
    floorPercent: REVIEW_RATE_FLOOR,
    rates: Object.keys(REVIEW_RATES).map(function (key) {
      return { rung: Number(key), label: "L" + key, reviewRate: REVIEW_RATES[Number(key)] };
    }),
  };
}

export function reviewRateForRung(rung) {
  if (!Number.isInteger(rung) || rung < 0 || rung > TOP_RUNG) {
    throw new Error("lane rung must be an integer from L0 to L" + TOP_RUNG);
  }
  return REVIEW_RATES[rung];
}

function requiredText(value, field) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(field + " is required.");
  }
  return value.trim();
}

export function normalizeLane(lane) {
  const input = lane && typeof lane === "object" ? lane : {};
  const repository = requiredText(input.repository, "lane.repository");
  const taskKind = requiredText(input.taskKind, "lane.taskKind");
  const model = requiredText(input.model, "lane.model");
  return {
    repository: repository,
    taskKind: taskKind,
    model: model,
    key: repository + "\u001f" + taskKind + "\u001f" + model,
  };
}

export function laneLabel(lane) {
  const normalized = normalizeLane(lane);
  return normalized.repository + " \u00b7 " + normalized.taskKind + " \u00b7 " + normalized.model;
}

export function lanePaths(root) {
  if (typeof root !== "string" || root.length === 0) throw new Error("root is required");
  const dir = path.join(root, ".trust", "manager", "dsh");
  return {
    dir: dir,
    file: path.join(dir, "lanes.jsonl"),
    lock: path.join(dir, "state.lock"),
  };
}

function cleanField(value) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text.length > 0 ? text : null;
}

function observationKey(laneKey, changeId, checkerId, kind) {
  return [laneKey, changeId, checkerId, kind].join("\u001f");
}

export function readLaneEvents(root) {
  let text = "";
  try {
    text = fs.readFileSync(lanePaths(root).file, "utf8");
  } catch (error) {
    return [];
  }
  const events = [];
  const lines = text.split(NL);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      const parsed = JSON.parse(line);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) events.push(parsed);
    } catch (error) {
      // A torn trailing line is ignored; the rest of the history survives.
    }
  }
  return events;
}

function lastSeq(events) {
  let seq = 0;
  for (let i = 0; i < events.length; i += 1) {
    const value = Number(events[i] && events[i].seq);
    if (Number.isInteger(value) && value > seq) seq = value;
  }
  return seq;
}

function appendEvent(root, event, options) {
  const paths = lanePaths(root);
  fs.mkdirSync(paths.dir, { recursive: true });
  const lock = acquireLock(paths.lock, options && options.now !== undefined ? { now: options.now } : {});
  try {
    const existing = readLaneEvents(root);
    const entry = Object.assign({}, event, {
      seq: lastSeq(existing) + 1,
      ts: Number.isFinite(options && options.now) ? options.now : Date.now(),
    });
    const fd = fs.openSync(paths.file, "a", 0o600);
    try {
      fs.writeSync(fd, JSON.stringify(entry) + NL);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    return { duplicate: false, event: entry };
  } finally {
    lock.release();
  }
}

function validateOutcome(lane, body, defaults) {
  const changeId = requiredText(body.changeId, "changeId");
  const checkerId = requiredText(body.checkerId, "checkerId");
  const kind = requiredText(body.kind, "kind");
  if (!VALID_KINDS.has(kind)) throw new Error("kind must be clean or defect.");
  const source = cleanField(body.source) || defaults.source;
  if (!VALID_SOURCES.has(source)) throw new Error("source must be check, post-merge, revert, or fixup.");
  const attribution = cleanField(body.attribution) || defaults.attribution;
  if (!VALID_ATTRIBUTIONS.has(attribution)) throw new Error("attribution must be confirmed or disputed.");
  const eventId = cleanField(body.eventId)
    || ["outcome", lane.key, changeId, checkerId, kind].join(":");
  return {
    type: "outcome",
    eventId: eventId,
    lane: { repository: lane.repository, taskKind: lane.taskKind, model: lane.model },
    changeId: changeId,
    checkerId: checkerId,
    kind: kind,
    source: source,
    attribution: attribution,
  };
}

// Record one completed check or attributable defect. The observation key
// (lane + change + checker + kind) makes repeated reports from the same
// checker about the same change count once, even when the caller sends a new
// eventId. An explicit eventId is also idempotent across retries.
export function recordLaneOutcome(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const lane = normalizeLane(body.lane || body);
  const event = validateOutcome(lane, body, { source: "check", attribution: "confirmed" });
  const existing = readLaneEvents(root);
  if (existing.some(function (row) { return row.eventId === event.eventId; })) {
    return { duplicate: true, reason: "eventId already ingested", eventId: event.eventId };
  }
  const obsKey = observationKey(lane.key, event.changeId, event.checkerId, event.kind);
  if (existing.some(function (row) {
    return row.type === "outcome" && observationKey(row.laneKey, row.changeId, row.checkerId, row.kind) === obsKey;
  })) {
    return { duplicate: true, reason: "observation already ingested", eventId: event.eventId, observationKey: obsKey };
  }
  const stored = Object.assign({}, event, { laneKey: lane.key, observationKey: obsKey });
  const appended = appendEvent(root, stored, options);
  return { duplicate: false, eventId: appended.event.eventId, observationKey: obsKey, seq: appended.event.seq };
}

export function openLane(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const lane = normalizeLane(body.lane || body);
  const eventId = cleanField(body.eventId) || ["lane-open", lane.key].join(":");
  const existing = readLaneEvents(root);
  if (existing.some(function (row) { return row.eventId === eventId || (row.type === "lane-open" && row.laneKey === lane.key); })) {
    return { duplicate: true, reason: "lane already exists", eventId: eventId };
  }
  const stored = {
    type: "lane-open",
    eventId: eventId,
    lane: { repository: lane.repository, taskKind: lane.taskKind, model: lane.model },
    laneKey: lane.key,
  };
  const appended = appendEvent(root, stored, options);
  return { duplicate: false, eventId: appended.event.eventId, seq: appended.event.seq };
}

export function resolveLaneOutcome(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const existing = readLaneEvents(root);
  const targetEventId = cleanField(body.targetEventId);
  const targetObservationKey = cleanField(body.targetObservationKey);
  if (!targetEventId && !targetObservationKey) {
    throw new Error("targetEventId or targetObservationKey is required.");
  }
  const target = existing.find(function (row) {
    if (!row || row.type !== "outcome") return false;
    if (targetEventId && row.eventId === targetEventId) return true;
    if (targetObservationKey && row.observationKey === targetObservationKey) return true;
    return false;
  });
  if (!target) throw new Error("Disputed outcome was not found.");
  const lane = normalizeLane(target.lane);
  const resolution = requiredText(body.resolution, "resolution");
  if (!VALID_RESOLUTIONS.has(resolution)) throw new Error("resolution must be confirmed or rejected.");
  const eventId = cleanField(body.eventId)
    || ["resolve", target.eventId, resolution].join(":");
  if (existing.some(function (row) { return row.eventId === eventId; })) {
    return { duplicate: true, reason: "eventId already ingested", eventId: eventId, lane: storedLane(lane) };
  }
  if (existing.some(function (row) { return row.type === "resolve" && row.targetEventId === target.eventId; })) {
    return { duplicate: true, reason: "outcome already resolved", eventId: eventId, lane: storedLane(lane) };
  }
  const stored = {
    type: "resolve",
    eventId: eventId,
    lane: storedLane(lane),
    laneKey: lane.key,
    targetEventId: target.eventId,
    targetObservationKey: target.observationKey,
    resolution: resolution,
  };
  const appended = appendEvent(root, stored, options);
  return {
    duplicate: false,
    eventId: appended.event.eventId,
    seq: appended.event.seq,
    lane: stored.lane,
  };
}

function storedLane(lane) {
  return { repository: lane.repository, taskKind: lane.taskKind, model: lane.model };
}

function newLaneState(lane) {
  return {
    lane: { repository: lane.repository, taskKind: lane.taskKind, model: lane.model },
    key: lane.key,
    label: laneLabel(lane),
    rung: INITIAL_RUNG,
    labelRung: "L" + INITIAL_RUNG,
    reviewRate: reviewRateForRung(INITIAL_RUNG),
    reason: "New lane starts at the most-reviewed rung L0 (100% review).",
    cleanStreak: 0,
    counts: { clean: 0, defects: 0, pending: 0, observations: 0 },
    resolved: [],
    observations: {},
    pending: [],
    history: [],
    lastChange: null,
  };
}

function currentLane(lanes, lane) {
  let state = lanes.get(lane.key);
  if (!state) {
    state = newLaneState(lane);
    lanes.set(lane.key, state);
  }
  return state;
}

function pushHistory(state, entry) {
  state.history.push(entry);
  state.lastChange = entry;
  state.reason = entry.reason;
  state.labelRung = "L" + state.rung;
  state.reviewRate = reviewRateForRung(state.rung);
}

function applyResolvedOutcome(state, observation, seq, ts) {
  if (observation.kind === "clean") {
    state.counts.clean += 1;
    state.cleanStreak += 1;
    state.resolved.push({ seq: seq, kind: "clean", changeId: observation.changeId, checkerId: observation.checkerId });
    const from = state.rung;
    if (state.cleanStreak >= PROMOTION_CLEAN_STREAK && state.rung < TOP_RUNG) {
      state.rung += 1;
      state.cleanStreak = 0;
      const reason = "Promoted L" + from + " \u2192 L" + state.rung + " after "
        + PROMOTION_CLEAN_STREAK + " consecutive clean outcomes.";
      pushHistory(state, {
        seq: seq, ts: ts, action: "promote", fromRung: from, toRung: state.rung,
        reason: reason, changeId: observation.changeId, checkerId: observation.checkerId,
        kind: observation.kind, source: observation.source,
      });
    } else {
      const reason = "Clean outcome recorded for " + observation.changeId + "; clean streak "
        + state.cleanStreak + "/" + PROMOTION_CLEAN_STREAK + ".";
      pushHistory(state, {
        seq: seq, ts: ts, action: "clean", fromRung: from, toRung: state.rung,
        reason: reason, changeId: observation.changeId, checkerId: observation.checkerId,
        kind: observation.kind, source: observation.source,
      });
    }
  } else {
    state.counts.defects += 1;
    state.cleanStreak = 0;
    state.resolved.push({ seq: seq, kind: "defect", changeId: observation.changeId, checkerId: observation.checkerId });
    const recent = state.resolved.slice(-CLUSTER_WINDOW);
    const clusterCount = recent.filter(function (entry) { return entry.kind === "defect"; }).length;
    const step = clusterCount >= CLUSTER_DEFECTS ? CLUSTER_DEMOTION_STEP : SINGLE_DEFECT_DEMOTION_STEP;
    const from = state.rung;
    state.rung = Math.max(INITIAL_RUNG, state.rung - step);
    const reason = clusterCount >= CLUSTER_DEFECTS
      ? "Demoted L" + from + " \u2192 L" + state.rung + " after " + clusterCount
        + " confirmed defects in the last " + CLUSTER_WINDOW + " outcomes (cluster)."
      : "Demoted L" + from + " \u2192 L" + state.rung + " after confirmed defect on " + observation.changeId + ".";
    pushHistory(state, {
      seq: seq, ts: ts, action: "defect", fromRung: from, toRung: state.rung,
      reason: reason, changeId: observation.changeId, checkerId: observation.checkerId,
      kind: observation.kind, source: observation.source,
    });
  }
}

export function replayLaneEvents(events) {
  const list = Array.isArray(events) ? events.slice().sort(function (a, b) {
    return (Number(a && a.seq) || 0) - (Number(b && b.seq) || 0);
  }) : [];
  const lanes = new Map();
  const seenEventIds = new Set();
  for (let i = 0; i < list.length; i += 1) {
    const event = list[i];
    if (!event || typeof event !== "object" || !event.type) continue;
    if (event.eventId && seenEventIds.has(event.eventId)) continue;
    if (event.eventId) seenEventIds.add(event.eventId);
    const lane = normalizeLane(event.lane);
    const state = currentLane(lanes, lane);
    const seq = Number(event.seq) || i + 1;
    const ts = Number.isFinite(event.ts) ? event.ts : null;
    if (event.type === "lane-open") {
      pushHistory(state, {
        seq: seq, ts: ts, action: "open", fromRung: state.rung, toRung: state.rung,
        reason: "Lane created; new lane starts at the most-reviewed rung L0 (100% review).",
        changeId: null, checkerId: null, kind: null, source: null,
      });
      continue;
    }
    if (event.type === "outcome") {
      const obsKey = event.observationKey || observationKey(lane.key, event.changeId, event.checkerId, event.kind);
      if (Object.prototype.hasOwnProperty.call(state.observations, obsKey)) continue;
      const observation = {
        eventId: event.eventId || null,
        observationKey: obsKey,
        changeId: event.changeId,
        checkerId: event.checkerId,
        kind: event.kind,
        source: event.source || "check",
        attribution: event.attribution || "confirmed",
        status: event.attribution === "disputed" ? "pending" : "confirmed",
        seq: seq,
        ts: ts,
      };
      state.observations[obsKey] = observation;
      state.counts.observations += 1;
      if (observation.status === "pending") {
        state.pending.push({
          eventId: observation.eventId,
          observationKey: obsKey,
          changeId: observation.changeId,
          checkerId: observation.checkerId,
          kind: observation.kind,
          source: observation.source,
          ts: ts,
        });
        state.counts.pending = state.pending.length;
        pushHistory(state, {
          seq: seq, ts: ts, action: "disputed", fromRung: state.rung, toRung: state.rung,
          reason: "Disputed " + observation.kind + " outcome on " + observation.changeId
            + " is pending QA resolution and excluded from counts.",
          changeId: observation.changeId, checkerId: observation.checkerId,
          kind: observation.kind, source: observation.source,
        });
      } else {
        applyResolvedOutcome(state, observation, seq, ts);
      }
      continue;
    }
    if (event.type === "resolve") {
      const found = Object.values(state.observations).find(function (observation) {
        return (event.targetEventId && observation.eventId === event.targetEventId)
          || (event.targetObservationKey && observation.observationKey === event.targetObservationKey);
      });
      if (!found || found.status !== "pending") continue;
      state.pending = state.pending.filter(function (row) {
        return row.observationKey !== found.observationKey;
      });
      state.counts.pending = state.pending.length;
      if (event.resolution === "confirmed") {
        found.status = "confirmed";
        applyResolvedOutcome(state, found, seq, ts);
      } else if (event.resolution === "rejected") {
        found.status = "rejected";
        pushHistory(state, {
          seq: seq, ts: ts, action: "dispute-rejected", fromRung: state.rung, toRung: state.rung,
          reason: "Disputed " + found.kind + " outcome on " + found.changeId
            + " was rejected by QA; no rung change.",
          changeId: found.changeId, checkerId: found.checkerId,
          kind: found.kind, source: found.source,
        });
      }
    }
  }
  return {
    policy: reviewPolicy(),
    items: Array.from(lanes.values()).map(function (state) {
      return Object.assign({}, state, {
        pending: state.pending.slice(),
        history: state.history.slice(),
      });
    }),
  };
}

export function readLaneState(root) {
  return replayLaneEvents(readLaneEvents(root));
}

export function getLaneState(root, lane) {
  const normalized = normalizeLane(lane);
  const all = readLaneState(root);
  return all.items.find(function (item) { return item.key === normalized.key; }) || null;
}

// Deterministic per-change selection: no clock, no random source. Same lane
// revision + change id always yields the same draw; changing the rung changes
// the draw because the rung is part of the hashed input.
export function decideReview(options) {
  const input = options && typeof options === "object" ? options : {};
  const lane = normalizeLane(input.lane || input);
  const changeId = requiredText(input.changeId, "changeId");
  let state = null;
  if (input.state && Array.isArray(input.state.items)) {
    state = input.state.items.find(function (item) { return item.key === lane.key; }) || null;
  } else if (typeof input.root === "string" && input.root.length > 0) {
    state = getLaneState(input.root, lane);
  }
  const rung = state ? state.rung : INITIAL_RUNG;
  const reviewRate = reviewRateForRung(rung);
  const material = [LANE_POLICY_VERSION, lane.key, changeId, rung].join("|");
  const digest = createHash("sha256").update(material).digest();
  const draw = digest.readUInt32BE(0) % REVIEW_RATE_BASIS_POINTS;
  const threshold = reviewRate * 100;
  const reviewRequired = draw < threshold;
  const reason = "L" + rung + " reviews " + reviewRate + "% of changes; deterministic draw "
    + (draw / 100).toFixed(2) + "% " + (reviewRequired ? "falls inside" : "falls outside")
    + " the " + reviewRate + "% rate for change " + changeId + ".";
  return {
    lane: { repository: lane.repository, taskKind: lane.taskKind, model: lane.model },
    laneKey: lane.key,
    changeId: changeId,
    rung: rung,
    label: "L" + rung,
    reviewRate: reviewRate,
    policyVersion: LANE_POLICY_VERSION,
    draw: draw,
    drawPercent: draw / 100,
    reviewRequired: reviewRequired,
    reason: reason,
  };
}
