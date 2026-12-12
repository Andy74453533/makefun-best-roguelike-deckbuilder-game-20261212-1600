// Tiny WebAudio synth: bell tolls, card swishes, hits. No audio files, all offline.
import { state } from './config.js';

let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (state.muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (state.muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card: () => noise(0.12, 0.06),
  hit: () => { tone(160, 0.16, 'square', 0.1, 60); noise(0.1, 0.09); },
  block: () => tone(320, 0.14, 'triangle', 0.1, 210),
  burn: () => noise(0.3, 0.07),
  bell: () => { tone(523, 0.9, 'sine', 0.14); tone(784, 0.7, 'sine', 0.06); tone(1046, 0.5, 'sine', 0.04); },
  coin: () => { tone(988, 0.1, 'square', 0.05); tone(1319, 0.18, 'square', 0.05, null, 0.07); },
  heal: () => { tone(392, 0.3, 'sine', 0.09); tone(587, 0.4, 'sine', 0.09, null, 0.12); },
  hurt: () => tone(220, 0.25, 'sawtooth', 0.09, 110),
  power: () => { tone(262, 0.5, 'triangle', 0.1); tone(392, 0.5, 'triangle', 0.1, null, 0.1); tone(523, 0.6, 'triangle', 0.1, null, 0.2); },
  death: () => tone(392, 0.8, 'sawtooth', 0.08, 65),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, null, i * 0.14)),
  click: () => tone(660, 0.06, 'triangle', 0.05),
};
