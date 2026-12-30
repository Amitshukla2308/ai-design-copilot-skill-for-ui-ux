# Dual-Mode Studio and Live React SSE Harness

## 1. Standalone & Side-Pane Blueprint Mode

`open_studio` synthesizes three full-styled `PageBlueprint` directions from a raw brief (or renders custom `options` supplied by the agent). Every section inside Focus Stage carries `data-dc-section-id="<id>"` so clicking any section on the canvas selects it for instant reordering, variant switching, or natural-language section prompting (`update_studio_section`).

## 2. Live React / Next.js / Vite Prototype Route (`/prototypes/<slug>`)

When iterating inside an active frontend dev server:
1. Keep production routes untouched during exploration by mounting an isolated temporary route (`app/prototypes/[slug]/page.tsx` or `src/pages/prototypes/<slug>.tsx`).
2. Drop in this 20-line loopback SSE listener using the `sseUrl` returned by `open_studio` so every `Preset` or `Customise` adjustment in the Studio side pane updates the live React app in under `16ms`:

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
  };
  return () => es.close();
}, []);
```

3. After **Lock & Build Website Methodology**, promote the locked architecture into the real application routes, extrapolate companion pages with distinct page-specific layouts per `DESIGN.md`, and remove `/prototypes/<slug>` before running `check_slop`.
