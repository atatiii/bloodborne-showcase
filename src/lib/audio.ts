import type { InsightLevel } from './insight';

const STORAGE_KEY = 'yharnam_sfx_enabled';

let audioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

export function readStoredSfx(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeStoredSfx(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore private browsing / storage quota errors
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

/**
 * Crisp metallic latch/clack for L1 trick-weapon transform.
 */
export function playTransformSfx(form: 'folded' | 'transformed'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Short filtered noise burst (mechanical iron slide / latch)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(form === 'transformed' ? 1850 : 2350, now);
  filter.Q.setValueAtTime(4.2, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.linearRampToValueAtTime(0.085, now + 0.006);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.065);

  // 2. Metallic FM steel ping
  const carrier = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const modGain = ctx.createGain();
  const pingGain = ctx.createGain();

  const baseFreq = form === 'transformed' ? 880 : 720;
  const endFreq = form === 'transformed' ? 620 : 940;

  carrier.type = 'triangle';
  carrier.frequency.setValueAtTime(baseFreq, now);
  carrier.frequency.exponentialRampToValueAtTime(endFreq, now + 0.12);

  mod.type = 'sine';
  mod.frequency.setValueAtTime(baseFreq * 2.73, now);
  modGain.gain.setValueAtTime(240, now);
  modGain.gain.exponentialRampToValueAtTime(12, now + 0.11);

  pingGain.gain.setValueAtTime(0.0001, now);
  pingGain.gain.linearRampToValueAtTime(0.055, now + 0.005);
  pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

  mod.connect(modGain);
  modGain.connect(carrier.frequency);
  carrier.connect(pingGain);
  pingGain.connect(ctx.destination);

  mod.start(now);
  carrier.start(now);
  mod.stop(now + 0.16);
  carrier.stop(now + 0.16);
}

/**
 * Deep, subtle resonant glass/bell swell when cycling Insight (00 -> 40 -> 99).
 */
export function playInsightSfx(level: InsightLevel): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs =
    level === 99
      ? [216, 323, 108]
      : level === 40
        ? [340, 512]
        : [520, 780];

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = idx === 2 ? 'sine' : idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * (level === 99 ? 0.985 : 0.996), now + 0.65);

    const peak = idx === 0 ? 0.055 : idx === 2 ? 0.04 : 0.028;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.055);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.72);
  });
}

/**
 * Soft archival detent tick for DossierDrawer open/close/step.
 */
export function playDrawerSfx(opening: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(opening ? 210 : 150, now);
  osc.frequency.exponentialRampToValueAtTime(opening ? 125 : 220, now + 0.05);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.05, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}
