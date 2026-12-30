import { COLOR_PRESETS, computeColorSystem } from './color-theory.mjs';
import { TYPOGRAPHY_PRESETS, computeTypographySystem } from './typography.mjs';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const NAVIGATION_PRESETS = Object.freeze([
  {
    id: 'floating-dock',
    name: 'Floating Magnetic Dock',
    style: 'floating-dock',
    placement: 'bottom-center',
    whyItWorks: 'Frees the entire top horizon for expressive art and content while keeping navigation resting naturally near the cursor or thumb.',
  },
  {
    id: 'editorial-spine',
    name: 'Vertical Editorial Spine',
    style: 'editorial-spine',
    placement: 'left-margin',
    whyItWorks: 'Frames the screen like an exhibition monograph with numbered chapter markers along a quiet vertical margin.',
  },
  {
    id: 'curtain-monogram',
    name: 'Corner Monogram + Curtain',
    style: 'curtain-monogram',
    placement: 'corners',
    whyItWorks: 'Reduces chrome to a corner mark and index trigger that unfolds a full-stage typographic navigation curtain on click.',
  },
  {
    id: 'command-portal',
    name: 'Command Lens (Ctrl+K)',
    style: 'command-portal',
    placement: 'top-floating',
    whyItWorks: 'Replaces static tab clutter with an intelligent search/jump capsule and contextual trail.',
  },
  {
    id: 'contextual-morph',
    name: 'Asymmetric Capsule Morph',
    style: 'contextual-morph',
    placement: 'asymmetric-top',
    whyItWorks: 'Pairs an off-grid wordmark with floating action pills that condense cleanly as the user scrolls.',
  },
  {
    id: 'split-rail',
    name: 'Collapsible Workbench Rail',
    style: 'split-rail',
    placement: 'left-rail',
    whyItWorks: 'Dedicates 100% of vertical screen height to live tables and canvases in deep multi-view workspaces.',
  },
  {
    id: 'minimal-horizon',
    name: 'Minimal Hairline Horizon',
    style: 'minimal-horizon',
    placement: 'top-hairline',
    whyItWorks: 'A whisper-thin 1px ruled top horizon used only when flat rapid destination switching is essential.',
  },
]);

export const GRID_PRESETS = Object.freeze([
  {
    id: 'asymmetric-editorial',
    name: 'Asymmetric Editorial (5 / 7)',
    pattern: 'asymmetric-editorial',
    columns: 12,
    gutterPx: 28,
    spacingRhythm: 'airy',
    bleed: 'full-bleed',
    whyItWorks: 'Breaks predictable centered symmetry with an off-center 5/7 focal split, generous negative space, and layered tension.',
  },
  {
    id: 'spatial-canvas',
    name: 'Freeform Spatial Canvas',
    pattern: 'spatial-canvas',
    columns: 12,
    gutterPx: 20,
    spacingRhythm: 'gallery',
    bleed: 'full-bleed',
    whyItWorks: 'Gives over 75% of the viewport directly to an interactive live stage with floating peripheral instruments.',
  },
  {
    id: 'modular-bento',
    name: 'Asymmetric Modular Mosaic',
    pattern: 'modular-bento',
    columns: 12,
    gutterPx: 18,
    spacingRhythm: 'balanced',
    bleed: 'framed',
    whyItWorks: 'Combines unequal module spans (8+4 and 5+7) so every block reflects its true information weight.',
  },
  {
    id: 'split-workbench',
    name: 'Split Inspection Workbench',
    pattern: 'split-workbench',
    columns: 12,
    gutterPx: 16,
    spacingRhythm: 'compact',
    bleed: 'framed',
    whyItWorks: 'Pins streams or facets on a focused rail while live x-ray detail updates beside it with zero page reloads.',
  },
  {
    id: 'swiss-12-col',
    name: 'Architectural 12-Col Drafting Grid',
    pattern: 'swiss-12-col',
    columns: 12,
    gutterPx: 0,
    spacingRhythm: 'balanced',
    bleed: 'framed',
    whyItWorks: 'Uses continuous 1px ruled cells and numbered coordinates to turn structural honesty into the aesthetic itself.',
  },
  {
    id: 'manuscript-spine',
    name: 'Narrative Manuscript Spine',
    pattern: 'manuscript-spine',
    columns: 1,
    gutterPx: 24,
    spacingRhythm: 'airy',
    bleed: 'framed',
    whyItWorks: 'Guides the reader down one calm narrative column with progressive drawers opening only when invited.',
  },
]);

export const BRAND_STORY_PRESETS = Object.freeze([
  {
    id: 'avant-garde-stage',
    name: 'Avant-Garde Artistic Stage',
    artisticLatitude: 'avant-garde-artistic',
    narrativeArc: 'sensory-hook-immersive-proof',
    voiceTone: 'bold-poetic',
    ctaFraming: 'invitation-led',
    cornerRadiusPx: 2,
    surfaceMaterial: 'paper-grain',
    standoutMoment: 'oversized-kinetic-sculpture',
    whyItWorks: 'Grants permission to break rigid boxes with poster-scale typography, asymmetric overlap, and memorable spatial choreography.',
  },
  {
    id: 'editorial-authority',
    name: 'Calm Editorial Authority',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'thesis-evidence-commitment',
    voiceTone: 'candid-crafted',
    ctaFraming: 'outcome-led',
    cornerRadiusPx: 6,
    surfaceMaterial: 'hairline-ink',
    standoutMoment: 'interactive-proof-calculator',
    whyItWorks: 'Builds instant credibility through unhurried fold pacing, concrete proof artifacts, and zero sales hype.',
  },
  {
    id: 'tactile-human-craft',
    name: 'Tactile Human Craft',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'warm-orientation-guided-choice',
    voiceTone: 'warm-human',
    ctaFraming: 'reassuring-action',
    cornerRadiusPx: 16,
    surfaceMaterial: 'tonal-ground',
    standoutMoment: 'tactile-comparison-tray',
    whyItWorks: 'Separates reading surfaces from interactive cards via soft warm tonal shifts so complex decisions feel welcoming.',
  },
  {
    id: 'precision-instrument',
    name: 'Precision High-Velocity Instrument',
    artisticLatitude: 'structured-craft',
    narrativeArc: 'instant-signal-deep-xray',
    voiceTone: 'technical-exact',
    ctaFraming: 'verb-first',
    cornerRadiusPx: 4,
    surfaceMaterial: 'hairline-ink',
    standoutMoment: 'inline-row-xray',
    whyItWorks: 'Strips away every decorative flourish so live signals, keyboard shortcuts, and state transitions feel instantaneous.',
  },
  {
    id: 'guided-story-flow',
    name: 'Chaptered Discovery Journey',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'curiosity-sandbox-decision',
    voiceTone: 'clear-mentor',
    ctaFraming: 'step-by-step',
    cornerRadiusPx: 10,
    surfaceMaterial: 'ambient-depth',
    standoutMoment: 'live-receipt-preview',
    whyItWorks: 'Sequences complex choices across progressive folds so the user sees only what matters at the exact moment they need it.',
  },
]);

