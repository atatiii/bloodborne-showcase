# THE HUNT — Bloodborne Archival Showcase

**Live Demo:** [bloodborne-showcase.amiralitahmasebiatat.workers.dev](https://bloodborne-showcase.amiralitahmasebiatat.workers.dev)

An unofficial, non-commercial Bloodborne fan showcase and portfolio tribute built with a sharp gothic-brutalist design language: flat `#000000` / `#0A0A0C` / `#111114` surfaces, `0px` corners, `1px` hairline borders, muted old-blood crimson accents (`#790005` / `#4A0404` / `#C25B5F`), and archival typography.

## Stack

- **Framework:** Vite 6 + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 + CSS custom properties (self-hosted `.woff2` `Cinzel` + `IBM Plex Mono`, zero external network requests)
- **Motion:** GSAP (`ScrollTrigger` + subtle depth parallax) + Lenis smooth scrolling (`prefers-reduced-motion` guarded)
- **Audio:** Opt-in looped archival soundtrack (`/audio/theme.mp3`) + Web Audio API SFX & Insight-reactive filtering (lazy `AudioContext`, silent procedural drone fallback)
- **Media & Icons:** 10 chiaroscuro oil plates + 6 hybrid copperplate elevation engravings (`.webp`), `lucide-react`, Victorian Workshop SVG engineering blueprints, and featherweight off-screen-paused `<canvas>` atmosphere layers
- **Deployment:** Cloudflare Workers static assets (`wrangler.jsonc`)

## Key Features

- **Chiaroscuro Oil Gallery & Lantern Rim Light:** 10 web-optimized `.webp` oil paintings (`Cathedral Ward`, `Hunter's Dream`, and all `8` Hunter/Adversary portraits) rest in restrained archival monochrome and bloom into full chiaroscuro color on hover/focus and inside the Dossier Drawer. Desktop pointers cast a subtle cursor-tracked lantern rim light over oil plates, while the Hero eclipse and Lore plates apply minimal GPU-composited scroll-linked depth parallax. Raising Insight (`40` / `99`) layers eldritch geometric overlays, deepens rim-contrast, and adds a subtle Paleblood edge vignette pulse.
- **Self-Hosted Archival Typography:** Subsetted `.woff2` files for `Cinzel` and `IBM Plex Mono` served directly from `public/fonts/` with `font-display: swap`—resulting in zero third-party network requests and zero CDN latency.
- **Living Caryll Rune Astrolabe & Codex (`#runes`):** Explore `6` original `1px` geometric ink etching runes (`Hunter`, `Moon`, `Eye`, `Guidance`, `Blood Rapture`, `Formless Oedon`) displayed over 4 counter-rotating `0.75px` SVG survey rings with real-time GSAP `strokeDashoffset` ink etching, tactile grid/lantern cards, and an `IntersectionObserver`-paused ink-ember `<canvas>` (shifting to muted old-blood crimson + faster rotation at `INSIGHT // 99`). Includes full transcriptions, `INSIGHT // 99` altered Byrgenwerth readings, procedural ink-etch SFX, and persistent memory-altar equipping (`localStorage`) surfaced in the desktop header (and inside the mobile menu drawer).
- **Yharnam Vertical Elevation Map (`#map`):** Hybrid plate + `1px` telemetry survey spanning `+150m` down to `-200m` across `6` stacked chiaroscuro copperplate `.webp` engravings (`Astral Clocktower`, `Grand Cathedral`, `Central Yharnam`, `Old Yharnam`, `Byrgenwerth & Moonside Lake`, `Chalice Labyrinths`) blended seamlessly onto obsidian with lantern-focus illumination. Click or hover any tier to hear a descending stone/caliper detent tick, read archival survey notes, tint subterranean strata crimson & reveal occult depth rings at `INSIGHT // 99`, and jump straight into linked Hunter dossiers.
- **Archival Field Controls (`?`) Overlay:** Press **`?`** anywhere outside inputs (or click `Field Controls // ?` in the footer) to inspect keyboard bindings (`L`, `←`/`→`, `Esc`, `?`, `Tab`), Insight/Audio/Rune protocols, and a spoiler-free seal recovery counter (`00/03`–`03/03`).
- **Hidden `INSIGHT // 99` Third Cord Epilogue:** Raising Insight to `99` silently reveals `3` hidden archival seal triggers (`Abandoned Workshop`, `Byrgenwerth Memory`, and `Paleblood Vigil`). Recovering all three persists across reloads, plays a resonant harmonic bell swell (when audio is active), and unlocks the `Third Cord // Archive Sealed` footer coda featuring a custom `1px` geometric Paleblood Eclipse SVG plate and a `Reset Seals` option.
- **Archival Darkroom Plate Inspector:** Click any Hunter's oil portrait inside the Dossier Drawer to inspect the uncropped `3:4` painting full-bleed with catalog stamps and layered `Esc` close (closing the inspector first without dismissing the drawer underneath).
- **Victorian Workshop Weapon Blueprints:** Detailed SVG engineering drafting plates with diagonal cross-hatched steel `<pattern>` fills, caliper measurement rulers, `180°` pivot protractors, `INSIGHT // 99` crimson callout tinting, and crisp `L1` GSAP transforms + metallic glint sweeps for `Saw Cleaver` (hinged serrated blade), `Hunter Axe` (telescoping halberd & collar), and `Threaded Cane` (7-link articulated chain whip). Click the mode buttons or press **`L`** while viewing `#arsenal`.
- **Hunter & Adversary Dossier Drawer:** Seamless auto-drifting horizontal registry (`8` figures) opening an accessible right-anchored slide-over with `Esc` close, backdrop click close, `ArrowLeft` / `ArrowRight` wrapping navigation, `Tab` focus trap, body/Lenis scroll lock, and focus restoration.
- **Interactive Insight Level Toggle (`00` / `40` / `99`):** Header toggle persisted in `localStorage` with `aria-live="polite"` announcements, unlocking `// INSIGHT 40+` marginalia and `// INSIGHT 99` whispers.
- **Opt-In Archival Soundtrack & Mechanical SFX (`AUDIO // OFF` default):** Audio starts opt-in each session (honoring browser autoplay policies) while Master Volume (`0%–100%`) persists in `localStorage`. Lazy `AudioContext` initialization fades in the full-length looped `128kbps` `-14 LUFS` soundtrack (`/audio/theme.mp3`, `~0.28` gain) beneath crisp metallic `L1` latch pings, Insight bell swells, and drawer detent ticks. At `INSIGHT // 99`, a darker low-pass / low-shelf filter shift opens alongside the deepened cathedral wind bed. Automatically fades out when hidden (`document.hidden`) and falls back silently to the procedural drone if the audio file cannot load.
- **Chronology, Odometer Reels & Hero Paleblood Dust Canvas:** Scrubbed crimson timeline progress rail, zero-re-render vertical `0–9` GSAP odometer reels (`2015`, `22`, `26`, `99`), a static cached Blood Moon eclipse backdrop, and a featherweight DPR-capped `<canvas>` drifting `32–38` soft out-of-focus ash motes lazily upward/diagonally (smoothly transitioning into lifted muted-crimson embers at `INSIGHT // 99`, paused off-screen/hidden and fully disabled under `prefers-reduced-motion: reduce`).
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
