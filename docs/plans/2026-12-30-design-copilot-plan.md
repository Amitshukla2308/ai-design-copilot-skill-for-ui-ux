# Design Copilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `design-copilot`, an open-source Antigravity MCP App side-pane plugin and cross-agent UI/UX skill that presents three structurally distinct screen options, enables zero-jargon live customization via dials and zone swapping, exports `DESIGN.md` and `tokens.css`, checks for AI UI slop offline, and learns user taste across projects via CSS token deltas.

**Architecture:** A Node ESM package (`>=20`) that ships both an Antigravity plugin (`plugin.json` + `mcp_config.json` serving a bundled SEP-1865 `@modelcontextprotocol/ext-apps` side-pane UI at `ui://design-copilot/studio.html`) and a portable Agent Skill (`skills/design-copilot/SKILL.md` with a loopback browser fallback). Persistent user state (`taste-ledger.json`, active sessions, learned URL grammars) lives strictly outside git in `${PLUGIN_DATA}` (`~/.gemini/config/plugin_data/design-copilot/` or `~/.design-copilot/`).

**Tech Stack:** Node.js `>=20` (`node:test`, `node:http`, `node:crypto`), `@modelcontextprotocol/sdk`, `@modelcontextprotocol/ext-apps`, `zod`, `esbuild` (dev bundling into single-file HTML), optional `playwright` (lazy-loaded only for `learn_url`).

**Spec:** `docs/specs/2026-12-30-design-copilot-design.md`

## Global Constraints

- Node.js `>=20.0.0`, ESM (`"type": "module"`), zero external runtime network egress in core server, UI bundle, and tests.
- All pre-seeded grammars must be generated clean-room via `scripts/seed-grammars.mjs` using MIT/Apache-2.0 structural ratios and open web fonts (`Geist`, `Plus Jakarta Sans`, `Inter`, `Instrument Serif`, `Newsreader`, `JetBrains Mono`); zero `getdesign.md`-licensed content, zero Commons-Clause libraries, zero commercial icon keys.
- Every grammar must declare `surfaceContext` (`"app_ui"` or `"marketing_landing"`) so dashboards never inherit marketing hero gradients.
- No personal machine paths, usernames, or private project names anywhere in tracked repository files.
- No em dashes or en dashes in user-facing prose, documentation, or mentor notes.
- Loopback HTTP/SSE preview server must bind exclusively to `127.0.0.1` and require a 24-byte random hex `?key=` session token (or matching `HttpOnly; SameSite=Strict` cookie).

---

### Task 1: Project Scaffolding, Plugin Manifests & Clean-Room Seed Grammars

**Files:**
- Create: `package.json`
- Create: `LICENSE`
- Create: `THIRD_PARTY_NOTICES.md`
- Create: `.gitignore`
- Create: `plugin.json`
- Create: `mcp_config.json`
- Create: `assets/logo.svg`
- Create: `scripts/seed-grammars.mjs`
- Create: `server/grammars.mjs`
- Create: `skills/design-copilot/references/data/typography.csv`
- Create: `skills/design-copilot/references/data/palettes.csv`
- Create: `skills/design-copilot/references/data/products.csv`
- Create: `skills/design-copilot/references/taste-ledger.example.json`
- Test: `tests/grammars-and-manifests.test.mjs`

**Interfaces:**
- Consumes: none (foundation task)
- Produces:
  - `loadGrammars({ grammarsDir, customGrammarsDir? }) -> Promise<Array<Grammar>>` in `server/grammars.mjs`
  - `loadTypographyPairings(csvPath?) -> Array<{ id: string, label: string, category: string, fontDisplay: string, fontBody: string, trackingDisplay: string }>` in `server/grammars.mjs`
  - 10 clean-room JSON files in `skills/design-copilot/references/grammars/<id>.json`

- [ ] **Step 1: Create `package.json`, `.gitignore`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `plugin.json`, `mcp_config.json`, and `assets/logo.svg`, then install dependencies**

Write `package.json`:
```json
{
  "name": "ai-design-copilot-skill-for-ui-ux",
  "version": "0.1.0",
  "description": "Visual UI/UX design co-pilot MCP App plugin and skill with structural grammars, live dials, offline slop checking, and CSS-delta taste learning.",
  "license": "MIT",
  "type": "module",
  "engines": {
    "node": ">=20.0.0"
  },
  "scripts": {
    "seed": "node scripts/seed-grammars.mjs",
    "build:ui": "node scripts/build-ui.mjs",
    "test": "node --test tests/*.test.mjs",
    "install:local": "node scripts/install-local.mjs",
    "studio": "node scripts/standalone-studio.mjs"
  },
  "dependencies": {
    "@modelcontextprotocol/ext-apps": "^1.0.0",
    "@modelcontextprotocol/sdk": "^1.12.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "esbuild": "^0.25.0"
  },
  "optionalDependencies": {
    "playwright": "^1.51.0"
  }
}
```

