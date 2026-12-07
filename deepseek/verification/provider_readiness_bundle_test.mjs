// Shipped-bundle check for depie99/atl-marketplace#1: a provider entry's
// `ready` state must reflect what the machine can actually run, the wire must
// come from the entry instead of being forced, a corrupt usage file must not
// break plan views, CODEX_HOME must reach the auth probe, and no secret may
// arrive through argv. Every assertion runs against the files in this bundle,
// so a future sync that drops the behaviour fails here.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadUserProviders, saveUserProviders, upsertProvider, validateProviderEntry, wireMismatches,
  registryPath,
} from "../runtime/lib/userProviders.mjs";
import { builtinAuthStatus } from "../runtime/lib/providers.mjs";
import { quotaStatus } from "../runtime/lib/provider-quota.mjs";
import { invokePlanningProvider } from "../runtime/lib/plan-model.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "atl-provider-readiness-"));
const projectRoot = path.join(scratch, "project");
fs.mkdirSync(path.join(projectRoot, ".trust", "manager"), { recursive: true });
process.env.ATL_HOME = path.join(scratch, "home");

try {
  // 1. `ready` means launchable: an absent CLI is named, not assumed present.
  const cli = entry => ({ id: "cli", worker: "claude", base_url: "https://api.example.com/anthropic", api_key: "k", protocol: "anthropic", model: "m", ...entry });
  const missing = validateProviderEntry(cli(), { env: { PATH: "" }, platform: "linux" });
  assert.equal(missing.length, 1, `an empty PATH must produce exactly one problem, got ${missing.join("; ")}`);
  assert.match(missing[0], /required CLI "claude" was not found on PATH/);
  assert.equal(validateProviderEntry(cli(), { env: { PATH: "" }, platform: "linux" })[0], missing[0], "the message names the missing binary");

  // 2. A plain OpenAI-compatible relay plans with a chat-completions call —
  //    the bundle previously force-fed codex's responses wire and 404'd.
  const relay = { id: "relay", worker: "openai-http", base_url: "https://api.example.com/v1", api_key: "k", protocol: "openai", wire: "chat-completions", model: "m" };
  assert.deepEqual(validateProviderEntry(relay, { env: { PATH: "" }, platform: "linux" }), [], "an OpenAI-compatible relay with an explicit wire is ready");
  const forced = validateProviderEntry({ ...relay, worker: "codex", wire: "" }, { env: { PATH: "" }, platform: "linux" });
  assert.ok(forced.some(problem => /expected wire: responses/.test(problem)), "a relay on the responses wire must fail validation with the expected wire");
  assert.match(wireMismatches("codex", "https://api.example.com/v1", { protocol: "openai", wire: "chat-completions" }).join("\n"), /use worker "openai-http"/);

  let relayPath = null;
  const relayServer = createServer((request, response) => {
    relayPath = request.url;
    let body = "";
    request.on("data", chunk => { body += chunk; });
    request.on("end", () => {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ choices: [{ message: { content: `planned for ${JSON.parse(body).model}` } }] }));
    });
  });
  await new Promise(resolve => relayServer.listen(0, "127.0.0.1", resolve));
  const localRelay = {
    id: "local-relay", worker: "openai-http", protocol: "openai", wire: "chat-completions",
    base_url: `http://127.0.0.1:${relayServer.address().port}/v1`, api_key: "k", model: "relay-model",
  };
  try {
    assert.deepEqual(validateProviderEntry(localRelay, { env: { PATH: "" }, platform: "linux" }), [], "a loopback relay is ready without any local CLI");
    const relayLog = path.join(projectRoot, ".trust", "manager", "plan-studio", "relay", "provider.log");
    const planned = await invokePlanningProvider(projectRoot, localRelay, { request: { prompt: "plan this" }, logPath: relayLog });
    assert.equal(planned.code, 0);
    assert.equal(planned.text, "planned for relay-model");
    assert.equal(relayPath, "/v1/chat/completions", "the relay must receive the chat-completions path it advertises");
    assert.match(fs.readFileSync(relayLog, "utf8"), /\[response\] planned for relay-model/, "an HTTP planning call leaves the same audit transcript as a spawned worker");
  } finally {
    await new Promise(resolve => relayServer.close(resolve));
  }

  // 3. A freshly written registry is owner-only, and a looser file is tightened on read.
  const registry = loadUserProviders();
  upsertProvider(registry, "private", { worker: "openai-http", protocol: "openai", wire: "chat-completions", base_url: "https://api.example.com/v1", api_key: "secret-value", model: "m" });
  saveUserProviders(registry);
  const file = registryPath();
  if (process.platform !== "win32") {
    assert.equal(fs.statSync(file).mode & 0o777, 0o600, "providers.json must be written 0600");
    fs.chmodSync(file, 0o644);
    loadUserProviders();
    assert.equal(fs.statSync(file).mode & 0o777, 0o600, "a looser existing registry is tightened on read");
  }
  assert.equal(loadUserProviders().providers.private.api_key, "secret-value", "registration still round-trips");

  // 4. A corrupt usage file degrades to "quota unknown" instead of throwing.
  fs.writeFileSync(path.join(projectRoot, ".trust", "manager", "usage.json"), "{not json");
  const quota = quotaStatus(projectRoot, "relay", "m");
  assert.equal(quota.status, "unknown", "a corrupt usage file must not break plan-draft views");
  assert.equal(quota.source, "usage-unavailable");

  // 5. The Codex auth probe honours CODEX_HOME, exactly like config/models.
  const codexHome = path.join(scratch, "codex-home");
  fs.mkdirSync(codexHome, { recursive: true });
  fs.writeFileSync(path.join(codexHome, "auth.json"), JSON.stringify({ tokens: { access_token: "a" }, last_refresh: "2026-01-01T00:00:00Z" }));
  const status = builtinAuthStatus("codex", { env: { CODEX_HOME: codexHome, HOME: path.join(scratch, "no-home"), USERPROFILE: path.join(scratch, "no-home") } });
  assert.equal(status.signedIn, true, "CODEX_HOME must apply to the auth probe as it does to config/models");
  assert.equal(status.method, "chatgpt");
  const codexOnly = builtinAuthStatus("codex", { env: { CODEX_HOME: codexHome } });
  assert.equal(codexOnly.signedIn, true, "CODEX_HOME alone (no HOME/USERPROFILE) must still probe the Codex sign-in");

  // 5b. Credentials in the URL are refused for every worker, not only HTTP.
  const claudeWithUserinfo = validateProviderEntry({ id: "leaky", worker: "claude", protocol: "anthropic", base_url: "https://user:token@api.example.com/anthropic", api_key: "k", model: "m" }, { env: { PATH: "" }, platform: "linux" });
  assert.ok(claudeWithUserinfo.some(problem => /must not contain credentials/.test(problem)), "a base URL with userinfo must be refused for CLI workers too");

  // 6. `--key` is refused before any key is read, so no secret reaches argv.
  let refused = null;
  try {
    execFileSync(process.execPath, [path.join(repo, "runtime", "atl-manager.mjs"), "provider", "add", "demo", "--key", "supersecret"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ATL_HOME: process.env.ATL_HOME } });
  } catch (error) {
    refused = `${error.stdout || ""}${error.stderr || ""}`;
  }
  assert.ok(refused, "--key must fail the command");
  assert.match(refused, /--key is not accepted because command arguments may be visible in process lists/);
  assert.doesNotMatch(refused, /supersecret/, "the rejected secret must not echo back");

  console.log("PASS: shipped provider readiness — launchable CLI check, entry-selected wire, live relay planning, 0600 registry, corrupt-usage degradation, CODEX_HOME probe, no argv secrets");
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
