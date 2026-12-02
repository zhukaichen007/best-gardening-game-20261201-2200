// The garden's rules: planting, watering, growth between days, seasons,
// weather, harvest and the shop. Pure state + actions; the renderer only
// reads it, so the screenshot scenes can drive it with real actions.

import {
  CROPS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, COMPOST_PRICE,
  WATER_GAIN, MOISTURE_DRY, MOISTURE_WET, WEATHERS,
} from './config.js';
import { mulberry32, weightedPick } from './random.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function seasonOfDay(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  return Math.min(3, Math.floor(plot.progress * 4));
}

export function isRipe(plot) {
  return !!plot.crop && plot.progress >= 1;
}

/** Coins a ripe crop pays when harvested on `day`. */
export function harvestValue(crop, day) {
  return crop.season === seasonOfDay(day) ? Math.round(crop.sell * 1.5) : crop.sell;
}

function emptyPlot() {
  return { crop: null, progress: 0, moisture: 40, compost: false, dryDays: 0 };
}

export function createGame(seed = 20261202) {
  const rand = mulberry32(seed);
  const state = {
    seed,
    day: 1,
    coins: 40,
    compost: 1,
    seeds: { sunpetal: 4, tomato: 2, moonbean: 2, frostberry: 1, melon: 1 },
    harvest: { sunpetal: 0, tomato: 0, moonbean: 0, frostberry: 0, melon: 0 },
    earned: 0,
    plots: Array.from({ length: 18 }, () => emptyPlot()),
    tool: 'water',
    selectedCrop: 'sunpetal',
    weather: 'sunny',
    message: 'Welcome to Sunny Hollow! Plant a seed, water it, harvest when ripe.',
    log: ['Day 1 — Spring sunshine. The beds are ready.'],
    over: false,
    won: false,
    mouse: { x: 640, y: 400, inside: false },
    droplets: [],
    sparkles: [],
    rand,
  };
  rollWeather(state);
  return state;
}

export function rollWeather(state) {
  const season = seasonOfDay(state.day);
  const keys = season === 3 ? ['snow', 'cloudy', 'sunny'] : ['sunny', 'cloudy', 'rain'];
  const weights = season === 3 ? [0.3, 0.35, 0.35] : [0.55, 0.25, 0.2];
  state.weather = weightedPick(state.rand, keys, weights);
}

export function seasonName(state) {
  return ['Spring', 'Summer', 'Autumn', 'Winter'][seasonOfDay(state.day)];
}