Write `plugin.json`:
```json
{
  "name": "design-copilot",
  "displayName": "Design Copilot",
  "version": "0.1.0",
  "description": "Visual UI/UX co-pilot: pitch 3 distinct layout topologies with plain-English mentor notes, tune live dials in the side pane, and learn your taste over time.",
  "logo": "assets/logo.svg",
  "suggestedPrompts": [
    "Design a new analytics dashboard screen with 3 visual layout options in Design Copilot",
    "Open Design Copilot Studio to compare layout topologies and tune spacing and surface depth",
    "Run a Design Copilot anti-slop audit on our frontend components against DESIGN.md"
  ]
}
```

Write `mcp_config.json`:
```json
{
  "mcpServers": {
    "design_copilot": {
      "command": "node",
      "args": [
        "${PLUGIN_ROOT}/server/index.mjs",
        "--data-dir=${PLUGIN_DATA}"
      ]
    }
  }
}
```

Run `npm install --omit=optional` (keeping Playwright optional so core install stays fast and lean).

- [ ] **Step 2: Write the failing manifest and grammar test (`tests/grammars-and-manifests.test.mjs`)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGrammars, loadTypographyPairings } from '../server/grammars.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('plugin.json and mcp_config.json follow Antigravity plugin schema', () => {
  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));
  assert.equal(plugin.name, 'design-copilot');
  assert.equal(plugin.suggestedPrompts.length, 3);
  assert.ok(fs.existsSync(path.join(ROOT, plugin.logo)));

  const mcp = JSON.parse(fs.readFileSync(path.join(ROOT, 'mcp_config.json'), 'utf8'));
  assert.ok(mcp.mcpServers.design_copilot);
});

test('10 clean-room grammars load with app_ui vs marketing_landing split and open fonts', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  assert.equal(grammars.length, 10);
  const appCount = grammars.filter((g) => g.surfaceContext === 'app_ui').length;
  const mktCount = grammars.filter((g) => g.surfaceContext === 'marketing_landing').length;
  assert.equal(appCount, 7);
  assert.equal(mktCount, 3);

  for (const g of grammars) {
    assert.equal(g.whyItWorks.length, 2, `${g.id} needs 2-line mentor notes`);
    assert.ok(!/sohne|cereal|sf pro|getdesign\.md/i.test(JSON.stringify(g)), `${g.id} leaked proprietary/restricted token`);
    assert.ok(g.tokens.canvas && g.tokens.ink && g.tokens.accent);
  }

  const pairings = loadTypographyPairings();
  assert.ok(pairings.length >= 4);
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `node --test tests/grammars-and-manifests.test.mjs`
Expected: FAIL (`Cannot find module '../server/grammars.mjs'`).

- [ ] **Step 4: Implement `scripts/seed-grammars.mjs`, CSV reference data, `taste-ledger.example.json`, and `server/grammars.mjs`, then generate the 10 grammars**

Implement `scripts/seed-grammars.mjs` to deterministically write the 10 clean-room grammars (`precision-dark`, `clean-fintech`, `warm-marketplace`, `high-density-ops`, `stark-monochrome`, `keyboard-launcher`, `calm-workspace`, `tactile-consumer`, `editorial-paper`, `cinematic-stage`), write curated open-font `typography.csv`, `palettes.csv`, `products.csv`, and `taste-ledger.example.json`, and implement `loadGrammars` and `loadTypographyPairings` in `server/grammars.mjs`. Run `npm run seed`.

- [ ] **Step 5: Run test to verify it passes and commit**

Run: `node --test tests/grammars-and-manifests.test.mjs`
Expected: PASS.
Commit: `feat(seeds): scaffold plugin manifests and 10 clean-room MIT design grammars`

---

### Task 2: Dial Token Resolver & `DESIGN.md` / `tokens.css` Exporter

**Files:**
- Create: `server/exporter.mjs`
- Test: `tests/exporter.test.mjs`

**Interfaces:**
- Consumes: `Grammar` objects and `loadTypographyPairings()` from `server/grammars.mjs`
- Produces:
  - `DIAL_DEFAULTS`: `{ breathingRoom, cornerFeel, surfaceDepth, typePersonality, accentRestraint }`
  - `resolveTokens({ grammar, dials, surfaceContext? }) -> ResolvedTokens`
  - `renderTokensCss(resolvedTokens) -> string`
  - `renderDesignMd({ grammar, resolvedTokens, dials, topology, signatureHook?, hardVetoes? }) -> string`
  - `exportDesignArtifacts({ targetDir, grammar, dials, topology, signatureHook?, hardVetoes? }) -> { designMdPath: string, tokensCssPath: string, resolvedTokens: ResolvedTokens }`

- [ ] **Step 1: Write failing exporter tests (`tests/exporter.test.mjs`)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGrammars } from '../server/grammars.mjs';
import { resolveTokens, renderTokensCss, renderDesignMd, exportDesignArtifacts } from '../server/exporter.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('resolveTokens applies all 5 macro dials deterministically', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const fintech = grammars.find((g) => g.id === 'clean-fintech');

  const sharpDense = resolveTokens({
    grammar: fintech,
    dials: {
      breathingRoom: 'dense',
      cornerFeel: 'sharp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'editorial-serif-sans',
      accentRestraint: 'strict-signal',
    },
  });
  assert.equal(sharpDense.spacingMultiplier, 0.8);
  assert.equal(sharpDense.radiusMd, '4px');
  assert.equal(sharpDense.shadowMd, 'none');
  assert.match(sharpDense.fontDisplay, /Serif|Newsreader|Instrument/i);
});

