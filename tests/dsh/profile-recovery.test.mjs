import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [oldArchive, candidateArchive] = process.argv.slice(2).map(value => path.resolve(value));
assert.ok(oldArchive && candidateArchive, 'Usage: node tests/dsh/profile-recovery.test.mjs <0.6.24.tgz> <candidate.tgz>');
const cli = execFileSync('where.exe', ['dsh'], { encoding: 'utf8' }).split(/\r?\n/).find(Boolean);
assert.ok(cli, 'DSH CLI must be installed to run the disposable-profile recovery drill');

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'atl-dsh-profile-recovery-'));
const testHome = path.join(temp, 'dsh-home');
const backupPath = path.join(temp, 'backup-profile');
fs.mkdirSync(testHome, { recursive: true });
const script = path.join(root, 'tests/dsh/profile-recovery.ps1');
try {
  const result = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], {
    encoding: 'utf8', windowsHide: true,
    env: { ...process.env, DSH_HOME: testHome, ATL_DSH_CLI: cli, ATL_OLD_ARCHIVE: oldArchive,
      ATL_CANDIDATE_ARCHIVE: candidateArchive, ATL_BACKUP_PATH: backupPath },
  });
  if (result.status !== 0) throw new Error(`Disposable profile recovery failed (${result.status}).\n${result.stderr || result.stdout}`);
  assert.match(result.stdout, /PASS disposable DSH/);
  console.log(result.stdout.trim());
} finally {
  const resolvedTemp = fs.realpathSync(temp);
  assert.ok(path.dirname(resolvedTemp).toLowerCase() === os.tmpdir().toLowerCase(), 'refusing cleanup outside the OS temp directory');
  fs.rmSync(resolvedTemp, { recursive: true, force: true });
}
