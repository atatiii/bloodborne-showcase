import { useEffect, useRef } from 'react';
import { TIMELINE_ENTRIES } from '../data/timeline';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

export interface LoreTimelineProps {
  insight: InsightLevel;
}

export function LoreTimeline({ insight }: LoreTimelineProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLOListElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    const progress = progressRef.current;
    if (!section || !list || !progress) return;

    if (prefersReducedMotion()) {
      gsap.set(progress, { scaleY: 1 });
      return;
    }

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

      gsap.fromTo(
        progress,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: 'top 75%',
            end: 'bottom 65%',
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
      id="timeline"
      className="relative bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Header */}
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              03 // Chronology
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Chronicles of Yharnam
            </h2>
          </div>
          <span className="text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
            Five Historical Epochs
          </span>
        </div>

        {/* 9-column ledger rows (4 + 4 + 1 on desktop) with scrubbed crimson hairline rail */}
        <div className="relative pl-4 lg:pl-6">
          <div
            className="pointer-events-none absolute bottom-0 left-0 top-0 w-px bg-[var(--border-hairline)]"
            aria-hidden="true"
          >
            <div
              ref={progressRef}
              className="h-full w-full origin-top bg-[#790005]"
              style={{ transform: 'scaleY(1)' }}
            />
          </div>

          <ol ref={listRef} className="flex flex-col">
            {TIMELINE_ENTRIES.map((entry) => (
              <li
                key={entry.id}
                data-reveal
                className="hairline-top-inset grid grid-cols-1 items-start gap-4 bg-[var(--bg-tint)] px-3 py-6 transition-colors duration-[250ms] hover:bg-white/[0.035] lg:grid-cols-12 lg:gap-4 lg:py-8"
              >
                {/* Cols 1-4: Index & Era title */}
                <div className="lg:col-start-1 lg:col-span-4">
                  <div className="mb-2 flex items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    <span className="text-[var(--blood-text)]">{entry.index}</span>
                    <span>{entry.eraCode}</span>
                  </div>
                  <h3
                    className="font-[var(--font-display)] uppercase tracking-[0.05em] text-[#E8E4DC]"
                    style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.25rem)', lineHeight: 1.06 }}
                  >
                    {entry.title}
                  </h3>
                </div>

                {/* Cols 5-10: Multi-sentence lore prose */}
                <div className="lg:col-start-5 lg:col-span-6">
                  <p className="max-w-[64ch] text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
                    {entry.summary}
                  </p>
                  {insight >= 40 && (
                    <p
                      data-insight-marginalia={`timeline-${entry.id}`}
                      className="mt-2.5 max-w-[64ch] border-l border-[#790005] pl-3 text-[12px] leading-[1.55] text-[var(--blood-text)]"
                    >
                      // Insight 40+ — {entry.eldritchNote}
                    </p>
                  )}
                </div>

                {/* Cols 11-12: Location & record tag */}
                <div className="flex flex-row justify-between gap-2 text-[12px] uppercase tracking-[0.12em] lg:col-start-11 lg:col-span-2 lg:flex-col lg:items-end lg:text-right">
                  <span className="whitespace-nowrap text-[#E8E4DC]/80">{entry.location}</span>
                  <span className="whitespace-nowrap text-[#8A8A8E]/75">{entry.artifactTag}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="border-t border-[var(--border-hairline)]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
