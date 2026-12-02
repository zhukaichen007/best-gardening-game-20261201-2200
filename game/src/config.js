// Every tuning number, crop, season and layout rect in one place.
// Sunny Hollow is a fixed 1280x800 logical canvas; the renderer scales
// it to the window, so no rule below depends on the screen size.

export const VIEW = { width: 1280, height: 800 };

// The garden: 6 beds across, 3 down, 18 plots in all.
export const GARDEN = { x: 248, y: 108, cols: 6, rows: 3, plotW: 122, plotH: 178, gapX: 10, gapY: 12 };
export const LEFT = { x: 16, y: 96, w: 216 };
export const RIGHT = { x: 1040, y: 96, w: 224 };
export const TOPBAR = { height: 84 };

/** Plot rectangle for index i (0..17), in logical canvas coordinates. */
export function plotRect(i) {
  const col = i % GARDEN.cols;
  const row = Math.floor(i / GARDEN.cols);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Four seasons, seven days each: a 28-day year. The calendar on screen
// shows all 28 days, one row per season, the current day in gold.
export const SEASONS = [
  { name: 'Spring', short: 'SPR', color: '#7ec850', sky: '#bfe8a8', leaf: '#5da83c' },
  { name: 'Summer', short: 'SUM', color: '#f2b705', sky: '#ffe9a8', leaf: '#2e8b57' },
  { name: 'Autumn', short: 'AUT', color: '#e07840', sky: '#f6c89a', leaf: '#c2571b' },
  { name: 'Winter', short: 'WIN', color: '#7fb8d8', sky: '#dceef7', leaf: '#4a7d9e' },
];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 600;

export const WEATHERS = {
  sunny: { label: 'Sunny', icon: '☀', water: 0 },
  cloudy: { label: 'Cloudy', icon: '☁', water: 0 },
  rain: { label: 'Rain', icon: '🌧', water: 60 },
  snow: { label: 'Snow', icon: '❄', water: 30 },
};

// Five original crops. growDays is how many watered days seed-to-ripe;
// favourite season pays 1.5x on harvest and grows a little faster.
export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', color: '#ff8fb3', dark: '#d14e7e', seedPrice: 4, sell: 9, growDays: 2, season: 0, blurb: 'Fast pink blooms; loves Spring.' },
  { id: 'tomato', name: 'Ember Tomato', color: '#e84a3a', dark: '#a52a1e', seedPrice: 8, sell: 20, growDays: 4, season: 1, blurb: 'Slow red fruit; loves Summer.' },
  { id: 'moonbean', name: 'Moonbean', color: '#8a7bd8', dark: '#5a4aa8', seedPrice: 6, sell: 15, growDays: 3, season: 2, blurb: 'Violet pods; loves Autumn.' },
  { id: 'frostberry', name: 'Frostberry', color: '#7fd4e8', dark: '#3d8fa8', seedPrice: 10, sell: 28, growDays: 5, season: 3, blurb: 'Icy berries; loves Winter.' },
  { id: 'melon', name: 'Honey Melon', color: '#f2c14e', dark: '#b8891e', seedPrice: 12, sell: 32, growDays: 5, season: 1, blurb: 'Big golden melons; loves Summer.' },
];

export const COMPOST_PRICE = 6;
export const WATER_GAIN = 55;
export const MOISTURE_DRY = 25;
export const MOISTURE_WET = 50;

export const PALETTE = {
  grass: '#8fce6e',
  grassDark: '#6db356',
  soilDry: '#b08954',
  soilWet: '#6e4a2a',
  soilCracked: '#c9a06a',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#3a2c1c',
  muted: '#8a7a63',
  gold: '#e8a812',
  cream: '#fdf6e3',
  water: '#4aa8d8',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export const BEST_KEY = 'sunny-hollow.best';
