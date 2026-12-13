// Procedural WebAudio: plucks, splashes, reel clicks and a soft lantern
// arpeggio for a landed fish. No audio files, started on first input.

let ctx = null;
let master = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  } catch (e) { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.16, freq = 900, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 0.10, 1600); tone(520, 0.22, 'sine', 0.05, 880); },
  plop() { tone(300, 0.16, 'sine', 0.16, 90); noise(0.14, 0.10, 700); },
  nibble() { tone(740, 0.07, 'triangle', 0.06); },
  bite() { tone(980, 0.12, 'square', 0.08); tone(1320, 0.16, 'square', 0.08, null, 0.1); noise(0.2, 0.12, 800); },
  hook() { tone(440, 0.2, 'triangle', 0.16, 880); noise(0.3, 0.14, 600); },
  miss() { tone(300, 0.18, 'triangle', 0.10, 180); },
  reel() { tone(1500 + Math.random() * 500, 0.03, 'square', 0.025); },
  surge() { noise(0.5, 0.14, 500); tone(160, 0.4, 'sawtooth', 0.05, 110); },
  leap() { noise(0.4, 0.12, 1100); tone(660, 0.3, 'sine', 0.07, 990); },
  snap() { tone(1800, 0.08, 'square', 0.12, 300); noise(0.25, 0.12, 900); },
  coin() { tone(1320, 0.1, 'triangle', 0.12); tone(1760, 0.16, 'triangle', 0.12, null, 0.07); },
  catchFish(rarity) {
    const notes = [523, 659, 784, 1046, 1318];
    const count = 3 + Math.min(2, rarity);
    for (let i = 0; i < count; i++) tone(notes[i], 0.34, 'triangle', 0.16, null, i * 0.11);
    noise(0.4, 0.10, 800);
  },
  unlock() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, null, i * 0.13)); },
};
