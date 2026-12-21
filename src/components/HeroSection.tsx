import { useEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { formatInsightCode, type InsightLevel } from '../lib/insight';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface DustMote {
  x: number;
  y: number;
  size: number; // draw diameter in CSS px
  vx: number; // diagonal base drift px/sec
  vy: number; // upward base drift px/sec (negative)
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  alpha: number;
  emberTint: 'pale' | 'deep';
}

export interface HeroSectionProps {
  insight: InsightLevel;
}

/**
 * Pre-bake soft radial bokeh sprite on an offscreen 24x24 canvas once on mount
 * so each animation frame only runs cheap drawImage() blits with zero gradient allocations.
 */
function bakeMoteSprite(
  innerColor: string,
  midColor: string,
  outerColor: string
): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = 24;
  sprite.height = 24;
  const sCtx = sprite.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(12, 12, 0.5, 12, 12, 11.5);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.38, midColor);
    grad.addColorStop(1, outerColor);
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 24, 24);
  }
  return sprite;
}

function createMote(width: number, height: number, scatterY: boolean, index: number): DustMote {
  // Stratify across 3 depth tiers: distant crisp dust, mid ash, soft out-of-focus foreground motes
  const tier = index % 3;
  const size =
    tier === 0 ? 5 + Math.random() * 4 : tier === 1 ? 8 + Math.random() * 6 : 13 + Math.random() * 9;
  const vy =
    tier === 0 ? -(8 + Math.random() * 4) : tier === 1 ? -(11 + Math.random() * 5) : -(14 + Math.random() * 5);
  const alpha =
    tier === 0 ? 0.24 + Math.random() * 0.2 : tier === 1 ? 0.2 + Math.random() * 0.18 : 0.14 + Math.random() * 0.14;

  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : height + size + Math.random() * 24,
    size,
    vx: 3.5 + Math.random() * 6.5,
    vy,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.45 + Math.random() * 0.65,
    swayAmp: 6 + Math.random() * 12,
    alpha,
    emberTint: index % 2 === 0 ? 'pale' : 'deep',
  };
}