export const SECTION_CATALOG = Object.freeze([
  { kind: 'navigation', label: 'Navigation Choreography', variants: ['floating-dock', 'editorial-spine', 'curtain-monogram', 'command-portal', 'contextual-morph', 'split-rail', 'minimal-horizon'] },
  { kind: 'hero-stage', label: 'Focal Entry Stage', variants: ['asymmetric-sculpture', 'poster-manifesto', 'compact-operational'] },
  { kind: 'interactive-simulator', label: 'Interactive Proof Simulator', variants: ['slider-xray', 'dual-dial-sandbox', 'regime-scrubber'] },
  { kind: 'signal-ribbon', label: 'Live Signal & KPI Ribbon', variants: ['hairline-strip', 'asymmetric-callouts', 'ticker-capsule'] },
  { kind: 'filter-command-bar', label: 'Search & Applied Filter Chips', variants: ['segmented-chips', 'command-filter', 'facet-strip'] },
  { kind: 'data-workbench', label: 'Interactive Data Workbench', variants: ['split-xray-table', 'dense-ledger', 'card-mosaic'] },
  { kind: 'feature-atelier', label: 'Asymmetric Craft Showcase', variants: ['offset-7-5', 'numbered-monograph', 'interactive-tabs'] },
  { kind: 'comparison-matrix', label: 'Side-by-Side Decision Matrix', variants: ['diff-highlight', 'basis-toggle', 'compact-spec'] },
  { kind: 'story-proof-band', label: 'Narrative & Evidence Fold', variants: ['editorial-pullquote', 'provenance-timeline', 'before-after-stage'] },
  { kind: 'guided-form', label: 'Guided Input & Live Preview', variants: ['split-receipt', 'progressive-fieldgroup', 'inline-configurator'] },
  { kind: 'empty-onboarding', label: 'First-Run / Empty State Touchpoint', variants: ['guided-starter', 'sample-data-loader'] },
  { kind: 'editorial-footer', label: 'Architectural Colophon & Next-Page Portal', variants: ['next-chapter-portal', 'minimal-colophon'] },
]);

