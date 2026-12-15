/** SND01 sine taps — Yasuhiro Tsuchiya / https://snd.dev/ */

import { getPrefs } from "@/lib/prefs";

const TAP_SRC = [
  "/audio/snd01/tap_01.wav",
  "/audio/snd01/tap_02.wav",
  "/audio/snd01/tap_03.wav",
  "/audio/snd01/tap_04.wav",
  "/audio/snd01/tap_05.wav",
] as const;

const VOLUME = 0.2;
const cache = new Map<string, HTMLAudioElement>();

function ensure(src: string) {
  let el = cache.get(src);
  if (!el) {
    el = new Audio(src);
    el.preload = "auto";
    cache.set(src, el);
  }
  return el;
}

export function preloadTaps() {
  if (typeof window === "undefined" || !getPrefs().sound) return;
  for (const src of TAP_SRC) ensure(src);
}

export function playTap() {
  if (typeof window === "undefined" || !getPrefs().sound) return;
  const src = TAP_SRC[Math.floor(Math.random() * TAP_SRC.length)]!;
  const node = ensure(src).cloneNode(true) as HTMLAudioElement;
  node.volume = VOLUME;
  void node.play().catch(() => undefined);
}

/* Clique mecânico de keycap, sintetizado com Web Audio (sem arquivos). */

let audioContext: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudio() {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
    const length = Math.floor(audioContext.sampleRate * 0.05);
    noiseBuffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function jitter(amount: number) {
  return 1 + (Math.random() * 2 - 1) * amount;
}

function click(ctx: AudioContext, opts: { freq: number; q: number; gain: number; decay: number }) {
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = opts.freq * jitter(0.08);
  filter.Q.value = opts.q;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(opts.gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + opts.decay);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
  src.stop(t + opts.decay + 0.01);
}

function thock(ctx: AudioContext, opts: { from: number; to: number; gain: number; decay: number }) {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(opts.from * jitter(0.05), t);
  osc.frequency.exponentialRampToValueAtTime(opts.to, t + opts.decay);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(opts.gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + opts.decay);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + opts.decay + 0.01);
}

/** Batida da tecla chegando ao fundo: estalo + corpo grave. */
export function playKeyDown() {
  if (!getPrefs().sound) return;
  const ctx = getAudio();
  if (!ctx) return;
  click(ctx, { freq: 3200, q: 1.4, gain: 0.32, decay: 0.028 });
  thock(ctx, { from: 210, to: 95, gain: 0.38, decay: 0.06 });
}

/** Retorno da mola: estalo curto e agudo, mais baixo. */
export function playKeyUp() {
  if (!getPrefs().sound) return;
  const ctx = getAudio();
  if (!ctx) return;
  click(ctx, { freq: 4800, q: 2.2, gain: 0.14, decay: 0.018 });
}

/** Confirmação ao ligar o som: descida e retorno em sequência. */
export function playKeyConfirm() {
  playKeyDown();
  window.setTimeout(playKeyUp, 70);
}
