import { useRef, type PointerEvent } from 'react';
import type { PlateTone } from '../data/hunters';
import { formatInsightCode, type InsightLevel } from '../lib/insight';
import { PlateArtwork, type PlateVariant } from './PlateArtwork';

export type MediaPlateAspect = '16/9' | '4/3' | '3/4' | '1/1' | '21/9';

export interface MediaPlateProps {
  plateId: string;
  title: string;
  subtitle?: string;
  aspectRatio: MediaPlateAspect;
  imageSrc?: string;
  alt?: string;
  tone?: PlateTone;
  plateVariant?: PlateVariant;
  weaponForm?: 'folded' | 'transformed';
  insight?: InsightLevel;
  revealColor?: boolean;
  objectPosition?: string;
  loading?: 'lazy' | 'eager';
  parallax?: boolean;
  className?: string;
}

const ASPECT_STYLE_MAP: Record<MediaPlateAspect, string> = {
  '16/9': '16 / 9',
  '4/3': '4 / 3',
  '3/4': '3 / 4',
  '1/1': '1 / 1',
  '21/9': '21 / 9',
};

const TONE_GRADIENT_MAP: Record<PlateTone, string> = {
  void:
    'radial-gradient(ellipse at 50% 25%, rgba(232, 228, 220, 0.06) 0%, rgba(17, 17, 20, 0.55) 48%, rgba(0, 0, 0, 0.96) 100%)',
  blood:
    'radial-gradient(ellipse at 50% 20%, rgba(121, 0, 5, 0.34) 0%, rgba(74, 4, 4, 0.24) 44%, rgba(10, 10, 12, 0.96) 100%)',
  ash:
    'radial-gradient(ellipse at 50% 22%, rgba(138, 138, 142, 0.16) 0%, rgba(17, 17, 20, 0.65) 48%, rgba(0, 0, 0, 0.96) 100%)',
};

const GRAIN_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.18'/%3E%3C/svg%3E\")";

