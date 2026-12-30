# Dual-Mode Preview and React SSE Harness

## 1. Greenfield / Scratch Mode

Pass complete, self-contained HTML documents in `open_studio({ options: [{ id, label, topology, grammarId, signatureHook, whyItWorks, zones, html }] })`:
- Style all surfaces, typography, radii, shadows, and spacing exclusively through `var(--dc-*)` CSS custom properties (`--dc-canvas`, `--dc-surface-1`, `--dc-surface-2`, `--dc-ink`, `--dc-ink-secondary`, `--dc-ink-muted`, `--dc-hairline`, `--dc-accent`, `--dc-accent-fg`, `--dc-font-display`, `--dc-font-body`, `--dc-font-mono`, `--dc-tracking-display`, `--dc-radius-sm/md/lg`, `--dc-space-2/3/4/6`, `--dc-shadow-md`).
- Wrap swappable component regions in `data-dc-zone="<zone>"` with child alternatives `<div data-dc-variant-item="v1" data-active-variant="true">...</div>`, `<div data-dc-variant-item="v2">...</div>`, `<div data-dc-variant-item="v3">...</div>` so the Component Swapper in the side pane cycles them instantaneously.

## 2. Existing React / Next.js / Vite Repo Mode (`/prototypes/<slug>`)

When prototyping inside a live app dev server:
1. Never mutate existing production pages during Stage 1 or Stage 2. Create a temporary route (e.g., `app/prototypes/[slug]/page.tsx` or `src/pages/prototypes/<slug>.tsx`).
2. Render the 3 layout topologies behind a state switcher and drop in this 20-line loopback SSE hook using the `sseUrl` returned by `open_studio` so every dial move, grammar swap, or zone click in Antigravity's side pane updates the live React app in `<16ms`:

```tsx
useEffect(() => {
  const es = new EventSource(SSE_URL_FROM_OPEN_STUDIO);
  es.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.type !== 'state') return;
    if (msg.selectedOptionId) setActiveOption(msg.selectedOptionId);
    if (msg.cssVars) {
      for (const [k, v] of Object.entries(msg.cssVars)) {
        document.documentElement.style.setProperty(k, String(v));
      }
    }
    if (msg.zoneVariants) setZoneVariants(msg.zoneVariants);
  };
  return () => es.close();
}, []);
```

3. Once the user clicks **Lock & Build**, promote the winning component structure into the real route using `tokens.css` and **delete `/prototypes/<slug>`** before running `check_slop`.
