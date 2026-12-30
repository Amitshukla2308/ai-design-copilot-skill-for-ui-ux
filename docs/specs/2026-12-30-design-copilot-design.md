# Design Copilot Architecture Specification

Date: 2026-12-30
Status: Draft for Review
Target Repository: `ai-design-copilot-skill-for-ui-ux`

## 1. Problem Statement and Goals

AI coding agents default to generic UI output because token prediction converges on common public boilerplate, RLHF favors adding decorative clutter over subtraction, and text-space code generation lacks spatial feedback. Meanwhile, builders with strong product sense often recognize high-craft design immediately when they see it, yet lack the CSS and typography vocabulary to prompt for it in words.

`design-copilot` solves both problems by turning UI creation into a three-stage visual workflow packaged as a native Antigravity MCP App plugin (with a standalone loopback browser fallback for CLI coding agents such as Claude Code, Codex, Cursor, and DeepSeek Harness):

1. **Visual options before production code:** On new apps, new pages, major section redesigns, or explicit `/design-copilot` calls, the agent presents three working options built with real domain copy rather than jumping straight into production UI files.
2. **Orthogonal divergence:** Options diverge on layout topology and a product-data signature interaction, paired with brand-stripped structural design grammars distilled from world-class human-designed software.
3. **Zero-jargon granular customization:** Users adjust plain-English macro dials, swap structural grammars across layouts in one click, and cycle component-zone variants inside Antigravity's side pane (`aux_pane`), live-syncing either an embedded preview or a temporary `/prototypes/<slug>` route inside an active React dev server.
4. **Math-based taste learning:** Locking a design exports `DESIGN.md` and `tokens.css` to the project and records the CSS token and topology delta into a local `taste-ledger.json` stored outside git. Soft domain affinities update automatically, while permanent global vetoes require three repeated rejections plus a one-click confirmation.

## 2. Trigger Boundaries and Operating Modes

### Trigger Rules (`SKILL.md`)

- **Auto-trigger picker (3-stage flow):** New frontend project, new screen or page, major section redesign, or explicit `/design-copilot` invocation.
- **Skip picker (direct build):** Bugfixes, small layout tweaks, single-field additions, or copy updates. In direct-build mode, the agent still obeys the project's `DESIGN.md`, `craft-floor.md` component routing, and `check_slop` verification.

### Project Modes (Dual Mode)

| Mode | Condition | Preview Surface | What Varies Across the 3 Options |
| :--- | :--- | :--- | :--- |
| **Scratch / Greenfield** | No existing frontend dev server or no house `DESIGN.md` / token theme | Self-contained interactive HTML previews inside the Antigravity side pane, plus `http://127.0.0.1:<port>/?key=<token>` for full-tab browser viewing | Layout Topology + Signature Hook + Design Grammar (2 affinity-ranked grammars + 1 wildcard) |
| **Existing Repo** | Existing React / Next.js / Vite app with house tokens (`DESIGN.md`, `tokens.css`, or Tailwind theme) | Temporary isolated route (`/prototypes/<slug>`) in the app's dev server linked via a 20-line loopback SSE listener to the Antigravity side-pane controls | Layout Topology + Signature Hook only; house color and typography tokens stay locked unless the user unlocks Grammar Swap in the side pane |

When a winner is locked in Existing Repo mode, the agent promotes the winning implementation into production routes and deletes `/prototypes/<slug>` before finishing.

## 3. Repository Structure and Open-Source Hygiene

The repository serves both as a ready-to-clone Antigravity plugin (`plugin.json` + `mcp_config.json`) and a standard Agent Skills bundle (`skills/design-copilot/SKILL.md`).

