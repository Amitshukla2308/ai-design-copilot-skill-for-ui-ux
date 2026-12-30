# Contributing to Design Copilot

Thanks for helping make AI-built interfaces look and read like real humans crafted them.

## Local Setup

Design Copilot uses Node.js 20+ and keeps zero runtime dependencies in its pre-bundled distributions (`ui/dist/studio.html` and `server/dist/mcp-entry.mjs`).

```bash
git clone https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux.git
cd ai-design-copilot-skill-for-ui-ux
npm install --omit=optional
npm run build:ui
npm test
```

To open the interactive Studio locally in your browser:

```bash
npm run studio -- --brief="Small-batch coffee roastery and weekly bean club" --type=consumer_web
```

## Where Things Live

- `server/blueprints.mjs`: 7 menu placements, 6 spatial page grids, 12 page section blocks (37 layout variants), and live HTML preview synthesis.
- `server/color-theory.mjs`: Perceptual OKLCH color math, 6 color-wheel harmonies, `60-30-10` surface balance, and WCAG contrast verification.
- `server/typography.mjs`: Role-contrasted font pairings and modular type scales (`1.125x` to `1.414x`).
- `server/copywriting.mjs`: Plain-English naming and domain-specific human copywriting across 4 writing voices.
- `server/exporter.mjs` & `server/slop-checker.mjs`: `DESIGN.md` + `tokens.css` export and deterministic visual/copy anti-slop checks.
- `ui/src/`: TypeScript Studio controller and styles compiled into `ui/dist/studio.html`.
- `skills/design-copilot/`: Portable `SKILL.md` and distilled design + copywriting handbooks.

## Pull Request Guidelines

1. **Test first:** Add or update a test in `tests/*.test.mjs` before changing behavior. Run `npm run build:ui && npm test` so both pre-bundled artifacts stay in sync with your source edits.
2. **Clean-room first principles:** Distill perceptual math, spatial proportions, and UX writing principles in your own words. Never copy proprietary brand assets, logos, or third-party blog prose (`tests/security-hygiene.test.mjs` enforces this automatically).
3. **Human writing style:** Write plain, direct English in sentence case. Avoid AI marketing buzzwords (`seamless`, `empower`, `elevate`, `next-gen`, `bespoke`, `curated`) and avoid em/en dashes in markdown files.
