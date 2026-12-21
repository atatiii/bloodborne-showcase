import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const DURATIONS = {
  instant: 0.01,
  xs: 0.082,
  sm: 0.25,
  md: 0.3,
  slow: 0.45,
} as const;

export const EASES = {
  circInOut: 'circ.inOut',
  quintOut: 'quint.out',
  quintInOut: 'quint.inOut',
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface LenisController {
  lenis: Lenis | null;
  pause: () => void;
  resume: () => void;
  destroy: () => void;
}

export function initLenisSync(): LenisController {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return {
      lenis: null,
      pause: () => {},
      resume: () => {},
      destroy: () => {},
    };
  }

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t: number) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  });

  const onScroll = () => {
    ScrollTrigger.update();
  };

  lenis.on('scroll', onScroll);

  const onTick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    pause: () => lenis.stop(),
    resume: () => lenis.start(),
    destroy: () => {
      lenis.off('scroll', onScroll);
      gsap.ticker.remove(onTick);
      lenis.destroy();
    },
  };
}

export { gsap, ScrollTrigger };
