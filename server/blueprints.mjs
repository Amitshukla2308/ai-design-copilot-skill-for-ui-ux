import { COLOR_PRESETS, computeColorSystem } from './color-theory.mjs';
import { TYPOGRAPHY_PRESETS, computeTypographySystem } from './typography.mjs';
import { synthesizeDomainCopy, resolveHumanVoice } from './copywriting.mjs';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const NAVIGATION_PRESETS = Object.freeze([
  {
    id: 'floating-dock',
    name: 'Bottom Floating Bar',
    style: 'floating-dock',
    placement: 'Bottom center',
    whyItWorks: 'Keeps the top of the page completely open for your story while placing key links within easy reach at the bottom.',
  },
  {
    id: 'editorial-spine',
    name: 'Left Chapter List',
    style: 'editorial-spine',
    placement: 'Left margin',
    whyItWorks: 'Lists numbered sections down a quiet left margin, great for long reads, guides, and portfolios.',
  },
  {
    id: 'curtain-monogram',
    name: 'Corner Menu Overlay',
    style: 'curtain-monogram',
    placement: 'Top corners',
    whyItWorks: 'Shows only your name and a menu button until clicked, then opens a clean full-width directory.',
  },
  {
    id: 'command-portal',
    name: 'Quick Search Bar (Ctrl+K)',
    style: 'command-portal',
    placement: 'Top center',
    whyItWorks: 'Lets visitors jump straight to any page, item, or action by typing a couple of letters.',
  },
  {
    id: 'contextual-morph',
    name: 'Floating Pill Menu',
    style: 'contextual-morph',
    placement: 'Top right',
    whyItWorks: 'Pairs a clear site title on the left with compact rounded link pills on the right.',
  },
  {
    id: 'split-rail',
    name: 'Left App Sidebar',
    style: 'split-rail',
    placement: 'Left sidebar',
    whyItWorks: 'Pins main destinations in a dedicated left column so tables and tools get the full height of the screen.',
  },
  {
    id: 'minimal-horizon',
    name: 'Simple Top Bar',
    style: 'minimal-horizon',
    placement: 'Top bar',
    whyItWorks: 'A familiar single-line header with a few plain links and one clear action button.',
  },
]);

export const GRID_PRESETS = Object.freeze([
  {
    id: 'asymmetric-editorial',
    name: 'Two-Column Editorial',
    pattern: 'asymmetric-editorial',
    columns: 12,
    gutterPx: 28,
    spacingRhythm: 'airy',
    bleed: 'full-bleed',
    whyItWorks: 'Pairs a focused headline column on one side with roomier proof and visuals on the other.',
  },
  {
    id: 'spatial-canvas',
    name: 'Wide Open Canvas',
    pattern: 'spatial-canvas',
    columns: 12,
    gutterPx: 20,
    spacingRhythm: 'gallery',
    bleed: 'full-bleed',
    whyItWorks: 'Spreads content across a wide dotted workspace so interactive calculators and lists have room to breathe.',
  },
  {
    id: 'modular-bento',
    name: 'Bento Card Grid',
    pattern: 'modular-bento',
    columns: 12,
    gutterPx: 18,
    spacingRhythm: 'balanced',
    bleed: 'framed',
    whyItWorks: 'Arranges sections into uneven side-by-side cards sized by how important each block really is.',
  },
  {
    id: 'split-workbench',
    name: 'Pinned Left & Scrollable Right',
    pattern: 'split-workbench',
    columns: 12,
    gutterPx: 16,
    spacingRhythm: 'compact',
    bleed: 'framed',
    whyItWorks: 'Keeps your main summary pinned on the left while details, filters, and forms scroll beside it.',
  },
  {
    id: 'swiss-12-col',
    name: 'Sharp Bordered Grid',
    pattern: 'swiss-12-col',
    columns: 12,
    gutterPx: 0,
    spacingRhythm: 'balanced',
    bleed: 'framed',
    whyItWorks: 'Divides sections with crisp 1px ruled lines and square corners for a clean print-inspired look.',
  },
  {
    id: 'manuscript-spine',
    name: 'Single Reading Column',
    pattern: 'manuscript-spine',
    columns: 1,
    gutterPx: 24,
    spacingRhythm: 'airy',
    bleed: 'framed',
    whyItWorks: 'Centers everything in one comfortable reading column with wide, quiet margins on both sides.',
  },
]);

export const BRAND_STORY_PRESETS = Object.freeze([
  {
    id: 'avant-garde-stage',
    name: 'Bold Magazine Feature',
    artisticLatitude: 'avant-garde-artistic',
    narrativeArc: 'sensory-hook-immersive-proof',
    voiceTone: 'story-editorial',
    ctaFraming: 'invitation-led',
    cornerRadiusPx: 2,
    surfaceMaterial: 'paper-grain',
    standoutMoment: 'oversized-kinetic-sculpture',
    whyItWorks: 'Large expressive headlines, subtle paper texture, and origin details that read like a printed feature.',
  },
  {
    id: 'editorial-authority',
    name: 'Plain & Trustworthy',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'thesis-evidence-commitment',
    voiceTone: 'plain-direct',
    ctaFraming: 'outcome-led',
    cornerRadiusPx: 6,
    surfaceMaterial: 'hairline-ink',
    standoutMoment: 'interactive-proof-calculator',
    whyItWorks: 'Leads with clear facts, upfront prices, and honest proof without a word of sales fluff.',
  },
  {
    id: 'tactile-human-craft',
    name: 'Warm & Welcoming',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'warm-orientation-guided-choice',
    voiceTone: 'warm-human',
    ctaFraming: 'reassuring-action',
    cornerRadiusPx: 16,
    surfaceMaterial: 'tonal-ground',
    standoutMoment: 'tactile-comparison-tray',
    whyItWorks: 'Soft rounded cards, gentle background shading, and friendly first-person guidance.',
  },
  {
    id: 'precision-instrument',
    name: 'Crisp & Utilitarian',
    artisticLatitude: 'structured-craft',
    narrativeArc: 'instant-signal-deep-xray',
    voiceTone: 'technical-crisp',
    ctaFraming: 'verb-first',
    cornerRadiusPx: 4,
    surfaceMaterial: 'hairline-ink',
    standoutMoment: 'inline-row-xray',
    whyItWorks: 'Tight alignment, exact numbers, and zero decoration for tools people rely on every day.',
  },
  {
    id: 'guided-story-flow',
    name: 'Step-by-Step Guide',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'curiosity-sandbox-decision',
    voiceTone: 'warm-human',
    ctaFraming: 'step-by-step',
    cornerRadiusPx: 10,
    surfaceMaterial: 'ambient-depth',
    standoutMoment: 'live-receipt-preview',
    whyItWorks: 'Walks newcomers through one simple decision at a time so complex choices never feel heavy.',
  },
]);

export const SECTION_CATALOG = Object.freeze([
  { kind: 'navigation', label: 'Site Menu', variants: ['floating-dock', 'editorial-spine', 'curtain-monogram', 'command-portal', 'contextual-morph', 'split-rail', 'minimal-horizon'] },
  { kind: 'hero-stage', label: 'Opening Headline', variants: ['asymmetric-sculpture', 'poster-manifesto', 'compact-operational'] },
  { kind: 'interactive-simulator', label: 'Price & Usage Calculator', variants: ['slider-xray', 'dual-dial-sandbox', 'regime-scrubber'] },
  { kind: 'signal-ribbon', label: 'Key Facts Strip', variants: ['hairline-strip', 'asymmetric-callouts', 'ticker-capsule'] },
  { kind: 'filter-command-bar', label: 'Search & Filter Bar', variants: ['segmented-chips', 'command-filter', 'facet-strip'] },
  { kind: 'data-workbench', label: 'Featured Items & Details', variants: ['split-xray-table', 'dense-ledger', 'card-mosaic'] },
  { kind: 'feature-atelier', label: 'How It Works', variants: ['offset-7-5', 'numbered-monograph', 'interactive-tabs'] },
  { kind: 'comparison-matrix', label: 'Side-by-Side Comparison', variants: ['diff-highlight', 'basis-toggle', 'compact-spec'] },
  { kind: 'story-proof-band', label: 'Customer Quote & Story', variants: ['editorial-pullquote', 'provenance-timeline', 'before-after-stage'] },
  { kind: 'guided-form', label: 'Quick Order or Booking', variants: ['split-receipt', 'progressive-fieldgroup', 'inline-configurator'] },
  { kind: 'empty-onboarding', label: 'First-Time Starter', variants: ['guided-starter', 'sample-data-loader'] },
  { kind: 'editorial-footer', label: 'Page Footer', variants: ['next-chapter-portal', 'minimal-colophon'] },
]);

export function inferDomainContext(brief = '', projectType = 'general') {
  return synthesizeDomainCopy(brief, projectType);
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
      headerNote: ctx.headerNote,
      statColumnLabel: ctx.statColumnLabel,
      kicker: ctx.kicker,
      headline: ctx.headline,
      subcopy: ctx.subcopy,
      warmSubcopy: ctx.warmSubcopy,
      editorialSubcopy: ctx.editorialSubcopy,
      ctaPrimary: ctx.ctaPrimary,
      ctaSecondary: ctx.ctaSecondary,
      simLabel: ctx.simLabel,
      simUnitLabel: ctx.simUnitLabel,
      simPricePerUnit: ctx.simPricePerUnit,
      filterChips: ctx.filterChips,
      listHeading: ctx.listHeading,
      detailHeading: ctx.detailHeading,
      metrics: ctx.metrics,
      rows: ctx.rows,
      quote: ctx.quote,
      quoteAuthor: ctx.quoteAuthor,
      formHeading: ctx.formHeading,
      formFieldLabel: ctx.formFieldLabel,
      formReceiptNote: ctx.formReceiptNote,
      navItems: ctx.navItems || ctx.siteMap.map((p) => p.title),
    },
    customHtml: null,
  };
}

