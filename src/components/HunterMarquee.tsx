import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { HUNTERS } from '../data/hunters';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';
import { MediaPlate } from './MediaPlate';

export interface HunterMarqueeProps {
  isPaused?: boolean;
  onSelectHunter?: (hunterId: string, triggerEl: HTMLButtonElement) => void;
}

export function HunterMarquee({ isPaused = false, onSelectHunter }: HunterMarqueeProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const hoverPausedRef = useRef(false);
  const focusPausedRef = useRef(false);
  const drawerPausedRef = useRef(isPaused);
  const manualCooldownUntilRef = useRef(0);

  useEffect(() => {
    drawerPausedRef.current = isPaused;
  }, [isPaused]);

  // Section & card reveals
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

  // Gentle auto-drift ticker pausing on hover, focus, drawer open, reduced motion, or manual nav
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const drift = (_time: number, deltaTime: number) => {
      const track = trackRef.current;
      if (!track) return;
      if (
        document.hidden ||
        hoverPausedRef.current ||
        focusPausedRef.current ||
        drawerPausedRef.current ||
        Date.now() < manualCooldownUntilRef.current
      ) {
        return;
      }

      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 1) return;

      const step = (deltaTime / 16.667) * 0.35;
      if (track.scrollLeft + step >= maxScroll - 1) {
        track.scrollLeft = 0;
      } else {
        track.scrollLeft += step;
      }
    };

    gsap.ticker.add(drift);
    return () => {
      gsap.ticker.remove(drift);
    };
  }, []);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    manualCooldownUntilRef.current = Date.now() + 2500;
    const distance = Math.max(300, el.clientWidth * 0.65);
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="hunters"
      className="relative bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Section header */}
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              02 // Registry of the Night
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Hunters &amp; Adversaries
            </h2>
          </div>

          <div className="flex items-center justify-between gap-3 md:justify-end">
            <span className="text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
              {String(HUNTERS.length).padStart(2, '0')} Archival Dossiers
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollTrack('prev')}
                aria-label="Scroll dossiers left"
                className="flex h-8 w-8 items-center justify-center border border-[var(--border-hairline)] bg-[#0A0A0C] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005]"
              >
                <ChevronLeft size={15} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack('next')}
                aria-label="Scroll dossiers right"
                className="flex h-8 w-8 items-center justify-center border border-[var(--border-hairline)] bg-[#0A0A0C] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005]"
              >
                <ChevronRight size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal track (snap disabled while drifting smoothly; pauses on hover/focus/open) */}
        <div
          ref={trackRef}
          onMouseEnter={() => {
            hoverPausedRef.current = true;
          }}
          onMouseLeave={() => {
            hoverPausedRef.current = false;
          }}
          onFocus={() => {
            focusPausedRef.current = true;
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              focusPausedRef.current = false;
            }
          }}
          className="archive-scrollbar flex gap-3 overflow-x-auto pb-4"
          role="region"
          aria-label="Hunter and Boss archival cards"
        >
          {HUNTERS.map((hunter) => (
            <button
              key={hunter.id}
              type="button"
              onClick={(event) => onSelectHunter?.(hunter.id, event.currentTarget)}
              data-hunter-card={hunter.id}
              data-reveal
              className="group flex w-[272px] shrink-0 flex-col border border-[var(--border-hairline)] bg-[#0A0A0C] text-left transition-colors duration-[250ms] hover:border-[#790005] sm:w-[300px] lg:w-[316px]"
            >
              <div className="p-2 pb-0">
                <MediaPlate
                  plateId={hunter.plateId}
                  title={hunter.name}
                  subtitle={hunter.arena}
                  aspectRatio="3/4"
                  tone={hunter.tone}
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E]">
                    <span>{hunter.index}</span>
                    <span>{hunter.classification}</span>
                  </div>

                  <h3 className="mt-2 font-[var(--font-display)] text-[1.125rem] uppercase tracking-[0.06em] text-[#E8E4DC]">
                    {hunter.name}
                  </h3>
                  <p className="mt-0.5 text-[12px] uppercase tracking-[0.08em] text-[#8A8A8E]">
                    {hunter.epithet}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-[12px] uppercase tracking-[0.14em] text-[#E8E4DC]/80 transition-colors duration-[250ms] group-hover:text-[#E8E4DC]">
                  <span>Open Dossier</span>
                  <ArrowUpRight
                    size={13}
                    strokeWidth={1.5}
                    className="text-[#8A8A8E] transition-all duration-[250ms] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#790005]"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
