import { useEffect, useRef } from 'react';
import type { InsightLevel } from '../lib/insight';
import { EASES, gsap, prefersReducedMotion } from '../lib/motion';

export type WeaponVariant = 'saw-cleaver' | 'hunter-axe' | 'threaded-cane';

export interface WeaponSchematicProps {
  weapon: WeaponVariant;
  form: 'folded' | 'transformed';
  insight?: InsightLevel;
}

const INK_MAIN = 'rgba(232, 228, 220, 0.30)';
const INK_SUB = 'rgba(232, 228, 220, 0.16)';
const INK_BLOOD = '#790005';
const INK_BLOOD_SOFT = 'rgba(194, 91, 95, 0.55)';

const CANE_SEGMENTS = [
  { x: 116, dx: 0, dy: 0, rot: 0, w: 22 },
  { x: 141, dx: 8, dy: -16, rot: -20, w: 22 },
  { x: 166, dx: 18, dy: -32, rot: -10, w: 22 },
  { x: 191, dx: 30, dy: -20, rot: 26, w: 22 },
  { x: 216, dx: 40, dy: 8, rot: 22, w: 22 },
  { x: 241, dx: 52, dy: 14, rot: -18, w: 22 },
  { x: 266, dx: 64, dy: -8, rot: -16, w: 22 },
] as const;

