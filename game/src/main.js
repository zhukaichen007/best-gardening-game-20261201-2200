// Sunny Hollow — bootstrap: size the canvas, run the frame loop, wire
// input, and expose the live game for play-tests (window.__game).

import { VIEW, BEST_KEY } from './config.js';
import { createGame, endDay } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 20261202);
const shot = params.get('shot');

let state = createGame(seed);
const ui = { muted: false };

if (shot) {
  // A staged scene for screenshots: the same state, the same rules.
  stageShot(state, shot);
}

attachInput(canvas, state, ui, () => {
  if (state.over) {
    try {
      const best = Number(localStorage.getItem(BEST_KEY) || 0);
      if (state.earned > best) localStorage.setItem(BEST_KEY, String(state.earned));
    } catch {
      // Best score is a nicety; the game plays on without it.
    }
  }
});

let last = performance.now();
let announced = '';

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  // Droplet and sparkle particles.
  for (const d of state.droplets) {
    d.y += d.vy * dt;
    d.life -= dt;
  }
  state.droplets = state.droplets.filter((d) => d.life > 0);
  for (const s of state.sparkles) {
    s.y -= 20 * dt;
    s.life -= dt;
  }
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
  // Fit the 1280x800 logical canvas to the window, keeping its shape.
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  // The watering can replaces the cursor while it is the active tool.
  canvas.style.cursor = state.tool === 'water' && state.mouse.inside ? 'none' : 'pointer';
  drawGame(ctx, state, ui);
  // Screen-reader status, only when it changes.
  const line = state.over
    ? `Year over. Earned ${state.earned} coins.`
    : `Day ${state.day}. ${state.coins} coins. ${state.message}`;
  if (line !== announced) {
    announced = line;
    statusEl.textContent = line;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Play-test hook: the live state and the real actions, nothing mocked.
window.__game = {
  state,
  ui,
  actions: {
    endDay: () => endDay(state),
    plant: (i, crop) => state && import('./state.js').then((m) => m.plantSeed(state, i, crop)),
  },
  version: 'sunny-hollow-1.0.0',
};

void sfx;
