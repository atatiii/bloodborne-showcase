import { useEffect } from 'react';
import { initLenisSync } from './lib/motion';
import { HeaderHUD } from './components/HeaderHUD';
import { HeroSection } from './components/HeroSection';
import { LoreIntro } from './components/LoreIntro';
import { HunterMarquee } from './components/HunterMarquee';
import { PullQuote } from './components/PullQuote';
import { LoreTimeline } from './components/LoreTimeline';
import { OdometerStats } from './components/OdometerStats';
import { ArsenalSwitcher } from './components/ArsenalSwitcher';
import { Footer } from './components/Footer';

export function App() {
  useEffect(() => {
    const controller = initLenisSync();
    return () => {
      controller.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#000000] text-[#E8E4DC]">
      <HeaderHUD />
      <main>
        <HeroSection />
        <LoreIntro />
        <HunterMarquee />
        <PullQuote />
        <LoreTimeline />
        <OdometerStats />
        <ArsenalSwitcher />
      </main>
      <Footer />
    </div>
  );
}

export default App;
