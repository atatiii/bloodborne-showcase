# THE HUNT — Bloodborne Archival Showcase

**Live Demo:** [bloodborne-showcase.amiralitahmasebiatat.workers.dev](https://bloodborne-showcase.amiralitahmasebiatat.workers.dev)

An unofficial, non-commercial Bloodborne fan showcase and portfolio tribute built with a sharp gothic-brutalist design language: flat `#000000` / `#0A0A0C` / `#111114` surfaces, `0px` corners, `1px` hairline borders, muted old-blood crimson accents (`#790005` / `#4A0404` / `#C25B5F`), and archival typography.

## Stack

- **Framework:** Vite 6 + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 + CSS custom properties (`Cinzel` + `IBM Plex Mono`)
- **Motion:** GSAP (`ScrollTrigger`) + Lenis smooth scrolling (`prefers-reduced-motion` guarded)
- **Audio:** Opt-in looped archival soundtrack (`/audio/theme.mp3`) + Web Audio API SFX & Insight-reactive filtering (lazy `AudioContext`, silent procedural drone fallback)
- **Media & Icons:** 10 optimized chiaroscuro oil plates (`.webp`), `lucide-react`, and animated procedural SVG weapon schematics
- **Deployment:** Cloudflare Workers static assets (`wrangler.jsonc`)

## Key Features

- **Chiaroscuro Oil Gallery & Insight-Reactive Reveal:** 10 web-optimized `.webp` oil paintings (`Cathedral Ward`, `Hunter's Dream`, and all `8` Hunter/Adversary portraits) rest in restrained archival monochrome and bloom into full chiaroscuro color on hover/focus and inside the Dossier Drawer. Raising Insight (`40` / `99`) layers eldritch geometric overlays, deepens rim-contrast, and adds a subtle Paleblood edge vignette pulse.
- **Archival Darkroom Plate Inspector:** Click any Hunter's oil portrait inside the Dossier Drawer to inspect the uncropped `3:4` painting full-bleed with catalog stamps and layered `Esc` close (closing the inspector first without dismissing the drawer underneath).
- **Mechanical `L1` Trick-Weapon Blueprints:** Animated GSAP SVG schematics for `Saw Cleaver` (hinged blade pivot), `Hunter Axe` (telescoping shaft & collar), and `Threaded Cane` (7-segment articulated chain whip). Click the mode buttons or press **`L`** while viewing `#arsenal`.
- **Hunter & Adversary Dossier Drawer:** Seamless auto-drifting horizontal registry (`8` figures) opening an accessible right-anchored slide-over with `Esc` close, backdrop click close, `ArrowLeft` / `ArrowRight` wrapping navigation, `Tab` focus trap, body/Lenis scroll lock, and focus restoration.
- **Interactive Insight Level Toggle (`00` / `40` / `99`):** Header toggle persisted in `localStorage` with `aria-live="polite"` announcements, unlocking `// INSIGHT 40+` marginalia and `// INSIGHT 99` whispers.
- **Opt-In Archival Soundtrack & Mechanical SFX (`AUDIO // OFF` default):** Audio starts opt-in each session (honoring browser autoplay policies) while Master Volume (`0%–100%`) persists in `localStorage`. Lazy `AudioContext` initialization fades in the full-length looped `128kbps` `-14 LUFS` soundtrack (`/audio/theme.mp3`, `~0.28` gain) beneath crisp metallic `L1` latch pings, Insight bell swells, and drawer detent ticks. At `INSIGHT // 99`, a darker low-pass / low-shelf filter shift opens alongside the deepened cathedral wind bed. Automatically fades out when hidden (`document.hidden`) and falls back silently to the procedural drone if the audio file cannot load.
- **Chronology, Odometer Reels & Hero Canvas:** Scrubbed crimson timeline progress rail, zero-re-render vertical `0–9` GSAP odometer reels (`2015`, `22`, `26`, `99`), and an `IntersectionObserver`-paused ash particle `<canvas>`.
- **Accessibility:** Full `prefers-reduced-motion: reduce` support, skip-to-content link, scroll-spy active nav (`aria-current="location"`), and AA-legible micro-labels.

## Local Development

```powershell
npm install
npm run dev       # http://127.0.0.1:3000
npm run build     # tsc --noEmit && vite build
npm run preview   # preview production dist/
```

## Disclaimer

This is an unofficial, non-commercial fan project created solely as a portfolio tribute. It is not affiliated with, endorsed by, or connected to Sony Interactive Entertainment or FromSoftware, Inc. *Bloodborne* and all related trademarks belong to their respective owners.
