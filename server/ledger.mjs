import fs from 'node:fs';
import path from 'node:path';

export const VETO_CATALOG = Object.freeze({
  'no-drop-shadows': {
    id: 'no-drop-shadows',
    label: 'Flat hairlines over drop shadows',
    rule: 'No drop shadows on cards or panels; separate surfaces with 1px hairline borders',
  },
  'no-large-radii': {
    id: 'no-large-radii',
    label: 'Crisp corners over soft rounded cards',
    rule: 'No oversized rounded card corners (>=14px); keep radii crisp (<=8px)',
  },
  'strict-monochrome-surfaces': {
    id: 'strict-monochrome-surfaces',
    label: '90% monochrome with single accent signal',
    rule: 'Keep 90%+ of surfaces neutral monochrome; reserve accent color strictly for primary CTA and live status',
  },
  'no-cramped-density': {
    id: 'no-cramped-density',
    label: 'Airy whitespace floor',
    rule: 'Maintain generous breathing room (>=38% open space); avoid cramped dense grids',
  },
});

function createEmptyLedger() {
  return {
    version: 2,
    updatedAt: new Date().toISOString(),
    contextualAffinities: {},
    exposureCounts: {},
    rejectionStreaks: {},
    hardVetoes: [],
    history: [],
  };
}

export function getLedgerPath(dataDir) {
  return path.join(dataDir, 'taste-ledger.json');
}

export function loadLedger(dataDir) {
  const filePath = getLedgerPath(dataDir);
  if (!fs.existsSync(filePath)) return createEmptyLedger();
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return {
      ...createEmptyLedger(),
      ...raw,
      hardVetoes: Array.isArray(raw.hardVetoes) ? raw.hardVetoes : [],
      history: Array.isArray(raw.history) ? raw.history : [],
    };
  } catch {
    return createEmptyLedger();
  }
}

