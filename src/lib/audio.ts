import type { InsightLevel } from './insight';

const STORAGE_KEY = 'yharnam_sfx_enabled';
const VOLUME_STORAGE_KEY = 'yharnam_master_volume';
const DEFAULT_MASTER_VOLUME = 0.75;
const TRACK_URL = '/audio/theme.mp3';
const TARGET_TRACK_GAIN = 0.28;

let audioCtx: AudioContext | null = null;
let masterBusGain: GainNode | null = null;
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

interface SoundtrackNodes {
  el: HTMLAudioElement;
  source: MediaElementAudioSourceNode;
  lowpass: BiquadFilterNode;
  lowshelf: BiquadFilterNode;
  gain: GainNode;
}

let ambientBed: AmbientBedNodes | null = null;
let ambientStopTimer: number | null = null;

let soundtrack: SoundtrackNodes | null = null;
let soundtrackFailed = false;
let soundtrackPauseTimer: number | null = null;
let sessionActive = false;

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

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_MASTER_VOLUME;
  return Math.min(1, Math.max(0, value));
}

export function readStoredVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_MASTER_VOLUME;
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return DEFAULT_MASTER_VOLUME;
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? clampVolume(parsed) : DEFAULT_MASTER_VOLUME;
  } catch {
    return DEFAULT_MASTER_VOLUME;
  }
}

export function writeStoredVolume(value: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOLUME_STORAGE_KEY, String(clampVolume(value)));
  } catch {
    // ignore private browsing / storage quota errors
  }
}

let masterVolume = readStoredVolume();

export function getVolume(): number {
  return masterVolume;
}

export function setVolume(value: number): void {
  const clamped = clampVolume(value);
  masterVolume = clamped;
  writeStoredVolume(clamped);

  if (audioCtx && masterBusGain) {
    try {
      const now = audioCtx.currentTime;
      masterBusGain.gain.cancelScheduledValues(now);
      masterBusGain.gain.setTargetAtTime(clamped, now, 0.03);
    } catch {
      // safe no-op if context closed
    }
  }
}

function getMasterBus(ctx: AudioContext): GainNode {
  if (!masterBusGain) {
    masterBusGain = ctx.createGain();
    masterBusGain.gain.setValueAtTime(masterVolume, ctx.currentTime);
    masterBusGain.connect(ctx.destination);
  }
  return masterBusGain;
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

function getTrackFilterParams(level: InsightLevel): {
  lowpassHz: number;
  lowshelfFreq: number;
  lowshelfGainDb: number;
  ambientGain: number;
} {
  if (level === 99) {
    return {
      lowpassHz: 3600,
      lowshelfFreq: 135,
      lowshelfGainDb: 5.5,
      ambientGain: soundtrackFailed ? 0.036 : 0.028,
    };
  }
  if (level === 40) {
    return {
      lowpassHz: 9500,
      lowshelfFreq: 150,
      lowshelfGainDb: 2.5,
      ambientGain: soundtrackFailed ? 0.032 : 0.02,
    };
  }
  return {
    lowpassHz: 18000,
    lowshelfFreq: 160,
    lowshelfGainDb: 0,
    ambientGain: soundtrackFailed ? 0.032 : 0.014,
  };
}

function ensureSoundtrack(ctx: AudioContext, level: InsightLevel): SoundtrackNodes | null {
  if (soundtrackFailed) return null;
  if (soundtrack) return soundtrack;

  try {
    const el = new Audio(TRACK_URL);
    el.loop = true;
    el.preload = 'none';
    el.crossOrigin = 'anonymous';

    el.addEventListener('error', () => {
      soundtrackFailed = true;
      if (sessionActive && ambientBed && audioCtx) {
        const now = audioCtx.currentTime;
        ambientBed.masterGain.gain.cancelScheduledValues(now);
        ambientBed.masterGain.gain.setValueAtTime(
          Math.max(0.0001, ambientBed.masterGain.gain.value),
          now
        );
        ambientBed.masterGain.gain.linearRampToValueAtTime(0.032, now + 0.8);
      }
    });

    const params = getTrackFilterParams(level);
    const source = ctx.createMediaElementSource(el);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(params.lowpassHz, ctx.currentTime);
    lowpass.Q.setValueAtTime(0.7, ctx.currentTime);

    const lowshelf = ctx.createBiquadFilter();
    lowshelf.type = 'lowshelf';
    lowshelf.frequency.setValueAtTime(params.lowshelfFreq, ctx.currentTime);
    lowshelf.gain.setValueAtTime(params.lowshelfGainDb, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);

    source.connect(lowpass);
    lowpass.connect(lowshelf);
    lowshelf.connect(gain);
    gain.connect(getMasterBus(ctx));

    soundtrack = { el, source, lowpass, lowshelf, gain };
    return soundtrack;
  } catch {
    soundtrackFailed = true;
    return null;
  }
}

/**
 * Starts the ultra-subtle opt-in ambient cathedral wind & dark drone bed.
 * Strictly triggered by explicit user action; never auto-plays.
 */
export function startAmbientBed(level: InsightLevel): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ambientStopTimer !== null) {
    window.clearTimeout(ambientStopTimer);
    ambientStopTimer = null;
  }

  const targetGain = getTrackFilterParams(level).ambientGain;

  if (ambientBed) {
    updateAmbientBed(level);
    const now = ctx.currentTime;
    ambientBed.masterGain.gain.cancelScheduledValues(now);
    ambientBed.masterGain.gain.setValueAtTime(
      Math.max(0.0001, ambientBed.masterGain.gain.value),
      now
    );
    ambientBed.masterGain.gain.linearRampToValueAtTime(targetGain, now + 1.2);
    return;
  }

  const now = ctx.currentTime;
  const pitches = getDronePitches(level);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(targetGain, now + 1.4);
  masterGain.connect(getMasterBus(ctx));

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
  const targetGain = getTrackFilterParams(level).ambientGain;

  ambientBed.droneA.frequency.cancelScheduledValues(now);
  ambientBed.droneB.frequency.cancelScheduledValues(now);
  ambientBed.windFilter.frequency.cancelScheduledValues(now);
  ambientBed.masterGain.gain.cancelScheduledValues(now);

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
  ambientBed.masterGain.gain.setValueAtTime(
    Math.max(0.0001, ambientBed.masterGain.gain.value),
    now
  );

  ambientBed.droneA.frequency.exponentialRampToValueAtTime(pitches.a, now + 0.9);
  ambientBed.droneB.frequency.exponentialRampToValueAtTime(pitches.b, now + 0.9);
  ambientBed.windFilter.frequency.exponentialRampToValueAtTime(pitches.filterHz, now + 0.9);
  ambientBed.masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.9);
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
  nodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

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
  }, 660);
}