export function WeaponSchematic({
  weapon,
  form,
  insight = 0,
}: WeaponSchematicProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const prevWeaponRef = useRef<WeaponVariant>(weapon);
  const hasMountedRef = useRef(false);

  const eldritchOpacity = insight === 99 ? 0.42 : insight === 40 ? 0.26 : 0;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const isTransformed = form === 'transformed';
    const weaponSwitched = prevWeaponRef.current !== weapon;
    prevWeaponRef.current = weapon;

    const instant = !hasMountedRef.current || weaponSwitched || prefersReducedMotion();
    hasMountedRef.current = true;

    const ctx = gsap.context(() => {
      const flashEl = svg.querySelector<SVGCircleElement>('[data-lock-flash]');

      const triggerLockFlash = () => {
        if (!flashEl || instant) return;
        gsap.killTweensOf(flashEl);
        gsap.fromTo(
          flashEl,
          { attr: { r: 9 }, opacity: 0.95 },
          {
            attr: { r: 17 },
            opacity: 0.25,
            duration: 0.34,
            ease: EASES.quintOut,
            onComplete: () => {
              gsap.to(flashEl, {
                attr: { r: 9 },
                opacity: 0.55,
                duration: 0.2,
                ease: EASES.quintOut,
              });
            },
          }
        );
      };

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
        }
        return;
      }

      if (weapon === 'hunter-axe') {
        const headGroup = svg.querySelector<SVGGElement>('[data-axe-extend]');
        const collarGroup = svg.querySelector<SVGGElement>('[data-axe-collar]');
        const targetHeadX = isTransformed ? 0 : -76;
        const targetCollarX = isTransformed ? 0 : -42;

        if (instant) {
          if (headGroup) gsap.set(headGroup, { x: targetHeadX });
          if (collarGroup) gsap.set(collarGroup, { x: targetCollarX });
        } else {
          if (headGroup) {
            gsap.to(headGroup, {
              x: targetHeadX,
              duration: 0.4,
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
          const targetOpacity = isTransformed ? 0.65 : 0;
          if (instant) {
            gsap.set(chain, { opacity: targetOpacity });
          } else {
            gsap.to(chain, {
              opacity: targetOpacity,
              duration: 0.32,
              ease: EASES.circInOut,
            });
            triggerLockFlash();
          }
        }
      }
    }, svg);

    return () => ctx.revert();
  }, [weapon, form]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      aria-hidden="true"
      data-plate-artwork={weapon}
      data-plate-form={form}
      data-weapon-schematic="true"
      className="pointer-events-none absolute inset-0 h-full w-full p-4"
    >
      {/* Hidden secondary eldritch geometry revealed at Insight 40+ / 99 */}
      <g
        data-eldritch-overlay
        style={{
          opacity: eldritchOpacity,
          transition: 'opacity 300ms cubic-bezier(0.785, 0.135, 0.15, 0.86)',
        }}
      >
        <circle cx="200" cy="118" r="102" stroke={INK_BLOOD} strokeWidth="0.7" strokeDasharray="3 6" />
        <ellipse cx="200" cy="118" rx="134" ry="38" stroke="rgba(194, 91, 95, 0.55)" strokeWidth="0.65" />
        <circle cx="200" cy="118" r="6" stroke="rgba(194, 91, 95, 0.7)" strokeWidth="0.7" />
        <line x1="200" y1="12" x2="200" y2="28" stroke={INK_BLOOD} strokeWidth="0.75" />
        <line x1="200" y1="210" x2="200" y2="226" stroke={INK_BLOOD} strokeWidth="0.75" />
      </g>

      {/* Common architectural blueprint datum lines */}
      <line x1="48" y1="164" x2="352" y2="164" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
      <line x1="48" y1="68" x2="352" y2="68" stroke={INK_SUB} strokeWidth="0.5" strokeDasharray="2 6" />

      {weapon === 'saw-cleaver' && (
        <g>
          {/* Fixed wrapped grip shaft */}
          <rect x="68" y="110" width="134" height="14" stroke={INK_MAIN} strokeWidth="1" />
          {[92, 114, 136, 158, 180].map((x) => (
            <line key={x} x1={x} y1="110" x2={x - 5} y2="124" stroke={INK_SUB} strokeWidth="0.7" />
          ))}

          {/* Hinge pivot origin wrapper (202, 117) */}
          <g transform="translate(202, 117)">
            <g data-saw-blade>
              {/* Main cleaver spine */}
              <path d="M0 -7 H124 Q138 -22 114 -38 H0 Z" stroke={INK_MAIN} strokeWidth="1.05" />
              {/* Serrated cutting teeth */}
              <path
                d="M16 -7 L24 -15 L32 -7 L40 -15 L48 -7 L56 -15 L64 -7 L72 -15 L80 -7 L88 -15 L96 -7"
                stroke={INK_BLOOD_SOFT}
                strokeWidth="0.9"
              />
              <circle cx="104" cy="-22" r="2.2" stroke={INK_SUB} strokeWidth="0.75" />
            </g>
          </g>

          {/* Pivot arc reference */}
          <path d="M202 89 A28 28 0 0 1 230 117" stroke={INK_BLOOD_SOFT} strokeWidth="0.7" strokeDasharray="2 3" />

          {/* Hinge lock-pin + flash ring */}
          <circle data-lock-flash cx="202" cy="117" r="9" stroke={INK_BLOOD_SOFT} strokeWidth="1" opacity="0.55" />
          <circle cx="202" cy="117" r="2.8" fill={INK_BLOOD} />

          <text x="68" y="156" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            {form === 'folded' ? 'L1 // CFG: FOLDED SAW' : 'L1 // CFG: EXTENDED 180°'}
          </text>
        </g>
      )}

      {weapon === 'hunter-axe' && (
        <g>
          {/* Fixed base haft */}
          <rect x="56" y="112" width="128" height="10" stroke={INK_MAIN} strokeWidth="1" />
          <line x1="56" y1="117" x2="184" y2="117" stroke={INK_SUB} strokeWidth="0.6" strokeDasharray="4 4" />

          {/* Sliding locking collar */}
          <g data-axe-collar>
            <rect x="172" y="106" width="14" height="22" stroke={INK_BLOOD_SOFT} strokeWidth="0.95" />
            <line x1="179" y1="102" x2="179" y2="132" stroke={INK_SUB} strokeWidth="0.7" />
          </g>

          {/* Telescoping inner shaft + bearded axe head */}
          <g data-axe-extend>
            <rect x="186" y="113" width="110" height="8" stroke={INK_MAIN} strokeWidth="0.95" />
            <line x1="226" y1="108" x2="226" y2="126" stroke={INK_SUB} strokeWidth="0.7" />
            <path d="M276 112 V72 Q328 84 334 126 Q330 150 292 152 L276 122" stroke={INK_MAIN} strokeWidth="1.05" />
            <path d="M294 117 H344" stroke={INK_SUB} strokeWidth="0.75" />
            <circle cx="282" cy="117" r="2.2" fill={INK_BLOOD} />
          </g>

          {/* Lock flash at collar pivot */}
          <circle data-lock-flash cx="179" cy="117" r="9" stroke={INK_BLOOD_SOFT} strokeWidth="1" opacity="0.55" />

          <text x="56" y="156" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            {form === 'folded' ? 'L1 // CFG: ONE-HANDED AXE' : 'L1 // CFG: HALBERD EXTENDED'}
          </text>
        </g>
      )}

      {weapon === 'threaded-cane' && (
        <g>
          {/* Fixed gentleman's cane handle */}
          <path d="M110 117 H94 Q72 117 72 98 Q72 82 88 82 H102" stroke={INK_MAIN} strokeWidth="1.2" />
          <circle data-lock-flash cx="110" cy="117" r="9" stroke={INK_BLOOD_SOFT} strokeWidth="1" opacity="0.55" />
          <circle cx="110" cy="117" r="2.6" fill={INK_BLOOD} />

          {/* Internal chain tether (fades in when Transformed) */}
          <path
            data-whip-chain
            d="M110 117 C154 78 192 78 228 108 C264 138 296 140 342 106"
            stroke={INK_BLOOD_SOFT}
            strokeWidth="0.9"
            strokeDasharray="3 4"
            opacity="0"
          />

          {/* 7 articulated steel rod segments */}
          {CANE_SEGMENTS.map((seg, idx) => (
            <g key={idx} transform={`translate(${seg.x}, 117)`}>
              <g data-cane-seg>
                <rect x="0" y="-3.5" width={seg.w} height="7" stroke={INK_MAIN} strokeWidth="0.95" />
                <circle cx={seg.w} cy="0" r="1.4" fill={idx === CANE_SEGMENTS.length - 1 ? INK_BLOOD : INK_BLOOD_SOFT} />
              </g>
            </g>
          ))}

          <text x="72" y="156" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            {form === 'folded' ? 'L1 // CFG: RIGID CANE' : 'L1 // CFG: CHAIN WHIP'}
          </text>
        </g>
      )}
    </svg>
  );
}
