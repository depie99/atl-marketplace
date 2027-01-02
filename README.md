# Agent Trust Ladder — Plugin Marketplace

Public distribution of the **Agent Trust Ladder (ATL)** plugin: evidence-gated engineering
skills, persistent tasks, bounded execution, and a local Control Plane for coding-agent
harnesses.

This repository is a plugin marketplace. Every release ships prebuilt plugin bundles for
each supported harness — no build step required on your side.

| Directory | Harness |
|---|---|
| [`zcode/`](zcode/) | ZCode Desktop |
| [`claude/`](claude/) | Claude Code |
| [`codex/`](codex/) | Codex CLI |
| [`cursor/`](cursor/) | Cursor |
| [`gemini/`](gemini/) | Gemini CLI |
| [`deepseek/`](deepseek/) | DeepSeek Harness (`dsh`) |
| [`universal/`](universal/) | Any harness with local MCP tools |

In DSH Web, open **ATL** in the host's right sidebar to reach planning, tasks,
shipped evidence, attention, and overnight batches. **Open ATL workspace**
opens the existing full ATL panel for project and issue-source management.
DSH owns the sidebar, conversations, and sessions. The Overnight view uses
the bundled runtime's batch controls and reports the state recorded by ATL.

<!-- generated:release-summary:start -->
DeepSeek release: **0.6.34** (ATL commit `2df792ae42417728e8709ed5f002c25d19a7d1e3`, marketplace commit `2b94c94`,
`engines.dsh`: `0.2.3-alpha.4 || 0.3.0-alpha.1 || 0.3.0-rc.1 || 0.3.0-rc.2`), with an embedded Control Plane whose workspace reopens
automatically after tab switches and reloads, remembers workspaces as one-click
chips, keeps unsubmitted drafts alive, recovers from a dead control plane, and idles
at near-zero snapshot traffic. Other harness bundles: **0.6.22** (ATL commit `2df792ae42417728e8709ed5f002c25d19a7d1e3`).
<!-- generated:release-summary:end -->

Project home and documentation: [depie99/Agent-Trust-Ladder](https://github.com/depie99/Agent-Trust-Ladder)
· [Docs site](https://depie99.github.io/Agent-Trust-Ladder/)

## Install

### ZCode Desktop

```text
/plugin marketplace add depie99/atl-marketplace
/plugin install agent-trust-ladder@atl-marketplace
```

Restart ZCode after installing. ATL sessions show the full Control Plane in the plugin panel;
other sessions can open the bundled browser UI.

### Claude Code

```text
/plugin marketplace add depie99/atl-marketplace
/plugin install agent-trust-ladder@atl-marketplace
```

### DeepSeek Harness

Install the plugin directly from **Plugins → Add plugin**. Enter this package
specification and choose **Install**:

```text
github:depie99/atl-marketplace#path:deepseek
```

The repository root is a marketplace catalog for other harnesses; the DeepSeek
package lives in `deepseek/`. DSH shows the source and version before it installs.

To install from the catalog instead, enable **Custom plugin indexes** under
**Plugins → Experimental plugins**, then go to **Plugins → Discover → Add index
source** and add this URL once per profile:

```text
https://raw.githubusercontent.com/depie99/atl-marketplace/main/dsh-index.json
```

Find **Agent Trust Ladder** in Discover and choose **Install**.

For CLI-only profiles, install with the same package specification:

```sh
dsh plugin --profile web add "github:depie99/atl-marketplace#path:deepseek"
```

Restart or reload DeepSeek after installing or upgrading. Select **ATL** in the
sidebar, or open **Plugins → @depie99/atl-plugin → Open Control Plane**. Enter the
absolute project directory on the machine running DeepSeek. The complete ATL
interface opens inside the harness, including Tasks and Plan Studio. Opening
prepares project state and starts no workers. The panel requires the authenticated
owner connection.

If an earlier attempt left an unresolved `atl-marketplace` bundle, remove that
entry with `dsh plugin --profile web remove atl-marketplace`, then install again.

### Codex CLI, Cursor, Gemini CLI

Copy the matching directory (`codex/`, `cursor/`, `gemini/`) into your harness's plugin
folder, or clone this repo and follow the harness-specific manifest inside:

```sh
git clone --depth 1 https://github.com/depie99/atl-marketplace.git
```

- Codex: [`codex/.codex-plugin/plugin.json`](codex/.codex-plugin/plugin.json)
- Cursor: [`cursor/.cursor-plugin/plugin.json`](cursor/.cursor-plugin/plugin.json)
- Gemini CLI: [`gemini/gemini-extension.json`](gemini/gemini-extension.json)

### Skills only (any harness)

If you only want the ATL skills without the runtime and Control Plane:

```sh
npx skills add depie99/Agent-Trust-Ladder --all
```

## Requirements

- Node.js 22+
- Git
- A configured model provider for the harness you use (ATL execution calls your provider;
  nothing is sent anywhere else — the Control Plane runs entirely on your machine)

## Getting started

Inside the project you want ATL to manage:

```sh
atl init
atl ui --port 4317
```

Open the printed loopback URL for the Control Plane, or start an ATL session in your harness
and invoke `$atl` with the problem. Full guide:
[Getting started](https://github.com/depie99/Agent-Trust-Ladder/blob/main/README.md).

### Tasks and issue sources in DSH Web

Open **ATL** in the conversation header to reach **Tasks**, **Board tasks**, and
**Issue sources**. ATL reads saved issue connections from the active project.
To switch to another local ATL project, open the full workspace and choose
**Change project**. Session-only credentials may require reauthentication.

**Board tasks** groups work by status. Filter by board project, assignee,
sprint, and priority. Under **More filters & sorting**, choose **ATL urgency**
or **Source priority**. To see Azure work assigned to other people, open
**Settings** and choose **All work items in selected projects**.

## Updating

Marketplaces cache installed versions. After a new release is announced, refresh:

- ZCode / Claude Code: `/plugin` → marketplace `atl-marketplace` → update
- DeepSeek Harness Web: open **Plugins → Discover → ATL Marketplace** and
  select **Update** when a newer compatible release is offered. DSH handles
  confirmation and tells you if a restart is needed.
- DeepSeek development links: DSH loads the linked local directory. To move to
  published releases, remove the linked ATL install through **Plugins → Installed**
  and install ATL from Discover. The checkout remains on disk.

## Releases

Each release mirrors the build output of
[depie99/Agent-Trust-Ladder](https://github.com/depie99/Agent-Trust-Ladder) (`dist/atl-plugin-<version>`),
with marketplace manifests named `atl-marketplace`. Files are stored byte-exact so skill tree
hashes and verification tooling match the source release.

For each new release, regenerate `atl-release.json`, `dsh-index.json`, `marketplace.json`,
and the release summary above from `package.json` and the git commit instead of hand-editing them:

```sh
node scripts/generate-indexes.mjs --atl-commit <atl-sha> --dsh-commit <marketplace-sha>
node scripts/generate-indexes.mjs --check
```

CI runs `node scripts/generate-indexes.mjs --check` on every pull request and push to `main`
to reject manifest, index, catalog, or README drift. DSH compares published package versions
in `dsh-index.json` to decide when to offer an update.

## License

MIT — see [LICENSE](LICENSE).
