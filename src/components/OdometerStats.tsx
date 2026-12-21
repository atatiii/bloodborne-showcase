import { useEffect, useRef } from 'react';
import { ODOMETER_STATS } from '../data/stats';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

const REEL_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function OdometerStats() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        opacity: 0,
        y: 24,
        duration: DURATIONS.sm,
        stagger: 0.08,
        ease: EASES.circInOut,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          once: true,
        },
      });

      const reels = gsap.utils.toArray<HTMLElement>('[data-odometer-reel]');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          once: true,
        },
      });

      reels.forEach((reel, idx) => {
        const targetDigit = Number.parseInt(reel.dataset.targetDigit ?? '0', 10);
        const startDigit = (targetDigit + 6) % 10;
        // Clear initial inline CSS translateY so GSAP owns yPercent exclusively (no double offset)
        reel.style.transform = '';
        tl.fromTo(
          reel,
          { yPercent: -startDigit * 10 },
          {
            yPercent: -targetDigit * 10,
            duration: 0.95,
            ease: EASES.quintOut,
          },
          idx * 0.05
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="metrics"
      className="relative bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              04 // Archival Index
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Ledger Figures
            </h2>
          </div>
          <span className="text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
            Base Edition &amp; The Old Hunters
          </span>
        </div>

        {/* 4-column hairline grid with corner reticle ticks */}
        <div className="grid grid-cols-1 border-l border-t border-[var(--border-hairline)] md:grid-cols-2 lg:grid-cols-4">
          {ODOMETER_STATS.map((stat) => (
            <article
              key={stat.id}
              data-reveal
              data-odometer-value={stat.value}
              className="relative flex flex-col justify-between gap-12 border-b border-r border-[var(--border-hairline)] bg-[var(--bg-tint)] p-4 lg:gap-16 lg:p-5"
            >
              {/* 4px corner reticle ticks */}
              <span
                className="pointer-events-none absolute -left-px -top-px h-1.5 w-1.5 border-l border-t border-[var(--border-reticle)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute -right-px -top-px h-1.5 w-1.5 border-r border-t border-[var(--border-reticle)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute -bottom-px -left-px h-1.5 w-1.5 border-b border-l border-[var(--border-reticle)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute -bottom-px -right-px h-1.5 w-1.5 border-b border-r border-[var(--border-reticle)]"
                aria-hidden="true"
              />

              {/* Vertical rolling digit reels (zero React re-renders during animation) */}
              <div className="flex items-center gap-1 self-start border border-[var(--border-hairline)] bg-[#111114] px-2.5 py-2">
                <span className="sr-only">
                  {stat.label}: {stat.value}
                </span>
                {stat.digits.map((digit, idx) => (
                  <div
                    key={`${stat.id}-${idx}`}
                    aria-hidden="true"
                    className="h-11 w-8 overflow-hidden border border-white/[0.06] bg-black/70"
                  >
                    <div
                      data-odometer-reel
                      data-target-digit={digit}
                      className="flex flex-col will-change-transform"
                      style={{ transform: `translateY(-${Number(digit) * 10}%)` }}
                    >
                      {REEL_DIGITS.map((num) => (
                        <span
                          key={num}
                          className="flex h-11 w-full items-center justify-center font-[var(--font-display)] text-[1.75rem] leading-none text-[#E8E4DC] tabular-nums"
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-[12px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                  {stat.sublabel}
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-[1.25rem] uppercase tracking-[0.08em] text-[#E8E4DC]">
                  {stat.label}
                </h3>
                <p className="mt-2.5 text-[12px] leading-[1.6] text-[#8A8A8E]">
                  {stat.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
