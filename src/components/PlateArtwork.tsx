import type { InsightLevel } from '../lib/insight';

export type PlateVariant =
  | 'cathedral-spires'
  | 'hunters-dream'
  | 'gehrman'
  | 'lady-maria'
  | 'father-gascoigne'
  | 'ludwig'
  | 'eileen'
  | 'plain-doll'
  | 'vicar-amelia'
  | 'moon-presence'
  | 'saw-cleaver'
  | 'hunter-axe'
  | 'threaded-cane';

export interface PlateArtworkProps {
  variant: PlateVariant;
  form?: 'folded' | 'transformed';
  insight?: InsightLevel;
}

const INK_MAIN = 'rgba(232, 228, 220, 0.30)';
const INK_SUB = 'rgba(232, 228, 220, 0.16)';
const INK_BLOOD = '#790005';
const INK_BLOOD_SOFT = 'rgba(194, 91, 95, 0.50)';

function renderMotif(variant: PlateVariant, form: 'folded' | 'transformed') {
  switch (variant) {
    case 'cathedral-spires':
      return (
        <g>
          {/* Baseline terrace */}
          <line x1="70" y1="205" x2="330" y2="205" stroke={INK_SUB} strokeWidth="0.75" />
          {/* Left lancet arch */}
          <path d="M118 205 V142 Q118 112 140 94 Q162 112 162 142 V205" stroke={INK_MAIN} strokeWidth="0.85" />
          <line x1="140" y1="94" x2="140" y2="62" stroke={INK_SUB} strokeWidth="0.75" />
          {/* Right lancet arch */}
          <path d="M238 205 V142 Q238 112 260 94 Q282 112 282 142 V205" stroke={INK_MAIN} strokeWidth="0.85" />
          <line x1="260" y1="94" x2="260" y2="62" stroke={INK_SUB} strokeWidth="0.75" />
          {/* Center grand spire & lancet */}
          <path d="M168 205 V124 Q168 78 200 44 Q232 78 232 124 V205" stroke={INK_MAIN} strokeWidth="1" />
          <path d="M180 205 V132 Q180 96 200 72 Q220 96 220 132 V205" stroke={INK_SUB} strokeWidth="0.75" />
          <line x1="200" y1="24" x2="200" y2="205" stroke={INK_SUB} strokeWidth="0.6" strokeDasharray="3 4" />
          {/* Rose window */}
          <circle cx="200" cy="128" r="16" stroke={INK_MAIN} strokeWidth="0.85" />
          <circle cx="200" cy="128" r="6" stroke={INK_BLOOD_SOFT} strokeWidth="0.8" />
          <line x1="184" y1="128" x2="216" y2="128" stroke={INK_SUB} strokeWidth="0.6" />
        </g>
      );

    case 'hunters-dream':
      return (
        <g>
          {/* Pale lunar halo */}
          <circle cx="200" cy="96" r="56" stroke={INK_MAIN} strokeWidth="0.85" />
          <circle cx="200" cy="96" r="40" stroke={INK_BLOOD_SOFT} strokeWidth="0.75" strokeDasharray="4 4" />
          <circle cx="200" cy="96" r="24" stroke={INK_SUB} strokeWidth="0.75" />
          {/* Workshop gabled roofline */}
          <path d="M110 184 L160 144 L200 118 L240 144 L290 184" stroke={INK_MAIN} strokeWidth="0.95" />
          <path d="M138 184 V156 H262 V184" stroke={INK_SUB} strokeWidth="0.75" />
          <line x1="200" y1="118" x2="200" y2="184" stroke={INK_SUB} strokeWidth="0.65" />
          {/* Stepped terrace plinths */}
          <line x1="80" y1="184" x2="320" y2="184" stroke={INK_MAIN} strokeWidth="0.85" />
          <line x1="104" y1="196" x2="296" y2="196" stroke={INK_SUB} strokeWidth="0.75" />
          <line x1="132" y1="208" x2="268" y2="208" stroke={INK_SUB} strokeWidth="0.6" />
          <circle cx="200" cy="96" r="2.5" fill={INK_BLOOD} />
        </g>
      );

    case 'gehrman':
      return (
        <g>
          {/* Workshop pendulum vertical */}
          <line x1="200" y1="30" x2="200" y2="222" stroke={INK_SUB} strokeWidth="0.75" strokeDasharray="3 4" />
          {/* Sweeping Burial Blade crescent scythe */}
          <path d="M108 186 Q132 76 286 58 Q208 86 154 148 Q128 176 108 186 Z" stroke={INK_MAIN} strokeWidth="0.95" />
          <path d="M122 178 Q154 96 268 70" stroke={INK_SUB} strokeWidth="0.7" />
          {/* Diagonal scythe shaft */}
          <line x1="142" y1="214" x2="254" y2="62" stroke={INK_MAIN} strokeWidth="1" />
          <circle cx="242" cy="78" r="5" stroke={INK_BLOOD_SOFT} strokeWidth="0.85" />
          {/* Crescent moon arc */}
          <path d="M174 114 A42 42 0 1 0 226 168 A32 32 0 1 1 174 114 Z" stroke={INK_SUB} strokeWidth="0.75" />
          <circle cx="242" cy="78" r="1.5" fill={INK_BLOOD} />
        </g>
      );

    case 'lady-maria':
      return (
        <g>
          {/* Astral Clocktower concentric dials */}
          <circle cx="200" cy="130" r="78" stroke={INK_MAIN} strokeWidth="0.95" />
          <circle cx="200" cy="130" r="64" stroke={INK_SUB} strokeWidth="0.7" />
          <circle cx="200" cy="130" r="34" stroke={INK_SUB} strokeWidth="0.75" strokeDasharray="2 3" />
          {/* 12 hour ticks */}
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i * Math.PI) / 6;
            const r1 = i % 3 === 0 ? 58 : 66;
            const r2 = 76;
            return (
              <line
                key={i}
                x1={200 + Math.cos(angle) * r1}
                y1={130 + Math.sin(angle) * r1}
                x2={200 + Math.cos(angle) * r2}
                y2={130 + Math.sin(angle) * r2}
                stroke={i % 3 === 0 ? INK_MAIN : INK_SUB}
                strokeWidth={i % 3 === 0 ? '1' : '0.65'}
              />
            );
          })}
          {/* Crossed twin Rakuyo blades */}
          <line x1="128" y1="202" x2="272" y2="58" stroke={INK_MAIN} strokeWidth="0.9" />
          <line x1="128" y1="58" x2="272" y2="202" stroke={INK_BLOOD_SOFT} strokeWidth="0.85" />
          <circle cx="200" cy="130" r="4" stroke={INK_MAIN} strokeWidth="0.8" />
          <circle cx="200" cy="130" r="1.5" fill={INK_BLOOD} />
        </g>
      );

    case 'father-gascoigne':
      return (
        <g>
          {/* Pointed tombstone lancet */}
          <path d="M142 212 V104 Q142 64 200 42 Q258 64 258 104 V212 Z" stroke={INK_MAIN} strokeWidth="0.95" />
          <path d="M158 212 V112 Q158 80 200 62 Q242 80 242 112 V212" stroke={INK_SUB} strokeWidth="0.7" />
          {/* Triple diagonal beast-claw gouges */}
          <line x1="146" y1="158" x2="236" y2="88" stroke={INK_BLOOD_SOFT} strokeWidth="0.95" />
          <line x1="156" y1="174" x2="246" y2="104" stroke={INK_BLOOD_SOFT} strokeWidth="0.95" />
          <line x1="168" y1="188" x2="254" y2="120" stroke={INK_BLOOD_SOFT} strokeWidth="0.85" />
          {/* Music box crank reticle */}
          <circle cx="200" cy="130" r="18" stroke={INK_SUB} strokeWidth="0.75" strokeDasharray="3 3" />
          <line x1="112" y1="212" x2="288" y2="212" stroke={INK_MAIN} strokeWidth="0.8" />
        </g>
      );

    case 'ludwig':
      return (
        <g>
          {/* Radiant moonlight wave arcs */}
          <path d="M108 158 Q200 46 292 158" stroke={INK_SUB} strokeWidth="0.75" />
          <path d="M126 172 Q200 76 274 172" stroke={INK_MAIN} strokeWidth="0.85" strokeDasharray="6 4" />
          <path d="M144 184 Q200 106 256 184" stroke={INK_SUB} strokeWidth="0.7" />
          {/* Tall Holy Moonlight greatsword axis */}
          <path d="M200 32 L212 68 L208 168 L192 168 L188 68 Z" stroke={INK_MAIN} strokeWidth="1" />
          <line x1="200" y1="32" x2="200" y2="220" stroke={INK_SUB} strokeWidth="0.7" />
          {/* Ornate crossguard */}
          <path d="M164 168 H236 M174 162 L200 176 L226 162" stroke={INK_MAIN} strokeWidth="0.9" />
          <rect x="196" y="176" width="8" height="32" stroke={INK_SUB} strokeWidth="0.75" />
          <circle cx="200" cy="108" r="3" stroke={INK_BLOOD_SOFT} strokeWidth="0.8" />
        </g>
      );

    case 'eileen':
      return (
        <g>
          {/* Layered crow-feather chevrons */}
          <path d="M114 78 L200 144 L286 78" stroke={INK_MAIN} strokeWidth="0.95" />
          <path d="M126 108 L200 164 L274 108" stroke={INK_SUB} strokeWidth="0.8" />
          <path d="M140 138 L200 184 L260 138" stroke={INK_SUB} strokeWidth="0.75" />
          <path d="M156 168 L200 202 L244 168" stroke={INK_BLOOD_SOFT} strokeWidth="0.85" />
          {/* Twin curved Blade of Mercy arcs */}
          <path d="M172 48 Q154 114 200 210" stroke={INK_MAIN} strokeWidth="0.85" />
          <path d="M228 48 Q246 114 200 210" stroke={INK_MAIN} strokeWidth="0.85" />
          <line x1="200" y1="36" x2="200" y2="220" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
        </g>
      );

    case 'plain-doll':
      return (
        <g>
          {/* Slender gothic arch */}
          <path d="M150 212 V116 Q150 68 200 40 Q250 68 250 116 V212" stroke={INK_MAIN} strokeWidth="0.95" />
          {/* Soft concentric halo rings */}
          <circle cx="200" cy="116" r="36" stroke={INK_SUB} strokeWidth="0.75" />
          <circle cx="200" cy="116" r="52" stroke={INK_SUB} strokeWidth="0.6" strokeDasharray="3 5" />
          {/* Quiet lantern outline */}
          <path d="M188 106 H212 L216 146 H184 Z" stroke={INK_MAIN} strokeWidth="0.85" />
          <path d="M192 106 V96 Q200 88 208 96 V106" stroke={INK_SUB} strokeWidth="0.75" />
          <line x1="176" y1="146" x2="224" y2="146" stroke={INK_MAIN} strokeWidth="0.85" />
          <line x1="184" y1="154" x2="216" y2="154" stroke={INK_SUB} strokeWidth="0.75" />
          <circle cx="200" cy="126" r="3" fill={INK_BLOOD_SOFT} />
          <line x1="120" y1="212" x2="280" y2="212" stroke={INK_SUB} strokeWidth="0.7" />
        </g>
      );

    case 'vicar-amelia':
      return (
        <g>
          {/* Cathedral rose arch */}
          <path d="M126 208 V126 Q126 68 200 46 Q274 68 274 126 V208" stroke={INK_SUB} strokeWidth="0.75" />
          {/* Symmetrical branching antlers */}
          <path d="M186 154 Q158 124 146 80 M158 118 L138 104 M168 134 L170 98" stroke={INK_MAIN} strokeWidth="0.95" />
          <path d="M214 154 Q242 124 254 80 M242 118 L262 104 M232 134 L230 98" stroke={INK_MAIN} strokeWidth="0.95" />
          {/* Altar gold pendant diamond */}
          <polygon points="200,104 220,136 200,168 180,136" stroke={INK_BLOOD_SOFT} strokeWidth="0.9" />
          <polygon points="200,118 210,136 200,154 190,136" stroke={INK_MAIN} strokeWidth="0.75" />
          <circle cx="200" cy="136" r="2.2" fill={INK_BLOOD} />
          {/* Altar plinth */}
          <line x1="138" y1="194" x2="262" y2="194" stroke={INK_MAIN} strokeWidth="0.85" />
          <line x1="112" y1="208" x2="288" y2="208" stroke={INK_SUB} strokeWidth="0.7" />
        </g>
      );

    case 'moon-presence':
      return (
        <g>
          {/* Triple Paleblood eclipse rings */}
          <circle cx="200" cy="118" r="76" stroke={INK_BLOOD_SOFT} strokeWidth="0.9" />
          <circle cx="200" cy="118" r="56" stroke={INK_MAIN} strokeWidth="0.85" strokeDasharray="5 4" />
          <circle cx="200" cy="118" r="34" stroke={INK_MAIN} strokeWidth="0.95" />
          <circle cx="200" cy="118" r="14" stroke={INK_BLOOD} strokeWidth="1" />
          <circle cx="200" cy="118" r="4" fill={INK_BLOOD} />
          {/* Descending skeletal rib arcs */}
          <path d="M148 164 Q200 184 252 164" stroke={INK_SUB} strokeWidth="0.8" />
          <path d="M158 184 Q200 202 242 184" stroke={INK_SUB} strokeWidth="0.75" />
          <path d="M170 204 Q200 218 230 204" stroke={INK_SUB} strokeWidth="0.7" />
          {/* Vertical eclipse meridian */}
          <line x1="200" y1="24" x2="200" y2="232" stroke={INK_SUB} strokeWidth="0.6" strokeDasharray="2 4" />
        </g>
      );

    case 'saw-cleaver':
      return form === 'folded' ? (
        <g>
          {/* Folded blueprint datum lines */}
          <line x1="76" y1="184" x2="324" y2="184" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
          <line x1="120" y1="88" x2="280" y2="88" stroke={INK_SUB} strokeWidth="0.6" />
          {/* Compact folded shaft */}
          <rect x="132" y="138" width="134" height="14" stroke={INK_MAIN} strokeWidth="0.95" />
          {/* Folded serrated cleaver head tucked back over shaft */}
          <path d="M266 144 V108 H172 L162 118 L174 124 L166 130 L178 136 L266 136" stroke={INK_MAIN} strokeWidth="1" />
          {/* Hinge rivet */}
          <circle cx="266" cy="144" r="9" stroke={INK_BLOOD_SOFT} strokeWidth="0.95" />
          <circle cx="266" cy="144" r="2.2" fill={INK_BLOOD} />
          {/* Fold angle arc indicator */}
          <path d="M266 116 A28 28 0 0 1 294 144" stroke={INK_BLOOD_SOFT} strokeWidth="0.75" strokeDasharray="2 3" />
          <text x="132" y="176" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            CFG // FOLDED
          </text>
        </g>
      ) : (
        <g>
          <line x1="56" y1="184" x2="344" y2="184" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
          {/* Extended handle */}
          <rect x="70" y="138" width="132" height="14" stroke={INK_MAIN} strokeWidth="0.95" />
          {/* Hinge locked straight at 180 deg */}
          <circle cx="202" cy="145" r="9" stroke={INK_BLOOD_SOFT} strokeWidth="0.95" />
          <circle cx="202" cy="145" r="2.2" fill={INK_BLOOD} />
          {/* Extended cleaver blade snapped open */}
          <path d="M210 138 H328 Q340 124 316 106 H210 Z" stroke={INK_MAIN} strokeWidth="1" />
          {/* Serrated edge notches */}
          <path d="M224 138 L232 130 L240 138 L248 130 L256 138 L264 130 L272 138 L280 130 L288 138" stroke={INK_BLOOD_SOFT} strokeWidth="0.85" />
          <text x="70" y="176" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            CFG // EXTENDED 180°
          </text>
        </g>
      );

    case 'hunter-axe':
      return form === 'folded' ? (
        <g>
          <line x1="90" y1="184" x2="310" y2="184" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
          {/* Short one-handed haft */}
          <rect x="132" y="134" width="132" height="10" stroke={INK_MAIN} strokeWidth="0.95" />
          {/* Compact bearded axe blade */}
          <path d="M242 134 V94 Q286 106 286 144 Q286 164 256 166 L246 144" stroke={INK_MAIN} strokeWidth="1" />
          <circle cx="236" cy="139" r="5" stroke={INK_BLOOD_SOFT} strokeWidth="0.9" />
          <text x="132" y="176" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            CFG // ONE-HANDED
          </text>
        </g>
      ) : (
        <g>
          <line x1="48" y1="184" x2="352" y2="184" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
          {/* Telescoping halberd shaft */}
          <rect x="60" y="134" width="234" height="10" stroke={INK_MAIN} strokeWidth="0.95" />
          {/* Locking collars */}
          <line x1="128" y1="126" x2="128" y2="152" stroke={INK_BLOOD_SOFT} strokeWidth="0.9" />
          <line x1="196" y1="126" x2="196" y2="152" stroke={INK_BLOOD_SOFT} strokeWidth="0.9" />
          {/* Long halberd head */}
          <path d="M276 134 V86 Q326 100 330 144 Q326 170 288 172 L276 144" stroke={INK_MAIN} strokeWidth="1" />
          <path d="M294 139 H342" stroke={INK_SUB} strokeWidth="0.75" />
          <text x="60" y="176" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            CFG // HALBERD REACH
          </text>
        </g>
      );

    case 'threaded-cane':
      return form === 'folded' ? (
        <g>
          <line x1="76" y1="184" x2="324" y2="184" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
          {/* Straight gentleman's cane */}
          <line x1="108" y1="138" x2="300" y2="138" stroke={INK_MAIN} strokeWidth="1.2" />
          {/* Curved handle */}
          <path d="M108 138 Q88 138 88 118 Q88 102 104 102 H116" stroke={INK_MAIN} strokeWidth="1.1" />
          {/* Concealed blade seam ticks */}
          {[156, 184, 212, 240, 268].map((x) => (
            <line key={x} x1={x} y1="132" x2={x} y2="144" stroke={INK_SUB} strokeWidth="0.7" />
          ))}
          <circle cx="132" cy="138" r="4" stroke={INK_BLOOD_SOFT} strokeWidth="0.85" />
          <text x="108" y="176" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            CFG // RIGID CANE
          </text>
        </g>
      ) : (
        <g>
          <line x1="56" y1="184" x2="344" y2="184" stroke={INK_SUB} strokeWidth="0.65" strokeDasharray="3 4" />
          {/* Handle anchor */}
          <path d="M88 144 Q68 144 68 124 Q68 108 84 108 H96" stroke={INK_MAIN} strokeWidth="1.1" />
          {/* Sinuous segmented chain-whip curve */}
          <path
            d="M88 144 C138 78 188 190 238 112 C272 64 302 138 336 126"
            stroke={INK_BLOOD_SOFT}
            strokeWidth="0.9"
            strokeDasharray="4 4"
          />
          {/* Segmented blade links */}
          {[
            [116, 122],
            [146, 108],
            [178, 146],
            [210, 148],
            [242, 108],
            [274, 98],
            [306, 124],
            [334, 126],
          ].map(([cx, cy], idx) => (
            <rect
              key={idx}
              x={cx - 6}
              y={cy - 3}
              width="12"
              height="6"
              stroke={INK_MAIN}
              strokeWidth="0.85"
            />
          ))}
          <text x="68" y="176" fill={INK_MAIN} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            CFG // CHAIN WHIP
          </text>
        </g>
      );
  }
}