function enforceHardVetoesOnOption(system, grid, hardVetoes = []) {
  const vetoIds = new Set(
    (hardVetoes || []).map((v) => (typeof v === 'string' ? v : v.id)).filter(Boolean)
  );
  if (vetoIds.has('no-large-radii') && system.brandStory.cornerRadiusPx > 8) {
    system.brandStory.cornerRadiusPx = 6;
  }
  if (vetoIds.has('no-drop-shadows') && system.brandStory.surfaceMaterial === 'ambient-depth') {
    system.brandStory.surfaceMaterial = 'hairline-ink';
  }
  if (vetoIds.has('strict-monochrome-surfaces') && system.color.accentWeightPct > 8) {
    system.color.accentWeightPct = 6;
  }
  if (vetoIds.has('no-cramped-density') && grid.spacingRhythm === 'compact') {
    grid.spacingRhythm = 'airy';
  }
}

export function synthesizeThreeOptionsFromBrief({
  brief = 'Everyday product workspace',
  projectType = 'general',
  pageRoute = '/',
  pageTitle,
  lockedSystem = null,
  ledger = null,
} = {}) {
  const ctx = inferDomainContext(brief, projectType);
  const hardVetoes = ledger?.hardVetoes || [];

  const recipes = [
    {
      id: 'opt-1',
      label: 'Editorial Story & Corner Menu',
      navPreset: 'curtain-monogram',
      gridPreset: 'asymmetric-editorial',
      typoPreset: 'editorial-contrast',
      colorPreset: 'split-terracotta-slate',
      brandPreset: 'avant-garde-stage',
      sections: ['navigation', 'hero-stage', 'interactive-simulator', 'feature-atelier', 'story-proof-band', 'editorial-footer'],
      whyItWorks: [
        'Tucks the menu into a quiet top corner so your opening story and calculator get the whole page.',
        'Pairs warm serif headings with cream-stone backgrounds and a clear terracotta action button.',
      ],
    },
    {
      id: 'opt-2',
      label: 'Open Canvas & Bottom Bar',
      navPreset: 'floating-dock',
      gridPreset: 'spatial-canvas',
      typoPreset: 'kinetic-condensed',
      colorPreset: 'analogous-forest-stone',
      brandPreset: 'tactile-human-craft',
      sections: ['navigation', 'hero-stage', 'filter-command-bar', 'data-workbench', 'comparison-matrix', 'editorial-footer'],
      whyItWorks: [
        'Places navigation in a floating bottom bar, leaving the top completely open for browsing and side-by-side comparisons.',
        'Uses soft sage-tinted cards without heavy borders so dense details feel calm and friendly.',
      ],
    },
    {
      id: 'opt-3',
      label: 'Dark Sidebar & Crisp Grid',
      navPreset: 'editorial-spine',
      gridPreset: 'swiss-12-col',
      typoPreset: 'architectural-grotesque',
      colorPreset: 'achromatic-obsidian-signal',
      brandPreset: 'precision-instrument',
      sections: ['navigation', 'signal-ribbon', 'hero-stage', 'data-workbench', 'guided-form', 'editorial-footer'],
      whyItWorks: [
        'Runs numbered section links down the left margin beside crisp 1px bordered rows with zero drop shadows.',
        'Keeps 92% of the dark charcoal screen neutral so key numbers and one bright button stand out immediately.',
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

    const grid = {
      presetId: gridSpec.id,
      name: gridSpec.name,
      pattern: gridSpec.pattern,
      columns: gridSpec.columns,
      gutterPx: gridSpec.gutterPx,
      spacingRhythm: gridSpec.spacingRhythm,
      bleed: gridSpec.bleed,
      showWireframeOverlay: false,
    };

    const initialSnapshot = {
      colorPresetId: system.color.presetId,
      navStyle: system.navigation.style,
      cornerRadiusPx: system.brandStory.cornerRadiusPx,
      surfaceMaterial: system.brandStory.surfaceMaterial,
      accentWeightPct: system.color.accentWeightPct,
      spacingRhythm: grid.spacingRhythm,
    };

    enforceHardVetoesOnOption(system, grid, hardVetoes);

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
      topology: grid.pattern,
      signatureHook: `${ctx.simLabel.toLowerCase()} + clickable page sections`,
      whyItWorks: r.whyItWorks,
      system,
      initialSnapshot,
      page: {
        pageId: pageRoute === '/' ? 'home' : pageRoute.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, ''),
        route: pageRoute,
        title: pageTitle || ctx.siteMap[0].title,
        grid,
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

export function hydrateBespokeOptions({
  options = [],
  brief = 'Custom product design',
  projectType = 'general',
  pageRoute = '/',
  pageTitle,
  ledger = null,
} = {}) {
  const ctx = inferDomainContext(brief, projectType);
  const hardVetoes = ledger?.hardVetoes || [];
  const defaultNavs = ['curtain-monogram', 'floating-dock', 'split-rail'];
  const defaultGrids = ['asymmetric-editorial', 'spatial-canvas', 'swiss-12-col'];
  const defaultTypos = ['editorial-contrast', 'kinetic-condensed', 'architectural-grotesque'];
  const defaultColors = ['split-terracotta-slate', 'analogous-forest-stone', 'achromatic-obsidian-signal'];
  const defaultBrands = ['avant-garde-stage', 'tactile-human-craft', 'precision-instrument'];

  return options.slice(0, 3).map((raw, idx) => {
    const navId = raw.navPreset || raw.system?.navigation?.presetId || raw.system?.navigation?.style || defaultNavs[idx % 3];
    const gridId = raw.gridPreset || raw.page?.grid?.presetId || raw.page?.grid?.pattern || defaultGrids[idx % 3];
    const typoId = raw.typoPreset || raw.system?.typography?.presetId || defaultTypos[idx % 3];
    const colorId = raw.colorPreset || raw.system?.color?.presetId || defaultColors[idx % 3];
    const brandId = raw.brandPreset || raw.system?.brandStory?.presetId || defaultBrands[idx % 3];

    const navSpec = NAVIGATION_PRESETS.find((n) => n.id === navId || n.style === navId) || NAVIGATION_PRESETS[0];
    const gridSpec = GRID_PRESETS.find((g) => g.id === gridId || g.pattern === gridId) || GRID_PRESETS[0];
    const typoSpec = TYPOGRAPHY_PRESETS.find((t) => t.id === typoId) || TYPOGRAPHY_PRESETS[0];
    const colorSpec = COLOR_PRESETS.find((c) => c.id === colorId) || COLOR_PRESETS[0];
    const brandSpec = BRAND_STORY_PRESETS.find((b) => b.id === brandId) || BRAND_STORY_PRESETS[0];

    const system = {
      navigation: { ...navSpec, presetId: navSpec.id, ...(raw.system?.navigation || {}), ...(raw.navigation || {}) },
      typography: { ...typoSpec, presetId: typoSpec.id, ...(raw.system?.typography || {}), ...(raw.typography || {}) },
      color: { ...colorSpec, presetId: colorSpec.id, ...(raw.system?.color || {}), ...(raw.color || {}) },
      brandStory: { ...brandSpec, presetId: brandSpec.id, ...(raw.system?.brandStory || {}), ...(raw.brandStory || {}) },
    };

    const grid = {
      presetId: gridSpec.id,
      name: gridSpec.name,
      pattern: gridSpec.pattern,
      columns: gridSpec.columns,
      gutterPx: gridSpec.gutterPx,
      spacingRhythm: gridSpec.spacingRhythm,
      bleed: gridSpec.bleed,
      showWireframeOverlay: false,
      ...(raw.page?.grid || {}),
      ...(raw.grid || {}),
    };

    const initialSnapshot = {
      colorPresetId: system.color.presetId,
      navStyle: system.navigation.style,
      cornerRadiusPx: system.brandStory.cornerRadiusPx,
      surfaceMaterial: system.brandStory.surfaceMaterial,
      accentWeightPct: system.color.accentWeightPct,
      spacingRhythm: grid.spacingRhythm,
    };

    enforceHardVetoesOnOption(system, grid, hardVetoes);

    const siteMap =
      Array.isArray(raw.inferredSiteMap) && raw.inferredSiteMap.length > 0
        ? raw.inferredSiteMap.map((r) => ({
            route: r.route || '/explore',
            title: r.title || r.role || 'Page',
            role: r.role || r.title || 'Companion view',
            compositionNote: r.compositionNote || 'Distinct layout sharing visual tokens',
          }))
        : ctx.siteMap;

    const rawSections = Array.isArray(raw.sections)
      ? raw.sections
      : Array.isArray(raw.page?.sections)
        ? raw.page.sections
        : [];

    let hydratedSections = rawSections.map((s, sIdx) => {
      const kind = s.kind || 'feature-atelier';
      const base = createSectionInstance(
        kind,
        {
          ...ctx,
          brandMark: raw.brandMark || s.props?.brandMark || ctx.brandMark,
          navItems: s.props?.navItems || siteMap.map((p) => p.title),
        },
        kind === 'navigation' ? system.navigation.style : s.variant,
        sIdx
      );
      const variantsHtml = Array.isArray(s.variantsHtml) ? s.variantsHtml.filter(Boolean) : null;
      const customHtml = s.customHtml || (variantsHtml && variantsHtml[0]) || null;
      return {
        ...base,
        id: s.id || base.id,
        label: s.label || base.label,
        variant:
          kind === 'navigation'
            ? system.navigation.style
            : s.variant || (variantsHtml ? 'bespoke-1' : base.variant),
        props: { ...base.props, ...(s.props || {}) },
        customHtml,
        variantsHtml,
        variantIdx: 0,
      };
    });

    if (!hydratedSections.some((s) => s.kind === 'navigation')) {
      hydratedSections.unshift(
        createSectionInstance(
          'navigation',
          {
            ...ctx,
            brandMark: raw.brandMark || ctx.brandMark,
            navItems: siteMap.map((p) => p.title),
          },
          system.navigation.style,
          0
        )
      );
    }

    const activePage = {
      pageId: raw.page?.pageId || (pageRoute === '/' ? 'home' : pageRoute.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')),
      route: raw.page?.route || pageRoute,
      title: raw.page?.title || pageTitle || siteMap[0]?.title || 'Home',
      grid,
      sections: hydratedSections,
    };

    const opt = {
      id: raw.id || `opt-${idx + 1}`,
      label: raw.label || `Option ${idx + 1}`,
      brief,
      projectType: raw.projectType || ctx.domain,
      topology: grid.pattern,
      signatureHook: raw.signatureHook || `${activePage.title} bespoke composition`,
      whyItWorks:
        Array.isArray(raw.whyItWorks) && raw.whyItWorks.length > 0
          ? raw.whyItWorks
          : [navSpec.whyItWorks, colorSpec.whyItWorks],
      authoredBy: 'agent',
      system,
      initialSnapshot,
      page: activePage,
      pages: Array.isArray(raw.pages) && raw.pages.length > 0 ? raw.pages : [JSON.parse(JSON.stringify(activePage))],
      inferredSiteMap: siteMap,
      html: '',
    };
    opt.html = renderBlueprintHtml(opt);
    return opt;
  });
}

function syncCurrentPageIntoPagesList(opt) {
  if (!Array.isArray(opt.pages) || opt.pages.length === 0) {
    opt.pages = [JSON.parse(JSON.stringify(opt.page))];
    return;
  }
  const idx = opt.pages.findIndex((p) => p.pageId === opt.page.pageId);
  if (idx >= 0) opt.pages[idx] = JSON.parse(JSON.stringify(opt.page));
  else opt.pages.push(JSON.parse(JSON.stringify(opt.page)));
}

export function composeCompanionPage(option, { route = '/explore', title = 'Browse All' } = {}) {
  const next = JSON.parse(JSON.stringify(option));
  syncCurrentPageIntoPagesList(next);

  const existingCount = next.pages.length;
  const pageId = route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || `page-${existingCount + 1}`;
  const already = next.pages.find((p) => p.route === route || p.pageId === pageId);
  if (already) {
    next.page = JSON.parse(JSON.stringify(already));
    next.topology = next.page.grid.pattern;
    next.html = renderBlueprintHtml(next);
    return next;
  }

  const ctx = inferDomainContext(next.brief, next.projectType);
  const roleTemplates = [
    { gridId: 'spatial-canvas', sections: ['navigation', 'filter-command-bar', 'data-workbench', 'comparison-matrix', 'editorial-footer'] },
    { gridId: 'manuscript-spine', sections: ['navigation', 'hero-stage', 'story-proof-band', 'interactive-simulator', 'guided-form', 'editorial-footer'] },
    { gridId: 'modular-bento', sections: ['navigation', 'signal-ribbon', 'feature-atelier', 'comparison-matrix', 'editorial-footer'] },
  ];
  const pick = roleTemplates[(existingCount - 1) % roleTemplates.length];
  const gridSpec = GRID_PRESETS.find((g) => g.id === pick.gridId) || GRID_PRESETS[0];

  const newPage = {
    pageId,
    route,
    title,
    grid: {
      presetId: gridSpec.id,
      name: gridSpec.name,
      pattern: gridSpec.pattern,
      columns: gridSpec.columns,
      gutterPx: gridSpec.gutterPx,
      spacingRhythm: gridSpec.spacingRhythm,
      bleed: gridSpec.bleed,
      showWireframeOverlay: Boolean(next.page?.grid?.showWireframeOverlay),
    },
    sections: pick.sections.map((kind, i) =>
      createSectionInstance(
        kind,
        { ...ctx, headline: `${title} - ${ctx.brandMark}` },
        kind === 'navigation' ? next.system.navigation.style : undefined,
        i + 1
      )
    ),
  };

  next.pages = [...next.pages, newPage];
  next.page = JSON.parse(JSON.stringify(newPage));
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

function shortFontName(stack = '') {
  const first = String(stack).split(',')[0].replace(/['"]/g, '').trim();
  return first || 'Sans';
}

function propagateNavigationVariantAcrossPages(opt, navStyle) {
  opt.page.sections.forEach((s) => {
    if (s.kind === 'navigation') {
      s.variant = navStyle;
      s.customHtml = null;
    }
  });
  (opt.pages || []).forEach((pg) => {
    pg.sections.forEach((s) => {
      if (s.kind === 'navigation') {
        s.variant = navStyle;
        s.customHtml = null;
      }
    });
  });
}

export function mutateOptionBlueprint(option, action, payload = {}) {
  const next = JSON.parse(JSON.stringify(option));
  const ctx = inferDomainContext(next.brief, next.projectType);

  if (action === 'set-navigation') {
    const preset = NAVIGATION_PRESETS.find((n) => n.id === payload.presetId || n.style === payload.style);
    if (preset) {
      next.system.navigation = { ...preset, presetId: preset.id, ...payload };
      propagateNavigationVariantAcrossPages(next, next.system.navigation.style);
    }
  } else if (action === 'set-grid') {
    const preset = payload.presetId ? GRID_PRESETS.find((g) => g.id === payload.presetId) : null;
    const onlyOverlayToggle =
      !payload.presetId &&
      Object.keys(payload).length === 1 &&
      Object.prototype.hasOwnProperty.call(payload, 'showWireframeOverlay');
    next.page.grid = {
      ...next.page.grid,
      ...(preset ? { ...preset, presetId: preset.id } : onlyOverlayToggle ? {} : { presetId: 'custom' }),
      ...payload,
    };
    next.topology = next.page.grid.pattern;
  } else if (action === 'set-typography') {
    const preset = payload.presetId ? TYPOGRAPHY_PRESETS.find((t) => t.id === payload.presetId) : null;
    const merged = {
      ...next.system.typography,
      ...(preset ? { ...preset, presetId: preset.id } : { presetId: 'custom' }),
      ...payload,
    };
    if (!preset) {
      merged.name = `Custom (${shortFontName(merged.fontDisplay)} + ${shortFontName(merged.fontBody)})`;
    }
    next.system.typography = merged;
  } else if (action === 'set-color') {
    const preset = payload.presetId ? COLOR_PRESETS.find((c) => c.id === payload.presetId) : null;
    next.system.color = {
      ...next.system.color,
      ...(preset ? { ...preset, presetId: preset.id } : { presetId: 'custom', name: 'Custom Palette' }),
      ...payload,
    };
  } else if (action === 'set-brand') {
    const preset = payload.presetId ? BRAND_STORY_PRESETS.find((b) => b.id === payload.presetId) : null;
    next.system.brandStory = {
      ...next.system.brandStory,
      ...(preset ? { ...preset, presetId: preset.id } : { presetId: 'custom', name: 'Custom Voice & Surface' }),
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
    next.lastAddedSectionId = newSec.id;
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
      if (!payload.variant && Array.isArray(sec.variantsHtml) && sec.variantsHtml.length > 1) {
        const nextIdx = ((sec.variantIdx || 0) + 1) % sec.variantsHtml.length;
        sec.variantIdx = nextIdx;
        sec.customHtml = sec.variantsHtml[nextIdx];
        sec.variant = `bespoke-${nextIdx + 1}`;
      } else {
        const spec = SECTION_CATALOG.find((c) => c.kind === sec.kind);
        const variants = spec ? spec.variants : ['default'];
        const nextVar = payload.variant || variants[(variants.indexOf(sec.variant) + 1) % variants.length];
        sec.variant = nextVar;
        sec.customHtml = null;
        if (sec.kind === 'navigation') {
          const navSpec = NAVIGATION_PRESETS.find((n) => n.style === nextVar);
          if (navSpec) next.system.navigation = { ...navSpec, presetId: navSpec.id };
          propagateNavigationVariantAcrossPages(next, nextVar);
        }
      }
    }
  } else if (action === 'update-section-content') {
    const sec = next.page.sections.find((s) => s.id === payload.sectionId);
    if (sec) {
      if (payload.variant) {
        sec.variant = payload.variant;
        if (payload.customHtml === undefined) sec.customHtml = null;
      }
      if (payload.customHtml !== undefined) sec.customHtml = payload.customHtml;
      if (payload.label) sec.label = payload.label;
      if (payload.props) sec.props = { ...sec.props, ...payload.props };
    }
  } else if (action === 'add-page') {
    return composeCompanionPage(next, payload);
  } else if (action === 'switch-page') {
    syncCurrentPageIntoPagesList(next);
    const target = (next.pages || []).find((p) => p.pageId === payload.pageId);
    if (target) {
      next.page = JSON.parse(JSON.stringify(target));
      next.topology = next.page.grid.pattern;
    }
  }

  syncCurrentPageIntoPagesList(next);
  next.html = renderBlueprintHtml(next);
  return next;
}

export function applyOfflinePromptIntent({ option, sectionId, prompt = '' }) {
  const p = String(prompt || '').toLowerCase();
  let next = JSON.parse(JSON.stringify(option));
  let structuralActionTaken = false;

  if (/floating dock|bottom dock|bottom bar|magnetic dock/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'floating-dock' });
    structuralActionTaken = true;
  } else if (/curtain|monogram|corner menu|full-screen menu/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'curtain-monogram' });
    structuralActionTaken = true;
  } else if (/editorial spine|chapter list|vertical chapter|margin nav/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'editorial-spine' });
    structuralActionTaken = true;
  } else if (/split rail|sidebar|left rail/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'split-rail' });
    structuralActionTaken = true;
  } else if (/pill menu|floating pill/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'contextual-morph' });
    structuralActionTaken = true;
  } else if (/command|ctrl\+k|quick search/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'command-portal' });
    structuralActionTaken = true;
  }

  if (/dark mode|obsidian|midnight/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-color', { polarity: 'dark' });
  } else if (/light mode|paper|ivory|warm/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-color', { polarity: 'light', neutralTint: 'warm-stone' });
  }

  if (/serif|editorial font|literary/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-typography', { presetId: 'editorial-contrast' });
  } else if (/poster|magazine|huge type|big type/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-typography', { presetId: 'poster-expressive' });
    next = mutateOptionBlueprint(next, 'set-brand', { presetId: 'avant-garde-stage' });
  }

  if (/add.*comparison|compare/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'comparison-matrix', afterSectionId: sectionId });
  } else if (/add.*filter|search bar/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'filter-command-bar', afterSectionId: sectionId });
  } else if (/add.*table|list|items/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'data-workbench', afterSectionId: sectionId });
  } else if (/add.*calculator|simulator|slider/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'interactive-simulator', afterSectionId: sectionId });
  } else if (/add.*form|input|booking|order/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'guided-form', afterSectionId: sectionId });
  } else if (/add.*onboarding|empty state|starter/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'empty-onboarding', afterSectionId: sectionId });
  } else if (!structuralActionTaken && sectionId && prompt.trim()) {
    const sec = next.page.sections.find((s) => s.id === sectionId);
    if (sec) {
      next = mutateOptionBlueprint(next, 'update-section-content', {
        sectionId: sec.id,
        props: {
          promptNote: prompt.trim(),
          ...(sec.kind === 'hero-stage' ? { headline: prompt.trim() } : {}),
        },
      });
    }
  }

  return next;
}

