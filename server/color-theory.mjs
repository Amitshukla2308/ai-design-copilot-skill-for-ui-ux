// Perceptual OKLCH Color Theory, 60-30-10 Surface Synthesis, and WCAG Contrast Engine

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function wrapHue(h) {
  const mod = Number(h || 0) % 360;
  return mod < 0 ? mod + 360 : mod;
}

function linearToSrgbChannel(c) {
  const v = clamp(c, 0, 1);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

export function oklchToHex(L, C, H) {
  const l = clamp(L, 0, 1);
  const c = Math.max(0, C);
  const rad = (wrapHue(H) * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  const rLin = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  const r = Math.round(linearToSrgbChannel(rLin) * 255);
  const g = Math.round(linearToSrgbChannel(gLin) * 255);
  const bl = Math.round(linearToSrgbChannel(bLin) * 255);

  const toHex = (n) => clamp(n, 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

function hexToRgb(hex) {
  const clean = String(hex).replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

export const NEUTRAL_TINTS = Object.freeze({
  'pure-neutral': { hue: 0, chroma: 0.0 },
  'warm-stone': { hue: 75, chroma: 0.012 },
  'cool-zinc': { hue: 250, chroma: 0.012 },
  'organic-olive': { hue: 125, chroma: 0.014 },
  'sand-taupe': { hue: 55, chroma: 0.018 },
});

export const HARMONY_RULES = Object.freeze([
  { id: 'monochromatic', label: 'Monochromatic', offsets: [0, 0], note: 'Single-hue depth ladder; calmest visual cohesion.' },
  { id: 'analogous', label: 'Analogous', offsets: [28, -28], note: 'Neighboring hues create organic warmth without harsh jumps.' },
  { id: 'complementary', label: 'Complementary', offsets: [180, 180], note: 'Opposite wheel hue maximizes focal CTA pop.' },
  { id: 'split-complementary', label: 'Split-Complementary', offsets: [150, 210], note: 'Artistic tension with gentler balance than direct opposites.' },
  { id: 'triadic', label: 'Triadic', offsets: [120, 240], note: 'Three balanced wheel anchors; one dominant, two sparse signals.' },
  { id: 'achromatic-signal', label: 'Achromatic + Signal', offsets: [0, 0], note: 'Pure architectural ink/paper neutrals with one sharp focal accent.' },
]);

export const COLOR_PRESETS = Object.freeze([
  {
    id: 'split-terracotta-slate',
    name: 'Terracotta & Slate (Split)',
    harmonyRule: 'split-complementary',
    polarity: 'light',
    primaryHue: 34,
    primaryChroma: 0.16,
    neutralTint: 'warm-stone',
    accentWeightPct: 10,
    whyItWorks: 'Pairs grounded warm-stone paper surfaces (60%) with a decisive terracotta focal accent (10%) and cool slate secondary signals.',
  },
  {
    id: 'achromatic-obsidian-signal',
    name: 'Obsidian & Signal',
    harmonyRule: 'achromatic-signal',
    polarity: 'dark',
    primaryHue: 262,
    primaryChroma: 0.17,
    neutralTint: 'cool-zinc',
    accentWeightPct: 8,
    whyItWorks: 'Steps deep tinted charcoal surfaces instead of harsh pure black so luminous data and a single electric signal pop effortlessly.',
  },
  {
    id: 'analogous-forest-stone',
    name: 'Botanical Stone (Analogous)',
    harmonyRule: 'analogous',
    polarity: 'light',
    primaryHue: 158,
    primaryChroma: 0.13,
    neutralTint: 'organic-olive',
    accentWeightPct: 10,
    whyItWorks: 'Harmonizes sage-tinted neutrals with deep forest green and moss accents for calm, high-trust consumer and property journeys.',
  },
  {
    id: 'monochromatic-ink',
    name: 'Architectural Ink (Mono)',
    harmonyRule: 'monochromatic',
    polarity: 'light',
    primaryHue: 245,
    primaryChroma: 0.03,
    neutralTint: 'pure-neutral',
    accentWeightPct: 6,
    whyItWorks: 'Eliminates chromatic noise so expressive typography, photography, and crisp 1px structural dividers own the entire hierarchy.',
  },
  {
    id: 'complementary-cobalt-ochre',
    name: 'Cobalt & Ochre (Complement)',
    harmonyRule: 'complementary',
    polarity: 'light',
    primaryHue: 252,
    primaryChroma: 0.18,
    neutralTint: 'cool-zinc',
    accentWeightPct: 10,
    whyItWorks: 'Uses cool cobalt precision for primary commitments balanced by warm ochre highlights on secondary callouts.',
  },
  {
    id: 'triadic-atelier',
    name: 'Studio Triadic',
    harmonyRule: 'triadic',
    polarity: 'light',
    primaryHue: 18,
    primaryChroma: 0.17,
    neutralTint: 'sand-taupe',
    accentWeightPct: 14,
    whyItWorks: 'Balances vermilion, teal, and gold across a calm sand canvas for creative, editorial, and cultural storytelling.',
  },
  {
    id: 'ivory-espresso',
    name: 'Ivory & Espresso',
    harmonyRule: 'analogous',
    polarity: 'light',
    primaryHue: 48,
    primaryChroma: 0.11,
    neutralTint: 'sand-taupe',
    accentWeightPct: 10,
    whyItWorks: 'Softens glare with warm archival ivory ground and deep espresso ink for effortless long-form reading and luxury craft.',
  },
  {
    id: 'midnight-mineral',
    name: 'Midnight Mineral',
    harmonyRule: 'split-complementary',
    polarity: 'dark',
    primaryHue: 192,
    primaryChroma: 0.14,
    neutralTint: 'cool-zinc',
    accentWeightPct: 10,
    whyItWorks: 'Combines deep slate-midnight elevation with crisp mineral cyan and warm amber alerts for high-focus analytical cockpits.',
  },
]);

function pickAccessiblePair(accentL, chroma, hue) {
  let l = accentL;
  let hex = oklchToHex(l, chroma, hue);
  const lightFg = '#fafaf9';
  const darkFg = '#0e1014';

  let ratioLight = contrastRatio(hex, lightFg);
  let ratioDark = contrastRatio(hex, darkFg);

  if (Math.max(ratioLight, ratioDark) >= 4.6) {
    return ratioLight >= ratioDark
      ? { accent: hex, fg: lightFg, ratio: ratioLight }
      : { accent: hex, fg: darkFg, ratio: ratioDark };
  }

  // Nudge lightness toward dark enough for light text or bright enough for dark text
  for (let step = 0; step < 12; step++) {
    l = clamp(l - 0.04, 0.24, 0.88);
    hex = oklchToHex(l, chroma, hue);
    ratioLight = contrastRatio(hex, lightFg);
    if (ratioLight >= 4.6) {
      return { accent: hex, fg: lightFg, ratio: ratioLight };
    }
  }
  return { accent: hex, fg: darkFg, ratio: contrastRatio(hex, darkFg) };
}

export function computeColorSystem(input = {}) {
  const preset =
    COLOR_PRESETS.find((p) => p.id === input.presetId) || COLOR_PRESETS[0];

  const harmonyRule = input.harmonyRule || preset.harmonyRule || 'split-complementary';
  const polarity = input.polarity || preset.polarity || 'light';
  const primaryHue = wrapHue(input.primaryHue ?? preset.primaryHue ?? 220);
  const rawChroma = Number(input.primaryChroma ?? preset.primaryChroma ?? 0.15);
  const primaryChroma = harmonyRule === 'monochromatic' ? Math.min(rawChroma, 0.045) : clamp(rawChroma, 0.02, 0.26);
  const neutralKey = input.neutralTint || preset.neutralTint || 'warm-stone';
  const neutral = NEUTRAL_TINTS[neutralKey] || NEUTRAL_TINTS['warm-stone'];
  const accentWeightPct = clamp(Number(input.accentWeightPct ?? preset.accentWeightPct ?? 10), 4, 22);

  const nChroma = harmonyRule === 'achromatic-signal' ? 0.003 : neutral.chroma;
  const nHue = neutral.hue || primaryHue;

  const harmonySpec = HARMONY_RULES.find((r) => r.id === harmonyRule) || HARMONY_RULES[0];
  const secondaryHue = wrapHue(primaryHue + harmonySpec.offsets[0]);
  const tertiaryHue = wrapHue(primaryHue + harmonySpec.offsets[1]);

  const isDark = polarity === 'dark';

  // 60% Dominant Canvas & 30% Structural Surfaces
  const canvas = isDark
    ? oklchToHex(0.155, nChroma * 0.9, nHue)
    : oklchToHex(0.982, nChroma * 0.7, nHue);
  const surface1 = isDark
    ? oklchToHex(0.205, nChroma, nHue)
    : oklchToHex(0.956, nChroma * 0.95, nHue);
  const surface2 = isDark
    ? oklchToHex(0.255, nChroma * 1.05, nHue)
    : '#ffffff';
  const surface3 = isDark
    ? oklchToHex(0.305, nChroma * 1.1, nHue)
    : oklchToHex(0.915, nChroma * 1.1, nHue);

  const ink = isDark
    ? oklchToHex(0.96, nChroma * 0.4, nHue)
    : oklchToHex(0.19, nChroma * 0.8, nHue);
  const inkSecondary = isDark
    ? oklchToHex(0.81, nChroma * 0.5, nHue)
    : oklchToHex(0.36, nChroma * 0.8, nHue);
  const inkMuted = isDark
    ? oklchToHex(0.67, nChroma * 0.5, nHue)
    : oklchToHex(0.51, nChroma * 0.7, nHue);

  const hairline = isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(20, 20, 22, 0.10)';

  // 10% Focal Accent + Harmony Companions
  const targetAccentL = isDark ? 0.68 : 0.50;
  const primaryPair =
    harmonyRule === 'monochromatic' && !isDark
      ? { accent: oklchToHex(0.21, 0.02, primaryHue), fg: '#fafaf9', ratio: contrastRatio(oklchToHex(0.21, 0.02, primaryHue), '#fafaf9') }
      : pickAccessiblePair(targetAccentL, primaryChroma, primaryHue);

  const accentSecondary = oklchToHex(
    isDark ? 0.72 : 0.54,
    harmonyRule === 'achromatic-signal' ? primaryChroma * 0.6 : primaryChroma * 0.82,
    secondaryHue
  );
  const accentTertiary = oklchToHex(
    isDark ? 0.74 : 0.58,
    harmonyRule === 'achromatic-signal' ? 0.02 : primaryChroma * 0.7,
    tertiaryHue
  );

  const accentSoft = oklchToHex(
    isDark ? 0.26 : 0.93,
    Math.min(0.05, primaryChroma * 0.35),
    primaryHue
  );

  const success = isDark ? oklchToHex(0.74, 0.15, 148) : oklchToHex(0.52, 0.15, 148);
  const warning = isDark ? oklchToHex(0.79, 0.15, 78) : oklchToHex(0.56, 0.15, 68);
  const danger = isDark ? oklchToHex(0.68, 0.18, 25) : oklchToHex(0.52, 0.19, 25);

  const bodyRatio = contrastRatio(canvas, ink);
  const mutedRatio = contrastRatio(canvas, inkMuted);
  const ctaRatio = primaryPair.ratio;

  const palette = {
    polarity,
    harmonyRule,
    primaryHue,
    primaryChroma,
    neutralTint: neutralKey,
    accentWeightPct,
    dominantSurfacePct: 90 - 30,
    secondaryStructurePct: 30,
    canvas,
    surface1,
    surface2,
    surface3,
    ink,
    inkSecondary,
    inkMuted,
    hairline,
    accent: primaryPair.accent,
    accentForeground: primaryPair.fg,
    accentSecondary,
    accentTertiary,
    accentSoft,
    success,
    warning,
    danger,
  };

  const cssVars = {
    '--dc-canvas': canvas,
    '--dc-surface-1': surface1,
    '--dc-surface-2': surface2,
    '--dc-surface-3': surface3,
    '--dc-ink': ink,
    '--dc-ink-secondary': inkSecondary,
    '--dc-ink-muted': inkMuted,
    '--dc-hairline': hairline,
    '--dc-accent': primaryPair.accent,
    '--dc-accent-fg': primaryPair.fg,
    '--dc-accent-2': accentSecondary,
    '--dc-accent-3': accentTertiary,
    '--dc-accent-soft': accentSoft,
    '--dc-success': success,
    '--dc-warning': warning,
    '--dc-danger': danger,
  };

  return {
    preset,
    palette,
    cssVars,
    contrast: {
      bodyRatio,
      mutedRatio,
      ctaRatio,
      wcagBodyPass: bodyRatio >= 4.5,
      wcagCtaPass: ctaRatio >= 4.5,
      grade: bodyRatio >= 7 && ctaRatio >= 4.5 ? 'AAA / AA+' : bodyRatio >= 4.5 && ctaRatio >= 4.5 ? 'AA Pass' : 'Needs Check',
    },
  };
}
