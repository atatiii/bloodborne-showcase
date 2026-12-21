import { useEffect, useRef, useState } from 'react';
import { ODOMETER_STATS } from '../data/stats';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

function getStartValue(target: number): number {
  if (target >= 1000) return target - 35;
  return 0;
}

export function OdometerStats() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [displayValues, setDisplayValues] = useState<string[]>(() =>
    ODOMETER_STATS.map((s) => s.value)
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const targets = ODOMETER_STATS.map((s) => Number.parseInt(s.value, 10));
    const widths = ODOMETER_STATS.map((s) => s.digits.length);
    const counters = targets.map((t) => ({ val: getStartValue(t) }));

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

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          once: true,
        },
        onComplete: () => {
          setDisplayValues(ODOMETER_STATS.map((s) => s.value));
        },
      });

      counters.forEach((counter, idx) => {
        tl.to(
          counter,
          {
            val: targets[idx],
            duration: 0.95,
            ease: EASES.quintOut,
            onUpdate: () => {
              const formatted = String(Math.round(counter.val)).padStart(widths[idx], '0');
              setDisplayValues((prev) => {
                if (prev[idx] === formatted) return prev;
                const next = [...prev];
                next[idx] = formatted;
                return next;
              });
            },
          },
          idx * 0.07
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
          {ODOMETER_STATS.map((stat, statIdx) => {
            const currentDigits = (displayValues[statIdx] ?? stat.value).split('');
            return (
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

                {/* Digit tile tray */}
                <div
                  className="flex items-center gap-1 self-start border border-[var(--border-hairline)] bg-[#111114] px-2.5 py-2"
                  aria-label={`${stat.label}: ${stat.value}`}
                >
                  {currentDigits.map((digit, idx) => (
                    <span
                      key={`${stat.id}-${idx}`}
                      data-odometer-digit
                      className="inline-flex h-11 w-8 items-center justify-center border border-white/[0.06] bg-black/70 font-[var(--font-display)] text-[1.75rem] leading-none text-[#E8E4DC] tabular-nums"
                    >
                      {digit}
                    </span>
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