```text
ai-design-copilot-skill-for-ui-ux/
├── LICENSE                              # MIT License
├── THIRD_PARTY_NOTICES.md               # MIT & Apache-2.0 attributions
├── README.md                            # Setup guide for Antigravity and CLI agents
├── package.json                         # Zero-runtime-bloat scripts: build:ui, test, install:local
├── plugin.json                          # Antigravity plugin manifest
├── mcp_config.json                      # Registers design_copilot MCP server
├── assets/
│   └── logo.svg                         # Square high-contrast SVG mark with 10% safe margin
├── scripts/
│   ├── build-ui.mjs                     # Bundles ui/src with @modelcontextprotocol/ext-apps into ui/dist/studio.html
│   ├── seed-grammars.mjs                # Reproducible clean-room MIT grammar generator & verifier
│   ├── install-local.mjs                # Installs/updates ~/.gemini/config/plugins/design-copilot
│   └── standalone-studio.mjs            # Browser-tab studio launcher for non-Antigravity CLI agents
├── server/
│   ├── index.mjs                        # MCP server + loopback preview & SSE sync bridge
│   ├── ledger.mjs                       # Taste ledger I/O, delta math, affinity ranking, 3x veto state machine
│   ├── exporter.mjs                     # Generates DESIGN.md (YAML + rationale + Banned rules) and tokens.css
│   ├── slop-checker.mjs                 # Deterministic offline anti-slop AST/pattern linter
│   └── url-learner.mjs                  # Optional Playwright URL token extractor -> brand-stripped grammar
├── ui/
│   ├── src/
│   │   ├── main.ts                      # MCP App lifecycle, host theme sync, SSE fallback client
│   │   ├── studio.ts                    # Tournament view, mentor cards, dials, grammar swapper, zone cycler
│   │   └── styles.css                   # Host-variable themed UI + dark-glass floating switcher chrome
│   └── dist/
│       └── studio.html                  # Built single-file MCP App resource (<10 MiB, zero external CDNs)
├── skills/
│   └── design-copilot/
│       ├── SKILL.md                     # Core 3-stage agent instructions
│       └── references/
│           ├── craft-floor.md           # Approved MIT/Apache component registries, motion rules, mobile & stress checks
│           ├── topologies.md            # 6 structural page frames + signature-hook pairing guide
│           ├── picker-harness.md        # Floating dark-glass switcher spec + 20-line React SSE bridge snippet
│           ├── grammars/                # 10 brand-stripped JSON + rationale packs
│           ├── data/                    # Curated offline CSV tables (font pairings, color palettes, product defaults)
│           └── taste-ledger.example.json
├── docs/
│   └── specs/
│       └── 2026-12-30-design-copilot-design.md
└── tests/
    ├── ledger.test.mjs
    ├── exporter.test.mjs
    ├── slop-checker.test.mjs
    ├── server-tools.test.mjs
    └── security-hygiene.test.mjs
```

### Privacy, Security, and Licensing Rules

1. **Zero network egress:** Neither the MCP server, the bundled `studio.html`, nor `SKILL.md` makes outbound internet requests. The only tool that touches an external URL is `learn_url`, and only when a user explicitly supplies a target URL to inspect locally with Playwright.
2. **User state isolated from git:** Runtime user data (`taste-ledger.json`, active studio sessions, and custom learned grammars) lives in `${PLUGIN_DATA}` (`~/.gemini/config/plugin_data/design-copilot/` on Antigravity, or `~/.design-copilot/` in standalone CLI mode). No personal machine paths or personal preferences are stored inside the repository.
3. **Permissive commercial-safe dependencies and clean-room seeds only:** All adapted upstream patterns come strictly from pure MIT or Apache-2.0 files (`emilkowalski/skills`, pure-MIT `version: alpha` structural ratios from `VoltAgent/awesome-design-md`, `google-labs-code/design.md`, `tyfarrago-hub/taste` `ui-ux-pro-max` open font/palette tables, and `arvindrk/extract-design-system`), documented in `THIRD_PARTY_NOTICES.md`. Any upstream file carrying a secondary `getdesign.md License` header is strictly excluded, as are component libraries with Commons Clause restrictions or mandatory paid icon license keys. Proprietary fonts (`Söhne`, `SF Pro`, `Cereal`) and trademarked brand palettes are replaced with open web fonts (`Geist`, `Plus Jakarta Sans`, `Inter`, `Instrument Serif`, `JetBrains Mono`) and neutral semantic palettes via `scripts/seed-grammars.mjs`.
4. **Loopback authentication:** Whenever `server/index.mjs` binds an ephemeral `127.0.0.1` HTTP/SSE port for live React route syncing or browser pop-out, every HTTP and SSE request requires a per-session 24-byte random hex `?key=` token (exchanged for an `HttpOnly; SameSite=Strict` loopback cookie) and strict `Origin` checks so arbitrary browser tabs cannot read previews or mutate files.

