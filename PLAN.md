# PLAN.md — Bloodborne Fan Showcase

## 1. Scope & Non-Goals
**In Scope (MVP):**
- Single-page, gothic-brutalist Bloodborne portfolio tribute (`D:\Projects\bloodborne-showcase`) following the structural DNA of `./design-ref/` with 100% original Bloodborne content and styling.
- Fixed minimalist HUD navigation bar (`39px` desktop / `37px` mobile) with anchor jump links (`#hunt`, `#lore`, `#hunters`, `#timeline`, `#metrics`, `#arsenal`).
- 8 vertical sections in order:
  1. **Hero ("The Hunt"):** Full-viewport atmospheric stage + lightweight ash/mist `<canvas>` (guarded by `prefers-reduced-motion`).
  2. **Lore Intro:** Centered editorial intro with vertical hairline rule and Yharnam archival metadata.
  3. **Hunter / Boss Marquee:** Interactive gallery/marquee of 8 iconic figures (`Gehrman`, `Lady Maria`, `Father Gascoigne`, `Ludwig`, `Eileen`, `Plain Doll`, `Vicar Amelia`, `Moon Presence`), each opening the **Lore / Boss Dossier Drawer**.
  4. **Pull Quote:** High-contrast monumental quote block framed by hairline reticles.
  5. **Lore Timeline:** 9-column (`4 + 4 + 1` on desktop, stacked on mobile) chronological ledger of Yharnam's eras with inset top hairlines.
  6. **Odometer Stats:** 4-column (`grid-cols-4` desktop -> `1-col` mobile) hairline-bordered cells with corner reticle ticks and animated rolling digits (`2015` Release Year, `26` Boss Encounters, `22` Trick Weapons, `99` Max Insight).
  7. **Starting Trick Weapons Switcher:** Interactive 3-tab showcase (`Saw Cleaver`, `Hunter Axe`, `Threaded Cane`) toggling folded/transformed specs, lore notes, scaling stats, and `MediaPlate`.
  8. **Footer Disclaimer:** Unofficial, non-commercial fan project notice disclaiming affiliation with Sony Interactive Entertainment or FromSoftware.
- **Dossier Drawer (`DossierDrawer.tsx`):** Accessible slide-over modal with `Esc` close, backdrop click close, Prev/Next hunter navigation, Lenis scroll lock, and focus restoration.

**Explicitly Out of Scope (YAGNI):**
- Backend API, database, user accounts, newsletter forms, e-commerce/shop, or multi-route client router.
- Heavy 3D WebGL/Three.js scenes or external scraped Bloodborne art assets (all visual slots use `MediaPlate.tsx` with `imageSrc?: string` ready for future art swaps).

---

## 2. Architecture & Folder Layout
```text
D:\Projects\bloodborne-showcase\
├── AGENTS.md
├── PLAN.md
├── index.html                   # Google Fonts (Cinzel + IBM Plex Mono), meta, #000000 body
├── package.json                 # Vite, React 19, TS, Tailwind v4, GSAP, Lenis, lucide-react
├── tsconfig.json                # strict: true, noUnusedLocals, noUnusedParameters
├── vite.config.ts               # @vitejs/plugin-react + @tailwindcss/vite
└── src/
    ├── main.tsx
    ├── App.tsx                  # Lenis + GSAP provider, section composition, drawer state
    ├── styles/
    │   ├── tokens.css           # Bloodborne palette, spacing, type scale, motion vars
    │   └── globals.css          # Tailwind v4 @import + @theme + reset + reduced-motion
    ├── lib/
    │   ├── motion.ts            # GSAP plugin registration, easing presets, reduced-motion helper
    │   └── lenis.ts             # Lenis instance + ScrollTrigger sync + pause/resume helpers
    ├── data/
    │   ├── hunters.ts           # 8 Hunter/Boss dossiers (id, name, title, arena, quote, lore, stats, plateId)
    │   ├── timeline.ts          # Chronological Yharnam lore eras
    │   ├── stats.ts             # 4 Odometer stat entries (2015, 26, 22, 99)
    │   └── weapons.ts           # 3 Starting Trick Weapons (Saw Cleaver, Hunter Axe, Threaded Cane)
    └── components/
        ├── Navbar.tsx
        ├── MediaPlate.tsx       # Locked aspect-ratio atmospheric placeholder + optional imageSrc
        ├── AshCanvas.tsx        # Lightweight Hero ash/mist particle canvas
        ├── HeroSection.tsx
        ├── LoreIntroSection.tsx
        ├── HunterMarqueeSection.tsx
        ├── PullQuoteSection.tsx
        ├── LoreTimelineSection.tsx
        ├── OdometerStatsSection.tsx
        ├── TrickWeaponsSection.tsx
        ├── DossierDrawer.tsx    # Accessible click-to-open Hunter/Boss dossier drawer
        └── FooterDisclaimer.tsx
```

