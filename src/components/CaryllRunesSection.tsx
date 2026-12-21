import { useEffect, useRef, useState } from 'react';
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

export function CaryllRunesSection({
  insight,
  sfxEnabled,
  equippedRuneId,
  onToggleEquip,
  foundCords,
  onCollectCord,
}: CaryllRunesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);
  const cord2Found = foundCords.includes('cord-2');

  const [selectedId, setSelectedId] = useState<RuneId>(equippedRuneId ?? CARYLL_RUNES[0].id);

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

  // Crisp custom1 (circ.inOut) transition on rune selection change
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (prefersReducedMotion() || !panelRef.current) return;

    gsap.killTweensOf(panelRef.current);
    gsap.fromTo(
      panelRef.current,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: DURATIONS.sm,
        ease: EASES.circInOut,
        clearProps: 'transform,opacity',
      }
    );
  }, [selectedId]);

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
          {/* Left 7 cols: 2x3 / 3x2 rune etching grid */}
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
                  onClick={() => handleSelectRune(rune.id)}
                  className={`group relative flex flex-col justify-between border p-4 text-left transition-colors duration-[250ms] ${
                    isSelected
                      ? 'border-[#790005] bg-[#4A0404]/20 text-[#E8E4DC]'
                      : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#E8E4DC] hover:border-white/25'
                  }`}
                >
                  {/* 4px corner reticle ticks */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-0 top-0 h-1.5 w-1.5 border-l border-t transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/50'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-0 top-0 h-1.5 w-1.5 border-r border-t transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/50'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 left-0 h-1.5 w-1.5 border-b border-l transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/50'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 right-0 h-1.5 w-1.5 border-b border-r transition-colors ${
                      isSelected ? 'border-[#C25B5F]' : 'border-white/25 group-hover:border-white/50'
                    }`}
                  />

                  <div className="flex w-full items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em]">
                    <span className="text-[#8A8A8E]">{rune.code}</span>
                    {isEquipped && (
                      <span className="border border-[#790005] bg-[#4A0404]/35 px-1.5 py-0.5 text-[10px] tracking-[0.1em] text-[#C25B5F]">
                        Etched
                      </span>
                    )}
                  </div>

                  <div className="my-5 flex items-center justify-center">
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

                  <div>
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

          {/* Right 5 cols: Transcription panel */}
          <div
            ref={panelRef}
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

            {/* Large framed ink etching altar plate */}
            <div
              className={`relative mt-5 flex h-[176px] items-center justify-center border bg-[#111114] transition-colors duration-[250ms] ${
                isInsight99 ? 'border-[#790005]/65' : 'border-[var(--border-hairline)]'
              }`}
            >
              {/* Faint concentric survey ring */}
              <svg
                aria-hidden="true"
                viewBox="0 0 160 160"
                fill="none"
                className="pointer-events-none absolute h-[144px] w-[144px]"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="66"
                  stroke={isInsight99 ? 'rgba(121,0,5,0.48)' : 'rgba(255,255,255,0.06)'}
                  strokeWidth="1"
                  className="transition-colors duration-[250ms]"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="52"
                  stroke={isInsight99 ? 'rgba(194,91,95,0.22)' : 'rgba(255,255,255,0.035)'}
                  strokeWidth="0.75"
                  strokeDasharray={isInsight99 ? '2 4' : undefined}
                />
              </svg>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/[0.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/[0.04]"
              />
              <RuneGlyph
                id={activeRune.id}
                size={112}
                accentCrimson
                className="relative z-10 text-[#E8E4DC]"
              />
              <span className="pointer-events-none absolute bottom-2 right-2.5 text-[10px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                Ink Plate // 1:1
              </span>
            </div>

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
