# THE HUNT — Bloodborne Archival Showcase

**Live Demo:** [bloodborne-showcase.amiralitahmasebiatat.workers.dev](https://bloodborne-showcase.amiralitahmasebiatat.workers.dev)

An unofficial, non-commercial Bloodborne fan showcase and portfolio tribute built with a sharp gothic-brutalist design language: flat `#000000` / `#0A0A0C` / `#111114` surfaces, `0px` corners, `1px` hairline borders, muted old-blood crimson accents (`#790005` / `#4A0404` / `#C25B5F`), and archival typography.

## Stack

- **Framework:** Vite 6 + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 + CSS custom properties (`Cinzel` + `IBM Plex Mono`)
- **Motion:** GSAP (`ScrollTrigger`) + Lenis smooth scrolling (`prefers-reduced-motion` guarded)
- **Audio:** Zero-dependency procedural Web Audio API synthesizer (opt-in, lazy `AudioContext`)
- **Icons & Art:** `lucide-react` + bespoke procedural SVG archival schematics
- **Deployment:** Cloudflare Workers static assets (`wrangler.jsonc`)

## Key Features

- **Atmospheric Hero & Ash Canvas:** Lightweight particle `<canvas>` with `IntersectionObserver` offscreen pause, cached radial haze gradient, and delta-time velocity normalization.
- **Hunter & Adversary Dossier Drawer:** Seamless auto-drifting horizontal registry (`8` figures) opening an accessible right-anchored slide-over with `Esc` close, backdrop click close, `ArrowLeft` / `ArrowRight` wrapping navigation, `Tab` focus trap, body/Lenis scroll lock, and focus restoration.
- **Mechanical `L1` Trick-Weapon Blueprints:** Animated GSAP SVG schematics for `Saw Cleaver` (hinged blade pivot), `Hunter Axe` (telescoping shaft & collar), and `Threaded Cane` (7-segment articulated chain whip). Click the mode buttons or press **`L`** while viewing `#arsenal`.
- **Interactive Insight Level Toggle (`00` / `40` / `99`):** Header toggle persisted in `localStorage` with `aria-live="polite"` announcements. Raising Insight deepens the Blood Moon atmosphere, unveils hidden secondary geometry on every SVG plate, and unlocks `// INSIGHT 40+` marginalia and `// INSIGHT 99` whispers.
- **Opt-In Procedural Web Audio SFX (`SFX // OFF` default):** Header toggle persisted in `localStorage` with lazy `AudioContext` initialization on user gesture—synthesizing metallic `L1` latch pings, resonant Insight bell swells, and soft drawer detent ticks without external audio files.
- **Chronology & Odometer Reels:** Scrubbed crimson timeline progress rail alongside zero-re-render vertical `0–9` GSAP odometer reels (`2015`, `22`, `26`, `99`).
- **Art-Ready `MediaPlate` Contract:** Locked aspect-ratio plates with procedural SVG schematics and an optional `imageSrc?: string` prop for zero-CLS raster art swaps later.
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
