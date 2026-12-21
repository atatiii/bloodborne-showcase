import { useCallback, useEffect, useRef, useState } from 'react';
import { HUNTERS } from './data/hunters';
import { initLenisSync, type LenisController } from './lib/motion';
import { HeaderHUD } from './components/HeaderHUD';
import { HeroSection } from './components/HeroSection';
import { LoreIntro } from './components/LoreIntro';
import { HunterMarquee } from './components/HunterMarquee';
import { PullQuote } from './components/PullQuote';
import { LoreTimeline } from './components/LoreTimeline';
import { OdometerStats } from './components/OdometerStats';
import { ArsenalSwitcher } from './components/ArsenalSwitcher';
import { DossierDrawer } from './components/DossierDrawer';
import { Footer } from './components/Footer';

export function App() {
  const lenisRef = useRef<LenisController | null>(null);
  const triggerElRef = useRef<HTMLButtonElement | null>(null);
  const [activeHunterId, setActiveHunterId] = useState<string | null>(null);

  useEffect(() => {
    const controller = initLenisSync();
    lenisRef.current = controller;
    return () => {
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

  const handleSelectHunter = useCallback((hunterId: string, triggerEl: HTMLButtonElement) => {
    triggerElRef.current = triggerEl;
    setActiveHunterId(hunterId);
  }, []);

  const handleCloseDrawer = useCallback(() => {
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

  return (
    <div className="min-h-screen bg-[#000000] text-[#E8E4DC]">
      <HeaderHUD />
      <main>
        <HeroSection />
        <LoreIntro />
        <HunterMarquee
          isPaused={activeHunterId !== null}
          onSelectHunter={handleSelectHunter}
        />
        <PullQuote />
        <LoreTimeline />
        <OdometerStats />
        <ArsenalSwitcher />
      </main>
      <Footer />
      <DossierDrawer
        hunters={HUNTERS}
        activeHunterId={activeHunterId}
        onClose={handleCloseDrawer}
        onNavigate={handleNavigateDrawer}
      />
    </div>
  );
}

export default App;
