import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

export interface FieldControlsModalProps {
  isOpen: boolean;
  foundCordsCount: number;
  totalCords: number;
  insight: InsightLevel;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const KEY_BINDINGS = [
  { key: 'L', desc: 'Toggle Trick Weapon L1 form while viewing #arsenal' },
  { key: '← / →', desc: 'Step Previous / Next inside Hunter Dossier Drawer' },
  { key: 'Esc', desc: 'Layered close: Plate Inspector → Dossier / Epilogue / Index' },
  { key: '?', desc: 'Open or dismiss this Archival Field Controls overlay' },
  { key: 'Tab', desc: 'Cycle controls, modal focus traps, and Skip to content link' },
] as const;

const ARCHIVE_PROTOCOLS = [
  {
    title: 'Insight // 00 → 40 → 99',
    desc: 'Cycle the header toggle to unveil marginalia, Byrgenwerth rune readings, subterranean map strata, occult geometry, and darkened low-pass audio resonance.',
  },
  {
    title: 'Audio // ON & Master Volume',
    desc: 'Soundtrack and procedural SFX remain strictly opt-in per session. Master Volume (0–100%) persists locally and fades automatically when the tab is hidden.',
  },
  {
    title: 'Caryll Memory Altar',
    desc: 'Etch one rune from the Codex to bind it to your session and display its glyph badge inside the desktop header (or mobile menu drawer).',
  },
] as const;

export function FieldControlsModal({
  isOpen,
  foundCordsCount,
  totalCords,
  insight,
  onClose,
}: FieldControlsModalProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const isInsight99 = insight === 99;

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
          { opacity: 0, y: 14 },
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

  // Escape & Tab focus trap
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

  const foundStr = String(foundCordsCount).padStart(2, '0');
  const totalStr = String(totalCords).padStart(2, '0');

  return (
    <div
      ref={rootRef}
      data-field-controls-modal
      role="dialog"
      aria-modal="true"
      aria-labelledby="field-controls-title"
      className="fixed inset-0 z-[94] flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={onClose}
        className="fixed inset-0 bg-black/90 backdrop-blur-md"
        aria-hidden="true"
      />

      {/* Centered archival index plate (pinned header/footer, scrollable middle body) */}
      <div
        ref={panelRef}
        className={`relative z-[95] flex max-h-[88dvh] w-full max-w-[680px] flex-col overflow-hidden border bg-[#0A0A0C] text-[#E8E4DC] ${
          isInsight99 ? 'border-[#790005]/70' : 'border-[var(--border-hairline)]'
        }`}
      >
        {/* Top crimson accent rule */}
        <div className="h-[2px] w-full shrink-0 bg-[#790005]" aria-hidden="true" />

        {/* Corner reticle ticks */}
        <span
          className="pointer-events-none absolute left-0 top-[2px] z-20 h-2.5 w-2.5 border-l border-t border-[var(--border-reticle)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-0 top-[2px] z-20 h-2.5 w-2.5 border-r border-t border-[var(--border-reticle)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 left-0 z-20 h-2.5 w-2.5 border-b border-l border-[var(--border-reticle)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-0 right-0 z-20 h-2.5 w-2.5 border-b border-r border-[var(--border-reticle)]"
          aria-hidden="true"
        />

        {/* Pinned Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-black/75 px-5 py-3.5">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--blood-text)]">
              Field Manual // Index
            </p>
            <h2
              id="field-controls-title"
              className="mt-0.5 font-[var(--font-display)] text-[1.15rem] uppercase tracking-[0.08em] text-[#E8E4DC] sm:text-[1.25rem]"
            >
              Archival Field Controls
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            data-field-controls-close
            onClick={onClose}
            aria-label="Close field controls"
            className="inline-flex h-8 shrink-0 items-center gap-2 border border-[var(--border-hairline)] bg-[#0A0A0C] px-3 text-[11px] uppercase tracking-[0.14em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/30"
          >
            <span>Esc</span>
            <X size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Middle Body */}
        <div
          data-lenis-prevent
          className="archive-scrollbar flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 border-l border-t border-[var(--border-hairline)] md:grid-cols-2">
            {/* Column 1: Keyboard & Interaction Bindings */}
            <div className="border-b border-r border-[var(--border-hairline)] bg-black/45 p-4">
              <p className="mb-3 text-[11px] uppercase tracking-[0.16em] text-[#8A8A8E]">
                01 // Key &amp; Input Bindings
              </p>
              <ul className="flex flex-col gap-3">
                {KEY_BINDINGS.map((item) => (
                  <li key={item.key} className="flex items-start gap-3">
                    <kbd className="mt-0.5 inline-flex min-w-[52px] shrink-0 items-center justify-center border border-[var(--border-hairline)] bg-[#111114] px-2 py-1 text-center font-[var(--font-mono)] text-[10.5px] uppercase tracking-[0.08em] text-[#E8E4DC]">
                      {item.key}
                    </kbd>
                    <span className="text-[12.5px] leading-[1.55] text-[#8A8A8E]">
                      {item.desc}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Archive Protocols */}
            <div className="border-b border-r border-[var(--border-hairline)] bg-black/45 p-4">
              <p className="mb-3 text-[11px] uppercase tracking-[0.16em] text-[#8A8A8E]">
                02 // Archive Protocols
              </p>
              <div className="flex flex-col gap-3.5">
                {ARCHIVE_PROTOCOLS.map((proto) => (
                  <div key={proto.title}>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#E8E4DC]">
                      {proto.title}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-[1.55] text-[#8A8A8E]">
                      {proto.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Spoiler-free archival footnote */}
          <div className="mt-4 border-l-2 border-[#790005] bg-[#4A0404]/15 px-3.5 py-2.5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#C25B5F]">
              Archival Footnote // Sealed Threads
            </p>
            <p className="mt-1.5 text-[12.5px] italic leading-[1.6] text-[#E8E4DC]/85">
              Three quiet seals surface across the folio only when Insight reaches 99. Those who
              recover all three unlock the closing Paleblood coda at the foot of the archive.
            </p>
          </div>
        </div>

        {/* Pinned Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-black/80 px-5 py-3">
          <span
            data-field-controls-cords
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#E8E4DC] tabular-nums"
          >
            <span className="inline-block h-1.5 w-1.5 shrink-0 bg-[#C25B5F]" aria-hidden="true" />
            <span>SEALS RECOVERED // {foundStr} OF {totalStr}</span>
          </span>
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
