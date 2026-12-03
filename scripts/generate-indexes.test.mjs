// Regression tests for CI-generated marketplace indexes & drift detection.
// Verifies both clean generation and known-bad drift detection so hand edits
// to dsh-index.json, atl-release.json, marketplace.json, or README.md fail CI.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { compareSemver, generateIndexes, README_END, README_START } from "./generate-indexes.mjs";

// 1. Semver sorting handles prereleases correctly.
assert.ok(compareSemver("0.6.24", "0.6.23") > 0);
assert.ok(compareSemver("0.7.0", "0.7.0-alpha.1") > 0);
assert.ok(compareSemver("0.7.0-alpha.3", "0.7.0-alpha.1") > 0);

// 2. Isolated fixture repo with git history.
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "atl-mkt-idx-"));
const git = (args) => execFileSync("git", ["-C", fixture, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

try {
  git(["init"]);
  git(["config", "user.email", "test@example.invalid"]);
  git(["config", "user.name", "Test"]);

  // Thin-package deepseek + zcode directories to test both manifest generation and catalog sync.
  fs.mkdirSync(path.join(fixture, "deepseek"), { recursive: true });
  fs.mkdirSync(path.join(fixture, "zcode"), { recursive: true });
  fs.mkdirSync(path.join(fixture, ".zcode-plugin"), { recursive: true });

  fs.writeFileSync(path.join(fixture, "deepseek", "package.json"), JSON.stringify({
    name: "@depie99/atl-plugin",
    version: "0.7.0",
    engines: { node: ">=24.22.3", dsh: ">=0.2.3-0 <0.4.0-0" },
  }, null, 2) + "\n");

  fs.writeFileSync(path.join(fixture, "zcode", "package.json"), JSON.stringify({
    name: "@depie99/atl-plugin",
    version: "0.7.0",
    description: "ATL ZCode",
  }, null, 2) + "\n");

  fs.writeFileSync(path.join(fixture, "README.md"), `# Marketplace\n\n${README_START}\nstale\n${README_END}\n`);

  git(["add", "."]);
  git(["commit", "-m", "Release 0.7.0"]);
  const releaseCommit = git(["rev-parse", "HEAD"]);

  // Initially --check must FAIL (known-bad baseline: missing manifests, missing dsh-index, stale README).
  const initialCheck = await generateIndexes({ root: fixture, check: true });
  assert.equal(initialCheck.ok, false, "un-generated repo must fail --check");
  assert.ok(initialCheck.errors.some((e) => e.includes("deepseek/atl-release.json")));
  assert.ok(initialCheck.errors.some((e) => e.includes("dsh-index.json")));
  assert.ok(initialCheck.errors.some((e) => e.includes("README.md")));

  // Generate indexes pinned to ATL commit abcdef1.
  const gen = await generateIndexes({ root: fixture, atlCommit: "abcdef1", dshCommit: releaseCommit });
  assert.equal(gen.ok, true);
  assert.ok(gen.updated.includes("deepseek/atl-release.json"));
  assert.ok(gen.updated.includes("dsh-index.json"));
  assert.ok(gen.updated.includes("README.md"));

  // Verify generated files all agree.
  const deepseekRelease = JSON.parse(fs.readFileSync(path.join(fixture, "deepseek", "atl-release.json"), "utf8"));
  const dshIndex = JSON.parse(fs.readFileSync(path.join(fixture, "dsh-index.json"), "utf8"));
  const readme = fs.readFileSync(path.join(fixture, "README.md"), "utf8");
  assert.equal(deepseekRelease.version, "0.7.0");
  assert.equal(deepseekRelease.commit, "abcdef1");
  assert.equal(dshIndex.plugins[0].versions[0].version, "0.7.0");
  assert.equal(dshIndex.plugins[0].versions[0].source.commit, releaseCommit);
  assert.equal(dshIndex.plugins[0].versions[0].engines.dsh, ">=0.2.3-0 <0.4.0-0");
  assert.ok(readme.includes("**0.7.0**"), "README names current DeepSeek version");
  assert.ok(readme.includes("`abcdef1`"), "README names current ATL commit");
  assert.ok(readme.includes(`\`${releaseCommit.slice(0, 7)}\``), "README names current marketplace commit");

  // Clean --check must now PASS.
  const cleanCheck = await generateIndexes({ root: fixture, check: true });
  assert.equal(cleanCheck.ok, true, `expected clean check to pass, got: ${cleanCheck.errors.join("; ")}`);

  // Known-bad 1: hand-edit dsh-index.json engines.dsh -> must FAIL --check.
  const tamperedDsh = JSON.parse(fs.readFileSync(path.join(fixture, "dsh-index.json"), "utf8"));
  tamperedDsh.plugins[0].versions[0].engines.dsh = ">=0.2.2-rc.1 <0.3.0";
  fs.writeFileSync(path.join(fixture, "dsh-index.json"), JSON.stringify(tamperedDsh, null, 2) + "\n");
  const dshDrift = await generateIndexes({ root: fixture, check: true });
  assert.equal(dshDrift.ok, false, "hand-edited dsh-index.json must fail --check");
  assert.ok(dshDrift.errors.some((e) => e.includes("dsh-index.json")));
  await generateIndexes({ root: fixture });

  // Known-bad 2: hand-edit deepseek/atl-release.json version -> must FAIL --check.
  const tamperedRelease = JSON.parse(fs.readFileSync(path.join(fixture, "deepseek", "atl-release.json"), "utf8"));
  tamperedRelease.version = "0.6.99";
  fs.writeFileSync(path.join(fixture, "deepseek", "atl-release.json"), JSON.stringify(tamperedRelease, null, 2) + "\n");
  const releaseDrift = await generateIndexes({ root: fixture, check: true });
  assert.equal(releaseDrift.ok, false, "hand-edited atl-release.json must fail --check");
  assert.ok(releaseDrift.errors.some((e) => e.includes("deepseek/atl-release.json")));
  await generateIndexes({ root: fixture });

  // Known-bad 3: hand-edit README.md release summary -> must FAIL --check.
  fs.writeFileSync(path.join(fixture, "README.md"), readme.replace("**0.7.0**", "**0.6.13**"));
  const readmeDrift = await generateIndexes({ root: fixture, check: true });
  assert.equal(readmeDrift.ok, false, "hand-edited README.md release line must fail --check");
  assert.ok(readmeDrift.errors.some((e) => e.includes("README.md")));
  await generateIndexes({ root: fixture });

  // Known-bad 4: hand-edit marketplace.json version -> must FAIL --check.
  const tamperedCatalog = JSON.parse(fs.readFileSync(path.join(fixture, "marketplace.json"), "utf8"));
  tamperedCatalog.plugins[0].version = "0.6.10";
  fs.writeFileSync(path.join(fixture, "marketplace.json"), JSON.stringify(tamperedCatalog, null, 2) + "\n");
  const catalogDrift = await generateIndexes({ root: fixture, check: true });
  assert.equal(catalogDrift.ok, false, "hand-edited marketplace.json must fail --check");
  assert.ok(catalogDrift.errors.some((e) => e.includes("marketplace.json")));

  // Known-bad 5: invalid --atl-commit / --dsh-commit inputs are rejected fail-fast.
  await assert.rejects(() => generateIndexes({ root: fixture, atlCommit: "not-a-sha" }), /--atl-commit/);
  await assert.rejects(() => generateIndexes({ root: fixture, dshCommit: "abc1234" }), /--dsh-commit/);

  console.log("PASS: generate-indexes produces consistent manifests/indexes/README and catches every hand-edit drift");
} finally {
  fs.rmSync(fixture, { recursive: true, force: true });
}
