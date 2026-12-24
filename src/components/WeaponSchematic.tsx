import { useEffect, useRef, useState } from 'react';
import type { InsightLevel } from '../lib/insight';
import { EASES, gsap, prefersReducedMotion } from '../lib/motion';

export type WeaponVariant = 'saw-cleaver' | 'hunter-axe' | 'threaded-cane';
export type WeaponViewMode = 'etching' | 'original';

export interface WeaponSchematicProps {
  weapon: WeaponVariant;
  form: 'folded' | 'transformed';
  insight?: InsightLevel;
  plateId?: string;
  title?: string;
  subtitle?: string;
  foldedImage?: string;
  trickedImage?: string;
  onToggleForm?: () => void;
  standalone?: boolean;
}

const INK_MAIN = 'rgba(232, 228, 220, 0.56)';
const INK_MID = 'rgba(232, 228, 220, 0.34)';
const INK_SUB = 'rgba(232, 228, 220, 0.16)';
const INK_FAINT = 'rgba(232, 228, 220, 0.09)';
const INK_BLOOD = '#790005';
const INK_CRIMSON = '#C25B5F';
const INK_BLOOD_SOFT = 'rgba(194, 91, 95, 0.58)';

const CANE_SEGMENTS = [
  { x: 132, dx: 0, dy: 0, rot: 0, w: 28 },
  { x: 164, dx: 10, dy: -14, rot: -16, w: 28 },
  { x: 196, dx: 22, dy: -26, rot: -4, w: 28 },
  { x: 228, dx: 34, dy: -16, rot: 22, w: 28 },
  { x: 260, dx: 46, dy: 6, rot: 20, w: 28 },
  { x: 292, dx: 58, dy: 18, rot: -14, w: 28 },
  { x: 324, dx: 70, dy: 2, rot: -18, w: 28 },
] as const;

const CLEAVER_PROTRACTOR_TICKS = Array.from({ length: 13 }, (_, idx) => {
  const deg = -180 + idx * 15;
  const rad = (deg * Math.PI) / 180;
  const isMajor = idx % 3 === 0;
  const rInner = isMajor ? 36 : 40;
  const rOuter = 46;
  return {
    key: deg,
    x1: (240 + Math.cos(rad) * rInner).toFixed(2),
    y1: (136 + Math.sin(rad) * rInner).toFixed(2),
    x2: (240 + Math.cos(rad) * rOuter).toFixed(2),
    y2: (136 + Math.sin(rad) * rOuter).toFixed(2),
    isMajor,
  };
});

const BOTTOM_CALIPER_TICKS = Array.from({ length: 41 }, (_, idx) => ({
  x: 40 + idx * 10,
  major: idx % 5 === 0,
}));

const LEFT_CALIPER_TICKS = Array.from({ length: 17 }, (_, idx) => ({
  y: 52 + idx * 10,
  major: idx % 4 === 0,
}));

const CONFIG_LABEL_MAP: Record<WeaponVariant, { folded: string; transformed: string }> = {
  'saw-cleaver': {
    folded: 'CFG: FOLDED SAW',
    transformed: 'CFG: EXTENDED 180°',
  },
  'hunter-axe': {
    folded: 'CFG: ONE-HANDED AXE',
    transformed: 'CFG: HALBERD EXTENDED',
  },
  'threaded-cane': {
    folded: 'CFG: RIGID CANE',
    transformed: 'CFG: CHAIN WHIP',
  },
};

