import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { CordId } from '../data/cords';
import { CARYLL_RUNES, type CaryllRune, type RuneId } from '../data/runes';
import { playRuneSfx } from '../lib/audio';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';
import { RuneGlyph } from './RuneGlyph';

export interface CaryllRunesSectionProps {
  insight: InsightLevel;
  sfxEnabled: boolean;
  equippedRuneId: RuneId | null;
  onToggleEquip: (id: RuneId) => void;
  foundCords: readonly CordId[];
  onCollectCord: (id: CordId, triggerEl?: HTMLButtonElement | null) => void;
}

interface EmberMote {
  x: number;
  y: number;
  r: number;
  vy: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  alpha: number;
  accent: boolean;
}

const CX = 180;
const CY = 100;

const DEGREE_TICKS = Array.from({ length: 36 }, (_, idx) => {
  const deg = idx * 10;
  const rad = (deg * Math.PI) / 180;
  const isCardinal = deg % 90 === 0;
  const isMajor = deg % 30 === 0;
  const rOuter = 86;
  const rInner = isCardinal ? 77 : isMajor ? 80 : 82.5;
  return {
    key: deg,
    x1: (CX + Math.cos(rad) * rInner).toFixed(2),
    y1: (CY + Math.sin(rad) * rInner).toFixed(2),
    x2: (CX + Math.cos(rad) * rOuter).toFixed(2),
    y2: (CY + Math.sin(rad) * rOuter).toFixed(2),
    isCardinal,
  };
});

const VERNIER_TICKS = Array.from({ length: 8 }, (_, idx) => {
  const deg = idx * 45 + 22.5;
  const rad = (deg * Math.PI) / 180;
  return {
    key: deg,
    x1: (CX + Math.cos(rad) * 53).toFixed(2),
    y1: (CY + Math.sin(rad) * 53).toFixed(2),
    x2: (CX + Math.cos(rad) * 61).toFixed(2),
    y2: (CY + Math.sin(rad) * 61).toFixed(2),
  };
});

const EMBER_COUNT = 26;

function createMote(width: number, height: number, scatterY: boolean): EmberMote {
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : height + 4 + Math.random() * 16,
    r: 0.65 + Math.random() * 0.8,
    vy: 7 + Math.random() * 11,
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: 0.6 + Math.random() * 0.9,
    driftAmp: 5 + Math.random() * 9,
    alpha: 0.16 + Math.random() * 0.34,
    accent: Math.random() < 0.35,
  };
}