---

## 3. Phased Milestones

### Phase 1: Foundation, `AGENTS.md`, Scaffold, Fonts, Tokens, Lenis/GSAP Setup
- **Status:** `AGENTS.md` & `PLAN.md` authored in this turn; scaffold executes immediately upon approval.
- **Files to create/touch:**
  - `AGENTS.md`, `PLAN.md`
  - `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
  - `src/styles/tokens.css`, `src/styles/globals.css`
  - `src/lib/motion.ts`, `src/lib/lenis.ts`
  - `src/main.tsx`, `src/App.tsx` (minimal smoke shell)
- **Verification:**
  - `npm install` succeeds cleanly; `npx tsc --noEmit` and `npm run build` pass with zero errors.
  - Google Fonts (`Cinzel`, `IBM Plex Mono`) and Bloodborne tokens load with `#000000` background and `#E8E4DC` ink.

### Phase 2: All Sections + `MediaPlate.tsx` Placeholders + Typed `src/data/` Modules
- **Files to create/touch:**
  - `src/data/hunters.ts`, `src/data/timeline.ts`, `src/data/stats.ts`, `src/data/weapons.ts`
  - `src/components/MediaPlate.tsx`, `src/components/AshCanvas.tsx`
  - `src/components/Navbar.tsx`, `src/components/HeroSection.tsx`, `src/components/LoreIntroSection.tsx`
  - `src/components/HunterMarqueeSection.tsx`, `src/components/PullQuoteSection.tsx`
  - `src/components/LoreTimelineSection.tsx`, `src/components/OdometerStatsSection.tsx`
  - `src/components/TrickWeaponsSection.tsx`, `src/components/FooterDisclaimer.tsx`
  - `src/App.tsx` (wires all 8 sections + static drawer trigger hooks)
- **Verification:**
  - `npx tsc --noEmit` and `npm run build` pass with `strict: true`.
  - All 8 sections render cleanly at mobile (`375px`) and desktop (`1280px`) with zero horizontal overflow, sharp `0px` corners, `1px` hairlines, and locked `MediaPlate` aspect ratios.

### Phase 3: `DossierDrawer.tsx` + GSAP `ScrollTrigger` / Odometer / Tab Motion + `prefers-reduced-motion`
- **Files to create/touch:**
  - `src/components/DossierDrawer.tsx` (focus management, `Esc` & backdrop close, Prev/Next navigation, Lenis pause/resume)
  - Wire GSAP `ScrollTrigger` reveals (`y: 24`, `circ.inOut`, `stagger: 0.08`, `start: 'top 85%'`) across sections via `gsap.context()`
  - Wire Odometer rolling digit animation (`2015`, `26`, `22`, `99`) triggered on scroll entry
  - Wire Trick Weapons tab transition (clean crossfade/slide on weapon switch & form toggle)
  - Enforce `prefers-reduced-motion` guards in `AshCanvas.tsx`, `lenis.ts`, `motion.ts`, `OdometerStatsSection.tsx`, and `DossierDrawer.tsx`
- **Verification:**
  - Keyboard-only walkthrough: open hunter card -> `Tab` through controls -> Prev/Next hunter -> `Esc` closes and returns focus to triggering card.
  - `prefers-reduced-motion: reduce` verified: no spinning canvas/odometer, all content visible at opacity 1.
  - `npx tsc --noEmit` and `npm run build` pass cleanly.

### Phase 4: Playwright Visual Checks (`375x812` & `1280x800`) + `dist/` IP Hygiene Audit
- **Tasks:**
  - Serve production build (`npm run preview`) and run Playwright headless checks capturing:
    - `1280x800` full-page + hero + open `DossierDrawer` state
    - `375x812` full-page + open `DossierDrawer` state
    - Verify zero console errors, zero horizontal scroll (`scrollWidth <= innerWidth`), interactive tab switching, and drawer open/next/close focus return.
  - Run `dist/` IP & hygiene grep audit: confirm zero references to `huxley`, `NB Architekt`, `Ben Mauro`, `Studio Freight`, `ditto`, or `#FF0000` in `src/` and `dist/`.
- **Verification:**
  - Inspect captured screenshots visually, fix any spacing/contrast/overflow defects, re-run `npm run build`, and confirm clean `git status`.
