// Every pixel of Sunny Hollow: the garden beds, the crops at each stage
// of growth, the watering can in hand, the seed and harvest inventories,
// the season calendar, and the shop. Canvas only, no images.

import {
  VIEW, GARDEN, LEFT, RIGHT, TOPBAR, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  GOAL_COINS, CROPS, COMPOST_PRICE, PALETTE, FONT, WEATHERS,
} from './config.js';
import { seasonOfDay, dayInSeason, stageOf, isRipe, harvestValue, plotRectOf } from './state.js';

const W = VIEW.width;
const H = VIEW.height;

// ---- hit regions the input layer shares (same numbers as drawn) ----

export function toolRect(index) {
  return { x: LEFT.x + 8 + index * 52, y: 150, w: 48, h: 52 };
}
export function seedRowRect(index) {
  return { x: LEFT.x + 8, y: 232 + index * 46, w: 200, h: 42 };
}
export function seedBuyRect(index) {
  return { x: LEFT.x + 168, y: 236 + index * 46, w: 36, h: 30 };
}
export function endDayRect() {
  return { x: RIGHT.x + 8, y: 606, w: 208, h: 46 };
}
export function compostBuyRect() {
  return { x: RIGHT.x + 148, y: 400, w: 68, h: 30 };
}
export function muteRect() {
  return { x: W - 116, y: 14, w: 100, h: 34 };
}
export function restartRect() {
  return { x: W / 2 - 90, y: 470, w: 180, h: 48 };
}

// ---- small drawing helpers ----

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  if (title) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, x + 12, y + 22);
  }
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- the watering can, drawn in the player's hand (at the mouse) ----