## 4. Orthogonal Design Primitives

### 4.1 Ten Pre-Seeded Brand-Neutral Design Grammars (`references/grammars/*.json`)

Each grammar stores clean-room MIT structural math, open web-font pairings, and plain-English mentor notes without brand logos, proprietary font names, or `getdesign.md`-licensed material. Every grammar explicitly declares `surfaceContext` (`"app_ui"` vs `"marketing_landing"`) plus optional `contextOverrides` so product dashboards and operational screens never inherit marketing-page hero gradients or oversized landing spacing:

| Grammar Slug | Default Context | Clean-Room Provenance & Structural Signature | Best-Fit Project Types |
| :--- | :--- | :--- | :--- |
| `precision-dark` | `app_ui` | Pure-MIT issue-tracker proportions (`#0a0b0d` canvas, 4-step charcoal elevation, `1px` 8%-white hairlines, `-0.03em` `Geist`/`Inter` display tracking, single chromatic focus/CTA signal) | `developer_tool`, `ai_tool`, `dashboard` |
| `clean-fintech` | `app_ui` | Pure-MIT payment-console proportions (`#ffffff` / `#f6f9fc` surfaces, deep navy ink `#0d253d`, `tabular-nums`, `Plus Jakarta Sans` + `Inter`, `#e3e8ee` hairlines, zero hero mesh gradients in `app_ui`) | `fintech`, `dashboard`, `saas_landing` |
| `warm-marketplace` | `app_ui` | Pure-MIT hospitality/listing proportions (warm stone/paper ground, cream and white elevated cards, 24px-32px rhythm, neutral semantic accent replacing trademarked brand reds) | `marketplace`, `consumer_web`, `real_estate` |
| `high-density-ops` | `app_ui` | Clean-room synthesis from pure-MIT banking consoles (`mercury`/`wise`) + open token scales (tight 4px/8px grid, slate-on-bone contrast, compact 32px controls, semantic status-only color) | `dashboard`, `internal_tool`, `trading_analytics` |
| `stark-monochrome` | `app_ui` | Pure-MIT edge-platform proportions (black and paper-white contrast, `Geist` sans + `JetBrains Mono` metadata, `1px` drafting-grid rules, zero drop shadows or hero meshes in `app_ui`) | `developer_tool`, `saas_landing`, `docs` |
| `keyboard-launcher` | `app_ui` | Pure-MIT desktop-launcher proportions (translucent dark surface ladder, crisp `kbd` shortcut chips, command-first focal bar, sub-180ms `ease-out` micro-transitions) | `ai_tool`, `developer_tool`, `productivity` |
| `calm-workspace` | `app_ui` | Clean-room paper-workspace math (warm `#fbfbfa` paper canvas, low-contrast `#e8e7e3` stone dividers, `65ch` reading measure, quiet tonal hover fills; excludes marketing-page navy banners) | `productivity`, `docs`, `knowledge_app` |
| `tactile-consumer` | `marketing_landing` | Pure-MIT hardware-showcase proportions (optical radii `14px-20px`, subtle ambient elevation, >=40% negative space floor, high-confidence display scale) | `consumer_web`, `mobile_app`, `marketing` |
| `editorial-paper` | `marketing_landing` | Clean-room research-journal math + `ui-ux-pro-max` serif+sans pairing (warm ivory `#faf9f5` ground, `Instrument Serif` / `Newsreader` headlines + `Inter` body, crisp ink rules) | `ai_tool`, `editorial`, `saas_landing` |
| `cinematic-stage` | `marketing_landing` | Pure-MIT creative-showcase proportions (alternating dark-stage showcase bands and paper-white reading bands, pure high-contrast pill CTAs, media-forward framing) | `creative_tool`, `marketing`, `portfolio` |

Each grammar JSON follows a normalized token schema:

