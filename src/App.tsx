import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  TOTAL_CORDS,
  readStoredCords,
  writeStoredCords,
  type CordId,
} from './data/cords';
import { HUNTERS } from './data/hunters';
import {
  findRuneById,
  readStoredRuneId,
  writeStoredRuneId,
  type RuneId,
} from './data/runes';
import {
  playCordSfx,
  playDrawerSfx,
  playInsightSfx,
  readStoredVolume,
  setVolume,
  startAudioSession,
  stopAudioSession,
  updateAudioInsight,
} from './lib/audio';
import {
  formatInsightCode,
  nextInsightLevel,
  readStoredInsight,
  writeStoredInsight,
  type InsightLevel,
} from './lib/insight';
import { initLenisSync, type LenisController } from './lib/motion';
import { HeaderHUD } from './components/HeaderHUD';
import { HeroSection } from './components/HeroSection';
import { LoreIntro } from './components/LoreIntro';
import { HunterMarquee } from './components/HunterMarquee';
import { PullQuote } from './components/PullQuote';
import { LoreTimeline } from './components/LoreTimeline';
import { OdometerStats } from './components/OdometerStats';
import { Footer } from './components/Footer';

const ArsenalSwitcher = lazy(() =>
  import('./components/ArsenalSwitcher').then((m) => ({ default: m.ArsenalSwitcher }))
);
const CaryllRunesSection = lazy(() =>
  import('./components/CaryllRunesSection').then((m) => ({ default: m.CaryllRunesSection }))
);
const ElevationMapSection = lazy(() =>
  import('./components/ElevationMapSection').then((m) => ({ default: m.ElevationMapSection }))
);
const DossierDrawer = lazy(() =>
  import('./components/DossierDrawer').then((m) => ({ default: m.DossierDrawer }))
);
const FieldControlsModal = lazy(() =>
  import('./components/FieldControlsModal').then((m) => ({ default: m.FieldControlsModal }))
);
const PalebloodEpilogue = lazy(() =>
  import('./components/PalebloodEpilogue').then((m) => ({ default: m.PalebloodEpilogue }))
);

function SectionFallback({ id, minHeightClass }: { id: string; minHeightClass: string }) {
  return (
    <section
      id={id}
      aria-busy="true"
      className={`border-t border-[var(--border-hairline)] bg-[#08080A] ${minHeightClass}`}
    />
  );
}

