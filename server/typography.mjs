// First-Principles Modular Typography Scale and Typeset Rhythm Engine

export const DISPLAY_FONTS = Object.freeze([
  { id: 'instrument-serif', label: 'Instrument Serif (Editorial)', stack: "'Instrument Serif', 'Playfair Display', 'Constantia', 'Bodoni MT', Georgia, serif" },
  { id: 'newsreader', label: 'Newsreader (Literary Serif)', stack: "'Newsreader', 'Palatino Linotype', 'Book Antiqua', Palatino, Cambria, serif" },
  { id: 'geist', label: 'Geist (Architectural Sans)', stack: "'Geist', 'Inter', 'Segoe UI Variable Display', 'Helvetica Neue', Arial, sans-serif" },
  { id: 'plus-jakarta', label: 'Plus Jakarta Sans (Humanist)', stack: "'Plus Jakarta Sans', 'Candara', 'Optima', 'Segoe UI', sans-serif" },
  { id: 'space-grotesk', label: 'Space Grotesk (Kinetic Tech)', stack: "'Space Grotesk', 'Bahnschrift', 'Trebuchet MS', system-ui, sans-serif" },
  { id: 'syne', label: 'Syne (Artistic Poster Display)', stack: "'Syne', 'Arial Black', 'Franklin Gothic Heavy', system-ui, sans-serif" },
]);

export const BODY_FONTS = Object.freeze([
  { id: 'inter', label: 'Inter (Neutral UI)', stack: "'Inter', 'Segoe UI', system-ui, sans-serif" },
  { id: 'plus-jakarta-body', label: 'Plus Jakarta Sans (Warm Sans)', stack: "'Plus Jakarta Sans', 'Candara', 'Segoe UI', sans-serif" },
  { id: 'ibm-plex-sans', label: 'IBM Plex Sans (Engineered)', stack: "'IBM Plex Sans', 'Bahnschrift', 'Arial', sans-serif" },
  { id: 'source-sans', label: 'Source Sans 3 (Long-Form)', stack: "'Source Sans 3', 'Calibri', 'Verdana', sans-serif" },
]);

export const MONO_FONTS = Object.freeze([
  { id: 'jetbrains-mono', label: 'JetBrains Mono', stack: "'JetBrains Mono', 'Cascadia Mono', Consolas, monospace" },
  { id: 'ibm-plex-mono', label: 'IBM Plex Mono', stack: "'IBM Plex Mono', 'Courier New', monospace" },
]);

export const SCALE_RATIOS = Object.freeze([
  { ratio: 1.125, label: '1.125 Major Second (Dense UI)' },
  { ratio: 1.2, label: '1.200 Minor Third (Balanced Web)' },
  { ratio: 1.25, label: '1.250 Major Third (Editorial)' },
  { ratio: 1.333, label: '1.333 Perfect Fourth (Expressive)' },
  { ratio: 1.414, label: '1.414 Augmented Fourth (Poster Art)' },
]);

export const TYPOGRAPHY_PRESETS = Object.freeze([
  {
    id: 'editorial-contrast',
    name: 'Editorial Serif & Sans',
    fontDisplay: "'Instrument Serif', 'Playfair Display', 'Constantia', 'Bodoni MT', Georgia, serif",
    fontBody: "'Inter', 'Segoe UI', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', 'Cascadia Mono', Consolas, monospace",
    scaleRatio: 1.28,
    baseSizePx: 16,
    headingWeight: '400',
    trackingDisplay: '-0.022em',
    leadingDisplay: 1.06,
    leadingBody: 1.58,
    measureCh: 64,
    whyItWorks: 'Contrasts expressive, tightly-led serif display headlines against neutral sans body copy capped at 64ch for effortless scanning.',
  },
  {
    id: 'architectural-grotesque',
    name: 'Architectural Grotesque',
    fontDisplay: "'Geist', 'Inter', 'Segoe UI Variable Display', 'Helvetica Neue', Arial, sans-serif",
    fontBody: "'Inter', 'Segoe UI', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', 'Cascadia Mono', Consolas, monospace",
    scaleRatio: 1.22,
    baseSizePx: 15,
    headingWeight: '600',
    trackingDisplay: '-0.032em',
    leadingDisplay: 1.1,
    leadingBody: 1.5,
    measureCh: 66,
    whyItWorks: 'Creates crisp modern hierarchy through negative display letter-spacing, medium-bold weight contrast, and aligned tabular figures.',
  },
  {
    id: 'poster-expressive',
    name: 'Avant-Garde Poster Scale',
    fontDisplay: "'Syne', 'Arial Black', 'Franklin Gothic Heavy', system-ui, sans-serif",
    fontBody: "'Plus Jakarta Sans', 'Candara', 'Segoe UI', sans-serif",
    fontMono: "'IBM Plex Mono', 'Courier New', monospace",
    scaleRatio: 1.36,
    baseSizePx: 16,
    headingWeight: '800',
    trackingDisplay: '-0.035em',
    leadingDisplay: 0.98,
    leadingBody: 1.55,
    measureCh: 60,
    whyItWorks: 'Treats oversized display type as visual sculpture with a steep 1.36 modular jump while keeping supporting paragraphs calm and narrow.',
  },
  {
    id: 'precision-mono-accent',
    name: 'Technical Instrument',
    fontDisplay: "'Space Grotesk', 'Bahnschrift', 'Trebuchet MS', system-ui, sans-serif",
    fontBody: "'IBM Plex Sans', 'Bahnschrift', 'Arial', sans-serif",
    fontMono: "'IBM Plex Mono', 'Courier New', monospace",
    scaleRatio: 1.15,
    baseSizePx: 14,
    headingWeight: '600',
    trackingDisplay: '-0.02em',
    leadingDisplay: 1.15,
    leadingBody: 1.45,
    measureCh: 70,
    whyItWorks: 'Uses a compact 1.15 scale and crisp monospaced kickers/metrics so high-density operational screens stay razor-sharp.',
  },
  {
    id: 'warm-literary',
    name: 'Warm Literary Journal',
    fontDisplay: "'Newsreader', 'Palatino Linotype', 'Book Antiqua', Palatino, Cambria, serif",
    fontBody: "'Source Sans 3', 'Calibri', 'Verdana', sans-serif",
    fontMono: "'JetBrains Mono', 'Cascadia Mono', Consolas, monospace",
    scaleRatio: 1.25,
    baseSizePx: 17,
    headingWeight: '500',
    trackingDisplay: '-0.015em',
    leadingDisplay: 1.14,
    leadingBody: 1.65,
    measureCh: 62,
    whyItWorks: 'Pairs generous 17px body size and 1.65 line-height with old-style serif headings for long-form storytelling and trust.',
  },
  {
    id: 'kinetic-condensed',
    name: 'Humanist Studio',
    fontDisplay: "'Plus Jakarta Sans', 'Candara', 'Optima', 'Segoe UI', sans-serif",
    fontBody: "'Plus Jakarta Sans', 'Candara', 'Segoe UI', sans-serif",
    fontMono: "'JetBrains Mono', 'Cascadia Mono', Consolas, monospace",
    scaleRatio: 1.25,
    baseSizePx: 16,
    headingWeight: '700',
    trackingDisplay: '-0.026em',
    leadingDisplay: 1.08,
    leadingBody: 1.55,
    measureCh: 65,
    whyItWorks: 'Combines friendly geometric curves in large headings with clean open counters at small sizes for approachable consumer products.',
  },
]);

