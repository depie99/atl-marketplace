// Render the shipped DSH browser factory against a slot/connection contract
// fixture, with a real ATL server. This does not claim a full DSH host run.
// First launch uses the registered host workspace. Later opens can reuse an
// explicitly selected ATL project.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { chromium } from 'playwright';

const installed = path.resolve(process.argv[2] || '../atl-marketplace/deepseek');
const reactModules = path.resolve('.tmp-ui-review/deepseek-host/node_modules');
const { verifyPluginRelease } = await import(pathToFileURL(path.join(installed, 'runtime/lib/plugin-release.mjs')));
verifyPluginRelease(installed);
const { apply } = await import(pathToFileURL(path.join(installed, 'plugins/deepseek.mjs')));
const { loadConnections } = await import(pathToFileURL(path.join(installed, 'runtime/lib/issue-connections.mjs')));
const { stopDaemon } = await import(pathToFileURL(path.join(installed, 'runtime/lib/daemon.mjs')));

// Pin ATL_HOME so default-workspace resolution (and its workspace.json record)
// stays inside a disposable directory instead of the real user home.
const atlHome = fs.mkdtempSync(path.join(os.tmpdir(), 'atl-deepseek-home-'));
process.env.ATL_HOME = atlHome;
const homeWorkspace = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'atl-dsh-workspace-')));
const workspaceRecord = () => JSON.parse(fs.readFileSync(path.join(atlHome, 'workspace.json'), 'utf8'));

