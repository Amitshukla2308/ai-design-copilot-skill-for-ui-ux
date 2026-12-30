import fs from 'node:fs';
import path from 'node:path';

function rgbToHex(input, fallback = '#ffffff') {
  if (!input) return fallback;
  const s = String(input).trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return (
      '#' +
      s[1] +
      s[1] +
      s[2] +
      s[2] +
      s[3] +
      s[3]
    ).toLowerCase();
  }
  const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!m) return fallback;
  const toHex = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
  return `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`;
}

function isDarkColor(hex) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.45;
}

function mapToOpenFont(rawFont, role = 'display') {
  const f = String(rawFont || '').toLowerCase();
  if (/serif|garamond|times|georgia|newsreader|instrument|playfair/.test(f)) {
    return "'Instrument Serif', 'Newsreader', Georgia, serif";
  }
  if (/mono|jetbrains|fira|plex mono|menlo|consolas/.test(f)) {
    return "'JetBrains Mono', monospace";
  }
  if (/grotesk|space/.test(f)) {
    return "'Space Grotesk', 'Inter', system-ui, sans-serif";
  }
  if (/sohne|jakarta|cereal|circular|avenir|plus jakarta/.test(f)) {
    return role === 'display'
      ? "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
      : "'Inter', system-ui, sans-serif";
  }
  if (/geist|sf pro|linear/.test(f)) {
    return "'Geist', 'Inter', system-ui, sans-serif";
  }
  return "'Inter', system-ui, sans-serif";
}

function inferCornerFeel(radii = []) {
  const nums = radii
    .map((r) => parseFloat(String(r)))
    .filter((n) => Number.isFinite(n) && n >= 0 && n < 100);
  const median = nums.length ? nums[Math.floor(nums.length / 2)] : 8;
  if (median <= 4) return { feel: 'sharp', sm: '2px', md: '4px', lg: '6px' };
  if (median >= 12) return { feel: 'soft', sm: '12px', md: '16px', lg: '22px' };
  return { feel: 'crisp', sm: '6px', md: '8px', lg: '12px' };
}

export function normalizeExtractedStyles({
  rawStyles = {},
  slug,
  name,
  projectTypes = ['dashboard', 'saas_landing'],
  surfaceContext = 'app_ui',
} = {}) {
  const safeSlug = String(slug || 'custom-grammar')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-grammar';

  const safeName =
    name ||
    safeSlug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  const canvas = rgbToHex(rawStyles.backgroundColor, '#ffffff');
  const dark = isDarkColor(canvas);
  const surfaces = (rawStyles.surfaceColors || []).map((c) => rgbToHex(c, dark ? '#14161a' : '#f6f8fa'));
  const texts = (rawStyles.textColors || []).map((c) => rgbToHex(c, dark ? '#f3f4f6' : '#111827'));
  const accent = rgbToHex(rawStyles.accentColor, dark ? '#6366f1' : '#2563eb');
  const hairline =
    (rawStyles.borderColors && rawStyles.borderColors[0]) ||
    (dark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.10)');

  const corners = inferCornerFeel(rawStyles.radii);
  const hasShadows = (rawStyles.shadows || []).some((s) => s && s !== 'none');
  const surfaceDepth = hasShadows ? 'subtle-contrast' : 'flat-hairlines';

  const fontDisplay = mapToOpenFont(rawStyles.headingFont, 'display');
  const fontBody = mapToOpenFont(rawStyles.bodyFont, 'body');
  const typePersonality = /Serif/.test(fontDisplay) ? 'editorial-serif-sans' : 'precision-tech';

  const whyLine1 = hasShadows
    ? `Pairs a ${dark ? 'dark' : 'clean light'} ${canvas} ground with gentle elevation steps and ${corners.feel} (${corners.md}) corners so content groups clearly.`
    : `Uses ${corners.feel} (${corners.md}) corners and subtle 1px hairline borders instead of heavy shadows to keep dense content calm.`;
  const whyLine2 = `Combines tight display tracking (${rawStyles.headingTracking || '-0.025em'}) with a single ${accent} action accent so hierarchy stays readable at a glance.`;

  return {
    id: safeSlug,
    name: safeName,
    surfaceContext,
    provenance: 'Custom structural grammar distilled locally via Design Copilot URL learner (brand assets stripped).',
    summary: `Brand-neutral ${dark ? 'dark' : 'light'} structural system featuring ${corners.feel} geometry and restrained ${accent} signal accents.`,
    whyItWorks: [whyLine1, whyLine2],
    affinities: projectTypes,
    tokens: {
      polarity: dark ? 'dark' : 'light',
      canvas,
      surface1: surfaces[0] || (dark ? '#14161a' : '#f6f8fa'),
      surface2: surfaces[1] || (dark ? '#1d2026' : '#eef1f5'),
      surface3: surfaces[2] || (dark ? '#272b33' : '#e2e8f0'),
      ink: texts[0] || (dark ? '#f3f4f6' : '#111827'),
      inkSecondary: texts[1] || (dark ? '#cbd5e1' : '#334155'),
      inkMuted: texts[2] || (dark ? '#94a3b8' : '#64748b'),
      hairline,
      accent,
      accentForeground: isDarkColor(accent) ? '#ffffff' : '#0b0c0e',
      success: dark ? '#22c55e' : '#15803d',
      warning: dark ? '#eab308' : '#b45309',
      danger: dark ? '#ef4444' : '#dc2626',
      fontDisplay,
      fontBody,
      fontMono: "'JetBrains Mono', monospace",
      displayTracking: rawStyles.headingTracking || '-0.025em',
      displayWeight: '600',
      radiusSm: corners.sm,
      radiusMd: corners.md,
      radiusLg: corners.lg,
      spacingUnit: '8px',
      spacingMultiplier: 1.0,
      elevationStyle: surfaceDepth,
      shadowSm: 'none',
      shadowMd: hasShadows ? '0 4px 16px rgba(0, 0, 0, 0.08)' : 'none',
      whitespaceFloorPct: 38,
    },
    dialsDefault: {
      breathingRoom: 'balanced',
      cornerFeel: corners.feel,
      surfaceDepth,
      typePersonality,
      accentRestraint: 'strict-signal',
    },
    banned: [
      'Do not copy source brand logos, trademarks, or proprietary imagery',
      'Keep decorative gradients off data cards and primary controls',
    ],
  };
}