export function CaryllRunesSection({
  insight,
  sfxEnabled,
  equippedRuneId,
  onToggleEquip,
  foundCords,
  onCollectCord,
}: CaryllRunesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const textMetaRef = useRef<HTMLDivElement | null>(null);
  const plateStageRef = useRef<HTMLDivElement | null>(null);
  const altarGlyphRef = useRef<SVGSVGElement | null>(null);
  const emberCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hasMountedRef = useRef(false);
  const insightRef = useRef<InsightLevel>(insight);
  const cord2Found = foundCords.includes('cord-2');

  const [selectedId, setSelectedId] = useState<RuneId>(equippedRuneId ?? CARYLL_RUNES[0].id);

  insightRef.current = insight;

  const activeRune: CaryllRune =
    CARYLL_RUNES.find((rune) => rune.id === selectedId) ?? CARYLL_RUNES[0];
  const equippedRune = equippedRuneId
    ? CARYLL_RUNES.find((rune) => rune.id === equippedRuneId) ?? null
    : null;
  const isSelectedEquipped = equippedRuneId === activeRune.id;
  const isInsight99 = insight === 99;

  // Scroll-in reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        opacity: 0,
        y: 24,
        duration: DURATIONS.sm,
        stagger: 0.08,
        ease: EASES.circInOut,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  // Subtle metadata fade on rune change (keeps the astrolabe plate steady without flashing)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (prefersReducedMotion() || !textMetaRef.current) return;

    gsap.killTweensOf(textMetaRef.current);
    gsap.fromTo(
      textMetaRef.current,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: DURATIONS.sm,
        ease: EASES.circInOut,
        clearProps: 'transform,opacity',
      }
    );
  }, [selectedId]);

  // Real-time ink etching stroke animation whenever the active rune changes
  useEffect(() => {
    const stage = plateStageRef.current;
    const svg = altarGlyphRef.current;
    if (!stage || !svg) return;

    if (prefersReducedMotion()) {
      stage.dataset.etchState = 'static';
      return;
    }

    const ctx = gsap.context(() => {
      const strokes = Array.from(svg.querySelectorAll<SVGGeometryElement>('[data-rune-stroke]'));
      if (strokes.length === 0) {
        stage.dataset.etchState = 'complete';
        return;
      }

      const lengths = strokes.map((el) => {
        try {
          return Math.ceil(el.getTotalLength()) + 1;
        } catch {
          return 120;
        }
      });

      strokes.forEach((el, idx) => {
        gsap.set(el, {
          strokeDasharray: lengths[idx],
          strokeDashoffset: lengths[idx],
        });
      });

      stage.dataset.etchState = 'etching';
      gsap.to(strokes, {
        strokeDashoffset: 0,
        duration: 0.65,
        stagger: 0.045,
        ease: 'power2.out',
        clearProps: 'strokeDasharray,strokeDashoffset',
        onComplete: () => {
          stage.dataset.etchState = 'complete';
        },
      });
    }, svg);

    return () => ctx.revert();
  }, [selectedId]);

  // Lightweight ink-ember <canvas> layer paused when off-screen or hidden, disabled for reduced motion
  useEffect(() => {
    const canvas = emberCanvasRef.current;
    const host = plateStageRef.current;
    if (!canvas || !host) return;

    if (prefersReducedMotion()) {
      canvas.dataset.emberActive = 'false';
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.dataset.emberActive = 'false';
      return;
    }

    canvas.dataset.emberActive = 'true';

    let width = 320;
    let height = 208;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let motes: EmberMote[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let isVisible = false;
    let isTabHidden = document.hidden;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (motes.length === 0) {
        motes = Array.from({ length: EMBER_COUNT }, () => createMote(width, height, true));
      }
    };

    resize();

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      if (!isVisible || isTabHidden) {
        rafId = null;
        return;
      }

      if (lastTime === 0) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const highInsight = insightRef.current === 99;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y -= m.vy * dt * (highInsight ? 1.25 : 1);
        m.driftPhase += m.driftSpeed * dt;
        const drawX = m.x + Math.sin(m.driftPhase) * m.driftAmp;

        if (m.y < -8) {
          motes[i] = createMote(width, height, false);
          continue;
        }

        const edgeFade = Math.min(1, Math.max(0, (height - m.y) / 36), Math.max(0, m.y / 32));
        const alpha = (m.alpha * edgeFade).toFixed(3);
        ctx.fillStyle = highInsight
          ? m.accent
            ? `rgba(194, 91, 95, ${alpha})`
            : `rgba(121, 0, 5, ${alpha})`
          : `rgba(232, 228, 220, ${alpha})`;

        ctx.beginPath();
        ctx.arc(drawX, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || !isVisible || isTabHidden) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(host);

    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const handleCardPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rim = event.currentTarget.querySelector<HTMLElement>('.rune-lantern-rim');
    if (!rim) return;
    const rect = event.currentTarget.getBoundingClientRect();
    rim.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    rim.style.setProperty('--my', `${event.clientY - rect.top}px`);
    rim.dataset.lanternActive = 'true';
  };

  const handleCardPointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    const rim = event.currentTarget.querySelector<HTMLElement>('.rune-lantern-rim');
    if (!rim) return;
    rim.dataset.lanternActive = 'false';
  };

  const handleSelectRune = (id: RuneId) => {
    if (id === selectedId) return;
    setSelectedId(id);
    if (sfxEnabled) {
      playRuneSfx(false);
    }
  };

  const handleEquipClick = () => {
    if (sfxEnabled) {
      playRuneSfx(true);
    }
    onToggleEquip(activeRune.id);
  };

  return (
    <section
      ref={sectionRef}
      id="runes"
      className="relative border-t border-[var(--border-hairline)] bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Header row */}
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              06 // Memory Altar
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Caryll Runes Codex
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
            <span>{equippedRune ? `Etched // ${equippedRune.name}` : 'Altar // Unbound'}</span>
            {isInsight99 && (
              <span className="border border-[#790005] bg-[#4A0404]/25 px-2 py-0.5 text-[11px] text-[#C25B5F]">
                Insight 99 // Unsealed
              </span>
            )}
          </div>
        </div>

        {/* Main 12-col archival grid */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-start">
          {/* Left 7 cols: 2x3 / 3x2 tactile rune etching grid */}
          <div
            data-reveal
            role="group"
            aria-label="Caryll runes collection"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-7"
          >
            {CARYLL_RUNES.map((rune) => {
              const isSelected = rune.id === selectedId;
              const isEquipped = rune.id === equippedRuneId;
              return (
                <button
                  key={rune.id}
                  type="button"
                  data-rune-card={rune.id}
                  aria-pressed={isSelected}
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={handleCardPointerLeave}
                  onClick={() => handleSelectRune(rune.id)}
                  className={`rune-card-surface group relative flex flex-col justify-between overflow-hidden border p-4 text-left transition-colors duration-[250ms] ${
                    isSelected
                      ? 'border-[#790005] bg-[#4A0404]/20 text-[#E8E4DC]'
                      : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#E8E4DC] hover:border-white/25'
                  }`}
                >
                  {/* Cursor-tracked brass lantern highlight (desktop fine pointers only) */}
                  <span
                    className="rune-lantern-rim pointer-events-none absolute inset-0"
                    data-lantern-active="false"
                    aria-hidden="true"
                  />

                  {/* 4px corner reticle ticks */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-0 top-0 z-10 h-1.5 w-1.5 border-l border-t transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/55'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-0 top-0 z-10 h-1.5 w-1.5 border-r border-t transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/55'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 left-0 z-10 h-1.5 w-1.5 border-b border-l transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/55'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 right-0 z-10 h-1.5 w-1.5 border-b border-r transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/55'
                    }`}
                  />

                  <div className="relative z-10 flex w-full items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em]">
                    <span className="text-[#8A8A8E]">{rune.code}</span>
                    {isEquipped && (
                      <span className="border border-[#790005] bg-[#4A0404]/35 px-1.5 py-0.5 text-[10px] tracking-[0.1em] text-[#C25B5F]">
                        Etched
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 my-5 flex items-center justify-center">
                    <RuneGlyph
                      id={rune.id}
                      size={46}
                      accentCrimson={isSelected || isEquipped}
                      className={`transition-colors duration-[250ms] ${
                        isSelected
                          ? 'text-[#E8E4DC]'
                          : 'text-[#E8E4DC]/75 group-hover:text-[#E8E4DC]'
                      }`}
                    />
                  </div>

                  <div className="relative z-10">
                    <p className="font-[var(--font-display)] text-[0.95rem] uppercase tracking-[0.06em] text-[#E8E4DC]">
                      {rune.name}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[#8A8A8E]">
                      {rune.category}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 5 cols: Living Byrgenwerth transcription panel */}
          <div
            data-reveal
            data-rune-panel={activeRune.id}
            className="flex flex-col border border-[var(--border-hairline)] bg-[#0A0A0C] p-5 lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                  {activeRune.code} // {activeRune.category}
                </p>
                <h3
                  data-rune-panel-title
                  className="mt-1.5 font-[var(--font-display)] text-[1.75rem] uppercase tracking-[0.06em] text-[#E8E4DC]"
                >
                  {activeRune.name}
                </h3>
              </div>
              {isSelectedEquipped && (
                <span className="shrink-0 border border-[#790005] bg-[#4A0404]/30 px-2 py-1 text-[11px] uppercase tracking-[0.12em] text-[#E8E4DC]">
                  Active
                </span>
              )}
            </div>

            {/* Living Byrgenwerth Ink Plate & Counter-Rotating Astrolabe */}
            <div
              ref={plateStageRef}
              data-astrolabe-plate
              data-insight-99={isInsight99 ? 'true' : 'false'}
              className={`relative mt-5 flex h-[208px] items-center justify-center overflow-hidden border bg-[#08080A] transition-colors duration-[300ms] ${
                isInsight99 ? 'border-[#790005]/70' : 'border-[var(--border-hairline)]'
              }`}
            >
              {/* Subtle radial vellum vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage: isInsight99
                    ? 'radial-gradient(ellipse at 50% 50%, rgba(121,0,5,0.16) 0%, rgba(10,10,12,0.75) 60%, rgba(0,0,0,0.96) 100%)'
                    : 'radial-gradient(ellipse at 50% 50%, rgba(232,228,220,0.05) 0%, rgba(10,10,12,0.72) 62%, rgba(0,0,0,0.96) 100%)',
                }}
              />

              {/* Subtle ink-ember floating mote canvas */}
              <canvas
                ref={emberCanvasRef}
                data-ink-ember-canvas
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              />

              {/* 4px inner plate corner registration ticks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-20 h-2 w-2 border-l border-t border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 z-20 h-2 w-2 border-r border-t border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 z-20 h-2 w-2 border-b border-l border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 z-20 h-2 w-2 border-b border-r border-[var(--border-reticle)]"
              />

              {/* Counter-rotating Astrolabe SVG */}
              <svg
                aria-hidden="true"
                data-astrolabe-svg
                viewBox="0 0 360 200"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {/* Static cardinal crosshairs */}
                <line x1="12" y1="100" x2="348" y2="100" stroke="rgba(232,228,220,0.07)" strokeWidth="0.75" />
                <line x1="180" y1="8" x2="180" y2="192" stroke="rgba(232,228,220,0.07)" strokeWidth="0.75" />

                {/* Ring 1: Outer degree ring (CW) */}
                <g
                  data-astrolabe-ring="1"
                  className="astrolabe-ring-cw"
                  style={{ '--ring-dur': isInsight99 ? '54s' : '92s' } as CSSProperties}
                >
                  <circle
                    cx={CX}
                    cy={CY}
                    r="86"
                    stroke={isInsight99 ? 'rgba(121,0,5,0.42)' : 'rgba(232,228,220,0.12)'}
                    strokeWidth="0.75"
                  />
                  {DEGREE_TICKS.map((tick) => (
                    <line
                      key={tick.key}
                      x1={tick.x1}
                      y1={tick.y1}
                      x2={tick.x2}
                      y2={tick.y2}
                      stroke={
                        tick.isCardinal
                          ? isInsight99
                            ? 'rgba(194,91,95,0.55)'
                            : 'rgba(232,228,220,0.28)'
                          : 'rgba(232,228,220,0.12)'
                      }
                      strokeWidth="0.75"
                    />
                  ))}
                </g>

                {/* Ring 2: Lunar phase ring (CCW) */}
                <g
                  data-astrolabe-ring="2"
                  className="astrolabe-ring-ccw"
                  style={{ '--ring-dur': isInsight99 ? '38s' : '64s' } as CSSProperties}
                >
                  <circle
                    cx={CX}
                    cy={CY}
                    r="72"
                    stroke={isInsight99 ? 'rgba(194,91,95,0.34)' : 'rgba(232,228,220,0.11)'}
                    strokeWidth="0.75"
                    strokeDasharray="3 5"
                  />
                  {/* Four lunar phase notches */}
                  <circle cx={CX} cy={CY - 72} r="3" fill="#08080A" stroke="rgba(232,228,220,0.34)" strokeWidth="0.75" />
                  <circle cx={CX + 72} cy={CY} r="3" fill={isInsight99 ? '#790005' : 'rgba(232,228,220,0.24)'} stroke="rgba(232,228,220,0.34)" strokeWidth="0.75" />
                  <circle cx={CX} cy={CY + 72} r="3" fill="#08080A" stroke={isInsight99 ? '#C25B5F' : 'rgba(232,228,220,0.34)'} strokeWidth="0.75" />
                  <path
                    d={`M${CX - 72} ${CY - 3} A3 3 0 1 1 ${CX - 72} ${CY + 3} A1.8 3 0 1 0 ${CX - 72} ${CY - 3} Z`}
                    fill="rgba(232,228,220,0.32)"
                  />
                </g>

                {/* Ring 3: Vernier arc ring (CW) */}
                <g
                  data-astrolabe-ring="3"
                  className="astrolabe-ring-cw"
                  style={{ '--ring-dur': isInsight99 ? '24s' : '44s' } as CSSProperties}
                >
                  <circle
                    cx={CX}
                    cy={CY}
                    r="58"
                    stroke={isInsight99 ? 'rgba(194,91,95,0.46)' : 'rgba(232,228,220,0.16)'}
                    strokeWidth="0.75"
                    strokeDasharray="24 14"
                  />
                  {VERNIER_TICKS.map((tick) => (
                    <line
                      key={tick.key}
                      x1={tick.x1}
                      y1={tick.y1}
                      x2={tick.x2}
                      y2={tick.y2}
                      stroke={isInsight99 ? 'rgba(194,91,95,0.42)' : 'rgba(232,228,220,0.18)'}
                      strokeWidth="0.75"
                    />
                  ))}
                </g>

                {/* Ring 4: Inner ocular ring (CCW) */}
                <g
                  data-astrolabe-ring="4"
                  className="astrolabe-ring-ccw"
                  style={{ '--ring-dur': isInsight99 ? '16s' : '30s' } as CSSProperties}
                >
                  <circle
                    cx={CX}
                    cy={CY}
                    r="44"
                    stroke={isInsight99 ? 'rgba(121,0,5,0.72)' : 'rgba(232,228,220,0.12)'}
                    strokeWidth="0.75"
                  />
                  <line x1={CX} y1={CY - 44} x2={CX} y2={CY - 38} stroke={isInsight99 ? '#C25B5F' : 'rgba(232,228,220,0.28)'} strokeWidth="0.75" />
                  <line x1={CX} y1={CY + 38} x2={CX} y2={CY + 44} stroke={isInsight99 ? '#C25B5F' : 'rgba(232,228,220,0.28)'} strokeWidth="0.75" />
                  <line x1={CX - 44} y1={CY} x2={CX - 38} y2={CY} stroke={isInsight99 ? '#C25B5F' : 'rgba(232,228,220,0.28)'} strokeWidth="0.75" />
                  <line x1={CX + 38} y1={CY} x2={CX + 44} y2={CY} stroke={isInsight99 ? '#C25B5F' : 'rgba(232,228,220,0.28)'} strokeWidth="0.75" />
                </g>
              </svg>

              {/* Archival plate coordinates (HTML overlays so labels never clip under SVG slice) */}
              <span className="pointer-events-none absolute left-2.5 top-2 z-20 text-[9.5px] uppercase tracking-[0.12em] text-[#8A8A8E]/75">
                Byrgenwerth // 51°28&apos;N
              </span>
              <span
                className={`pointer-events-none absolute right-2.5 top-2 z-20 text-[9.5px] uppercase tracking-[0.12em] transition-colors duration-[300ms] ${
                  isInsight99 ? 'text-[#C25B5F]' : 'text-[#8A8A8E]/75'
                }`}
              >
                {isInsight99 ? 'Azimuth // 099°' : 'Azimuth // 000°'}
              </span>

              {/* Real-time etched active Caryll Rune */}
              <RuneGlyph
                key={activeRune.id}
                svgRef={altarGlyphRef}
                id={activeRune.id}
                size={112}
                accentCrimson
                className="relative z-10 text-[#E8E4DC]"
              />

              <span className="pointer-events-none absolute bottom-2 left-2.5 z-20 text-[10px] uppercase tracking-[0.14em] text-[#8A8A8E]/75">
                {activeRune.code} // Etching
              </span>
              <span className="pointer-events-none absolute bottom-2 right-2.5 z-20 text-[10px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                Ink Plate // 1:1
              </span>
            </div>

            <div ref={textMetaRef}>
              {/* Mechanical effect bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-[var(--border-hairline)] bg-black/50 px-3 py-2 text-[12px]">
                <span className="uppercase tracking-[0.12em] text-[#8A8A8E]">Effect //</span>
                <span className="text-[#E8E4DC]">{activeRune.effect}</span>
              </div>

              {/* Archival transcription prose */}
              <p className="mt-4 text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
                {activeRune.transcription}
              </p>

              {/* Insight 99 altered marginalia */}
              {isInsight99 ? (
                <div
                  data-rune-insight-99
                  className="mt-4 border-l-2 border-[#790005] bg-[#4A0404]/15 px-3.5 py-2.5"
                >
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#C25B5F]">
                    Insight 99 // Byrgenwerth Reading
                  </p>
                  <p className="mt-1.5 text-[13px] italic leading-[1.6] text-[#E8E4DC]/90">
                    {activeRune.insight99Note}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#790005]/35 pt-2.5 text-[11px] uppercase tracking-[0.12em]">
                    <span className="text-[#8A8A8E]">Seal 02 // Byrgenwerth Memory</span>
                    <button
                      type="button"
                      data-cord-seal="cord-2"
                      data-cord-collected={cord2Found ? 'true' : 'false'}
                      disabled={cord2Found}
                      onClick={(e) => onCollectCord('cord-2', e.currentTarget)}
                      className={`border px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] transition-colors duration-[250ms] ${
                        cord2Found
                          ? 'cursor-default border-[var(--border-hairline)] bg-black/40 text-[#8A8A8E]'
                          : 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC] hover:bg-[#4A0404]/45'
                      }`}
                    >
                      {cord2Found ? 'Recovered // 02' : 'Unseal Fragment'}
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  data-rune-insight-locked
                  className="mt-4 flex items-center justify-between gap-2 border border-dashed border-[var(--border-hairline)] bg-black/35 px-3 py-2.5 text-[11px] uppercase tracking-[0.12em] text-[#8A8A8E]"
                >
                  <span>REQ // INSIGHT 99 — Altered Transcription Redacted</span>
                  <span className="shrink-0 text-[#C25B5F]">Sealed</span>
                </div>
              )}
            </div>

            {/* Etch / Equip action */}
            <button
              type="button"
              data-equip-rune-btn
              onClick={handleEquipClick}
              aria-pressed={isSelectedEquipped}
              className={`mt-5 w-full border px-4 py-3 text-[12px] uppercase tracking-[0.16em] transition-colors duration-[250ms] ${
                isSelectedEquipped
                  ? 'border-[#790005] bg-[#4A0404]/30 text-[#E8E4DC] hover:bg-[#4A0404]/45'
                  : 'border-[var(--border-hairline)] bg-black/60 text-[#E8E4DC] hover:border-[#790005] hover:bg-[#4A0404]/15'
              }`}
            >
              {isSelectedEquipped ? 'Remove Etched Rune' : 'Etch Into Memory'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
