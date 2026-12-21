import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { CordId } from '../data/cords';
import type { HunterDossier } from '../data/hunters';
import { playDrawerSfx } from '../lib/audio';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';
import { MediaPlate } from './MediaPlate';

export interface DossierDrawerProps {
  hunters: readonly HunterDossier[];
  activeHunterId: string | null;
  insight: InsightLevel;
  sfxEnabled?: boolean;
  foundCords: readonly CordId[];
  onCollectCord: (id: CordId, triggerEl?: HTMLButtonElement | null) => void;
  onClose: () => void;
  onNavigate: (hunterId: string) => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DossierDrawer({
  hunters,
  activeHunterId,
  insight,
  sfxEnabled = false,
  foundCords,
  onCollectCord,
  onClose,
  onNavigate,
}: DossierDrawerProps) {
  const cord3Found = foundCords.includes('cord-3');
  const [displayId, setDisplayId] = useState<string | null>(activeHunterId);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const inspectTriggerRef = useRef<HTMLButtonElement | null>(null);
  const inspectorCloseRef = useRef<HTMLButtonElement | null>(null);
  const prevActiveIdRef = useRef<string | null>(null);
  const isOpenRef = useRef<boolean>(activeHunterId !== null);

  isOpenRef.current = activeHunterId !== null;

  const displayIndex = displayId ? hunters.findIndex((h) => h.id === displayId) : -1;
  const hunter = displayIndex >= 0 ? hunters[displayIndex] : null;
  const total = hunters.length;
  const prevHunter = displayIndex >= 0 ? hunters[(displayIndex - 1 + total) % total] : null;
  const nextHunter = displayIndex >= 0 ? hunters[(displayIndex + 1) % total] : null;

  // Clean up any in-flight GSAP tweens on unmount
  useEffect(() => {
    return () => {
      if (panelRef.current) gsap.killTweensOf(panelRef.current);
      if (backdropRef.current) gsap.killTweensOf(backdropRef.current);
    };
  }, []);

  // Reset inspector when drawer closes
  useEffect(() => {
    if (!activeHunterId) {
      setInspectorOpen(false);
    }
  }, [activeHunterId]);

  // Focus inspector close button when opened
  useEffect(() => {
    if (inspectorOpen) {
      requestAnimationFrame(() => {
        inspectorCloseRef.current?.focus({ preventScroll: true });
      });
    }
  }, [inspectorOpen]);

  // Sync displayId with activeHunterId and animate enter/exit safely without stale unmount races
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const wasOpen = prevActiveIdRef.current !== null;
    const isOpen = activeHunterId !== null;
    prevActiveIdRef.current = activeHunterId;

    if (isOpen) {
      setDisplayId(activeHunterId);
      requestAnimationFrame(() => {
        if (!isOpenRef.current) return;
        const panel = panelRef.current;
        const backdrop = backdropRef.current;
        if (!panel || !backdrop) return;

        if (!wasOpen) {
          closeBtnRef.current?.focus({ preventScroll: true });
          const currentX = Number(gsap.getProperty(panel, 'xPercent'));
          const currentOpacity = Number(gsap.getProperty(backdrop, 'opacity'));
          gsap.killTweensOf([panel, backdrop]);

          if (reduce) {
            gsap.set(panel, { xPercent: 0 });
            gsap.set(backdrop, { opacity: 1 });
            return;
          }

          const isMidExit = currentX > 0 && currentX < 100;
          if (isMidExit) {
            gsap.to(backdrop, {
              opacity: 1,
              duration: DURATIONS.md,
              ease: EASES.circInOut,
            });
            gsap.to(panel, {
              xPercent: 0,
              duration: DURATIONS.md,
              ease: EASES.circInOut,
            });
          } else {
            gsap.fromTo(
              backdrop,
              { opacity: currentOpacity > 0 && currentOpacity < 1 ? currentOpacity : 0 },
              { opacity: 1, duration: DURATIONS.md, ease: EASES.circInOut }
            );
            gsap.fromTo(
              panel,
              { xPercent: 100 },
              { xPercent: 0, duration: DURATIONS.md, ease: EASES.circInOut }
            );
          }
        } else if (bodyRef.current) {
          bodyRef.current.scrollTop = 0;
          const contentEl = bodyRef.current.firstElementChild;
          if (!reduce && contentEl) {
            gsap.killTweensOf(contentEl);
            gsap.fromTo(
              contentEl,
              { opacity: 0, y: 10 },
              {
                opacity: 1,
                y: 0,
                duration: 0.22,
                ease: EASES.circInOut,
                clearProps: 'transform,opacity',
              }
            );
          }
        }
      });
      return;
    }

    if (wasOpen && !isOpen) {
      const panel = panelRef.current;
      const backdrop = backdropRef.current;
      if (reduce || !panel || !backdrop) {
        if (panel) gsap.killTweensOf(panel);
        if (backdrop) gsap.killTweensOf(backdrop);
        if (!isOpenRef.current) setDisplayId(null);
        return;
      }

      gsap.killTweensOf([panel, backdrop]);
      gsap.to(backdrop, {
        opacity: 0,
        duration: DURATIONS.sm,
        ease: EASES.circInOut,
      });
      gsap.to(panel, {
        xPercent: 100,
        duration: DURATIONS.sm,
        ease: EASES.circInOut,
        onComplete: () => {
          if (!isOpenRef.current) {
            setDisplayId(null);
          }
        },
      });
    }
  }, [activeHunterId]);

  // Body scroll lock while open
  useEffect(() => {
    if (!activeHunterId) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [activeHunterId]);

  const handleCloseInspector = () => {
    if (sfxEnabled) playDrawerSfx(false);
    setInspectorOpen(false);
    requestAnimationFrame(() => {
      inspectTriggerRef.current?.focus({ preventScroll: true });
    });
  };

  // Keyboard handling: layered Escape (inspector first, then drawer), ArrowLeft/Right, Tab focus trap
  useEffect(() => {
    if (!activeHunterId || !prevHunter || !nextHunter) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (inspectorOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          if (sfxEnabled) playDrawerSfx(false);
          setInspectorOpen(false);
          requestAnimationFrame(() => {
            inspectTriggerRef.current?.focus({ preventScroll: true });
          });
          return;
        }
        if (event.key === 'Tab') {
          event.preventDefault();
          inspectorCloseRef.current?.focus();
        }
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (sfxEnabled) playDrawerSfx(true);
        onNavigate(prevHunter.id);
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (sfxEnabled) playDrawerSfx(true);
        onNavigate(nextHunter.id);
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
  }, [activeHunterId, inspectorOpen, nextHunter, onClose, onNavigate, prevHunter, sfxEnabled]);

  if (!hunter || !prevHunter || !nextHunter) {
    return null;
  }

  return (
    <>
      <div
        ref={rootRef}
        className={`fixed inset-0 z-[70] ${activeHunterId === null ? 'pointer-events-none' : ''}`}
        aria-hidden={activeHunterId === null}
      >
        {/* Backdrop */}
        <div
          ref={backdropRef}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-[2px]"
        />

        {/* Slide-over panel */}
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-drawer-title"
          className="fixed inset-y-0 right-0 z-[75] flex w-full max-w-[560px] flex-col border-l border-[var(--border-hairline)] bg-[#0A0A0C] text-[#E8E4DC]"
        >
          {/* Top crimson accent rule */}
          <div className="h-[2px] w-full shrink-0 bg-[#790005]" aria-hidden="true" />

          {/* Corner reticle ticks */}
          <span
            className="pointer-events-none absolute left-0 top-[2px] h-2 w-2 border-l border-t border-[var(--border-reticle)]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute right-0 top-[2px] h-2 w-2 border-r border-t border-[var(--border-reticle)]"
            aria-hidden="true"
          />

          {/* Header */}
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-black/60 px-4 py-3 lg:px-6">
            <div className="flex min-w-0 items-center gap-3 text-[12px] uppercase tracking-[0.14em]">
              <span className="shrink-0 text-[#E8E4DC]">
                Dossier // {hunter.index} of {String(total).padStart(2, '0')}
              </span>
              <span className="hidden truncate border border-[var(--border-hairline)] bg-[#111114] px-2 py-0.5 text-[11px] text-[#8A8A8E] sm:inline">
                {hunter.status}
              </span>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close dossier"
              className="flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--border-hairline)] bg-[#0A0A0C] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/30"
            >
              <X size={15} strokeWidth={1.5} />
            </button>
          </header>

          {/* Scrollable dossier content */}
          <div
            ref={bodyRef}
            data-lenis-prevent
            className="archive-scrollbar flex-1 overflow-y-auto overscroll-contain p-4 lg:p-6"
          >
            <div className="flex flex-col gap-5">
              {/* Clickable portrait opening Archival Darkroom Plate Inspector */}
              <button
                ref={inspectTriggerRef}
                type="button"
                data-plate-inspect-trigger
                onClick={() => {
                  if (sfxEnabled) playDrawerSfx(true);
                  setInspectorOpen(true);
                }}
                aria-label={`Inspect full archival portrait of ${hunter.name}`}
                className="group relative block w-full cursor-zoom-in text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#E8E4DC] focus-visible:outline-offset-2"
              >
                <MediaPlate
                  plateId={hunter.plateId}
                  title={hunter.name}
                  subtitle={hunter.arena}
                  aspectRatio="16/9"
                  tone={hunter.tone}
                  plateVariant={hunter.plateVariant}
                  imageSrc={hunter.imageSrc}
                  alt={`Archival chiaroscuro oil portrait of ${hunter.name}, ${hunter.epithet}`}
                  objectPosition="50% 18%"
                  revealColor={true}
                  insight={insight}
                />
                <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-black/75 px-2 py-1 text-[11px] uppercase tracking-[0.12em] text-[#E8E4DC]/85 backdrop-blur-[2px] transition-colors duration-[250ms] group-hover:border-[#790005] group-hover:text-[#E8E4DC]">
                  <Maximize2 size={11} strokeWidth={1.5} aria-hidden="true" />
                  <span>Inspect Plate</span>
                </span>
              </button>

              <div>
                <p className="text-[12px] uppercase tracking-[0.16em] text-[var(--blood-text)]">
                  {hunter.classification}
                </p>
                <h2
                  id="dossier-drawer-title"
                  className="mt-1 font-[var(--font-display)] text-[1.75rem] uppercase tracking-[0.06em] text-[#E8E4DC] lg:text-[2.125rem]"
                  style={{ lineHeight: 1.08 }}
                >
                  {hunter.name}
                </h2>
                <p className="mt-1 text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E]">
                  {hunter.epithet}
                </p>
              </div>

              {/* 2x2 hairline metadata grid */}
              <dl className="grid grid-cols-2 border-l border-t border-[var(--border-hairline)] text-[12px]">
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/40 p-3">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Area
                  </dt>
                  <dd className="mt-1 text-[#E8E4DC]">{hunter.arena}</dd>
                </div>
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/40 p-3">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Status
                  </dt>
                  <dd className="mt-1 text-[#E8E4DC]">{hunter.status}</dd>
                </div>
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/40 p-3">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Classification
                  </dt>
                  <dd className="mt-1 text-[#E8E4DC]">{hunter.classification}</dd>
                </div>
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/40 p-3">
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Armament
                  </dt>
                  <dd className="mt-1 text-[#E8E4DC]">{hunter.signatureArmament}</dd>
                </div>
              </dl>

              {/* Quote block */}
              <blockquote className="border-l-2 border-[#790005] bg-[#111114]/70 py-3 pl-4 pr-3 font-[var(--font-display)] text-[1rem] leading-[1.45] text-[#E8E4DC]">
                “{hunter.quote}”
              </blockquote>

              {/* Full archival lore */}
              <div className="flex flex-col gap-3">
                <p className="text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                  Archival Record
                </p>
                {hunter.dossierLore.map((paragraph, idx) => (
                  <p
                    key={`${hunter.id}-p-${idx}`}
                    className="text-[13.5px] leading-[1.65] text-[#E8E4DC]/85 md:text-[14px]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Insight Note */}
              <div
                className={`border border-[var(--border-hairline)] bg-[#111114] p-3.5 ${
                  insight >= 40 ? 'border-l-2 border-l-[#790005]' : ''
                }`}
              >
                <p className="text-[12px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                  {insight >= 40 ? 'Insight 40+ // Verified Marginalia' : 'Insight Note //'}
                </p>
                <p className="mt-1.5 text-[13px] leading-[1.65] text-[#8A8A8E]">
                  {hunter.insightNote}
                </p>
              </div>

              {insight === 99 && (
                <div
                  data-insight-marginalia="drawer-99"
                  className="border border-[#790005]/60 bg-[#4A0404]/15 p-3.5"
                >
                  <p className="text-[12px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                    // Insight 99 Whisper
                  </p>
                  <p className="mt-1.5 font-[var(--font-display)] text-[0.95rem] leading-[1.55] text-[#E8E4DC]">
                    “{hunter.eldritchWhisper}”
                  </p>
                  {(hunter.id === 'moon-presence' || hunter.id === 'plain-doll') && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#790005]/35 pt-2.5 text-[11px] uppercase tracking-[0.12em]">
                      <span className="text-[#8A8A8E]">Seal 03 // Paleblood Vigil</span>
                      <button
                        type="button"
                        data-cord-seal="cord-3"
                        data-cord-collected={cord3Found ? 'true' : 'false'}
                        disabled={cord3Found}
                        onClick={(e) => onCollectCord('cord-3', e.currentTarget)}
                        className={`border px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] transition-colors duration-[250ms] ${
                          cord3Found
                            ? 'cursor-default border-[var(--border-hairline)] bg-black/40 text-[#8A8A8E]'
                            : 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC] hover:bg-[#4A0404]/45'
                        }`}
                      >
                        {cord3Found ? 'Recovered // 03' : 'Unseal Fragment'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Weaknesses / Tactical Notes */}
              <div>
                <p className="mb-2 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                  Field Observations
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {hunter.weaknesses.map((item) => (
                    <li
                      key={item}
                      className="border border-[var(--border-hairline)] bg-black/60 px-2.5 py-1 text-[12px] uppercase tracking-[0.1em] text-[#E8E4DC]/85"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Sticky footer prev/next nav */}
          <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-black/85 p-3">
            <button
              type="button"
              data-drawer-prev
              onClick={() => {
                if (sfxEnabled) playDrawerSfx(true);
                onNavigate(prevHunter.id);
              }}
              className="flex min-w-0 items-center gap-2 border border-[var(--border-hairline)] bg-[#0A0A0C] px-3 py-2 text-[12px] uppercase tracking-[0.1em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005]"
            >
              <ChevronLeft size={14} strokeWidth={1.5} className="shrink-0" />
              <span className="truncate">{prevHunter.name}</span>
            </button>

            <span className="shrink-0 px-2 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E] tabular-nums">
              {hunter.index} / {String(total).padStart(2, '0')}
            </span>

            <button
              type="button"
              data-drawer-next
              onClick={() => {
                if (sfxEnabled) playDrawerSfx(true);
                onNavigate(nextHunter.id);
              }}
              className="flex min-w-0 items-center gap-2 border border-[var(--border-hairline)] bg-[#0A0A0C] px-3 py-2 text-[12px] uppercase tracking-[0.1em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005]"
            >
              <span className="truncate">{nextHunter.name}</span>
              <ChevronRight size={14} strokeWidth={1.5} className="shrink-0" />
            </button>
          </footer>
        </div>
      </div>

      {/* Full-Bleed Archival Darkroom Plate Inspector Overlay */}
      {inspectorOpen && (
        <div
          data-plate-inspector
          role="dialog"
          aria-modal="true"
          aria-labelledby="plate-inspector-title"
          onClick={handleCloseInspector}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-black/95 backdrop-blur-md"
        >
          {/* Inspector header */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-black/80 px-4 py-3 lg:px-6"
          >
            <div className="min-w-0">
              <p
                id="plate-inspector-title"
                className="truncate text-[12px] uppercase tracking-[0.16em] text-[#E8E4DC]"
              >
                PLT // HUNTER {hunter.index} — {hunter.name.toUpperCase()}
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                Oil on Panel // Archival Scan // 3:4
              </p>
            </div>
            <button
              ref={inspectorCloseRef}
              type="button"
              data-plate-inspector-close
              onClick={handleCloseInspector}
              aria-label="Close plate inspector"
              className="inline-flex h-8 items-center gap-2 border border-[var(--border-hairline)] bg-[#0A0A0C] px-3 text-[11px] uppercase tracking-[0.14em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/30"
            >
              <span>Esc</span>
              <X size={14} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {/* Uncropped portrait stage */}
          <div className="flex flex-1 items-center justify-center overflow-hidden p-4 lg:p-8">
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative border bg-[#0A0A0C] ${
                insight === 99 ? 'border-[#790005]/80' : 'border-[var(--border-hairline)]'
              }`}
            >
              <img
                src={hunter.imageSrc}
                alt={`Full archival chiaroscuro oil portrait of ${hunter.name}`}
                className="block max-h-[74vh] w-auto max-w-[92vw] object-contain"
              />
              {/* 4px darkroom corner reticle ticks */}
              <span
                className="pointer-events-none absolute -left-px -top-px h-2.5 w-2.5 border-l border-t border-[var(--border-reticle)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute -right-px -top-px h-2.5 w-2.5 border-r border-t border-[var(--border-reticle)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute -bottom-px -left-px h-2.5 w-2.5 border-b border-l border-[var(--border-reticle)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b border-r border-[var(--border-reticle)]"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Inspector footer */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-black/80 px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-[#8A8A8E] lg:px-6"
          >
            <span className="text-[#E8E4DC]/85">{hunter.epithet}</span>
            <span>
              {hunter.arena} // {hunter.plateId}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
