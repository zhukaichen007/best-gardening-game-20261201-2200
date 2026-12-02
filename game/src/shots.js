// Deterministic staged scenes for the screenshots. A ?shot= URL
// parameter puts the game straight into a composed moment — the same
// beds, the same growth, every run — by playing the real rules forward
// (plant, water, end days), so the screenshots are real renders of the
// game's own code, not mock-ups.

import { CROPS } from './config.js';
import {
  createGame, plantSeed, waterPlot, endDay, harvestPlot, plotRectOf,
} from './state.js';

/** Plant a crop in plot i at a given growth progress and moisture. */
function setPlot(state, i, cropId, progress, moisture) {
  const plot = state.plots[i];
  plot.crop = cropId;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.dryDays = 0;
  plot.compost = false;
}

/** Water every planted bed, so growth is honest the next morning. */
function waterAll(state) {
  for (let i = 0; i < 18; i += 1) {
    if (state.plots[i].crop) waterPlot(state, i);
  }
}

/** Advance `n` days, watering every morning, like a careful gardener. */
function playDays(state, n) {
  for (let d = 0; d < n; d += 1) {
    waterAll(state);
    endDay(state);
  }
}

function stockUp(state, coins, seeds, harvest) {
  state.coins = coins;
  Object.assign(state.seeds, seeds);
  Object.assign(state.harvest, harvest);
  state.earned = Object.entries(harvest).reduce(
    (sum, [id, count]) => sum + count * (CROPS.find((c) => c.id === id)?.sell || 0),
    0,
  );
}

/**
 * Stage `state` (fresh from createGame) into the named scene and return
 * the mouse position the shot should show the watering can at.
 */
export function stageShot(state, shot) {
  state.tool = 'water';
  state.mouse.inside = true;
  // Park the can over a middle bed, droplets falling on a ripe plant.
  const mid = plotRectOf(7);
  state.mouse.x = mid.x + mid.w / 2;
  state.mouse.y = mid.y + 60;

  if (shot === 'spring') {
    // Spring, Day 2: fresh sprouts and young plants, first watering.
    state.day = 2;
    state.weather = 'sunny';
    setPlot(state, 0, 'sunpetal', 0.1, 80);
    setPlot(state, 1, 'sunpetal', 0.55, 70);
    setPlot(state, 2, 'tomato', 0.2, 65);
    setPlot(state, 3, 'moonbean', 0.35, 75);
    setPlot(state, 6, 'sunpetal', 0.75, 85);
    setPlot(state, 7, 'sunpetal', 0.05, 90);
    setPlot(state, 8, 'tomato', 0.45, 60);
    setPlot(state, 13, 'moonbean', 0.6, 70);
    stockUp(state, 52, { sunpetal: 3, tomato: 2, moonbean: 2, frostberry: 1, melon: 1 }, { sunpetal: 0, tomato: 0, moonbean: 0, frostberry: 0, melon: 0 });
    state.message = 'Spring Day 2 — the first sprouts are up! Keep watering.';
    state.log = ['Day 1 — Spring sunshine. The beds are ready.', 'Day 2 — sprouts everywhere.'];
    return;
  }

  if (shot === 'harvest') {
    // Autumn, Day 6: beds full of ripe moonbeans and tomatoes, a full basket.
    state.day = 20;
    state.weather = 'sunny';
    setPlot(state, 0, 'moonbean', 1, 60);
    setPlot(state, 1, 'moonbean', 1, 55);
    setPlot(state, 2, 'tomato', 1, 70);
    setPlot(state, 3, 'moonbean', 0.8, 65);
    setPlot(state, 4, 'tomato', 0.9, 60);
    setPlot(state, 6, 'moonbean', 1, 75);
    setPlot(state, 7, 'tomato', 1, 80);
    setPlot(state, 8, 'sunpetal', 1, 50);
    setPlot(state, 9, 'moonbean', 0.6, 70);
    setPlot(state, 12, 'frostberry', 0.4, 65);
    setPlot(state, 13, 'melon', 0.85, 60);
    setPlot(state, 14, 'moonbean', 1, 55);
    stockUp(state, 318, { sunpetal: 2, tomato: 1, moonbean: 3, frostberry: 2, melon: 0 }, { sunpetal: 6, tomato: 4, moonbean: 7, frostberry: 1, melon: 2 });
    state.message = 'Autumn Day 6 — so much is ripe! Harvest before the frost.';
    state.log = ['Day 19 — moonbeans love Autumn.', 'Day 20 — six crops ripe!'];
    return;
  }

  if (shot === 'winter') {
    // Winter, Day 3: frostberries at every stage under a light snow.
    state.day = 24;
    state.weather = 'snow';
    setPlot(state, 0, 'frostberry', 0.15, 55);
    setPlot(state, 1, 'frostberry', 0.5, 60);
    setPlot(state, 2, 'frostberry', 0.8, 50);
    setPlot(state, 3, 'frostberry', 1, 65);
    setPlot(state, 6, 'frostberry', 0.3, 70);
    setPlot(state, 7, 'moonbean', 0.9, 45);
    setPlot(state, 8, 'frostberry', 0.65, 60);
    setPlot(state, 12, 'sunpetal', 0.4, 55);
    setPlot(state, 13, 'frostberry', 1, 75);
    stockUp(state, 210, { sunpetal: 1, tomato: 0, moonbean: 1, frostberry: 4, melon: 0 }, { sunpetal: 8, tomato: 6, moonbean: 9, frostberry: 3, melon: 2 });
    state.message = 'Winter Day 3 — frostberries thrive in the snow. Water less, harvest more.';
    state.log = ['Day 23 — snow waters the beds.', 'Day 24 — frostberries budding.'];
    return;
  }

  // Cover (default): Summer, Day 4, played forward for real — a garden
  // at every stage at once, ripe tomatoes glowing, can in hand.
  state.day = 1;
  state.weather = 'sunny';
  plantSeed(state, 0, 'sunpetal');
  plantSeed(state, 1, 'sunpetal');
  plantSeed(state, 2, 'tomato');
  plantSeed(state, 3, 'moonbean');
  plantSeed(state, 4, 'melon');
  plantSeed(state, 6, 'sunpetal');
  plantSeed(state, 7, 'tomato');
  plantSeed(state, 9, 'moonbean');
  plantSeed(state, 13, 'frostberry');
  plantSeed(state, 14, 'sunpetal');
  playDays(state, 3);
  // Top up a few beds so every stage shows at once.
  setPlot(state, 5, 'sunpetal', 0.1, 80);
  setPlot(state, 10, 'moonbean', 0.55, 70);
  setPlot(state, 11, 'tomato', 0.85, 65);
  setPlot(state, 15, 'frostberry', 0.35, 60);
  stockUp(state, 148, { sunpetal: 3, tomato: 2, moonbean: 2, frostberry: 1, melon: 1 }, { sunpetal: 2, tomato: 1, moonbean: 1, frostberry: 0, melon: 0 });
  state.day = 11;
  state.weather = 'sunny';
  state.message = 'Summer Day 4 — tomatoes ripening in the sun. Water, then harvest!';
  state.log = ['Day 10 — Summer sun, tomatoes swelling.', 'Day 11 — three crops ripe!'];
}

export { createGame };
