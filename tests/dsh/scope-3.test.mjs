import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromPackage = createRequire(path.join(root, 'deepseek/package.json'));
const { chromium } = requireFromPackage('playwright');
const { buildSync } = requireFromPackage('esbuild');
fs.mkdirSync(path.join(root, 'artifacts/3a-visual'), { recursive: true });
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'deepseek/package.json'), 'utf8'));
const release = JSON.parse(fs.readFileSync(path.join(root, 'deepseek/atl-release.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'deepseek/plugins/deepseek-client.mjs'), 'utf8');
const bundle = fs.readFileSync(path.join(root, 'deepseek/plugin-ui/deepseek-client.js'), 'utf8');

assert.equal(release.coreCommit, '585b0250efcdd80ec9279ac377f912d4e30e3990',
  'the Marketplace release must pin the verified Core revision');
assert.ok(!fs.readFileSync(path.join(root, 'deepseek/scripts/build-dsh-client.mjs'), 'utf8').includes('ATL-dsh-native-core'),
  'Marketplace packaging must not depend on the dirty Core checkout');
assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-conversation'),
  'the DSH client must declare the package that owns Conversation slots');
for (const slot of ['conversation.input.right', 'conversation.input.dock']) {
  assert.ok(source.includes(slot), `Marketplace source must register ${slot}`);
  assert.ok(bundle.includes(slot), `the release client must contain ${slot}`);
}
for (const component of ['AtlModeChip', 'AtlPrimaryAction', 'AtlInlineCard']) {
  assert.ok(source.includes(component), `Marketplace source must define shared ${component}`);
  assert.ok(bundle.includes(component), `the packed client must include ${component}`);
}
for (const state of ['loading', 'disabled', 'failed', 'success']) {
  assert.ok(source.includes(`'${state}'`), `the visual contract must include ${state}`);
}

const reactRuntime = buildSync({
  stdin: { contents: "import React from 'react'; import { createRoot } from 'react-dom/client'; window.fixtureReact=React; window.fixtureCreateRoot=createRoot;", resolveDir: path.join(root, 'deepseek') },
  bundle: true, write: false, format: 'iife', platform: 'browser', target: 'chrome120',
}).outputFiles[0].text;
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const checkPage = async (fixture, viewport = { width: 640, height: 900 }) => {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:14px system-ui}main{box-sizing:border-box;width:100%;padding:16px}</style><main id="root"></main>');
    await page.addScriptTag({ content: reactRuntime });
    await page.addScriptTag({ content: `window.__ModuleLoader__={load(entry){window.atl=entry.factory(name=>{if(name==='react')return window.fixtureReact;throw new Error(name)})}};` });
    await page.addScriptTag({ content: bundle });
    await page.evaluate(fixture => {
      const registrations = [];
      const slots = { inject(_name, run) { run(); }, register(meta, component) { registrations.push({ meta, component }); return () => {}; } };
      const ctx = { slots, layout: { selectPanel() {} }, effect(fn) { return fn(); }, sidebarRightTabs: { register() { return () => {}; } }, sidebarRight: { openTab() {} } };
      window.atl.apply(ctx, { previewFixture: fixture });
      const toolbar = registrations.find(row => row.meta.name === 'conversation.input.right');
      const dock = registrations.find(row => row.meta.name === 'conversation.input.dock');
      if (!toolbar || !dock) throw new Error('DSH composer slot registration is missing');
      const h = window.fixtureReact.createElement;
      const root = window.fixtureCreateRoot(document.querySelector('#root'));
      root.render(h(window.fixtureReact.Fragment, null,
        h('div', { 'aria-label': 'DSH composer toolbar', style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } }, toolbar.component({ sessionId: 'design-session' })),
        dock.component({ sessionId: 'design-session' })));
    }, fixture);
    await page.getByRole('button', { name: 'ATL mode' }).waitFor();
    return { page, errors };
  };

  const normal = await checkPage(null, { width: 640, height: 900 });
  const mode = normal.page.getByRole('button', { name: 'ATL mode' });
  assert.equal(await mode.getAttribute('aria-pressed'), 'false');
  await mode.focus();
  await mode.press('Space');
  assert.equal(await mode.getAttribute('aria-pressed'), 'true', 'Space toggles the accessible ATL mode chip');
  await normal.page.getByRole('button', { name: /Send to ATL/ }).waitFor();
  await normal.page.getByRole('status', { name: 'ATL conversation preview' }).waitFor();
  assert.equal(await normal.page.getByRole('button', { name: /Send to ATL/ }).isDisabled(), true,
    'production preview keeps capture disabled until its Host route is implemented');
  assert.ok(await normal.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await normal.page.screenshot({ path: path.join(root, 'artifacts/3a-visual/composer-disabled-640.png') });
  assert.deepEqual(normal.errors, []);
  await normal.page.close();

  const loading = await checkPage({ state: 'loading' }, { width: 360, height: 800 });
  await loading.page.getByRole('button', { name: 'ATL mode' }).click();
  await loading.page.getByRole('status', { name: 'ATL conversation preview' }).waitFor();
  assert.equal(await loading.page.getByRole('button', { name: /Preparing/ }).isDisabled(), true);
  assert.ok(await loading.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await loading.page.screenshot({ path: path.join(root, 'artifacts/3a-visual/composer-loading-360.png') });
  assert.deepEqual(loading.errors, []);
  await loading.page.close();

  const failed = await checkPage({ state: 'failed', message: 'Fixture preview could not load.' });
  await failed.page.getByRole('button', { name: 'ATL mode' }).click();
  await failed.page.getByRole('alert', { name: 'ATL conversation preview' }).waitFor();
  assert.equal(await failed.page.getByText('Fixture preview could not load.').count(), 1);
  await failed.page.screenshot({ path: path.join(root, 'artifacts/3a-visual/composer-failed-640.png') });
  assert.deepEqual(failed.errors, []);
  await failed.page.close();

  const success = await checkPage({ state: 'success', title: 'Search refactor draft', message: 'Preview ready · fixture data.' });
  await success.page.getByRole('button', { name: 'ATL mode' }).click();
  await success.page.getByText('Search refactor draft').waitFor();
  assert.ok(await success.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await success.page.screenshot({ path: path.join(root, 'artifacts/3a-visual/composer-success-640.png') });
  assert.deepEqual(success.errors, []);
  await success.page.close();
  console.log('PASS Scope 3A: Marketplace DSH source, slot-mounted shared components, keyboard and 640/360 px geometry');
} finally {
  await browser?.close();
}
