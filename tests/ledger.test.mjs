import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGrammars } from '../server/grammars.mjs';
import {
  loadLedger,
  rankForProject,
  computeTasteDelta,
  recordLockOutcome,
  confirmVeto,
} from '../server/ledger.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('rankForProject returns 2 domain matches + 1 distinct wildcard and respects surfaceContext', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-ledger-'));
  const ledger = loadLedger(tmp);
  const pick = rankForProject({ ledger, grammars, projectType: 'dashboard', surfaceContext: 'app_ui' });

  assert.equal(pick.recommended.length, 2);
  assert.ok(pick.wildcard);
  const ids = new Set([pick.recommended[0].id, pick.recommended[1].id, pick.wildcard.id]);
  assert.equal(ids.size, 3);
  assert.equal(pick.recommended[0].surfaceContext, 'app_ui');
});

test('3 consecutive shadow dial-outs surface a veto candidate without mutating hardVetoes until confirmed', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const softGrammar = {
    ...grammars[0],
    dialsDefault: { ...grammars[0].dialsDefault, surfaceDepth: 'soft-shadows' },
  };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-veto-'));

  let res;
  for (let i = 1; i <= 3; i++) {
    const delta = computeTasteDelta({
      sessionId: `s-${i}`,
      projectType: 'dashboard',
      initialGrammar: softGrammar,
      finalGrammarId: softGrammar.id,
      finalDials: { ...softGrammar.dialsDefault, surfaceDepth: 'flat-hairlines' },
      selectedTopology: 'split-workbench',
    });
    res = recordLockOutcome({ dataDir: tmp, delta });
    if (i < 3) assert.equal(res.pendingVetoCandidate, null);
  }

  assert.equal(res.pendingVetoCandidate.ruleId, 'no-drop-shadows');
  assert.equal(res.ledger.hardVetoes.length, 0, 'must wait for user confirmation');

  const updated = confirmVeto({ dataDir: tmp, ruleId: 'no-drop-shadows', accept: true });
  assert.equal(updated.hardVetoes.length, 1);
  assert.equal(updated.hardVetoes[0].id, 'no-drop-shadows');
});