export function computeTypographySystem(input = {}) {
  const preset =
    TYPOGRAPHY_PRESETS.find((p) => p.id === input.presetId) || TYPOGRAPHY_PRESETS[0];

  const resolved = {
    presetId: input.presetId || preset.id,
    name: input.name || preset.name,
    fontDisplay: input.fontDisplay || preset.fontDisplay,
    fontBody: input.fontBody || preset.fontBody,
    fontMono: input.fontMono || preset.fontMono,
    scaleRatio: Number(input.scaleRatio ?? preset.scaleRatio ?? 1.25),
    baseSizePx: Number(input.baseSizePx ?? preset.baseSizePx ?? 16),
    headingWeight: String(input.headingWeight ?? preset.headingWeight ?? '600'),
    trackingDisplay: String(input.trackingDisplay ?? preset.trackingDisplay ?? '-0.025em'),
    leadingDisplay: Number(input.leadingDisplay ?? preset.leadingDisplay ?? 1.08),
    leadingBody: Number(input.leadingBody ?? preset.leadingBody ?? 1.55),
    measureCh: Number(input.measureCh ?? preset.measureCh ?? 65),
    whyItWorks: preset.whyItWorks,
  };

  const b = resolved.baseSizePx;
  const r = resolved.scaleRatio;
  const step = (exp) => Math.round(b * Math.pow(r, exp) * 10) / 10;

  const scalePx = {
    xs: Math.max(11, Math.round(b * 0.75)),
    sm: Math.max(12.5, Math.round(b * 0.875 * 10) / 10),
    base: b,
    lg: step(1),
    h3: step(2),
    h2: step(3),
    h1: step(4),
    hero: step(5),
  };

  const cssVars = {
    '--dc-font-display': resolved.fontDisplay,
    '--dc-font-body': resolved.fontBody,
    '--dc-font-mono': resolved.fontMono,
    '--dc-weight-display': resolved.headingWeight,
    '--dc-tracking-display': resolved.trackingDisplay,
    '--dc-leading-display': String(resolved.leadingDisplay),
    '--dc-leading-body': String(resolved.leadingBody),
    '--dc-text-xs': `${scalePx.xs}px`,
    '--dc-text-sm': `${scalePx.sm}px`,
    '--dc-text-base': `${scalePx.base}px`,
    '--dc-text-lg': `${scalePx.lg}px`,
    '--dc-text-xl': `${scalePx.h3}px`,
    '--dc-text-2xl': `${scalePx.h2}px`,
    '--dc-text-3xl': `${scalePx.h1}px`,
    '--dc-text-4xl': `${scalePx.hero}px`,
    '--typeset-size': `${resolved.baseSizePx}px`,
    '--typeset-leading': String(resolved.leadingBody),
    '--typeset-flow': `${Math.round(resolved.baseSizePx * 1.15)}px`,
    '--typeset-measure': `${resolved.measureCh}ch`,
  };

  return {
    preset,
    resolved,
    scalePx,
    cssVars,
  };
}
