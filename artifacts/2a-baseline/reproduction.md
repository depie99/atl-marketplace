# Scope 2A — package and recovery evidence

## Release inputs

- Marketplace checkout base: `81851ac27fa9defee065c19c77ab0bdd961cabbb`.
- Verified ATL Core source: `585b0250efcdd80ec9279ac377f912d4e30e3990`.
- ATL Core runtime: `0.2.0`.
- DSH host: `0.2.2-rc.3` (local build `fecb99e8`, reported dirty).
- Current candidate: `@depie99/atl-plugin@0.6.25-native.8`.
- Compatible prior version for recovery drill: `0.6.24`.
- Marketplace index was not modified.

## Current candidate archive

- Archive: `depie99-atl-plugin-0.6.25-native.8.tgz` (kept in local evidence; not committed to this PR).
- SHA-256: `4E86C228A87BD74EB921C43521DA1A328D19A944D03AF351968AA41607271C5B`.
- Manifest records the full Core SHA and Marketplace base revision. `marketplaceWorkingTree: modified` accurately marks this local PR candidate as built from Marketplace source changes that were not yet committed at build time.
- `npm run build:dsh` succeeds from the Marketplace checkout. The builder reads files under `deepseek/` and does not resolve or read an ATL Core checkout.

## Install and runtime evidence

The earlier `0.6.25-native.7` package was installed and rolled back to `0.6.24` in the isolated DSH profile described in the original local handoff. The profile's identity, credentials, workspace storage, and root `cordis.yml` hashes matched before and after that install/rollback; dismissing DSH's Preview Notice changed `cordis.patch.yml`.

The `.8` package was installed through DSH in a fresh temporary `DSH_HOME` during the live probe. DSH served its installed `@depie99/atl-plugin/client.js` resource and rendered the composer contribution. The Preview Notice later blocked pointer interaction, so composer keyboard behavior, draft/session wiring, narrow viewports, and light/dark comparison remain unverified. The structured result is `artifacts/3a-live/live-result.json`.

## Recovery result and limit

`node tests/dsh/profile-recovery.test.mjs <0.6.24 archive> <0.6.25-native.8 archive>` passed a compatible upgrade, backup, and restore using a disposable DSH home. The test did not use the existing user profile.

This does not resolve the earlier accidental changes to the user's ATL workspace record, a newly created ATL session record, or the repository-local daemon record, nor the two local screenshots containing the repository path. The profile-data preservation gate stays open until those items are reviewed and the disposable backup/restore procedure is accepted for the install and upgrade path.