```json
{
  "id": "clean-fintech",
  "name": "Clean Fintech",
  "surfaceContext": "app_ui",
  "provenance": "Clean-room structural distillation (MIT) with open Plus Jakarta Sans + Inter + JetBrains Mono stack",
  "summary": "Crisp white and cool-slate surfaces with deep navy ink, hairline borders, and tabular numbers that keep financial or metric-dense screens calm.",
  "whyItWorks": [
    "Replaces heavy gray shadows with 1px cool-slate hairlines so dense cards and tables never blur together.",
    "Reserves saturated color for one primary action and live status signals while keeping 90% of the screen calm ink-on-paper."
  ],
  "affinities": ["fintech", "dashboard", "saas_landing"],
  "tokens": {
    "canvas": "#ffffff",
    "surface1": "#f6f9fc",
    "surface2": "#eef3f8",
    "surface3": "#e3e8ee",
    "ink": "#0d253d",
    "inkSecondary": "#33475b",
    "inkMuted": "#64748d",
    "hairline": "rgba(13, 37, 61, 0.10)",
    "accent": "#4f46e5",
    "accentForeground": "#ffffff",
    "success": "#15803d",
    "warning": "#b45309",
    "danger": "#be123c",
    "fontDisplay": "'Plus Jakarta Sans', system-ui, sans-serif",
    "fontBody": "'Inter', system-ui, sans-serif",
    "fontMono": "'JetBrains Mono', monospace",
    "displayTracking": "-0.025em",
    "displayWeight": "600",
    "radiusSm": "6px",
    "radiusMd": "8px",
    "radiusLg": "12px",
    "spacingUnit": "8px",
    "spacingMultiplier": 1.0,
    "elevationStyle": "flat-hairlines",
    "shadowSm": "none",
    "shadowMd": "0 1px 2px rgba(13, 37, 61, 0.05)",
    "whitespaceFloorPct": 38
  },
  "dialsDefault": {
    "breathingRoom": "balanced",
    "cornerFeel": "crisp",
    "surfaceDepth": "flat-hairlines",
    "typePersonality": "precision-tech",
    "accentRestraint": "strict-signal"
  },
  "banned": [
    "No purple-to-blue decorative background gradients",
    "No nested cards with drop shadows",
    "Maximum 1 filled primary CTA button per viewport section",
    "All numeric columns and KPIs must enable tabular-nums"
  ]
}
```

### 4.2 Six Layout Topologies (`references/topologies.md`)

Every Stage-1 run must pick three distinct topologies from this set so options never collapse into three color swaps of one layout:

1. `split-workbench`: Pinned control/list rail on the left, live interactive detail or preview stage on the right.
2. `editorial-narrative`: Dominant focal hero or single primary proof object up front, secondary details tucked into drawers or progressive disclosures.
3. `canvas-command`: Primary object (map, chart, editor, live preview) occupies >=70% of the viewport with compact floating controls on demand.
4. `comparative-matrix`: Side-by-side decision spine with sticky difference highlights and live filtering for comparison-heavy user jobs.
5. `guided-flow`: Focused step or calculator input paired immediately beside a live-updating outcome card.
6. `dense-ledger`: High-signal operational table or timeline with inline row x-ray expansion and a quiet top summary ribbon.

Each option pairs its topology with **one product-data signature hook** (for example: live slider recomputation, inline cost x-ray on hover, instant two-item diff tray, or `NumberFlow` live delta counter) and **zero decorative filler**.

### 4.3 Five Plain-English Macro Dials and Component-Zone Cycler

In Stage 2, the side pane exposes zero-jargon controls that mutate CSS custom properties and `data-variant` attributes live:

| Dial Label | Stops | Token Effect |
| :--- | :--- | :--- |
| **Breathing Room** | `Dense` / `Balanced` / `Airy` | Scales `--dc-space-mult` (`0.8` / `1.0` / `1.25`) and section/card padding rhythm |
| **Corner Feel** | `Sharp` / `Crisp` / `Soft` | Sets `--dc-radius-sm/md/lg` (`2/4/6px`, `6/8/12px`, `12/16/22px`) |
| **Surface Depth** | `Flat Hairlines` / `Subtle Contrast` / `Soft Shadows` | Switches border opacity vs surface contrast step vs multi-layer low-opacity ambient shadow |
| **Type Personality** | `Precision Tech` / `Editorial Serif+Sans` / `Friendly Humanist` / `Mono Engineered` | Swaps `--dc-font-display`, `--dc-font-body`, and `--dc-tracking-display` from vetted `data/typography.csv` pairings |
| **Accent Restraint** | `Strict Signal` / `Balanced` / `Expressive` | Restricts `--dc-accent-surface` tinting from primary-CTA-only up to subtle tinted badges/headers |

