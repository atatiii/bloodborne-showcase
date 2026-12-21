import type { RefObject } from 'react';
import type { RuneId } from '../data/runes';

export interface RuneGlyphProps {
  id: RuneId;
  size?: number;
  accentCrimson?: boolean;
  className?: string;
  svgRef?: RefObject<SVGSVGElement | null>;
}

/**
 * Original 1px geometric ink etchings representing Caryll Runes.
 * Designed strictly for crisp monochrome/old-blood rendering from 13px HUD badges to 112px altar plates.
 */
export function RuneGlyph({
  id,
  size = 48,
  accentCrimson = false,
  className = '',
  svgRef,
}: RuneGlyphProps) {
  const accent = accentCrimson ? '#C25B5F' : 'currentColor';
  const strokeProps = {
    strokeWidth: 1.15,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    vectorEffect: 'non-scaling-stroke' as const,
  };

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      data-rune-glyph={id}
      className={className}
    >
      {id === 'hunter' && (
        <>
          <line data-rune-stroke x1="32" y1="8" x2="32" y2="56" {...strokeProps} />
          <line data-rune-stroke x1="22" y1="14" x2="42" y2="14" {...strokeProps} />
          <path data-rune-stroke d="M16 32 L32 18 L48 32" {...strokeProps} />
          <path data-rune-stroke d="M16 32 C22 36, 26 42, 26 50" {...strokeProps} />
          <path data-rune-stroke d="M48 32 C42 36, 38 42, 38 50" {...strokeProps} />
          <line data-rune-stroke x1="25" y1="26" x2="39" y2="26" stroke={accent} {...strokeProps} />
          <line data-rune-stroke x1="29" y1="56" x2="35" y2="56" stroke={accent} {...strokeProps} />
        </>
      )}

      {id === 'moon' && (
        <>
          <line data-rune-stroke x1="32" y1="8" x2="32" y2="56" {...strokeProps} />
          <path
            data-rune-stroke
            d="M44 16 C28 16, 18 26, 18 36 C18 46, 28 54, 44 50 C34 48, 28 42, 28 36 C28 28, 34 21, 44 16 Z"
            {...strokeProps}
          />
          <circle data-rune-stroke cx="32" cy="14" r="4" stroke={accent} {...strokeProps} />
          <line data-rune-stroke x1="12" y1="36" x2="20" y2="36" stroke={accent} {...strokeProps} />
          <line data-rune-stroke x1="46" y1="36" x2="52" y2="36" stroke={accent} {...strokeProps} />
        </>
      )}

      {id === 'eye' && (
        <>
          <path data-rune-stroke d="M8 32 C18 18, 46 18, 56 32 C46 46, 18 46, 8 32 Z" {...strokeProps} />
          <circle data-rune-stroke cx="32" cy="32" r="10" {...strokeProps} />
          <line data-rune-stroke x1="32" y1="10" x2="32" y2="54" stroke={accent} {...strokeProps} />
          <path
            data-rune-stroke
            d="M32 24 C35 28, 35 36, 32 40 C29 36, 29 28, 32 24 Z"
            stroke={accent}
            {...strokeProps}
          />
          <line data-rune-stroke x1="14" y1="16" x2="18" y2="21" {...strokeProps} />
          <line data-rune-stroke x1="50" y1="16" x2="46" y2="21" {...strokeProps} />
          <line data-rune-stroke x1="14" y1="48" x2="18" y2="43" {...strokeProps} />
          <line data-rune-stroke x1="50" y1="48" x2="46" y2="43" {...strokeProps} />
        </>
      )}

      {id === 'guidance' && (
        <>
          <line data-rune-stroke x1="32" y1="7" x2="32" y2="57" {...strokeProps} />
          <path data-rune-stroke d="M32 12 L46 32 L32 52 L18 32 Z" {...strokeProps} />
          <path data-rune-stroke d="M12 24 L26 32 L12 40" {...strokeProps} />
          <path data-rune-stroke d="M52 24 L38 32 L52 40" {...strokeProps} />
          <circle data-rune-stroke cx="32" cy="32" r="5" stroke={accent} {...strokeProps} />
          <line data-rune-stroke x1="25" y1="19" x2="39" y2="19" stroke={accent} {...strokeProps} />
        </>
      )}

      {id === 'blood-rapture' && (
        <>
          <line data-rune-stroke x1="32" y1="8" x2="32" y2="56" {...strokeProps} />
          <path data-rune-stroke d="M18 14 C18 30, 26 34, 32 40 C38 34, 46 30, 46 14" {...strokeProps} />
          <path data-rune-stroke d="M12 24 L32 12 L52 24" stroke={accent} {...strokeProps} />
          <path data-rune-stroke d="M22 46 L32 56 L42 46" {...strokeProps} />
          <line data-rune-stroke x1="20" y1="28" x2="44" y2="28" {...strokeProps} />
          <circle data-rune-stroke cx="32" cy="24" r="3.5" stroke={accent} {...strokeProps} />
        </>
      )}

      {id === 'formless-oedon' && (
        <>
          <path data-rune-stroke d="M14 26 A19 19 0 0 1 48 22" {...strokeProps} />
          <path data-rune-stroke d="M50 38 A19 19 0 0 1 16 42" {...strokeProps} />
          <path data-rune-stroke d="M21 32 A11 11 0 0 1 41 26" stroke={accent} {...strokeProps} />
          <path data-rune-stroke d="M43 33 A11 11 0 0 1 24 39" {...strokeProps} />
          <line data-rune-stroke x1="16" y1="50" x2="48" y2="14" stroke={accent} {...strokeProps} />
          <line data-rune-stroke x1="10" y1="32" x2="18" y2="32" {...strokeProps} />
          <line data-rune-stroke x1="46" y1="32" x2="54" y2="32" {...strokeProps} />
        </>
      )}
    </svg>
  );
}
