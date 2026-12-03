// Generate and verify marketplace release manifests, DSH index, catalog files,
// and README release summary from package.json + git metadata.
//
// Usage:
//   node scripts/generate-indexes.mjs [--root <dir>] [--atl-commit <sha>] [--dsh-commit <sha>] [--check]
//
// In default mode, regenerates:
//   - <target>/atl-release.json for every present harness directory
//   - dsh-index.json from deepseek/package.json + git commit history
//   - marketplace.json and .zcode-plugin/marketplace.json from zcode/package.json
//   - README.md release summary block (between generated markers)
//
// In --check mode, mutates nothing and exits non-zero if any manifest, index,
// catalog, or README release summary has drifted from package.json + git state.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const HARNESS_TARGETS = ["claude", "codex", "cursor", "deepseek", "gemini", "universal", "zcode"];
export const README_START = "<!-- generated:release-summary:start -->";
export const README_END = "<!-- generated:release-summary:end -->";
const REPO_URL = "https://github.com/depie99/atl-marketplace";
const SHA_RE = /^[0-9a-f]{7,40}$/i;
const FULL_SHA_RE = /^[0-9a-f]{40}$/i;

function sha256File(filePath) {
  return createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function formatJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function git(root, args, { allowFail = false } = {}) {
  try {
    return execFileSync("git", ["-C", root, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    if (allowFail) return null;
    throw error;
  }
}

export function compareSemver(a, b) {
  const parse = (value) => {
    const match = String(value || "").trim().match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
    if (!match) return null;
    return {
      major: Number(match[1]),
      minor: Number(match[2]),
      patch: Number(match[3]),
      pre: match[4] ? match[4].split(".") : [],
    };
  };
  const pa = parse(a);
  const pb = parse(b);
  if (!pa || !pb) return String(a).localeCompare(String(b));
  for (const key of ["major", "minor", "patch"]) {
    if (pa[key] !== pb[key]) return pa[key] - pb[key];
  }
  if (pa.pre.length === 0 && pb.pre.length === 0) return 0;
  if (pa.pre.length === 0) return 1;
  if (pb.pre.length === 0) return -1;
  const len = Math.max(pa.pre.length, pb.pre.length);
  for (let i = 0; i < len; i++) {
    const x = pa.pre[i];
    const y = pb.pre[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const nx = /^\d+$/.test(x);
    const ny = /^\d+$/.test(y);
    if (nx && ny) {
      const diff = Number(x) - Number(y);
      if (diff !== 0) return diff;
    } else if (nx !== ny) {
      return nx ? -1 : 1;
    } else if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}

function commitTimestamp(root, commit) {
  const raw = git(root, ["show", "-s", "--format=%ct", commit], { allowFail: true });
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function packageVersionAtCommit(root, commit, relPath) {
  const raw = git(root, ["show", `${commit}:${relPath}`], { allowFail: true });
  if (!raw) return null;
  try {
    return JSON.parse(raw).version || null;
  } catch {
    return null;
  }
}

function findCommitForVersion(root, targetVersion) {
  const log = git(root, ["log", "--format=%H", "--", "deepseek/package.json", "deepseek"], { allowFail: true });
  if (!log) return null;
  for (const commit of log.split(/\r?\n/).filter(Boolean)) {
    if (packageVersionAtCommit(root, commit, "deepseek/package.json") === targetVersion) {
      return commit;
    }
  }
  return null;
}

const releaseHelperCache = new Map();

async function loadReleaseHelper(targetDir) {
  const helperPath = path.join(targetDir, "runtime", "lib", "plugin-release.mjs");
  if (!fs.existsSync(helperPath)) return null;
  const resolved = path.resolve(helperPath);
  if (!releaseHelperCache.has(resolved)) {
    releaseHelperCache.set(resolved, await import(pathToFileURL(resolved).href));
  }
  return releaseHelperCache.get(resolved);
}

export async function buildReleaseManifest(root, target, { atlCommit = null, helper = undefined } = {}) {
  const targetDir = path.join(root, target);
  const pkgPath = path.join(targetDir, "package.json");
  const pkg = readJson(pkgPath);
  const manifestPath = path.join(targetDir, "atl-release.json");
  const existing = fs.existsSync(manifestPath) ? readJson(manifestPath) : {};

  const commit = atlCommit || existing.commit || git(root, ["rev-parse", "--short", "HEAD"], { allowFail: true }) || "";
  if (!SHA_RE.test(commit)) {
    throw new Error(`${target}/atl-release.json requires a valid hex commit SHA (got "${commit}")`);
  }

  const resolvedHelper = helper !== undefined ? helper : await loadReleaseHelper(targetDir);
  if (!resolvedHelper) {
    // Thin-package format (no vendored runtime/): track package identity + commit directly.
    return {
      format: 4,
      name: pkg.name,
      version: pkg.version,
      commit,
      ...(pkg.engines ? { engines: pkg.engines } : {}),
    };
  }

  const content = resolvedHelper.sharedContent(targetDir);
  const depPackages = Array.isArray(existing.dependencies?.packages)
    ? existing.dependencies.packages
    : [];
  const dependencies = resolvedHelper.dependencyContent(targetDir, depPackages);

  const panelPath = path.join(targetDir, "plugin-ui", "panel.js");
  if (!fs.existsSync(panelPath)) {
    throw new Error(`${target}: missing plugin-ui/panel.js required by format 3 release manifest`);
  }
  const ui = { path: "plugin-ui/panel.js", sha256: sha256File(panelPath) };
  if (pkg.dsh?.client) {
    const clientPath = path.join(targetDir, "plugin-ui", "deepseek-client.js");
    if (!fs.existsSync(clientPath)) {
      throw new Error(`${target}: missing plugin-ui/deepseek-client.js required for DSH client`);
    }
    ui.deepseek = { path: "plugin-ui/deepseek-client.js", sha256: sha256File(clientPath) };
  }

  return {
    format: 3,
    version: pkg.version,
    runtimeVersion: existing.runtimeVersion || "0.2.0",
    commit,
    content,
    dependencies,
    ui,
  };
}

export function buildDshIndex(root, { dshCommit = null } = {}) {
  const deepseekPkg = readJson(path.join(root, "deepseek", "package.json"));
  const indexPath = path.join(root, "dsh-index.json");
  const existing = fs.existsSync(indexPath) ? readJson(indexPath) : {
    format: 1,
    title: "ATL Marketplace",
    plugins: [],
  };
  const existingPlugin = existing.plugins?.[0] || {};
  const priorVersions = Array.isArray(existingPlugin.versions) ? existingPlugin.versions : [];
  const existingCurrent = priorVersions.find((entry) => entry.version === deepseekPkg.version);

  let resolvedCommit = dshCommit || null;
  if (!resolvedCommit && existingCurrent?.source?.commit && FULL_SHA_RE.test(existingCurrent.source.commit)) {
    const atCommit = packageVersionAtCommit(root, existingCurrent.source.commit, "deepseek/package.json");
    if (!atCommit || atCommit === deepseekPkg.version) {
      resolvedCommit = existingCurrent.source.commit;
    }
  }
  if (!resolvedCommit) {
    resolvedCommit = findCommitForVersion(root, deepseekPkg.version) || git(root, ["rev-parse", "HEAD"], { allowFail: true });
  }
  if (!resolvedCommit || !FULL_SHA_RE.test(resolvedCommit)) {
    throw new Error(`Could not resolve a 40-character git commit for deepseek ${deepseekPkg.version}`);
  }

  const ts = commitTimestamp(root, resolvedCommit) ?? existingCurrent?.publishTimestamp;
  if (!Number.isInteger(ts) || ts <= 0) {
    throw new Error(`Could not resolve publishTimestamp for commit ${resolvedCommit}`);
  }

  const dshRange = deepseekPkg.engines?.dsh;
  if (!dshRange) {
    throw new Error("deepseek/package.json is missing engines.dsh");
  }

  const currentEntry = {
    version: deepseekPkg.version,
    publishTimestamp: ts,
    source: {
      type: "git",
      url: REPO_URL,
      commit: resolvedCommit,
      path: "deepseek",
    },
    engines: {
      dsh: dshRange,
    },
  };

  const merged = new Map();
  for (const entry of priorVersions) {
    if (entry && entry.version && entry.version !== deepseekPkg.version) {
      merged.set(entry.version, entry);
    }
  }
  merged.set(currentEntry.version, currentEntry);

  const versions = [...merged.values()].sort((a, b) => compareSemver(b.version, a.version));

  return {
    format: 1,
    title: existing.title || "ATL Marketplace",
    plugins: [
      {
        name: deepseekPkg.name,
        title: existingPlugin.title || "Agent Trust Ladder",
        description: existingPlugin.description || "Plan, run, and review engineering work in DeepSeek Harness.",
        repository: {
          url: REPO_URL,
          directory: "deepseek",
        },
        versions,
      },
    ],
  };
}

export function buildZcodeCatalog(root) {
  const zcodePkg = readJson(path.join(root, "zcode", "package.json"));
  const catalogPath = path.join(root, "marketplace.json");
  const existing = fs.existsSync(catalogPath) ? readJson(catalogPath) : {
    name: "atl-marketplace",
    plugins: [{
      name: "agent-trust-ladder",
      version: zcodePkg.version,
      description: zcodePkg.description,
      category: "Developer Tools",
      source: "./zcode",
    }],
  };
  return {
    ...existing,
    plugins: (existing.plugins || []).map((plugin) => (
      plugin.source === "./zcode"
        ? { ...plugin, version: zcodePkg.version }
        : plugin
    )),
  };
}

export function buildReadmeSummary({ deepseekPkg, deepseekRelease, dshIndex, otherVersion, otherCommit }) {
  const topDsh = dshIndex.plugins?.[0]?.versions?.[0];
  const shortDshCommit = topDsh?.source?.commit ? topDsh.source.commit.slice(0, 7) : "unknown";
  const dshRange = deepseekPkg.engines?.dsh || "unspecified";
  return [
    README_START,
    `DeepSeek release: **${deepseekPkg.version}** (ATL commit \`${deepseekRelease.commit}\`, marketplace commit \`${shortDshCommit}\`,`,
    `\`engines.dsh\`: \`${dshRange}\`), with an embedded Control Plane whose workspace reopens`,
    `automatically after tab switches and reloads, remembers workspaces as one-click`,
    `chips, keeps unsubmitted drafts alive, recovers from a dead control plane, and idles`,
    `at near-zero snapshot traffic. Other harness bundles: **${otherVersion}** (ATL commit \`${otherCommit}\`).`,
    README_END,
  ].join("\n");
}

function replaceReadmeSummary(readmeText, summaryBlock) {
  const startIdx = readmeText.indexOf(README_START);
  const endIdx = readmeText.indexOf(README_END);
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
    throw new Error(`README.md is missing generated summary markers (${README_START} ... ${README_END})`);
  }
  return `${readmeText.slice(0, startIdx)}${summaryBlock}${readmeText.slice(endIdx + README_END.length)}`;
}

function presentTargets(root) {
  return HARNESS_TARGETS.filter((target) => fs.existsSync(path.join(root, target, "package.json")));
}

export async function generateIndexes({ root, atlCommit = null, dshCommit = null, check = false } = {}) {
  if (atlCommit !== null && !SHA_RE.test(String(atlCommit))) {
    throw new Error(`--atl-commit must be a 7-40 char hex SHA (got "${atlCommit}")`);
  }
  if (dshCommit !== null && !FULL_SHA_RE.test(String(dshCommit))) {
    throw new Error(`--dsh-commit must be a full 40-char hex SHA (got "${dshCommit}")`);
  }
  const repoRoot = path.resolve(root);
  const errors = [];
  const updated = [];
  const targets = presentTargets(repoRoot);
  if (!targets.includes("deepseek")) {
    throw new Error(`deepseek/package.json not found under ${repoRoot}`);
  }

  const manifests = {};
  for (const target of targets) {
    const targetDir = path.join(repoRoot, target);
    const manifestPath = path.join(targetDir, "atl-release.json");
    const helper = await loadReleaseHelper(targetDir);
    const expected = await buildReleaseManifest(repoRoot, target, { atlCommit, helper });
    manifests[target] = expected;
    const expectedText = formatJson(expected);
    const actualText = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, "utf8") : null;
    if (check) {
      if (actualText !== expectedText) {
        errors.push(`${target}/atl-release.json drifted from ${target}/package.json and bundle contents (run: node scripts/generate-indexes.mjs)`);
      }
      if (helper) {
        try {
          helper.verifyPluginRelease(targetDir);
        } catch (error) {
          errors.push(`${target}: verifyPluginRelease failed: ${error.message}`);
        }
      }
    } else if (actualText !== expectedText) {
      fs.writeFileSync(manifestPath, expectedText, "utf8");
      updated.push(`${target}/atl-release.json`);
    }
  }

  const dshIndex = buildDshIndex(repoRoot, { dshCommit });
  const dshIndexPath = path.join(repoRoot, "dsh-index.json");
  const expectedDshText = formatJson(dshIndex);
  const actualDshText = fs.existsSync(dshIndexPath) ? fs.readFileSync(dshIndexPath, "utf8") : null;
  if (check) {
    if (actualDshText !== expectedDshText) {
      errors.push("dsh-index.json drifted from deepseek/package.json and git metadata (run: node scripts/generate-indexes.mjs)");
    }
    const top = dshIndex.plugins?.[0]?.versions?.[0];
    const deepseekPkg = readJson(path.join(repoRoot, "deepseek", "package.json"));
    if (!top || top.version !== deepseekPkg.version) {
      errors.push(`dsh-index.json top version (${top?.version}) does not match deepseek/package.json (${deepseekPkg.version})`);
    }
    if (top?.engines?.dsh !== deepseekPkg.engines?.dsh) {
      errors.push(`dsh-index.json engines.dsh (${top?.engines?.dsh}) does not match deepseek/package.json (${deepseekPkg.engines?.dsh})`);
    }
    if (top?.source?.commit) {
      const atCommit = packageVersionAtCommit(repoRoot, top.source.commit, "deepseek/package.json");
      if (atCommit && atCommit !== top.version) {
        errors.push(`dsh-index.json commit ${top.source.commit} contains deepseek/package.json ${atCommit}, not ${top.version}`);
      }
    }
  } else if (actualDshText !== expectedDshText) {
    fs.writeFileSync(dshIndexPath, expectedDshText, "utf8");
    updated.push("dsh-index.json");
  }

  if (targets.includes("zcode")) {
    const expectedCatalogText = formatJson(buildZcodeCatalog(repoRoot));
    for (const rel of ["marketplace.json", ".zcode-plugin/marketplace.json"]) {
      const full = path.join(repoRoot, rel);
      const actual = fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null;
      if (check) {
        if (actual !== expectedCatalogText) {
          errors.push(`${rel} drifted from zcode/package.json (run: node scripts/generate-indexes.mjs)`);
        }
      } else if (actual !== expectedCatalogText) {
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, expectedCatalogText, "utf8");
        updated.push(rel);
      }
    }
  }

  const readmePath = path.join(repoRoot, "README.md");
  if (fs.existsSync(readmePath)) {
    const deepseekPkg = readJson(path.join(repoRoot, "deepseek", "package.json"));
    const otherTarget = targets.find((t) => t !== "deepseek") || "deepseek";
    const otherPkg = readJson(path.join(repoRoot, otherTarget, "package.json"));
    const summary = buildReadmeSummary({
      deepseekPkg,
      deepseekRelease: manifests.deepseek,
      dshIndex,
      otherVersion: otherPkg.version,
      otherCommit: manifests[otherTarget].commit,
    });
    const actualReadme = fs.readFileSync(readmePath, "utf8");
    let expectedReadme;
    try {
      expectedReadme = replaceReadmeSummary(actualReadme, summary);
    } catch (error) {
      if (check) {
        errors.push(error.message);
        expectedReadme = actualReadme;
      } else {
        throw error;
      }
    }
    if (check) {
      if (actualReadme !== expectedReadme) {
        errors.push("README.md release summary drifted from deepseek/package.json, atl-release.json, and dsh-index.json (run: node scripts/generate-indexes.mjs)");
      }
    } else if (actualReadme !== expectedReadme) {
      fs.writeFileSync(readmePath, expectedReadme, "utf8");
      updated.push("README.md");
    }
  }

  return { ok: errors.length === 0, errors, updated, targets };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  let root = fileURLToPath(new URL("../", import.meta.url));
  let atlCommit = null;
  let dshCommit = null;
  let check = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--root" && args[i + 1]) root = args[++i];
    else if (args[i] === "--atl-commit" && args[i + 1]) atlCommit = args[++i];
    else if (args[i] === "--dsh-commit" && args[i + 1]) dshCommit = args[++i];
    else if (args[i] === "--check") check = true;
    else throw new Error("Usage: node scripts/generate-indexes.mjs [--root <dir>] [--atl-commit <sha>] [--dsh-commit <sha>] [--check]");
  }
  const result = await generateIndexes({ root, atlCommit, dshCommit, check });
  if (!result.ok) {
    for (const err of result.errors) console.error(`ERROR: ${err}`);
    process.exit(1);
  }
  if (check) {
    console.log(`PASS: marketplace indexes, manifests (${result.targets.join(", ")}), catalogs, and README match package.json and git metadata`);
  } else {
    console.log(result.updated.length
      ? `Updated: ${result.updated.join(", ")}`
      : "Up to date: no index or manifest changes needed");
  }
}