function renderPromptNoteBanner(p) {
  if (!p?.promptNote) return '';
  return `<div class="dc-prompt-note"><strong style="color:var(--dc-accent);">Requested update:</strong> <span>${esc(p.promptNote)}</span></div>`;
}

function renderSectionInner(sec, option) {
  if (sec.customHtml) return sec.customHtml;
  const p = sec.props || {};
  const voice = resolveHumanVoice(p, option.system?.brandStory);
  const noteBanner = renderPromptNoteBanner(p);
  const unitPrice = Number(p.simPricePerUnit || 19);
  const unitLabel = p.simUnitLabel || 'items';

  switch (sec.kind) {
    case 'navigation': {
      const items = (p.navItems || ['Overview', 'Browse', 'Stories', 'Pricing']).slice(0, 4);
      if (sec.variant === 'floating-dock') {
        return `<div class="dc-floating-dock" role="navigation" aria-label="Bottom menu">
          <span class="dc-dock-brand">${esc(p.brandMark)}</span>
          ${items.map((it, i) => `<button class="dc-dock-pill" data-active="${i === 0}" onclick="this.parentElement.querySelectorAll('.dc-dock-pill').forEach(function(b){b.setAttribute('data-active','false');});this.setAttribute('data-active','true');">${esc(it)}</button>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:var(--dc-space-2);">
          <strong style="font-size:var(--dc-text-base);">${esc(p.brandMark)}</strong>
          <span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.headerNote || 'Open today')}</span>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'curtain-monogram') {
        return `<div style="display:flex;justify-content:space-between;align-items:center;">
          <strong class="dc-display" style="font-size:var(--dc-text-xl);">${esc(p.brandMark)}</strong>
          <button class="dc-btn-ghost" style="min-height:34px;padding:6px 14px;" onclick="const c=this.parentElement.nextElementSibling;c.hidden=!c.hidden;this.textContent=c.hidden?'Menu':'Close menu';">Menu</button>
        </div>
        <div hidden class="dc-surface" style="margin-top:var(--dc-space-3);padding:var(--dc-space-6);">
          <div class="dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-3);">Pages</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:var(--dc-space-3);">
            ${items.map((it, i) => `<div class="dc-display" style="font-size:var(--dc-text-2xl);cursor:pointer;">${i + 1}. ${esc(it)}</div>`).join('')}
          </div>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'editorial-spine') {
        return `<aside class="dc-left-spine-nav">
          <strong style="font-size:var(--dc-text-sm);color:var(--dc-ink);">${esc(p.brandMark)}</strong>
          <div class="dc-spine-chapters">
            ${items.map((it, i) => `<div class="dc-spine-item" data-active="${i === 0}" onclick="this.parentElement.querySelectorAll('.dc-spine-item').forEach(function(x){x.setAttribute('data-active','false');});this.setAttribute('data-active','true');"><span class="dc-mono">${i + 1}.</span><span>${esc(it)}</span></div>`).join('')}
          </div>
          <div class="dc-muted" style="font-size:11px;margin-top:auto;">${esc(voice.ctaSecondary)}</div>
        </aside>${noteBanner}`;
      }
      if (sec.variant === 'command-portal') {
        return `<div style="max-width:680px;margin:0 auto;">
          <div class="dc-surface-elev" style="border-radius:999px;display:flex;justify-content:space-between;align-items:center;padding:10px 18px;cursor:pointer;border-color:var(--dc-accent);" onclick="const p=this.nextElementSibling;p.hidden=!p.hidden;">
            <span class="dc-muted">Search <strong style="color:var(--dc-ink);">${esc(p.brandMark)}</strong> or jump to a page...</span>
            <span class="dc-tag dc-mono" style="border-radius:999px;">Ctrl+K</span>
          </div>
          <div hidden class="dc-surface-elev" style="margin-top:8px;display:grid;gap:6px;">
            ${items.map((it, i) => `<div class="dc-row-item" data-active="${i === 0}"><span>${esc(it)}</span><span class="dc-muted" style="font-size:var(--dc-text-xs);">Open</span></div>`).join('')}
          </div>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'contextual-morph') {
        return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;padding:4px 0;">
          <strong class="dc-display" style="font-size:var(--dc-text-2xl);line-height:1;">${esc(p.brandMark)}</strong>
          <div style="display:inline-flex;flex-wrap:wrap;gap:6px;padding:5px;border-radius:999px;background:var(--dc-surface-2);border:1px solid var(--dc-hairline);box-shadow:var(--dc-shadow-md);">
            ${items.map((it, i) => `<button class="dc-tag" style="border-radius:999px;cursor:pointer;${i === 0 ? 'background:var(--dc-accent);color:var(--dc-accent-fg);border-color:transparent;' : ''}" onclick="this.parentElement.querySelectorAll('button').forEach(function(b){b.style.background='';b.style.color='';});this.style.background='var(--dc-accent)';this.style.color='var(--dc-accent-fg)';">${esc(it)}</button>`).join('')}
          </div>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'split-rail') {
        return `<aside class="dc-left-rail-nav dc-surface">
          <div style="margin-bottom:var(--dc-space-3);">
            <strong style="font-size:var(--dc-text-base);">${esc(p.brandMark)}</strong>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${items.map((it, i) => `<div class="dc-row-item" data-active="${i === 0}" onclick="this.parentElement.querySelectorAll('.dc-row-item').forEach(function(x){x.setAttribute('data-active','false');});this.setAttribute('data-active','true');"><span>${esc(it)}</span></div>`).join('')}
          </div>
          <div style="margin-top:auto;padding-top:var(--dc-space-3);border-top:1px solid var(--dc-hairline);">
            <button class="dc-btn-primary" style="width:100%;padding:8px 12px;min-height:36px;">${esc(voice.ctaPrimary)}</button>
          </div>
        </aside>${noteBanner}`;
      }
      return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid var(--dc-hairline);padding-bottom:var(--dc-space-3);">
        <strong>${esc(p.brandMark)}</strong>
        <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;">
          ${items.map((it) => `<span class="dc-muted" style="cursor:pointer;">${esc(it)}</span>`).join('')}
          <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
        </div>
      </div>${noteBanner}`;
    }

    case 'hero-stage': {
      if (sec.variant === 'poster-manifesto') {
        return `<div class="dc-hero-block" style="padding:var(--dc-space-6) 0;position:relative;">
          <div class="dc-muted" style="font-size:var(--dc-text-sm);margin-bottom:var(--dc-space-2);">${esc(voice.kicker)}</div>
          <h1 class="dc-display dc-hero-title" style="font-size:var(--dc-text-4xl);max-width:18ch;">${esc(p.headline)}</h1>
          <div style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-space-6);margin-top:var(--dc-space-6);align-items:end;">
            <p class="dc-prose">${esc(voice.subcopy)}</p>
            <div class="dc-surface dc-focal-offset" style="border-left:3px solid var(--dc-accent);">
              <div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.metrics?.[0]?.label || 'At a glance')}</div>
              <div class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);margin:6px 0;">${esc(p.metrics?.[0]?.value || 'Ready today')}</div>
              <div style="display:flex;gap:8px;margin-top:var(--dc-space-3);">
                <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
              </div>
            </div>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'compact-operational') {
        return `<div class="dc-hero-block dc-surface" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;">
          <div style="max-width:56ch;">
            <span class="dc-tag">${esc(voice.kicker)}</span>
            <h1 class="dc-display dc-hero-title" style="font-size:var(--dc-text-2xl);margin-top:8px;">${esc(p.headline)}</h1>
            <p class="dc-muted" style="font-size:var(--dc-text-sm);margin-top:6px;">${esc(voice.subcopy)}</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="dc-btn-ghost">${esc(voice.ctaSecondary)}</button>
            <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
          </div>
        </div>${noteBanner}`;
      }
      return `<div class="dc-hero-block dc-grid-5-7" style="align-items:center;padding:var(--dc-space-4) 0;">
        <div>
          <span class="dc-tag">${esc(voice.kicker)}</span>
          <h1 class="dc-display dc-hero-title" style="font-size:var(--dc-text-3xl);margin-top:var(--dc-space-3);">${esc(p.headline)}</h1>
          <p class="dc-prose" style="margin-top:var(--dc-space-3);">${esc(voice.subcopy)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:var(--dc-space-4);">
            <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
            <button class="dc-btn-ghost">${esc(voice.ctaSecondary)}</button>
          </div>
        </div>
        <div class="dc-surface-elev dc-focal-offset" style="padding:var(--dc-space-6);">
          <div class="dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-3);">Quick facts</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);">
            ${(p.metrics || []).map((m) => `<div><div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</div><div class="dc-display dc-mono" style="font-size:var(--dc-text-xl);margin-top:4px;">${esc(m.value)}</div><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent);">${esc(m.delta)}</span></div>`).join('')}
          </div>
        </div>
      </div>${noteBanner}`;
    }

    case 'interactive-simulator': {
      const startQty = 2;
      const startTotal = (startQty * unitPrice).toLocaleString();
      if (sec.variant === 'dual-dial-sandbox') {
        return `<div class="dc-surface">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:var(--dc-space-3);">
            <strong style="font-size:var(--dc-text-base);">${esc(p.simLabel || 'Estimate your total')}</strong>
            <strong class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);" data-dual-out>$${esc((startQty * unitPrice * 2).toLocaleString())} / mo</strong>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-4);">
            <label><span class="dc-muted" style="font-size:var(--dc-text-xs);">Quantity (${esc(unitLabel)})</span>
              <input type="range" min="1" max="12" value="${startQty}" data-dial-a data-price="${unitPrice}" style="width:100%;accent-color:var(--dc-accent);" oninput="const box=this.closest('.dc-surface');const a=Number(box.querySelector('[data-dial-a]').value);const b=Number(box.querySelector('[data-dial-b]').value);const pr=Number(this.getAttribute('data-price'));box.querySelector('[data-dual-out]').textContent='$'+(a*b*pr).toLocaleString()+' / mo';" />
            </label>
            <label><span class="dc-muted" style="font-size:var(--dc-text-xs);">Deliveries per month</span>
              <input type="range" min="1" max="4" value="2" data-dial-b style="width:100%;accent-color:var(--dc-accent-2);" oninput="const box=this.closest('.dc-surface');const a=Number(box.querySelector('[data-dial-a]').value);const b=Number(box.querySelector('[data-dial-b]').value);const pr=Number(box.querySelector('[data-dial-a]').getAttribute('data-price'));box.querySelector('[data-dual-out]').textContent='$'+(a*b*pr).toLocaleString()+' / mo';" />
            </label>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'regime-scrubber') {
        return `<div class="dc-surface">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:var(--dc-space-3);">
            <strong style="font-size:var(--dc-text-base);">${esc(p.simLabel || 'Pick a size')}</strong>
            <div style="display:flex;gap:6px;">
              <button class="dc-tag" data-val="$${esc(unitPrice.toLocaleString())}" onclick="this.closest('.dc-surface').querySelector('[data-reg-out]').textContent=this.getAttribute('data-val');">Small (1)</button>
              <button class="dc-tag" data-val="$${esc((unitPrice * 2).toLocaleString())}" style="border-color:var(--dc-accent);color:var(--dc-ink);" onclick="this.closest('.dc-surface').querySelector('[data-reg-out]').textContent=this.getAttribute('data-val');">Standard (2)</button>
              <button class="dc-tag" data-val="$${esc((unitPrice * 4).toLocaleString())}" onclick="this.closest('.dc-surface').querySelector('[data-reg-out]').textContent=this.getAttribute('data-val');">Large (4)</button>
            </div>
          </div>
          <div class="dc-display dc-mono" data-reg-out style="font-size:var(--dc-text-3xl);">$${esc(startTotal)}</div>
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-surface">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:var(--dc-space-3);">
          <strong style="font-size:var(--dc-text-base);">${esc(p.simLabel || 'Estimate your cost')}</strong>
          <strong class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);" data-sim-out>$${esc(startTotal)}</strong>
        </div>
        <input type="range" min="1" max="12" value="${startQty}" data-price="${unitPrice}" data-unit="${esc(unitLabel)}" style="width:100%;accent-color:var(--dc-accent);cursor:pointer;"
          oninput="const v=Number(this.value);const pr=Number(this.getAttribute('data-price'));const un=this.getAttribute('data-unit');const box=this.closest('.dc-surface');box.querySelector('[data-sim-out]').textContent='$'+(v*pr).toLocaleString();box.querySelector('[data-sim-sub]').textContent=v+' '+un;" />
        <div style="display:flex;justify-content:space-between;margin-top:8px;" class="dc-muted">
          <span>1</span><span data-sim-sub class="dc-mono">${startQty} ${esc(unitLabel)}</span><span>12</span>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'signal-ribbon': {
      const metrics = p.metrics || [];
      if (sec.variant === 'asymmetric-callouts') {
        const lead = metrics[0] || { label: 'Turnaround', value: 'Under 48 hrs', delta: 'Verified' };
        const rest = metrics.slice(1);
        return `<div>
          <div class="dc-grid-5-7">
            <div class="dc-surface-elev">
              <span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(lead.label)}</span>
              <div class="dc-display dc-mono" style="font-size:var(--dc-text-3xl);margin-top:4px;">${esc(lead.value)}</div>
              <span class="dc-tag" style="margin-top:8px;">${esc(lead.delta)}</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);">
              ${rest.map((m) => `<div class="dc-surface"><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</span><div class="dc-mono" style="font-size:var(--dc-text-xl);margin-top:6px;font-weight:600;">${esc(m.value)}</div><span style="font-size:var(--dc-text-xs);color:var(--dc-accent);">${esc(m.delta)}</span></div>`).join('')}
            </div>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'ticker-capsule') {
        return `<div class="dc-surface" style="border-radius:999px;padding:10px 18px;display:flex;flex-wrap:wrap;justify-content:space-around;gap:14px;align-items:center;">
          ${metrics.map((m) => `<div style="display:inline-flex;align-items:baseline;gap:8px;"><span style="width:7px;height:7px;border-radius:999px;background:var(--dc-success);display:inline-block;"></span><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}:</span><strong class="dc-mono">${esc(m.value)}</strong><span style="font-size:var(--dc-text-xs);color:var(--dc-accent);">(${esc(m.delta)})</span></div>`).join('')}
        </div>${noteBanner}`;
      }
      return `<div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--dc-hairline);border-bottom:1px solid var(--dc-hairline);">
          ${metrics.map((m, i) => `<div style="padding:var(--dc-space-3);${i > 0 ? 'border-left:1px solid var(--dc-hairline);' : ''}"><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</span><div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;"><strong class="dc-mono" style="font-size:var(--dc-text-xl);">${esc(m.value)}</strong><span style="font-size:var(--dc-text-xs);color:var(--dc-accent-2);">${esc(m.delta)}</span></div></div>`).join('')}
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'filter-command-bar': {
      const chips = p.filterChips || ['In stock', 'Popular'];
      if (sec.variant === 'command-filter') {
        return `<div class="dc-surface" style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 12px;">
          <input type="search" placeholder="Search ${esc(p.brandMark)}..." style="width:100%;padding:8px 10px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font:inherit;" />
          <span class="dc-tag">Sort: Recommended</span>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'facet-strip') {
        return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:var(--dc-space-2) 0;border-bottom:1px solid var(--dc-hairline);">
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${chips.map((c) => `<span class="dc-tag">${esc(c)}</span>`).join('')}
            <span class="dc-tag">Available this week</span>
          </div>
          <button class="dc-btn-ghost" style="min-height:30px;padding:4px 10px;">Clear filters</button>
        </div>${noteBanner}`;
      }
      return `<div class="dc-surface" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:var(--dc-space-3);">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <span class="dc-muted" style="font-size:var(--dc-text-xs);margin-right:4px;">Filter:</span>
          ${chips.map((c) => `<button class="dc-tag" data-chip-on="true" style="cursor:pointer;border-color:var(--dc-accent);" onclick="const on=this.getAttribute('data-chip-on')==='true';this.setAttribute('data-chip-on',String(!on));this.style.opacity=on?'0.5':'1';">${esc(c)}</button>`).join('')}
        </div>
        <span class="dc-muted" style="font-size:var(--dc-text-xs);">${(p.rows || []).length} options shown</span>
        ${noteBanner}
      </div>`;
    }

    case 'data-workbench': {
      const rows = p.rows || [];
      if (sec.variant === 'dense-ledger') {
        return `<div class="dc-surface" style="padding:0;overflow:hidden;">
          <div style="display:grid;grid-template-columns:2fr 1fr 1fr;padding:10px 14px;border-bottom:1px solid var(--dc-hairline);font-size:var(--dc-text-xs);" class="dc-muted">
            <span>${esc(p.listHeading || 'Available now')}</span><span>Details</span><span style="text-align:right;">${esc(p.statColumnLabel || 'Price')}</span>
          </div>
          ${rows.map((r, i) => `<div class="dc-row-item" data-active="${i === 0}" data-row-name="${esc(r.name)}" data-row-stat="${esc(r.stat)}" data-row-detail="${esc(r.detail)}" style="display:grid;grid-template-columns:2fr 1fr 1fr;border-radius:0;" onclick="const box=this.parentElement;box.querySelectorAll('.dc-row-item').forEach(function(el){el.setAttribute('data-active','false');});this.setAttribute('data-active','true');box.querySelector('[data-ledger-foot]').textContent=this.getAttribute('data-row-detail');">
            <strong>${esc(r.name)}</strong><span class="dc-muted">${esc(r.tag)}</span><span class="dc-mono" style="text-align:right;color:var(--dc-accent);font-weight:600;">${esc(r.stat)}</span>
          </div>`).join('')}
          <div data-ledger-foot class="dc-muted" style="padding:10px 14px;border-top:1px solid var(--dc-hairline);font-size:var(--dc-text-xs);">${esc(rows[0]?.detail || '')}</div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'card-mosaic') {
        return `<div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);">
            ${rows.map((r, i) => `<div class="dc-surface" data-row-name="${esc(r.name)}" style="cursor:pointer;${i === 0 ? 'border-color:var(--dc-accent);' : ''}" onclick="this.parentElement.querySelectorAll('.dc-surface').forEach(function(c){c.style.borderColor='';});this.style.borderColor='var(--dc-accent)';"><span class="dc-tag">${esc(r.tag)}</span><h3 class="dc-display" style="font-size:var(--dc-text-lg);margin-top:8px;">${esc(r.name)}</h3><div class="dc-mono" style="color:var(--dc-accent);margin:6px 0;font-weight:600;">${esc(r.stat)}</div><p class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.detail)}</p></div>`).join('')}
          </div>
          ${noteBanner}
        </div>`;
      }
      return `<div>
        <div class="dc-grid-5-7">
          <div class="dc-surface" style="display:flex;flex-direction:column;gap:6px;">
            <div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.listHeading || 'Pick an item to read more')}</div>
            ${rows.map((r, i) => `<div class="dc-row-item" data-active="${i === 0}" data-row-name="${esc(r.name)}" data-row-stat="${esc(r.stat)}" data-row-detail="${esc(r.detail)}" onclick="const root=this.closest('.dc-grid-5-7');root.querySelectorAll('.dc-row-item').forEach(function(el){el.setAttribute('data-active','false');});this.setAttribute('data-active','true');root.querySelector('[data-xray-title]').textContent=this.getAttribute('data-row-name');root.querySelector('[data-xray-stat]').textContent=this.getAttribute('data-row-stat');root.querySelector('[data-xray-detail]').textContent=this.getAttribute('data-row-detail');">
              <div><strong>${esc(r.name)}</strong><div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.tag)}</div></div>
              <span class="dc-mono" style="color:var(--dc-accent);font-weight:600;">${esc(r.stat)}</span>
            </div>`).join('')}
          </div>
          <div class="dc-surface-elev" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span class="dc-tag">${esc(p.detailHeading || 'Notes & details')}</span>
              <h3 class="dc-display" data-xray-title style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">${esc(rows[0]?.name || 'Featured selection')}</h3>
              <div class="dc-mono" data-xray-stat style="font-size:var(--dc-text-xl);color:var(--dc-accent);margin-top:4px;">${esc(rows[0]?.stat || '')}</div>
              <p class="dc-prose" data-xray-detail style="margin-top:var(--dc-space-3);">${esc(rows[0]?.detail || '')}</p>
            </div>
            <div style="margin-top:var(--dc-space-4);padding-top:var(--dc-space-3);border-top:1px solid var(--dc-hairline);display:flex;justify-content:space-between;align-items:center;">
              <span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(rows[0]?.tag || 'In stock')}</span>
              <button class="dc-btn-ghost">${esc(voice.ctaPrimary)}</button>
            </div>
          </div>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'feature-atelier': {
      const rows = p.rows || [];
      if (sec.variant === 'numbered-monograph') {
        return `<div style="display:flex;flex-direction:column;gap:var(--dc-space-3);">
          ${rows.map((r, i) => `<div style="display:grid;grid-template-columns:44px 1fr auto;align-items:baseline;gap:14px;padding:var(--dc-space-3) 0;border-bottom:1px solid var(--dc-hairline);"><span class="dc-mono dc-muted">${i + 1}.</span><div><strong class="dc-display" style="font-size:var(--dc-text-xl);">${esc(r.name)}</strong><p class="dc-prose" style="margin-top:4px;">${esc(r.detail)}</p></div><span class="dc-tag dc-mono">${esc(r.stat)}</span></div>`).join('')}
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'interactive-tabs') {
        return `<div class="dc-surface">
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:var(--dc-space-3);">
            ${rows.map((r, i) => `<button class="dc-tag" data-tab-title="${esc(r.name)}" data-tab-body="${esc(r.detail)}" style="cursor:pointer;${i === 0 ? 'border-color:var(--dc-accent);color:var(--dc-ink);' : ''}" onclick="const box=this.closest('.dc-surface');box.querySelector('[data-at-title]').textContent=this.getAttribute('data-tab-title');box.querySelector('[data-at-body]').textContent=this.getAttribute('data-tab-body');">${esc(r.name)}</button>`).join('')}
          </div>
          <h3 class="dc-display" data-at-title style="font-size:var(--dc-text-2xl);">${esc(rows[0]?.name || 'Featured item')}</h3>
          <p class="dc-prose" data-at-body style="margin-top:var(--dc-space-2);">${esc(rows[0]?.detail || '')}</p>
          ${noteBanner}
        </div>`;
      }
      return `<div>
        <div style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-gutter);">
          <div class="dc-surface" style="padding:var(--dc-space-6);">
            <span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(rows[0]?.tag || 'Most popular')}</span>
            <h2 class="dc-display" style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">${esc(rows[0]?.name || 'Featured option')}</h2>
            <p class="dc-prose" style="margin-top:var(--dc-space-2);">${esc(rows[0]?.detail || '')}</p>
          </div>
          <div class="dc-surface-alt" style="padding:var(--dc-space-6);border-top:3px solid var(--dc-accent-2);">
            <span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(rows[1]?.tag || 'Also available')}</span>
            <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-top:var(--dc-space-2);">${esc(rows[1]?.name || 'Second option')}</h3>
            <p class="dc-prose" style="margin-top:var(--dc-space-2);">${esc(rows[1]?.detail || '')}</p>
          </div>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'comparison-matrix': {
      const rows = (p.rows || []).slice(0, 2);
      if (sec.variant === 'basis-toggle') {
        return `<div class="dc-surface">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:var(--dc-space-3);">
            <strong class="dc-display" style="font-size:var(--dc-text-lg);">Compare options side by side</strong>
            <button class="dc-btn-ghost" style="min-height:30px;padding:4px 10px;" onclick="const m=this.getAttribute('data-alt')==='1';this.setAttribute('data-alt',m?'0':'1');this.textContent=m?'Showing: All-in price':'Showing: Base price';">Showing: All-in price</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);">
            ${rows.map((r) => `<div class="dc-surface-elev"><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.tag)}</span><div style="font-weight:600;margin-top:4px;">${esc(r.name)}</div><div class="dc-mono" style="color:var(--dc-accent);margin-top:4px;">${esc(r.stat)}</div></div>`).join('')}
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'compact-spec') {
        return `<div class="dc-surface">
          <div class="dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-2);">Quick side-by-side comparison</div>
          ${rows.map((r) => `<div style="display:grid;grid-template-columns:1.4fr 1fr 2fr;gap:10px;padding:8px 0;border-top:1px solid var(--dc-hairline);align-items:baseline;"><strong>${esc(r.name)}</strong><span class="dc-mono" style="color:var(--dc-accent);">${esc(r.stat)}</span><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.detail)}</span></div>`).join('')}
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-surface">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--dc-space-3);">
          <strong class="dc-display" style="font-size:var(--dc-text-lg);">Compare your top two choices</strong>
          <span class="dc-tag">Key differences</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);">
          ${rows.map((r) => `<div class="dc-surface-alt"><strong>${esc(r.name)}</strong><div class="dc-mono" style="font-size:var(--dc-text-lg);margin:6px 0;color:var(--dc-accent);">${esc(r.stat)}</div><p class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.detail)}</p></div>`).join('')}
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'story-proof-band': {
      if (sec.variant === 'provenance-timeline') {
        return `<div class="dc-surface">
          <div class="dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-3);">How it goes from order to your door</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);">
            <div style="border-top:2px solid var(--dc-accent);padding-top:8px;"><strong>1. Prepared fresh</strong><p class="dc-muted" style="margin-top:4px;font-size:var(--dc-text-sm);">We start only after your order comes in, never from old warehouse stock.</p></div>
            <div style="border-top:2px solid var(--dc-accent-2);padding-top:8px;"><strong>2. Checked by hand</strong><p class="dc-muted" style="margin-top:4px;font-size:var(--dc-text-sm);">Every batch gets logged with the date, batch notes, and exact measurements.</p></div>
            <div style="border-top:2px solid var(--dc-hairline);padding-top:8px;"><strong>3. Easy changes</strong><p class="dc-muted" style="margin-top:4px;font-size:var(--dc-text-sm);">Pause, swap, or adjust anytime from your account without calling support.</p></div>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'before-after-stage') {
        return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-4);">
          <div class="dc-surface" style="opacity:0.8;"><strong style="font-size:var(--dc-text-sm);">The usual headache</strong><p class="dc-prose" style="margin-top:6px;">Vague pricing, stale inventory, and hidden fees that only show up on the final checkout screen.</p></div>
          <div class="dc-surface-elev" style="border-left:3px solid var(--dc-accent);"><strong style="font-size:var(--dc-text-sm);color:var(--dc-accent);">How we do it at ${esc(p.brandMark)}</strong><p class="dc-prose" style="margin-top:6px;">${esc(voice.subcopy)}</p></div>
          ${noteBanner}
        </div>`;
      }
      return `<div style="padding:var(--dc-space-6);border-top:1px solid var(--dc-hairline);border-bottom:1px solid var(--dc-hairline);display:grid;grid-template-columns:4fr 8fr;gap:var(--dc-space-6);align-items:start;">
        <div class="dc-muted" style="font-size:var(--dc-text-sm);">Word from a regular</div>
        <div>
          <blockquote class="dc-display" style="font-size:var(--dc-text-2xl);">${esc(voice.quote)}</blockquote>
          <p class="dc-muted" style="margin-top:var(--dc-space-3);">${esc(p.promptNote || voice.quoteAuthor)}</p>
        </div>
      </div>`;
    }

    case 'guided-form': {
      const formTitle = p.formHeading || 'Get started in a minute';
      const fieldLbl = p.formFieldLabel || 'Your selection';
      const receiptNote = p.formReceiptNote || 'No commitment today. Change or cancel anytime.';
      if (sec.variant === 'progressive-fieldgroup') {
        return `<div class="dc-surface">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--dc-space-3);">
            <strong class="dc-display" style="font-size:var(--dc-text-xl);">${esc(formTitle)}</strong>
            <span class="dc-tag">Step 1 of 2</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);margin-bottom:var(--dc-space-3);">
            <input type="text" value="${esc(p.rows?.[0]?.name || '')}" aria-label="${esc(fieldLbl)}" style="padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font-size:16px;" />
            <input type="text" value="${esc(p.rows?.[0]?.tag || '')}" aria-label="Schedule" style="padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font-size:16px;" />
          </div>
          <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'inline-configurator') {
        return `<div class="dc-surface-elev" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
          <strong class="dc-display" style="font-size:var(--dc-text-lg);">${esc(formTitle)}</strong>
          <input type="text" value="${esc(p.rows?.[0]?.name || '')}" aria-label="${esc(fieldLbl)}" style="flex:1;min-width:180px;padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-canvas);color:var(--dc-ink);font-size:16px;" />
          <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-grid-5-7">
        <div class="dc-surface">
          <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-bottom:var(--dc-space-3);">${esc(formTitle)}</h3>
          <label style="display:block;margin-bottom:var(--dc-space-3);">
            <span class="dc-muted" style="font-size:var(--dc-text-xs);display:block;margin-bottom:4px;">${esc(fieldLbl)}</span>
            <input type="text" value="${esc(p.rows?.[0]?.name || '')}" style="width:100%;padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font-size:16px;" />
          </label>
          <button class="dc-btn-primary" style="width:100%;">${esc(voice.ctaPrimary)}</button>
          ${noteBanner}
        </div>
        <div class="dc-surface-alt" style="display:flex;flex-direction:column;justify-content:center;">
          <span class="dc-muted" style="font-size:var(--dc-text-xs);">Summary</span>
          <div class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);margin-top:6px;">${esc(p.rows?.[0]?.stat || 'Ready this week')}</div>
          <p class="dc-muted" style="margin-top:6px;">${esc(receiptNote)}</p>
        </div>
      </div>`;
    }

    case 'empty-onboarding': {
      if (sec.variant === 'sample-data-loader') {
        return `<div class="dc-surface" style="text-align:center;padding:var(--dc-space-6);">
          <span class="dc-tag">Try it first</span>
          <h3 class="dc-display" style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">Take a quick look with sample items</h3>
          <p class="dc-prose" style="margin:var(--dc-space-2) auto var(--dc-space-4) auto;">Explore real prices and options right away before entering any details of your own.</p>
          <button class="dc-btn-primary" onclick="this.textContent='Loaded 3 sample items';">Load sample items</button>
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-surface-elev" style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-space-4);align-items:center;">
        <div>
          <span class="dc-muted" style="font-size:var(--dc-text-xs);">New to ${esc(p.brandMark)}?</span>
          <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-top:4px;">Three quick steps to get started</h3>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:var(--dc-space-3);">
            <span class="dc-tag">1. Pick what fits</span>
            <span class="dc-tag">2. Check total upfront</span>
            <span class="dc-tag">3. Change anytime</span>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'editorial-footer': {
      const nextRoute = option.inferredSiteMap?.[1];
      if (sec.variant === 'minimal-colophon') {
        return `<footer style="padding-top:var(--dc-space-4);border-top:1px solid var(--dc-hairline);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
          <strong style="font-size:var(--dc-text-sm);">${esc(p.brandMark)}</strong>
          <div style="display:flex;flex-wrap:wrap;gap:14px;" class="dc-muted">
            ${(option.inferredSiteMap || []).slice(0, 4).map((r) => `<span style="font-size:var(--dc-text-xs);">${esc(r.title)}</span>`).join('')}
          </div>
        </footer>${noteBanner}`;
      }
      return `<footer style="padding-top:var(--dc-space-6);border-top:1px solid var(--dc-hairline);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:16px;">
        <div>
          <span class="dc-muted" style="font-size:var(--dc-text-xs);">Up next</span>
          <div class="dc-display" style="font-size:var(--dc-text-xl);margin-top:4px;">${esc(nextRoute ? `${nextRoute.title} (${nextRoute.route})` : 'Browse all')} →</div>
        </div>
        <span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.brandMark)}</span>
        ${noteBanner}
      </footer>`;
    }

    default:
      return `<div class="dc-surface"><strong>${esc(sec.label)}</strong>${noteBanner}</div>`;
  }
}

