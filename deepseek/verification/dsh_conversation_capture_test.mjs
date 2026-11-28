import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { captureConversationDraft, loadPlanDraft, listPlanDrafts } from '../runtime/lib/plan-studio.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'atl-dsh-capture-'));
try {
  const input = { sessionId: 'session-1', messageId: 'message-1', kind: 'plan', text: 'Improve keyboard navigation.' };
  const first = captureConversationDraft(root, input);
  assert.equal(first.existed, false);
  assert.equal(first.draft.stage, 'frame');
  assert.deepEqual(loadPlanDraft(root, first.draft.id).capture, {
    source: 'dsh', session_id: 'session-1', message_id: 'message-1', kind: 'plan', flow: 'Standard spec',
  });
  const retry = captureConversationDraft(root, input);
  assert.equal(retry.existed, true);
  assert.equal(retry.draft.id, first.draft.id);
  assert.notEqual(captureConversationDraft(root, { ...input, sessionId: 'session-2' }).draft.id, first.draft.id);
  assert.notEqual(captureConversationDraft(root, { ...input, messageId: 'message-2' }).draft.id, first.draft.id);
  for (const [kind, flow] of [['task', 'Quick task'], ['investigate', 'Bug investigation'], ['verify', 'Verification']]) {
    assert.equal(captureConversationDraft(root, { ...input, kind }).draft.capture.flow, flow);
  }
  assert.throws(() => captureConversationDraft(root, { ...input, messageId: '' }), /message identity/);
  assert.throws(() => captureConversationDraft(root, { ...input, text: ' ' }), /Capture text/);
  assert.equal(listPlanDrafts(root).length, 6);
  console.log('PASS: DSH capture persists its origin, reuses retries, and isolates sessions, messages, and kinds');
} finally {
  const relative = path.relative(fs.realpathSync(os.tmpdir()), fs.realpathSync(root));
  assert.match(relative, /^atl-dsh-capture-[^\\/]+$/);
  fs.rmSync(root, { recursive: true, force: true });
}
