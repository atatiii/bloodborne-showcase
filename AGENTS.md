# AGENTS.md — Bloodborne Fan Showcase

Unofficial, non-commercial Bloodborne portfolio tribute built with **Vite + React + TypeScript (`strict: true`) + Tailwind CSS v4 + GSAP (`ScrollTrigger`) + Lenis + `lucide-react`**.

## 1. Strict IP & Asset Rules
- **Structural DNA only:** Reuse grid cadence, spacing scale, breakpoints, `0px` sharp corners, `1px` hairline borders, flat depth, and motion curves from `./design-ref/` (gitignored).
- **Zero Huxley assets or copy:** NEVER copy images, `public/` files, SVGs, logo paths, commercial fonts (`NB Architekt`), or copy from `design-ref/` or `C:\design-refs\huxley-ditto\`. Never import from outside this repo.
- **Unofficial disclaimer:** Footer must clearly state this is an unofficial, non-commercial fan tribute not affiliated with Sony Interactive Entertainment or FromSoftware.
- **Icons:** Use `lucide-react` or minimal geometric hairlines only.

## 2. Read-Only Reference Index
Consult by path as needed (do not duplicate into `src/`):
- `./design-ref/huxleysaga-com-design-tokens.json` — spacing & type ladder
- `./design-ref/huxleysaga-com-variables.css` — layout margin, gap, duration & easing vars
- `./design-ref/huxleysaga-com-motion-tokens.json` & `./design-ref/huxleysaga-com-motion.gsap.js` — GSAP curves & reveal defaults
- `./design-ref/huxleysaga-com-motion.css` & `./design-ref/huxleysaga-com-gradients.css` — vignette & hairline gradients
- `./design-ref/huxleysaga-com-tailwind-v4.css` & `./design-ref/huxleysaga-com-reset.css` — Tailwind v4 `@theme` & base reset

## 3. Design Tokens (Gothic Brutalist Flat)
- **Surfaces:** `--bg-void: #000000` (page), `--bg-obsidian: #0A0A0C` (raised panel/drawer), `--bg-slate: #111114` (inset/odometer tile), `--bg-tint: rgba(255, 255, 255, 0.02)`.
- **Old Blood Accents:** `--blood-primary: #790005`, `--blood-deep: #4A0404`, `--blood-text: #C25B5F` (AA-legible small label tint derived from `#790005`). **NEVER use sci-fi neon `#FF0000`.**
- **Ink:** `--ink-bone: #E8E4DC` (primary), `--ink-silver: #8A8A8E` (muted metadata/lore).
- **Hairlines & Depth:** `--border-hairline: rgba(255, 255, 255, 0.10)`, `--border-reticle: rgba(232, 228, 220, 0.35)`, inset top rule `inset 0 1px 0 0 rgba(255, 255, 255, 0.10)`. Flat material: **`border-radius: 0px`** everywhere; no drop shadows or pills.
- **Spacing & Grid:** `4px` base (`4, 8, 12, 16, 24, 32, 64`), `12px` outer margin & column gap, `96px` vertical section rhythm (`py-24` desktop / `py-16` mobile).
- **Breakpoints & Container Max-Widths:**
  - `< 572px` (375 tier): `max-w-[351px]` / 4-col grid
  - `572px–1024px` (768 tier): `max-w-[744px]` / 4-col grid
  - `1025px–1600px` (1280 tier): `max-w-[1256px]` / 12-col grid
  - `>= 1601px` (1920 tier): `max-w-[1896px]` / 12-col grid