/** Plant the selected seed in plot i. Returns true when it worked. */
export function plantSeed(state, i, cropId = state.selectedCrop) {
  const plot = state.plots[i];
  const crop = cropById(cropId);
  if (!crop || !plot || plot.crop || state.over) return false;
  if ((state.seeds[cropId] || 0) <= 0) {
    state.message = `No ${crop.name} seeds left — buy more in the shop!`;
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.moisture = Math.max(plot.moisture, 45);
  plot.dryDays = 0;
  state.message = `Planted ${crop.name}. Water it so it grows!`;
  return true;
}

/** Water plot i with the can. Returns true when it worked. */
export function waterPlot(state, i) {
  const plot = state.plots[i];
  if (!plot || state.over) return false;
  const before = plot.moisture;
  plot.moisture = Math.min(100, plot.moisture + WATER_GAIN);
  plot.dryDays = 0;
  if (plot.moisture > before) {
    const r = plotRectOf(i);
    for (let k = 0; k < 6; k += 1) {
      state.droplets.push({ x: r.x + 20 + state.rand() * (r.w - 40), y: r.y + 30, vy: 90 + state.rand() * 60, life: 0.7 });
    }
    state.message = plot.crop
      ? `Watered the ${cropById(plot.crop).name} — soil is damp now.`
      : 'Watered the bare soil. Plant a seed here!';
    return true;
  }
  return false;
}

/** Spread one compost on plot i: tomorrow it grows twice as fast. */
export function compostPlot(state, i) {
  const plot = state.plots[i];
  if (!plot || !plot.crop || plot.compost || state.compost <= 0 || state.over) return false;
  state.compost -= 1;
  plot.compost = true;
  state.message = `Compost on the ${cropById(plot.crop).name} — double growth tomorrow!`;
  return true;
}

/** Dig plot i out (shovel): clears a crop or a wilted plant. */
export function clearPlot(state, i) {
  const plot = state.plots[i];
  if (!plot || state.over) return false;
  if (!plot.crop && plot.moisture >= 90) return false;
  plot.crop = null;
  plot.progress = 0;
  plot.compost = false;
  plot.dryDays = 0;
  state.message = 'Cleared the bed. Fresh soil, ready to plant.';
  return true;
}

/** Harvest a ripe plot. Returns the coins earned, or 0. */
export function harvestPlot(state, i) {
  const plot = state.plots[i];
  if (!plot || !isRipe(plot) || state.over) return 0;
  const crop = cropById(plot.crop);
  const value = harvestValue(crop, state.day);
  state.coins += value;
  state.earned += value;
  state.harvest[plot.crop] += 1;
  const r = plotRectOf(i);
  for (let k = 0; k < 8; k += 1) {
    state.sparkles.push({ x: r.x + 15 + state.rand() * (r.w - 30), y: r.y + 40 + state.rand() * 60, life: 0.9, color: crop.color });
  }
  const bonus = crop.season === seasonOfDay(state.day) ? ' — in-season bonus!' : '';
  state.message = `Harvested ${crop.name} for ${value} coins${bonus}`;
  plot.crop = null;
  plot.progress = 0;
  plot.compost = false;
  plot.dryDays = 0;
  return value;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop || state.over) return false;
  if (state.coins < crop.seedPrice) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

export function buyCompost(state) {
  if (state.over) return false;
  if (state.coins < COMPOST_PRICE) {
    state.message = `Not enough coins for compost (${COMPOST_PRICE}c).`;
    return false;
  }
  state.coins -= COMPOST_PRICE;
  state.compost += 1;
  state.message = `Bought 1 compost for ${COMPOST_PRICE} coins.`;
  return true;
}

/** Grow one plot through a night: water and season decide the pace. */
function growPlot(state, plot) {
  if (!plot.crop) return;
  const crop = cropById(plot.crop);
  const inSeason = crop.season === seasonOfDay(state.day);
  let rate = 0;
  if (plot.moisture >= MOISTURE_WET) rate = 1;
  else if (plot.moisture >= MOISTURE_DRY) rate = 0.6;
  if (rate === 0) {
    plot.dryDays += 1;
    if (plot.dryDays >= 3) {
      // A thirsty plant wilts away after three dry days.
      plot.crop = null;
      plot.progress = 0;
      plot.compost = false;
      plot.dryDays = 0;
      state.log.push(`A ${crop.name} wilted from thirst.`);
      return;
    }
    return;
  }
  plot.dryDays = 0;
  let gain = rate / crop.growDays;
  if (!inSeason) gain *= 0.75;
  if (plot.compost) { gain *= 2; plot.compost = false; }
  plot.progress = Math.min(1, plot.progress + gain);
}

/** End the day: weather waters, crops grow, moisture dries, calendar moves. */
export function endDay(state) {
  if (state.over) return false;
  const weather = WEATHERS[state.weather];
  for (const plot of state.plots) {
    if (weather.water) plot.moisture = Math.min(100, plot.moisture + weather.water);
    growPlot(state, plot);
    // Soil dries overnight; winter dries slower.
    plot.moisture = Math.max(0, plot.moisture - (seasonOfDay(state.day) === 3 ? 20 : 35));
  }
  const ripe = state.plots.filter(isRipe).length;
  state.log.push(
    `Day ${state.day} (${seasonName(state)}, ${weather.label}) ended — ${ripe} crop${ripe === 1 ? '' : 's'} ripe.`,
  );
  if (state.log.length > 4) state.log.shift();
  if (state.day >= TOTAL_DAYS) {
    state.over = true;
    state.won = state.earned >= GOAL_COINS;
    state.message = state.won
      ? `Harvest festival! You earned ${state.earned} coins — goal reached!`
      : `The year ends. You earned ${state.earned} coins of the ${GOAL_COINS}-coin goal. Play again!`;
    return true;
  }
  state.day += 1;
  rollWeather(state);
  state.message = `Day ${state.day} — ${seasonName(state)}, ${WEATHERS[state.weather].label}. ${ripe} crop${ripe === 1 ? ' is' : 's are'} ripe!`;
  return true;
}

/** Restart a fresh year with the same seed. */
export function restart(state) {
  const fresh = createGame(state.seed);
  Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
}

// Plot rectangles live here too so shots and input share one layout.
import { GARDEN } from './config.js';
export function plotRectOf(i) {
  const col = i % GARDEN.cols;
  const row = Math.floor(i / GARDEN.cols);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}
