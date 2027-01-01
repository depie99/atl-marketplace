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

// v2: review decisions are persisted once at QA handoff (never re-drawn on
// demand), outcomes dedupe by resolved checker family, and resolved evidence
// counts once per change. v1 records replay unchanged.
export const LANE_POLICY_VERSION = 2;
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
const VALID_VERDICTS = new Set(["approved", "changes-requested"]);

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

// Checker families: an operator-managed mapping from checker id to a family
// name. Two checkers in one family are the same evidence source, so a change
// reported clean by both is one observation, not two. The resolved family is
// persisted on every observation, so editing the mapping later never rewrites
// historical replay. An unmapped checker falls back to its own id, and its
// clean observations earn no credit until the operator maps it.
export function readCheckerFamilies(events) {
  const mapping = {};
  const list = Array.isArray(events) ? events : [];
  for (let i = 0; i < list.length; i += 1) {
    const row = list[i];
    if (!row || row.type !== "families") continue;
    const families = row.families && typeof row.families === "object" && !Array.isArray(row.families) ? row.families : {};
    const keys = Object.keys(families);
    for (let k = 0; k < keys.length; k += 1) {
      const value = cleanField(families[keys[k]]);
      if (value) mapping[keys[k]] = value;
      else delete mapping[keys[k]];
    }
  }
  return mapping;
}

// Stable per-mapping event id: re-setting the exact same mapping is idempotent.
function familiesEventId(families) {
  const names = Object.keys(families).sort();
  const material = names.map(function (key) { return key + "=" + families[key]; }).join("\u001f");
  return "families:" + createHash("sha256").update(material).digest("hex").slice(0, 16);
}

export function setCheckerFamilies(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const raw = body.families && typeof body.families === "object" && !Array.isArray(body.families) ? body.families : null;
  if (!raw) throw new Error("families must be an object mapping checker id to family.");
  const families = {};
  const keys = Object.keys(raw);
  for (let i = 0; i < keys.length; i += 1) {
    const name = cleanField(keys[i]);
    const value = cleanField(raw[keys[i]]);
    if (!name || !value) throw new Error("families must map non-empty checker ids to non-empty families.");
    families[name] = value;
  }
  const eventId = cleanField(body.eventId) || familiesEventId(families);
  const existing = readLaneEvents(root);
  if (existing.some(function (row) { return row.eventId === eventId; })) {
    return { duplicate: true, eventId: eventId, checkerFamilies: readCheckerFamilies(existing) };
  }
  const appended = appendEvent(root, { type: "families", eventId: eventId, families: families }, options);
  return { duplicate: false, eventId: appended.event.eventId, seq: appended.event.seq, checkerFamilies: families };
}

// A handoff decision is keyed by lane, change id and the locked revision, so a
// resubmitted revision draws fresh and a retried handoff finds the recorded one.
export function decisionKey(laneKey, changeId, revision) {
  return [laneKey, changeId, revision].join("\u001f");
}

