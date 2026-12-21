import type { InsightLevel } from './insight';

const STORAGE_KEY = 'yharnam_sfx_enabled';

let audioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let cachedWindBuffer: AudioBuffer | null = null;

interface AmbientBedNodes {
  masterGain: GainNode;
  windSource: AudioBufferSourceNode;
  lfo: OscillatorNode;
  droneA: OscillatorNode;
  droneB: OscillatorNode;
  windFilter: BiquadFilterNode;
}

let ambientBed: AmbientBedNodes | null = null;
let ambientStopTimer: number | null = null;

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

function getWindBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedWindBuffer && cachedWindBuffer.sampleRate === ctx.sampleRate) {
    return cachedWindBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 3.0);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Soft brown/pink-tinted noise for distant stone cathedral wind
    last = (last + 0.03 * white) / 1.03;
    data[i] = last * 3.2;
  }
  cachedWindBuffer = buffer;
  return buffer;
}

function getDronePitches(level: InsightLevel): { a: number; b: number; filterHz: number } {
  if (level === 99) {
    return { a: 65.4, b: 92.5, filterHz: 195 }; // Deep C2 + eerie tritone F#2
  }
  if (level === 40) {
    return { a: 69.3, b: 103.8, filterHz: 230 }; // C#2 + G#2
  }
  return { a: 73.4, b: 110.0, filterHz: 265 }; // D2 + A2
}

/**
 * Starts the ultra-subtle opt-in ambient cathedral wind & dark drone bed.
 * Strictly triggered by explicit user action (SFX // ON); never auto-plays.
 */
export function startAmbientBed(level: InsightLevel): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ambientStopTimer !== null) {
    window.clearTimeout(ambientStopTimer);
    ambientStopTimer = null;
  }

  if (ambientBed) {
    updateAmbientBed(level);
    const now = ctx.currentTime;
    ambientBed.masterGain.gain.cancelScheduledValues(now);
    ambientBed.masterGain.gain.setValueAtTime(
      Math.max(0.0001, ambientBed.masterGain.gain.value),
      now
    );
    ambientBed.masterGain.gain.linearRampToValueAtTime(0.032, now + 1.2);
    return;
  }

  const now = ctx.currentTime;
  const pitches = getDronePitches(level);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(0.032, now + 1.4);
  masterGain.connect(ctx.destination);

  // Layer 1: Looping filtered cathedral wind
  const windSource = ctx.createBufferSource();
  windSource.buffer = getWindBuffer(ctx);
  windSource.loop = true;

  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.setValueAtTime(pitches.filterHz, now);
  windFilter.Q.setValueAtTime(1.4, now);

  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.55, now);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.09, now);
  lfoGain.gain.setValueAtTime(60, now);
  lfo.connect(lfoGain);
  lfoGain.connect(windFilter.frequency);

  windSource.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(masterGain);

  // Layer 2: Twin low detuned drone oscillators
  const droneA = ctx.createOscillator();
  const droneB = ctx.createOscillator();
  const droneFilter = ctx.createBiquadFilter();
  const droneGain = ctx.createGain();

  droneA.type = 'sine';
  droneB.type = 'triangle';
  droneA.frequency.setValueAtTime(pitches.a, now);
  droneB.frequency.setValueAtTime(pitches.b, now);

  droneFilter.type = 'lowpass';
  droneFilter.frequency.setValueAtTime(220, now);

  droneGain.gain.setValueAtTime(0.45, now);

  droneA.connect(droneFilter);
  droneB.connect(droneFilter);
  droneFilter.connect(droneGain);
  droneGain.connect(masterGain);

  windSource.start(now);
  lfo.start(now);
  droneA.start(now);
  droneB.start(now);

  ambientBed = {
    masterGain,
    windSource,
    lfo,
    droneA,
    droneB,
    windFilter,
  };
}

/**
 * Smoothly shifts the active ambient drone darker/deeper as Insight rises.
 */
export function updateAmbientBed(level: InsightLevel): void {
  if (!audioCtx || !ambientBed) return;
  const now = audioCtx.currentTime;
  const pitches = getDronePitches(level);

  ambientBed.droneA.frequency.cancelScheduledValues(now);
  ambientBed.droneB.frequency.cancelScheduledValues(now);
  ambientBed.windFilter.frequency.cancelScheduledValues(now);

  ambientBed.droneA.frequency.setValueAtTime(
    Math.max(20, ambientBed.droneA.frequency.value),
    now
  );
  ambientBed.droneB.frequency.setValueAtTime(
    Math.max(20, ambientBed.droneB.frequency.value),
    now
  );
  ambientBed.windFilter.frequency.setValueAtTime(
    Math.max(40, ambientBed.windFilter.frequency.value),
    now
  );

  ambientBed.droneA.frequency.exponentialRampToValueAtTime(pitches.a, now + 0.9);
  ambientBed.droneB.frequency.exponentialRampToValueAtTime(pitches.b, now + 0.9);
  ambientBed.windFilter.frequency.exponentialRampToValueAtTime(pitches.filterHz, now + 0.9);
}

/**
 * Smoothly fades out and tears down the ambient cathedral bed.
 */
export function stopAmbientBed(): void {
  if (!audioCtx || !ambientBed) return;
  const nodes = ambientBed;
  const ctx = audioCtx;
  const now = ctx.currentTime;

  nodes.masterGain.gain.cancelScheduledValues(now);
  nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
  nodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

  if (ambientStopTimer !== null) {
    window.clearTimeout(ambientStopTimer);
  }
  ambientStopTimer = window.setTimeout(() => {
    try {
      nodes.windSource.stop();
      nodes.lfo.stop();
      nodes.droneA.stop();
      nodes.droneB.stop();
      nodes.masterGain.disconnect();
    } catch {
      // already stopped
    }
    if (ambientBed === nodes) {
      ambientBed = null;
    }
    ambientStopTimer = null;
  }, 620);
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
