<div align="center">
  <img src="assets/logo.svg" alt="Design Copilot logo" width="76" height="76" />
  <h1>Design Copilot</h1>
  <p><strong>Visual UI/UX studio and human copywriting co-pilot for AI coding agents.</strong></p>
  <p>
    <a href="https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux/actions/workflows/ci.yml"><img src="https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2563eb.svg" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Node.js-%3E%3D20-16a34a.svg" alt="Node >= 20" />
    <img src="https://img.shields.io/badge/Runtime_Deps-0_(Pre--bundled)-0f172a.svg" alt="Zero Runtime Dependencies" />
    <img src="https://img.shields.io/badge/MCP_App_%2B_Agent_Skill-Ready-4f46e5.svg" alt="MCP App and Agent Skill" />
  </p>
</div>

AI coding agents write valid CSS, yet most AI-built interfaces look the same: a sticky four-link top bar, a purple-blue gradient hero, three identical icon cards, and stiff brochure copy (`"Empowering seamless next-gen workflows"`). Next-token prediction averages common public templates, RLHF rewards adding decorative clutter instead of removing noise, and technical builders should not need a design degree to steer an agent toward software that looks and reads like a person made it.

**Design Copilot** replaces prompt-guessing with an interactive 60fps visual studio packaged as a **Google Antigravity Side-Pane MCP App Plugin** and a **portable Agent Skill** for Claude Code, Cursor, Codex, and DeepSeek Harness.

![Compare 3 full-styled options side by side from a plain-English product brief](docs/images/01-compare-three-directions.png)

## Quick Install (30 Seconds)

### 1. Google Antigravity (Zero-Dependency Plugin)

Both `ui/dist/studio.html` and `server/dist/mcp-entry.mjs` are pre-bundled in the repository, so no `npm install` or build step is required on target machines:

```bash
git clone https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux.git ~/.gemini/config/plugins/design-copilot
```

Enable **Design Copilot** in Antigravity's Plugins panel, then describe any screen or type `/design-copilot`.

### 2. Claude Code, Cursor, Codex, and Agent Skill CLIs

Install the portable `design-copilot` skill via `skills` or copy it into your global skills folder:

```bash
npx skills add Amitshukla2308/ai-design-copilot-skill-for-ui-ux
```

Or manually:

```bash
git clone https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux.git
cp -r ai-design-copilot-skill-for-ui-ux/skills/design-copilot ~/.agents/skills/design-copilot
```

### 3. Standalone Local Browser Studio

Run the interactive Studio directly in any browser on `127.0.0.1`:

```bash
npm install --omit=optional
npm run studio -- --brief="Small-batch specialty coffee roastery and weekly bean club" --type=consumer_web
```

## What Changes in Practice

| Dimension | Typical AI Coding Agent Output | With Design Copilot |
| :--- | :--- | :--- |
| **First turn** | Dumps 400 lines of generic JSX on turn 1 | Opens **Compare 3** live directions before writing production UI |
| **Navigation** | Always defaults to a static horizontal top tab bar | 7 menu styles: **Bottom Floating Bar**, **Left App Sidebar**, **Left Chapter List**, **Corner Menu Overlay**, **`Ctrl+K` Search Bar**, **Floating Top Pills**, or **Simple Top Bar** |
| **Page layout** | Centered hero above uniform 3-column feature cards | 6 spatial grids: **Two-Column Editorial**, **Wide Open Canvas**, **Bento Card Grid**, **Pinned Left & Scrollable Right**, **Sharp 1px Bordered Grid**, and **Single Reading Column** |
| **Color & contrast** | Arbitrary Tailwind grays and low-contrast pastels | Perceptual **OKLCH `60-30-10` harmony engine** across 6 color-wheel rules with live **WCAG AA / AAA** contrast verification |
| **Copywriting & naming** | Buzzwords (`"Seamless"`, `"Elevate"`), `01 // TELEMETRY`, and `Click Here` buttons | Grounded human copy across 4 voices, plain 1-2 word nav links, sentence-case headings, concrete prices/units, and verb+object CTAs |
| **Multi-page apps** | Stamps the exact same layout onto every route | Exports an autonomous multi-page `DESIGN.md` mandate so every companion page gets a layout tailored to its job while sharing tokens |
| **Taste over time** | Forgets your preferences every new chat | Logs token diffs and 3x confirmed global hard vetoes locally in `taste-ledger.json` without locking every project into one look |

