// Twin Reef sound: tiny WebAudio chimes, created on first user gesture.
// No audio files; every note is an oscillator with a soft envelope.

let ctx = null;
let muted = false;

export function toggleMuted() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo) {
  const base = 660 + Math.min(combo, 6) * 70;
  tone(base, 0, 0.18, 'sine', 0.2);
  tone(base * 1.5, 0.09, 0.24, 'sine', 0.18);
}

export function playWrong() {
  tone(180, 0, 0.22, 'triangle', 0.2);
  tone(140, 0.1, 0.28, 'triangle', 0.18);
}

export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.12);
  tone(1174, 0.12, 0.2, 'sine', 0.12);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.34, 'sine', 0.2));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.18));
}

export function playClick() {
  tone(520, 0, 0.08, 'sine', 0.08);
}