export function drawWateringCan(ctx, x, y, scale = 1, tilt = -0.15) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  // spout
  ctx.strokeStyle = '#5b7d8a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(44, -22);
  ctx.stroke();
  // rose (sprinkler head)
  ctx.fillStyle = '#7fb3c8';
  ctx.beginPath();
  ctx.arc(48, -24, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4aa8d8';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(44 + i * 4, -30 + i * 2, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // body
  const grad = ctx.createLinearGradient(-22, -26, 22, 10);
  grad.addColorStop(0, '#8fd0e8');
  grad.addColorStop(1, '#3d8fb5');
  ctx.fillStyle = grad;
  rr(ctx, -24, -26, 46, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#2f6d8a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // handle
  ctx.strokeStyle = '#5b7d8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-26, -8, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, drops) {
  ctx.fillStyle = 'rgba(74,168,216,0.85)';
  for (const d of drops) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- one crop, at one of its four growth stages ----

function drawCrop(ctx, crop, stage, cx, baseY, s) {
  const green = '#3f8f3a';
  const leafGreen = '#57a84e';
  ctx.strokeStyle = green;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  if (stage === 0) {
    // Sprout: two small leaves poking out of the soil.
    leaf(ctx, cx - 4 * s, baseY - 4 * s, 12 * s, -0.7, leafGreen);
    leaf(ctx, cx + 4 * s, baseY - 4 * s, 12 * s, 0.7, leafGreen);
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 8 * s);
    ctx.stroke();
    return;
  }
  const h = stage === 1 ? 34 : stage === 2 ? 52 : 62;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 4 * s, baseY - h * 0.6 * s, cx, baseY - h * s);
  ctx.stroke();
  leaf(ctx, cx - 3 * s, baseY - 16 * s, 18 * s, -0.9, leafGreen);
  leaf(ctx, cx + 3 * s, baseY - 24 * s, 18 * s, 0.9, leafGreen);
  leaf(ctx, cx - 3 * s, baseY - 34 * s, 15 * s, -0.7, '#6cbd60');
  if (stage === 2) {
    // Budding: a closed bud in the crop's colour.
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, baseY - (h + 6) * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(cx - 3 * s, baseY - (h + 9) * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 3) {
    // Ripe: the crop's own fruit, flower or pods.
    ctx.fillStyle = crop.dark;
    ctx.strokeStyle = crop.dark;
    if (crop.id === 'melon') {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(cx + 14 * s, baseY - 10 * s, 16 * s, 12 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = crop.dark;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.ellipse(cx + 14 * s, baseY - 10 * s, 16 * s, 12 * s, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(cx - 14 * s, baseY - 8 * s, 12 * s, 9 * s, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'sunpetal') {
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.fillStyle = crop.color;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 11 * s, baseY - (h + 4) * s + Math.sin(a) * 11 * s, 8 * s, 5 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.arc(cx, baseY - (h + 4) * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'moonbean') {
      ctx.lineWidth = 5 * s;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * s, baseY - 44 * s);
        ctx.quadraticCurveTo(cx + (dx + 6) * s, baseY - 28 * s, cx + (dx - 2) * s, baseY - 12 * s);
        ctx.stroke();
      }
      ctx.fillStyle = crop.color;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.arc(cx + (dx - 2) * s, baseY - 12 * s, 4 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Tomato and frostberry: round fruit in clusters.
      ctx.fillStyle = crop.color;
      for (const [dx, dy, r] of [[-12, -52, 9], [10, -56, 9], [0, -40, 8], [-4, -64, 7]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(cx + (dx - 3) * s, baseY + (dy - 3) * s, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.color;
      }
    }
  }
}

function drawPlot(ctx, state, i) {
  const plot = state.plots[i];
  const r = plotRectOf(i);
  const wet = plot.moisture >= 50;
  const dry = plot.moisture < 25;
  // Soil: darker when wet, pale and cracked when dry.
  ctx.fillStyle = dry ? PALETTE.soilCracked : wet ? PALETTE.soilWet : PALETTE.soilDry;
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 2;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let k = 1; k <= 3; k += 1) {
    const y = r.y + (r.h * k) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, y);
    ctx.lineTo(r.x + r.w - 8, y);
    ctx.stroke();
  }
  if (dry && !plot.crop) {
    ctx.strokeStyle = 'rgba(120,85,40,0.7)';
    ctx.beginPath();
    ctx.moveTo(r.x + 30, r.y + 30);
    ctx.lineTo(r.x + 50, r.y + 55);
    ctx.lineTo(r.x + 40, r.y + 80);
    ctx.moveTo(r.x + 80, r.y + 40);
    ctx.lineTo(r.x + 70, r.y + 70);
    ctx.stroke();
  }
  // Moisture bar at the plot's foot.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, r.x + 10, r.y + r.h - 16, r.w - 20, 8, 4);
  ctx.fill();
  ctx.fillStyle = plot.moisture >= 50 ? '#4aa8d8' : plot.moisture >= 25 ? '#7fb8d8' : '#d8a24a';
  rr(ctx, r.x + 10, r.y + r.h - 16, (r.w - 20) * (plot.moisture / 100), 8, 4);
  ctx.fill();
  if (plot.crop) {
    const crop = CROPS.find((c) => c.id === plot.crop);
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 34;
    if (isRipe(plot)) {
      ctx.fillStyle = 'rgba(242,193,78,0.35)';
      ctx.beginPath();
      ctx.arc(cx, baseY - 30, 46, 0, Math.PI * 2);
      ctx.fill();
    }
    drawCrop(ctx, crop, stageOf(plot), cx, baseY, 1);
    if (isRipe(plot)) {
      ctx.fillStyle = '#2e7d32';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('★ RIPE ★', cx, r.y + 18);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `11px ${FONT}`;
      ctx.fillText(`${harvestValue(crop, state.day)}c`, cx, r.y + 34);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `11px ${FONT}`;
      ctx.textAlign = 'center';
      const pct = Math.round(plot.progress * 100);
      ctx.fillText(`${crop.name} ${pct}%`, cx, r.y + 18);
    }
    if (plot.compost) {
      ctx.fillStyle = '#8a5a2b';
      ctx.font = `11px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('✿ compost', r.x + 8, r.y + r.h - 24);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(dry ? 'dry soil' : 'empty bed', r.x + r.w / 2, r.y + r.h / 2);
    ctx.fillText('click to plant', r.x + r.w / 2, r.y + r.h / 2 + 16);
  }
  // Hover ring + the can's target.
  if (state.mouse.inside) {
    const mx = state.mouse.x;
    const my = state.mouse.y;
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
      ctx.strokeStyle = state.tool === 'water' ? '#4aa8d8' : '#e8a812';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
      ctx.stroke();
    }
  }
}

// ---- the season calendar: 28 days, one row per season ----

function drawCalendar(ctx, state) {
  const x = RIGHT.x + 8;
  let y = 118;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText("Season Calendar", x, y);
  y += 10;
  const cellW = 24;
  const cellH = 20;
  const gap = 2;
  for (let s = 0; s < 4; s += 1) {
    const season = SEASONS[s];
    ctx.fillStyle = season.color;
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(season.short, x, y + 15);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const cx = x + 34 + d * (cellW + gap);
      const cy = y;
      const isToday = day === state.day;
      const isPast = day < state.day;
      ctx.fillStyle = isToday ? '#e8a812' : isPast ? season.color : '#efe3c8';
      ctx.strokeStyle = isToday ? '#8a5a00' : '#d9c49a';
      ctx.lineWidth = isToday ? 2 : 1;
      rr(ctx, cx, cy, cellW, cellH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isToday || isPast ? '#fff' : PALETTE.ink;
      ctx.font = `bold 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), cx + cellW / 2, cy + 14);
    }
    y += cellH + 6;
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${state.day} of ${TOTAL_DAYS} — ${['Spring', 'Summer', 'Autumn', 'Winter'][seasonOfDay(state.day)]} Day ${dayInSeason(state.day)}`, x, y + 16);
}

// ---- main draw ----

export function drawGame(ctx, state, ui) {
  const season = SEASONS[seasonOfDay(state.day)];
  // Sky + grass.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.5, '#e8f6d8');
  sky.addColorStop(1, PALETTE.grass);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, TOPBAR.height, W, H - TOPBAR.height);

  // ---- top bar ----
  ctx.fillStyle = 'rgba(255,248,231,0.92)';
  ctx.fillRect(0, 0, W, TOPBAR.height);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 26px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunny Hollow', 16, 34);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Plant, water, harvest — four seasons.', 16, 56);
  // Coins + goal.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`🪙 ${state.coins} coins`, 330, 34);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`Harvest goal: ${state.earned} / ${GOAL_COINS} coins earned`, 330, 56);
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, 560, 44, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#e8a812';
  rr(ctx, 560, 44, 150 * Math.min(1, state.earned / GOAL_COINS), 10, 5);
  ctx.fill();
  // Season + weather.
  ctx.fillStyle = season.color;
  rr(ctx, 740, 14, 190, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${season.name} · Day ${dayInSeason(state.day)} of 7`, 835, 38);
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`${WEATHERS[state.weather].icon} ${WEATHERS[state.weather].label}`, 835, 58);
  // Mute button.
  const mr = muteRect();
  ctx.fillStyle = '#efe3c8';
  ctx.strokeStyle = PALETTE.panelEdge;
  rr(ctx, mr.x, mr.y, mr.w, mr.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `14px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(ui.muted ? '🔇 Muted' : '🔊 Sound', mr.x + mr.w / 2, mr.y + 23);

  // ---- left panel: tools + inventories ----
  panel(ctx, LEFT.x, LEFT.y, LEFT.w, 96, '🛠 Tools');
  const tools = [
    { id: 'water', label: 'Water', key: 'W' },
    { id: 'plant', label: 'Plant', key: '1-5' },
    { id: 'harvest', label: 'Harvest', key: 'H' },
    { id: 'shovel', label: 'Dig', key: 'X' },
  ];
  tools.forEach((t, i) => {
    const r = toolRect(i);
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#ffe9a8' : '#fff';
    ctx.strokeStyle = active ? '#e8a812' : PALETTE.panelEdge;
    ctx.lineWidth = active ? 3 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    if (t.id === 'water') drawWateringCan(ctx, r.x + 24, r.y + 26, 0.55, 0);
    else {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold 18px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(t.id === 'plant' ? '🌱' : t.id === 'harvest' ? '🧺' : '⛏', r.x + 24, r.y + 26);
    }
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(t.label, r.x + 24, r.y + 46);
  });

  panel(ctx, LEFT.x, 204, LEFT.w, 258, '🌱 Seed Inventory');
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = state.selectedCrop === crop.id && state.tool === 'plant';
    ctx.fillStyle = selected ? '#ffe9a8' : i % 2 ? '#fdf3d8' : '#fff';
    ctx.strokeStyle = selected ? '#e8a812' : '#eee0bd';
    ctx.lineWidth = selected ? 2 : 1;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    drawCrop(ctx, crop, 3, r.x + 22, r.y + 36, 0.42);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 40, r.y + 17);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.fillText(`×${state.seeds[crop.id] || 0} seeds · ${crop.growDays}d · ${crop.sell}c`, r.x + 40, r.y + 33);
    const b = seedBuyRect(i);
    ctx.fillStyle = '#e8a812';
    rr(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`+${crop.seedPrice}c`, b.x + b.w / 2, b.y + 20);
  });

  panel(ctx, LEFT.x, 474, LEFT.w, 214, '🧺 Harvest Inventory');
  let hy = 512;
  CROPS.forEach((crop) => {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(LEFT.x + 22, hy - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${crop.name}`, LEFT.x + 36, hy);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${state.harvest[crop.id] || 0}`, LEFT.x + LEFT.w - 14, hy);
    hy += 22;
  });
  ctx.strokeStyle = '#eee0bd';
  ctx.beginPath();
  ctx.moveTo(LEFT.x + 12, hy + 2);
  ctx.lineTo(LEFT.x + LEFT.w - 12, hy + 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Compost', LEFT.x + 14, hy + 24);
  ctx.textAlign = 'right';
  ctx.fillText(`× ${state.compost}`, LEFT.x + LEFT.w - 14, hy + 24);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Click a seed row, then a bed.', LEFT.x + 14, hy + 46);
  ctx.fillText('Water daily — dry plants wilt.', LEFT.x + 14, hy + 64);

  // ---- garden ----
  ctx.fillStyle = 'rgba(255,248,231,0.55)';
  rr(ctx, GARDEN.x - 12, GARDEN.y - 12, GARDEN.cols * (GARDEN.plotW + GARDEN.gapX) + 2, GARDEN.rows * (GARDEN.plotH + GARDEN.gapY) + 2, 14);
  ctx.fill();
  for (let i = 0; i < 18; i += 1) drawPlot(ctx, state, i);

  // ---- right panel: calendar, shop, end day, log ----
  panel(ctx, RIGHT.x, RIGHT.y, RIGHT.w, 240, '');
  drawCalendar(ctx, state);
  panel(ctx, RIGHT.x, 348, RIGHT.w, 172, '');
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('🛒 Shop', RIGHT.x + 12, 368);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Compost: double growth for a day.', RIGHT.x + 12, 388);
  const cb = compostBuyRect();
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, cb.x, cb.y, cb.w, cb.h, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Buy ${COMPOST_PRICE}c`, cb.x + cb.w / 2, cb.y + 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`You own: ×${state.compost}`, RIGHT.x + 12, cb.y + 20);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Click compost, then a planted bed.', RIGHT.x + 12, 446);
  ctx.fillText('Season favourites pay 1.5×!', RIGHT.x + 12, 464);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Tip: plant what the season loves.', RIGHT.x + 12, 492);
  // Log.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('📖 Garden Log', RIGHT.x + 12, 548);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  state.log.slice(-3).forEach((line, i) => {
    ctx.fillText(line.length > 34 ? `${line.slice(0, 33)}…` : line, RIGHT.x + 12, 568 + i * 16);
  });
  // End day.
  const ed = endDayRect();
  ctx.fillStyle = state.over ? '#b8ab8d' : '#2e8b57';
  rr(ctx, ed.x, ed.y, ed.w, ed.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'Year Over' : '🌙 End Day  (Space)', ed.x + ed.w / 2, ed.y + 30);

  // ---- bottom bar: message + hints ----
  ctx.fillStyle = 'rgba(58,44,28,0.85)';
  rr(ctx, 16, 716, W - 32, 68, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 32, 744);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = `13px ${FONT}`;
  ctx.fillText('Mouse: click beds & buttons  ·  Keys: 1–5 seeds · W water · H harvest · X dig · Space end day · M sound', 32, 768);

  // Particles.
  drawDroplets(ctx, state.droplets);
  for (const s of state.sparkles) {
    ctx.fillStyle = s.color;
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The watering can in hand follows the mouse over the garden.
  if (state.tool === 'water' && state.mouse.inside && !state.over) {
    drawWateringCan(ctx, state.mouse.x + 6, state.mouse.y - 8, 0.9);
  }

  // ---- game over overlay ----
  if (state.over) {
    ctx.fillStyle = 'rgba(30,25,15,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    rr(ctx, W / 2 - 260, 150, 520, 360, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 30px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.won ? '🎉 Harvest Festival!' : '🌾 The Year Ends', W / 2, 210);
    ctx.font = `17px ${FONT}`;
    ctx.fillText(`You earned ${state.earned} coins in 28 days.`, W / 2, 252);
    ctx.fillText(`Goal: ${GOAL_COINS} coins — ${state.won ? 'reached!' : 'not quite.'}`, W / 2, 280);
    const total = CROPS.reduce((n, c) => n + (state.harvest[c.id] || 0), 0);
    ctx.fillText(`Harvested ${total} crops in all.`, W / 2, 308);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT}`;
    let best = 0;
    try { best = Number(localStorage.getItem('sunny-hollow.best') || 0); } catch { best = 0; }
    ctx.fillText(`Best harvest so far: ${Math.max(best, state.earned)} coins`, W / 2, 340);
    ctx.fillText('Tip: plant season favourites and water every day.', W / 2, 368);
    ctx.fillText('Compost doubles a day of growth.', W / 2, 390);
    const rb = restartRect();
    ctx.fillStyle = '#2e8b57';
    rr(ctx, rb.x, rb.y, rb.w, rb.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText('↻ Play Again  (R)', W / 2, rb.y + 31);
  }
}
