import fs from 'node:fs';
import path from 'node:path';
import { loadTypographyPairings } from './grammars.mjs';

export const DIAL_DEFAULTS = Object.freeze({
  breathingRoom: 'balanced',
  cornerFeel: 'crisp',
  surfaceDepth: 'flat-hairlines',
  typePersonality: 'precision-tech',
  accentRestraint: 'strict-signal',
});

const BREATHING_MULTIPLIERS = {
  dense: 0.8,
  balanced: 1.0,
  airy: 1.25,
};

const CORNER_SCALES = {
  sharp: { radiusSm: '2px', radiusMd: '4px', radiusLg: '6px' },
  crisp: { radiusSm: '6px', radiusMd: '8px', radiusLg: '12px' },
  soft: { radiusSm: '12px', radiusMd: '16px', radiusLg: '22px' },
};

const ACCENT_TINT_OPACITY = {
  'strict-signal': '0.04',
  balanced: '0.08',
  expressive: '0.14',
};

export function resolveTokens({ grammar, dials = {}, surfaceContext } = {}) {
  if (!grammar || !grammar.tokens) {
    throw new Error('resolveTokens requires a valid grammar object');
  }
  const mergedDials = {
    ...DIAL_DEFAULTS,
    ...(grammar.dialsDefault || {}),
    ...dials,
  };

  const base = { ...grammar.tokens };
  const effectiveContext = surfaceContext || grammar.surfaceContext || 'app_ui';

  const spacingMultiplier =
    BREATHING_MULTIPLIERS[mergedDials.breathingRoom] ?? base.spacingMultiplier ?? 1.0;

  const corners = CORNER_SCALES[mergedDials.cornerFeel] || {
    radiusSm: base.radiusSm,
    radiusMd: base.radiusMd,
    radiusLg: base.radiusLg,
  };

  const pairings = loadTypographyPairings();
  const pairing = pairings.find((p) => p.id === mergedDials.typePersonality);

  let shadowSm = base.shadowSm || 'none';
  let shadowMd = base.shadowMd || 'none';
  let borderWidth = '1px';
  const isDark = base.polarity === 'dark';

  if (mergedDials.surfaceDepth === 'flat-hairlines') {
    shadowSm = 'none';
    shadowMd = 'none';
    borderWidth = '1px';
  } else if (mergedDials.surfaceDepth === 'subtle-contrast') {
    shadowSm = isDark ? '0 1px 2px rgba(0, 0, 0, 0.28)' : '0 1px 2px rgba(0, 0, 0, 0.04)';
    shadowMd = isDark ? '0 6px 18px rgba(0, 0, 0, 0.34)' : '0 4px 14px rgba(0, 0, 0, 0.06)';
    borderWidth = '1px';
  } else if (mergedDials.surfaceDepth === 'soft-shadows') {
    shadowSm = isDark
      ? '0 2px 8px rgba(0, 0, 0, 0.36)'
      : '0 2px 6px rgba(0, 0, 0, 0.05)';
    shadowMd = isDark
      ? '0 12px 32px rgba(0, 0, 0, 0.48)'
      : '0 10px 28px rgba(0, 0, 0, 0.08)';
    borderWidth = '1px';
  }

  const accentTintOpacity = ACCENT_TINT_OPACITY[mergedDials.accentRestraint] ?? '0.04';

  const whitespaceFloorPct =
    mergedDials.breathingRoom === 'dense'
      ? Math.max(28, (base.whitespaceFloorPct || 36) - 6)
      : mergedDials.breathingRoom === 'airy'
        ? Math.min(50, (base.whitespaceFloorPct || 36) + 6)
        : base.whitespaceFloorPct || 36;

  return {
    ...base,
    surfaceContext: effectiveContext,
    spacingMultiplier,
    radiusSm: corners.radiusSm,
    radiusMd: corners.radiusMd,
    radiusLg: corners.radiusLg,
    fontDisplay: pairing ? pairing.fontDisplay : base.fontDisplay,
    fontBody: pairing ? pairing.fontBody : base.fontBody,
    fontMono: pairing ? pairing.fontMono : base.fontMono,
    displayTracking: pairing ? pairing.trackingDisplay : base.displayTracking,
    elevationStyle: mergedDials.surfaceDepth,
    shadowSm,
    shadowMd,
    borderWidth,
    accentTintOpacity,
    whitespaceFloorPct,
    dials: mergedDials,
  };
}

