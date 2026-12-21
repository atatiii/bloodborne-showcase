import { useEffect, useRef } from 'react';
import type { CordId } from '../data/cords';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';
import { MediaPlate } from './MediaPlate';

export interface LoreIntroProps {
  insight: InsightLevel;
  foundCords: readonly CordId[];
  onCollectCord: (id: CordId, triggerEl?: HTMLButtonElement | null) => void;
}

export function LoreIntro({ insight, foundCords, onCollectCord }: LoreIntroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cord1Found = foundCords.includes('cord-1');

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

      gsap.utils.toArray<HTMLElement>('[data-parallax-target="true"]').forEach((target) => {
        gsap.fromTo(
          target,
          { y: -18 },
          {
            y: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: target.parentElement ?? target,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="lore"
      className="relative bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Vertical hairline stem echoing structural cadence */}
        <div className="mx-auto mb-8 flex flex-col items-center" aria-hidden="true">
          <span className="h-12 w-px bg-[var(--border-hairline)]" />
          <span className="mt-1 h-1.5 w-1.5 border border-[#790005]" />
        </div>

        {/* Centered editorial block */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="flex flex-col items-center text-center lg:col-start-4 lg:col-span-6">
            <p
              data-reveal
              className="mb-3 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]"
            >
              01 // Archival Prologue
            </p>
            <h2
              data-reveal
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Fear the Old Blood
            </h2>
            <p
              data-reveal
              className="mt-6 text-[13.5px] leading-[1.65] text-[#E8E4DC]/85 md:text-[14px]"
            >
              Carved into towering limestone cliffs above a blackened valley, the city of Yharnam
              rose upon a single miraculous discovery pulled from subterranean tombs. Pilgrims
              arrived seeking cures for incurable wasting fevers—only to trade one malady for a
              feral curse carried inside every sanctified vial.
            </p>
            <p
              data-reveal
              className="mt-4 text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]"
            >
              When the moon sinks low and hangs bruised over the Cathedral Ward, ordinary citizens
              bolt their doors against the baying streets while contracted hunters step from the
              Workshop to contain what the Healing Church could never confess.
            </p>
            {insight >= 40 && (
              <div
                data-insight-marginalia="lore-intro"
                className="mt-6 w-full border border-[var(--border-hairline)] border-l-2 border-l-[#790005] bg-[#0A0A0C] px-4 py-3 text-left"
              >
                <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                  // Insight 40+ Marginalia
                </p>
                <p className="mt-1 text-[13px] leading-[1.6] text-[#E8E4DC]/85">
                  The sky above the ward is never empty. Clinging quietly to the stone arches,
                  lesser Amygdala wait for eyes capable of noticing their silhouettes.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Two-plate visual diptych */}
        <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-2 lg:mt-16">
          <div data-reveal className="group">
            <MediaPlate
              plateId="PLT-01"
              title="Cathedral Ward"
              subtitle="Spire Axis & Grand Steps"
              aspectRatio="16/9"
              tone="void"
              plateVariant="cathedral-spires"
              imageSrc="/media/cathedral-ward.webp"
              alt="Chiaroscuro oil painting of Cathedral Ward spires beneath a darkened eclipse"
              objectPosition="50% 45%"
              parallax={true}
              insight={insight}
            />
          </div>
          <div data-reveal className="group">
            <MediaPlate
              plateId="PLT-02"
              title="Hunter's Dream"
              subtitle="Workshop Terrace & Pale Flowers"
              aspectRatio="16/9"
              tone="blood"
              plateVariant="hunters-dream"
              imageSrc="/media/hunters-dream.webp"
              alt="Chiaroscuro oil painting of the Hunter's Dream workshop terrace beneath a pale moon"
              objectPosition="50% 45%"
              parallax={true}
              insight={insight}
            />
            {insight === 99 && (
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border border-[var(--border-hairline)] bg-[#0A0A0C] px-3 py-1.5 text-[11px] uppercase tracking-[0.12em]">
                <span className="text-[#8A8A8E]">Seal 01 // Abandoned Workshop</span>
                <button
                  type="button"
                  data-cord-seal="cord-1"
                  data-cord-collected={cord1Found ? 'true' : 'false'}
                  disabled={cord1Found}
                  onClick={(e) => onCollectCord('cord-1', e.currentTarget)}
                  className={`border px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] transition-colors duration-[250ms] ${
                    cord1Found
                      ? 'cursor-default border-[var(--border-hairline)] bg-black/40 text-[#8A8A8E]'
                      : 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC] hover:bg-[#4A0404]/45'
                  }`}
                >
                  {cord1Found ? 'Recovered // 01' : 'Unseal Fragment'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
