import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ELEVATION_TIERS, type ElevationTier, type ElevationTierId } from '../data/elevation';
import { HUNTERS } from '../data/hunters';
import { playElevationSfx } from '../lib/audio';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

export interface ElevationMapSectionProps {
  insight: InsightLevel;
  sfxEnabled: boolean;
  onSelectHunter: (hunterId: string, triggerEl: HTMLButtonElement) => void;
}

const STAGE_W = 560;
const STAGE_H = 488;
const RULER_X = 58;
const RULER_TOP = 44;
const RULER_BOTTOM = 446;
const RULER_MARKS = [150, 100, 50, 0, -50, -100, -150, -200] as const;

const TIER_Y: Record<ElevationTierId, number> = {
  'astral-clocktower': 70,
  'grand-cathedral': 142,
  'central-yharnam': 214,
  'old-yharnam': 286,
  byrgenwerth: 358,
  'chalice-labyrinths': 430,
};

function meterToY(meters: number): number {
  return RULER_TOP + ((150 - meters) / 350) * (RULER_BOTTOM - RULER_TOP);
}

export function ElevationMapSection({
  insight,
  sfxEnabled,
  onSelectHunter,
}: ElevationMapSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelBodyRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);

  const [activeId, setActiveId] = useState<ElevationTierId>(ELEVATION_TIERS[0].id);
  const [hoveredId, setHoveredId] = useState<ElevationTierId | null>(null);

  const activeIndex = ELEVATION_TIERS.findIndex((t) => t.id === activeId);
  const activeTier: ElevationTier = ELEVATION_TIERS[activeIndex >= 0 ? activeIndex : 0];
  const isInsight99 = insight === 99;

  const linkedHunters = activeTier.linkedHunterIds
    .map((id) => HUNTERS.find((h) => h.id === id))
    .filter((h): h is (typeof HUNTERS)[number] => Boolean(h));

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

  // Subtle circ.inOut fade on stratum dossier text swap
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (prefersReducedMotion() || !panelBodyRef.current) return;

    gsap.killTweensOf(panelBodyRef.current);
    gsap.fromTo(
      panelBodyRef.current,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: DURATIONS.sm,
        ease: EASES.circInOut,
        clearProps: 'transform,opacity',
      }
    );
  }, [activeId]);

  const handleSelectTier = (id: ElevationTierId, index: number) => {
    if (id === activeId) return;
    setActiveId(id);
    if (sfxEnabled) {
      playElevationSfx(index);
    }
  };

  const handleSvgNodeKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    id: ElevationTierId,
    index: number
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSelectTier(id, index);
    }
  };

  const seaLevelY = meterToY(0);

  return (
    <section
      ref={sectionRef}
      id="map"
      className="relative border-t border-[var(--border-hairline)] bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Section header */}
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              07 // Vertical Survey
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Yharnam Elevation Map
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
            <span>Active // {activeTier.elevation}</span>
            {isInsight99 && (
              <span className="border border-[#790005] bg-[#4A0404]/25 px-2 py-0.5 text-[11px] text-[#C25B5F]">
                Insight 99 // Sub-Strata
              </span>
            )}
          </div>
        </div>

        {/* 12-col archival grid */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-stretch">
          {/* Left 7 cols: Hybrid Copperplate Elevation Stack + 1px Telemetry HUD */}
          <div data-reveal data-elevation-left-col className="flex flex-col gap-2.5 lg:col-span-7">
            <div
              className={`workshop-blueprint-grid relative overflow-hidden border bg-[#08080A] select-none transition-colors duration-[300ms] ${
                isInsight99 ? 'border-[#790005]/65' : 'border-[var(--border-hairline)]'
              }`}
              style={{ aspectRatio: `${STAGE_W} / ${STAGE_H}` }}
            >
              {/* 4px corner reticle ticks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-30 h-2 w-2 border-l border-t border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 z-30 h-2 w-2 border-r border-t border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 z-30 h-2 w-2 border-b border-l border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 z-30 h-2 w-2 border-b border-r border-[var(--border-reticle)]"
              />

              {/* Crisp HTML top corner overlays */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 p-2.5 text-[10px] uppercase tracking-[0.12em] sm:p-3 sm:text-[11px]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-black/70 px-1.5 py-0.5 text-[#E8E4DC]/85 backdrop-blur-[2px]">
                  <span
                    aria-hidden="true"
                    className={`inline-block h-1.5 w-1.5 shrink-0 ${
                      isInsight99 ? 'bg-[#790005]' : 'bg-[#E8E4DC]/65'
                    }`}
                  />
                  <span>
                    PLT-ELV
                    <span className="hidden sm:inline"> // Vertical Cross-Section</span>
                  </span>
                </span>
                <span
                  className={`whitespace-nowrap bg-black/70 px-1.5 py-0.5 backdrop-blur-[2px] ${
                    isInsight99 ? 'text-[#C25B5F]' : 'text-[#8A8A8E]'
                  }`}
                >
                  +150m / -200m
                </span>
              </div>

              {/* Layer 1: 6 Stacked Copperplate .webp Plates (no z-index stacking context so mix-blend-screen blends directly onto the drafting grid) */}
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {ELEVATION_TIERS.map((tier) => {
                  const y = TIER_Y[tier.id];
                  const isSelected = tier.id === activeId;
                  const isHovered = tier.id === hoveredId && !isSelected;
                  const bandState = isSelected ? 'active' : isHovered ? 'hover' : 'idle';
                  const isSub99 = isInsight99 && tier.meters < 0;
                  const bandTopPx = tier.id === 'chalice-labyrinths' ? y - 68 : tier.id === 'astral-clocktower' ? y - 48 : y - 58;
                  const bandHeightPx = tier.id === 'astral-clocktower' ? 108 : 116;

                  return (
                    <div
                      key={tier.id}
                      className="elevation-copperplate-band pointer-events-none absolute"
                      style={{
                        left: '8%',
                        width: '82%',
                        top: `${(bandTopPx / STAGE_H) * 100}%`,
                        height: `${(bandHeightPx / STAGE_H) * 100}%`,
                      }}
                    >
                      <img
                        src={tier.image}
                        alt=""
                        loading="eager"
                        decoding="async"
                        width={900}
                        height={386}
                        data-elevation-plate={tier.id}
                        data-band-state={bandState}
                        data-subterranean-99={isSub99 ? 'true' : 'false'}
                        style={{ objectPosition: tier.imagePosition ?? '50% 50%' }}
                        className="elevation-copperplate-img h-full w-full object-contain"
                      />
                      {isSub99 && (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            backgroundImage:
                              'radial-gradient(ellipse 60% 55% at 50% 55%, rgba(121, 0, 5, 0.22) 0%, rgba(74, 4, 4, 0.08) 58%, rgba(0, 0, 0, 0) 100%)',
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Layer 2 (z-10): Crisp 1px SVG Telemetry HUD layered above copperplate engravings */}
              <svg
                data-elevation-svg
                data-insight-99={isInsight99 ? 'true' : 'false'}
                viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
                preserveAspectRatio="xMidYMid meet"
                fill="none"
                role="img"
                aria-label="Interactive hybrid copperplate elevation survey of Yharnam spanning from Astral Clocktower (+142m) down to Chalice Labyrinths (-190m)."
                className="absolute inset-0 z-10 block h-full w-full"
              >
                <defs>
                  <pattern
                    id="elv-rock-hatch"
                    width="7"
                    height="7"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(232,228,220,0.09)" strokeWidth="0.65" />
                  </pattern>
                </defs>

                {/* Flanking subtle bedrock cross-hatch rails for subterranean strata */}
                <path
                  d="M72 246 H102 L110 296 L96 364 L108 462 H72 Z"
                  fill="url(#elv-rock-hatch)"
                  stroke="rgba(232,228,220,0.18)"
                  strokeWidth="0.65"
                />
                <path
                  d="M476 246 H448 L440 296 L454 364 L442 462 H476 Z"
                  fill="url(#elv-rock-hatch)"
                  stroke="rgba(232,228,220,0.18)"
                  strokeWidth="0.65"
                />

                {/* Central vertical survey plumb axis */}
                <line
                  x1="274"
                  y1="34"
                  x2="274"
                  y2="462"
                  stroke={isInsight99 ? 'rgba(194,91,95,0.22)' : 'rgba(232,228,220,0.07)'}
                  strokeWidth="0.7"
                  strokeDasharray="3 5"
                />

                {/* Insight 99 occult concentric depth rings above lower plates */}
                {isInsight99 && (
                  <g data-elevation-occult pointerEvents="none">
                    <circle
                      cx="274"
                      cy="386"
                      r="94"
                      stroke="rgba(121,0,5,0.5)"
                      strokeWidth="0.85"
                      strokeDasharray="3 6"
                    />
                    <circle
                      cx="274"
                      cy="386"
                      r="62"
                      stroke="rgba(194,91,95,0.42)"
                      strokeWidth="0.75"
                    />
                    <ellipse
                      cx="274"
                      cy="358"
                      rx="156"
                      ry="22"
                      stroke="rgba(194,91,95,0.32)"
                      strokeWidth="0.7"
                      strokeDasharray="4 4"
                    />
                  </g>
                )}

                {/* Vertical elevation ruler (+150m down to -200m) */}
                <g aria-hidden="true">
                  <line
                    x1={RULER_X}
                    y1={RULER_TOP}
                    x2={RULER_X}
                    y2={RULER_BOTTOM}
                    stroke={isInsight99 ? 'rgba(194,91,95,0.48)' : 'rgba(232,228,220,0.34)'}
                    strokeWidth="0.85"
                  />
                  {RULER_MARKS.map((m) => {
                    const y = meterToY(m);
                    const sub = m < 0;
                    const label = m > 0 ? `+${m}m` : `${m}m`;
                    return (
                      <g key={m}>
                        <line
                          x1={RULER_X - 7}
                          y1={y}
                          x2={RULER_X + 4}
                          y2={y}
                          stroke={
                            sub && isInsight99
                              ? '#C25B5F'
                              : m === 0
                                ? 'rgba(232,228,220,0.65)'
                                : 'rgba(232,228,220,0.34)'
                          }
                          strokeWidth={m === 0 ? '1' : '0.75'}
                        />
                        <text
                          x={RULER_X - 11}
                          y={y + 3}
                          textAnchor="end"
                          fill={
                            sub && isInsight99
                              ? 'rgba(194,91,95,0.92)'
                              : 'rgba(176,174,172,0.92)'
                          }
                          fontFamily="IBM Plex Mono, monospace"
                          fontSize="8.5"
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* 0m Ground Plane datum */}
                <line
                  x1={RULER_X + 6}
                  y1={seaLevelY}
                  x2="484"
                  y2={seaLevelY}
                  stroke={isInsight99 ? 'rgba(121,0,5,0.36)' : 'rgba(232,228,220,0.14)'}
                  strokeWidth="0.7"
                  strokeDasharray="2 4"
                  aria-hidden="true"
                />

                {/* 6 Interactive Stratum Telemetry Nodes & Hit Targets */}
                {ELEVATION_TIERS.map((tier, idx) => {
                  const y = TIER_Y[tier.id];
                  const isSelected = tier.id === activeId;
                  const isHovered = tier.id === hoveredId && !isSelected;
                  const isSubterranean = tier.meters < 0;

                  const datumStroke = isSelected
                    ? isInsight99
                      ? '#C25B5F'
                      : 'rgba(232,228,220,0.72)'
                    : isHovered
                      ? 'rgba(232,228,220,0.38)'
                      : isSubterranean && isInsight99
                        ? 'rgba(121,0,5,0.68)'
                        : 'rgba(255,255,255,0.14)';

                  return (
                    <g
                      key={tier.id}
                      role="button"
                      tabIndex={0}
                      data-elevation-node={tier.id}
                      data-elevation-subterranean={isSubterranean ? 'true' : 'false'}
                      aria-pressed={isSelected}
                      aria-label={`${tier.name}, ${tier.elevation}`}
                      onClick={() => handleSelectTier(tier.id, idx)}
                      onMouseEnter={() => setHoveredId(tier.id)}
                      onMouseLeave={() => setHoveredId((prev) => (prev === tier.id ? null : prev))}
                      onFocus={() => setHoveredId(tier.id)}
                      onBlur={() => setHoveredId((prev) => (prev === tier.id ? null : prev))}
                      onKeyDown={(e) => handleSvgNodeKeyDown(e, tier.id, idx)}
                      className="cursor-pointer focus:outline-none"
                    >
                      {/* Invisible full-row hit target */}
                      <rect x={RULER_X + 6} y={y - 34} width="494" height="68" fill="transparent" />

                      {/* Flush horizontal stratum datum line (stops cleanly at node cx="484") */}
                      <line
                        data-elevation-datum={tier.id}
                        x1={RULER_X + 6}
                        y1={y + 24}
                        x2="484"
                        y2={y + 24}
                        stroke={datumStroke}
                        strokeWidth={isSelected ? '1' : '0.7'}
                        strokeDasharray={isSelected ? undefined : '3 5'}
                      />

                      {/* Active corner reticle brackets framing illuminated copperplate band */}
                      {isSelected && (
                        <g
                          pointerEvents="none"
                          stroke={isInsight99 ? '#C25B5F' : 'rgba(232,228,220,0.68)'}
                          strokeWidth="1"
                        >
                          <path d={`M104 ${y - 22} V${y - 32} H116`} />
                          <path d={`M444 ${y - 22} V${y - 32} H432`} />
                          <path d={`M104 ${y + 18} V${y + 28} H116`} />
                          <path d={`M444 ${y + 18} V${y + 28} H432`} />
                        </g>
                      )}

                      {/* Right-side elevation marker node & tag */}
                      <circle
                        cx="484"
                        cy={y + 24}
                        r={isSelected ? '4.2' : '2.8'}
                        fill={isSelected ? '#790005' : '#08080A'}
                        stroke={
                          isSelected
                            ? '#E8E4DC'
                            : isHovered
                              ? 'rgba(232,228,220,0.75)'
                              : isSubterranean && isInsight99
                                ? '#C25B5F'
                                : 'rgba(232,228,220,0.48)'
                        }
                        strokeWidth="0.95"
                      />
                      <text
                        x="496"
                        y={y + 12}
                        fill={
                          isSelected
                            ? '#C25B5F'
                            : isSubterranean && isInsight99
                              ? 'rgba(194,91,95,0.88)'
                              : 'rgba(176,174,172,0.82)'
                        }
                        fontFamily="IBM Plex Mono, monospace"
                        fontSize="7.5"
                        letterSpacing="0.8"
                      >
                        {tier.code}
                      </text>
                      <text
                        x="496"
                        y={y + 26}
                        fill={
                          isSelected
                            ? '#E8E4DC'
                            : isSubterranean && isInsight99
                              ? 'rgba(232,228,220,0.82)'
                              : 'rgba(232,228,220,0.62)'
                        }
                        fontFamily="IBM Plex Mono, monospace"
                        fontSize="9"
                      >
                        {tier.meters > 0 ? `+${tier.meters}m` : `${tier.meters}m`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Crisp keyboard & mobile touch tier selector bar */}
            <div
              role="group"
              aria-label="Select Yharnam elevation stratum"
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
            >
              {ELEVATION_TIERS.map((tier, idx) => {
                const isSelected = tier.id === activeId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    data-elevation-btn={tier.id}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectTier(tier.id, idx)}
                    onMouseEnter={() => setHoveredId(tier.id)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === tier.id ? null : prev))}
                    className={`flex min-w-0 flex-col items-start overflow-hidden border px-3 py-2 text-left transition-colors duration-[250ms] ${
                      isSelected
                        ? 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC]'
                        : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#8A8A8E] hover:border-white/25 hover:text-[#E8E4DC]'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-2 text-[10px] uppercase tracking-[0.12em]">
                      <span className={isSelected ? 'text-[#C25B5F]' : 'text-[#8A8A8E]'}>
                        {tier.code}
                      </span>
                      <span className="tabular-nums">
                        {tier.meters > 0 ? `+${tier.meters}m` : `${tier.meters}m`}
                      </span>
                    </span>
                    <span className="mt-1 w-full truncate text-[11px] uppercase tracking-[0.06em] text-[#E8E4DC]">
                      {tier.shortName ? (
                        <>
                          <span className="sm:hidden">{tier.shortName}</span>
                          <span className="hidden sm:inline">{tier.name}</span>
                        </>
                      ) : (
                        tier.name
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 cols: Stratum Dossier Panel */}
          <div
            data-reveal
            data-elevation-panel={activeTier.id}
            className="flex flex-col border border-[var(--border-hairline)] bg-[#0A0A0C] p-5 lg:col-span-5 lg:h-full"
          >
            <div ref={panelBodyRef} className="flex flex-1 flex-col">
              <p className="text-[12px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                {activeTier.code} // {activeTier.elevation}
              </p>
              <h3
                data-elevation-panel-title
                className="mt-1.5 font-[var(--font-display)] text-[1.65rem] uppercase tracking-[0.06em] text-[#E8E4DC]"
                style={{ lineHeight: 1.12 }}
              >
                {activeTier.name}
              </h3>
              <p className="mt-1 text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E]">
                {activeTier.subtitle}
              </p>

              {/* Hairline stratum metadata strip */}
              <dl className="mt-5 grid grid-cols-2 border-l border-t border-[var(--border-hairline)] text-[12px]">
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/45 p-3">
                  <dt className="text-[10.5px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Datum //
                  </dt>
                  <dd className="mt-1 text-[#E8E4DC] tabular-nums">{activeTier.elevation}</dd>
                </div>
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/45 p-3">
                  <dt className="text-[10.5px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Access //
                  </dt>
                  <dd className="mt-1 text-[#E8E4DC]">{activeTier.accessNote}</dd>
                </div>
              </dl>

              {/* Survey prose */}
              <p className="mt-4 text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
                {activeTier.surveyNote}
              </p>

              {/* Insight 99 subterranean/cosmic reading */}
              {isInsight99 ? (
                <div
                  data-elevation-insight-99
                  className="mt-4 border-l-2 border-[#790005] bg-[#4A0404]/15 px-3.5 py-2.5"
                >
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#C25B5F]">
                    Insight 99 // Subterranean Reading
                  </p>
                  <p className="mt-1.5 text-[13px] italic leading-[1.6] text-[#E8E4DC]/90">
                    {activeTier.insight99Note}
                  </p>
                </div>
              ) : (
                <div
                  data-elevation-insight-locked
                  className="mt-4 flex items-center justify-between gap-2 border border-dashed border-[var(--border-hairline)] bg-black/35 px-3 py-2.5 text-[11px] uppercase tracking-[0.12em] text-[#8A8A8E]"
                >
                  <span>REQ // INSIGHT 99 — Deep Stratum Redacted</span>
                  <span className="shrink-0 text-[#C25B5F]">Sealed</span>
                </div>
              )}

              {/* Linked Hunter / Adversary Dossiers */}
              <div className="mt-5">
                <p className="mb-2.5 text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                  Linked Dossiers // Stratum Registry
                </p>
                <div className="flex flex-col gap-2">
                  {linkedHunters.map((hunter) => (
                    <button
                      key={hunter.id}
                      type="button"
                      data-linked-hunter={hunter.id}
                      onClick={(e) => onSelectHunter(hunter.id, e.currentTarget)}
                      className="group flex w-full items-center justify-between gap-3 border border-[var(--border-hairline)] bg-black/50 px-3.5 py-3 text-left transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/15"
                    >
                      <div className="min-w-0">
                        <p className="text-[12px] uppercase tracking-[0.12em] text-[#E8E4DC]">
                          <span className="mr-2 text-[#8A8A8E]">{hunter.index} //</span>
                          {hunter.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#8A8A8E]">
                          {hunter.epithet}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-[#C25B5F] transition-transform duration-[250ms] group-hover:translate-x-0.5">
                        <span>Inspect</span>
                        <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Archival footer strip aligning desktop baseline cleanly */}
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                <span>Survey Plate // PLT-ELV</span>
                <span className="tabular-nums text-[#E8E4DC]/80">
                  Stratum {String((activeIndex >= 0 ? activeIndex : 0) + 1).padStart(2, '0')} /{' '}
                  {String(ELEVATION_TIERS.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