export function toCssVarsMap(resolvedTokens) {
  const unitPx = parseFloat(String(resolvedTokens.spacingUnit || '8px')) || 8;
  const mult = Number(resolvedTokens.spacingMultiplier || 1);
  const s = (factor) => `${Math.round(unitPx * factor * mult)}px`;

  return {
    '--dc-canvas': resolvedTokens.canvas,
    '--dc-surface-1': resolvedTokens.surface1,
    '--dc-surface-2': resolvedTokens.surface2,
    '--dc-surface-3': resolvedTokens.surface3,
    '--dc-ink': resolvedTokens.ink,
    '--dc-ink-secondary': resolvedTokens.inkSecondary,
    '--dc-ink-muted': resolvedTokens.inkMuted,
    '--dc-hairline': resolvedTokens.hairline,
    '--dc-border-width': resolvedTokens.borderWidth || '1px',
    '--dc-accent': resolvedTokens.accent,
    '--dc-accent-fg': resolvedTokens.accentForeground,
    '--dc-accent-tint-opacity': String(resolvedTokens.accentTintOpacity || '0.04'),
    '--dc-success': resolvedTokens.success,
    '--dc-warning': resolvedTokens.warning,
    '--dc-danger': resolvedTokens.danger,
    '--dc-font-display': resolvedTokens.fontDisplay,
    '--dc-font-body': resolvedTokens.fontBody,
    '--dc-font-mono': resolvedTokens.fontMono,
    '--dc-tracking-display': resolvedTokens.displayTracking,
    '--dc-weight-display': String(resolvedTokens.displayWeight || '600'),
    '--dc-radius-sm': resolvedTokens.radiusSm,
    '--dc-radius-md': resolvedTokens.radiusMd,
    '--dc-radius-lg': resolvedTokens.radiusLg,
    '--dc-space-unit': resolvedTokens.spacingUnit || '8px',
    '--dc-space-mult': String(mult),
    '--dc-space-1': s(0.5),
    '--dc-space-2': s(1),
    '--dc-space-3': s(1.5),
    '--dc-space-4': s(2),
    '--dc-space-6': s(3),
    '--dc-space-8': s(4),
    '--dc-shadow-sm': resolvedTokens.shadowSm,
    '--dc-shadow-md': resolvedTokens.shadowMd,
  };
}

export function renderTokensCss(resolvedTokens) {
  const vars = toCssVarsMap(resolvedTokens);
  const lines = [
    '/* Generated by Design Copilot. Edit tokens here rather than hardcoding hex values in components. */',
    ':root {',
  ];
  for (const [key, val] of Object.entries(vars)) {
    lines.push(`  ${key}: ${val};`);
  }
  lines.push('}');
  lines.push('');
  lines.push('.dc-tabular { font-variant-numeric: tabular-nums; }');
  lines.push('');
  return lines.join('\n');
}

function sanitizeDashes(text) {
  return String(text || '').replace(/[\u2013\u2014]/g, '-');
}

