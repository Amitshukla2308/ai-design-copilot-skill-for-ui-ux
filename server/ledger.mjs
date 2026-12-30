import fs from 'node:fs';
import path from 'node:path';
import { loadProductMappings } from './grammars.mjs';

export const ALL_TOPOLOGIES = Object.freeze([
  'split-workbench',
  'editorial-narrative',
  'canvas-command',
  'comparative-matrix',
  'guided-flow',
  'dense-ledger',
]);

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
    version: 1,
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
  if (!fs.existsSync(filePath)) {
    return createEmptyLedger();
  }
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
  const payload = {
    ...ledger,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function rankForProject({
  ledger,
  grammars,
  projectType = 'dashboard',
  surfaceContext,
} = {}) {
  if (!Array.isArray(grammars) || grammars.length < 3) {
    throw new Error('rankForProject requires at least 3 grammars');
  }

  const productMappings = loadProductMappings();
  const mapping = productMappings.find((m) => m.projectType === projectType);
  const effectiveContext =
    surfaceContext || (mapping && mapping.defaultSurfaceContext) || 'app_ui';

  const domainBucket = (ledger?.contextualAffinities && ledger.contextualAffinities[projectType]) || {
    grammars: {},
    topologies: {},
    dialPreferences: {},
  };

  const contextPool = grammars.filter((g) => g.surfaceContext === effectiveContext);
  const primaryPool = contextPool.length >= 2 ? contextPool : grammars;

  const scored = primaryPool
    .map((g) => {
      const learned = Number(domainBucket.grammars?.[g.id] || 0) * 2.0;
      const seedAffinity = Array.isArray(g.affinities) && g.affinities.includes(projectType) ? 1.5 : 0;
      const productBoost =
        mapping && mapping.primaryGrammars.includes(g.id)
          ? 1.0 - mapping.primaryGrammars.indexOf(g.id) * 0.15
          : 0;
      return {
        grammar: g,
        score: learned + seedAffinity + productBoost,
      };
    })
    .sort((a, b) => b.score - a.score || a.grammar.id.localeCompare(b.grammar.id));

  const recommended = [scored[0].grammar, scored[1].grammar];
  const pickedIds = new Set(recommended.map((g) => g.id));

  const wildcardCandidates = grammars
    .filter((g) => !pickedIds.has(g.id))
    .sort((a, b) => {
      const sameCtxA = a.surfaceContext === effectiveContext ? 0 : 1;
      const sameCtxB = b.surfaceContext === effectiveContext ? 0 : 1;
      if (sameCtxA !== sameCtxB) return sameCtxA - sameCtxB;
      const expA = Number(ledger?.exposureCounts?.[a.id] || 0);
      const expB = Number(ledger?.exposureCounts?.[b.id] || 0);
      return expA - expB || a.id.localeCompare(b.id);
    });

  const wildcard = wildcardCandidates[0];

  const defaultTopos =
    mapping && mapping.recommendedTopologies.length >= 3
      ? mapping.recommendedTopologies
      : ['split-workbench', 'editorial-narrative', 'canvas-command'];

  const topTopologies = [...ALL_TOPOLOGIES]
    .sort((a, b) => {
      const sA =
        Number(domainBucket.topologies?.[a] || 0) * 2.0 +
        (defaultTopos.includes(a) ? 1.0 - defaultTopos.indexOf(a) * 0.2 : 0);
      const sB =
        Number(domainBucket.topologies?.[b] || 0) * 2.0 +
        (defaultTopos.includes(b) ? 1.0 - defaultTopos.indexOf(b) * 0.2 : 0);
      return sB - sA;
    })
    .slice(0, 3);

  const preferredDials = { ...(domainBucket.dialPreferences || {}) };
  const vetoIds = new Set((ledger?.hardVetoes || []).map((v) => v.id));
  if (vetoIds.has('no-drop-shadows')) preferredDials.surfaceDepth = 'flat-hairlines';
  if (vetoIds.has('no-large-radii') && preferredDials.cornerFeel === 'soft') {
    preferredDials.cornerFeel = 'crisp';
  }
  if (vetoIds.has('strict-monochrome-surfaces')) preferredDials.accentRestraint = 'strict-signal';
  if (vetoIds.has('no-cramped-density') && preferredDials.breathingRoom === 'dense') {
    preferredDials.breathingRoom = 'airy';
  }

  return {
    effectiveContext,
    recommended,
    wildcard,
    topTopologies,
    hardVetoes: ledger?.hardVetoes || [],
    preferredDials,
    signatureHookIdeas: mapping ? mapping.signatureHookIdeas : [],
  };
}

export function computeTasteDelta({
  sessionId,
  projectType = 'dashboard',
  initialGrammar,
  finalGrammarId,
  finalDials = {},
  selectedTopology = 'split-workbench',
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
  const pType = delta.projectType || 'dashboard';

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

  bucket.dialPreferences = {
    ...bucket.dialPreferences,
    ...(delta.finalDials || {}),
  };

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

  if (accept) {
    if (!ledger.hardVetoes.some((v) => v.id === ruleId)) {
      ledger.hardVetoes.push({
        id: spec.id,
        label: spec.label,
        rule: spec.rule,
        confirmedAt: new Date().toISOString(),
      });
    }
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