export function HeroSection({ insight }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const backdropCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const insightRef = useRef<InsightLevel>(insight);
  const redrawBackdropRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    insightRef.current = insight;
    redrawBackdropRef.current?.();
  }, [insight]);

  // ── 1. Static cached eclipse backdrop canvas (redraws ONLY on resize / Insight change) ──
  useEffect(() => {
    const canvas = backdropCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const drawBackdrop = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const level = insightRef.current;
      const coreAlpha = level === 99 ? 0.36 : level === 40 ? 0.25 : 0.14;
      const midAlpha = level === 99 ? 0.2 : level === 40 ? 0.13 : 0.06;

      ctx.clearRect(0, 0, width, height);

      const haze = ctx.createRadialGradient(
        width * 0.5,
        height * 0.36,
        14,
        width * 0.5,
        height * 0.36,
        Math.max(width, height) * 0.5
      );
      haze.addColorStop(0, `rgba(121, 0, 5, ${coreAlpha})`);
      haze.addColorStop(0.4, `rgba(74, 4, 4, ${midAlpha})`);
      haze.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      // Faint eclipse rings emerge as Insight rises to 40+ / 99
      if (level >= 40) {
        const cx = width * 0.5;
        const cy = height * 0.38;
        const baseR = Math.min(width, height) * 0.28;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
        ctx.strokeStyle =
          level === 99 ? 'rgba(194, 91, 95, 0.24)' : 'rgba(194, 91, 95, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (level === 99) {
          ctx.beginPath();
          ctx.setLineDash([4, 8]);
          ctx.arc(cx, cy, baseR * 1.24, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(121, 0, 5, 0.32)';
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
    };

    redrawBackdropRef.current = drawBackdrop;
    drawBackdrop();

    window.addEventListener('resize', drawBackdrop, { passive: true });
    return () => {
      redrawBackdropRef.current = null;
      window.removeEventListener('resize', drawBackdrop);
    };
  }, []);

  // ── 2. Featherweight DPR-capped soft ash / paleblood dust canvas ──
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = dustCanvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (prefersReducedMotion()) {
      canvas.dataset.dustState = 'disabled';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ashSprite = bakeMoteSprite(
      'rgba(232, 228, 220, 0.92)',
      'rgba(184, 182, 180, 0.34)',
      'rgba(140, 138, 140, 0)'
    );
    const paleEmberSprite = bakeMoteSprite(
      'rgba(194, 91, 95, 0.95)',
      'rgba(121, 0, 5, 0.42)',
      'rgba(74, 4, 4, 0)'
    );
    const deepEmberSprite = bakeMoteSprite(
      'rgba(121, 0, 5, 0.95)',
      'rgba(74, 4, 4, 0.45)',
      'rgba(0, 0, 0, 0)'
    );

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = 0;
    let isInView = true;
    let crimsonMix = insightRef.current === 99 ? 1 : 0;
    let motes: DustMote[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 600 ? 32 : 38;
      motes = Array.from({ length: count }, (_, idx) => createMote(width, height, true, idx));
    };

    const drawFrame = (dt: number) => {
      const targetMix = insightRef.current === 99 ? 1 : 0;
      if (dt > 0) {
        const lerpRate = Math.min(1, dt * 1.4);
        crimsonMix += (targetMix - crimsonMix) * lerpRate;
        if (Math.abs(targetMix - crimsonMix) < 0.004) {
          crimsonMix = targetMix;
        }
      }

      const liftFactor = 1 + crimsonMix * 0.42;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (dt > 0) {
          m.x += m.vx * dt;
          m.y += m.vy * dt * liftFactor;
          m.swayPhase += m.swaySpeed * dt;

          if (m.y < -m.size) {
            motes[i] = createMote(width, height, false, i);
            continue;
          }
          if (m.x > width + m.size) m.x = -m.size;
          if (m.x < -m.size) m.x = width + m.size;
        }

        const drawX = m.x + Math.sin(m.swayPhase) * m.swayAmp;
        const half = m.size * 0.5;
        const edgeFade = Math.min(1, Math.max(0, (height - m.y) / 48), Math.max(0, (m.y + m.size) / 64));
        const baseAlpha = m.alpha * edgeFade;

        if (crimsonMix < 0.995) {
          ctx.globalAlpha = baseAlpha * (1 - crimsonMix);
          ctx.drawImage(ashSprite, drawX - half, m.y - half, m.size, m.size);
        }
        if (crimsonMix > 0.005) {
          ctx.globalAlpha = Math.min(0.85, baseAlpha * 1.25 * crimsonMix);
          ctx.drawImage(
            m.emberTint === 'pale' ? paleEmberSprite : deepEmberSprite,
            drawX - half,
            m.y - half,
            m.size,
            m.size
          );
        }
      }

      ctx.globalAlpha = 1;
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      canvas.dataset.dustState = 'paused';
    };

    const loop = (now: number) => {
      if (!isInView || document.hidden) {
        stopLoop();
        return;
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      drawFrame(dt);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (rafId || !isInView || document.hidden) return;
      lastTime = 0;
      canvas.dataset.dustState = 'running';
      rafId = window.requestAnimationFrame(loop);
    };

    resize();
    drawFrame(0);
    startLoop();

    const onResize = () => {
      resize();
      if (!isInView || document.hidden) {
        drawFrame(0);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 }
    );

    observer.observe(section);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Subtle GPU-composited scroll parallax on hero eclipse/ash layers
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-parallax]',
        { y: -18 },
        {
          y: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hunt"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#000000] pt-[39px]"
    >
      {/* Static cached Blood Moon eclipse backdrop inside parallax wrapper */}
      <div
        data-hero-parallax
        className="pointer-events-none absolute -inset-y-5 inset-x-0 z-0 will-change-transform"
        aria-hidden="true"
      >
        <canvas
          ref={backdropCanvasRef}
          data-hero-backdrop-canvas
          className="h-full w-full"
          aria-hidden="true"
        />
      </div>

      {/* Featherweight DPR-capped soft ash / paleblood dust canvas */}
      <canvas
        ref={dustCanvasRef}
        data-hero-dust-canvas
        data-dust-insight={formatInsightCode(insight)}
        data-dust-state="paused"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      />

      {/* Vertical center axis hairline */}
      <div
        className="pointer-events-none absolute inset-y-0 left-1/2 z-[3] hidden w-px -translate-x-1/2 bg-[var(--border-hairline)] lg:block"
        aria-hidden="true"
      />

      <div className="shell-container relative z-10 flex flex-1 flex-col justify-between py-10 lg:py-16">
        {/* Top telemetry row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
          <span>Yharnam // 51°N</span>
          <span className="hidden text-[#E8E4DC]/80 sm:inline">
            Paleblood Archival Record
          </span>
          <span>Est. 2015</span>
        </div>

        {/* Central monumental title block */}
        <div className="mx-auto my-auto flex max-w-4xl flex-col items-center py-14 text-center lg:py-20">
          <div className="mb-5 flex items-center gap-3 text-[12px] uppercase tracking-[0.22em] text-[#8A8A8E]">
            <span className="h-px w-8 bg-[#790005]" aria-hidden="true" />
            <span>
              {insight === 99 ? 'Blood Moon Descends' : insight === 40 ? 'The Veil Thins' : 'Unofficial Fan Tribute'}
            </span>
            <span className="h-px w-8 bg-[#790005]" aria-hidden="true" />
          </div>

          <h1
            className="font-[var(--font-display)] font-normal uppercase text-[#E8E4DC]"
            style={{
              fontSize: 'clamp(2.75rem, 8.2vw, 5.5rem)',
              lineHeight: 0.96,
              letterSpacing: '0.1em',
            }}
          >
            The Hunt
          </h1>

          <p className="mt-6 max-w-xl text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
            A nocturnal study of Yharnam’s falling spires, the oath-bound hunters who walk the
            Dream, and the mechanical blood-stained craft of the Healing Church.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#hunters"
              className="group inline-flex items-center gap-2 border border-[#E8E4DC]/40 bg-[#0A0A0C] px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/40"
            >
              <span>Inspect Dossiers</span>
              <ArrowDownRight
                size={14}
                strokeWidth={1.5}
                className="transition-transform duration-[250ms] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
              />
            </a>
            <a
              href="#lore"
              className="inline-flex items-center border border-[var(--border-hairline)] px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E] transition-colors duration-[250ms] hover:border-[#E8E4DC]/40 hover:text-[#E8E4DC]"
            >
              Read Prologue
            </a>
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className="grid grid-cols-2 items-end gap-3 border-t border-[var(--border-hairline)] pt-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E] lg:grid-cols-3">
          <span className="whitespace-nowrap">
            Idx // 00<span className="hidden sm:inline"> — Prologue</span>
          </span>
          <span className="hidden justify-center lg:flex">
            {insight === 99 ? 'Behold a Paleblood Sky' : 'Seek Paleblood to Transcend'}
          </span>
          <span className="whitespace-nowrap text-right text-[#E8E4DC]/75">Scroll to Enter</span>
        </div>
      </div>

      {/* Bottom fade vignette */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-32"
        style={{
          backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0), #000000)',
        }}
        aria-hidden="true"
      />
    </section>
  );
}