function observationKey(laneKey, changeId, family, kind) {
  return [laneKey, changeId, family, kind].join("\u001f");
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

// Assumes the caller holds the lane state lock; read-check-append inside one
// lock hold is what makes concurrent handoffs of the same revision share one
// persisted decision instead of each computing their own.
function appendEventLocked(root, event, options) {
  const paths = lanePaths(root);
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
}

function appendEvent(root, event, options) {
  const paths = lanePaths(root);
  fs.mkdirSync(paths.dir, { recursive: true });
  const lock = acquireLock(paths.lock, options && options.now !== undefined ? { now: options.now } : {});
  try {
    return appendEventLocked(root, event, options);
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

// Record one completed check or attributable defect. The family is resolved at
// intake from the operator mapping and persisted with the observation; the
// observation key (lane + change + family + kind) makes repeated reports from
// one family about the same change count once, even when the caller sends a
// new eventId. An explicit eventId is also idempotent across retries.
export function recordLaneOutcome(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const lane = normalizeLane(body.lane || body);
  const event = validateOutcome(lane, body, { source: "check", attribution: "confirmed" });
  const existing = readLaneEvents(root);
  if (existing.some(function (row) { return row.eventId === event.eventId; })) {
    return { duplicate: true, reason: "eventId already ingested", eventId: event.eventId };
  }
  const families = readCheckerFamilies(existing);
  // Until the operator manages any mapping, unmapped checkers credit as in
  // policy version 1 (compatibility with existing records). Once a mapping
  // exists, an unmapped checker is recorded for follow-up and its clean
  // observations earn no credit until the operator maps it; defects still
  // apply. The resolved family is persisted either way, so later mapping
  // changes never rewrite historical replay.
  const managed = Object.keys(families).length > 0;
  const familyKnown = managed ? Object.prototype.hasOwnProperty.call(families, event.checkerId) : true;
  const family = familyKnown && managed ? families[event.checkerId] : event.checkerId;
  const obsKey = observationKey(lane.key, event.changeId, family, event.kind);
  if (existing.some(function (row) {
    return row.type === "outcome" && row.observationKey === obsKey;
  })) {
    return { duplicate: true, reason: "observation already ingested", eventId: event.eventId, observationKey: obsKey };
  }
  const stored = Object.assign({}, event, {
    laneKey: lane.key,
    family: family,
    familyKnown: familyKnown,
    observationKey: obsKey,
  });
  const appended = appendEvent(root, stored, options);
  return { duplicate: false, eventId: appended.event.eventId, observationKey: obsKey, family: family, familyKnown: familyKnown, seq: appended.event.seq };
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
    counts: { clean: 0, defects: 0, pending: 0, observations: 0, followUp: 0 },
    resolved: [],
    observations: {},
    // Per-change evidence ledger (in replay only): at most one clean credit and
    // one cluster-contributing defect per change, so a second checker or a
    // second family reporting the same change never double-counts.
    changes: new Map(),
    followUp: [],
    decisions: [],
    reviews: [],
    ready: [],
    pending: [],
    history: [],
    lastChange: null,
  };
}

function changeRecord(state, changeId) {
  if (!state.changes.has(changeId)) {
    state.changes.set(changeId, { clean: null, defectCount: 0 });
  }
  return state.changes.get(changeId);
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

// Resolved evidence counts once per change: a change earns at most one clean
// credit and contributes at most one defect to the cluster window. A confirmed
// late defect supersedes the change's clean evidence and resets the streak.
// Unmapped checkers are recorded for follow-up and earn no clean credit.
function applyResolvedOutcome(state, observation, seq, ts) {
  const change = changeRecord(state, observation.changeId);
  if (observation.kind === "clean") {
    if (observation.familyKnown === false) {
      state.counts.followUp += 1;
      state.followUp.push({
        eventId: observation.eventId,
        observationKey: observation.observationKey,
        changeId: observation.changeId,
        checkerId: observation.checkerId,
        kind: observation.kind,
        source: observation.source,
        seq: seq,
        ts: ts,
      });
      pushHistory(state, {
        seq: seq, ts: ts, action: "follow-up", fromRung: state.rung, toRung: state.rung,
        reason: "Clean outcome on " + observation.changeId + " from unmapped checker "
          + observation.checkerId + " is recorded for follow-up; it earns no clean credit "
          + "until the operator maps it to a family.",
        changeId: observation.changeId, checkerId: observation.checkerId,
        kind: observation.kind, source: observation.source,
      });
      return;
    }
    if (change.defectCount > 0 || (change.clean && change.clean.supersededBy === null)) {
      pushHistory(state, {
        seq: seq, ts: ts, action: "clean-duplicate", fromRung: state.rung, toRung: state.rung,
        reason: "Change " + observation.changeId + " already has "
          + (change.defectCount > 0 ? "a confirmed defect" : "an active clean credit")
          + "; repeated clean evidence counts once.",
        changeId: observation.changeId, checkerId: observation.checkerId,
        kind: observation.kind, source: observation.source,
      });
      return;
    }
    change.clean = { seq: seq, checkerId: observation.checkerId, supersededBy: null };
    state.counts.clean += 1;
    state.cleanStreak += 1;
    state.resolved.push({ seq: seq, kind: "clean", changeId: observation.changeId, checkerId: observation.checkerId, superseded: false });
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
    return;
  }
  change.defectCount += 1;
  if (change.defectCount > 1) {
    pushHistory(state, {
      seq: seq, ts: ts, action: "defect-duplicate", fromRung: state.rung, toRung: state.rung,
      reason: "Change " + observation.changeId + " already has a confirmed defect; "
        + "repeated defect evidence counts once.",
      changeId: observation.changeId, checkerId: observation.checkerId,
      kind: observation.kind, source: observation.source,
    });
    return;
  }
  state.counts.defects += 1;
  if (change.clean) {
    // Late confirmed defect: the change's clean evidence is superseded and the
    // clean streak restarts from zero.
    change.clean.supersededBy = seq;
    state.counts.clean = Math.max(0, state.counts.clean - 1);
    for (let i = state.resolved.length - 1; i >= 0; i -= 1) {
      if (state.resolved[i].seq === change.clean.seq && state.resolved[i].changeId === observation.changeId) {
        state.resolved[i].superseded = true;
        break;
      }
    }
  }
  state.cleanStreak = 0;
  state.resolved.push({ seq: seq, kind: "defect", changeId: observation.changeId, checkerId: observation.checkerId, superseded: false });
  // Superseded clean evidence no longer occupies the cluster window.
  const recent = state.resolved.filter(function (entry) { return !entry.superseded; }).slice(-CLUSTER_WINDOW);
  const clusterCount = recent.filter(function (entry) { return entry.kind === "defect"; }).length;
  const step = clusterCount >= CLUSTER_DEFECTS ? CLUSTER_DEMOTION_STEP : SINGLE_DEFECT_DEMOTION_STEP;
  const from = state.rung;
  state.rung = Math.max(INITIAL_RUNG, state.rung - step);
  const superseded = change.clean !== null && change.clean.supersededBy !== null;
  const reason = (clusterCount >= CLUSTER_DEFECTS
    ? "Demoted L" + from + " \u2192 L" + state.rung + " after " + clusterCount
      + " confirmed defects in the last " + CLUSTER_WINDOW + " outcomes (cluster)."
    : "Demoted L" + from + " \u2192 L" + state.rung + " after confirmed defect on " + observation.changeId + ".")
    + (superseded ? " Superseded clean evidence for this change; clean streak reset." : "");
  pushHistory(state, {
    seq: seq, ts: ts, action: "defect", fromRung: from, toRung: state.rung,
    reason: reason, changeId: observation.changeId, checkerId: observation.checkerId,
    kind: observation.kind, source: observation.source,
  });
}

export function replayLaneEvents(events) {
  const list = Array.isArray(events) ? events.slice().sort(function (a, b) {
    return (Number(a && a.seq) || 0) - (Number(b && b.seq) || 0);
  }) : [];
  const lanes = new Map();
  const families = new Map();
  const seenEventIds = new Set();
  for (let i = 0; i < list.length; i += 1) {
    const event = list[i];
    if (!event || typeof event !== "object" || !event.type) continue;
    if (event.eventId && seenEventIds.has(event.eventId)) continue;
    if (event.eventId) seenEventIds.add(event.eventId);
    // The operator mapping is global, not lane-scoped; it carries no lane.
    if (event.type === "families") {
      const mapping = readCheckerFamilies([event]);
      const names = Object.keys(mapping);
      for (let k = 0; k < names.length; k += 1) families.set(names[k], mapping[names[k]]);
      continue;
    }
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
    if (event.type === "handoff") {
      const revision = cleanField(event.revision) || "";
      const key = event.decisionKey || decisionKey(lane.key, event.changeId, revision);
      if (!state.decisions.some(function (row) { return row.decisionKey === key; })) {
        const decision = event.decision && typeof event.decision === "object" ? event.decision : {};
        state.decisions.push({
          decisionKey: key,
          changeId: event.changeId,
          revision: revision,
          reviewRequired: decision.reviewRequired !== false,
          rung: decision.rung !== undefined ? decision.rung : state.rung,
          reviewRate: decision.reviewRate !== undefined ? decision.reviewRate : reviewRateForRung(state.rung),
          policyVersion: decision.policyVersion || LANE_POLICY_VERSION,
          reason: decision.reason || "Recorded handoff decision.",
          eventId: event.eventId || null,
          seq: seq,
          ts: ts,
        });
      }
      continue;
    }
    if (event.type === "review-complete") {
      const revision = cleanField(event.revision) || "";
      const key = event.decisionKey || decisionKey(lane.key, event.changeId, revision);
      if (!state.reviews.some(function (row) { return row.decisionKey === key; })) {
        state.reviews.push({
          decisionKey: key,
          changeId: event.changeId,
          revision: revision,
          verdict: VALID_VERDICTS.has(event.verdict) ? event.verdict : "approved",
          reviewer: event.reviewer || null,
          eventId: event.eventId || null,
          seq: seq,
          ts: ts,
        });
      }
      continue;
    }
    if (event.type === "ready") {
      const revision = cleanField(event.revision) || "";
      const key = event.decisionKey || decisionKey(lane.key, event.changeId, revision);
      if (!state.ready.some(function (row) { return row.decisionKey === key; })) {
        state.ready.push({
          decisionKey: key,
          changeId: event.changeId,
          revision: revision,
          eventId: event.eventId || null,
          seq: seq,
          ts: ts,
        });
      }
      continue;
    }
    if (event.type === "outcome") {
      const obsKey = event.observationKey || observationKey(lane.key, event.changeId, event.family || event.checkerId, event.kind);
      if (Object.prototype.hasOwnProperty.call(state.observations, obsKey)) continue;
      const observation = {
        eventId: event.eventId || null,
        observationKey: obsKey,
        changeId: event.changeId,
        checkerId: event.checkerId,
        // v1 records carry no family: they were keyed by raw checker id and
        // credited as known evidence. New records always carry both fields.
        family: event.family || null,
        familyKnown: event.familyKnown === undefined ? true : event.familyKnown !== false,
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
  const checkerFamilies = {};
  families.forEach(function (value, key) { checkerFamilies[key] = value; });
  return {
    policy: reviewPolicy(),
    checkerFamilies: checkerFamilies,
    items: Array.from(lanes.values()).map(function (state) {
      const item = Object.assign({}, state);
      delete item.changes;
      item.pending = state.pending.slice();
      item.history = state.history.slice();
      item.resolved = state.resolved.slice();
      item.followUp = state.followUp.slice();
      item.decisions = state.decisions.slice();
      item.reviews = state.reviews.slice();
      item.ready = state.ready.slice();
      return item;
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

// Deterministic per-change selection: no clock, no random source. The draw is
// computed only at QA handoff, when the change id and its locked revision are
// known; the same inputs always yield the same draw, and a new revision or a
// rung change produces a fresh draw because both are part of the hashed input.
export function decideReview(options) {
  const input = options && typeof options === "object" ? options : {};
  const lane = normalizeLane(input.lane || input);
  const changeId = requiredText(input.changeId, "changeId");
  const revision = cleanField(input.revision) || "";
  let state = null;
  if (input.state && Array.isArray(input.state.items)) {
    state = input.state.items.find(function (item) { return item.key === lane.key; }) || null;
  } else if (typeof input.root === "string" && input.root.length > 0) {
    state = getLaneState(input.root, lane);
  }
  const rung = state ? state.rung : INITIAL_RUNG;
  const reviewRate = reviewRateForRung(rung);
  const material = [LANE_POLICY_VERSION, lane.key, changeId, revision, rung].join("|");
  const digest = createHash("sha256").update(material).digest();
  const draw = digest.readUInt32BE(0) % REVIEW_RATE_BASIS_POINTS;
  const threshold = reviewRate * 100;
  const reviewRequired = draw < threshold;
  const reason = "L" + rung + " reviews " + reviewRate + "% of changes; deterministic draw "
    + (draw / 100).toFixed(2) + "% " + (reviewRequired ? "falls inside" : "falls outside")
    + " the " + reviewRate + "% rate for change " + changeId
    + (revision ? " revision " + revision : "") + ".";
  return {
    lane: { repository: lane.repository, taskKind: lane.taskKind, model: lane.model },
    laneKey: lane.key,
    changeId: changeId,
    revision: revision || null,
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

function manualDecision(lane, changeId, revision, reason) {
  return {
    lane: storedLane(lane),
    laneKey: lane.key,
    changeId: changeId || null,
    revision: revision || null,
    reviewRequired: true,
    manual: true,
    rung: null,
    label: null,
    reviewRate: null,
    policyVersion: LANE_POLICY_VERSION,
    draw: null,
    drawPercent: null,
    reason: reason,
  };
}

// The QA handoff referee. Called once when a change reaches QA with its
// revision locked: it persists exactly one review decision per (lane, change,
// revision) inside the existing ledger lock, so concurrent submissions of the
// same revision share the recorded decision and a new revision draws fresh.
// Missing provenance (no change id or no locked revision) or a failed ledger
// write never guesses a draw - the change is routed to manual review and the
// failure mode is named in the reason. The decision is private: it is stored
// in the ledger and shown only through the reviewer lookup, never recomputed
// for arbitrary ids.
export function recordHandoffDecision(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const lane = normalizeLane(body.lane || body);
  const changeId = cleanField(body.changeId);
  const revision = cleanField(body.revision);
  if (!changeId || !revision) {
    const reason = !changeId
      ? "Manual review: the handoff is missing the change id."
      : "Manual review: the handoff for " + changeId + " is missing its locked revision.";
    return { ok: true, manual: true, persisted: false, duplicate: false, decision: manualDecision(lane, changeId, revision, reason) };
  }
  const paths = lanePaths(root);
  const key = decisionKey(lane.key, changeId, revision);
  let lock = null;
  try {
    lock = acquireLock(paths.lock, options && options.now !== undefined ? { now: options.now } : {});
    const existing = readLaneEvents(root);
    const found = existing.find(function (row) {
      return row.type === "handoff" && row.decisionKey === key;
    });
    if (found) {
      return { ok: true, manual: false, persisted: true, duplicate: true, eventId: found.eventId, decision: found.decision };
    }
    const drawn = decideReview({ state: replayLaneEvents(existing), lane: lane, changeId: changeId, revision: revision });
    const decision = {
      lane: storedLane(lane),
      laneKey: lane.key,
      changeId: changeId,
      revision: revision,
      reviewRequired: drawn.reviewRequired,
      rung: drawn.rung,
      label: drawn.label,
      reviewRate: drawn.reviewRate,
      policyVersion: drawn.policyVersion,
      draw: drawn.draw,
      drawPercent: drawn.drawPercent,
      reason: drawn.reason,
    };
    const event = {
      type: "handoff",
      eventId: cleanField(body.eventId) || ["handoff", lane.key, changeId, revision].join(":"),
      lane: storedLane(lane),
      laneKey: lane.key,
      changeId: changeId,
      revision: revision,
      decisionKey: key,
      decision: decision,
    };
    const appended = appendEventLocked(root, event, options);
    return { ok: true, manual: false, persisted: true, duplicate: false, eventId: appended.event.eventId, seq: appended.event.seq, decision: decision };
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    return {
      ok: true,
      manual: true,
      persisted: false,
      duplicate: false,
      error: message,
      decision: manualDecision(lane, changeId, revision,
        "Manual review: the review decision for " + changeId + " revision " + revision
        + " could not be persisted (" + message + ")."),
    };
  } finally {
    if (lock) lock.release();
  }
}

// Reviewer-only: returns the decisions already recorded at handoff for a lane,
// optionally narrowed to one change, with their review/ready status. Never
// computes a decision for an id that has no recorded handoff.
export function laneReviewDecisions(root, lane, changeId) {
  const normalized = normalizeLane(lane);
  const state = getLaneState(root, normalized);
  if (!state) return [];
  const filter = cleanField(changeId);
  const readyKeys = new Set(state.ready.map(function (row) { return row.decisionKey; }));
  const reviewedKeys = new Set(state.reviews.map(function (row) { return row.decisionKey; }));
  return state.decisions
    .filter(function (row) { return !filter || row.changeId === filter; })
    .map(function (row) {
      return Object.assign({}, row, {
        reviewComplete: reviewedKeys.has(row.decisionKey),
        ready: readyKeys.has(row.decisionKey),
      });
    });
}

// The reviewer records a completed review of exactly the submitted revision.
export function completeLaneReview(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const lane = normalizeLane(body.lane || body);
  const changeId = requiredText(body.changeId, "changeId");
  const revision = requiredText(body.revision, "revision");
  const verdict = requiredText(body.verdict, "verdict");
  if (!VALID_VERDICTS.has(verdict)) throw new Error("verdict must be approved or changes-requested.");
  const key = decisionKey(lane.key, changeId, revision);
  const eventId = cleanField(body.eventId) || ["review-complete", key, verdict].join(":");
  const existing = readLaneEvents(root);
  if (existing.some(function (row) { return row.eventId === eventId; })) {
    return { duplicate: true, eventId: eventId, decisionKey: key };
  }
  if (existing.some(function (row) { return row.type === "review-complete" && row.decisionKey === key; })) {
    return { duplicate: true, reason: "review already completed for this revision", eventId: eventId, decisionKey: key };
  }
  const stored = {
    type: "review-complete",
    eventId: eventId,
    lane: storedLane(lane),
    laneKey: lane.key,
    changeId: changeId,
    revision: revision,
    decisionKey: key,
    verdict: verdict,
    reviewer: cleanField(body.reviewer),
  };
  const appended = appendEvent(root, stored, options);
  return { duplicate: false, eventId: appended.event.eventId, seq: appended.event.seq, decisionKey: key };
}

// A selected revision can only be marked ready once a completed review of that
// exact revision exists; an unselected revision is ready at handoff. The gate
// runs inside the ledger lock so a concurrent completion and ready-marking
// cannot interleave between the check and the persisted event.
export function markLaneReady(root, input, options) {
  const body = input && typeof input === "object" ? input : {};
  const lane = normalizeLane(body.lane || body);
  const changeId = requiredText(body.changeId, "changeId");
  const revision = requiredText(body.revision, "revision");
  const key = decisionKey(lane.key, changeId, revision);
  const paths = lanePaths(root);
  let lock = null;
  try {
    lock = acquireLock(paths.lock, options && options.now !== undefined ? { now: options.now } : {});
    const existing = readLaneEvents(root);
    if (existing.some(function (row) { return row.type === "ready" && row.decisionKey === key; })) {
      return { ok: true, ready: true, duplicate: true, reason: "Revision already marked ready.", decisionKey: key };
    }
    const handoff = existing.find(function (row) { return row.type === "handoff" && row.decisionKey === key; });
    if (!handoff) {
      return {
        ok: false,
        ready: false,
        reason: "No review decision has been recorded for " + changeId + " revision " + revision
          + "; hand the change off first.",
        decisionKey: key,
      };
    }
    const requiresReview = !(handoff.decision && handoff.decision.reviewRequired === false);
    if (requiresReview && !existing.some(function (row) { return row.type === "review-complete" && row.decisionKey === key; })) {
      return {
        ok: false,
        ready: false,
        reason: "Change " + changeId + " revision " + revision
          + " was selected for review; complete the review of this revision before marking it ready.",
        decisionKey: key,
      };
    }
    const eventId = cleanField(body.eventId) || ["ready", key].join(":");
    const stored = {
      type: "ready",
      eventId: eventId,
      lane: storedLane(lane),
      laneKey: lane.key,
      changeId: changeId,
      revision: revision,
      decisionKey: key,
      reviewed: requiresReview,
    };
    const appended = appendEventLocked(root, stored, options);
    return {
      ok: true,
      ready: true,
      duplicate: false,
      eventId: appended.event.eventId,
      seq: appended.event.seq,
      reason: requiresReview
        ? "Review of " + changeId + " revision " + revision + " is complete; revision marked ready."
        : "Not selected for review at handoff; revision marked ready.",
      decisionKey: key,
    };
  } finally {
    if (lock) lock.release();
  }
}