function inferDomainContext(brief = '', projectType = 'general') {
  const cleanBrief = String(brief || 'Interactive Product Experience').trim();
  const twoWordMark = cleanBrief
    .replace(/[^A-Za-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(' ')
    .toUpperCase();
  const lower = `${cleanBrief} ${projectType}`.toLowerCase();

  if (/trade|trading|stock|fintech|payment|ledger|portfolio|finance|crypto/.test(lower)) {
    return {
      domain: 'fintech',
      brandMark: 'KINETIC // LEDGER',
      headline: cleanBrief,
      subcopy: 'Live regime telemetry, risk-bounded autonomy, and zero-noise execution clarity.',
      ctaPrimary: 'Open Live Sandbox',
      ctaSecondary: 'Inspect Guardrails',
      simLabel: 'CAPITAL ALLOCATION & DRAW-DOWN SIMULATOR',
      simUnit: 'exposure',
      metrics: [
        { label: 'Sharpe Window', value: '2.41', delta: '+0.18' },
        { label: 'Max Drawdown Cap', value: '-1.80%', delta: 'Locked' },
        { label: 'Signal Latency', value: '38ms', delta: 'p95' },
      ],
      rows: [
        { name: 'Momentum Regime Alpha', tag: 'Paper-Active', stat: '+4.82%', detail: 'Volatility filter: clean · 14 simulations verified · 0 rule breaches' },
        { name: 'Mean-Reversion Basket', tag: 'Observing', stat: '+1.94%', detail: 'Awaiting liquidity spread confirmation below 6 bps' },
        { name: 'Event Sentiment Hedge', tag: 'Guarded', stat: '-0.21%', detail: 'Auto-throttled during macro announcement window' },
      ],
      siteMap: [
        { route: '/', title: 'Regime Pulse Stage', role: 'Immediate Thesis & Live Signal Proof', compositionNote: 'Asymmetric focal stage pairing live regime pulse with interactive risk simulator' },
        { route: '/workbench', title: 'Strategy Replay Canvas', role: 'Spatial Analysis & Hypothesis Testing', compositionNote: 'Full-bleed interactive chart stage with collapsible split rail and inline trade x-ray' },
        { route: '/compare', title: 'Hypothesis Matrix', role: 'Side-by-Side Run Comparison', compositionNote: 'Aligned diff matrix highlighting only parameters and drawdown variance across runs' },
        { route: '/journal', title: 'Autonomy Audit Log', role: 'Narrative Decision Provenance', compositionNote: 'Calm manuscript reading spine with expandable evidence snapshots' },
      ],
    };
  }

  if (/home|property|real estate|apartment|villa|listing|rent|arbor/.test(lower)) {
    return {
      domain: 'real_estate',
      brandMark: 'ATELIER // HABITAT',
      headline: cleanBrief,
      subcopy: 'Verified carpet-area truth, daylight orientation, and calm side-by-side home comparison without broker noise.',
      ctaPrimary: 'Explore Verified Homes',
      ctaSecondary: 'Compare True Area',
      simLabel: 'TRUE CARPET-AREA & ALL-IN OWNERSHIP CALCULATOR',
      simUnit: 'sq.ft carpet',
      metrics: [
        { label: 'Verified Carpet Ratio', value: '78.4%', delta: 'Measured' },
        { label: 'All-In Closing Clarity', value: '100%', delta: 'No hidden fees' },
        { label: 'Sun & Acoustic Score', value: '9.2 / 10', delta: 'East-South' },
      ],
      rows: [
        { name: 'Courtyard Residence 4B', tag: '1,640 sq.ft Carpet', stat: '$412k all-in', detail: 'Corner cross-ventilation · 215 sq.ft usable deck · Possession Q4' },
        { name: 'Parkline Loft 12A', tag: '1,490 sq.ft Carpet', stat: '$389k all-in', detail: 'Double-height living · Direct greenway view · Acoustic glazing' },
        { name: ' Terraced Garden 2C', tag: '1,820 sq.ft Carpet', stat: '$455k all-in', detail: 'Private 310 sq.ft terrace · Zero shared walls · EV bay included' },
      ],
      siteMap: [
        { route: '/', title: 'Architectural Entry', role: 'Sensory Orientation & Trust Proof', compositionNote: 'Editorial 5/7 stage leading with true-area transparency and tactile photography space' },
        { route: '/discover', title: 'Spatial Map & Light Canvas', role: 'Interactive Neighbourhood Exploration', compositionNote: '75% live map canvas with floating dock filters and non-intrusive preview cards' },
        { route: '/homes/:slug', title: 'Residence Monograph', role: 'Deep Floorplan & Cost Honesty', compositionNote: 'Chaptered story scroll with carpet-vs-super-area toggle and sticky visit drawer' },
        { route: '/compare', title: 'Two-Home Decision Spine', role: 'Side-by-Side Tradeoff Clarity', compositionNote: 'Pinned difference-only comparison matrix with live EMI calculator' },
      ],
    };
  }

  return {
    domain: projectType || 'creative_web',
    brandMark: twoWordMark || 'STUDIO // EDITION',
    headline: cleanBrief,
    subcopy: 'Crafted around one unforgettable interactive moment, purposeful negative space, and effortless narrative flow.',
    ctaPrimary: 'Experience It Live',
    ctaSecondary: 'Explore the Craft',
    simLabel: 'INTERACTIVE EXPERIENCE & OUTCOME SANDBOX',
    simUnit: 'scale',
    metrics: [
      { label: 'First-Impression Clarity', value: '< 3 sec', delta: 'Focal lock' },
      { label: 'Open Breathing Room', value: '44%', delta: 'Calm floor' },
      { label: 'Interactive Response', value: '16ms', delta: '60fps' },
    ],
    rows: [
      { name: 'Signature Edition 01', tag: 'Featured', stat: '98.4 score', detail: 'Hand-tuned proportions · Tactile progressive reveal · Zero filler' },
      { name: 'Atelier Collection 02', tag: 'Seasonal', stat: '94.1 score', detail: 'Asymmetric visual pacing · Direct sensory comparison' },
      { name: 'Bespoke Archive 03', tag: 'Limited', stat: '96.8 score', detail: 'Story-first provenance drawer · Instant customization' },
    ],
    siteMap: [
      { route: '/', title: 'Sensory Story Stage', role: 'Emotional Hook & Signature Artifact', compositionNote: 'Poster-scale asymmetric stage with expressive navigation and tactile interactive proof' },
      { route: '/explore', title: 'Curated Discovery Field', role: 'Visual Browsing Without Grid Fatigue', compositionNote: 'Asymmetric mosaic canvas with live sensory filters and slide-over preview sheet' },
      { route: '/story/:slug', title: 'Deep Craft Monograph', role: 'Immersive Narrative & Specification', compositionNote: 'Editorial spine navigation with full-bleed visual chapters and calm 62ch prose' },
      { route: '/configure', title: 'Guided Bespoke Flow', role: 'Zero-Friction Personalization', compositionNote: 'Two-column guided input paired with live visual outcome receipt' },
    ],
  };
}

export function createSectionInstance(kind, ctx, variantOverride, idx = 0) {
  const spec = SECTION_CATALOG.find((s) => s.kind === kind) || SECTION_CATALOG[1];
  const variant = variantOverride || spec.variants[idx % spec.variants.length];
  const id = `sec-${kind}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    kind: spec.kind,
    label: spec.label,
    variant,
    colSpan: 12,
    props: {
      brandMark: ctx.brandMark,
      headline: ctx.headline,
      subcopy: ctx.subcopy,
      ctaPrimary: ctx.ctaPrimary,
      ctaSecondary: ctx.ctaSecondary,
      simLabel: ctx.simLabel,
      metrics: ctx.metrics,
      rows: ctx.rows,
      navItems: ctx.siteMap.map((p) => p.title),
    },
    customHtml: null,
  };
}

export function synthesizeThreeOptionsFromBrief({
  brief = 'Modern interactive product experience',
  projectType = 'general',
  pageRoute = '/',
  pageTitle,
  lockedSystem = null,
} = {}) {
  const ctx = inferDomainContext(brief, projectType);

  const recipes = [
    {
      id: 'opt-1',
      label: 'Asymmetric Editorial + Curtain',
      navPreset: 'curtain-monogram',
      gridPreset: 'asymmetric-editorial',
      typoPreset: 'editorial-contrast',
      colorPreset: 'split-terracotta-slate',
      brandPreset: 'avant-garde-stage',
      sections: ['navigation', 'hero-stage', 'interactive-simulator', 'feature-atelier', 'story-proof-band', 'editorial-footer'],
      whyItWorks: [
        'Replaces generic top-tab chrome with a quiet corner monogram + full-stage curtain menu so the 5/7 asymmetric story owns the screen.',
        'Pairs expressive serif display sculpture with warm split-complementary stone and terracotta on a 60-30-10 budget.'
      ],
    },
    {
      id: 'opt-2',
      label: 'Spatial Canvas + Floating Dock',
      navPreset: 'floating-dock',
      gridPreset: 'spatial-canvas',
      typoPreset: 'kinetic-condensed',
      colorPreset: 'analogous-forest-stone',
      brandPreset: 'tactile-human-craft',
      sections: ['navigation', 'hero-stage', 'filter-command-bar', 'data-workbench', 'comparison-matrix', 'editorial-footer'],
      whyItWorks: [
        'Anchors navigation in a bottom magnetic floating dock, freeing the upper canvas for hands-on filtering, x-ray inspection, and comparison.',
        'Uses calm analogous botanical-stone harmony and tactile tonal elevation instead of noisy box borders.'
      ],
    },
    {
      id: 'opt-3',
      label: 'Architectural Spine + Workbench',
      navPreset: 'editorial-spine',
      gridPreset: 'swiss-12-col',
      typoPreset: 'architectural-grotesque',
      colorPreset: 'achromatic-obsidian-signal',
      brandPreset: 'precision-instrument',
      sections: ['navigation', 'signal-ribbon', 'hero-stage', 'data-workbench', 'guided-form', 'editorial-footer'],
      whyItWorks: [
        'Runs a vertical numbered chapter spine along the left margin paired with crisp 1px architectural drafting cells and zero drop shadows.',
        'Keeps 92% of the dark obsidian surface monochrome so live tabular metrics and one electric signal guide the eye immediately.'
      ],
    },
  ];

  return recipes.map((r, idx) => {
    const navSpec = NAVIGATION_PRESETS.find((n) => n.id === r.navPreset) || NAVIGATION_PRESETS[0];
    const gridSpec = GRID_PRESETS.find((g) => g.id === r.gridPreset) || GRID_PRESETS[0];
    const typoSpec = TYPOGRAPHY_PRESETS.find((t) => t.id === r.typoPreset) || TYPOGRAPHY_PRESETS[0];
    const colorSpec = COLOR_PRESETS.find((c) => c.id === r.colorPreset) || COLOR_PRESETS[0];
    const brandSpec = BRAND_STORY_PRESETS.find((b) => b.id === r.brandPreset) || BRAND_STORY_PRESETS[0];

    const system = lockedSystem
      ? JSON.parse(JSON.stringify(lockedSystem))
      : {
          navigation: { ...navSpec, presetId: navSpec.id },
          typography: { ...typoSpec, presetId: typoSpec.id },
          color: { ...colorSpec, presetId: colorSpec.id },
          brandStory: { ...brandSpec, presetId: brandSpec.id },
        };

    const navStyleForSection = system.navigation.style;
    const sections = r.sections.map((kind, sIdx) =>
      createSectionInstance(
        kind,
        ctx,
        kind === 'navigation' ? navStyleForSection : undefined,
        idx + sIdx
      )
    );

    const opt = {
      id: r.id,
      label: r.label,
      brief,
      projectType: ctx.domain,
      topology: gridSpec.pattern,
      signatureHook: `${ctx.simLabel.toLowerCase()} + live interactive section selection`,
      whyItWorks: r.whyItWorks,
      system,
      page: {
        pageId: pageRoute === '/' ? 'home' : pageRoute.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, ''),
        route: pageRoute,
        title: pageTitle || ctx.siteMap[0].title,
        grid: {
          presetId: gridSpec.id,
          pattern: gridSpec.pattern,
          columns: gridSpec.columns,
          gutterPx: gridSpec.gutterPx,
          spacingRhythm: gridSpec.spacingRhythm,
          bleed: gridSpec.bleed,
          showWireframeOverlay: false,
        },
        sections,
      },
      pages: [],
      inferredSiteMap: ctx.siteMap,
      html: '',
    };
    opt.pages = [JSON.parse(JSON.stringify(opt.page))];
    opt.html = renderBlueprintHtml(opt);
    return opt;
  });
}

export function composeCompanionPage(option, { route = '/explore', title = 'Discovery Canvas' } = {}) {
  const ctx = inferDomainContext(option.brief, option.projectType);
  const roleTemplates = [
    { gridId: 'spatial-canvas', sections: ['navigation', 'filter-command-bar', 'data-workbench', 'comparison-matrix', 'editorial-footer'] },
    { gridId: 'manuscript-spine', sections: ['navigation', 'hero-stage', 'story-proof-band', 'interactive-simulator', 'guided-form', 'editorial-footer'] },
    { gridId: 'modular-bento', sections: ['navigation', 'signal-ribbon', 'feature-atelier', 'comparison-matrix', 'editorial-footer'] },
  ];
  const existingCount = (option.pages || [option.page]).length;
  const pick = roleTemplates[(existingCount - 1) % roleTemplates.length];
  const gridSpec = GRID_PRESETS.find((g) => g.id === pick.gridId) || GRID_PRESETS[0];

  const pageId = route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || `page-${existingCount + 1}`;
  const newPage = {
    pageId,
    route,
    title,
    grid: {
      presetId: gridSpec.id,
      pattern: gridSpec.pattern,
      columns: gridSpec.columns,
      gutterPx: gridSpec.gutterPx,
      spacingRhythm: gridSpec.spacingRhythm,
      bleed: gridSpec.bleed,
      showWireframeOverlay: false,
    },
    sections: pick.sections.map((kind, i) =>
      createSectionInstance(
        kind,
        { ...ctx, headline: `${title}: ${ctx.headline}` },
        kind === 'navigation' ? option.system.navigation.style : undefined,
        i + 1
      )
    ),
  };

  const next = JSON.parse(JSON.stringify(option));
  next.pages = [...(next.pages || [next.page]), newPage];
  next.page = newPage;
  next.topology = newPage.grid.pattern;
  next.html = renderBlueprintHtml(next);
  return next;
}

export function computeOptionCssVars(option) {
  const colorSys = computeColorSystem(option.system.color);
  const typoSys = computeTypographySystem(option.system.typography);
  const brand = option.system.brandStory || {};
  const grid = option.page.grid || {};

  const rad = Number(brand.cornerRadiusPx ?? 6);
  const rhythmMult =
    grid.spacingRhythm === 'compact'
      ? 0.82
      : grid.spacingRhythm === 'airy'
        ? 1.22
        : grid.spacingRhythm === 'gallery'
          ? 1.4
          : 1.0;

  const isDark = colorSys.palette.polarity === 'dark';
  const shadowMd =
    brand.surfaceMaterial === 'ambient-depth'
      ? isDark
        ? '0 14px 36px rgba(0,0,0,0.48)'
        : '0 12px 32px rgba(15,23,42,0.08)'
      : 'none';
  const borderWidth = brand.surfaceMaterial === 'tonal-ground' ? '0px' : '1px';

  const sp = (n) => `${Math.round(8 * n * rhythmMult)}px`;

  return {
    cssVars: {
      ...colorSys.cssVars,
      ...typoSys.cssVars,
      '--dc-radius-sm': `${Math.max(0, Math.round(rad * 0.65))}px`,
      '--dc-radius-md': `${rad}px`,
      '--dc-radius-lg': `${Math.round(rad * 1.5)}px`,
      '--dc-border-width': borderWidth,
      '--dc-shadow-md': shadowMd,
      '--dc-gutter': `${grid.gutterPx ?? 20}px`,
      '--dc-space-2': sp(1),
      '--dc-space-3': sp(1.5),
      '--dc-space-4': sp(2),
      '--dc-space-6': sp(3.2),
      '--dc-space-8': sp(4.5),
    },
    colorSys,
    typoSys,
  };
}

export function mutateOptionBlueprint(option, action, payload = {}) {
  const next = JSON.parse(JSON.stringify(option));
  const ctx = inferDomainContext(next.brief, next.projectType);
  const syncCurrentPageToPages = () => {
    const idx = (next.pages || []).findIndex((p) => p.pageId === next.page.pageId);
    if (idx >= 0) next.pages[idx] = JSON.parse(JSON.stringify(next.page));
    else next.pages = [JSON.parse(JSON.stringify(next.page))];
  };

  if (action === 'set-navigation') {
    const preset = NAVIGATION_PRESETS.find((n) => n.id === payload.presetId || n.style === payload.style);
    if (preset) {
      next.system.navigation = { ...preset, presetId: preset.id, ...payload };
      next.page.sections.forEach((s) => {
        if (s.kind === 'navigation') s.variant = next.system.navigation.style;
      });
    }
  } else if (action === 'set-grid') {
    const preset = payload.presetId ? GRID_PRESETS.find((g) => g.id === payload.presetId) : null;
    next.page.grid = {
      ...next.page.grid,
      ...(preset ? { ...preset, presetId: preset.id } : {}),
      ...payload,
    };
    next.topology = next.page.grid.pattern;
  } else if (action === 'set-typography') {
    const preset = payload.presetId ? TYPOGRAPHY_PRESETS.find((t) => t.id === payload.presetId) : null;
    next.system.typography = {
      ...next.system.typography,
      ...(preset ? { ...preset, presetId: preset.id } : {}),
      ...payload,
    };
  } else if (action === 'set-color') {
    const preset = payload.presetId ? COLOR_PRESETS.find((c) => c.id === payload.presetId) : null;
    next.system.color = {
      ...next.system.color,
      ...(preset ? { ...preset, presetId: preset.id } : {}),
      ...payload,
    };
  } else if (action === 'set-brand') {
    const preset = payload.presetId ? BRAND_STORY_PRESETS.find((b) => b.id === payload.presetId) : null;
    next.system.brandStory = {
      ...next.system.brandStory,
      ...(preset ? { ...preset, presetId: preset.id } : {}),
      ...payload,
    };
  } else if (action === 'add-section') {
    const newSec = createSectionInstance(payload.kind || 'feature-atelier', ctx, payload.variant);
    const afterIdx = next.page.sections.findIndex((s) => s.id === payload.afterSectionId);
    if (afterIdx >= 0) {
      next.page.sections.splice(afterIdx + 1, 0, newSec);
    } else {
      next.page.sections.push(newSec);
    }
  } else if (action === 'delete-section') {
    if (next.page.sections.length > 1) {
      next.page.sections = next.page.sections.filter((s) => s.id !== payload.sectionId);
    }
  } else if (action === 'move-section') {
    const idx = next.page.sections.findIndex((s) => s.id === payload.sectionId);
    const dir = payload.direction === 'up' ? -1 : 1;
    const swapIdx = idx + dir;
    if (idx >= 0 && swapIdx >= 0 && swapIdx < next.page.sections.length) {
      const tmp = next.page.sections[idx];
      next.page.sections[idx] = next.page.sections[swapIdx];
      next.page.sections[swapIdx] = tmp;
    }
  } else if (action === 'cycle-section-variant') {
    const sec = next.page.sections.find((s) => s.id === payload.sectionId);
    if (sec) {
      const spec = SECTION_CATALOG.find((c) => c.kind === sec.kind);
      const variants = spec ? spec.variants : ['default'];
      const nextVar = payload.variant || variants[(variants.indexOf(sec.variant) + 1) % variants.length];
      sec.variant = nextVar;
      sec.customHtml = null;
      if (sec.kind === 'navigation') {
        const navSpec = NAVIGATION_PRESETS.find((n) => n.style === nextVar);
        if (navSpec) next.system.navigation = { ...navSpec, presetId: navSpec.id };
      }
    }
  } else if (action === 'update-section-content') {
    const sec = next.page.sections.find((s) => s.id === payload.sectionId);
    if (sec) {
      if (payload.customHtml !== undefined) sec.customHtml = payload.customHtml;
      if (payload.label) sec.label = payload.label;
      if (payload.props) sec.props = { ...sec.props, ...payload.props };
    }
  } else if (action === 'add-page') {
    return composeCompanionPage(next, payload);
  } else if (action === 'switch-page') {
    const target = (next.pages || []).find((p) => p.pageId === payload.pageId);
    if (target) {
      next.page = JSON.parse(JSON.stringify(target));
      next.topology = next.page.grid.pattern;
    }
  }

  syncCurrentPageToPages();
  next.html = renderBlueprintHtml(next);
  return next;
}

export function applyOfflinePromptIntent({ option, sectionId, prompt = '' }) {
  const p = String(prompt || '').toLowerCase();
  let next = JSON.parse(JSON.stringify(option));

  if (/floating dock|bottom dock|magnetic dock/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'floating-dock' });
  } else if (/curtain|monogram|full-screen menu/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'curtain-monogram' });
  } else if (/editorial spine|vertical chapter|margin nav/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'editorial-spine' });
  } else if (/command|ctrl\+k|search lens/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'command-portal' });
  }

  if (/dark mode|obsidian|midnight/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-color', { polarity: 'dark' });
  } else if (/light mode|paper|ivory|warm/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-color', { polarity: 'light', neutralTint: 'warm-stone' });
  }

  if (/serif|editorial font|literary/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-typography', { presetId: 'editorial-contrast' });
  } else if (/poster|avant-garde|huge type|artistic/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-typography', { presetId: 'poster-expressive' });
    next = mutateOptionBlueprint(next, 'set-brand', { presetId: 'avant-garde-stage' });
  }

  if (/add.*comparison|compare matrix/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'comparison-matrix', afterSectionId: sectionId });
  } else if (/add.*filter|search bar/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'filter-command-bar', afterSectionId: sectionId });
  } else if (/add.*table|workbench|ledger/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'data-workbench', afterSectionId: sectionId });
  } else if (/add.*simulator|slider|calculator/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'interactive-simulator', afterSectionId: sectionId });
  } else if (/add.*form|input|booking/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'guided-form', afterSectionId: sectionId });
  } else if (sectionId && prompt.trim()) {
    const sec = next.page.sections.find((s) => s.id === sectionId);
    if (sec) {
      sec.props = {
        ...sec.props,
        promptNote: prompt.trim(),
        headline: sec.kind === 'hero-stage' ? prompt.trim() : sec.props.headline,
      };
      next.html = renderBlueprintHtml(next);
    }
  }

  return next;
}

function renderSectionInner(sec, option) {
  if (sec.customHtml) return sec.customHtml;
  const p = sec.props || {};
  const artistic = option.system.brandStory?.artisticLatitude === 'avant-garde-artistic';

  switch (sec.kind) {
    case 'navigation': {
      const items = (p.navItems || ['Story', 'Canvas', 'Compare', 'Journal']).slice(0, 4);
      if (sec.variant === 'floating-dock') {
        return `<div class="dc-floating-dock" role="navigation" aria-label="Floating Dock">
          <span class="dc-dock-brand">${esc(p.brandMark)}</span>
          ${items.map((it, i) => `<button class="dc-dock-pill" data-active="${i === 0}">${esc(it)}</button>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:var(--dc-space-2);">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);letter-spacing:0.08em;">${esc(p.brandMark)} // OPEN HORIZON</span>
          <span class="dc-tag">Floating Magnetic Dock Active (Bottom)</span>
        </div>`;
      }
      if (sec.variant === 'curtain-monogram') {
        return `<div style="display:flex;justify-content:space-between;align-items:center;">
          <strong class="dc-display" style="font-size:var(--dc-text-lg);letter-spacing:0.04em;">${esc(p.brandMark)}</strong>
          <button class="dc-btn-ghost dc-mono" onclick="const c=this.parentElement.nextElementSibling;c.hidden=!c.hidden;">INDEX [ + ]</button>
        </div>
        <div hidden class="dc-surface" style="margin-top:var(--dc-space-3);padding:var(--dc-space-6);">
          <div class="dc-muted dc-mono" style="margin-bottom:var(--dc-space-3);">FULL-STAGE CURTAIN CHAPTERS</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:var(--dc-space-3);">
            ${items.map((it, i) => `<div class="dc-display" style="font-size:var(--dc-text-2xl);cursor:pointer;">0${i + 1} / ${esc(it)}</div>`).join('')}
          </div>
        </div>`;
      }
      if (sec.variant === 'editorial-spine') {
        return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border-left:3px solid var(--dc-accent);padding-left:var(--dc-space-3);">
          <span class="dc-mono" style="font-size:var(--dc-text-xs);letter-spacing:0.08em;">${esc(p.brandMark)}</span>
          <div style="display:flex;gap:16px;" class="dc-mono dc-muted">
            ${items.map((it, i) => `<span>0${i + 1}.${esc(it)}</span>`).join('')}
          </div>
        </div>`;
      }
      if (sec.variant === 'command-portal') {
        return `<div class="dc-surface" style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;">
          <span class="dc-muted">Jump to chapter, filter, or run action in <strong>${esc(p.brandMark)}</strong>...</span>
          <span class="dc-tag dc-mono">Ctrl + K</span>
        </div>`;
      }
      return `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--dc-hairline);padding-bottom:var(--dc-space-3);">
        <strong>${esc(p.brandMark)}</strong>
        <div style="display:flex;gap:14px;align-items:center;">
          ${items.map((it) => `<span class="dc-muted" style="cursor:pointer;">${esc(it)}</span>`).join('')}
          <button class="dc-btn-primary">${esc(p.ctaPrimary)}</button>
        </div>
      </div>`;
    }

    case 'hero-stage': {
      if (sec.variant === 'poster-manifesto' || artistic) {
        return `<div style="padding:var(--dc-space-6) 0;position:relative;">
          <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);letter-spacing:0.12em;text-transform:uppercase;margin-bottom:var(--dc-space-3);">01 // EDITION THESIS</div>
          <h1 class="dc-display" style="font-size:var(--dc-text-4xl);max-width:16ch;">${esc(p.headline)}</h1>
          <div style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-space-6);margin-top:var(--dc-space-6);align-items:end;">
            <p class="dc-prose">${esc(p.subcopy)}</p>
            <div class="dc-surface" style="border-left:3px solid var(--dc-accent);transform:translateY(-6px);">
              <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">LIVE FOCAL PROOF</div>
              <div class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);margin:6px 0;">${esc(p.metrics?.[0]?.value || '99.4%')}</div>
              <div style="display:flex;gap:8px;margin-top:var(--dc-space-3);">
                <button class="dc-btn-primary">${esc(p.ctaPrimary)}</button>
              </div>
            </div>
          </div>
        </div>`;
      }
      if (sec.variant === 'compact-operational') {
        return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:16px;padding:var(--dc-space-2) 0;">
          <div>
            <span class="dc-tag dc-mono">LIVE WORKSPACE</span>
            <h1 class="dc-display" style="font-size:var(--dc-text-2xl);margin-top:8px;">${esc(p.headline)}</h1>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="dc-btn-ghost">${esc(p.ctaSecondary)}</button>
            <button class="dc-btn-primary">${esc(p.ctaPrimary)}</button>
          </div>
        </div>`;
      }
      return `<div class="dc-grid-5-7" style="align-items:center;padding:var(--dc-space-4) 0;">
        <div>
          <span class="dc-tag">${esc(p.brandMark)}</span>
          <h1 class="dc-display" style="font-size:var(--dc-text-3xl);margin-top:var(--dc-space-3);">${esc(p.headline)}</h1>
          <p class="dc-prose" style="margin-top:var(--dc-space-3);">${esc(p.subcopy)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:var(--dc-space-4);">
            <button class="dc-btn-primary">${esc(p.ctaPrimary)}</button>
            <button class="dc-btn-ghost">${esc(p.ctaSecondary)}</button>
          </div>
        </div>
        <div class="dc-surface-elev" style="padding:var(--dc-space-6);">
          <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-3);">SIGNATURE SNAPSHOT</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);">
            ${(p.metrics || []).map((m) => `<div><div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</div><div class="dc-display dc-mono" style="font-size:var(--dc-text-xl);margin-top:4px;">${esc(m.value)}</div><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent);">${esc(m.delta)}</span></div>`).join('')}
          </div>
        </div>
      </div>`;
    }

    case 'interactive-simulator': {
      return `<div class="dc-surface">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:var(--dc-space-3);">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.simLabel)}</span>
          <strong class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);" data-sim-out>$18,400</strong>
        </div>
        <input type="range" min="20" max="300" value="115" style="width:100%;accent-color:var(--dc-accent);cursor:pointer;"
          oninput="const v=Number(this.value);const box=this.closest('.dc-surface');box.querySelector('[data-sim-out]').textContent='$'+(v*160).toLocaleString();box.querySelector('[data-sim-sub]').textContent=v+' units active';" />
        <div style="display:flex;justify-content:space-between;margin-top:8px;" class="dc-mono dc-muted">
          <span>Floor: 20</span><span data-sim-sub>115 units active</span><span>Peak: 300</span>
        </div>
      </div>`;
    }

    case 'signal-ribbon': {
      return `<div style="display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--dc-hairline);border-bottom:1px solid var(--dc-hairline);">
        ${(p.metrics || []).map((m, i) => `<div style="padding:var(--dc-space-3);${i > 0 ? 'border-left:1px solid var(--dc-hairline);' : ''}"><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</span><div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;"><strong class="dc-mono" style="font-size:var(--dc-text-xl);">${esc(m.value)}</strong><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent-2);">${esc(m.delta)}</span></div></div>`).join('')}
      </div>`;
    }

    case 'filter-command-bar': {
      return `<div class="dc-surface" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:var(--dc-space-3);">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);margin-right:4px;">ACTIVE LENS:</span>
          <button class="dc-tag" onclick="this.remove()">Verified Truth ×</button>
          <button class="dc-tag" onclick="this.remove()">High Signal ×</button>
        </div>
        <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">3 curated matches</span>
      </div>`;
    }

    case 'data-workbench': {
      const rows = p.rows || [];
      return `<div class="dc-grid-5-7">
        <div class="dc-surface" style="display:flex;flex-direction:column;gap:6px;">
          <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">SELECT ITEM TO X-RAY</div>
          ${rows.map((r, i) => `<div class="dc-row-item" data-active="${i === 0}" onclick="const root=this.closest('.dc-grid-5-7');root.querySelector('[data-xray-title]').textContent='${esc(r.name)}';root.querySelector('[data-xray-stat]').textContent='${esc(r.stat)}';root.querySelector('[data-xray-detail]').textContent='${esc(r.detail)}';">
            <div><strong>${esc(r.name)}</strong><div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.tag)}</div></div>
            <span class="dc-mono" style="color:var(--dc-accent);font-weight:600;">${esc(r.stat)}</span>
          </div>`).join('')}
        </div>
        <div class="dc-surface-elev" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <span class="dc-tag dc-mono">INLINE X-RAY STAGE</span>
            <h3 class="dc-display" data-xray-title style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">${esc(rows[0]?.name || 'Primary Item')}</h3>
            <div class="dc-mono" data-xray-stat style="font-size:var(--dc-text-xl);color:var(--dc-accent);margin-top:4px;">${esc(rows[0]?.stat || '')}</div>
            <p class="dc-prose" data-xray-detail style="margin-top:var(--dc-space-3);">${esc(rows[0]?.detail || '')}</p>
          </div>
          <div style="margin-top:var(--dc-space-4);padding-top:var(--dc-space-3);border-top:1px solid var(--dc-hairline);display:flex;justify-content:space-between;align-items:center;">
            <span class="dc-muted" style="font-size:var(--dc-text-xs);">Provenance verified</span>
            <button class="dc-btn-ghost">Open Detail Sheet</button>
          </div>
        </div>
      </div>`;
    }

    case 'feature-atelier': {
      const rows = p.rows || [];
      return `<div style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-gutter);">
        <div class="dc-surface" style="padding:var(--dc-space-6);">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">01 // SIGNATURE ARCHITECTURE</span>
          <h2 class="dc-display" style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">${esc(rows[0]?.name || 'Primary Pillar')}</h2>
          <p class="dc-prose" style="margin-top:var(--dc-space-2);">${esc(rows[0]?.detail || '')}</p>
        </div>
        <div class="dc-surface-alt" style="padding:var(--dc-space-6);border-top:3px solid var(--dc-accent-2);">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">02 // COUNTERPOINT</span>
          <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-top:var(--dc-space-2);">${esc(rows[1]?.name || 'Secondary Craft')}</h3>
          <p class="dc-prose" style="margin-top:var(--dc-space-2);">${esc(rows[1]?.detail || '')}</p>
        </div>
      </div>`;
    }

    case 'comparison-matrix': {
      const rows = (p.rows || []).slice(0, 2);
      return `<div class="dc-surface">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--dc-space-3);">
          <strong class="dc-display" style="font-size:var(--dc-text-lg);">Side-by-Side Decision Spine</strong>
          <span class="dc-tag dc-mono">Differences Highlighted</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);">
          ${rows.map((r) => `<div class="dc-surface-alt"><strong>${esc(r.name)}</strong><div class="dc-mono" style="font-size:var(--dc-text-lg);margin:6px 0;color:var(--dc-accent);">${esc(r.stat)}</div><p class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.detail)}</p></div>`).join('')}
        </div>
      </div>`;
    }

    case 'story-proof-band': {
      return `<div style="padding:var(--dc-space-6);border-top:1px solid var(--dc-hairline);border-bottom:1px solid var(--dc-hairline);display:grid;grid-template-columns:4fr 8fr;gap:var(--dc-space-6);align-items:start;">
        <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);letter-spacing:0.08em;">STORY &amp; PROVENANCE</div>
        <div>
          <blockquote class="dc-display" style="font-size:var(--dc-text-2xl);">"Every element on the screen earns its space by clarifying a real truth rather than decorating an empty box."</blockquote>
          <p class="dc-muted" style="margin-top:var(--dc-space-3);">${esc(p.promptNote || 'Progressive disclosure keeps secondary specifications tucked away until requested.')}</p>
        </div>
      </div>`;
    }

    case 'guided-form': {
      return `<div class="dc-grid-5-7">
        <div class="dc-surface">
          <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-bottom:var(--dc-space-3);">Configure Parameters</h3>
          <label style="display:block;margin-bottom:var(--dc-space-3);">
            <span class="dc-muted" style="font-size:var(--dc-text-xs);display:block;margin-bottom:4px;">Target Scope</span>
            <input type="text" value="${esc(p.rows?.[0]?.name || 'Primary Edition')}" style="width:100%;padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font-size:16px;" />
          </label>
          <button class="dc-btn-primary" style="width:100%;">${esc(p.ctaPrimary)}</button>
        </div>
        <div class="dc-surface-alt" style="display:flex;flex-direction:column;justify-content:center;">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">LIVE OUTCOME RECEIPT</span>
          <div class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);margin-top:6px;">Ready in 1 step</div>
          <p class="dc-muted" style="margin-top:6px;">Inline validation and clear focus states keep form completion effortless.</p>
        </div>
      </div>`;
    }

    case 'editorial-footer': {
      const nextRoute = option.inferredSiteMap?.[1];
      return `<footer style="padding-top:var(--dc-space-6);border-top:1px solid var(--dc-hairline);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:16px;">
        <div>
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">NEXT COMPANION PAGE IN SITE ARCHITECTURE</span>
          <div class="dc-display" style="font-size:var(--dc-text-xl);margin-top:4px;">${esc(nextRoute ? `${nextRoute.title} (${nextRoute.route})` : '/explore')} →</div>
        </div>
        <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.brandMark)} · Multi-Page Methodology</span>
      </footer>`;
    }

    default:
      return `<div class="dc-surface"><strong>${esc(sec.label)}</strong></div>`;
  }
}

export function renderBlueprintHtml(option) {
  const { cssVars } = computeOptionCssVars(option);
  const varsDecl = Object.entries(cssVars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ');
  const wf = Boolean(option.page?.grid?.showWireframeOverlay);
  const hasSpine = option.system?.navigation?.style === 'editorial-spine';
  const hasRail = option.system?.navigation?.style === 'split-rail';
  const hasFloatingDock = option.system?.navigation?.style === 'floating-dock';

  const sectionsHtml = (option.page?.sections || [])
    .map(
      (sec) => `
      <section class="dc-sec" data-dc-section-id="${esc(sec.id)}" data-dc-section-kind="${esc(sec.kind)}" data-dc-section-label="${esc(sec.label)}">
        <div class="dc-sec-badge">${esc(sec.label)} · ${esc(sec.variant)}</div>
        ${renderSectionInner(sec, option)}
      </section>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style id="dc-live-vars">:root { ${varsDecl} }</style>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--dc-canvas);
      color: var(--dc-ink);
      font-family: var(--dc-font-body);
      font-size: var(--dc-text-base);
      line-height: var(--dc-leading-body);
      -webkit-font-smoothing: antialiased;
      padding: var(--dc-space-6);
      padding-bottom: ${hasFloatingDock ? '92px' : 'var(--dc-space-6)'};
      transition: background-color 180ms ease-out, color 180ms ease-out;
    }
    .dc-page-frame {
      max-width: ${option.page?.grid?.bleed === 'full-bleed' ? '1280px' : '1080px'};
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: var(--dc-space-6);
      ${hasSpine || hasRail ? 'padding-left: 16px; border-left: 1px solid var(--dc-hairline);' : ''}
    }
    .dc-display {
      font-family: var(--dc-font-display);
      font-weight: var(--dc-weight-display);
      letter-spacing: var(--dc-tracking-display);
      line-height: var(--dc-leading-display);
    }
    .dc-prose {
      color: var(--dc-ink-secondary);
      max-width: var(--typeset-measure);
      line-height: var(--typeset-leading);
    }
    .dc-mono { font-family: var(--dc-font-mono); font-variant-numeric: tabular-nums; }
    .dc-muted { color: var(--dc-ink-muted); }
    .dc-surface {
      background: var(--dc-surface-1);
      border: var(--dc-border-width) solid var(--dc-hairline);
      border-radius: var(--dc-radius-md);
      padding: var(--dc-space-4);
    }
    .dc-surface-elev {
      background: var(--dc-surface-2);
      border: var(--dc-border-width) solid var(--dc-hairline);
      border-radius: var(--dc-radius-lg);
      box-shadow: var(--dc-shadow-md);
      padding: var(--dc-space-4);
    }
    .dc-surface-alt {
      background: var(--dc-accent-soft);
      border: var(--dc-border-width) solid var(--dc-hairline);
      border-radius: var(--dc-radius-md);
      padding: var(--dc-space-4);
    }
    .dc-grid-5-7 {
      display: grid;
      grid-template-columns: 5fr 7fr;
      gap: var(--dc-gutter);
    }
    @media (max-width: 720px) {
      .dc-grid-5-7 { grid-template-columns: 1fr; }
    }
    .dc-btn-primary {
      background: var(--dc-accent);
      color: var(--dc-accent-fg);
      border: 1px solid transparent;
      border-radius: var(--dc-radius-sm);
      padding: 10px 18px;
      min-height: 40px;
      font: inherit;
      font-size: var(--dc-text-sm);
      font-weight: 600;
      cursor: pointer;
      transition: transform 150ms ease-out, opacity 150ms ease-out;
    }
    .dc-btn-primary:hover { opacity: 0.92; }
    .dc-btn-primary:active { transform: scale(0.98); }
    .dc-btn-ghost {
      background: transparent;
      color: var(--dc-ink);
      border: 1px solid var(--dc-hairline);
      border-radius: var(--dc-radius-sm);
      padding: 9px 15px;
      min-height: 40px;
      font: inherit;
      font-size: var(--dc-text-sm);
      cursor: pointer;
    }
    .dc-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: var(--dc-radius-sm);
      border: 1px solid var(--dc-hairline);
      background: var(--dc-surface-2);
      color: var(--dc-ink-secondary);
      font-size: var(--dc-text-xs);
    }
    .dc-row-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-radius: var(--dc-radius-sm);
      border: 1px solid transparent;
      cursor: pointer;
      transition: background-color 140ms ease-out;
    }
    .dc-row-item:hover, .dc-row-item[data-active="true"] {
      background: var(--dc-surface-2);
      border-color: var(--dc-hairline);
    }
    .dc-floating-dock {
      position: fixed;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 60;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      border-radius: 999px;
      background: var(--dc-ink);
      color: var(--dc-canvas);
      box-shadow: 0 10px 28px rgba(0,0,0,0.22);
    }
    .dc-dock-brand {
      font-family: var(--dc-font-mono);
      font-size: 11px;
      padding: 0 8px;
      opacity: 0.75;
    }
    .dc-dock-pill {
      border: 0;
      border-radius: 999px;
      padding: 6px 12px;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
      background: transparent;
      color: inherit;
      opacity: 0.75;
    }
    .dc-dock-pill[data-active="true"] {
      background: var(--dc-accent);
      color: var(--dc-accent-fg);
      opacity: 1;
      font-weight: 600;
    }
    .dc-sec {
      position: relative;
      border-radius: var(--dc-radius-md);
      transition: outline-color 140ms ease-out;
      cursor: pointer;
    }
    .dc-sec:hover {
      outline: 1px dashed var(--dc-accent);
      outline-offset: 6px;
    }
    .dc-sec[data-selected-sec="true"] {
      outline: 2px solid var(--dc-accent);
      outline-offset: 6px;
    }
    .dc-sec-badge {
      display: ${wf ? 'inline-block' : 'none'};
      position: absolute;
      top: -11px;
      right: 8px;
      z-index: 10;
      background: var(--dc-accent);
      color: var(--dc-accent-fg);
      font-family: var(--dc-font-mono);
      font-size: 10px;
      padding: 2px 7px;
      border-radius: 4px;
    }
    .dc-sec[data-selected-sec="true"] .dc-sec-badge {
      display: inline-block;
    }
    body[data-wireframe="true"] .dc-sec {
      outline: 1px dashed var(--dc-ink-muted);
      outline-offset: 4px;
    }
  </style>