export function PlateArtwork({ variant, form = 'folded', insight = 0 }: PlateArtworkProps) {
  const eldritchOpacity = insight === 99 ? 0.42 : insight === 40 ? 0.26 : 0;

  return (
    <svg
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      aria-hidden="true"
      data-plate-artwork={variant}
      data-plate-form={variant === 'saw-cleaver' || variant === 'hunter-axe' || variant === 'threaded-cane' ? form : undefined}
      className="pointer-events-none absolute inset-0 h-full w-full p-4"
    >
      {/* Hidden secondary eldritch geometry revealed at Insight 40+ / 99 */}
      <g
        data-eldritch-overlay
        style={{ opacity: eldritchOpacity, transition: 'opacity 300ms cubic-bezier(0.785, 0.135, 0.15, 0.86)' }}
      >
        <circle cx="200" cy="130" r="102" stroke={INK_BLOOD} strokeWidth="0.7" strokeDasharray="3 6" />
        <ellipse cx="200" cy="130" rx="134" ry="38" stroke="rgba(194, 91, 95, 0.55)" strokeWidth="0.65" />
        <circle cx="200" cy="130" r="6" stroke="rgba(194, 91, 95, 0.7)" strokeWidth="0.7" />
        <line x1="200" y1="14" x2="200" y2="30" stroke={INK_BLOOD} strokeWidth="0.75" />
        <line x1="200" y1="230" x2="200" y2="246" stroke={INK_BLOOD} strokeWidth="0.75" />
        <line x1="48" y1="130" x2="66" y2="130" stroke={INK_BLOOD} strokeWidth="0.75" />
        <line x1="334" y1="130" x2="352" y2="130" stroke={INK_BLOOD} strokeWidth="0.75" />
      </g>

      {variant === 'saw-cleaver' || variant === 'hunter-axe' || variant === 'threaded-cane' ? (
        <g transform="translate(0, -18)">{renderMotif(variant, form)}</g>
      ) : (
        renderMotif(variant, form)
      )}
    </svg>
  );
}
