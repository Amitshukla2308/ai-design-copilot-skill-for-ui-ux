import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { normalizeExtractedStyles, learnFromUrl } from '../server/url-learner.mjs';

test('normalizeExtractedStyles strips brand names/URLs and maps open font fallbacks', () => {
  const grammar = normalizeExtractedStyles({
    slug: 'calm-fintech-custom',
    name: 'Calm Fintech Custom',
    projectTypes: ['fintech', 'dashboard'],
    surfaceContext: 'app_ui',
    rawStyles: {
      pageTitle: 'AcmePay - Best Payments',
      url: 'https://acmepay.example.com',
      backgroundColor: 'rgb(250, 250, 249)',
      surfaceColors: ['rgb(255, 255, 255)', 'rgb(244, 244, 245)'],
      textColors: ['rgb(24, 24, 27)', 'rgb(113, 113, 122)'],
      accentColor: 'rgb(37, 99, 235)',
      borderColors: ['rgba(24, 24, 27, 0.08)'],
      headingFont: 'Sohne, Helvetica, sans-serif',
      bodyFont: 'Inter, sans-serif',
      headingTracking: '-0.03em',
      radii: ['6px', '8px', '12px'],
      shadows: ['none'],
    },
  });

  assert.equal(grammar.id, 'calm-fintech-custom');
  assert.ok(!/AcmePay|acmepay|Sohne/i.test(JSON.stringify(grammar)));
  assert.equal(grammar.whyItWorks.length, 2);
  assert.equal(grammar.tokens.canvas, '#fafaf9');
  assert.equal(grammar.tokens.accent, '#2563eb');
});

test('learnFromUrl writes custom grammar JSON via injected extractor without network in tests', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-learn-'));
  const res = await learnFromUrl({
    url: 'https://reference.example',
    slug: 'studio-ref',
    dataDir: tmp,
    extractorFn: async () => ({
      backgroundColor: '#0b0c0e',
      surfaceColors: ['#14161a', '#1c1f26'],
      textColors: ['#f3f4f6', '#9ca3af'],
      accentColor: '#3b82f6',
      borderColors: ['rgba(255,255,255,0.08)'],
      headingFont: 'Geist, sans-serif',
      bodyFont: 'Inter, sans-serif',
      headingTracking: '-0.025em',
      radii: ['4px', '6px', '10px'],
      shadows: ['none'],
    }),
  });

  assert.equal(res.ok, true);
  assert.ok(fs.existsSync(res.savedPath));
  assert.equal(res.grammar.tokens.polarity, 'dark');
});
