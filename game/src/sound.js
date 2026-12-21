// sound.js — every sound in the game is a WebAudio tone made in code.
// No audio files, no network: a tiny oscillator, an envelope, done.

let context = null;
let muted = false;

function audio() {
  if (!context) {
    const Ctor =
      window.AudioContext ||
      window.webkitAudioContext ||
      null;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

// One short note: a sine or triangle wave that fades out.
export function tone(freq, ms = 120, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + ms / 1000);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + ms / 1000 + 0.02);
}

export function clickSound() {
  tone(620, 60, 'triangle', 0.06);
}

export function turnSound() {
  tone(440, 45, 'square', 0.035);
}

export function chimeSound() {
  // A lock opening: three rising notes.
  tone(523, 140, 'sine', 0.09, 0);
  tone(659, 140, 'sine', 0.09, 0.09);
  tone(784, 220, 'sine', 0.09, 0.18);
}

export function buzzSound() {
  // A wrong code: a low sawtooth grumble.
  tone(110, 260, 'sawtooth', 0.07);
  tone(98, 260, 'sawtooth', 0.05, 0.05);
}

export function clunkSound() {
  // The door: a deep thud, then a higher click.
  tone(90, 180, 'triangle', 0.12);
  tone(320, 90, 'triangle', 0.07, 0.16);
}

export function pickupSound() {
  tone(880, 90, 'sine', 0.07);
  tone(1174, 130, 'sine', 0.06, 0.07);
}

export function winSound() {
  // Escaped: a short rising arpeggio.
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 200, 'sine', 0.09, i * 0.12));
}

export function setMuted(value) {
  muted = Boolean(value);
}

export function isMuted() {
  return muted;
}