test('exportDesignArtifacts writes valid DESIGN.md frontmatter + Banned list and tokens.css', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-export-'));
  const out = exportDesignArtifacts({
    targetDir: tmp,
    grammar: grammars[0],
    dials: grammars[0].dialsDefault,
    topology: 'split-workbench',
    signatureHook: 'Hovering any metric row x-rays line-item contributors inline',
    hardVetoes: ['No drop shadows on cards; use 1px hairline borders'],
  });

  const md = fs.readFileSync(out.designMdPath, 'utf8');
  const css = fs.readFileSync(out.tokensCssPath, 'utf8');
  assert.match(md, /^---\r?\nname:/);
  assert.match(md, /## Banned Patterns/);
  assert.match(md, /No drop shadows on cards/);
  assert.match(css, /--dc-canvas:/);
  assert.match(css, /--dc-radius-md:/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/exporter.test.mjs`
Expected: FAIL (`Cannot find module '../server/exporter.mjs'`).

- [ ] **Step 3: Implement `server/exporter.mjs`**

Map each dial stop (`breathingRoom`: `0.8 / 1.0 / 1.25`; `cornerFeel`: `2-4-6px / 6-8-12px / 12-16-22px`; `surfaceDepth`: `flat-hairlines / subtle-contrast / soft-shadows`; `typePersonality`: pairings from `loadTypographyPairings()`; `accentRestraint`: `strict-signal / balanced / expressive`) into normalized tokens, generate `:root` `--dc-*` CSS custom properties plus semantic utility aliases, and output a Google Labs `design.md`-compatible `DESIGN.md` with YAML frontmatter, layout topology contract, signature interaction spec, and combined grammar + global hard-veto Banned list.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `node --test tests/exporter.test.mjs`
Expected: PASS.
Commit: `feat(exporter): implement 5-dial token resolver and DESIGN.md/tokens.css exporter`

---

### Task 3: Taste Ledger Math, Affinity Ranking & 3x Veto State Machine

**Files:**
- Create: `server/ledger.mjs`
- Test: `tests/ledger.test.mjs`

**Interfaces:**
- Consumes: `Grammar` list from `server/grammars.mjs`
- Produces:
  - `loadLedger(dataDir) -> TasteLedger`
  - `saveLedger(dataDir, ledger) -> void`
  - `rankForProject({ ledger, grammars, projectType, surfaceContext? }) -> { recommended: [Grammar, Grammar], wildcard: Grammar, topTopologies: string[], hardVetoes: Array<{ id: string, rule: string }> }`
  - `computeTasteDelta({ sessionId, projectType, initialGrammar, finalGrammarId, finalDials, selectedTopology, rejectedGrammars? }) -> TasteDelta`
  - `recordLockOutcome({ dataDir, delta }) -> { ledger: TasteLedger, pendingVetoCandidate: null | { ruleId: string, label: string, rule: string, streak: number } }`
  - `confirmVeto({ dataDir, ruleId, accept }) -> TasteLedger`

- [ ] **Step 1: Write failing ledger tests (`tests/ledger.test.mjs`)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGrammars } from '../server/grammars.mjs';
import {
  loadLedger,
  rankForProject,
  computeTasteDelta,
  recordLockOutcome,
  confirmVeto,
} from '../server/ledger.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('rankForProject returns 2 domain matches + 1 distinct wildcard and respects surfaceContext', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-ledger-'));
  const ledger = loadLedger(tmp);
  const pick = rankForProject({ ledger, grammars, projectType: 'dashboard', surfaceContext: 'app_ui' });

  assert.equal(pick.recommended.length, 2);
  assert.ok(pick.wildcard);
  const ids = new Set([pick.recommended[0].id, pick.recommended[1].id, pick.wildcard.id]);
  assert.equal(ids.size, 3);
  assert.equal(pick.recommended[0].surfaceContext, 'app_ui');
});

test('3 consecutive shadow dial-outs surface a veto candidate without mutating hardVetoes until confirmed', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const softGrammar = {
    ...grammars[0],
    dialsDefault: { ...grammars[0].dialsDefault, surfaceDepth: 'soft-shadows' },
  };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-veto-'));

  let res;
  for (let i = 1; i <= 3; i++) {
    const delta = computeTasteDelta({
      sessionId: `s-${i}`,
      projectType: 'dashboard',
      initialGrammar: softGrammar,
      finalGrammarId: softGrammar.id,
      finalDials: { ...softGrammar.dialsDefault, surfaceDepth: 'flat-hairlines' },
      selectedTopology: 'split-workbench',
    });
    res = recordLockOutcome({ dataDir: tmp, delta });
    if (i < 3) assert.equal(res.pendingVetoCandidate, null);
  }

  assert.equal(res.pendingVetoCandidate.ruleId, 'no-drop-shadows');
  assert.equal(res.ledger.hardVetoes.length, 0, 'must wait for user confirmation');

  const updated = confirmVeto({ dataDir: tmp, ruleId: 'no-drop-shadows', accept: true });
  assert.equal(updated.hardVetoes.length, 1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/ledger.test.mjs`
Expected: FAIL (`Cannot find module '../server/ledger.mjs'`).

- [ ] **Step 3: Implement `server/ledger.mjs`**

Implement atomic JSON storage in `${dataDir}/taste-ledger.json`, exponential-decay (`0.85 * old + 1.0`) domain affinity updates for winning `grammar` and `topology`, exploration wildcard selection (picking a compatible grammar outside the top 2 with lowest `exposureCount` that violates zero `hardVetoes`), and streak tracking for dial-down rules (`no-drop-shadows`, `no-large-radii`, `strict-monochrome-surfaces`, `no-expressive-tints`) that triggers `pendingVetoCandidate` at streak `>= 3` across distinct `sessionId`s and only writes to `hardVetoes` when `confirmVeto(..., accept: true)` is called.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `node --test tests/ledger.test.mjs`
Expected: PASS.
Commit: `feat(ledger): add contextual affinity ranking and 3x confirmed hard-veto engine`

---

### Task 4: Deterministic Offline Anti-Slop Checker

**Files:**
- Create: `server/slop-checker.mjs`
- Test: `tests/slop-checker.test.mjs`

**Interfaces:**
- Consumes: optional `DESIGN.md` path and `hardVetoes` array from `server/ledger.mjs`
- Produces:
  - `checkSlop({ targetPath, designMdPath?, hardVetoes? }) -> { passed: boolean, scannedFiles: number, summary: { p0: number, p1: number, p2: number }, findings: Array<{ ruleId: string, severity: 'P0' | 'P1' | 'P2', file: string, line: number, message: string }> }`

- [ ] **Step 1: Write failing slop-checker tests (`tests/slop-checker.test.mjs`)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkSlop } from '../server/slop-checker.mjs';

test('checkSlop flags AI gradient tropes, ease-in entrances, raw hex leaks, and vetoed shadows', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-slop-'));
  fs.writeFileSync(path.join(tmp, 'tokens.css'), ':root { --dc-canvas: #ffffff; }\n');
  fs.writeFileSync(
    path.join(tmp, 'BadHero.tsx'),
    `export function BadHero() {
      return (
        <div className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 shadow-2xl transition-all ease-in duration-500">
          <div className="card shadow-xl"><div className="card shadow-lg" style={{ color: '#ff00ff' }}>Nested</div></div>
        </div>
      );
    }\n`
  );

  const report = checkSlop({
    targetPath: tmp,
    hardVetoes: [{ id: 'no-drop-shadows', rule: 'No drop shadows on cards' }],
  });

  assert.equal(report.passed, false);
  const rules = new Set(report.findings.map((f) => f.ruleId));
  assert.ok(rules.has('ai-purple-gradient'));
  assert.ok(rules.has('ease-in-transition'));
  assert.ok(rules.has('nested-shadow-cards'));
  assert.ok(rules.has('hardcoded-color-bypass'));
  assert.ok(rules.has('veto-no-drop-shadows'));
});

test('checkSlop passes clean token-driven component', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-clean-'));
  fs.writeFileSync(path.join(tmp, 'tokens.css'), ':root { --dc-canvas: #ffffff; --dc-ink: #0d253d; }\n');
  fs.writeFileSync(
    path.join(tmp, 'CleanCard.tsx'),
    `export function CleanCard() {
      return (
        <section className="border border-[var(--dc-hairline)] bg-[var(--dc-surface-1)] transition-opacity duration-150 ease-out">
          <button className="focus-visible:outline focus-visible:outline-2">Inspect</button>
        </section>
      );
    }\n`
  );

  const report = checkSlop({ targetPath: tmp });
  assert.equal(report.passed, true);
  assert.equal(report.summary.p0, 0);
  assert.equal(report.summary.p1, 0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/slop-checker.test.mjs`
Expected: FAIL (`Cannot find module '../server/slop-checker.mjs'`).

- [ ] **Step 3: Implement `server/slop-checker.mjs`**

Recursively scan `.tsx`, `.jsx`, `.html`, `.vue`, `.svelte`, and `.css` files (ignoring `node_modules`, `.git`, `dist`, `build`, `/prototypes/`), skipping `tokens.css` for raw-hex checks, and deterministically evaluate 10 core anti-slop rules (`ai-purple-gradient`, `nested-shadow-cards`, `ease-in-transition`, `slow-ui-transition`, `hardcoded-color-bypass`, `excessive-font-families`, `duplicate-hero-primary-cta`, `lorem-ipsum-placeholder`, `missing-tabular-nums-on-kpi`, plus active `hardVetoes`). `passed` is `true` when `p0 === 0 && p1 === 0`.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `node --test tests/slop-checker.test.mjs`
Expected: PASS.
Commit: `feat(slop-checker): implement deterministic offline anti-slop scanner`

---

### Task 5: Optional Playwright URL Learner

**Files:**
- Create: `server/url-learner.mjs`
- Test: `tests/url-learner.test.mjs`

**Interfaces:**
- Consumes: `Grammar` schema from `server/grammars.mjs`
- Produces:
  - `normalizeExtractedStyles({ rawStyles, slug, name?, projectTypes?, surfaceContext? }) -> Grammar`
  - `learnFromUrl({ url, slug, name?, projectTypes?, surfaceContext?, dataDir, extractorFn? }) -> Promise<{ ok: boolean, grammar?: Grammar, savedPath?: string, installHint?: string }>`

- [ ] **Step 1: Write failing URL-learner tests (`tests/url-learner.test.mjs`)**

```js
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/url-learner.test.mjs`
Expected: FAIL (`Cannot find module '../server/url-learner.mjs'`).

- [ ] **Step 3: Implement `server/url-learner.mjs`**

Implement RGB-to-hex normalization, proprietary font replacement to open web-font equivalents, automatic plain-English 2-line `whyItWorks` synthesis based on measured contrast/border/shadow ratios, brand-string stripping, and lazy `import('playwright')` with graceful `{ ok: false, installHint: 'Install Playwright Chromium once: npm i -D playwright && npx playwright install chromium' }` fallback when Playwright is not installed.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `node --test tests/url-learner.test.mjs`
Expected: PASS.
Commit: `feat(url-learner): add brand-stripping token normalizer and lazy Playwright extractor`

---

### Task 6: Authenticated `127.0.0.1` SSE Bridge & MCP App Server

**Files:**
- Create: `server/bridge.mjs`
- Create: `server/index.mjs`
- Test: `tests/server-tools.test.mjs`

**Interfaces:**
- Consumes: `loadGrammars`, `loadTypographyPairings` (`server/grammars.mjs`), `resolveTokens`, `exportDesignArtifacts` (`server/exporter.mjs`), `loadLedger`, `rankForProject`, `computeTasteDelta`, `recordLockOutcome`, `confirmVeto` (`server/ledger.mjs`), `checkSlop` (`server/slop-checker.mjs`), `learnFromUrl` (`server/url-learner.mjs`)
- Produces:
  - `createStudioRuntime({ dataDir, pluginRoot })` exposing testable tool handlers (`getTasteProfile`, `openStudio`, `checkSlopTool`, `learnUrlTool`, `appGetSession`, `appUpdateDials`, `appLockDesign`, `appConfirmVeto`) and authenticated `127.0.0.1` HTTP/SSE server (`getBridgeInfo() -> { port, key, previewUrl, sseUrl }`)
  - CLI entrypoint in `server/index.mjs` connecting `@modelcontextprotocol/sdk` `StdioServerTransport` and serving `ui://design-copilot/studio.html` (`mimeType: "text/html;profile=mcp-app"`) with `aux_pane` and `global` entrypoints

- [ ] **Step 1: Write failing MCP runtime & loopback bridge security tests (`tests/server-tools.test.mjs`)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStudioRuntime } from '../server/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('studio runtime handles empty {} open_studio, enforces ?key= on 127.0.0.1 bridge, and locks design end-to-end', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-runtime-'));
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-repo-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  t.after(() => runtime.close());

  const defaultOpen = await runtime.openStudio({});
  assert.ok(defaultOpen.structuredContent.sessionId);
  assert.equal(defaultOpen.structuredContent.options.length, 3);

  const bridge = runtime.getBridgeInfo();
  assert.match(bridge.previewUrl, /^http:\/\/127\.0\.0\.1:\d+\/\?key=[a-f0-9]{48}/);

  const unauth = await fetch(`http://127.0.0.1:${bridge.port}/api/session`);
  assert.equal(unauth.status, 401);

  const authed = await fetch(`http://127.0.0.1:${bridge.port}/api/session?key=${bridge.key}`);
  assert.equal(authed.status, 200);

  const customSession = await runtime.openStudio({
    title: 'Payment Health Monitor',
    projectType: 'fintech',
    repoPath: repoDir,
  });
  const sid = customSession.structuredContent.sessionId;

  await runtime.appUpdateDials({
    sessionId: sid,
    selectedOptionId: 'opt-b',
    activeGrammarId: 'clean-fintech',
    dials: {
      breathingRoom: 'airy',
      cornerFeel: 'crisp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal',
    },
    zoneVariants: { header: 'v2' },
  });

  const locked = await runtime.appLockDesign({ sessionId: sid });
  assert.ok(fs.existsSync(locked.structuredContent.designMdPath));
  assert.ok(fs.existsSync(locked.structuredContent.tokensCssPath));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/server-tools.test.mjs`
Expected: FAIL (`Cannot find module '../server/index.mjs'`).

- [ ] **Step 3: Implement `server/bridge.mjs` and `server/index.mjs`**

Implement:
1. `server/bridge.mjs`: Binds exclusively to `127.0.0.1:0` (ephemeral port), generates a 24-byte random hex `key`, validates `?key=` or `dc_key` `HttpOnly; SameSite=Strict` cookie + loopback `Origin`, serves `/api/session`, `/api/events` (SSE live stream of CSS custom properties and `zoneVariants` for `/prototypes/<slug>` React routes and browser pop-outs), `/api/update`, `/api/lock`, and `/` (`studio.html` standalone mode).
2. `server/index.mjs`: Registers `ui://design-copilot/studio.html` (`text/html;profile=mcp-app`, `_meta.ui.prefersBorder: false`, `_meta["com.google.antigravity/ui"].entrypoints` for `aux_pane` with `hideFloatingComposer: true` and `global`), generates starter domain-realistic 3-topology demo options when `open_studio` is called with `{}` or minimal inputs, caps `CallToolResult` payloads well below 1 MiB (fetching full HTML previews via `app_get_session`), and connects stdio when invoked as entrypoint.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `node --test tests/server-tools.test.mjs`
Expected: PASS.
Commit: `feat(server): implement MCP App server, tool handlers, and authenticated 127.0.0.1 SSE bridge`

