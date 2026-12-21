import { useCallback, useEffect, useRef, useState } from 'react';
import { HUNTERS } from './data/hunters';
import {
  findRuneById,
  readStoredRuneId,
  writeStoredRuneId,
  type RuneId,
} from './data/runes';
import {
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
import { ArsenalSwitcher } from './components/ArsenalSwitcher';
import { CaryllRunesSection } from './components/CaryllRunesSection';
import { DossierDrawer } from './components/DossierDrawer';
import { Footer } from './components/Footer';

export function App() {
  const lenisRef = useRef<LenisController | null>(null);
  const triggerElRef = useRef<HTMLButtonElement | null>(null);
  const [activeHunterId, setActiveHunterId] = useState<string | null>(null);
  const [insight, setInsight] = useState<InsightLevel>(() => readStoredInsight());
  const [equippedRuneId, setEquippedRuneId] = useState<RuneId | null>(() => readStoredRuneId());
  // Always start opt-in per session so UI never claims Audio // ON while muted by autoplay policy
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(false);
  const [volume, setVolumeState] = useState<number>(() => readStoredVolume());
  const sfxEnabledRef = useRef<boolean>(sfxEnabled);
  const insightRef = useRef<InsightLevel>(insight);
  const equippedRune = findRuneById(equippedRuneId);

  useEffect(() => {
    insightRef.current = insight;
    writeStoredInsight(insight);
  }, [insight]);

  useEffect(() => {
    writeStoredRuneId(equippedRuneId);
  }, [equippedRuneId]);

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
    if (activeHunterId) {
      lenisRef.current?.pause();
    } else {
      lenisRef.current?.resume();
    }
  }, [activeHunterId]);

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

  const handleToggleEquipRune = useCallback((id: RuneId) => {
    setEquippedRuneId((prev) => (prev === id ? null : id));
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
        <LoreIntro insight={insight} />
        <HunterMarquee
          insight={insight}
          isPaused={activeHunterId !== null}
          onSelectHunter={handleSelectHunter}
        />
        <PullQuote insight={insight} />
        <LoreTimeline insight={insight} />
        <OdometerStats />
        <ArsenalSwitcher
          insight={insight}
          isDrawerOpen={activeHunterId !== null}
          sfxEnabled={sfxEnabled}
        />
        <CaryllRunesSection
          insight={insight}
          sfxEnabled={sfxEnabled}
          equippedRuneId={equippedRuneId}
          onToggleEquip={handleToggleEquipRune}
        />
      </main>
      <Footer />
      <DossierDrawer
        hunters={HUNTERS}
        activeHunterId={activeHunterId}
        insight={insight}
        sfxEnabled={sfxEnabled}
        onClose={handleCloseDrawer}
        onNavigate={handleNavigateDrawer}
      />
    </div>
  );
}

export default App;
