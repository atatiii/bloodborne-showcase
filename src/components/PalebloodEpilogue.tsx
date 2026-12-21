import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ARCHIVAL_CORDS } from '../data/cords';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

export interface PalebloodEpilogueProps {
  isOpen: boolean;
  onClose: () => void;
  onResetSeals: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function PalebloodEpilogue({
  isOpen,
  onClose,
  onResetSeals,
}: PalebloodEpilogueProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Entrance transition & focus
  useEffect(() => {
    if (!isOpen) return;

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    if (prefersReducedMotion() || !rootRef.current) return;

    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: DURATIONS.md, ease: EASES.circInOut }
        );
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: DURATIONS.md,
            ease: EASES.circInOut,
            clearProps: 'transform,opacity',
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [isOpen]);

  // Body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isOpen]);

  // Keyboard Escape + Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !panelRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !panelRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      data-paleblood-epilogue
      role="dialog"
      aria-modal="true"
      aria-labelledby="epilogue-title"
      className="fixed inset-0 z-[95] flex items-center justify-center p-4"
    >
      {/* Full-bleed darkroom backdrop */}
      <div
        ref={backdropRef}
        onClick={onClose}
        className="fixed inset-0 bg-black/95 backdrop-blur-md"
        aria-hidden="true"
      />

      {/* Centered coda panel */}
      <div
        ref={panelRef}
        data-lenis-prevent
        className="archive-scrollbar relative z-[96] max-h-[90vh] w-full max-w-[680px] overflow-y-auto border border-[#790005]/70 bg-[#0A0A0C] text-[#E8E4DC]"
      >
        {/* Top crimson accent rule */}
        <div className="h-[2px] w-full bg-[#790005]" aria-hidden="true" />

        {/* Corner reticle ticks */}
        <span
          className="pointer-events-none absolute left-0 top-[2px] h-2.5 w-2.5 border-l border-t border-[var(--border-reticle)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-0 top-[2px] h-2.5 w-2.5 border-r border-t border-[var(--border-reticle)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-[var(--border-reticle)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-[var(--border-reticle)]"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-black/70 px-5 py-3.5">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--blood-text)]">
              Insight 99 // Coda Unsealed
            </p>
            <h2
              id="epilogue-title"
              className="mt-0.5 font-[var(--font-display)] text-[1.1rem] uppercase tracking-[0.08em] text-[#E8E4DC] sm:text-[1.25rem]"
            >
              Third Cord // Archive Sealed
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            data-epilogue-close
            onClick={onClose}
            aria-label="Close epilogue"
            className="inline-flex h-8 shrink-0 items-center gap-2 border border-[var(--border-hairline)] bg-[#0A0A0C] px-3 text-[11px] uppercase tracking-[0.14em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/30"
          >
            <span>Esc</span>
            <X size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          {/* Custom 1px geometric Paleblood Eclipse & Third Cord SVG plate */}
          <div className="relative border border-[var(--border-hairline)] bg-[#000000] p-3">
            <svg
              data-epilogue-svg
              viewBox="0 0 480 200"
              fill="none"
              role="img"
              aria-label="Geometric schematic plate depicting the Paleblood eclipse and three braided cord seals"
              className="block h-auto w-full"
            >
              {/* Outer registration frame */}
              <path d="M12 24 V12 H24" stroke="rgba(232,228,220,0.28)" strokeWidth="0.9" />
              <path d="M468 24 V12 H456" stroke="rgba(232,228,220,0.28)" strokeWidth="0.9" />
              <path d="M12 176 V188 H24" stroke="rgba(232,228,220,0.28)" strokeWidth="0.9" />
              <path d="M468 176 V188 H456" stroke="rgba(232,228,220,0.28)" strokeWidth="0.9" />

              {/* Horizon & survey pendulum axes */}
              <line x1="28" y1="100" x2="452" y2="100" stroke="rgba(232,228,220,0.1)" strokeWidth="0.75" />
              <line x1="240" y1="14" x2="240" y2="186" stroke="rgba(232,228,220,0.12)" strokeWidth="0.75" />

              {/* Concentric Paleblood Eclipse halos */}
              <circle cx="240" cy="100" r="76" stroke="rgba(121,0,5,0.45)" strokeWidth="0.9" strokeDasharray="3 5" />
              <circle cx="240" cy="100" r="58" stroke="rgba(232,228,220,0.2)" strokeWidth="0.9" />
              <circle cx="240" cy="100" r="40" stroke="rgba(194,91,95,0.52)" strokeWidth="1" />
              <circle cx="240" cy="100" r="36" fill="rgba(10,10,12,0.9)" stroke="rgba(232,228,220,0.14)" strokeWidth="0.75" />
              {/* Crescent occultation */}
              <path
                d="M240 62 A38 38 0 1 1 240 138 A31 31 0 1 0 240 62 Z"
                fill="rgba(121,0,5,0.26)"
                stroke="rgba(194,91,95,0.38)"
                strokeWidth="0.7"
              />