## Live Studio Walkthrough

### Perceptual OKLCH Color Palettes & Bottom Floating Bar

Click any card from **Compare 3** to enter **Focus Stage**. Every preset card shows real 4-dot swatches (`60%` canvas, `30%` card surface, `10%` accent, secondary harmony) and updates the live preview in under 2ms via `postMessage` without reloading the iframe or losing scroll position.

![Focus Stage showing coffee roastery direction with bottom floating bar and perceptual OKLCH palette swatches](docs/images/02-focus-stage-color-palettes.png)

### Dark App Sidebars & 60fps Customise Dials

Enter a completely different product brief (such as a verified floorplan and home-cost portal) and switch to **Left App Sidebar** + **Dark Mode**. Every pillar switches cleanly between curated **Preset** cards and granular **Customise** dials (rainbow Hue, Chroma vibrancy, Color Wheel Harmony, `60-30-10` balance, modular type scale, reading width, and corner roundness).

![Dark left-sidebar real-estate workspace with live 60-30-10 color balance bar and OKLCH dials](docs/images/03-dark-sidebar-customise-dials.png)

### Human Writing Voices, Clickable Sections, & Multi-Page Plans

Click any section directly on the live website canvas to reorder it (`↑` / `↓`), cycle through **37 built-in section layout variants**, insert new functional blocks (`Price & Usage Calculator`, `Search & Filter Bar`, `Featured Items & Details`, `Side-by-Side Comparison`, `First-Time Starter`), or type a **per-section prompt**. Preview companion routes (`+ /explore`, `+ /story/:slug`) in the top bar and switch between four human writing voices (`Plain & direct`, `Warm & conversational`, `Story & craft`, `Exact specs & numbers`).

![Editorial bookstore preview on subtle paper grain with multi-page route tabs and live writing voice controls](docs/images/04-human-voice-and-multipage.png)

## How the 3-Stage Loop Works

```mermaid
flowchart LR
  Brief["Plain-English Idea"] --> Studio["Stage 1: Compare 3 Live Directions"]
  Studio --> Focus["Stage 2: Focus Stage (Presets, 60fps Dials, Section Prompts)"]
  Focus --> Lock["Stage 3: Lock & Export DESIGN.md + tokens.css"]
  Lock --> Build["Agent Builds Multi-Page App + Runs check_slop"]
  Lock --> Ledger["Local taste-ledger.json Learns Token Deltas & 3x Vetoes"]
  Ledger -. "Weights next session (keeps 1 wildcard)" .-> Studio
```

## MCP Server Tools

| Tool | Purpose |
| :--- | :--- |
| `get_taste_profile` | Reads learned domain affinities, confirmed global hard vetoes, and existing repo `DESIGN.md` / `tokens.css` state. |
| `open_studio` | Synthesizes 3 distinct full-color interactive directions from a raw product brief and opens the Studio UI. |
| `update_studio_section` | Hot-patches a single prompted section inside the live Studio with token-driven HTML without disturbing sibling blocks. |
| `check_slop` | Deterministic offline linter catching hardcoded hex leaks, purple-blue AI gradients, `ease-in` entrances, nested heavy shadows, `Lorem Ipsum`, AI marketing buzzwords, and vague `Click Here` / `Submit` CTAs. |
| `learn_url` | Optional local Playwright computed-style extractor that distills structural spacing, radii, and type ratios from any URL while stripping brand names and logos. |

## Privacy & Security

- **Zero default network egress:** Core MCP tools, perceptual OKLCH and modular type math, pre-bundled Studio assets, and `check_slop` run offline with zero telemetry.
- **Personal preferences stay out of Git:** `taste-ledger.json` and active sessions live in `${PLUGIN_DATA}` (`~/.gemini/config/plugin_data/design-copilot/` or `~/.design-copilot/`).
- **Authenticated loopback bridge:** Standalone browser sessions bind to `127.0.0.1` gated by a 24-byte random hex `?key=` token (`HttpOnly; SameSite=Strict`) and sandboxed preview iframes. See [SECURITY.md](SECURITY.md).

## Contributing & Development

```bash
npm install --omit=optional
npm run build:ui
npm test
npm run install:local
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Released under the [MIT License](LICENSE).
