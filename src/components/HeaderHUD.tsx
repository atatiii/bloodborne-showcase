import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import type { CaryllRune } from '../data/runes';
import {
  formatInsightCode,
  getInsightAnnouncement,
  nextInsightLevel,
  type InsightLevel,
} from '../lib/insight';
import { RuneGlyph } from './RuneGlyph';

const NAV_ITEMS = [
  { label: 'Hunt', href: '#hunt', id: 'hunt' },
  { label: 'Lore', href: '#lore', id: 'lore' },
  { label: 'Hunters', href: '#hunters', id: 'hunters' },
  { label: 'Timeline', href: '#timeline', id: 'timeline' },
  { label: 'Metrics', href: '#metrics', id: 'metrics' },
  { label: 'Arsenal', href: '#arsenal', id: 'arsenal' },
  { label: 'Runes', href: '#runes', id: 'runes' },
  { label: 'Map', href: '#map', id: 'map' },
] as const;

export interface HeaderHUDProps {
  insight: InsightLevel;
  onCycleInsight: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  volume: number;
  onVolumeChange: (value: number) => void;
  equippedRune: CaryllRune | null;
}

export function HeaderHUD({
  insight,
  onCycleInsight,
  sfxEnabled,
  onToggleSfx,
  volume,
  onVolumeChange,
  equippedRune,
}: HeaderHUDProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('#hunt');
  const headerRef = useRef<HTMLElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  // Scroll-spy active section highlighting
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const visibleMap = new Map<string, boolean>();

    const updateActive = () => {
      if (window.scrollY < 120) {
        setActiveSection('#hunt');
        return;
      }
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const id = NAV_ITEMS[i].id;
        if (visibleMap.get(id)) {
          setActiveSection(`#${id}`);
          return;
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleMap.set(entry.target.id, entry.isIntersecting);
        }
        updateActive();
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));

    const onScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection('#hunt');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Close mobile menu on Escape or outside pointerdown
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        toggleBtnRef.current?.focus({ preventScroll: true });
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-[var(--border-hairline)] bg-black/75 backdrop-blur-md"
    >
      <div className="shell-container">
        <nav
          aria-label="Primary navigation"
          className="flex h-[37px] items-center justify-between gap-1.5 lg:grid lg:h-[39px] lg:grid-cols-[1fr_auto_1fr] lg:gap-3"
        >
          {/* Left desktop links */}
          <ul className="hidden items-center gap-2 lg:flex xl:gap-3 2xl:gap-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative inline-flex items-center whitespace-nowrap py-1 text-[11.5px] uppercase tracking-[0.05em] transition-colors duration-[250ms] xl:text-[12px] xl:tracking-[0.08em] ${
                      isActive ? 'text-[#E8E4DC]' : 'text-[#8A8A8E] hover:text-[#E8E4DC]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="absolute inset-x-0 -bottom-[2px] h-px bg-[#790005]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Center wordmark + desktop equipped rune badge (left on mobile) */}
          <div className="flex items-center justify-start gap-2 lg:justify-center">
            <a
              href="#hunt"
              className="flex items-center gap-1.5 whitespace-nowrap text-[11px] uppercase tracking-[0.08em] text-[#E8E4DC] sm:gap-2 sm:text-[12px] sm:tracking-[0.14em]"
            >
              <span
                className="inline-block h-1.5 w-1.5 shrink-0 bg-[#790005]"
                aria-hidden="true"
              />
              <span>Yharnam // Archive</span>
            </a>
            {equippedRune && (
              <a
                href="#runes"
                data-hud-rune-badge
                aria-label={`Equipped Caryll Rune: ${equippedRune.name}. Jump to Caryll Runes Codex.`}
                title={`Etched Rune: ${equippedRune.name}`}
                className="hidden h-6 shrink-0 items-center gap-1 whitespace-nowrap border border-[#790005]/70 bg-[#4A0404]/20 px-1.5 text-[10.5px] uppercase tracking-[0.08em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/35 sm:inline-flex"
              >
                <RuneGlyph id={equippedRune.id} size={13} accentCrimson className="shrink-0" />
                <span>{equippedRune.shortName}</span>
              </a>
            )}
          </div>

          {/* Right SFX + Insight toggles + mobile trigger */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2.5">
            <span className="sr-only" aria-live="polite">
              {getInsightAnnouncement(insight)}
            </span>
            <button
              type="button"
              data-sfx-toggle
              onClick={onToggleSfx}
              aria-pressed={sfxEnabled}
              aria-label={
                sfxEnabled
                  ? 'Archival soundtrack and sound effects on. Click to mute.'
                  : 'Archival soundtrack and sound effects off. Click to enable.'
              }
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border text-[11px] uppercase tracking-[0.1em] transition-colors duration-[250ms] sm:w-auto sm:px-2 sm:text-[12px] ${
                sfxEnabled
                  ? 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC]'
                  : 'border-[var(--border-hairline)] bg-black/50 text-[#8A8A8E] hover:border-[#790005] hover:text-[#E8E4DC]'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 size={12} strokeWidth={1.5} aria-hidden="true" className="text-[#C25B5F]" />
              ) : (
                <VolumeX size={12} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Audio // {sfxEnabled ? 'ON' : 'OFF'}</span>
            </button>
            {sfxEnabled && (
              <div className="hidden h-7 items-center gap-2 border border-[var(--border-hairline)] bg-black/50 px-2 sm:inline-flex">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => onVolumeChange(Number.parseFloat(e.target.value))}
                  aria-label="Master volume"
                  data-volume-slider
                  className="archival-volume-slider w-[68px]"
                  style={{ '--vol-pct': `${Math.round(volume * 100)}%` } as CSSProperties}
                />
                <span className="w-[3ch] text-right text-[10px] uppercase tracking-[0.06em] text-[#8A8A8E] tabular-nums">
                  {Math.round(volume * 100)}
                </span>
              </div>
            )}
            <button
              type="button"
              data-insight-toggle
              onClick={onCycleInsight}
              aria-label={`Insight level ${formatInsightCode(insight)}. Click to switch to ${formatInsightCode(nextInsightLevel(insight))}.`}
              className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap border px-1.5 text-[10.5px] uppercase tracking-[0.06em] transition-colors duration-[250ms] sm:px-2.5 sm:text-[12px] sm:tracking-[0.1em] ${
                insight === 99
                  ? 'border-[#790005] bg-[#4A0404]/30 text-[#E8E4DC]'
                  : insight === 40
                    ? 'border-[#790005]/70 bg-[#0A0A0C] text-[#E8E4DC]'
                    : 'border-[var(--border-hairline)] bg-black/50 text-[#8A8A8E] hover:border-[#790005] hover:text-[#E8E4DC]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`inline-block h-1.5 w-1.5 shrink-0 ${
                  insight === 99
                    ? 'insight-pulse-dot bg-[#C25B5F]'
                    : insight === 40
                      ? 'bg-[#C25B5F]'
                      : 'bg-[#8A8A8E]/70'
                }`}
              />
              <span>Insight // {formatInsightCode(insight)}</span>
            </button>
            <button
              ref={toggleBtnRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-panel"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--border-hairline)] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] lg:hidden"
            >
              {menuOpen ? <X size={14} strokeWidth={1.5} /> : <Menu size={14} strokeWidth={1.5} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-[var(--border-hairline)] bg-[#0A0A0C] lg:hidden"
        >
          <div className="shell-container py-3">
            <ul className="grid grid-cols-2 gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`block border px-3 py-2.5 text-[12px] uppercase tracking-[0.12em] transition-colors ${
                        isActive
                          ? 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC]'
                          : 'border-[var(--border-hairline)] bg-black/50 text-[#E8E4DC] hover:border-[#790005]'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            {equippedRune && (
              <a
                href="#runes"
                data-mobile-rune-badge
                onClick={() => setMenuOpen(false)}
                className="mt-3 flex items-center justify-between border border-[#790005]/70 bg-[#4A0404]/20 px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-[#E8E4DC]"
              >
                <span className="flex items-center gap-2">
                  <RuneGlyph id={equippedRune.id} size={14} accentCrimson className="shrink-0" />
                  <span>Etched Rune // {equippedRune.name}</span>
                </span>
                <span className="text-[#C25B5F]">{equippedRune.code}</span>
              </a>
            )}
            <div className="mt-3 flex items-center gap-3 border border-[var(--border-hairline)] bg-black/50 px-3 py-2.5">
              <span className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-[#8A8A8E]">
                Volume
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => onVolumeChange(Number.parseFloat(e.target.value))}
                aria-label="Master volume"
                data-volume-slider-mobile
                className="archival-volume-slider min-w-0 flex-1"
                style={{ '--vol-pct': `${Math.round(volume * 100)}%` } as CSSProperties}
              />
              <span className="w-[4ch] shrink-0 text-right text-[11px] uppercase tracking-[0.08em] text-[#E8E4DC] tabular-nums">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <p className="mt-3 text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E]">
              Blood Moon // Unofficial Tribute
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