              {/* Three braided Third Cord arc segments converging through eclipse */}
              <path
                d="M54 100 C118 42, 184 158, 240 100 C296 42, 362 158, 426 100"
                stroke="rgba(232,228,220,0.32)"
                strokeWidth="1"
              />
              <path
                d="M54 100 C122 156, 186 46, 240 100 C294 154, 358 44, 426 100"
                stroke="rgba(194,91,95,0.52)"
                strokeWidth="1"
              />
              <path
                d="M96 100 C148 64, 198 64, 240 100 C282 136, 332 136, 384 100"
                stroke="rgba(232,228,220,0.2)"
                strokeWidth="0.85"
                strokeDasharray="2 3"
              />

              {/* Subtle tick marks along top axis */}
              <line x1="210" y1="22" x2="210" y2="28" stroke="rgba(232,228,220,0.22)" strokeWidth="0.75" />
              <line x1="270" y1="22" x2="270" y2="28" stroke="rgba(232,228,220,0.22)" strokeWidth="0.75" />
              <line x1="210" y1="172" x2="210" y2="178" stroke="rgba(232,228,220,0.22)" strokeWidth="0.75" />
              <line x1="270" y1="172" x2="270" y2="178" stroke="rgba(232,228,220,0.22)" strokeWidth="0.75" />

              {/* Three recovered seal focal nodes */}
              <circle cx="136" cy="100" r="6" fill="#0A0A0C" stroke="#C25B5F" strokeWidth="1" />
              <circle cx="136" cy="100" r="2.2" fill="#790005" />

              <circle cx="240" cy="100" r="8" fill="#0A0A0C" stroke="#E8E4DC" strokeWidth="1" />
              <circle cx="240" cy="100" r="3" fill="#C25B5F" />

              <circle cx="344" cy="100" r="6" fill="#0A0A0C" stroke="#C25B5F" strokeWidth="1" />
              <circle cx="344" cy="100" r="2.2" fill="#790005" />

              {/* Plate labels */}
              <text
                x="24"
                y="182"
                fill="rgba(138,138,142,0.75)"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="8.5"
                letterSpacing="1.6"
              >
                PLT-OMEGA // ECLIPSE CONVERGENCE
              </text>
              <text
                x="456"
                y="182"
                textAnchor="end"
                fill="rgba(194,91,95,0.85)"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="8.5"
                letterSpacing="1.6"
              >
                SEALS 03 / 03
              </text>
            </svg>
          </div>

          {/* Three recovered seals ledger */}
          <div className="mt-4 grid grid-cols-1 border-l border-t border-[var(--border-hairline)] sm:grid-cols-3">
            {ARCHIVAL_CORDS.map((cord) => (
              <div
                key={cord.id}
                className="border-b border-r border-[var(--border-hairline)] bg-black/45 p-3"
              >
                <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                  {cord.code}
                </p>
                <p className="mt-1 font-[var(--font-display)] text-[0.9rem] uppercase tracking-[0.06em] text-[#E8E4DC]">
                  {cord.name}
                </p>
                <p className="mt-1.5 text-[12px] leading-[1.55] text-[#8A8A8E]">
                  {cord.fragmentNote}
                </p>
              </div>
            ))}
          </div>

          {/* Spoiler-light closing inscription */}
          <blockquote className="mt-5 border-l-2 border-[#790005] bg-[#111114]/70 py-3 pl-4 pr-3 font-[var(--font-display)] text-[1rem] leading-[1.45] text-[#E8E4DC]">
            “The night, and the dream, were long—yet three threads remain unbroken beneath the pale.”
          </blockquote>
          <div className="mt-4 flex flex-col gap-3 text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
            <p>
              With all three archival seals recovered at maximum Insight, the ledger closes not on
              a waking street, but on the quiet threshold between mortal steel and what waits behind
              the red moon.
            </p>
            <p>
              Every record within this folio—ward, hunter, weapon, and rune—remains open to
              inspection. Should you wish to walk the dream unburdened once more, the seals may be
              returned to shadow below.
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-black/75 px-5 py-3">
          <button
            type="button"
            data-reset-seals-btn
            onClick={onResetSeals}
            className="border border-[var(--border-hairline)] bg-[#0A0A0C] px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E] transition-colors duration-[250ms] hover:border-[#790005] hover:text-[#E8E4DC]"
          >
            Reset Seals
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#790005] bg-[#4A0404]/25 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#E8E4DC] transition-colors duration-[250ms] hover:bg-[#4A0404]/40"
          >
            Return to Archive
          </button>
        </div>
      </div>
    </div>
  );
}
