// Tiny synthesised sound effects: no audio files, everything is a
// WebAudio oscillator started on the player's own action.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}

export const sfx = {
  plant() { tone(520, 0.12, 'triangle', 0.12); tone(780, 0.1, 'triangle', 0.08, 0.06); },
  water() { tone(880, 0.08, 'sine', 0.1); tone(660, 0.08, 'sine', 0.08, 0.07); tone(990, 0.1, 'sine', 0.07, 0.14); },
  harvest() { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.1, 'triangle', 0.12, 0.08); tone(1320, 0.16, 'triangle', 0.1, 0.16); },
  coin() { tone(1320, 0.09, 'sine', 0.1); tone(1760, 0.14, 'sine', 0.09, 0.07); },
  buy() { tone(440, 0.08, 'square', 0.05); tone(587, 0.12, 'square', 0.05, 0.07); },
  error() { tone(180, 0.16, 'sawtooth', 0.06); },
  day() { tone(523, 0.12, 'triangle', 0.09); tone(659, 0.12, 'triangle', 0.09, 0.1); tone(784, 0.2, 'triangle', 0.09, 0.2); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.12)); },
};