export function renderBlueprintHtml(option) {
  const { cssVars } = computeOptionCssVars(option);
  const varsDecl = Object.entries(cssVars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ');
  const wf = Boolean(option.page?.grid?.showWireframeOverlay);
  const gridPattern = option.page?.grid?.pattern || 'asymmetric-editorial';
  const navStyle = option.system?.navigation?.style || 'minimal-horizon';
  const latitude = option.system?.brandStory?.artisticLatitude || 'expressive-asymmetric';
  const material = option.system?.brandStory?.surfaceMaterial || 'hairline-ink';
  const hasFloatingDock = navStyle === 'floating-dock';

  const sectionsHtml = (option.page?.sections || [])
    .map(
      (sec, idx) => `
      <section class="dc-sec" data-dc-section-id="${esc(sec.id)}" data-dc-section-kind="${esc(sec.kind)}" data-dc-section-label="${esc(sec.label)}" data-sec-idx="Section ${idx + 1}">
        <div class="dc-sec-badge">${esc(sec.label)}</div>
        ${renderSectionInner(sec, option)}
      </section>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&family=Syne:wght@700;800&display=swap" />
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
      padding-bottom: ${hasFloatingDock ? '96px' : 'var(--dc-space-6)'};
      transition: background-color 180ms ease-out, color 180ms ease-out;
    }
    body[data-material="paper-grain"] {
      background-image:
        radial-gradient(rgba(120, 95, 70, 0.07) 1px, transparent 0),
        radial-gradient(rgba(120, 95, 70, 0.04) 1px, transparent 0);
      background-size: 18px 18px;
      background-position: 0 0, 9px 9px;
    }
    body[data-material="paper-grain"] .dc-surface,
    body[data-material="paper-grain"] .dc-surface-elev {
      border-style: double;
      border-width: 3px;
    }
    body[data-material="tonal-ground"] .dc-surface,
    body[data-material="tonal-ground"] .dc-surface-elev,
    body[data-material="tonal-ground"] .dc-surface-alt {
      border-color: transparent;
    }
    body[data-material="ambient-depth"] .dc-surface,
    body[data-material="ambient-depth"] .dc-surface-elev {
      box-shadow: 0 14px 34px rgba(15, 23, 42, 0.11), 0 2px 6px rgba(15, 23, 42, 0.06);
    }

    .dc-hero-title {
      overflow-wrap: break-word;
      word-break: break-word;
    }
    .dc-page-frame[data-latitude="avant-garde-artistic"] .dc-hero-title {
      font-size: clamp(32px, 6.2vw, calc(var(--dc-text-4xl) * 1.12)) !important;
      letter-spacing: -0.035em;
    }
    .dc-page-frame[data-latitude="avant-garde-artistic"] .dc-focal-offset {
      transform: translateY(-10px);
      border-top: 3px solid var(--dc-accent);
    }
    .dc-page-frame[data-latitude="expressive-asymmetric"] .dc-hero-block {
      border-left: 3px solid var(--dc-accent);
      padding-left: var(--dc-space-4) !important;
    }
    .dc-page-frame[data-latitude="structured-craft"] .dc-focal-offset {
      transform: none;
    }

    .dc-page-frame {
      position: relative;
      max-width: ${option.page?.grid?.bleed === 'full-bleed' ? '1280px' : '1080px'};
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: var(--dc-space-6);
    }
    body[data-has-dock="true"] {
      padding-bottom: 96px;
    }

    @media (min-width: 520px) {
      .dc-page-frame[data-nav-style="split-rail"] {
        margin-left: 178px;
      }
      .dc-page-frame[data-nav-style="split-rail"] > .dc-sec[data-dc-section-kind="navigation"] {
        position: fixed;
        top: 16px;
        left: 14px;
        bottom: 16px;
        width: 168px;
        z-index: 45;
      }
      .dc-left-rail-nav {
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      .dc-page-frame[data-nav-style="editorial-spine"] {
        margin-left: 136px;
      }
      .dc-page-frame[data-nav-style="editorial-spine"] > .dc-sec[data-dc-section-kind="navigation"] {
        position: fixed;
        top: 20px;
        left: 14px;
        bottom: 20px;
        width: 122px;
        z-index: 45;
      }
      .dc-left-spine-nav {
        height: 100%;
        border-right: 1px solid var(--dc-hairline);
        padding-right: 12px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
    }
    .dc-spine-chapters {
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-size: var(--dc-text-xs);
    }
    .dc-spine-item {
      display: flex;
      gap: 6px;
      color: var(--dc-ink-muted);
      cursor: pointer;
    }
    .dc-spine-item[data-active="true"] {
      color: var(--dc-ink);
      font-weight: 600;
      border-left: 2px solid var(--dc-accent);
      padding-left: 6px;
    }

    .dc-page-frame[data-grid-pattern="manuscript-spine"] {
      max-width: 680px;
      padding: var(--dc-space-4) var(--dc-space-6);
      border-left: 1px solid var(--dc-hairline);
      border-right: 1px solid var(--dc-hairline);
    }
    .dc-page-frame[data-grid-pattern="manuscript-spine"] .dc-grid-5-7 {
      grid-template-columns: 1fr;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] {
      border: 1px solid var(--dc-ink);
      padding: 0;
      gap: 0;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] > .dc-sec {
      padding: var(--dc-space-4);
      border-bottom: 1px solid var(--dc-hairline);
      border-radius: 0;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] > .dc-sec::before {
      content: attr(data-sec-idx);
      display: block;
      font-family: var(--dc-font-mono);
      font-size: 10px;
      letter-spacing: 0.06em;
      color: var(--dc-ink-muted);
      margin-bottom: 8px;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-surface,
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-surface-elev,
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-btn-primary,
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-btn-ghost {
      border-radius: 0 !important;
    }
    body:has(.dc-page-frame[data-grid-pattern="spatial-canvas"]) {
      background-image: radial-gradient(var(--dc-hairline) 1.25px, transparent 1.25px);
      background-size: 22px 22px;
    }
    .dc-page-frame[data-grid-pattern="spatial-canvas"] {
      max-width: 1340px;
    }
    @media (min-width: 520px) {
      .dc-page-frame[data-grid-pattern="modular-bento"] {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: var(--dc-gutter);
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec {
        grid-column: span 12;
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]) {
        background: var(--dc-surface-1);
        border: 1px solid var(--dc-hairline);
        border-radius: var(--dc-radius-lg);
        padding: var(--dc-space-4);
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]):nth-of-type(odd) {
        grid-column: span 7;
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]):nth-of-type(even) {
        grid-column: span 5;
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec[data-dc-section-kind="data-workbench"] {
        grid-column: span 12;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] {
        max-width: 1300px;
        display: grid;
        grid-template-columns: 5fr 7fr;
        gap: var(--dc-gutter);
        align-items: start;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec[data-dc-section-kind="navigation"],
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec[data-dc-section-kind="editorial-footer"] {
        grid-column: 1 / -1;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec[data-dc-section-kind="hero-stage"] {
        grid-column: 1 / 2;
        position: sticky;
        top: 20px;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]) {
        grid-column: 2 / 3;
      }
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
    .dc-prompt-note {
      margin-top: var(--dc-space-3);
      padding: 8px 11px;
      border-radius: var(--dc-radius-sm);
      border-left: 3px solid var(--dc-accent);
      background: var(--dc-surface-2);
      font-size: var(--dc-text-xs);
      color: var(--dc-ink-secondary);
      grid-column: 1 / -1;
    }
    .dc-grid-5-7 {
      display: grid;
      grid-template-columns: 5fr 7fr;
      gap: var(--dc-gutter);
    }
    @media (max-width: 519px) {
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
      font-size: 12px;
      font-weight: 600;
      padding: 0 8px;
      opacity: 0.85;
      white-space: nowrap;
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
      opacity: 0.78;
      white-space: nowrap;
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
      display: none;
      position: absolute;
      top: -11px;
      right: 8px;
      z-index: 10;
      background: var(--dc-accent);
      color: var(--dc-accent-fg);
      font-size: 10.5px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 4px;
    }
    body[data-wireframe="true"] .dc-sec-badge,
    .dc-sec[data-selected-sec="true"] .dc-sec-badge {
      display: inline-block;
    }
    body[data-wireframe="true"] .dc-sec {
      outline: 1px dashed var(--dc-ink-muted);
      outline-offset: 4px;
    }
    body[data-wireframe="true"]::before {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 5;
      background-image: repeating-linear-gradient(
        to right,
        rgba(128, 128, 140, 0.07) 0,
        rgba(128, 128, 140, 0.07) calc(8.333% - 10px),
        transparent calc(8.333% - 10px),
        transparent 8.333%
      );
    }
  </style>
</head>
<body data-wireframe="${wf}" data-material="${esc(material)}" data-has-dock="${hasFloatingDock}">
  <div class="dc-page-frame" id="dc-page-frame" data-grid-pattern="${esc(gridPattern)}" data-nav-style="${esc(navStyle)}" data-latitude="${esc(latitude)}">
    <!--DC_FRAME_START-->
    ${sectionsHtml}
    <!--DC_FRAME_END-->
  </div>
  <script>
    (function() {
      function bindSections() {
        document.querySelectorAll('[data-dc-section-id]').forEach(function(el) {
          if (el.getAttribute('data-dc-bound') === '1') return;
          el.setAttribute('data-dc-bound', '1');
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
      }
      bindSections();

      let scrollTick = false;
      window.addEventListener('scroll', function() {
        if (scrollTick) return;
        scrollTick = true;
        requestAnimationFrame(function() {
          scrollTick = false;
          window.parent.postMessage({
            source: 'dc-preview',
            type: 'scroll',
            scrollY: window.scrollY || 0
          }, '*');
        });
      }, { passive: true });

      window.addEventListener('message', function(ev) {
        if (!ev.data || ev.data.source !== 'dc-studio') return;
        if (ev.data.cssVars) {
          const st = document.getElementById('dc-live-vars');
          if (st) {
            st.textContent = ':root { ' + Object.entries(ev.data.cssVars).map(function(e){ return e[0] + ': ' + e[1] + ';'; }).join(' ') + ' }';
          }
        }
        if (typeof ev.data.material === 'string') {
          document.body.setAttribute('data-material', ev.data.material);
        }
        if (typeof ev.data.hasDock === 'boolean') {
          document.body.setAttribute('data-has-dock', String(ev.data.hasDock));
        }
        const frame = document.getElementById('dc-page-frame');
        if (frame) {
          if (typeof ev.data.gridPattern === 'string') frame.setAttribute('data-grid-pattern', ev.data.gridPattern);
          if (typeof ev.data.navStyle === 'string') frame.setAttribute('data-nav-style', ev.data.navStyle);
          if (typeof ev.data.latitude === 'string') frame.setAttribute('data-latitude', ev.data.latitude);
          if (typeof ev.data.bleed === 'string') frame.style.maxWidth = ev.data.bleed === 'full-bleed' ? '1280px' : '1080px';
          if (typeof ev.data.frameInnerHtml === 'string') {
            frame.innerHTML = ev.data.frameInnerHtml;
            bindSections();
          }
        }
        if (typeof ev.data.scrollY === 'number' && ev.data.scrollY > 0 && !ev.data.scrollIntoView) {
          window.scrollTo(0, ev.data.scrollY);
        }
        if (ev.data.selectedSectionId) {
          let targetEl = null;
          document.querySelectorAll('[data-dc-section-id]').forEach(function(s) {
            const match = s.getAttribute('data-dc-section-id') === ev.data.selectedSectionId;
            s.setAttribute('data-selected-sec', String(match));
            if (match) targetEl = s;
          });
          if (ev.data.scrollIntoView && targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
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