export function saveLedger(dataDir, ledger) {
  fs.mkdirSync(dataDir, { recursive: true });
  const filePath = getLedgerPath(dataDir);
  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  const payload = { ...ledger, updatedAt: new Date().toISOString() };
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function computeTasteDelta({
  sessionId,
  projectType = 'general',
  initialGrammar,
  finalGrammarId,
  finalDials = {},
  selectedTopology = 'asymmetric-editorial',
  rejectedGrammars = [],
} = {}) {
  const startDials = initialGrammar?.dialsDefault || {};
  const dialChanges = {};
  for (const key of Object.keys(finalDials)) {
    if (startDials[key] && startDials[key] !== finalDials[key]) {
      dialChanges[key] = { from: startDials[key], to: finalDials[key] };
    }
  }

  const triggeredRules = [];
  const contradictedRules = [];

  if (
    (startDials.surfaceDepth === 'soft-shadows' || startDials.surfaceDepth === 'subtle-contrast') &&
    finalDials.surfaceDepth === 'flat-hairlines'
  ) {
    triggeredRules.push('no-drop-shadows');
  } else if (finalDials.surfaceDepth === 'soft-shadows') {
    contradictedRules.push('no-drop-shadows');
  }

  if (
    startDials.cornerFeel === 'soft' &&
    (finalDials.cornerFeel === 'sharp' || finalDials.cornerFeel === 'crisp')
  ) {
    triggeredRules.push('no-large-radii');
  } else if (finalDials.cornerFeel === 'soft') {
    contradictedRules.push('no-large-radii');
  }

  if (
    (startDials.accentRestraint === 'expressive' || startDials.accentRestraint === 'balanced') &&
    finalDials.accentRestraint === 'strict-signal'
  ) {
    triggeredRules.push('strict-monochrome-surfaces');
  } else if (finalDials.accentRestraint === 'expressive') {
    contradictedRules.push('strict-monochrome-surfaces');
  }

  if (startDials.breathingRoom === 'dense' && finalDials.breathingRoom === 'airy') {
    triggeredRules.push('no-cramped-density');
  } else if (finalDials.breathingRoom === 'dense') {
    contradictedRules.push('no-cramped-density');
  }

  return {
    sessionId: sessionId || `session-${Date.now()}`,
    timestamp: new Date().toISOString(),
    projectType,
    initialGrammarId: initialGrammar?.id || finalGrammarId,
    finalGrammarId,
    selectedTopology,
    finalDials,
    dialChanges,
    rejectedGrammars,
    triggeredRules,
    contradictedRules,
  };
}

export function recordLockOutcome({ dataDir, delta }) {
  const ledger = loadLedger(dataDir);
  const pType = delta.projectType || 'general';

  if (!ledger.contextualAffinities[pType]) {
    ledger.contextualAffinities[pType] = {
      grammars: {},
      topologies: {},
      dialPreferences: {},
    };
  }
  const bucket = ledger.contextualAffinities[pType];
  for (const gId of Object.keys(bucket.grammars)) {
    bucket.grammars[gId] = Number((bucket.grammars[gId] * 0.85).toFixed(4));
  }
  bucket.grammars[delta.finalGrammarId] = Number(
    ((bucket.grammars[delta.finalGrammarId] || 0) + 1.0).toFixed(4)
  );

  for (const tId of Object.keys(bucket.topologies)) {
    bucket.topologies[tId] = Number((bucket.topologies[tId] * 0.85).toFixed(4));
  }
  bucket.topologies[delta.selectedTopology] = Number(
    ((bucket.topologies[delta.selectedTopology] || 0) + 1.0).toFixed(4)
  );

  bucket.dialPreferences = { ...bucket.dialPreferences, ...(delta.finalDials || {}) };
  ledger.exposureCounts[delta.finalGrammarId] =
    (ledger.exposureCounts[delta.finalGrammarId] || 0) + 1;

  const existingVetoIds = new Set(ledger.hardVetoes.map((v) => v.id));
  let pendingVetoCandidate = null;

  for (const ruleId of delta.contradictedRules || []) {
    if (ledger.rejectionStreaks[ruleId]) {
      ledger.rejectionStreaks[ruleId] = { count: 0, sessions: [] };
    }
  }

  for (const ruleId of delta.triggeredRules || []) {
    if (existingVetoIds.has(ruleId)) continue;
    const entry = ledger.rejectionStreaks[ruleId] || { count: 0, sessions: [] };
    if (!entry.sessions.includes(delta.sessionId)) {
      entry.sessions.push(delta.sessionId);
      entry.count = entry.sessions.length;
    }
    ledger.rejectionStreaks[ruleId] = entry;
    if (entry.count >= 3 && !pendingVetoCandidate && VETO_CATALOG[ruleId]) {
      pendingVetoCandidate = {
        ruleId,
        label: VETO_CATALOG[ruleId].label,
        rule: VETO_CATALOG[ruleId].rule,
        streak: entry.count,
      };
    }
  }

  ledger.history = [delta, ...(ledger.history || [])].slice(0, 50);
  saveLedger(dataDir, ledger);
  return { ledger, pendingVetoCandidate };
}

export function confirmVeto({ dataDir, ruleId, accept }) {
  const ledger = loadLedger(dataDir);
  const spec = VETO_CATALOG[ruleId];
  if (!spec) return ledger;

  if (accept && !ledger.hardVetoes.some((v) => v.id === ruleId)) {
    ledger.hardVetoes.push({
      id: spec.id,
      label: spec.label,
      rule: spec.rule,
      confirmedAt: new Date().toISOString(),
    });
  }
  ledger.rejectionStreaks[ruleId] = { count: 0, sessions: [] };
  saveLedger(dataDir, ledger);
  return ledger;
}

export function removeVeto({ dataDir, ruleId }) {
  const ledger = loadLedger(dataDir);
  ledger.hardVetoes = ledger.hardVetoes.filter((v) => v.id !== ruleId);
  saveLedger(dataDir, ledger);
  return ledger;
}
