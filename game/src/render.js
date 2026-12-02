// render.js - every pixel of Sunpatch Garden.
// Pure drawing: it reads the game state and the current tool selection
// and paints one frame. The beds stay the hero; panels frame them.

import { GRID_COLS, GRID_ROWS, MOISTURE_MAX, bedAt, isRipe } from './garden.js';
import { CROPS, DAYS_IN_YEAR, DAYS_PER_SEASON, SEASONS, cropById, seasonOfDay } from './crops.js';

export const VIEW_W = 960;
export const VIEW_H = 640;

const GARDEN_X = 24;
const GARDEN_Y = 116;
const CELL_W = 98;
const CELL_H = 116;
const PANEL_X = 648;

const SEASON_COLORS = {
  Spring: '#8fd07a', Summer: '#f7c948', Autumn: '#e07b39', Winter: '#a8c8e8',
};

export function bedRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return { x: GARDEN_X + col * CELL_W, y: GARDEN_Y + row * CELL_H, w: CELL_W, h: CELL_H };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2d4a22';
  ctx.fillRect(0, 0, VIEW_W, 62);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Sunpatch Garden', 24, 40);
  ctx.font = '18px Verdana, sans-serif';
  const season = seasonOfDay(Math.min(state.day, DAYS_IN_YEAR));
  ctx.fillText(`Day ${Math.min(state.day, DAYS_IN_YEAR)} of ${DAYS_IN_YEAR} - ${season} - ${state.weather}`, 300, 39);
  ctx.textAlign = 'right';
  ctx.fillText(`Coins ${state.coins}`, 760, 39);
  ctx.fillText(`Score ${state.score}`, 936, 39);
  ctx.textAlign = 'left';
}

// The season calendar: twelve day cells, three to a season, today ringed.
function drawCalendar(ctx, state) {
  const y = 70;
  const w = (VIEW_W - 48) / DAYS_IN_YEAR;
  for (let d = 1; d <= DAYS_IN_YEAR; d += 1) {
    const x = 24 + (d - 1) * w;
    const season = SEASONS[Math.floor((d - 1) / DAYS_PER_SEASON)];
    ctx.fillStyle = SEASON_COLORS[season];
    ctx.fillRect(x + 1, y, w - 2, 30);
    ctx.fillStyle = '#26331f';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + w / 2, y + 20);
    ctx.textAlign = 'left';
    if (d === state.day && !state.over) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y, w - 2, 30);
      ctx.lineWidth = 1;
    }
    if (d < state.day) {
      ctx.fillStyle = 'rgba(38,51,31,0.45)';
      ctx.fillRect(x + 1, y, w - 2, 30);
    }
  }
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText('Season calendar', 24, y + 44);
}