export function renderDesignMd({
  grammar,
  resolvedTokens,
  dials = {},
  topology = 'split-workbench',
  signatureHook = 'Interactive real-data focal control',
  hardVetoes = [],
} = {}) {
  const t = resolvedTokens || resolveTokens({ grammar, dials });
  const mergedDials = { ...DIAL_DEFAULTS, ...(grammar.dialsDefault || {}), ...dials };

  const vetoStrings = hardVetoes.map((v) => (typeof v === 'string' ? v : v.rule)).filter(Boolean);
  const bannedAll = Array.from(new Set([...(grammar.banned || []), ...vetoStrings]));

  if (mergedDials.surfaceDepth === 'flat-hairlines') {
    bannedAll.push('Do not apply box-shadow elevation to standard cards or panels; use 1px hairline borders.');
  }

  const lines = [
    '---',
    `name: "${sanitizeDashes(grammar.name)}"`,
    `grammarId: "${sanitizeDashes(grammar.id)}"`,
    `surfaceContext: "${sanitizeDashes(t.surfaceContext)}"`,
    `topology: "${sanitizeDashes(topology)}"`,
    'colors:',
    `  canvas: "${t.canvas}"`,
    `  surface-1: "${t.surface1}"`,
    `  surface-2: "${t.surface2}"`,
    `  surface-3: "${t.surface3}"`,
    `  ink: "${t.ink}"`,
    `  ink-secondary: "${t.inkSecondary}"`,
    `  ink-muted: "${t.inkMuted}"`,
    `  hairline: "${t.hairline}"`,
    `  accent: "${t.accent}"`,
    `  accent-foreground: "${t.accentForeground}"`,
    `  success: "${t.success}"`,
    `  warning: "${t.warning}"`,
    `  danger: "${t.danger}"`,
    'typography:',
    '  display:',
    `    fontFamily: "${t.fontDisplay.replace(/"/g, "'")}"`,
    `    fontWeight: "${t.displayWeight}"`,
    `    letterSpacing: "${t.displayTracking}"`,
    '  body:',
    `    fontFamily: "${t.fontBody.replace(/"/g, "'")}"`,
    '  mono:',
    `    fontFamily: "${t.fontMono.replace(/"/g, "'")}"`,
    'radii:',
    `  sm: "${t.radiusSm}"`,
    `  md: "${t.radiusMd}"`,
    `  lg: "${t.radiusLg}"`,
    'spacing:',
    `  unit: "${t.spacingUnit}"`,
    `  multiplier: ${t.spacingMultiplier}`,
    `  whitespaceFloorPct: ${t.whitespaceFloorPct}`,
    'dials:',
    `  breathingRoom: "${mergedDials.breathingRoom}"`,
    `  cornerFeel: "${mergedDials.cornerFeel}"`,
    `  surfaceDepth: "${mergedDials.surfaceDepth}"`,
    `  typePersonality: "${mergedDials.typePersonality}"`,
    `  accentRestraint: "${mergedDials.accentRestraint}"`,
    '---',
    '',
    `# ${sanitizeDashes(grammar.name)} Design System`,
    '',
    sanitizeDashes(grammar.summary),
    '',
    '## Why This System Works',
    '',
    ...(grammar.whyItWorks || []).map((line) => `- ${sanitizeDashes(line)}`),
    '',
    '## Layout Topology and Signature Interaction',
    '',
    `- Primary Screen Topology: \`${sanitizeDashes(topology)}\``,
    `- Signature Product Interaction: ${sanitizeDashes(signatureHook)}`,
    `- Minimum Open Whitespace Target: ${t.whitespaceFloorPct}% of viewport`,
    '- Maximum 1 standout animated moment on any single screen.',
    '',
    '## Implementation Guardrails',
    '',
    '- Import `tokens.css` and reference `var(--dc-*)` variables rather than hardcoding hex colors.',
    '- Use `ease-out` curves under `250ms` for interactive enter transitions (`transform` and `opacity` only).',
    '- Route interactive primitives (dialogs, toasts, drawers, command menus, animated counters) to approved accessible libraries in `craft-floor.md`.',
    '- Ensure every interactive control has a visible `:focus-visible` ring and at least `44x44px` touch hit area on mobile.',
    '',
    '## Banned Patterns',
    '',
    ...Array.from(new Set(bannedAll)).map((b) => `- ${sanitizeDashes(b)}`),
    '',
  ];

  return lines.join('\n');
}

export function exportDesignArtifacts({
  targetDir,
  grammar,
  dials = {},
  topology = 'split-workbench',
  signatureHook = 'Interactive real-data focal control',
  hardVetoes = [],
} = {}) {
  if (!targetDir) {
    throw new Error('exportDesignArtifacts requires targetDir');
  }
  fs.mkdirSync(targetDir, { recursive: true });
  const resolvedTokens = resolveTokens({ grammar, dials });
  const tokensCss = renderTokensCss(resolvedTokens);
  const designMd = renderDesignMd({
    grammar,
    resolvedTokens,
    dials,
    topology,
    signatureHook,
    hardVetoes,
  });

  const designMdPath = path.join(targetDir, 'DESIGN.md');
  const tokensCssPath = path.join(targetDir, 'tokens.css');
  fs.writeFileSync(designMdPath, designMd, 'utf8');
  fs.writeFileSync(tokensCssPath, tokensCss, 'utf8');

  return {
    designMdPath,
    tokensCssPath,
    resolvedTokens,
  };
}
