import { useEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import type { InsightLevel } from '../lib/insight';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface AshParticle {
  x: number;
  y: number;
  r: number;
  vx: number; // px/sec
  vy: number; // px/sec
  alpha: number;
  crimson: boolean;
}

export interface HeroSectionProps {
  insight: InsightLevel;
}

export function HeroSection({ insight }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const insightRef = useRef<InsightLevel>(insight);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    insightRef.current = insight;
    redrawRef.current?.();
  }, [insight]);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isInView = true;
    let lastTime = 0;
    let cachedHaze: CanvasGradient | null = null;
    let cachedInsight: InsightLevel = insightRef.current;
    let particles: AshParticle[] = [];

    const createParticles = (count: number): AshParticle[] =>
      Array.from({ length: count }, (_, idx) => {
        const crimson = idx % 8 === 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: crimson ? 1.4 + Math.random() * 1.4 : 0.7 + Math.random() * 1.2,
          vx: (Math.random() - 0.5) * 14,
          vy: -(9 + Math.random() * 17),
          alpha: crimson ? 0.18 + Math.random() * 0.24 : 0.08 + Math.random() * 0.22,
          crimson,
        };
      });

    const buildGradient = () => {
      const level = insightRef.current;
      cachedInsight = level;
      const coreAlpha = level === 99 ? 0.36 : level === 40 ? 0.25 : 0.14;
      const midAlpha = level === 99 ? 0.2 : level === 40 ? 0.13 : 0.06;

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
      cachedHaze = haze;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGradient();
      const count = width < 600 ? 36 : 72;
      particles = createParticles(count);
    };

    const drawFrame = (dt: number) => {
      const level = insightRef.current;
      if (level !== cachedInsight) {
        buildGradient();
      }

      ctx.clearRect(0, 0, width, height);

      if (cachedHaze) {
        ctx.fillStyle = cachedHaze;
        ctx.fillRect(0, 0, width, height);
      }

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

      for (const p of particles) {
        if (dt > 0) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -8) {
            p.y = height + 8;
            p.x = Math.random() * width;
          }
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }
        const boostedAlpha = p.crimson
          ? Math.min(0.62, p.alpha * (level === 99 ? 1.55 : level === 40 ? 1.25 : 1))
          : p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.crimson
          ? `rgba(121, 0, 5, ${boostedAlpha})`
          : `rgba(232, 228, 220, ${boostedAlpha})`;
        ctx.fill();
      }
    };

    redrawRef.current = () => {
      buildGradient();
      drawFrame(0);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    };

    const loop = (now: number) => {
      if (reduceMotion || !isInView || document.hidden) {
        stopLoop();
        return;
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      drawFrame(dt);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (reduceMotion || rafId || !isInView || document.hidden) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(loop);
    };

    resize();
    drawFrame(0);

    const onResize = () => {
      resize();
      if (reduceMotion || !isInView) {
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
        const entry = entries[0];
        isInView = Boolean(entry?.isIntersecting);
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

    startLoop();

    return () => {
      redrawRef.current = null;
      stopLoop();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Subtle GPU-composited scroll parallax on hero eclipse/ash canvas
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
      {/* Ash & paleblood particle canvas inside parallax wrapper */}
      <div
        data-hero-parallax
        className="pointer-events-none absolute -inset-y-5 inset-x-0 will-change-transform"
        aria-hidden="true"
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full"
          aria-hidden="true"
        />
      </div>

      {/* Vertical center axis hairline */}
      <div
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-[var(--border-hairline)] lg:block"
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
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
        style={{
          backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0), #000000)',
        }}
        aria-hidden="true"
      />
    </section>
  );
}
