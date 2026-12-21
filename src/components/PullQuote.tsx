import { useEffect, useRef } from 'react';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

export interface PullQuoteProps {
  insight: InsightLevel;
}

export function PullQuote({ insight }: PullQuoteProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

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

  return (
    <section
      ref={sectionRef}
      aria-label="Archival quote"
      className="relative border-y border-[var(--border-hairline)] bg-[#0A0A0C]/60 py-16 lg:py-24"
    >
      <div className="shell-container">
        <div
          data-reveal
          className="relative mx-auto max-w-4xl border-x border-[var(--border-hairline)] px-6 py-8 text-center md:px-12 lg:py-12"
        >
          {/* Corner reticle ticks */}
          <span
            className="pointer-events-none absolute -left-px -top-px h-2 w-2 border-l border-t border-[var(--border-reticle)]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -right-px -top-px h-2 w-2 border-r border-t border-[var(--border-reticle)]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -bottom-px -left-px h-2 w-2 border-b border-l border-[var(--border-reticle)]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -bottom-px -right-px h-2 w-2 border-b border-r border-[var(--border-reticle)]"
            aria-hidden="true"
          />

          <p className="mb-4 text-[12px] uppercase tracking-[0.2em] text-[var(--blood-text)]">
            Byrgenwerth Adage
          </p>

          <blockquote
            className="font-[var(--font-display)] font-normal text-[#E8E4DC]"
            style={{
              fontSize: 'clamp(1.5rem, 3.6vw, 2.75rem)',
              lineHeight: 1.2,
              letterSpacing: '0.04em',
            }}
          >
            “We are born of the blood, made men by the blood, undone by the blood.”
          </blockquote>

          <footer className="mt-6 text-[12px] uppercase tracking-[0.16em] text-[#8A8A8E]">
            Master Willem — Byrgenwerth College
          </footer>

          {insight === 99 && (
            <p
              data-insight-marginalia="pull-quote-99"
              className="mx-auto mt-5 max-w-lg border-t border-[#790005]/60 pt-4 text-[12px] leading-[1.6] tracking-[0.06em] text-[var(--blood-text)]"
            >
              // Insight 99 — Grant us eyes, grant us eyes. Plant eyes on our brains to cleanse our
              beastly idiocy.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
