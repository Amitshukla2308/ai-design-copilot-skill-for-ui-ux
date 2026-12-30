import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'skills/design-copilot/references/grammars');

const GRAMMARS = [
  {
    id: 'precision-dark',
    name: 'Precision Dark',
    surfaceContext: 'app_ui',
    provenance: 'Clean-room MIT distillation of high-craft developer issue-tracker proportions with open Geist + Inter + JetBrains Mono stack.',
    summary: 'Deep obsidian canvas with a 4-step charcoal surface ladder, 1px 8%-opacity hairlines, tight display tracking, and a single chromatic signal.',
    whyItWorks: [
      'Uses 1px translucent hairlines and subtle charcoal steps instead of drop shadows so dense lists and panels feel weightless.',
      'Keeps 95% of the interface quiet monochrome so a single accent color immediately guides the eye to active state and primary actions.'
    ],
    affinities: ['developer_tool', 'ai_tool', 'dashboard', 'productivity'],
    tokens: {
      polarity: 'dark',
      canvas: '#0a0b0d',
      surface1: '#111317',
      surface2: '#17191e',
      surface3: '#1f2229',
      ink: '#f4f5f8',
      inkSecondary: '#c7ccd6',
      inkMuted: '#868d9b',
      hairline: 'rgba(255, 255, 255, 0.08)',
      accent: '#5e6ad2',
      accentForeground: '#ffffff',
      success: '#22c55e',
      warning: '#eab308',
      danger: '#ef4444',
      fontDisplay: "'Geist', 'Inter', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.03em',
      displayWeight: '600',
      radiusSm: '4px',
      radiusMd: '6px',
      radiusLg: '10px',
      spacingUnit: '8px',
      spacingMultiplier: 1.0,
      elevationStyle: 'flat-hairlines',
      shadowSm: 'none',
      shadowMd: 'none',
      whitespaceFloorPct: 36
    },
    dialsDefault: {
      breathingRoom: 'balanced',
      cornerFeel: 'crisp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No heavy drop shadows on dark panels; rely on 1px translucent hairlines',
      'No decorative multi-stop purple or neon background glows inside operational views',
      'Maximum 1 filled accent CTA button per screen region'
    ]
  },
  {
    id: 'clean-fintech',
    name: 'Clean Fintech',
    surfaceContext: 'app_ui',
    provenance: 'Clean-room MIT distillation of financial infrastructure consoles using open Plus Jakarta Sans + Inter + tabular numeric rules.',
    summary: 'Crisp paper-white and cool-slate surfaces with deep navy ink, hairline rules, and strict tabular numerals that keep metric-heavy screens calm.',
    whyItWorks: [
      'Replaces fuzzy gray box shadows with 1px cool-slate borders and subtle tint steps so multi-column tables and KPIs stay sharp.',
      'Aligns every currency and percentage column with tabular numerals while reserving strong indigo strictly for the primary action.'
    ],
    affinities: ['fintech', 'dashboard', 'saas_landing'],
    tokens: {
      polarity: 'light',
      canvas: '#ffffff',
      surface1: '#f6f9fc',
      surface2: '#eef3f8',
      surface3: '#e3e8ee',
      ink: '#0d253d',
      inkSecondary: '#33475b',
      inkMuted: '#64748d',
      hairline: 'rgba(13, 37, 61, 0.10)',
      accent: '#4338ca',
      accentForeground: '#ffffff',
      success: '#15803d',
      warning: '#b45309',
      danger: '#be123c',
      fontDisplay: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.025em',
      displayWeight: '600',
      radiusSm: '6px',
      radiusMd: '8px',
      radiusLg: '12px',
      spacingUnit: '8px',
      spacingMultiplier: 1.0,
      elevationStyle: 'flat-hairlines',
      shadowSm: 'none',
      shadowMd: '0 1px 2px rgba(13, 37, 61, 0.05)',
      whitespaceFloorPct: 38
    },
    dialsDefault: {
      breathingRoom: 'balanced',
      cornerFeel: 'crisp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No marketing hero gradient meshes inside app_ui dashboards or tables',
      'No nested cards with stacked drop shadows',
      'Never render financial figures or counters without font-variant-numeric: tabular-nums'
    ]
  },
  {
    id: 'warm-marketplace',
    name: 'Warm Marketplace',
    surfaceContext: 'app_ui',
    provenance: 'Clean-room MIT distillation of high-trust hospitality and property listing systems using warm stone/cream layering and Plus Jakarta Sans.',
    summary: 'Soft warm-stone page ground paired with cream summary cards, crisp white form inputs, and generous breathing room built around scannable facts.',
    whyItWorks: [
      'Separates the warm stone page background from cream cards and pure white inputs so users instantly tell reading zones apart from editable fields.',
      'Uses calm medium-weight headings and generous 24px spacing so real photos, prices, and factual specs carry the trust without loud badges.'
    ],
    affinities: ['marketplace', 'real_estate', 'consumer_web'],
    tokens: {
      polarity: 'light',
      canvas: '#f3f2ee',
      surface1: '#faf8f2',
      surface2: '#ffffff',
      surface3: '#ebe8df',
      ink: '#1f1e1b',
      inkSecondary: '#47453e',
      inkMuted: '#6e6b62',
      hairline: 'rgba(31, 30, 27, 0.10)',
      accent: '#1f5f4a',
      accentForeground: '#ffffff',
      success: '#166534',
      warning: '#9a3412',
      danger: '#b91c1c',
      fontDisplay: "'Plus Jakarta Sans', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.02em',
      displayWeight: '600',
      radiusSm: '8px',
      radiusMd: '12px',
      radiusLg: '16px',
      spacingUnit: '8px',
      spacingMultiplier: 1.15,
      elevationStyle: 'subtle-contrast',
      shadowSm: '0 1px 2px rgba(31, 30, 27, 0.04)',
      shadowMd: '0 4px 14px rgba(31, 30, 27, 0.06)',
      whitespaceFloorPct: 40
    },
    dialsDefault: {
      breathingRoom: 'airy',
      cornerFeel: 'soft',
      surfaceDepth: 'subtle-contrast',
      typePersonality: 'friendly-humanist',
      accentRestraint: 'balanced'
    },
    banned: [
      'No cold blue-gray SaaS backgrounds; preserve warm stone-to-cream-to-white surface hierarchy',
      'No cluttered ribbon overlays or flashing urgency pills on listing cards',
      'Maximum 2 badge facts per card summary'
    ]
  },
  {
    id: 'high-density-ops',
    name: 'High-Density Ops',
    surfaceContext: 'app_ui',
    provenance: 'Clean-room MIT synthesis of modern treasury and operational banking consoles using tight 4px/8px grid discipline.',
    summary: 'High-signal bone and slate operational cockpit with compact 32px controls, crisp hairline grids, and color reserved strictly for status.',
    whyItWorks: [
      'Packs 30% more actionable rows into a single viewport without feeling cramped by aligning every label and number to a strict 4px/8px baseline.',
      'Strips away decorative icons and colored card headers so anomalies, warnings, and live deltas stand out in under a second.'
    ],
    affinities: ['dashboard', 'internal_tool', 'trading_analytics', 'fintech'],
    tokens: {
      polarity: 'light',
      canvas: '#f7f7f5',
      surface1: '#ffffff',
      surface2: '#f0f0ed',
      surface3: '#e4e4e0',
      ink: '#111315',
      inkSecondary: '#373a40',
      inkMuted: '#63676e',
      hairline: 'rgba(17, 19, 21, 0.11)',
      accent: '#0f766e',
      accentForeground: '#ffffff',
      success: '#15803d',
      warning: '#b45309',
      danger: '#dc2626',
      fontDisplay: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      fontBody: "'IBM Plex Sans', 'Inter', system-ui, sans-serif",
      fontMono: "'IBM Plex Mono', 'JetBrains Mono', monospace",
      displayTracking: '-0.022em',
      displayWeight: '600',
      radiusSm: '3px',
      radiusMd: '5px',
      radiusLg: '8px',
      spacingUnit: '8px',
      spacingMultiplier: 0.85,
      elevationStyle: 'flat-hairlines',
      shadowSm: 'none',
      shadowMd: 'none',
      whitespaceFloorPct: 32
    },
    dialsDefault: {
      breathingRoom: 'dense',
      cornerFeel: 'sharp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'mono-engineered',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No pill-shaped buttons or oversized >12px card corners in operational tables',
      'No decorative illustrations or hero banners pushing live data below the fold',
      'No drop shadows; separate panes strictly with 1px rules'
    ]
  },
  {
    id: 'stark-monochrome',
    name: 'Stark Monochrome',
    surfaceContext: 'app_ui',
    provenance: 'Clean-room MIT distillation of architectural black-and-white developer platforms using Geist and JetBrains Mono.',
    summary: 'Pure ink-on-paper architectural grid with 1px ruled cell borders, crisp monospace technical labels, and zero drop shadows.',
    whyItWorks: [
      'Creates immediate engineering authority through high-contrast black-on-white typography and continuous 1px drafting rules.',
      'Pairs tight geometric headlines with monospaced timestamps, IDs, and status tags so technical metadata reads effortlessly.'
    ],
    affinities: ['developer_tool', 'saas_landing', 'docs'],
    tokens: {
      polarity: 'light',
      canvas: '#ffffff',
      surface1: '#fafafa',
      surface2: '#f3f3f3',
      surface3: '#e5e5e5',
      ink: '#111111',
      inkSecondary: '#404040',
      inkMuted: '#737373',
      hairline: 'rgba(0, 0, 0, 0.10)',
      accent: '#111111',
      accentForeground: '#ffffff',
      success: '#16a34a',
      warning: '#ca8a04',
      danger: '#dc2626',
      fontDisplay: "'Geist', 'Inter', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.032em',
      displayWeight: '600',
      radiusSm: '2px',
      radiusMd: '4px',
      radiusLg: '8px',
      spacingUnit: '8px',
      spacingMultiplier: 1.0,
      elevationStyle: 'flat-hairlines',
      shadowSm: 'none',
      shadowMd: 'none',
      whitespaceFloorPct: 40
    },
    dialsDefault: {
      breathingRoom: 'balanced',
      cornerFeel: 'sharp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No pastel feature cards or rounded icon tiles above headings',
      'No drop shadows anywhere on chrome or cards',
      'No multi-color accents; primary CTA uses pure high-contrast ink fill'
    ]
  },
  {
    id: 'keyboard-launcher',
    name: 'Keyboard Launcher',
    surfaceContext: 'app_ui',
    provenance: 'Clean-room MIT distillation of command-first desktop productivity launchers with fast ease-out transitions.',
    summary: 'Inky dark workspace built around a central command bar, crisp keyboard-shortcut chips, and sub-180ms responsive state changes.',
    whyItWorks: [
      'Puts the primary search or action bar front and center while tucking secondary settings behind instant keyboard-accessible drawers.',
      'Uses high-contrast white pill CTAs and subtle keycap hints so power users discover shortcuts naturally while clicking.'
    ],
    affinities: ['ai_tool', 'developer_tool', 'productivity'],
    tokens: {
      polarity: 'dark',
      canvas: '#0c0d10',
      surface1: '#14161b',
      surface2: '#1c1f26',
      surface3: '#262a33',
      ink: '#f4f4f6',
      inkSecondary: '#c9cdd6',
      inkMuted: '#858b99',
      hairline: 'rgba(255, 255, 255, 0.09)',
      accent: '#f4f4f6',
      accentForeground: '#0c0d10',
      success: '#34d399',
      warning: '#fbbf24',
      danger: '#f87171',
      fontDisplay: "'Inter', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.025em',
      displayWeight: '600',
      radiusSm: '6px',
      radiusMd: '10px',
      radiusLg: '14px',
      spacingUnit: '8px',
      spacingMultiplier: 1.0,
      elevationStyle: 'subtle-contrast',
      shadowSm: 'none',
      shadowMd: '0 12px 32px rgba(0, 0, 0, 0.36)',
      whitespaceFloorPct: 38
    },
    dialsDefault: {
      breathingRoom: 'balanced',
      cornerFeel: 'crisp',
      surfaceDepth: 'subtle-contrast',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No sluggish >250ms UI transitions or ease-in entrance curves',
      'No multi-level nested sidebars competing with the primary command stage'
    ]
  },
  {
    id: 'calm-workspace',
    name: 'Calm Workspace',
    surfaceContext: 'app_ui',
    provenance: 'Clean-room MIT paper-document workspace synthesis (strictly app-surface tokens, excluding marketing banners).',
    summary: 'Warm off-white paper canvas with quiet stone dividers, comfortable 65ch reading width, and gentle hover fills instead of box borders.',
    whyItWorks: [
      'Eliminates visual box fatigue by grouping items with whitespace and subtle warm hover tints rather than drawing borders around everything.',
      'Keeps line lengths near 65 characters and contrast slightly softened from pure black so long reading and editing sessions stay effortless.'
    ],
    affinities: ['productivity', 'docs', 'knowledge_app', 'ai_tool'],
    tokens: {
      polarity: 'light',
      canvas: '#fbfbfa',
      surface1: '#f4f3ef',
      surface2: '#ebeae4',
      surface3: '#dfded7',
      ink: '#222220',
      inkSecondary: '#4a4945',
      inkMuted: '#787772',
      hairline: 'rgba(34, 34, 32, 0.08)',
      accent: '#2563eb',
      accentForeground: '#ffffff',
      success: '#15803d',
      warning: '#b45309',
      danger: '#dc2626',
      fontDisplay: "'Inter', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.02em',
      displayWeight: '600',
      radiusSm: '5px',
      radiusMd: '8px',
      radiusLg: '12px',
      spacingUnit: '8px',
      spacingMultiplier: 1.1,
      elevationStyle: 'subtle-contrast',
      shadowSm: 'none',
      shadowMd: '0 4px 16px rgba(34, 34, 32, 0.06)',
      whitespaceFloorPct: 42
    },
    dialsDefault: {
      breathingRoom: 'airy',
      cornerFeel: 'crisp',
      surfaceDepth: 'subtle-contrast',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No heavy card outlines around every paragraph or list item',
      'No full-width unmeasured text blocks wider than 75ch'
    ]
  },
  {
    id: 'tactile-consumer',
    name: 'Tactile Consumer',
    surfaceContext: 'marketing_landing',
    provenance: 'Clean-room MIT distillation of gallery-grade consumer product showcases using generous whitespace and optical corner radii.',
    summary: 'Museum-clean light canvas with generous 16px optical card radii, >42% negative space, confident display type, and one crisp action blue.',
    whyItWorks: [
      'Gives the core product visual or interactive demo over 40% open breathing room so it feels tangible and high-value immediately.',
      'Recedes all surrounding chrome to neutral light gray and pure ink so a single action button draws every click without shouting.'
    ],
    affinities: ['consumer_web', 'mobile_app', 'marketing', 'saas_landing'],
    tokens: {
      polarity: 'light',
      canvas: '#ffffff',
      surface1: '#f5f5f7',
      surface2: '#e8e8ed',
      surface3: '#d2d2d7',
      ink: '#1d1d1f',
      inkSecondary: '#424245',
      inkMuted: '#6e6e73',
      hairline: 'rgba(29, 29, 31, 0.08)',
      accent: '#0066cc',
      accentForeground: '#ffffff',
      success: '#15803d',
      warning: '#b45309',
      danger: '#dc2626',
      fontDisplay: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.028em',
      displayWeight: '600',
      radiusSm: '10px',
      radiusMd: '16px',
      radiusLg: '22px',
      spacingUnit: '8px',
      spacingMultiplier: 1.25,
      elevationStyle: 'soft-shadows',
      shadowSm: '0 2px 8px rgba(0, 0, 0, 0.04)',
      shadowMd: '0 10px 30px rgba(0, 0, 0, 0.07)',
      whitespaceFloorPct: 44
    },
    dialsDefault: {
      breathingRoom: 'airy',
      cornerFeel: 'soft',
      surfaceDepth: 'soft-shadows',
      typePersonality: 'friendly-humanist',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No cramped multi-column text walls or dense 12px micro-copy blocks',
      'No decorative gradients on UI chrome or buttons'
    ]
  },
  {
    id: 'editorial-paper',
    name: 'Editorial Paper',
    surfaceContext: 'marketing_landing',
    provenance: 'Clean-room MIT synthesis of research-journal editorial web design using open Instrument Serif + Inter on warm ivory paper.',
    summary: 'Warm ivory paper stage pairing high-contrast editorial serif headlines with clean humanist sans body copy and crisp ink rules.',
    whyItWorks: [
      'Breaks away from generic SaaS templates immediately by letting expressive serif headlines carry personality on a warm paper ground.',
      'Uses thin horizontal ink rules and oat-toned neutral controls instead of glossy cards so complex ideas read with calm credibility.'
    ],
    affinities: ['ai_tool', 'editorial', 'saas_landing', 'real_estate'],
    tokens: {
      polarity: 'light',
      canvas: '#faf9f5',
      surface1: '#f2f0e8',
      surface2: '#ffffff',
      surface3: '#e5e2d7',
      ink: '#141413',
      inkSecondary: '#3d3c38',
      inkMuted: '#6b6961',
      hairline: 'rgba(20, 20, 19, 0.12)',
      accent: '#9a3412',
      accentForeground: '#faf9f5',
      success: '#166534',
      warning: '#92400e',
      danger: '#991b1b',
      fontDisplay: "'Instrument Serif', 'Newsreader', Georgia, serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.02em',
      displayWeight: '400',
      radiusSm: '4px',
      radiusMd: '8px',
      radiusLg: '12px',
      spacingUnit: '8px',
      spacingMultiplier: 1.2,
      elevationStyle: 'flat-hairlines',
      shadowSm: 'none',
      shadowMd: 'none',
      whitespaceFloorPct: 42
    },
    dialsDefault: {
      breathingRoom: 'airy',
      cornerFeel: 'crisp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'editorial-serif-sans',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No glowing neon borders, glassmorphic blur cards, or SaaS icon-tile grids',
      'No drop shadows on editorial cards; divide sections with 1px ink rules and spacing'
    ]
  },
  {
    id: 'cinematic-stage',
    name: 'Cinematic Stage',
    surfaceContext: 'marketing_landing',
    provenance: 'Clean-room MIT distillation of film-grade creative showcase systems using dark media stages and paper-white reading bands.',
    summary: 'Dramatic dark showcase stage paired with crisp paper-white reading bands, compressed geometric display titles, and pure monochrome CTAs.',
    whyItWorks: [
      'Lets live product output, media, or interactive visuals own the dark stage while keeping surrounding UI chrome nearly invisible.',
      'Alternates dark visual bands with high-contrast paper reading bands so pacing feels like a directed story rather than a template.'
    ],
    affinities: ['creative_tool', 'marketing', 'portfolio', 'consumer_web'],
    tokens: {
      polarity: 'dark',
      canvas: '#090a0c',
      surface1: '#121418',
      surface2: '#1a1d23',
      surface3: '#252932',
      ink: '#f5f6f8',
      inkSecondary: '#c3c8d1',
      inkMuted: '#7d8490',
      hairline: 'rgba(255, 255, 255, 0.10)',
      accent: '#ffffff',
      accentForeground: '#090a0c',
      success: '#22c55e',
      warning: '#eab308',
      danger: '#ef4444',
      fontDisplay: "'Space Grotesk', 'Geist', system-ui, sans-serif",
      fontBody: "'Inter', system-ui, sans-serif",
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: '-0.03em',
      displayWeight: '600',
      radiusSm: '4px',
      radiusMd: '8px',
      radiusLg: '14px',
      spacingUnit: '8px',
      spacingMultiplier: 1.2,
      elevationStyle: 'flat-hairlines',
      shadowSm: 'none',
      shadowMd: 'none',
      whitespaceFloorPct: 40
    },
    dialsDefault: {
      breathingRoom: 'airy',
      cornerFeel: 'crisp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal'
    },
    banned: [
      'No stock vector illustrations or generic feature-icon boxes; show real product output',
      'No rainbow gradient buttons; primary CTAs stay pure contrast pills or rectangles'
    ]
  }
];

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const g of GRAMMARS) {
  fs.writeFileSync(path.join(OUT_DIR, `${g.id}.json`), JSON.stringify(g, null, 2) + '\n', 'utf8');
}
console.log(`Seeded ${GRAMMARS.length} clean-room MIT design grammars into ${OUT_DIR}`);