const routes = new Map(), cleanups = [], definitions = new Map();
const ctx = { effect(fn) { const cleanup = fn(); if (typeof cleanup === 'function') cleanups.push(cleanup); }, tools: { register(tool) { definitions.set(tool.name, tool); } }, connection: { fetch: { register(route) { routes.set(route.path, route); return async () => routes.delete(route.path); } } }, inject(keys, fn) { fn(ctx); } };
apply(ctx);
ctx.workspaceRegistry = { list: async () => [{ path: homeWorkspace }] };
assert.ok(definitions.has('atl_start'));
assert.ok(routes.has('/api/atl/open'));
const project = fs.mkdtempSync(path.join(os.tmpdir(), 'atl-deepseek-panel-'));
const realProject = fs.realpathSync(project);
loadConnections(realProject, {
  azure: { enabled: true, org_url: 'https://dev.azure.com/fixture', project: 'Saved fixture board' },
});
const client = fs.readFileSync(path.join(installed, 'plugin-ui/deepseek-client.js'), 'utf8');
const fixture = buildSync({ stdin: { contents: `import React from 'react';import{createRoot}from'react-dom/client';window.fixtureReact=React;window.fixtureRoot=createRoot;`, resolveDir: reactModules }, bundle: true, write: false, format: 'iife', platform: 'browser' }).outputFiles[0].text;
const shell = `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div><script>${fixture.replaceAll('</script', '<\\/script')}</script><script>
const registrations=[];window.__ModuleLoader__={load(entry){window.atl=entry.factory(name=>{if(name==='react')return window.fixtureReact;throw Error(name)})}};
</script><script>${client.replaceAll('</script', '<\\/script')}</script><script>
const root=fixtureRoot(document.getElementById('root'));const slots={inject(name,fn){return fn()},register(meta,component){registrations.push({meta,component});return()=>{}}};
let openSidebar;function conversation(){const entry=registrations.find(r=>r.meta.name==='conversation.session.header.utilities');root.render(fixtureReact.createElement('main',null,fixtureReact.createElement(entry.component)));}window.openConversation=conversation;
let active='plugins';const layout={selectPanel(id){active=id;render()}};atl.apply({slots,layout,effect(fn){fn()},sidebarRight:{openTab(kind){if(kind!=='atl-work')throw Error(kind);openSidebar()}},sidebarRightTabs:{register(tab){openSidebar=()=>{const entry=registrations.find(r=>r.meta.name==='sidebar.right.pane.tab'&&r.meta.key===tab.id);root.render(fixtureReact.createElement('main',{style:{height:'100vh',width:390}},fixtureReact.createElement(entry.component)))}}}});
function render(){const entry=registrations.find(r=>active==='plugins'?r.meta.name==='plugins.bundle.config':r.meta.name==='main'&&r.meta.key===active);window.__remountSeq=(window.__remountSeq||0)+1;root.render(fixtureReact.createElement('main',{style:{height:'100vh'}},fixtureReact.createElement(entry.component,{key:'m'+window.__remountSeq})))}render();window.rerenderMain=()=>render();
</script></body></html>`;
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://fixture');
    if (url.pathname === '/') { res.setHeader('set-cookie', 'fixture_owner=1; HttpOnly; SameSite=Strict; Path=/'); res.setHeader('content-type', 'text/html'); res.end(shell); return; }
    const route = routes.get(url.pathname);
    if (!route || !route.methods.includes(req.method)) { res.writeHead(404); res.end(); return; }
    if (!req.headers.cookie?.includes('fixture_owner=1')) { res.writeHead(401); res.end(); return; }
    let body = ''; for await (const chunk of req) body += chunk;
    const controller = new AbortController(); res.on('close', () => controller.abort());
    const response = await route.fetch(new Request(url.href, { method: req.method, headers: req.headers, signal: controller.signal, ...(!['GET', 'HEAD'].includes(req.method) ? { body } : {}) }));
    res.writeHead(response.status, Object.fromEntries(response.headers)); res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) { res.writeHead(500); res.end(error.message); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  assert.equal((await fetch(url + '/api/atl/open', { method: 'POST' })).status, 401);
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  // First launch: one click into the panel, no directory setup at any point.
  await page.getByRole('button', { name: 'Open Control Plane', exact: true }).click();
  const frame = page.frameLocator('iframe[title="ATL Control Plane"]');
  await frame.locator('.dsh-workspace-tasks').waitFor({ timeout: 30000 });
  assert.equal(await page.locator('#atl-project').count(), 0, 'first launch must auto-open without the directory form');
  assert.ok(fs.existsSync(path.join(homeWorkspace, '.trust', 'manager', 'state.json')), 'auto-open must initialize the ATL home workspace');
  assert.equal(workspaceRecord().project, fs.realpathSync(homeWorkspace), 'the server-side default workspace record must point at the auto-opened home workspace');

  const capture = await frame.locator('html').evaluate(async () => {
    const body = JSON.stringify({ sessionId: 'fixture-session', messageId: 'fixture-message', kind: 'plan', text: 'Verify keyboard navigation' });
    const headers = { 'content-type': 'application/json' };
    // Bypass the Control Plane client wrapper, which adds CSRF automatically.
    const id = new URL(location.href).searchParams.get('id');
    const send = async () => {
      const response = await parent.fetch(new URL('api/atl/request', parent.document.baseURI), {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, path: '/api/plan/conversation-capture', method: 'POST', headers, body }),
      });
      return response.json();
    };
    const refused = await send();
    headers['x-atl-csrf'] = document.querySelector('meta[name="atl-csrf"]').content;
    const created = await send();
    const duplicate = await send();
    return { denied: refused.status, created: created.status, duplicate: duplicate.status, first: JSON.parse(atob(created.body)), retry: JSON.parse(atob(duplicate.body)) };
  });
  assert.ok([401, 403].includes(capture.denied), 'capture requires owner CSRF');
  assert.equal(capture.created, 201);
  assert.equal(capture.duplicate, 200);
  assert.equal(capture.retry.existed, true);
  assert.equal(capture.retry.draft.id, capture.first.draft.id);

  // Work in the auto-opened workspace: task creation persists on disk.
  await frame.locator('.dsh-pagehead [data-action=new]').click();
  await frame.locator('#fTitle').fill('Auto-opened home workspace');
  await frame.getByRole('button', { name: 'Create task', exact: true }).click();
  await frame.getByText('Auto-opened home workspace', { exact: true }).first().waitFor();
  assert.ok(Object.values(JSON.parse(fs.readFileSync(path.join(homeWorkspace, '.trust/manager/state.json'), 'utf8')).tasks).some(task => task.title === 'Auto-opened home workspace'));
  await frame.getByRole('heading', { name: 'Backlog', exact: true }).waitFor();
  await frame.getByRole('button', { name: 'List', exact: true }).click();
  await frame.getByRole('table', { name: 'Tasks' }).getByText('Auto-opened home workspace', { exact: true }).waitFor();
  await frame.getByRole('textbox', { name: 'Search tasks' }).fill('no-such-task');
  await frame.getByText('No tasks match this view', { exact: true }).waitFor();
  await frame.getByRole('button', { name: 'Clear filters' }).click();
  await frame.getByRole('button', { name: 'Board', exact: true }).click();
  await frame.getByRole('heading', { name: 'Backlog', exact: true }).waitFor();
  await frame.getByRole('button', { name: 'Auto-opened home workspace', exact: true }).click();
  await frame.getByRole('button', { name: 'Review task run', exact: true }).waitFor();
  await frame.locator('[data-action="plugin-back"]').first().click();
  await frame.getByRole('heading', { name: 'Backlog', exact: true }).waitFor();

  // Host theme drives the embedded page.
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  await frame.locator('html.light').waitFor();

  // Remount the panel component: dsh unmounts the keyed main slot on every tab
  // switch and remounts on return, so the panel must survive a fresh React mount.
  await page.evaluate(() => window.rerenderMain());
  await page.waitForTimeout(300);
  assert.equal(await page.locator('#atl-project').count(), 0, 'panel must survive component remount without showing the project form');
  await frame.getByText('Auto-opened home workspace', { exact: true }).first().waitFor({ timeout: 30000 });

  // Change project: the explicit directory path (and remembered chips) remain
  // available behind "Change project" — never as a first-launch gate.
  await page.getByRole('button', { name: 'Change project' }).click();
  await page.getByLabel('Project directory').waitFor();
  const chip = page.locator('form button', { hasText: path.basename(homeWorkspace) }).first();
  assert.ok(await chip.count(), 'remembered workspace chip must be offered on the project form');
  await page.getByLabel('Project directory').fill(project);
  await page.getByRole('button', { name: 'Open Control Plane', exact: true }).click();
  await frame.locator('.dsh-workspace-tasks').waitFor({ timeout: 30000 });
  assert.ok(fs.existsSync(path.join(project, '.trust/manager/state.json')), 'explicit open initializes the chosen project');
  assert.equal(workspaceRecord().project, realProject, 'the server-side default workspace record must follow explicit opens');

  // Draft survival: an unsubmitted new-task draft survives a remount + reopen.
  await frame.locator('.dsh-pagehead [data-action=new]').click();
  await frame.locator('#fTitle').fill('Unsubmitted draft probe');
  await page.evaluate(() => window.rerenderMain());
  await frame.locator('.dsh-workspace-tasks').waitFor({ timeout: 30000 });
  await frame.locator('.dsh-pagehead [data-action=new]').click();
  await frame.locator('#fTitle').waitFor({ timeout: 15000 });
  assert.equal(await frame.locator('#fTitle').inputValue(), 'Unsubmitted draft probe', 'unsubmitted draft must survive a remount');
  await frame.getByRole('button', { name: 'Cancel', exact: true }).first().click().catch(() => {});

  // Fresh page (reload-like): the workspace auto-opens from persisted memory.
  const page2 = await context.newPage();
  const errors2 = [];
  page2.on('pageerror', error => errors2.push(error.message));
  await page2.goto(url);
  await page2.getByRole('button', { name: 'Open Control Plane', exact: true }).click();
  await page2.frameLocator('iframe[title="ATL Control Plane"]').locator('.dsh-workspace-tasks').waitFor({ timeout: 30000 });
  assert.equal(await page2.locator('#atl-project').count(), 0, 'a fresh page must auto-open the remembered workspace');
  await page2.getByText(realProject, { exact: true }).first().waitFor({ timeout: 15000 });

  // Fresh browser profile (no localStorage at all): the server-side machine
  // default alone must resolve the same workspace — no directory form.
  const context2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page3 = await context2.newPage();
  const errors3 = [];
  page3.on('pageerror', error => errors3.push(error.message));
  await page3.goto(url);
  await page3.getByRole('button', { name: 'Open Control Plane', exact: true }).click();
  await page3.frameLocator('iframe[title="ATL Control Plane"]').locator('.dsh-workspace-tasks').waitFor({ timeout: 30000 });
  assert.equal(await page3.locator('#atl-project').count(), 0, 'a fresh profile must auto-open the machine default workspace');
  await page3.getByText(realProject, { exact: true }).first().waitFor({ timeout: 15000 });

  fs.mkdirSync('.tmp-ui-review/deepseek-evidence', { recursive: true });
  await page3.screenshot({ path: '.tmp-ui-review/deepseek-evidence/embedded-desktop.png', fullPage: true });

  await page3.evaluate(() => window.openConversation());
  await page3.getByRole('button', { name: 'Open ATL plugin' }).click();
  const sidebar = page3.getByRole('region', { name: 'ATL Plugin' });
  await sidebar.frameLocator('iframe[title="ATL Tasks"]').locator('.dsh-workspace-tasks').waitFor();
  await sidebar.getByRole('button', { name: 'Issue sources', exact: true }).click();
  const sourcesFrame = sidebar.frameLocator('iframe[title="ATL Issue sources"]');
  await sourcesFrame.getByRole('heading', { name: 'Issue sources', exact: true }).waitFor();
  await sourcesFrame.getByText('Saved fixture board (Azure Boards)', { exact: true }).first().waitFor();
  await sidebar.getByRole('button', { name: 'Board tasks', exact: true }).click();
  const boardFrame = sidebar.frameLocator('iframe[title="ATL Board tasks"]');
  await boardFrame.getByRole('heading', { name: 'My Tasks', exact: true }).waitFor();
  await boardFrame.getByLabel('All assignees').waitFor();
  await boardFrame.getByLabel('All sprints').waitFor();

  // Chips round-trip: switching back to the home workspace restores its task.
  await page2.getByRole('button', { name: 'Change project' }).click();
  await page2.locator('form button', { hasText: path.basename(homeWorkspace) }).first().click();
  await page2.frameLocator('iframe[title="ATL Control Plane"]').locator('.dsh-workspace-tasks').waitFor({ timeout: 30000 });
  await page2.frameLocator('iframe[title="ATL Control Plane"]').getByText('Auto-opened home workspace', { exact: true }).first().waitFor();

  await page2.close();
  await page3.close();
  const cookie = 'fixture_owner=1';
  const unknown = await fetch(url + '/api/atl/request', { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify({ id: 'missing', path: '/api/snapshot' }) });
  assert.equal(unknown.status, 400);
  const external = await fetch(url + '/api/atl/request', { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify({ id: 'missing', path: 'https://example.com/' }) });
  assert.equal(external.status, 400);
  await page.evaluate(() => window.openConversation());
  await page.getByRole('button', { name: 'Open ATL plugin' }).click();
  await page.getByRole('navigation', { name: 'ATL views' }).getByRole('button', { name: 'Overnight', exact: true }).click();
  const sideFrame = page.frameLocator('iframe[title="ATL Overnight"]');
  await sideFrame.getByRole('heading', { name: 'Workflow runs', exact: true }).waitFor();
  await sideFrame.getByRole('button', { name: 'New batch', exact: true }).click();
  await sideFrame.getByRole('heading', { name: 'Start a bounded batch', exact: true }).waitFor();
  await sideFrame.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('button', { name: 'Open ATL workspace' }).click();
  await page.locator('iframe[title="ATL Control Plane"]').waitFor();
  assert.deepEqual([...errors, ...errors2, ...errors3], []);
} finally {
  await browser?.close();
  for (const close of cleanups.reverse()) await close();
  server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  await stopDaemon(project);
  await stopDaemon(homeWorkspace);
  for (const directory of [project, homeWorkspace, atlHome]) {
    const relative = path.relative(fs.realpathSync(os.tmpdir()), fs.realpathSync(directory));
    assert.match(relative, /^atl-(?:deepseek|dsh)-[^\\/]+$/);
    fs.rmSync(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}
console.log('PASS: shipped DSH slot fixture, host workspace opening, task persistence, theme, remount, gateway rejection, Overnight and full workspace navigation');