---

### Task 7: Single-File Side-Pane MCP App (`studio.html`) & Standalone CLI Runner

**Files:**
- Create: `ui/src/styles.css`
- Create: `ui/src/studio.ts`
- Create: `ui/src/main.ts`
- Create: `scripts/build-ui.mjs`
- Create: `scripts/standalone-studio.mjs`
- Test: `tests/ui-bundle.test.mjs`

**Interfaces:**
- Consumes: `@modelcontextprotocol/ext-apps` (`App`, `applyDocumentTheme`, `applyHostStyleVariables`), app-only MCP tools (`app_get_session`, `app_update_dials`, `app_lock_design`, `app_confirm_veto`) or `/api/*` loopback fallback endpoints in `server/bridge.mjs`
- Produces:
  - `ui/dist/studio.html` (single self-contained HTML file `< 10 MiB`, zero external `<script src="http...">` or `<link href="http...">` tags)
  - `scripts/standalone-studio.mjs` (CLI launcher for Claude Code / Codex / DSH / Cursor users)

- [ ] **Step 1: Write failing UI bundle test (`tests/ui-bundle.test.mjs`)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_HTML = path.join(ROOT, 'ui/dist/studio.html');

test('build-ui produces a single self-contained HTML bundle under 10 MiB with zero external CDN URLs', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-ui.mjs')], { cwd: ROOT });
  assert.ok(fs.existsSync(DIST_HTML));

  const stat = fs.statSync(DIST_HTML);
  assert.ok(stat.size > 5000 && stat.size < 10 * 1024 * 1024);

  const html = fs.readFileSync(DIST_HTML, 'utf8');
  assert.ok(!/<script[^>]+src=["']https?:\/\//i.test(html), 'must not load external scripts');
  assert.ok(!/<link[^>]+href=["']https?:\/\//i.test(html), 'must not load external stylesheets');
  assert.match(html, /proto-picker/, 'includes floating dark-glass variant picker chrome');
  assert.match(html, /Breathing Room/, 'includes plain-English macro dials');
  assert.match(html, /Lock & Build/, 'includes Stage 3 lock action');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/ui-bundle.test.mjs`
Expected: FAIL (`Cannot find module .../scripts/build-ui.mjs`).

- [ ] **Step 3: Build `ui/src/*`, `scripts/build-ui.mjs`, and `scripts/standalone-studio.mjs`**

Implement:
- `ui/src/styles.css`: Uses Antigravity host theme variables (`--color-background-primary`, `--color-text-primary`, `--color-border-primary`, `--font-sans` with clean light/dark fallbacks) plus Emil Kowalski's exact floating dark-glass `.proto-picker` bottom pill switcher.
- `ui/src/studio.ts`:
  - **Stage 1 Tournament Bar & Preview Frame:** Side-by-side or single-stage toggle across the 3 topological options, isolated sandboxed `<iframe srcdoc="...">` rendering real interactive screen HTML with live `--dc-*` CSS variables, floating dark-glass switcher (`1`/`2`/`3` keyboard shortcuts + replay motion `R`), and the crisp 2-line plain-English **"Why this works"** mentor card.
  - **Stage 2 Granular Studio Drawer:** 1-click Grammar Swapper (apply any of the 10+ grammars onto the chosen layout topology), the 5 plain-English Macro Dials (`Breathing Room`, `Corner Feel`, `Surface Depth`, `Type Personality`, `Accent Restraint`), Component-Zone Cycler chips (`header`, `hero-metric`, `data-row`, `action-bar`), and "Open Full Preview" button (`com.google.antigravity/toggle-aux-pane` `browserView` with fallback to `app.openLink()`).
  - **Stage 3 Lock & Veto Banner:** Calls `app_lock_design`; if `pendingVetoCandidate` is returned (3x streak), renders a 1-click *"Make this a global rule?"* banner (`Yes, Ban Globally` / `Not Global`), then invokes `app.sendMessage()` (when `hostCapabilities.message` exists) with the exact locked paths and summary so the agent immediately begins Stage 3 code + slop audit. In global view or standalone browser mode (`!hostCapabilities.message`), shows saved file paths and a 1-click "Copy Build Prompt" confirmation.
- `ui/src/main.ts`: Registers `ontoolinput`, `ontoolresult`, and `onhostcontextchanged` BEFORE `await app.connect()` (falling back cleanly to `/api/*` fetch + SSE when opened directly in a standalone browser tab via `?key=`).
- `scripts/build-ui.mjs`: Runs `esbuild` (`bundle: true`, `format: 'iife'`, `minify: true`) and inlines CSS + JS into `ui/dist/studio.html`.
- `scripts/standalone-studio.mjs`: Launches `createStudioRuntime` for non-Antigravity CLI users and prints the authenticated `http://127.0.0.1:<port>/?key=...` URL.

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `node --test tests/ui-bundle.test.mjs`
Expected: PASS.
Commit: `feat(ui): build single-file MCP App side-pane studio and standalone CLI launcher`

---

### Task 8: `SKILL.md`, Reference Guides, Local Plugin Installer & Repo Hygiene Gate

**Files:**
- Create: `skills/design-copilot/SKILL.md`
- Create: `skills/design-copilot/references/craft-floor.md`
- Create: `skills/design-copilot/references/topologies.md`
- Create: `skills/design-copilot/references/picker-harness.md`
- Create: `scripts/install-local.mjs`
- Create: `tests/security-hygiene.test.mjs`
- Modify: `README.md`

**Interfaces:**
- Consumes: All MCP tools in `server/index.mjs` and built `ui/dist/studio.html`
- Produces:
  - Complete `skills/design-copilot/SKILL.md` (<140 lines, progressive disclosure to `references/`)
  - `node scripts/install-local.mjs` installing the plugin cleanly to `~/.gemini/config/plugins/design-copilot/`
  - Full repository security, license, zero-egress, and PII hygiene test suite

- [ ] **Step 1: Write failing security & skill hygiene test (`tests/security-hygiene.test.mjs`)**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('SKILL.md and references exist, stay concise, and pass zero-egress / zero-PII / no-em-dash scan', () => {
  const skillPath = path.join(ROOT, 'skills/design-copilot/SKILL.md');
  assert.ok(fs.existsSync(skillPath));
  const skillLines = fs.readFileSync(skillPath, 'utf8').split(/\r?\n/);
  assert.ok(skillLines.length <= 145, `SKILL.md too long: ${skillLines.length} lines`);

  for (const ref of ['craft-floor.md', 'topologies.md', 'picker-harness.md']) {
    assert.ok(fs.existsSync(path.join(ROOT, 'skills/design-copilot/references', ref)), `missing ${ref}`);
  }

  const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);

  for (const rel of tracked) {
    if (rel.endsWith('.png') || rel.endsWith('.webp')) continue;
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/.test(content), `bidi/zero-width char in ${rel}`);
    if (rel !== 'tests/security-hygiene.test.mjs') {
      assert.ok(!/[A-Za-z]:[\\/]Users[\\/][A-Za-z0-9._-]+|\/Users\/[A-Za-z0-9._-]+\//i.test(content), `hardcoded user home path leaked in ${rel}`);
    }
    assert.ok(!/impeccable\.style\/api\/roll|ShitUI|RareUI|@central-icons-react/i.test(content), `banned upstream ref in ${rel}`);
    if (rel.endsWith('.md') && !rel.startsWith('docs/plans/')) {
      assert.ok(!/[\u2013\u2014]/.test(content), `en/em dash found in ${rel}`);
    }
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/security-hygiene.test.mjs`
Expected: FAIL (`skills/design-copilot/SKILL.md` missing).

- [ ] **Step 3: Author `SKILL.md`, `references/{craft-floor.md,topologies.md,picker-harness.md}`, `scripts/install-local.mjs`, and `README.md`**

Author:
1. `skills/design-copilot/SKILL.md`: Crisp <140-line operating manual enforcing trigger boundaries (auto-launch on new apps/screens/redesigns/`/design-copilot`; direct build on small fixes), Dual-mode execution (`open_studio` standalone previews vs `/prototypes/<slug>` React SSE route), mandatory 3-topology + 3-signature-hook divergence, waiting for **Lock & Build**, promoting and cleaning up `/prototypes/<slug>`, and running `check_slop` + visual browser critique before completion.
2. `references/craft-floor.md`: Commercial-safe library router (`shadcn/ui`, `base-ui`, `Radix`, `Sonner`, `Vaul`, `cmdk`, `NumberFlow`, `Magic UI`, `Virtuoso`, `Liveline`/`recharts`, `dnd-kit`, `cva`), One-Standout Rule, `ease-out` sub-300ms motion curves, mobile-native checklist (`100dvh`, `16px` inputs, `44px` tap targets), and `break-ui` worst-case data checks.
3. `references/topologies.md`: Detailed blueprint for the 6 layout topologies and how to pair each with a real-data signature hook.
4. `references/picker-harness.md`: The 20-line React `/prototypes/<slug>` SSE client snippet that binds `--dc-*` CSS custom properties and `data-dc-zone` variants live to the side pane.
5. `scripts/install-local.mjs`: Copies/syncs the built plugin bundle (`plugin.json`, `mcp_config.json`, `assets/`, `server/`, `ui/dist/`, `skills/`, `node_modules/` or self-contained server bundle) into `~/.gemini/config/plugins/design-copilot/` and optionally triggers Antigravity's `RefreshMcpServers` loopback RPC when `ANTIGRAVITY_LS_ADDRESS` is set.
6. `README.md`: Clear open-source documentation covering architecture, Antigravity 1-command local install, CLI agent fallback (`npx skills add` + `npm run studio`), the 10 clean-room grammars, and third-party credits.

- [ ] **Step 4: Run the full test suite, install locally, verify plugin inventory, and commit**

Run:
```bash
npm run build:ui
npm test
npm run install:local
```
Expected: All `node --test` suites PASS with 0 failures, and `~/.gemini/config/plugins/design-copilot/plugin.json` + `ui/dist/studio.html` verify cleanly on disk and in Antigravity's plugin inventory.
Commit: `feat(skill): add design-copilot skill, references, installer, and OSS documentation`