</head>
<body data-wireframe="${wf}">
  <div class="dc-page-frame">
    ${sectionsHtml}
  </div>
  <script>
    (function() {
      document.querySelectorAll('[data-dc-section-id]').forEach(function(el) {
        el.addEventListener('click', function(ev) {
          ev.stopPropagation();
          const id = el.getAttribute('data-dc-section-id');
          document.querySelectorAll('[data-dc-section-id]').forEach(function(s) {
            s.setAttribute('data-selected-sec', String(s.getAttribute('data-dc-section-id') === id));
          });
          window.parent.postMessage({
            source: 'dc-preview',
            type: 'select-section',
            sectionId: id,
            label: el.getAttribute('data-dc-section-label')
          }, '*');
        });
      });
      window.addEventListener('message', function(ev) {
        if (!ev.data || ev.data.source !== 'dc-studio') return;
        if (ev.data.cssVars) {
          const st = document.getElementById('dc-live-vars');
          if (st) {
            st.textContent = ':root { ' + Object.entries(ev.data.cssVars).map(function(e){ return e[0] + ': ' + e[1] + ';'; }).join(' ') + ' }';
          }
        }
        if (ev.data.selectedSectionId) {
          document.querySelectorAll('[data-dc-section-id]').forEach(function(s) {
            s.setAttribute('data-selected-sec', String(s.getAttribute('data-dc-section-id') === ev.data.selectedSectionId));
          });
        }
        if (typeof ev.data.wireframe === 'boolean') {
          document.body.setAttribute('data-wireframe', String(ev.data.wireframe));
        }
      });
    })();
  </script>
</body>
</html>`;
}