**Component-Zone Cycler:** Each generated option marks 3 to 5 key zones with `data-dc-zone="<zone-id>"` and `data-dc-variants="v1,v2,v3"` (such as `header`, `hero-metric`, `data-row`, `action-bar`). Users can click a zone chip in the side pane (or click the zone directly in the preview) to cycle through structural variants of that single piece without losing their chosen layout or dial settings.

## 5. MCP Server and Side-Pane App Contract

### 5.1 Plugin Manifests

- `plugin.json`: `name: "design-copilot"`, `displayName: "Design Copilot"`, `logo: "assets/logo.svg"`, `version: "0.1.0"`, and 3 starter `suggestedPrompts`.
- `mcp_config.json`:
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

### 5.2 UI Resource and Tools

- **UI Resource:** `ui://design-copilot/studio.html` (`mimeType: "text/html;profile=mcp-app"`), with `_meta.ui.prefersBorder: false` and `_meta["com.google.antigravity/ui"].entrypoints`:
  - `{"type": "aux_pane", "title": "Design Copilot", "hideFloatingComposer": true}`
  - `{"type": "global", "title": "Design Copilot"}`
- **Model-Visible Tools:**
  1. `get_taste_profile({ projectType?, repoPath? })`: Inspects `repoPath` (if provided) for existing `DESIGN.md`, `tokens.css`, or Tailwind config to recommend `"existing-repo"` vs `"greenfield"` mode, and returns ranked grammars (top 2 by domain affinity + 1 wildcard), top topologies, and active `hardVetoes`.
  2. `open_studio({ sessionId?, title?, projectType?, repoPath?, mode?, livePreviewUrl?, options? })`: All arguments optional so empty `{}` launches from the side-pane `+` menu open the most recent session or a live demo gallery of the 10 seed grammars. Stores full option HTML/metadata on disk (keeping the `CallToolResult` well under Antigravity's 1 MiB trajectory cap), starts or updates the `127.0.0.1` authenticated preview/SSE bridge, and opens/updates the side-pane app.
  3. `check_slop({ targetPath, designMdPath? })`: Deterministic offline scan returning structured P0-P2 violations (banned purple/neon gradients, nested shadowed cards, >1 primary filled CTA per hero/header block, >2 font families, hardcoded hex colors bypassing `tokens.css`, `ease-in` entrance animations, missing `:focus-visible` outlines, and active `hardVetoes` from `taste-ledger.json`).
  4. `learn_url({ url, slug, name?, projectTypes? })`: Uses local Playwright (when installed) to extract computed colors, typography, radii, spacing, and shadows from `url`, strips brand names/assets, writes `${PLUGIN_DATA}/custom-grammars/<slug>.json`, and returns a plain-English structural summary.
- **App-Only Tools (`visibility: ["app"]`):**
  1. `app_get_session({ sessionId? })`: Loads full option payloads, all 10+ grammars, font pairings, and current dial state into `studio.html`.
  2. `app_update_dials({ sessionId, selectedOptionId, activeGrammarId, dials, zoneVariants })`: Persists state immediately to `${PLUGIN_DATA}/sessions/<sessionId>.json` (protecting against unannounced iframe reloads) and broadcasts live token/variant updates over SSE to any connected `127.0.0.1` browser preview or React `/prototypes/<slug>` tab.
  3. `app_lock_design({ sessionId })`: Exports `DESIGN.md` and `tokens.css` to `repoPath` (or `${PLUGIN_DATA}/exports/<sessionId>/` when no repo exists), logs the delta into `taste-ledger.json`, and returns the export summary plus any newly triggered 3x veto candidate. After confirmation (or immediately if no veto prompt is pending), the UI calls `app.sendMessage()` (when `hostCapabilities.message` is present) to tell the agent exact locked IDs and file paths so Stage 3 implementation starts automatically.
  4. `app_confirm_veto({ ruleId, accept })`: Either promotes a 3x-rejected pattern to `hardVetoes` or resets/snoozes its counter.

## 6. Taste Ledger Math (`server/ledger.mjs`)

`${PLUGIN_DATA}/taste-ledger.json` stores three bounded structures:

1. **`contextualAffinities`:** Keyed by `projectType` (`dashboard`, `saas_landing`, `marketplace`, `ai_tool`, `developer_tool`, `fintech`, `consumer_web`, `general`). Tracks exponential-decay win scores for `grammars` and `topologies`, plus per-domain preferred dial medians. Ranking always selects the top 2 affinities + 1 exploration wildcard (lowest recent exposure that violates zero `hardVetoes`) so projects never collapse into a single house look.
2. **`rejectionStreaks`:** Compares the locked state against the initial grammar defaults and rejected options. Examples:
   - `surfaceDepth` dialed down from `soft-elevation` to `flat-hairlines` -> increments `no-drop-shadows` streak.
   - `cornerFeel` dialed down from `soft` (`>=14px`) to `sharp`/`crisp` (`<=8px`) -> increments `no-large-radii` streak.
   - `accentRestraint` tightened to `strict-signal` -> increments `strict-monochrome-surfaces` streak.
   When a streak reaches `3` across distinct locked sessions, `app_lock_design` surfaces a one-click banner in the side pane: *"You dialed out drop shadows in 3 sessions. Make 'Flat hairlines over shadows' a global default veto?"*
3. **`hardVetoes`:** User-confirmed global constraints injected automatically into every future `get_taste_profile`, `DESIGN.md` "Banned" section, and `check_slop` run. Users can toggle any veto off from the Studio's "My Taste Profile" drawer at any time.

## 7. Error Handling and Graceful Fallbacks

- **Global view / missing `message` capability:** When opened from Antigravity's left sidebar (`global` entrypoint) where no chat owns the view, `studio.html` checks `app.getHostCapabilities()`, hides "Send to Chat", writes `DESIGN.md` and `tokens.css` directly to disk, and offers a one-click "Copy Stage-3 Prompt" button.
- **In-pane browser preview fallback:** Clicking "Open Full Preview" tries `com.google.antigravity/toggle-aux-pane` (`browserView`) first and falls back cleanly to `app.openLink("http://127.0.0.1:<port>/?key=...")` if `-32601` or `isError` is returned.
- **Disconnected React dev server:** If `/prototypes/<slug>` is not open yet, side-pane dial edits still save to disk and replay immediately when the React route connects over SSE.
- **Optional Playwright missing:** `learn_url` runs lazily; if Playwright or Chromium is absent, it returns a clean actionable setup command (`npx playwright install chromium`) without affecting any core MCP tools.

## 8. Verification Plan

1. **Automated Node Test Suite (`node --test`):**
   - `tests/ledger.test.mjs`: Affinity scoring, wildcard slot diversity, token delta detection, and 3x streak -> explicit confirmation gate before `hardVetoes` mutation.
   - `tests/exporter.test.mjs`: Valid Google Labs `DESIGN.md` frontmatter + rationale + Banned section and valid CSS custom properties in `tokens.css` across all 10 grammars and all 5 dial permutations.
   - `tests/slop-checker.test.mjs`: Catches seeded slop fixtures (purple gradients, nested shadowed cards, duplicate primary CTAs, raw hex leaks, `ease-in` entrances) and passes clean fixtures.
   - `tests/server-tools.test.mjs`: Exercises MCP tool handlers (`{}`, greenfield, and existing-repo inputs) and verifies `127.0.0.1` `?key=` auth rejection on missing/bad tokens plus live SSE broadcast.
   - `tests/security-hygiene.test.mjs`: Scans every tracked file in the repo for off-loopback network calls, zero-width/bidi Unicode characters, personal machine paths, and non-permissive license references.
2. **Live End-to-End Check in Antigravity:**
   - Run `node scripts/build-ui.mjs` and `node scripts/install-local.mjs`.
   - Verify `~/.gemini/config/plugins/design-copilot/` registers cleanly, open `ui://design-copilot/studio.html` with 3 genuinely distinct screen topologies, exercise live dials + zone cycling + **Lock & Build**, and inspect the rendered UI and exported `DESIGN.md` / `tokens.css`.
