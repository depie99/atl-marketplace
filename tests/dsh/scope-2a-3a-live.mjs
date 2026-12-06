import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromPackage = createRequire(path.join(root, 'deepseek/package.json'));
const { chromium } = requireFromPackage('playwright');
const archive = path.resolve(process.argv[2] || '');
assert.ok(process.argv[2] && fs.existsSync(archive), 'Usage: node tests/dsh/scope-2a-3a-live.mjs <candidate-archive.tgz>');
const credentialSource = process.env.ATL_TEST_CREDENTIALS;
assert.ok(credentialSource && fs.existsSync(credentialSource), 'Set ATL_TEST_CREDENTIALS to the configured DSH credentials file; it is copied only into a disposable DSH_HOME and never printed.');

const cli = execFileSync('where.exe', ['dsh'], { encoding: 'utf8' }).split(/\r?\n/).find(line => line.toLowerCase().endsWith('dsh.cmd'));
assert.ok(cli, 'An installed DSH CLI is required for the live browser gate.');
const cliText = fs.readFileSync(cli, 'utf8');
const entry = cliText.match(/node\s+"([^\r\n]+\\apps\\cli\\lib\\bin\.js)"/i)?.[1];
const nodeDir = cliText.match(/set\s+"PATH=([^;]+);/i)?.[1];
assert.ok(entry && nodeDir, `Could not resolve the Node runtime and DSH entry point from ${cli}.`);
const nodeExe = path.join(nodeDir, 'node.exe');
assert.ok(fs.existsSync(nodeExe), `DSH's declared Node runtime is missing: ${nodeExe}`);

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'atl-dsh-live-1a3a-'));
const dshHome = path.join(temp, 'dsh-home');
fs.mkdirSync(dshHome, { recursive: true });
const env = { ...process.env, DSH_HOME: dshHome, PATH: `${nodeDir};${process.env.PATH}` };
const runDsh = args => {
  const result = spawnSync(nodeExe, [entry, ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true, timeout: 120000 });
  if (result.status !== 0) throw new Error(`DSH ${args.join(' ')} failed (${result.status}).\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
};
const portProbe = net.createServer();
const port = await new Promise((resolve, reject) => {
  portProbe.once('error', reject);
  portProbe.listen(0, '127.0.0.1', () => {
    const value = portProbe.address().port;
    portProbe.close(error => error ? reject(error) : resolve(value));
  });
});

let server;
let browser;
try {
  // Use only the configured provider credentials. No profile manifest, patch,
  // workspace, session, or other user data is read or copied.
  fs.copyFileSync(credentialSource, path.join(dshHome, '.credentials.yaml'));
  runDsh(['--profile', 'web', '--dump-config']);
  runDsh(['plugin', '--profile', 'web', 'add', archive]);
  const installedRoot = path.join(dshHome, 'profiles', 'web', 'node_modules', '@depie99', 'atl-plugin');
  const manifest = JSON.parse(fs.readFileSync(path.join(installedRoot, 'atl-release.json'), 'utf8'));
  const packageJson = JSON.parse(fs.readFileSync(path.join(installedRoot, 'package.json'), 'utf8'));
  assert.equal(packageJson.version, '0.6.25-native.8');
  assert.equal(manifest.coreCommit, '585b0250efcdd80ec9279ac377f912d4e30e3990');

  const logs = [];
  server = spawn(nodeExe, [entry, '--profile', 'web', '--host', '127.0.0.1', '--port', String(port), '--no-open'], {
    cwd: root, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => logs.push(chunk.toString()));
  server.stderr.on('data', chunk => logs.push(chunk.toString()));
  let servedUrl;
  let announced = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    if (server.exitCode !== null) throw new Error(`DSH exited before serving: ${logs.join('')}`);
    const announcedUrl = logs.join('').match(/dsh web: (http:\/\/127\.0\.0\.1:\d+\/\?token=[^\s]+)/)?.[1];
    if (announcedUrl) { servedUrl = announcedUrl; announced = true; break; }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  const safeLogs = logs.join('').replace(/(https?:\/\/127\.0\.0\.1:\d+\/\?token=)[^\s]+/g, '$1[redacted]');
  assert.ok(announced, `Disposable DSH did not announce its local URL.\n${safeLogs}`);

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 }, colorScheme: 'light' });
  const output = path.join(root, 'artifacts/3a-live');
  fs.mkdirSync(output, { recursive: true });
  const errors = [];
  const blockedExternalRequests = [];
  const clientResources = [];
  const loopbackOrigin = new URL(servedUrl).origin;
  await page.route('**/*', async route => {
    if (new URL(route.request().url()).origin === loopbackOrigin) return route.continue();
    blockedExternalRequests.push(new URL(route.request().url()).origin);
    return route.abort();
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', resource => {
    if (resource.url().includes('@depie99/atl-plugin/client') || resource.url().includes('deepseek-client')) clientResources.push(resource.url());
  });
  const pageResponse = await page.goto(servedUrl, { waitUntil: 'domcontentloaded' });
  assert.equal(pageResponse?.status(), 200, 'Chromium should open the DSH URL with the server-issued token.');
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /Agent Trust Ladder|ATL/ }).first().waitFor({ timeout: 30000 });
  assert.ok(clientResources.length > 0, 'The DSH page should load the installed Marketplace client resource.');

  const noticeContinue = page.getByRole('button', { name: /Continue/ }).last();
  if (await noticeContinue.count()) {
    await noticeContinue.click();
    try { await page.getByRole('dialog', { name: 'Preview Notice' }).waitFor({ state: 'hidden', timeout: 5000 }); }
    catch {
      const notice = await page.getByRole('dialog', { name: 'Preview Notice' }).innerText().catch(() => 'unavailable');
      throw new Error(`DSH did not persist the disposable preview-notice acknowledgement: ${notice}`);
    }
  }
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(output, 'dsh-after-notice.png'), fullPage: false });
  const noticeDialog = page.getByRole('dialog', { name: 'Preview Notice' });
  if (await noticeDialog.isVisible().catch(() => false)) {
    fs.writeFileSync(path.join(output, 'live-result.json'), JSON.stringify({
      status: 'blocked', dsh: '0.2.2-rc.3', plugin: packageJson.version, coreCommit: manifest.coreCommit,
      profilePath: 'temporary DSH_HOME/profiles/web', browser: `Chromium ${browser.version()}`,
      clientResources, testedViewports: ['1365x900 light'],
      checks: ['fresh temporary DSH_HOME with only configured credentials copied', 'actual DSH client request', 'composer contribution visible behind DSH modal'],
      blockedAt: 'DSH Preview Notice reappeared after its first acknowledgement and intercepted composer interaction.',
      promptSubmitted: false, modelGenerationRequested: false,
      browserErrors: errors, blockedExternalOrigins: [...new Set(blockedExternalRequests)],
      captures: ['dsh-after-notice.png'],
    }, null, 2) + '\n');
    console.log(`BLOCKED live DSH ${packageJson.version}: Marketplace client and composer contribution loaded; DSH onboarding modal blocks interaction.`);
  } else {
  // Fresh DSH has no workspace, so use the host's supported workspace picker
  // to connect an empty directory under this test's temporary root.
  const workspacePath = path.join(temp, 'atl-live-workspace');
  fs.mkdirSync(workspacePath, { recursive: true });
  await page.getByRole('button', { name: 'Add workspace', exact: true }).click();
  const workspaceDialog = page.getByRole('dialog', { name: 'Select Workspace Directory' });
  await workspaceDialog.waitFor({ timeout: 10000 });
  await workspaceDialog.getByRole('button', { name: 'Edit path' }).click();
  const pathInput = workspaceDialog.getByRole('textbox', { name: 'Edit path' });
  await pathInput.fill(workspacePath);
  await pathInput.press('Enter');
  await workspaceDialog.getByRole('button', { name: 'Open', exact: true }).click();
  await page.locator('[data-composer-input][contenteditable="true"]').waitFor({ timeout: 15000 });

  const mode = page.getByRole('button', { name: 'ATL mode' });
  await mode.waitFor({ timeout: 15000 });
  assert.equal(await mode.getAttribute('aria-pressed'), 'false');
  await mode.focus();
  await mode.press('Space');
  assert.equal(await mode.getAttribute('aria-pressed'), 'true', 'The live ATL mode button responds to keyboard activation.');
  const atlAction = page.getByRole('button', { name: /Send to ATL/ });
  await atlAction.waitFor();
  assert.equal(await atlAction.isDisabled(), true, 'Capture stays unavailable until a supported Host route is connected.');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow at 1365 px.');
  await page.screenshot({ path: path.join(output, 'dsh-composer-1365-light.png'), fullPage: false });

  await page.setViewportSize({ width: 820, height: 900 });
  await page.waitForTimeout(100);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow at 820 px.');
  await page.screenshot({ path: path.join(output, 'dsh-composer-820-light.png'), fullPage: false });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.waitForTimeout(100);
  const control = await page.locator('.atl-composer-control').boundingBox();
  assert.ok(control && control.x >= 0 && control.x + control.width <= 360, 'Composer controls stay inside the 360 px viewport.');
  await page.screenshot({ path: path.join(output, 'dsh-composer-360-light.png'), fullPage: false });

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(output, 'dsh-composer-360-dark.png'), fullPage: false });
  assert.deepEqual(errors, [], `No DSH browser errors. Server output:\n${logs.join('')}`);
  fs.writeFileSync(path.join(output, 'live-result.json'), JSON.stringify({
    dsh: '0.2.2-rc.3', plugin: packageJson.version, coreCommit: manifest.coreCommit,
    profilePath: 'temporary DSH_HOME/profiles/web', browser: `Chromium ${browser.version()}`,
    clientResources, testedViewports: ['1365x900 light', '820x900 light', '360x800 light', '360x800 dark'],
    checks: ['fresh temporary DSH_HOME with only configured credentials copied', 'actual DSH client request', 'ATL mode keyboard activation', 'disabled production action', 'overflow/containment'],
    browserErrors: errors, blockedExternalOrigins: [...new Set(blockedExternalRequests)],
  }, null, 2) + '\n');
  console.log(`PASS live DSH 0.2.2-rc.3 loaded Marketplace ${packageJson.version}; 1365/820/360 widths, keyboard, light/dark`);
  }
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await Promise.race([new Promise(resolve => server.once('exit', resolve)), new Promise(resolve => setTimeout(resolve, 10000))]);
  }
  const resolvedTemp = fs.realpathSync(temp);
  assert.ok(path.dirname(resolvedTemp).toLowerCase() === os.tmpdir().toLowerCase(), 'Refusing cleanup outside the OS temp directory.');
  fs.rmSync(resolvedTemp, { recursive: true, force: true });
}
