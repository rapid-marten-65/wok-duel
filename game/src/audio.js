// Synthesised market sounds: wok sizzle, tip chime, win flourish. No files.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (muted) return;
  const ac = audio();
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(gain, ac.currentTime + at);
  env.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur);
}

export function sizzle() {
  if (muted) return;
  const ac = audio();
  const buffer = ac.createBuffer(1, ac.sampleRate * 0.35, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 3800;
  const env = ac.createGain();
  env.gain.value = 0.16;
  src.connect(filter).connect(env).connect(ac.destination);
  src.start();
}

export const pickSound = () => tone(660, 0, 0.09, 'triangle', 0.07);
export const tipSound = () => { tone(1318, 0, 0.16, 'sine', 0.1); tone(1760, 0.09, 0.22, 'sine', 0.1); };
export const hurtSound = () => tone(196, 0, 0.3, 'sawtooth', 0.06);
export const winSound = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.12));
export const loseSound = () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.36, 'triangle', 0.1));