/**
 * Starts the opt-in archival soundtrack + subtle cathedral wind bed.
 * Never auto-plays on load; falls back silently to procedural drone if theme.mp3 fails.
 */
export function startAudioSession(level: InsightLevel): void {
  sessionActive = true;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (soundtrackPauseTimer !== null) {
    window.clearTimeout(soundtrackPauseTimer);
    soundtrackPauseTimer = null;
  }

  startAmbientBed(level);

  const track = ensureSoundtrack(ctx, level);
  if (!track) return;

  const now = ctx.currentTime;
  const params = getTrackFilterParams(level);

  track.lowpass.frequency.cancelScheduledValues(now);
  track.lowshelf.frequency.cancelScheduledValues(now);
  track.lowshelf.gain.cancelScheduledValues(now);
  track.lowpass.frequency.setValueAtTime(params.lowpassHz, now);
  track.lowshelf.frequency.setValueAtTime(params.lowshelfFreq, now);
  track.lowshelf.gain.setValueAtTime(params.lowshelfGainDb, now);

  track.gain.gain.cancelScheduledValues(now);
  track.gain.gain.setValueAtTime(Math.max(0.0001, track.gain.gain.value), now);
  track.gain.gain.linearRampToValueAtTime(TARGET_TRACK_GAIN, now + 1.2);

  const playPromise = track.el.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    void playPromise.catch(() => {
      // Silently fall back to procedural cathedral drone with zero console errors
      soundtrackFailed = true;
      if (sessionActive && ambientBed && audioCtx) {
        const t = audioCtx.currentTime;
        ambientBed.masterGain.gain.cancelScheduledValues(t);
        ambientBed.masterGain.gain.setValueAtTime(
          Math.max(0.0001, ambientBed.masterGain.gain.value),
          t
        );
        ambientBed.masterGain.gain.linearRampToValueAtTime(0.032, t + 0.8);
      }
    });
  }
}

/**
 * Smoothly shifts soundtrack filter resonance and drone pitch on Insight changes.
 */
export function updateAudioInsight(level: InsightLevel): void {
  updateAmbientBed(level);
  if (!audioCtx || !soundtrack) return;

  const now = audioCtx.currentTime;
  const params = getTrackFilterParams(level);

  soundtrack.lowpass.frequency.cancelScheduledValues(now);
  soundtrack.lowshelf.frequency.cancelScheduledValues(now);
  soundtrack.lowshelf.gain.cancelScheduledValues(now);

  soundtrack.lowpass.frequency.setValueAtTime(
    Math.max(120, soundtrack.lowpass.frequency.value),
    now
  );
  soundtrack.lowshelf.frequency.setValueAtTime(
    Math.max(40, soundtrack.lowshelf.frequency.value),
    now
  );
  soundtrack.lowshelf.gain.setValueAtTime(soundtrack.lowshelf.gain.value, now);

  soundtrack.lowpass.frequency.exponentialRampToValueAtTime(params.lowpassHz, now + 0.9);
  soundtrack.lowshelf.frequency.exponentialRampToValueAtTime(params.lowshelfFreq, now + 0.9);
  soundtrack.lowshelf.gain.linearRampToValueAtTime(params.lowshelfGainDb, now + 0.9);
}

