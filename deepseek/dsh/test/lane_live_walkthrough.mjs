// Live QA walkthrough for #175 lane review policy + #174 refusal copy.
//
// Runs the real host plugin routes in-process, drives the real Trust tab client
// through Playwright, restarts the host runtime on the same durable workspace,
// verifies persisted lane state and deterministic review decisions, and writes
// screenshot + JSON evidence under deepseek/evidence/.
//
// Run: node deepseek/dsh/test/lane_live_walkthrough.mjs
// Test-only browser tooling (esbuild, playwright, react) is loaded from
// ATL_TEST_NODE_MODULES or the sibling wt-atl-165 workspace when present.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { apply } from "../../plugins/atl-trust-host.mjs";
import { guardDenial, ceilingRefusalMessage } from "../../plugins/atl-trust-host.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const EVIDENCE_DIR = path.join(ROOT, "deepseek", "evidence");
const TEST_NODE_MODULES = resolveTestNodeModules();
const testRequire = createRequire(path.join(TEST_NODE_MODULES, "package.json"));
const esbuild = testRequire("esbuild");
const { chromium } = testRequire("playwright");

function resolveTestNodeModules() {
  const candidates = [
    process.env.ATL_TEST_NODE_MODULES,
    path.resolve(ROOT, "..", "wt-atl-165", "node_modules"),
    path.resolve(ROOT, "node_modules"),
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "esbuild")) && fs.existsSync(path.join(candidate, "playwright"))) return candidate;
  }
  throw new Error("Set ATL_TEST_NODE_MODULES to a node_modules directory with esbuild, playwright and react.");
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

function startRuntime(root) {
  const fake = fakeCtx();
  apply(fake.ctx, { root });
  const routeMap = new Map(fake.routes.map((route) => [route.path, route]));
  return {
    routes: routeMap,
    async action(body) {
      const route = routeMap.get("/api/atl/trust/action");
      const response = await route.fetch(new Request("http://127.0.0.1/api/atl/trust/action", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }));
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "action failed");
      return json;
    },
    async snapshot() {
      const route = routeMap.get("/api/atl/trust/snapshot");
      const response = await route.fetch(new Request("http://127.0.0.1/api/atl/trust/snapshot?session=s1"));
      return response.json();
    },
  };
}

function themeCss() {
  return `
:root {
  --dsw-alias-bg-layer-1: #ffffff;
  --dsw-alias-bg-layer-2: #f3f5f8;
  --dsw-alias-border-l1: #d8dde5;
  --dsw-alias-border-l2: #9aa7b8;
  --dsw-alias-button-primary-fill: #1d4ed8;
  --dsw-alias-label-primary: #172033;
  --dsw-alias-label-secondary: #4b5870;
  --dsw-alias-label-tertiary: #758196;
  --dsw-alias-state-business-primary: #2563eb;
  --dsw-alias-state-done-primary: #15803d;
  --dsw-alias-state-error-primary: #b91c1c;
  --dsw-alias-state-success-primary: #15803d;
  --dsw-alias-state-warn-primary: #b45309;
}
* { box-sizing: border-box; }
body { margin: 0; background: #eef1f6; color: var(--dsw-alias-label-primary); font-family: "Segoe UI", system-ui, sans-serif; }
.walkthrough-shell { max-width: 760px; margin: 24px auto; padding: 0 16px 32px; }
.walkthrough-banner { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0 0 12px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; }
.walkthrough-panel { background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; padding: 20px 24px; }
.denial-card { margin: 0 0 16px; padding: 16px 18px; border: 1px solid var(--dsw-alias-border-l1); border-left: 4px solid var(--dsw-alias-state-error-primary); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.denial-card h2 { margin: 0 0 8px; font-size: 14px; }
.denial-card p { margin: 0 0 10px; font-size: 14px; line-height: 1.5; }
.denial-card code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12px; color: var(--dsw-alias-label-secondary); }
`;
}

