import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromPackage = createRequire(path.join(root, 'deepseek/package.json'));
const { chromium } = requireFromPackage('playwright');
const reference = path.resolve(process.env.ATL_V12_REFERENCE || '');
assert.ok(process.env.ATL_V12_REFERENCE && fs.existsSync(reference), 'Set ATL_V12_REFERENCE to the reviewed V12 HTML file.');
const expectedHash = '1dd96b5052951203f72dbd41e390e0081171c3a197522e698102582b05d70029';
const actualHash = createHash('sha256').update(fs.readFileSync(reference)).digest('hex');
assert.equal(actualHash, expectedHash, 'The V12 reference must match the reviewed design artifact.');

const output = path.join(root, 'artifacts/1a-reference');
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
const snapshots = [];
async function capture(name, clickPath) {
  const file = `${name}.png`;
  await page.screenshot({ path: path.join(output, file), fullPage: false });
  const actionLabels = await page.locator('button:visible').evaluateAll(buttons => buttons.map(button => ({
    text: (button.innerText || '').trim().replace(/\s+/g, ' '),
    ariaLabel: button.getAttribute('aria-label'),
    disabled: button.disabled,
  })));
  snapshots.push({ file, viewport: '1440x900', theme: await page.locator('html').getAttribute('data-theme'), clickPath, actionLabels });
}
const click = selector => page.locator(selector).first().click();

try {
  await page.goto(pathToFileURL(reference).href, { waitUntil: 'load' });
  assert.equal(await page.locator('#app').getAttribute('data-scene'), 'conversation');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await click('[data-k="chip"]'); // turn ATL off, then on to record both pressed-state transition and target state
  await click('[data-k="chip"]');
  await page.locator('[data-k="composer"]').fill('Please make a plan for the search timeout issue.');
  assert.equal(await page.locator('[data-k="chip"]').getAttribute('aria-pressed'), 'true');
  await capture('01-composer-atl-on', ['Conversation', 'ATL mode off', 'ATL mode on', 'Type draft']);

  // Use only visible mockup controls to enable and open the fixture Issue Intake row.
  await click('#scenes button[data-v="plugins"]');
  await click('[data-k="row-atl-issues"]');
  assert.equal(await page.locator('[data-k="row-atl-issues"]').getAttribute('aria-checked'), 'true');
  // The mockup's scenario navigation resets its fixture state, so use its
  // supported view action after enabling the row rather than switching scenes.
  await page.evaluate(() => setView('issues'));
  assert.equal(await page.locator('[data-k="intake-board"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('.icard').count(), 5);
  await capture('02-intake-board', ['Plugin manager', 'Enable Issue intake row', 'Feature launcher', 'Issue intake']);

  await click('[data-k="intake-list"]');
  assert.equal(await page.locator('[data-k="intake-list"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('.irow:not(.th)').count(), 5);
  await capture('03-intake-list', ['Issue intake', 'List']);
  await click('[data-k="intake-board"]');
  await click('[data-k="intake-plan-3"]');
  await page.locator('.issue-plan-inline .pstep.on').getByText('Evidence').waitFor();
  assert.match(await page.locator('.issue-plan-inline').innerText(), /GitHub Actions run #8812/);
  await capture('04-issue-plan-evidence-pending', ['Board', 'Plan in chat · CI issue']);
  await click('[data-k="pe-run"]');
  assert.equal(await page.locator('.issue-plan-inline .pstep.done').count(), 1);
  await capture('05-issue-plan-evidence-passed', ['Run evidence check']);
  await page.locator('.issue-plan-inline .pstep.on').getByText('Tasks & skills').waitFor();
  assert.equal(await page.locator('[data-plan-skill]').count(), 2);
  await capture('06-issue-plan-tasks-skills', ['Evidence passed', 'Tasks & skills']);
  await click('[data-k="pn-next"]');
  await page.locator('.issue-plan-inline .pstep.on').getByText('Review').waitFor();
  assert.equal(await page.locator('[data-k="ip-ok"]').isDisabled(), true, 'Approval remains gated until review confirmation.');
  assert.equal(await page.locator('[data-plan-reviewed]').isChecked(), false);
  await capture('07-issue-plan-review-footer', ['Tasks & skills', 'Review']);

  assert.deepEqual(errors, [], 'V12 reference journey should have no browser errors.');
  fs.writeFileSync(path.join(output, 'reference-journey.json'), JSON.stringify({
    design: { file: path.basename(reference), sha256: actualHash },
    browser: `Chromium ${browser.version()}`,
    viewports: ['1440x900'],
    fixtureNotice: 'V12 issue IDs, evidence results, task data, providers, and progress are mockup fixtures.',
    snapshots,
    browserErrors: errors,
  }, null, 2) + '\n');
  console.log(`PASS 1A V12 reference journey: ${snapshots.length} captures, Chromium ${browser.version()}, 1440x900 light`);
} finally {
  await context.close();
  await browser.close();
}