// One plant, drawn by kind and by how far its age has carried it.
function drawCrop(ctx, bed, cx, cy) {
  const crop = cropById(bed.cropId);
  const stage = Math.min(1, bed.age / crop.growDays);
  const j = bed.jitter * 3;
  ctx.save();
  ctx.translate(cx + j, cy);
  if (stage <= 0) {
    ctx.fillStyle = '#d9c9a3';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 9, 16, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const h = 14 + stage * 40;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(j, -h * 0.5, j * 1.6, -h);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  const leaves = stage < 0.5 ? 2 : 4;
  for (let i = 0; i < leaves; i += 1) {
    const t = (i + 1) / (leaves + 1);
    const side = i % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(side * 8, 14 - h * t, 9, 4.5, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 1) {
    ctx.fillStyle = crop.fruit;
    const fruits = crop.kind === 'gourd' ? 2 : 4;
    for (let i = 0; i < fruits; i += 1) {
      const fx = (i - (fruits - 1) / 2) * 13 + j;
      const fy = -h + 8 + (i % 2) * 12;
      ctx.beginPath();
      ctx.arc(fx, fy, crop.kind === 'gourd' ? 10 : 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, index, ui) {
  const bed = bedAt(state, index);
  const r = bedRect(index);
  const wet = bed.moisture / MOISTURE_MAX;
  ctx.fillStyle = `rgb(${96 + (1 - wet) * 60}, ${66 + (1 - wet) * 44}, ${38 + (1 - wet) * 26})`;
  roundRect(ctx, r.x + 5, r.y + 8, r.w - 10, r.h - 16, 10);
  ctx.fill();
  ctx.strokeStyle = '#5d4028';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  if (bed.cropId) drawCrop(ctx, bed, r.x + r.w / 2, r.y + r.h - 34);
  if (bed.cropId && isRipe(state, bed)) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 5, r.y + 8, r.w - 10, r.h - 16, 10);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RIPE', r.x + r.w / 2, r.y + 22);
    ctx.textAlign = 'left';
  }
  // Moisture meter along the bed's foot.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 10, r.y + r.h - 14, r.w - 20, 5);
  ctx.fillStyle = '#57b6e8';
  ctx.fillRect(r.x + 10, r.y + r.h - 14, (r.w - 20) * wet, 5);
  if (index === ui.selectedBed) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 2, r.y + 5, r.w - 4, r.h - 10, 12);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}

// The gardener stands by the selected bed, holding the tool in hand -
// most importantly the watering can, so the screenshots show it plainly.
function drawGardener(ctx, ui) {
  const r = bedRect(ui.selectedBed);
  const x = r.x + r.w - 6;
  const y = r.y + r.h - 30;
  ctx.fillStyle = '#3a6ea5';
  roundRect(ctx, x - 9, y - 34, 18, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c894';
  ctx.beginPath();
  ctx.arc(x, y - 44, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0a51e';
  ctx.beginPath();
  ctx.ellipse(x, y - 52, 15, 5, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 15, y - 53, 30, 3);
  // The tool in hand.
  ctx.save();
  ctx.translate(x + 14, y - 22);
  if (ui.tool === 'water') {
    ctx.fillStyle = '#7fa8c9';
    roundRect(ctx, -4, -8, 20, 16, 4);
    ctx.fill();
    ctx.strokeStyle = '#7fa8c9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(24, 4);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = '#57b6e8';
    ctx.fillRect(20, 6, 3, 8);
    ctx.fillRect(26, 6, 3, 6);
  } else if (ui.tool === 'seed') {
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, -2, -10, 16, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#57a639';
    ctx.beginPath();
    ctx.arc(6, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (ui.tool === 'harvest') {
    ctx.strokeStyle = '#d9d9d9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(6, 0, 9, Math.PI * 0.4, Math.PI * 1.5);
    ctx.stroke();
    ctx.lineWidth = 1;
  } else {
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(8, -12, 4, 16);
    ctx.beginPath();
    ctx.moveTo(4, 4);
    ctx.lineTo(16, 4);
    ctx.lineTo(10, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function toolButtonRects() {
  const tools = ['water', 'seed', 'harvest', 'shovel'];
  return tools.map((tool, i) => ({
    tool, x: PANEL_X + (i % 2) * 144, y: 116 + Math.floor(i / 2) * 46, w: 136, h: 38,
  }));
}

export function seedRowRects() {
  return CROPS.map((crop, i) => ({
    cropId: crop.id, x: PANEL_X, y: 228 + i * 32, w: 288, h: 29,
  }));
}

export function sellButtonRect() {
  return { x: PANEL_X, y: 540, w: 136, h: 36 };
}

export function endDayButtonRect() {
  return { x: PANEL_X + 152, y: 540, w: 136, h: 36 };
}

function drawPanel(ctx, state, ui) {
  ctx.fillStyle = '#f4ecd8';
  roundRect(ctx, PANEL_X - 8, 108, 304, 518, 12);
  ctx.fill();
  ctx.fillStyle = '#26331f';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('Tools', PANEL_X, 104);
  const labels = { water: 'Watering Can', seed: 'Sow Seed', harvest: 'Harvest', shovel: 'Shovel' };
  for (const r of toolButtonRects()) {
    ctx.fillStyle = ui.tool === r.tool ? '#3f7d2c' : '#8aa87f';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[r.tool], r.x + r.w / 2, r.y + 24);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#26331f';
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText(`Can holds ${state.canWater} loads - pick Water again to refill`, PANEL_X, 218);
  for (const r of seedRowRects()) {
    const crop = cropById(r.cropId);
    const owned = state.seeds[crop.id] || 0;
    ctx.fillStyle = ui.seedId === crop.id ? '#ffe9a8' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 14, r.y + 15, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#26331f';
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillText(`${crop.name} (${crop.season}, ${crop.growDays}d)`, r.x + 28, r.y + 19);
    ctx.textAlign = 'right';
    ctx.fillText(`${crop.seedCost}c  x${owned}`, r.x + r.w - 8, r.y + 19);
    ctx.textAlign = 'left';
  }
  const sell = sellButtonRect();
  ctx.fillStyle = '#26331f';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('Harvest basket', PANEL_X, sell.y - 34);
  ctx.font = '12px Verdana, sans-serif';
  const basketLines = CROPS.filter((c) => (state.basket[c.id] || 0) > 0)
    .map((c) => `${c.name} x${state.basket[c.id]}`);
  ctx.fillText(basketLines.length ? basketLines.join(', ') : 'empty', PANEL_X, sell.y - 14);
  ctx.fillStyle = '#b5762a';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 8);
  ctx.fill();
  ctx.fillStyle = '#c23b2e';
  const end = endDayButtonRect();
  roundRect(ctx, end.x, end.y, end.w, end.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell Basket', sell.x + sell.w / 2, sell.y + 23);
  ctx.fillText(state.over ? 'Year Over' : 'End Day >>', end.x + end.w / 2, end.y + 23);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#26331f';
  ctx.font = 'italic 12px Verdana, sans-serif';
  wrapNote(ctx, state.note, PANEL_X, sell.y + 58, 288);
}

function wrapNote(ctx, text, x, y, maxW) {
  const words = String(text).split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      ctx.fillText(line, x, ly);
      line = word;
      ly += 15;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, ly);
}

function drawYearEnd(ctx, state) {
  ctx.fillStyle = 'rgba(20, 30, 16, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, 280, 170, 400, 280, 16);
  ctx.fill();
  ctx.fillStyle = '#26331f';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('The Year at Sunpatch', VIEW_W / 2, 225);
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText(`Final score ${state.score}`, VIEW_W / 2, 275);
  ctx.fillText(`Harvests gathered ${state.harvests}`, VIEW_W / 2, 310);
  ctx.fillText(`Coins in purse ${state.coins}`, VIEW_W / 2, 345);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillStyle = '#c9860a';
  ctx.fillText(`Grade ${state.grade}`, VIEW_W / 2, 425);
  ctx.textAlign = 'left';
}

// Paint one whole frame.
export function drawGame(ctx, state, ui) {
  ctx.fillStyle = '#79a85b';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#6b9a4f';
  ctx.fillRect(0, 108, 632, 500);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) drawBed(ctx, state, i, ui);
  drawGardener(ctx, ui);
  drawPanel(ctx, state, ui);
  if (state.over) drawYearEnd(ctx, state);
}