## 4. Typography (Google Fonts)
- **Display / Headings:** `'Cinzel', Georgia, serif` (weights `400, 500, 600`).
- **HUD / Metadata / Stats / Lore:** `'IBM Plex Mono', ui-monospace, monospace` (weights `300, 400, 500`).
- **Named Scale:**
  - `display`: `clamp(2.75rem, 6vw, 5rem)` (`80px` cap), leading `1.0`, tracking `0.06em`
  - `h1`: `clamp(2rem, 5.2vw, 4.4375rem)` (`71px`), leading `0.95`
  - `h2`: `clamp(1.75rem, 3.2vw, 2.5rem)` (`40px`), leading `1.05`
  - `h3`: `1.25rem` (`20px`), leading `1.2`, tracking `0.1em`
  - `h4`: `1rem` (`16px`), leading `1.3`
  - `hud / tags / nav / stat labels`: `0.75rem` (`12px`, `2xl: 13px`), leading `1.4`, uppercase mono
  - `lore prose` (`LoreIntro`, `LoreTimeline`, `DossierDrawer`): `0.8125rem–0.875rem` (`13px–14px`), leading `1.65`

## 5. Motion Contract (GSAP + Lenis)
- **Durations:** `instant: 0.01s`, `xs: 0.082s`, `sm: 0.25s`, `md: 0.30s`, `slow: 0.45s` (odometer roll `0.85s`).
- **Curves:**
  - Primary (`--ease-circ-io`): `cubic-bezier(0.785, 0.135, 0.15, 0.86)` (`circ.inOut` in GSAP) — section reveals, drawer slide, weapon tabs.
  - Settle (`--ease-quint-out`): `cubic-bezier(0.23, 1, 0.32, 1)` (`quint.out` in GSAP) — odometer roll, hover transitions.
  - Transition (`--ease-quint-io`): `cubic-bezier(0.86, 0, 0.07, 1)` (`quint.inOut` in GSAP).
- **Lenis + ScrollTrigger Sync:** Register `ScrollTrigger`, pipe `lenis.on('scroll', ScrollTrigger.update)`, drive Lenis via `gsap.ticker.add`, call `gsap.ticker.lagSmoothing(0)`. Clean up via `gsap.context()` on unmount.
- **`prefers-reduced-motion: reduce`:** Skip Lenis smooth scroll, render GSAP targets at final state immediately, pause/skip hero ash `<canvas>` loop, show final odometer values without spin, clamp CSS transitions/animations to `0.01ms`.

## 6. `MediaPlate.tsx` Contract
- Props: `plateId: string`, `title: string`, `subtitle?: string`, `aspectRatio: '16/9' | '4/3' | '3/4' | '1/1' | '21/9'`, `imageSrc?: string`, `alt?: string`, `tone?: 'void' | 'blood' | 'ash'`, `className?: string`.
- Behavior: Locked `aspect-ratio` container (`overflow-hidden`, `border border-[var(--border-hairline)]`, `0px` radius) with subtle SVG/CSS grain overlay, 4px corner reticle ticks, bottom vignette fade (`rgba(0,0,0,0)` -> `#000000`), and archival HUD stamp (`plateId`). When `imageSrc` is provided, renders `<img src={imageSrc} alt={alt ?? title} className="h-full w-full object-cover" loading="lazy" />` inside the locked frame with zero CLS.

## 7. `DossierDrawer.tsx` Contract
- Triggered by clicking any Hunter/Boss card in the Marquee section (8 entries: Gehrman, Lady Maria, Father Gascoigne, Ludwig, Eileen, Plain Doll, Vicar Amelia, Moon Presence).
- Accessibility & UX: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, right-anchored slide-over (`max-w-[560px] w-full`, `#0A0A0C` surface, `1px` left hairline).
- Controls: `Esc` closes, backdrop click closes, explicit Close button, Prev / Next hunter buttons (wrapping cleanly through all 8 entries, keyboard `ArrowLeft`/`ArrowRight` optional). Locks background scroll (pauses Lenis) while open and restores focus to the triggering card button on close.

## 8. Commands & Verification
- Dev / Build: `npm run dev` (binds `127.0.0.1:3000`, `strictPort: false` in `vite.config.ts`), `npm run build`, `npx tsc --noEmit`.
- Visual QA: Playwright screenshots at `375x812` and `1280x800` (including open `DossierDrawer` state) plus `dist/` IP/asset hygiene grep before sign-off.