export function MediaPlate({
  plateId,
  title,
  subtitle,
  aspectRatio,
  imageSrc,
  alt,
  tone = 'void',
  plateVariant,
  weaponForm = 'folded',
  insight = 0,
  revealColor = false,
  objectPosition = '50% 25%',
  loading = 'lazy',
  parallax = false,
  className = '',
}: MediaPlateProps) {
  const lanternRef = useRef<HTMLDivElement | null>(null);
  const insightCode = formatInsightCode(insight);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!imageSrc || event.pointerType !== 'mouse') return;
    const lantern = lanternRef.current;
    if (!lantern) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    lantern.style.setProperty('--mx', `${x}px`);
    lantern.style.setProperty('--my', `${y}px`);
    lantern.dataset.lanternActive = 'true';
  };

  const handlePointerLeave = () => {
    const lantern = lanternRef.current;
    if (!lantern) return;
    lantern.dataset.lanternActive = 'false';
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden border bg-[#0A0A0C] select-none transition-colors duration-[300ms] ${
        insight === 99 && imageSrc
          ? 'border-[#790005]/55'
          : 'border-[var(--border-hairline)]'
      } ${className}`}
      style={{ aspectRatio: ASPECT_STYLE_MAP[aspectRatio] }}
      data-plate-id={plateId}
    >
      {/* Atmospheric background wash */}
      <div
        className="absolute inset-0"
        style={{ backgroundImage: TONE_GRADIENT_MAP[tone] }}
        aria-hidden="true"
      />

      {/* Subtle architectural crosshair grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(232,228,220,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,228,220,0.4) 1px, transparent 1px)',
          backgroundSize: '25% 25%',
        }}
        aria-hidden="true"
      />

      {/* SVG PlateArtwork stays underneath as instant zero-CLS fallback (and primary visual for weapon schematics) */}
      {plateVariant ? (
        <PlateArtwork variant={plateVariant} form={weaponForm} insight={insight} />
      ) : !imageSrc ? (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="relative h-14 w-14 opacity-25">
            <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#E8E4DC]" />
            <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[#E8E4DC]" />
            <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 border border-[#E8E4DC]" />
          </div>
        </div>
      ) : null}

      {/* Chiaroscuro oil plate image wrapped so scroll parallax never collides with hover scale */}
      {imageSrc && (
        <div
          data-parallax-target={parallax ? 'true' : undefined}
          className={
            parallax
              ? 'pointer-events-none absolute -inset-y-5 inset-x-0 will-change-transform'
              : 'pointer-events-none absolute inset-0'
          }
        >
          <img
            src={imageSrc}
            alt={alt ?? title}
            loading={loading}
            decoding="async"
            data-insight-level={insightCode}
            data-reveal-color={revealColor ? 'true' : 'false'}
            style={{ objectPosition }}
            className="oil-plate-img absolute inset-0 h-full w-full object-cover group-hover:scale-[1.03]"
          />
        </div>
      )}

      {/* Cursor-tracked brass lantern rim light (desktop fine pointers only) */}
      {imageSrc && (
        <div
          ref={lanternRef}
          data-lantern-active="false"
          aria-hidden="true"
          className="oil-lantern-rim pointer-events-none absolute inset-0"
        />
      )}

      {/* Insight 40+ / 99 eldritch geometric overlay layered over oil canvas */}
      {imageSrc && insight >= 40 && (
        <svg
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          aria-hidden="true"
          data-oil-eldritch-overlay
          className="pointer-events-none absolute inset-0 h-full w-full mix-blend-screen transition-opacity duration-[300ms]"
          style={{ opacity: insight === 99 ? 0.36 : 0.22 }}
        >
          <circle
            cx="200"
            cy="130"
            r="96"
            stroke="#C25B5F"
            strokeWidth="0.75"
            strokeDasharray="3 6"
          />
          <ellipse
            cx="200"
            cy="130"
            rx="132"
            ry="36"
            stroke="rgba(232, 228, 220, 0.45)"
            strokeWidth="0.6"
          />
          <line x1="200" y1="16" x2="200" y2="32" stroke="#C25B5F" strokeWidth="0.8" />
          <line x1="200" y1="228" x2="200" y2="244" stroke="#C25B5F" strokeWidth="0.8" />
        </svg>
      )}

      {/* Insight 99 crimson edge vignette pulse + Paleblood chromatic inner border */}
      {imageSrc && insight === 99 && (
        <div
          aria-hidden="true"
          className="insight-vignette-pulse pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 46%, rgba(121, 0, 5, 0.34) 100%)',
            boxShadow: 'inset 0 0 0 1px rgba(194, 91, 95, 0.32)',
          }}
        />
      )}

      {/* Subtle film grain overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35 mix-blend-screen"
        style={{
          backgroundImage: GRAIN_SVG_DATA_URI,
          backgroundSize: '180px 180px',
        }}
        aria-hidden="true"
      />

      {/* Bottom fade vignette */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.72) 65%, rgba(0,0,0,0.96) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Inner 1px archival hairline frame */}
      <div
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
        aria-hidden="true"
      />

      {/* 4px corner reticle hairlines */}
      <span
        className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l border-t border-[var(--border-reticle)]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-0 top-0 h-2 w-2 border-r border-t border-[var(--border-reticle)]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b border-l border-[var(--border-reticle)]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b border-r border-[var(--border-reticle)]"
        aria-hidden="true"
      />

      {/* Top HUD stamps */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3 text-[11px] uppercase tracking-[0.14em] text-[#E8E4DC]/80">
        <span className="flex items-center gap-2 bg-black/55 px-1.5 py-0.5 backdrop-blur-[2px]">
          <span
            className={`inline-block h-1.5 w-1.5 ${
              tone === 'blood' || insight === 99 ? 'bg-[#790005]' : 'bg-[#E8E4DC]/60'
            }`}
          />
          {plateId}
        </span>
        <span className="bg-black/55 px-1.5 py-0.5 text-[#8A8A8E] backdrop-blur-[2px]">
          {aspectRatio}
        </span>
      </div>

      {/* Bottom plate caption */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
        <p className="font-[var(--font-display)] text-[13px] tracking-[0.08em] text-[#E8E4DC]">
          {title}
        </p>
        {subtitle && (
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-[#8A8A8E]">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