async function extractWithPlaywright(url) {
  let pw;
  try {
    pw = await import('playwright');
  } catch {
    return {
      missingPlaywright: true,
      installHint:
        'Playwright is optional and not installed yet. Run: npm install -D playwright && npx playwright install chromium',
    };
  }

  let browser;
  try {
    browser = await pw.chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    const rawStyles = await page.evaluate(() => {
      const bodyStyle = getComputedStyle(document.body);
      const h1 = document.querySelector('h1, h2');
      const hStyle = h1 ? getComputedStyle(h1) : bodyStyle;
      const btns = Array.from(document.querySelectorAll('button, a[class*="btn"], a[class*="button"]')).slice(0, 8);
      const cards = Array.from(document.querySelectorAll('section, article, [class*="card"], [class*="panel"]')).slice(0, 12);

      const surfaceColors = [];
      const borderColors = [];
      const radii = [];
      const shadows = [];

      for (const el of cards) {
        const st = getComputedStyle(el);
        if (st.backgroundColor && st.backgroundColor !== 'rgba(0, 0, 0, 0)') {
          surfaceColors.push(st.backgroundColor);
        }
        if (st.borderTopColor && st.borderTopWidth !== '0px') {
          borderColors.push(st.borderTopColor);
        }
        if (st.borderRadius && st.borderRadius !== '0px') {
          radii.push(st.borderRadius);
        }
        if (st.boxShadow && st.boxShadow !== 'none') {
          shadows.push(st.boxShadow);
        }
      }

      let accentColor = '';
      for (const b of btns) {
        const st = getComputedStyle(b);
        if (
          st.backgroundColor &&
          st.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
          st.backgroundColor !== bodyStyle.backgroundColor
        ) {
          accentColor = st.backgroundColor;
          break;
        }
      }

      return {
        backgroundColor: bodyStyle.backgroundColor,
        surfaceColors,
        textColors: [hStyle.color, bodyStyle.color],
        accentColor,
        borderColors,
        headingFont: hStyle.fontFamily,
        bodyFont: bodyStyle.fontFamily,
        headingTracking: hStyle.letterSpacing === 'normal' ? '-0.025em' : hStyle.letterSpacing,
        radii,
        shadows,
      };
    });
    return { rawStyles };
  } catch (err) {
    return {
      missingPlaywright: true,
      installHint: `Playwright extraction failed (${err.message}). Ensure Chromium is installed via: npx playwright install chromium`,
    };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

export async function learnFromUrl({
  url,
  slug,
  name,
  projectTypes,
  surfaceContext = 'app_ui',
  dataDir,
  extractorFn,
} = {}) {
  if (!url || !/^https?:\/\//i.test(url)) {
    throw new Error('learnFromUrl requires a valid http(s) URL');
  }
  if (!dataDir) {
    throw new Error('learnFromUrl requires dataDir');
  }

  let rawStyles;
  if (typeof extractorFn === 'function') {
    rawStyles = await extractorFn(url);
  } else {
    const extracted = await extractWithPlaywright(url);
    if (extracted.missingPlaywright) {
      return { ok: false, installHint: extracted.installHint };
    }
    rawStyles = extracted.rawStyles;
  }

  const grammar = normalizeExtractedStyles({
    rawStyles,
    slug,
    name,
    projectTypes,
    surfaceContext,
  });

  const outDir = path.join(dataDir, 'custom-grammars');
  fs.mkdirSync(outDir, { recursive: true });
  const savedPath = path.join(outDir, `${grammar.id}.json`);
  fs.writeFileSync(savedPath, JSON.stringify(grammar, null, 2) + '\n', 'utf8');

  return {
    ok: true,
    grammar,
    savedPath,
  };
}