function pageShell(bodyHtml) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ATL QA walkthrough</title><style>${themeCss()}</style></head><body>${bodyHtml}</body></html>`;
}

function startServer(runtime, clientBundle) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://127.0.0.1");
      if (url.pathname === "/") {
        res.setHeader("content-type", "text/html; charset=utf-8");
        res.end(pageShell(`<div class="walkthrough-shell"><div class="walkthrough-banner"><span>ATL Trust tab \u00b7 QA review lanes</span><span>synthetic workspace data</span></div><div class="walkthrough-panel"><div id="root"></div></div></div><script src="/bundle.js"></script>`));
        return;
      }
      if (url.pathname === "/bundle.js") {
        res.setHeader("content-type", "text/javascript; charset=utf-8");
        res.end(clientBundle);
        return;
      }
      if (url.pathname === "/refusal") {
        const perPath = guardDenial(ceilingRefusalMessage("production_ops", 1, 2));
        const generic = guardDenial(ceilingRefusalMessage("feature_work", 3, 4));
        const escape = (value) => String(value).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
        res.setHeader("content-type", "text/html; charset=utf-8");
        res.end(pageShell(`<div class="walkthrough-shell"><div class="walkthrough-banner"><span>ATL host refusal copy \u00b7 rendered from the real formatter</span><span>synthetic classes and levels</span></div>
          <div class="denial-card"><h2>Per-path ceiling refusal</h2><p>${escape(perPath.reason)}</p><code>${escape(perPath.info.name)} \u00b7 ${escape(perPath.info.code)}</code></div>
          <div class="denial-card"><h2>Generic task-class ceiling refusal</h2><p>${escape(generic.reason)}</p><code>${escape(generic.info.name)} \u00b7 ${escape(generic.info.code)}</code></div>
        </div>`));
        return;
      }
      const route = runtime.routes.get(url.pathname);
      if (!route || !route.methods.includes(req.method)) {
        res.writeHead(404);
        res.end();
        return;
      }
      let body = "";
      for await (const chunk of req) body += chunk;
      const request = new Request(url.href, {
        method: req.method,
        headers: req.headers,
        ...(req.method === "GET" || req.method === "HEAD" ? {} : { body }),
      });
      const response = await route.fetch(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      res.writeHead(500, { "content-type": "text/plain" });
      res.end(error && error.stack ? error.stack : String(error));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({
      server,
      url: "http://127.0.0.1:" + server.address().port,
      close: () => new Promise((done) => { server.closeAllConnections(); server.close(done); }),
    }));
  });
}

function git(args) {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch (error) {
    return "";
  }
}

function buildClient() {
  const result = esbuild.buildSync({
    entryPoints: [path.join(HERE, "lane_live_entry.mjs")],
    bundle: true,
    write: false,
    platform: "browser",
    format: "iife",
    target: "chrome120",
    nodePaths: [TEST_NODE_MODULES],
    define: { "process.env.NODE_ENV": '"production"', __ATL_VERSION__: '"walkthrough"' },
    logLevel: "silent",
  });
  return result.outputFiles[0].text;
}

function chromiumExecutable() {
  if (process.env.ATL_CHROMIUM_EXECUTABLE && fs.existsSync(process.env.ATL_CHROMIUM_EXECUTABLE)) return process.env.ATL_CHROMIUM_EXECUTABLE;
  try {
    const bundled = chromium.executablePath();
    if (bundled && fs.existsSync(bundled)) return bundled;
  } catch (error) { /* fall through to the installed Playwright cache */ }
  const local = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "ms-playwright") : "";
  const candidates = local ? [
    path.join(local, "chromium_headless_shell-1248", "chrome-headless-shell-win64", "chrome-headless-shell.exe"),
    path.join(local, "chromium-1248", "chrome-win64", "chrome.exe"),
    path.join(local, "chromium-1248", "chrome-win", "chrome.exe"),
  ] : [];
  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

async function waitForCard(page, predicate, description, timeout = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const card = page.locator('[data-atl="lane-card"]').first();
    if (await card.count()) {
      const text = await card.innerText();
      if (predicate(text)) return text;
    }
    await page.waitForTimeout(100);
  }
  const text = await page.locator("body").innerText().catch(() => "");
  throw new Error("Timed out waiting for " + description + ". Page said:\n" + text);
}

async function recordOutcomeViaUi(page, values) {
  await page.locator('[data-atl="lane-change"]').fill(values.changeId);
  await page.locator('[data-atl="lane-checker"]').fill(values.checkerId || "qa-checker");
  await page.locator('[data-atl="lane-kind"]').selectOption(values.kind || "clean");
  await page.locator('[data-atl="lane-source"]').selectOption(values.source || "check");
  await page.locator('[data-atl="lane-attribution"]').selectOption(values.attribution || "confirmed");
  await page.locator('[data-atl="lane-record"]').click();
}

async function main() {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "atl-lane-live-"));
  const clientBundle = buildClient();
  const evidence = {
    testedAt: new Date().toISOString(),
    testedRevision: git(["rev-parse", "HEAD"]) || "unknown",
    workingTreeChanges: git(["status", "--porcelain"]).split(/\r?\n/).filter(Boolean),
    environment: {
      node: process.version,
      platform: process.platform + " " + process.arch,
      browser: "Playwright Chromium (headless)",
      workspace,
    },
    cases: [],
  };
  const seen = [];
  const record = (name, expected, observed) => {
    seen.push({ name, status: "PASS", expected, observed });
    console.log("PASS " + name + " \u2014 " + observed);
  };

  let browser;
  let servers = [];
  try {
    const lane = { repository: "synthetic-repo", taskKind: "feature_work", model: "synthetic-model" };
    const runtime1 = startRuntime(workspace);
    const server1 = await startServer(runtime1, clientBundle);
    servers.push(server1);
    const executablePath = chromiumExecutable();
    browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
    const context = await browser.newContext({ viewport: { width: 1040, height: 1100 } });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto(server1.url + "/");
    await page.locator('[data-atl="lanes-section"]').waitFor({ timeout: 8000 });

    // 1. Create a fresh lane through the actual Trust tab interface.
    await page.locator('[data-atl="lane-repo"]').fill(lane.repository);
    await page.locator('[data-atl="lane-task-kind"]').fill(lane.taskKind);
    await page.locator('[data-atl="lane-model"]').fill(lane.model);
    await page.locator('[data-atl="lane-create"]').click();
    const createdText = await waitForCard(page, (text) => text.includes("synthetic-repo \u00b7 feature_work \u00b7 synthetic-model") && text.includes("L0") && text.includes("100% review"), "fresh lane at L0 100%");
    assert.match(createdText, /Rung L0/);
    assert.match(createdText, /100% review/);
    record("live: create fresh lane in Trust tab", "new lane shows L0, 100% review, reason", "lane-card shows L0 \u00b7 100% review \u00b7 new-lane reason");

    // 2. Record five completed clean checks through the UI: promotion boundary.
    for (let i = 1; i <= 4; i += 1) {
      await recordOutcomeViaUi(page, { changeId: "SYN-C-00" + i, kind: "clean", source: "check" });
      await waitForCard(page, (text) => text.includes(i + " clean"), "clean count " + i);
      const text = await page.locator('[data-atl="lane-card"]').first().innerText();
      assert.match(text, /Rung L0/);
    }
    await recordOutcomeViaUi(page, { changeId: "SYN-C-005", kind: "clean", source: "check" });
    const promotedText = await waitForCard(page, (text) => text.includes("Rung L1") && text.includes("80% review"), "L1 after 5 clean");
    assert.match(promotedText, /5 clean/);
    assert.match(promotedText, /Promoted L0 \u2192 L1 after 5 consecutive clean outcomes/);
    record("live: promotion boundary at 5 clean outcomes", "4 cleans stay L0; 5th promotes to L1 80%", "Trust tab shows L1 \u00b7 80% review \u00b7 promoted reason");

    // 3. Record a late post-merge defect for the older change: demotion + explanation.
    await recordOutcomeViaUi(page, {
      changeId: "SYN-C-001", checkerId: "synthetic-postmerge-qa",
      kind: "defect", source: "fixup", attribution: "confirmed",
    });
    const demotedText = await waitForCard(page, (text) => text.includes("Rung L0") && text.includes("Demoted L1 \u2192 L0 after confirmed defect on SYN-C-001"), "late defect demotion");
    assert.match(demotedText, /100% review/);
    assert.match(demotedText, /5 clean \u00b7 1 defect/);
    record("live: late post-merge defect demotes lane", "L1 80% -> L0 100%, reason names SYN-C-001", "Trust tab shows L0 \u00b7 100% review \u00b7 Demoted L1 -> L0 after confirmed defect on SYN-C-001");

    // 4. Ask the referee for a per-change review decision through the UI.
    await page.locator('[data-atl="lane-decision-change"]').fill("SYN-C-010");
    await page.locator('[data-atl="lane-decision-check"]').click();
    const decisionResult = page.locator('[data-atl="lane-decision-result"]');
    await decisionResult.waitFor({ timeout: 5000 });
    const decisionText = await decisionResult.innerText();
    assert.match(decisionText, /Review required/);
    assert.match(decisionText, /L0 reviews 100% of changes/);
    assert.match(decisionText, /SYN-C-010/);
    const hostDecision = await runtime1.action({ action: "lane-decide-review", lane, changeId: "SYN-C-010" });
    assert.equal(hostDecision.decision.reviewRequired, true);
    assert.equal(hostDecision.decision.rung, 0);
    assert.equal(hostDecision.decision.reviewRate, 100);
    record("live: attributable defect changes review decision", "decision requires review at L0 100% with explanation", decisionText.replace(/\s+/g, " "));

    const beforeRestart = await runtime1.snapshot();
    const beforeLane = beforeRestart.lanes.items.find((item) => item.lane.repository === lane.repository);
    assert.equal(beforeLane.history.length, 7);

    // 5. Restart the runtime and reopen the actual interface on the same workspace.
    await page.close();
    await context.close();
    await server1.close();
    servers = [];
    const runtime2 = startRuntime(workspace);
    const server2 = await startServer(runtime2, clientBundle);
    servers.push(server2);
    const context2 = await browser.newContext({ viewport: { width: 1040, height: 1100 } });
    const page2 = await context2.newPage();
    const pageErrors2 = [];
    page2.on("pageerror", (error) => pageErrors2.push(error.message));
    await page2.goto(server2.url + "/");
    const persistedText = await waitForCard(page2, (text) => text.includes("Rung L0") && text.includes("Demoted L1 \u2192 L0 after confirmed defect on SYN-C-001"), "persisted lane after restart");
    assert.match(persistedText, /100% review/);
    assert.match(persistedText, /5 clean \u00b7 1 defect/);
    const afterRestart = await runtime2.snapshot();
    const afterLane = afterRestart.lanes.items.find((item) => item.lane.repository === lane.repository);
    assert.equal(afterLane.rung, 0);
    assert.equal(afterLane.reviewRate, 100);
    assert.equal(afterLane.counts.clean, 5);
    assert.equal(afterLane.counts.defects, 1);
    assert.equal(afterLane.history.length, beforeLane.history.length);
    assert.equal(afterLane.reason, "Demoted L1 \u2192 L0 after confirmed defect on SYN-C-001.");
    record("live: restart preserves lane history and current rate", "fresh runtime replays L0, 100%, counts and history", "after restart lane is L0 \u00b7 100% \u00b7 5 clean \u00b7 1 defect \u00b7 history " + afterLane.history.length + " entries");

    // Re-run the UI decision check on the restarted runtime for the screenshot.
    await page2.locator('[data-atl="lane-decision-change"]').fill("SYN-C-010");
    await page2.locator('[data-atl="lane-decision-check"]').click();
    const decisionResult2 = page2.locator('[data-atl="lane-decision-result"]');
    await decisionResult2.waitFor({ timeout: 5000 });
    assert.match(await decisionResult2.innerText(), /Review required/);
    await page2.screenshot({ path: path.join(EVIDENCE_DIR, "lane-review-policy.png"), fullPage: true });
    assert.deepEqual(pageErrors, []);
    assert.deepEqual(pageErrors2, []);
    record("live: screenshot evidence of Trust tab lane state", "screenshot shows lane rung, rate, reason, counts and decision", "deepseek/evidence/lane-review-policy.png");

    // 6. Refusal copy screenshot: rendered from actual exported host formatters.
    const refusalPage = await context2.newPage();
    await refusalPage.setViewportSize({ width: 1040, height: 720 });
    await refusalPage.goto(server2.url + "/refusal");
    const refusalText = await refusalPage.locator("body").innerText();
    assert.match(refusalText, /ATL's production_ops ceiling L1 does not delegate this action\. This action requires L2\./);
    assert.match(refusalText, /ATL's feature_work ceiling L3 does not delegate this action\. This action requires L4\./);
    assert.match(refusalText, /ATL_TOOL_CEILING/);
    await refusalPage.screenshot({ path: path.join(EVIDENCE_DIR, "refusal-message.png"), fullPage: true });
    record("live: refusal message screenshot", "per-path and generic messages show class, ceiling, required level and ATL_TOOL_CEILING", "deepseek/evidence/refusal-message.png");

    evidence.cases = seen;
    evidence.result = "PASS";
    fs.writeFileSync(path.join(EVIDENCE_DIR, "lane-live-walkthrough.json"), JSON.stringify(evidence, null, 2) + "\n");
    console.log("PASS live walkthrough complete \u2014 evidence written to deepseek/evidence/");
  } finally {
    try { await browser?.close(); } catch (error) { /* best effort */ }
    for (const server of servers) { try { await server.close(); } catch (error) { /* best effort */ } }
    try { fs.rmSync(workspace, { recursive: true, force: true }); } catch (error) { /* best effort */ }
  }
}

await main();
