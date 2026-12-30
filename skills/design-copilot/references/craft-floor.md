# Craft Floor and Component Routing

These engineering and perceptual standards apply to every production build regardless of aesthetic posture.

## 1. Approved Commercial-Safe Component Stack

Inspect `package.json` first and reuse compatible installed packages rather than churning dependencies. When adding primitives, use permissive MIT/Apache-2.0 packages so components inherit `tokens.css` cleanly:

| Functional Job | Approved Package | Install Command |
| :--- | :--- | :--- |
| Headless accessible primitives | `@base-ui/react` or `shadcn/ui` | `npm i @base-ui/react` or `npx shadcn@latest add <component>` |
| Toasts & non-blocking feedback | `sonner` | `npm i sonner` |
| Gesture drawers & bottom sheets | `vaul` or `@base-ui/react` Drawer | `npm i vaul` |
| Command palettes (`Ctrl+K` / `Cmd+K`) | `cmdk` | `npm i cmdk` |
| Animated numeric counters & KPIs | `@number-flow/react` | `npm i @number-flow/react` |
| Springs & shared-layout motion | `motion` | `npm i motion` (use plain CSS for simple hover/fade states) |
| Real-time streaming line charts | `liveline` | `npm i liveline` |
| Standard analytical charts | `recharts` | `npm i recharts` |
| Virtualized large lists & tables | `react-virtuoso` | `npm i react-virtuoso` |
| Drag and drop | `@dnd-kit/core` | `npm i @dnd-kit/core @dnd-kit/sortable` |
| Typed variant class composition | `class-variance-authority` + `clsx` | `npm i class-variance-authority clsx` |
| Crisp vector icons | `lucide-react` | `npm i lucide-react` |

## 2. Perceptual Anti-Slop Guardrails

1. **One-Standout Rule:** Give each viewport at most **one** signature animated or interactive showpiece so surrounding hierarchy stays calm and legible.
2. **Subtraction Over Decoration:** Do not add multi-stop purple/neon SaaS gradients, stacked drop-shadow cards inside cards, or decorative icon tiles above every heading.
3. **Token Fidelity:** Import `tokens.css` and bind colors, radii, typography, and `--typeset-*` rhythm through CSS custom properties (`var(--dc-*)`) rather than scattered raw hex literals.
4. **Action Clarity:** At most one high-contrast filled primary CTA per focal region; style secondary actions as quiet outline, tonal, or ghost controls.

## 3. Motion, Accessibility, and Stress Hygiene

- **Responsive Curves:** Use `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) at `140ms-240ms` for entering surfaces and micro-interactions. Never use `ease-in` on entrances, and honor `prefers-reduced-motion: reduce`.
- **Keyboard & Focus:** Every interactive element requires a clear `:focus-visible` ring and complete keyboard traversal (`Tab`, `Arrow` keys, `Enter`, `Esc`).
- **Mobile Ergonomics:** Use `100dvh` instead of `100vh`, keep form inputs `>= 16px` on mobile to prevent browser auto-zoom, and maintain `>= 44x44px` touch targets.
- **Content Stress Check:** Test every layout against 60-character titles, large numeric strings (`$14,920,410.00` with `tabular-nums`), loading skeletons, and actionable empty states before completion.