/**
 * Smoothly fades out soundtrack (0.6s) and cathedral bed, then pauses.
 */
export function stopAudioSession(): void {
  sessionActive = false;
  stopAmbientBed();

  if (!audioCtx || !soundtrack) return;
  const track = soundtrack;
  const now = audioCtx.currentTime;

  track.gain.gain.cancelScheduledValues(now);
  track.gain.gain.setValueAtTime(Math.max(0.0001, track.gain.gain.value), now);
  track.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

  if (soundtrackPauseTimer !== null) {
    window.clearTimeout(soundtrackPauseTimer);
  }
  soundtrackPauseTimer = window.setTimeout(() => {
    try {
      track.el.pause();
    } catch {
      // ignore pause errors
    }
    soundtrackPauseTimer = null;
  }, 640);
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
  noiseGain.connect(getMasterBus(ctx));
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
  pingGain.connect(getMasterBus(ctx));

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
    gain.connect(getMasterBus(ctx));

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
  gain.connect(getMasterBus(ctx));
  osc.start(now);
  osc.stop(now + 0.07);
}

/**
 * Subtle crystalline ink-etch chime for Caryll Rune selection and memory-altar etching.
 */
export function playRuneSfx(equipping: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (!equipping) {
    // Brief resonant glass/ink ping on selection (~220ms)
    const freqs = [660, 1320];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + 0.22);

      const peak = idx === 0 ? 0.042 : 0.015;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(getMasterBus(ctx));
      osc.start(now);
      osc.stop(now + 0.24);
    });
    return;
  }

  // Deeper twin-partial etch chime on equip / unequip (~480ms)
  const partials: Array<{ freq: number; type: OscillatorType; peak: number; end: number }> = [
    { freq: 396, type: 'sine', peak: 0.045, end: 0.48 },
    { freq: 594, type: 'triangle', peak: 0.024, end: 0.42 },
    { freq: 198, type: 'sine', peak: 0.032, end: 0.48 },
  ];

  partials.forEach((p) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = p.type;
    osc.frequency.setValueAtTime(p.freq, now);
    osc.frequency.exponentialRampToValueAtTime(p.freq * 0.992, now + p.end);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(p.peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.end);

    osc.connect(gain);
    gain.connect(getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + p.end + 0.02);
  });
}

/**
 * Quiet, resonant harmonic bell/glass swell played when recovering a hidden Third Cord seal.
 */
export function playCordSfx(collectedCount: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const spec =
    collectedCount >= 3
      ? { freqs: [146.8, 220, 329.6, 440], duration: 1.1, peak: 0.04 }
      : collectedCount === 2
        ? { freqs: [277.2, 415.3, 185], duration: 0.7, peak: 0.038 }
        : { freqs: [330, 495], duration: 0.55, peak: 0.036 };

  spec.freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(
      freq * (collectedCount >= 3 ? 0.99 : 0.995),
      now + spec.duration
    );

    const layerPeak = idx === 0 ? spec.peak : Math.max(0.016, spec.peak * (0.68 - idx * 0.1));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(layerPeak, now + 0.045 + idx * 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + spec.duration);

    osc.connect(gain);
    gain.connect(getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + spec.duration + 0.03);
  });
}

/**
 * Subtle low stone/caliper detent tick when switching Yharnam elevation tiers.
 */
export function playElevationSfx(tierIndex: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const clampedIdx = Math.max(0, Math.min(5, tierIndex));
  const baseFreq = 240 - clampedIdx * 25; // descends from 240Hz (high spire) to 115Hz (deep strata)

  // Low stone resonance detent
  const stone = ctx.createOscillator();
  const stoneGain = ctx.createGain();
  stone.type = 'triangle';
  stone.frequency.setValueAtTime(baseFreq, now);
  stone.frequency.exponentialRampToValueAtTime(Math.max(60, baseFreq * 0.72), now + 0.09);

  stoneGain.gain.setValueAtTime(0.0001, now);
  stoneGain.gain.linearRampToValueAtTime(0.044, now + 0.008);
  stoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

  stone.connect(stoneGain);
  stoneGain.connect(getMasterBus(ctx));
  stone.start(now);
  stone.stop(now + 0.11);

  // Fine brass caliper tick
  const tick = ctx.createOscillator();
  const tickGain = ctx.createGain();
  tick.type = 'sine';
  tick.frequency.setValueAtTime(1600 - clampedIdx * 80, now);
  tickGain.gain.setValueAtTime(0.0001, now);
  tickGain.gain.linearRampToValueAtTime(0.018, now + 0.003);
  tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

  tick.connect(tickGain);
  tickGain.connect(getMasterBus(ctx));
  tick.start(now);
  tick.stop(now + 0.035);
}
