import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  loadLedger,
  computeTasteDelta,
  recordLockOutcome,
  confirmVeto,
} from '../server/ledger.mjs';

test('3 consecutive shadow dial-outs surface a veto candidate without mutating hardVetoes until confirmed', () => {
  const softInitial = {
    id: 'initial',
    dialsDefault: {
      surfaceDepth: 'soft-shadows',
      cornerFeel: 'soft',
      accentRestraint: 'balanced',
      breathingRoom: 'balanced',
    },
  };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-veto-v2-'));
  assert.equal(loadLedger(tmp).hardVetoes.length, 0);

  let res;
  for (let i = 1; i <= 3; i++) {
    const delta = computeTasteDelta({
      sessionId: `s-${i}`,
      projectType: 'fintech',
      initialGrammar: softInitial,
      finalGrammarId: 'split-complementary:floating-dock',
      finalDials: { ...softInitial.dialsDefault, surfaceDepth: 'flat-hairlines' },
      selectedTopology: 'asymmetric-editorial+floating-dock',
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
