// Mouse and keyboard: every click and key maps to a state action, and
// every button on screen is hit-tested against the same rects the
// renderer draws, so what you see is what you can click.

import { CROPS, inRect } from './config.js';
import {
  plantSeed, waterPlot, harvestPlot, clearPlot, compostPlot,
  buySeed, buyCompost, endDay, restart, isRipe, plotRectOf,
} from './state.js';
import {
  toolRect, seedRowRect, seedBuyRect, endDayRect, compostBuyRect,
  muteRect, restartRect,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

/**
 * Wire the canvas to `state`. `hooks` carries the frame's ui flags
 * ({ muted }) and `onAction` (a callback fired after a real action, so
 * main.js can save the best score). Returns a detach function.
 */
export function attachInput(canvas, state, ui, onAction) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  function act(fn, sound) {
    const ok = fn();
    if (ok !== false && ok !== 0) {
      if (sound) sound();
      if (onAction) onAction();
    } else if (ok === false) {
      sfx.error();
    }
    return ok;
  }

  function clickPlot(i) {
    const plot = state.plots[i];
    if (state.over) return;
    if (state.tool === 'water') act(() => waterPlot(state, i), sfx.water);
    else if (state.tool === 'harvest') act(() => harvestPlot(state, i), sfx.harvest);
    else if (state.tool === 'shovel') act(() => clearPlot(state, i), null);
    else if (state.tool === 'compost') act(() => compostPlot(state, i), sfx.plant);
    else act(() => plantSeed(state, i), sfx.plant);
    void plot;
  }

  function onClick(event) {
    const { x, y } = toLogical(event);
    // Mute.
    if (inRect(x, y, muteRect())) { setMuted(!isMuted()); ui.muted = isMuted(); return; }
    // Restart after the year ends.
    if (state.over && inRect(x, y, restartRect())) { restart(state); return; }
    // End day.
    if (!state.over && inRect(x, y, endDayRect())) { act(() => endDay(state), sfx.day); return; }
    // Compost shop.
    if (inRect(x, y, compostBuyRect())) {
      if (buyCompost(state)) { sfx.buy(); state.tool = 'compost'; }
      else sfx.error();
      return;
    }
    // Tool buttons.
    const toolIds = ['water', 'plant', 'harvest', 'shovel'];
    for (let i = 0; i < toolIds.length; i += 1) {
      if (inRect(x, y, toolRect(i))) { state.tool = toolIds[i]; return; }
    }
    // Seed rows: buy buttons first, then select-to-plant.
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inRect(x, y, seedBuyRect(i))) {
        if (buySeed(state, CROPS[i].id)) sfx.buy(); else sfx.error();
        return;
      }
      if (inRect(x, y, seedRowRect(i))) {
        state.selectedCrop = CROPS[i].id;
        state.tool = 'plant';
        return;
      }
    }
    // Garden beds.
    for (let i = 0; i < 18; i += 1) {
      if (inRect(x, y, plotRectOf(i))) { clickPlot(i); return; }
    }
  }

  function onMove(event) {
    const { x, y } = toLogical(event);
    state.mouse.x = x;
    state.mouse.y = y;
    state.mouse.inside = true;
  }

  function onKey(event) {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') { event.preventDefault(); if (!state.over) act(() => endDay(state), sfx.day); return; }
    if (key === 'enter' && !state.over) { act(() => endDay(state), sfx.day); return; }
    if (key === 'r' && state.over) { restart(state); return; }
    if (key === 'm') { setMuted(!isMuted()); ui.muted = isMuted(); return; }
    if (key === 'w') { state.tool = 'water'; return; }
    if (key === 'h') { state.tool = 'harvest'; return; }
    if (key === 'x') { state.tool = 'shovel'; return; }
    if (key === 'c' && state.compost > 0) { state.tool = 'compost'; return; }
    const num = Number(key);
    if (num >= 1 && num <= CROPS.length) {
      state.selectedCrop = CROPS[num - 1].id;
      state.tool = 'plant';
    }
  }

  canvas.addEventListener('click', onClick);
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('mousemove', onMove);
    window.removeEventListener('keydown', onKey);
  };
}

/** Exposed for the play-test: the same click a real player makes. */
export function plotAtPoint(x, y) {
  for (let i = 0; i < 18; i += 1) {
    if (inRect(x, y, plotRectOf(i))) return i;
  }
  return -1;
}

export { isRipe };