export function App() {
  const lenisRef = useRef<LenisController | null>(null);
  const triggerElRef = useRef<HTMLButtonElement | null>(null);
  const epilogueTriggerRef = useRef<HTMLButtonElement | null>(null);
  const fieldControlsTriggerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [activeHunterId, setActiveHunterId] = useState<string | null>(null);
  const [drawerMounted, setDrawerMounted] = useState<boolean>(false);
  const [insight, setInsight] = useState<InsightLevel>(() => readStoredInsight());
  const [equippedRuneId, setEquippedRuneId] = useState<RuneId | null>(() => readStoredRuneId());
  const [foundCords, setFoundCords] = useState<CordId[]>(() => readStoredCords());
  const [epilogueOpen, setEpilogueOpen] = useState<boolean>(false);
  const [epilogueMounted, setEpilogueMounted] = useState<boolean>(false);
  const [fieldControlsOpen, setFieldControlsOpen] = useState<boolean>(false);
  const [fieldControlsMounted, setFieldControlsMounted] = useState<boolean>(false);
  const [cordToast, setCordToast] = useState<string | null>(null);
  // Always start opt-in per session so UI never claims Audio // ON while muted by autoplay policy
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(false);
  const [volume, setVolumeState] = useState<number>(() => readStoredVolume());
  const sfxEnabledRef = useRef<boolean>(sfxEnabled);
  const insightRef = useRef<InsightLevel>(insight);
  const foundCordsRef = useRef<CordId[]>(foundCords);
  const activeHunterIdRef = useRef<string | null>(activeHunterId);
  const epilogueOpenRef = useRef<boolean>(epilogueOpen);
  const fieldControlsOpenRef = useRef<boolean>(fieldControlsOpen);
  const equippedRune = findRuneById(equippedRuneId);

  useEffect(() => {
    activeHunterIdRef.current = activeHunterId;
    if (activeHunterId !== null) setDrawerMounted(true);
  }, [activeHunterId]);

  useEffect(() => {
    epilogueOpenRef.current = epilogueOpen;
    if (epilogueOpen) setEpilogueMounted(true);
  }, [epilogueOpen]);

  useEffect(() => {
    fieldControlsOpenRef.current = fieldControlsOpen;
    if (fieldControlsOpen) setFieldControlsMounted(true);
  }, [fieldControlsOpen]);

  useEffect(() => {
    insightRef.current = insight;
    writeStoredInsight(insight);
  }, [insight]);

  useEffect(() => {
    writeStoredRuneId(equippedRuneId);
  }, [equippedRuneId]);

  useEffect(() => {
    foundCordsRef.current = foundCords;
    writeStoredCords(foundCords);
  }, [foundCords]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    sfxEnabledRef.current = sfxEnabled;
  }, [sfxEnabled]);

  useEffect(() => {
    const controller = initLenisSync();
    lenisRef.current = controller;

    // Intercept internal #section anchor links for smooth Lenis navigation
    const onAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href === '#main-content') return;

      const section = document.querySelector<HTMLElement>(href);
      if (!section) return;

      event.preventDefault();
      // scroll-padding-top: 48px is already handled by Lenis/native CSS; pass 0 to avoid double-offset
      controller.scrollTo(section, 0);
      if (window.location.hash !== href) {
        window.history.replaceState(null, '', href);
      }
    };

    const onVisibilityChange = () => {
      if (!sfxEnabledRef.current) return;
      if (document.hidden) {
        stopAudioSession();
      } else {
        startAudioSession(insightRef.current);
      }
    };

    document.addEventListener('click', onAnchorClick);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopAudioSession();
      controller.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (activeHunterId || epilogueOpen || fieldControlsOpen) {
      lenisRef.current?.pause();
    } else {
      lenisRef.current?.resume();
    }
  }, [activeHunterId, epilogueOpen, fieldControlsOpen]);

  // Global '?' shortcut to toggle Archival Field Controls overlay
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== '?') return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (activeHunterIdRef.current !== null || epilogueOpenRef.current) return;

      event.preventDefault();
      if (fieldControlsOpenRef.current) {
        if (sfxEnabledRef.current) playDrawerSfx(false);
        setFieldControlsOpen(false);
        const trigger = fieldControlsTriggerRef.current;
        if (trigger) {
          requestAnimationFrame(() => {
            if (trigger.isConnected) {
              trigger.focus({ preventScroll: true });
            }
          });
        }
      } else {
        fieldControlsTriggerRef.current = document.activeElement as HTMLElement | null;
        if (sfxEnabledRef.current) playDrawerSfx(true);
        setFieldControlsOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      if (next) {
        playDrawerSfx(true);
        startAudioSession(insightRef.current);
      } else {
        stopAudioSession();
      }
      return next;
    });
  }, []);

  const handleVolumeChange = useCallback((nextVol: number) => {
    setVolumeState(nextVol);
    setVolume(nextVol);
    if (!sfxEnabledRef.current && nextVol > 0) {
      setSfxEnabled(true);
      playDrawerSfx(true);
      startAudioSession(insightRef.current);
    }
  }, []);

  const handleCycleInsight = useCallback(() => {
    setInsight((prev) => {
      const next = nextInsightLevel(prev);
      if (sfxEnabledRef.current) {
        playInsightSfx(next);
        updateAudioInsight(next);
      }
      return next;
    });
  }, []);

  const handleSelectHunter = useCallback((hunterId: string, triggerEl: HTMLButtonElement) => {
    triggerElRef.current = triggerEl;
    if (sfxEnabledRef.current) {
      playDrawerSfx(true);
    }
    setActiveHunterId(hunterId);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    if (sfxEnabledRef.current) {
      playDrawerSfx(false);
    }
    setActiveHunterId(null);
    const trigger = triggerElRef.current;
    if (trigger) {
      requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  }, []);

  const handleNavigateDrawer = useCallback((hunterId: string) => {
    setActiveHunterId(hunterId);
  }, []);

  const showToast = useCallback((message: string) => {
    setCordToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setCordToast(null);
      toastTimerRef.current = null;
    }, 4200);
  }, []);

  const handleToggleEquipRune = useCallback((id: RuneId) => {
    setEquippedRuneId((prev) => (prev === id ? null : id));
  }, []);

  const handleCollectCord = useCallback(
    (id: CordId, triggerEl?: HTMLButtonElement | null) => {
      const current = foundCordsRef.current;
      if (current.includes(id)) return;

      const next: CordId[] = [...current, id];
      foundCordsRef.current = next;
      setFoundCords(next);

      if (sfxEnabledRef.current) {
        playCordSfx(next.length);
      }

      if (next.length >= TOTAL_CORDS) {
        showToast('CORD FRAGMENT // 03 OF 03 — ARCHIVE SEALED');
        epilogueTriggerRef.current = triggerEl ?? null;
        setActiveHunterId(null);
        setEpilogueOpen(true);
      } else {
        const countLabel = String(next.length).padStart(2, '0');
        showToast(`CORD FRAGMENT // ${countLabel} OF 03 RECOVERED`);
      }
    },
    [showToast]
  );

  const handleOpenEpilogue = useCallback((triggerEl: HTMLButtonElement) => {
    epilogueTriggerRef.current = triggerEl;
    if (sfxEnabledRef.current) {
      playDrawerSfx(true);
    }
    setEpilogueOpen(true);
  }, []);

  const handleCloseEpilogue = useCallback(() => {
    if (sfxEnabledRef.current) {
      playDrawerSfx(false);
    }
    setEpilogueOpen(false);
    const trigger = epilogueTriggerRef.current;
    if (trigger) {
      requestAnimationFrame(() => {
        if (trigger.isConnected) {
          trigger.focus({ preventScroll: true });
        }
      });
    }
  }, []);

  const handleResetSeals = useCallback(() => {
    foundCordsRef.current = [];
    setFoundCords([]);
    writeStoredCords([]);
    setEpilogueOpen(false);
    if (sfxEnabledRef.current) {
      playDrawerSfx(false);
    }
    showToast('ARCHIVAL SEALS // RESET');
  }, [showToast]);

  const handleOpenFieldControls = useCallback((triggerEl: HTMLButtonElement) => {
    fieldControlsTriggerRef.current = triggerEl;
    if (sfxEnabledRef.current) {
      playDrawerSfx(true);
    }
    setFieldControlsOpen(true);
  }, []);

  const handleCloseFieldControls = useCallback(() => {
    if (sfxEnabledRef.current) {
      playDrawerSfx(false);
    }
    setFieldControlsOpen(false);
    const trigger = fieldControlsTriggerRef.current;
    if (trigger) {
      requestAnimationFrame(() => {
        if (trigger.isConnected) {
          trigger.focus({ preventScroll: true });
        }
      });
    }
  }, []);

  return (
    <div
      data-insight={formatInsightCode(insight)}
      className="min-h-screen bg-[#000000] text-[#E8E4DC]"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:border focus:border-[#790005] focus:bg-[#0A0A0C] focus:px-4 focus:py-2 focus:text-[12px] focus:uppercase focus:tracking-[0.14em] focus:text-[#E8E4DC]"
      >
        Skip to main content
      </a>
      <HeaderHUD
        insight={insight}
        onCycleInsight={handleCycleInsight}
        sfxEnabled={sfxEnabled}
        onToggleSfx={handleToggleSfx}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        equippedRune={equippedRune}
      />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <HeroSection insight={insight} />
        <LoreIntro
          insight={insight}
          foundCords={foundCords}
          onCollectCord={handleCollectCord}
        />
        <HunterMarquee
          insight={insight}
          isPaused={activeHunterId !== null || epilogueOpen || fieldControlsOpen}
          onSelectHunter={handleSelectHunter}
        />
        <PullQuote insight={insight} />
        <LoreTimeline insight={insight} />
        <OdometerStats />
        <Suspense fallback={<SectionFallback id="arsenal" minHeightClass="min-h-[720px]" />}>
          <ArsenalSwitcher
            insight={insight}
            isDrawerOpen={activeHunterId !== null || epilogueOpen || fieldControlsOpen}
            sfxEnabled={sfxEnabled}
          />
        </Suspense>
        <Suspense fallback={<SectionFallback id="runes" minHeightClass="min-h-[700px]" />}>
          <CaryllRunesSection
            insight={insight}
            sfxEnabled={sfxEnabled}
            equippedRuneId={equippedRuneId}
            onToggleEquip={handleToggleEquipRune}
            foundCords={foundCords}
            onCollectCord={handleCollectCord}
          />
        </Suspense>
        <Suspense fallback={<SectionFallback id="map" minHeightClass="min-h-[780px]" />}>
          <ElevationMapSection
            insight={insight}
            sfxEnabled={sfxEnabled}
            onSelectHunter={handleSelectHunter}
          />
        </Suspense>
      </main>
      <Footer
        allCordsFound={foundCords.length >= TOTAL_CORDS}
        onOpenEpilogue={handleOpenEpilogue}
        onOpenFieldControls={handleOpenFieldControls}
      />
      {(drawerMounted || activeHunterId !== null) && (
        <Suspense fallback={null}>
          <DossierDrawer
            hunters={HUNTERS}
            activeHunterId={activeHunterId}
            insight={insight}
            sfxEnabled={sfxEnabled}
            foundCords={foundCords}
            onCollectCord={handleCollectCord}
            onClose={handleCloseDrawer}
            onNavigate={handleNavigateDrawer}
          />
        </Suspense>
      )}
      {(fieldControlsMounted || fieldControlsOpen) && (
        <Suspense fallback={null}>
          <FieldControlsModal
            isOpen={fieldControlsOpen}
            foundCordsCount={foundCords.length}
            totalCords={TOTAL_CORDS}
            insight={insight}
            onClose={handleCloseFieldControls}
          />
        </Suspense>
      )}
      {(epilogueMounted || epilogueOpen) && (
        <Suspense fallback={null}>
          <PalebloodEpilogue
            isOpen={epilogueOpen}
            onClose={handleCloseEpilogue}
            onResetSeals={handleResetSeals}
          />
        </Suspense>
      )}
      {cordToast && (
        <div
          data-cord-toast
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[98] max-w-[calc(100vw-2rem)] border border-[#790005] bg-[#0A0A0C]/95 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-[#E8E4DC] backdrop-blur-md"
        >
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 bg-[#C25B5F]"
              aria-hidden="true"
            />
            <span>{cordToast}</span>
          </span>
        </div>
      )}
    </div>
  );
}

export default App;