export function WeaponSchematic({
  weapon,
  form,
  insight = 0,
  plateId,
  title,
  subtitle,
  foldedImage,
  trickedImage,
  onToggleForm,
  standalone = true,
}: WeaponSchematicProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const glintRef = useRef<HTMLDivElement | null>(null);
  const foldedImgRef = useRef<HTMLImageElement | null>(null);
  const trickedImgRef = useRef<HTMLImageElement | null>(null);
  const prevWeaponRef = useRef<WeaponVariant>(weapon);
  const prevFormRef = useRef<'folded' | 'transformed'>(form);
  const hasMountedRef = useRef(false);

  const [viewMode, setViewMode] = useState<WeaponViewMode>('etching');
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, boolean>>({});
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const isInsight99 = insight === 99;
  const eldritchOpacity = insight === 99 ? 0.42 : insight === 40 ? 0.24 : 0;
  const protractorStroke = isInsight99 ? INK_BLOOD_SOFT : 'rgba(232, 228, 220, 0.22)';
  const calloutStroke = isInsight99 ? INK_CRIMSON : 'rgba(232, 228, 220, 0.28)';
  const rulerStroke = isInsight99 ? 'rgba(194, 91, 95, 0.26)' : 'rgba(232, 228, 220, 0.16)';

  const hatchId = `wpn-hatch-${weapon}`;
  const crossId = `wpn-cross-${weapon}`;
  const crimsonHatchId = `wpn-crimson-${weapon}`;

  const foldedReady = Boolean(foldedImage && loadedSrcs[foldedImage] && !failedSrcs[foldedImage]);
  const trickedReady = Boolean(
    trickedImage && loadedSrcs[trickedImage] && !failedSrcs[trickedImage]
  );
  const activeImageReady = form === 'transformed' ? trickedReady : foldedReady;

  const markLoaded = (src: string) => {
    setLoadedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const markFailed = (src: string) => {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const isTransformed = form === 'transformed';
    const weaponSwitched = prevWeaponRef.current !== weapon;
    const formChanged = prevFormRef.current !== form;
    prevWeaponRef.current = weapon;
    prevFormRef.current = form;

    const instant = !hasMountedRef.current || weaponSwitched || !formChanged || prefersReducedMotion();
    hasMountedRef.current = true;

    const glintEl = glintRef.current;
    const foldedEl = foldedImgRef.current;
    const trickedEl = trickedImgRef.current;

    const ctx = gsap.context(() => {
      const flashEl = svg.querySelector<SVGCircleElement>('[data-lock-flash]');

      const triggerLockFlash = () => {
        if (!flashEl || instant) return;
        gsap.killTweensOf(flashEl);
        gsap.fromTo(
          flashEl,
          { attr: { r: 9 }, opacity: 0.95 },
          {
            attr: { r: 20 },
            opacity: 0.2,
            duration: 0.36,
            ease: EASES.quintOut,
            onComplete: () => {
              gsap.to(flashEl, {
                attr: { r: 10 },
                opacity: 0.55,
                duration: 0.22,
                ease: EASES.quintOut,
              });
            },
          }
        );
      };

      const triggerGlintSweep = () => {
        if (!glintEl || instant) return;
        gsap.killTweensOf(glintEl);
        gsap.fromTo(
          glintEl,
          { xPercent: -140, opacity: 0 },
          {
            keyframes: [
              { xPercent: 80, opacity: 0.95, duration: 0.22, ease: 'power2.in' },
              { xPercent: 340, opacity: 0, duration: 0.26, ease: 'power2.out' },
            ],
          }
        );
      };

      // Mechanical crossfade + slight scale/pivot motion when real transparent renders are loaded
      if (activeImageReady) {
        const incomingEl = isTransformed ? trickedEl : foldedEl;
        const outgoingEl = isTransformed ? foldedEl : trickedEl;

        if (incomingEl) gsap.killTweensOf(incomingEl);
        if (outgoingEl) gsap.killTweensOf(outgoingEl);

        if (instant) {
          if (incomingEl) {
            gsap.set(incomingEl, { opacity: 1, scale: 1, rotation: 0 });
          }
          if (outgoingEl) {
            gsap.set(outgoingEl, { opacity: 0, scale: 1, rotation: 0 });
          }
        } else {
          if (outgoingEl) {
            gsap.to(outgoingEl, {
              opacity: 0,
              scale: 1.03,
              rotation: isTransformed ? 3 : -3,
              duration: 0.24,
              ease: EASES.circInOut,
            });
          }
          if (incomingEl) {
            gsap.fromTo(
              incomingEl,
              { opacity: 0, scale: 0.94, rotation: isTransformed ? -4 : 4 },
              {
                opacity: 1,
                scale: 1,
                rotation: 0,
                duration: 0.34,
                ease: EASES.circInOut,
                clearProps: 'transform',
              }
            );
          }
          triggerLockFlash();
          triggerGlintSweep();
        }
        return;
      }

      // Fallback hand-drawn SVG mechanical animations when active form's render is missing.
      // Explicitly hide any loaded <img> from the other form so it never overlaps the SVG fallback.
      if (foldedEl) gsap.set(foldedEl, { opacity: 0, scale: 1, rotation: 0 });
      if (trickedEl) gsap.set(trickedEl, { opacity: 0, scale: 1, rotation: 0 });

      if (weapon === 'saw-cleaver') {
        const blade = svg.querySelector<SVGGElement>('[data-saw-blade]');
        if (!blade) return;
        const targetRot = isTransformed ? 0 : -172;
        if (instant) {
          gsap.set(blade, { rotation: targetRot, transformOrigin: '0px 0px' });
        } else {
          gsap.to(blade, {
            rotation: targetRot,
            transformOrigin: '0px 0px',
            duration: 0.4,
            ease: EASES.circInOut,
          });
          triggerLockFlash();
          triggerGlintSweep();
        }
        return;
      }

      if (weapon === 'hunter-axe') {
        const headGroup = svg.querySelector<SVGGElement>('[data-axe-extend]');
        const collarGroup = svg.querySelector<SVGGElement>('[data-axe-collar]');
        const targetHeadX = isTransformed ? 0 : -84;
        const targetCollarX = isTransformed ? 0 : -48;

        if (instant) {
          if (headGroup) gsap.set(headGroup, { x: targetHeadX });
          if (collarGroup) gsap.set(collarGroup, { x: targetCollarX });
        } else {
          if (headGroup) {
            gsap.to(headGroup, {
              x: targetHeadX,
              duration: 0.42,
              ease: EASES.circInOut,
            });
          }
          if (collarGroup) {
            gsap.to(collarGroup, {
              x: targetCollarX,
              duration: 0.34,
              delay: 0.04,
              ease: EASES.circInOut,
            });
          }
          triggerLockFlash();
          triggerGlintSweep();
        }
        return;
      }

      if (weapon === 'threaded-cane') {
        const segments = gsap.utils.toArray<SVGGElement>('[data-cane-seg]');
        const chain = svg.querySelector<SVGPathElement>('[data-whip-chain]');
        segments.forEach((seg, idx) => {
          const spec = CANE_SEGMENTS[idx];
          if (!spec) return;
          const vars = isTransformed
            ? { x: spec.dx, y: spec.dy, rotation: spec.rot, transformOrigin: '0px 0px' }
            : { x: 0, y: 0, rotation: 0, transformOrigin: '0px 0px' };
          if (instant) {
            gsap.set(seg, vars);
          } else {
            gsap.to(seg, {
              ...vars,
              duration: 0.38,
              delay: idx * 0.025,
              ease: EASES.circInOut,
            });
          }
        });
        if (chain) {
          const targetOpacity = isTransformed ? 0.72 : 0;
          if (instant) {
            gsap.set(chain, { opacity: targetOpacity });
          } else {
            gsap.to(chain, {
              opacity: targetOpacity,
              duration: 0.32,
              ease: EASES.circInOut,
            });
            triggerLockFlash();
            triggerGlintSweep();
          }
        }
      }
    }, svg);

    return () => {
      if (glintEl) gsap.killTweensOf(glintEl);
      if (foldedEl) gsap.killTweensOf(foldedEl);
      if (trickedEl) gsap.killTweensOf(trickedEl);
      ctx.revert();
    };
  }, [weapon, form, activeImageReady]);

  const svgElement = (
    <svg
      ref={svgRef}
      viewBox="0 0 480 270"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      aria-hidden="true"
      data-plate-artwork={standalone ? undefined : weapon}
      data-plate-form={standalone ? undefined : form}
      data-weapon-schematic={standalone ? undefined : 'true'}
      className={
        standalone
          ? 'pointer-events-none block h-full w-full'
          : 'pointer-events-none absolute inset-0 h-full w-full p-4'
      }
    >
      <defs>
        <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(232,228,220,0.16)" strokeWidth="0.7" />
        </pattern>
        <pattern id={crossId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(232,228,220,0.20)" strokeWidth="0.6" />
          <line x1="0" y1="0" x2="6" y2="0" stroke="rgba(232,228,220,0.11)" strokeWidth="0.5" />
        </pattern>
        <pattern id={crimsonHatchId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(194,91,95,0.34)" strokeWidth="0.75" />
        </pattern>
      </defs>

      {/* Hidden secondary eldritch geometry revealed at Insight 40+ / 99 */}
      <g
        data-eldritch-overlay
        style={{
          opacity: eldritchOpacity,
          transition: 'opacity 300ms cubic-bezier(0.785, 0.135, 0.15, 0.86)',
        }}
      >
        <circle cx="240" cy="136" r="106" stroke={INK_BLOOD} strokeWidth="0.7" strokeDasharray="3 6" />
        <ellipse cx="240" cy="136" rx="154" ry="44" stroke="rgba(194, 91, 95, 0.45)" strokeWidth="0.65" />
        <line x1="240" y1="26" x2="240" y2="42" stroke={INK_BLOOD} strokeWidth="0.75" />
        <line x1="240" y1="226" x2="240" y2="242" stroke={INK_BLOOD} strokeWidth="0.75" />
      </g>

      {/* Engineering datum axes & center coordinate reticle */}
      <line x1="34" y1="136" x2="452" y2="136" stroke={INK_FAINT} strokeWidth="0.7" strokeDasharray="5 5" />
      <line x1="34" y1="52" x2="452" y2="52" stroke={INK_FAINT} strokeWidth="0.5" strokeDasharray="2 6" />
      <line x1="240" y1="48" x2="240" y2="214" stroke={INK_FAINT} strokeWidth="0.55" strokeDasharray="3 6" />

      {/* Left vertical caliper measurement ruler */}
      <g aria-hidden="true">
        <line x1="20" y1="52" x2="20" y2="212" stroke={rulerStroke} strokeWidth="0.7" />
        {LEFT_CALIPER_TICKS.map((tick) => (
          <line
            key={tick.y}
            x1="20"
            y1={tick.y}
            x2={tick.major ? '27' : '24'}
            y2={tick.y}
            stroke={rulerStroke}
            strokeWidth={tick.major ? '0.8' : '0.55'}
          />
        ))}
      </g>

      {/* Bottom horizontal caliper measurement ruler */}
      <g aria-hidden="true">
        <line x1="40" y1="222" x2="440" y2="222" stroke={rulerStroke} strokeWidth="0.7" />
        {BOTTOM_CALIPER_TICKS.map((tick) => (
          <line
            key={tick.x}
            x1={tick.x}
            y1="222"
            x2={tick.x}
            y2={tick.major ? '215' : '218'}
            stroke={rulerStroke}
            strokeWidth={tick.major ? '0.8' : '0.55'}
          />
        ))}
      </g>

      {/* ───────── SAW CLEAVER (WPN-01) ───────── */}
      {weapon === 'saw-cleaver' && (
        <g>
          {/* 180° Hinge Degree Protractor (always visible as blueprint calibration HUD) */}
          <g data-blueprint-protractor stroke={protractorStroke}>
            <path d="M194 136 A46 46 0 0 1 286 136" strokeWidth="0.8" />
            <path d="M204 136 A36 36 0 0 1 276 136" strokeWidth="0.6" strokeDasharray="2 3" />
            {CLEAVER_PROTRACTOR_TICKS.map((t) => (
              <line
                key={t.key}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                strokeWidth={t.isMajor ? '0.9' : '0.55'}
              />
            ))}
            <path d="M240 88 V66 H308" stroke={calloutStroke} strokeWidth="0.65" />
            <circle cx="308" cy="66" r="1.8" fill={isInsight99 ? INK_CRIMSON : INK_MID} />
          </g>

          {/* Fallback hand-drawn weapon geometry (hidden automatically once real .webp render loads) */}
          {!activeImageReady && (
            <g data-svg-weapon-fallback="saw-cleaver">
              <circle cx="60" cy="136" r="5" stroke={INK_MID} strokeWidth="0.9" />
              <path d="M65 127 H76 V145 H65 Z" fill={`url(#${crossId})`} stroke={INK_MAIN} strokeWidth="0.95" />
              <rect x="76" y="128" width="164" height="16" fill={`url(#${hatchId})`} stroke={INK_MAIN} strokeWidth="1" />
              {[90, 108, 126, 144, 162, 180, 198, 214].map((x) => (
                <g key={x}>
                  <line x1={x} y1="128" x2={x - 7} y2="144" stroke={INK_MAIN} strokeWidth="0.85" />
                  <line x1={x + 4} y1="128" x2={x - 3} y2="144" stroke={INK_SUB} strokeWidth="0.6" />
                </g>
              ))}
              <g transform="translate(240, 136)">
                <g data-saw-blade>
                  <path
                    d="M0 -8 H148 Q166 -22 150 -44 Q124 -52 92 -46 H0 Z"
                    fill={`url(#${hatchId})`}
                    stroke={INK_MAIN}
                    strokeWidth="1.15"
                  />
                  <path
                    d="M14 -39 H96 Q122 -42 138 -34 L128 -25 H14 Z"
                    fill={`url(#${crossId})`}
                    stroke={INK_MID}
                    strokeWidth="0.8"
                  />
                  <circle cx="132" cy="-26" r="4" fill="#08080A" stroke={INK_MAIN} strokeWidth="0.9" />
                  <circle cx="132" cy="-26" r="1.5" stroke={calloutStroke} strokeWidth="0.65" />
                  <path
                    d="M18 -8 L26 -19 L34 -8 L42 -19 L50 -8 L58 -19 L66 -8 L74 -19 L82 -8 L90 -19 L98 -8 L106 -19 L114 -8"
                    fill={`url(#${crimsonHatchId})`}
                    stroke={isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT}
                    strokeWidth="0.95"
                  />
                  <line x1="18" y1="-8" x2="148" y2="-8" stroke={INK_MAIN} strokeWidth="0.85" />
                </g>
              </g>
              <rect x="226" y="122" width="28" height="28" fill="#0A0A0C" stroke={INK_MAIN} strokeWidth="1" />
              <circle cx="231" cy="127" r="1.3" fill={INK_MID} />
              <circle cx="249" cy="127" r="1.3" fill={INK_MID} />
              <circle cx="231" cy="145" r="1.3" fill={INK_MID} />
              <circle cx="249" cy="145" r="1.3" fill={INK_MID} />
              <circle cx="240" cy="136" r="6" fill="#08080A" stroke={INK_MAIN} strokeWidth="0.9" />
            </g>
          )}

          {/* Lock-pin pivot pulse ring (kept in HUD for both render & SVG modes) */}
          <circle
            data-lock-flash
            cx="240"
            cy="136"
            r="10"
            stroke={isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT}
            strokeWidth="1"
            opacity="0.55"
          />
          <circle cx="240" cy="136" r="2.6" fill={INK_BLOOD} />
        </g>
      )}

      {/* ───────── HUNTER AXE (WPN-02) ───────── */}
      {weapon === 'hunter-axe' && (
        <g>
          {/* Protractor sweep arc & linear extension caliper */}
          <g data-blueprint-protractor stroke={protractorStroke}>
            <path d="M322 72 A72 72 0 0 1 416 146" strokeWidth="0.8" strokeDasharray="3 4" />
            <path d="M168 170 H300" strokeWidth="0.7" />
            <line x1="168" y1="165" x2="168" y2="175" strokeWidth="0.8" />
            <line x1="216" y1="165" x2="216" y2="175" strokeWidth="0.8" />
            <line x1="300" y1="165" x2="300" y2="175" strokeWidth="0.8" />
            <path d="M224 120 V74 H296" stroke={calloutStroke} strokeWidth="0.65" />
            <circle cx="296" cy="74" r="1.8" fill={isInsight99 ? INK_CRIMSON : INK_MID} />
          </g>

          {!activeImageReady && (
            <g data-svg-weapon-fallback="hunter-axe">
              <path d="M48 128 L68 130 V142 L48 144 Z" fill={`url(#${crossId})`} stroke={INK_MAIN} strokeWidth="1" />
              <line x1="56" y1="129" x2="56" y2="143" stroke={INK_MID} strokeWidth="0.8" />
              <rect x="68" y="130" width="156" height="12" fill={`url(#${hatchId})`} stroke={INK_MAIN} strokeWidth="1" />
              {[86, 102, 118, 134, 150].map((x) => (
                <line key={x} x1={x} y1="130" x2={x - 4} y2="142" stroke={INK_MID} strokeWidth="0.7" />
              ))}
              <g data-axe-collar>
                <rect x="212" y="121" width="24" height="30" fill="#0A0A0C" stroke={isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT} strokeWidth="1" />
                <rect x="215" y="124" width="18" height="24" fill={`url(#${crossId})`} stroke={INK_SUB} strokeWidth="0.65" />
                <line x1="224" y1="117" x2="224" y2="155" stroke={calloutStroke} strokeWidth="0.8" />
                <circle cx="218" cy="136" r="1.4" fill={INK_MID} />
                <circle cx="230" cy="136" r="1.4" fill={INK_MID} />
              </g>
              <g data-axe-extend>
                <rect x="224" y="131" width="148" height="10" fill={`url(#${hatchId})`} stroke={INK_MAIN} strokeWidth="0.95" />
                <rect x="274" y="127" width="8" height="18" fill="#0A0A0C" stroke={INK_MID} strokeWidth="0.8" />
                <rect x="330" y="125" width="12" height="22" fill="#0A0A0C" stroke={INK_MAIN} strokeWidth="0.9" />
                <path d="M352 128 L334 114 L344 128 Z" fill={`url(#${crossId})`} stroke={INK_MAIN} strokeWidth="0.9" />
                <path
                  d="M342 125 V78 Q396 86 410 132 Q408 174 360 186 L346 146 H342 Z"
                  fill={`url(#${hatchId})`}
                  stroke={INK_MAIN}
                  strokeWidth="1.15"
                />
                <path
                  d="M356 96 Q382 104 386 134 Q384 156 362 164 L356 146 Z"
                  fill="#08080A"
                  stroke={INK_MID}
                  strokeWidth="0.8"
                />
                <path
                  d="M388 86 Q408 104 410 132 Q408 164 378 180 L370 174 Q396 158 398 132 Q396 108 380 92 Z"
                  fill={`url(#${crimsonHatchId})`}
                  stroke={isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT}
                  strokeWidth="0.9"
                />
                <circle cx="336" cy="131" r="1.4" fill={INK_MID} />
                <circle cx="336" cy="141" r="1.4" fill={INK_MID} />
                <circle cx="348" cy="136" r="2.6" fill={INK_BLOOD} />
              </g>
            </g>
          )}

          <circle
            data-lock-flash
            cx="218"
            cy="136"
            r="10"
            stroke={isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT}
            strokeWidth="1"
            opacity="0.55"
          />
        </g>
      )}

      {/* ───────── THREADED CANE (WPN-03) ───────── */}
      {weapon === 'threaded-cane' && (
        <g>
          {/* Tension-release protractor & whip sweep guide arcs */}
          <g data-blueprint-protractor stroke={protractorStroke}>
            <circle cx="124" cy="136" r="24" strokeWidth="0.7" strokeDasharray="2 3" />
            <path d="M124 136 Q220 74 398 122" strokeWidth="0.6" strokeDasharray="2 5" />
            <path d="M124 136 Q230 198 408 148" strokeWidth="0.6" strokeDasharray="2 5" />
            <path d="M124 112 V72 H204" stroke={calloutStroke} strokeWidth="0.65" />
            <circle cx="204" cy="72" r="1.8" fill={isInsight99 ? INK_CRIMSON : INK_MID} />
          </g>

          {!activeImageReady && (
            <g data-svg-weapon-fallback="threaded-cane">
              <path
                d="M124 131 H94 Q72 131 72 108 Q72 86 94 86 H112 Q118 86 118 93 Q118 100 112 100 H96 Q86 100 86 110 Q86 121 96 121 H124"
                fill={`url(#${crossId})`}
                stroke={INK_MAIN}
                strokeWidth="1.05"
              />
              <path
                d="M114 93 H94 Q79 93 79 109 Q79 126 95 126 H120"
                stroke={INK_MID}
                strokeWidth="0.65"
              />
              <rect x="116" y="124" width="14" height="24" fill="#0A0A0C" stroke={INK_MAIN} strokeWidth="0.95" />
              <line x1="120" y1="124" x2="120" y2="148" stroke={INK_MID} strokeWidth="0.7" />
              <line x1="126" y1="124" x2="126" y2="148" stroke={INK_MID} strokeWidth="0.7" />
              <path
                data-whip-chain
                d="M124 136 C168 100 212 96 258 124 C306 154 348 164 416 128"
                stroke={isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT}
                strokeWidth="1.15"
                strokeDasharray="3 3"
                opacity="0"
              />
              {CANE_SEGMENTS.map((seg, idx) => {
                const isTip = idx === CANE_SEGMENTS.length - 1;
                return (
                  <g key={idx} transform={`translate(${seg.x}, 136)`}>
                    <g data-cane-seg>
                      {isTip ? (
                        <path
                          d={`M0 -5 H${seg.w - 8} L${seg.w + 8} 0 L${seg.w - 8} 5 H0 Z`}
                          fill={`url(#${crimsonHatchId})`}
                          stroke={INK_MAIN}
                          strokeWidth="1"
                        />
                      ) : (
                        <path
                          d={`M0 -4.5 H${seg.w - 3} L${seg.w} -2.5 V2.5 L${seg.w - 3} 4.5 H0 L2.5 0 Z`}
                          fill={`url(#${crossId})`}
                          stroke={INK_MAIN}
                          strokeWidth="0.95"
                        />
                      )}
                      <line x1="3" y1="0" x2={seg.w - 4} y2="0" stroke={INK_SUB} strokeWidth="0.6" />
                      <circle
                        cx={seg.w - 2}
                        cy="0"
                        r="1.45"
                        fill={isTip || isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT}
                      />
                    </g>
                  </g>
                );
              })}
            </g>
          )}

          <circle
            data-lock-flash
            cx="124"
            cy="136"
            r="10"
            stroke={isInsight99 ? INK_CRIMSON : INK_BLOOD_SOFT}
            strokeWidth="1"
            opacity="0.55"
          />
          <circle cx="124" cy="136" r="2.8" fill={INK_BLOOD} />
        </g>
      )}
    </svg>
  );

  if (!standalone) {
    return svgElement;
  }

  const configLabel = CONFIG_LABEL_MAP[weapon][form];
  const showFoldedImg = Boolean(foldedImage && !failedSrcs[foldedImage]);
  const showTrickedImg = Boolean(trickedImage && !failedSrcs[trickedImage]);

  return (
    <div
      data-plate-id={plateId}
      data-plate-artwork={weapon}
      data-plate-form={form}
      data-weapon-schematic="true"
      data-weapon-render-mode={activeImageReady ? 'image' : 'svg-fallback'}
      data-weapon-view-mode={viewMode}
      data-insight-99={isInsight99 ? 'true' : 'false'}
      style={{ aspectRatio: '16 / 9' }}
      className={`workshop-blueprint-grid relative overflow-hidden border select-none transition-colors duration-[300ms] ${
        isInsight99 ? 'border-[#790005]/70' : 'border-[var(--border-hairline)]'
      }`}
    >
      {/* Inner 1px archival hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
      />

      {/* Engineering Blueprint HUD SVG (caliper rulers, calibration arcs, reticles, & silent SVG fallback) */}
      {svgElement}

      {/* Real transparent weapon renders centered on the drafting reticle (hot-swap cleanly when files exist) */}
      {(showFoldedImg || showTrickedImg) && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-10 py-9 sm:px-14 sm:py-10">
          {showFoldedImg && foldedImage && (
            <img
              ref={foldedImgRef}
              key={foldedImage}
              src={foldedImage}
              alt={`${title ?? weapon} — folded form`}
              decoding="async"
              data-weapon-render="folded"
              data-view-mode={viewMode}
              data-insight-99={isInsight99 ? 'true' : 'false'}
              onLoad={(e) => {
                if (e.currentTarget.naturalWidth > 0) markLoaded(foldedImage);
              }}
              onError={() => markFailed(foldedImage)}
              style={{ opacity: foldedReady && form === 'folded' ? 1 : 0 }}
              className="weapon-render-img absolute inset-0 m-auto h-full w-full max-h-[82%] max-w-[82%] object-contain"
            />
          )}
          {showTrickedImg && trickedImage && (
            <img
              ref={trickedImgRef}
              key={trickedImage}
              src={trickedImage}
              alt={`${title ?? weapon} — tricked form`}
              decoding="async"
              data-weapon-render="tricked"
              data-view-mode={viewMode}
              data-insight-99={isInsight99 ? 'true' : 'false'}
              onLoad={(e) => {
                if (e.currentTarget.naturalWidth > 0) markLoaded(trickedImage);
              }}
              onError={() => markFailed(trickedImage)}
              style={{ opacity: trickedReady && form === 'transformed' ? 1 : 0 }}
              className="weapon-render-img absolute inset-0 m-auto h-full w-full max-h-[82%] max-w-[82%] object-contain"
            />
          )}
        </div>
      )}

      {/* Restrained metallic glint sweep (disabled under prefers-reduced-motion) */}
      <div
        ref={glintRef}
        data-weapon-glint
        aria-hidden="true"
        className="weapon-glint-sweep absolute -inset-y-4 left-0 z-[15] w-[44%]"
      />

      {/* 4px corner reticle hairlines */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 h-2 w-2 border-l border-t border-[var(--border-reticle)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-20 h-2 w-2 border-r border-t border-[var(--border-reticle)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-20 h-2 w-2 border-b border-l border-[var(--border-reticle)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-20 h-2 w-2 border-b border-r border-[var(--border-reticle)]"
      />

      {/* Crisp HTML top corner overlays + subtle View Mode toggle */}
      <div
        data-blueprint-overlay="top"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-2.5 text-[10px] uppercase tracking-[0.12em] sm:p-3 sm:text-[11px] sm:tracking-[0.14em]"
      >
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-black/65 px-1.5 py-0.5 text-[#E8E4DC]/85 backdrop-blur-[2px]">
          <span
            aria-hidden="true"
            className={`inline-block h-1.5 w-1.5 shrink-0 ${
              isInsight99 ? 'bg-[#790005]' : 'bg-[#E8E4DC]/65'
            }`}
          />
          <span>
            {plateId ? (
              <>
                {plateId}
                <span className="hidden sm:inline"> // Workshop Drafting</span>
              </>
            ) : (
              'Workshop Drafting'
            )}
          </span>
        </span>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Weapon render view mode"
            data-weapon-view-toggle
            className="inline-flex border border-[var(--border-hairline)] bg-black/75 text-[9.5px] uppercase tracking-[0.1em] backdrop-blur-[2px] sm:text-[10px]"
          >
            <button
              type="button"
              onClick={() => setViewMode('etching')}
              aria-pressed={viewMode === 'etching'}
              className={`px-1.5 py-0.5 transition-colors duration-[200ms] ${
                viewMode === 'etching'
                  ? 'bg-[#4A0404]/45 text-[#E8E4DC]'
                  : 'text-[#8A8A8E] hover:text-[#E8E4DC]'
              }`}
            >
              Etching
            </button>
            <button
              type="button"
              onClick={() => setViewMode('original')}
              aria-pressed={viewMode === 'original'}
              className={`border-l border-[var(--border-hairline)] px-1.5 py-0.5 transition-colors duration-[200ms] ${
                viewMode === 'original'
                  ? 'bg-[#4A0404]/45 text-[#E8E4DC]'
                  : 'text-[#8A8A8E] hover:text-[#E8E4DC]'
              }`}
            >
              Render
            </button>
          </div>
          <span
            className={`hidden whitespace-nowrap bg-black/65 px-1.5 py-0.5 backdrop-blur-[2px] sm:inline ${
              isInsight99 ? 'text-[#C25B5F]' : 'text-[#8A8A8E]'
            }`}
          >
            Scale 1:6 // L1
          </span>
        </div>
      </div>

      {/* Crisp HTML bottom corner overlays + interactive L1 // FOLDED vs L1 // TRICKED badge */}
      <div
        data-blueprint-overlay="bottom"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 p-2.5 sm:p-3"
      >
        <div className="min-w-0">
          {title && (
            <p className="truncate font-[var(--font-display)] text-[12px] tracking-[0.08em] text-[#E8E4DC] sm:text-[13px]">
              {title}
            </p>
          )}
          <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.12em] text-[#8A8A8E] sm:text-[10.5px]">
            {configLabel}
            {subtitle && <span className="hidden sm:inline"> // {subtitle}</span>}
          </p>
        </div>
        {onToggleForm ? (
          <button
            type="button"
            onClick={onToggleForm}
            aria-label={`Toggle weapon form, currently ${form === 'transformed' ? 'tricked' : 'folded'}`}
            className={`pointer-events-auto shrink-0 whitespace-nowrap border bg-black/75 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] backdrop-blur-[2px] transition-colors duration-[200ms] hover:border-[#790005] hover:text-[#E8E4DC] sm:text-[10.5px] ${
              form === 'transformed'
                ? 'border-[#790005]/80 text-[#E8E4DC]'
                : 'border-[var(--border-hairline)] text-[#8A8A8E]'
            }`}
          >
            L1 // {form === 'transformed' ? 'Tricked' : 'Folded'}
          </button>
        ) : (
          <span
            className={`shrink-0 whitespace-nowrap border bg-black/70 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] backdrop-blur-[2px] sm:text-[10.5px] ${
              form === 'transformed'
                ? 'border-[#790005]/80 text-[#E8E4DC]'
                : 'border-[var(--border-hairline)] text-[#8A8A8E]'
            }`}
          >
            L1 // {form === 'transformed' ? 'Tricked' : 'Folded'}
          </span>
        )}
      </div>
    </div>
  );
}
