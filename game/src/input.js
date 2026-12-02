// input.js - mouse and keyboard for Sunpatch Garden.
// A click either presses a panel control or works the selected tool on a
// bed; the keys do the same jobs for keyboard gardeners.

import {
  GRID_COLS, GRID_ROWS, BED_COUNT, clearBed, endDay, harvest, plant, refillCan,
  sellBasket, waterBed, buySeed,
} from './garden.js';
import { CROPS } from './crops.js';
import { bedRect, endDayButtonRect, seedRowRects, sellButtonRect, toolButtonRects } from './render.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function bedIndexAt(x, y) {
  for (let i = 0; i < BED_COUNT; i += 1) {
    if (inside(x, y, bedRect(i))) return i;
  }
  return -1;
}

// Work the currently selected tool on one bed.
export function applyTool(state, ui, index) {
  if (index < 0 || state.over) return;
  ui.selectedBed = index;
  if (ui.tool === 'water') waterBed(state, index);
  else if (ui.tool === 'seed') plant(state, index, ui.seedId);
  else if (ui.tool === 'harvest') harvest(state, index);
  else if (ui.tool === 'shovel') clearBed(state, index);
}

export function handleClick(state, ui, x, y) {
  if (state.over) return;
  for (const r of toolButtonRects()) {
    if (inside(x, y, r)) {
      // Picking the can while it is already in hand tops it up.
      if (r.tool === 'water' && ui.tool === 'water') refillCan(state);
      ui.tool = r.tool;
      return;
    }
  }
  for (const r of seedRowRects()) {
    if (inside(x, y, r)) {
      ui.seedId = r.cropId;
      buySeed(state, r.cropId);
      return;
    }
  }
  if (inside(x, y, sellButtonRect())) {
    sellBasket(state);
    return;
  }
  if (inside(x, y, endDayButtonRect())) {
    endDay(state);
    return;
  }
  const index = bedIndexAt(x, y);
  if (index >= 0) applyTool(state, ui, index);
}

export function handleKey(state, ui, key) {
  if (state.over) return;
  const col = ui.selectedBed % GRID_COLS;
  const row = Math.floor(ui.selectedBed / GRID_COLS);
  if (key === 'ArrowLeft' && col > 0) ui.selectedBed -= 1;
  else if (key === 'ArrowRight' && col < GRID_COLS - 1) ui.selectedBed += 1;
  else if (key === 'ArrowUp' && row > 0) ui.selectedBed -= GRID_COLS;
  else if (key === 'ArrowDown' && row < GRID_ROWS - 1) ui.selectedBed += GRID_COLS;
  else if (key === '1') ui.tool = 'water';
  else if (key === '2') ui.tool = 'seed';
  else if (key === '3') ui.tool = 'harvest';
  else if (key === '4') ui.tool = 'shovel';
  else if (key === ' ' || key === 'Enter') applyTool(state, ui, ui.selectedBed);
  else if (key === 'n' || key === 'N') endDay(state);
  else if (key === 'b' || key === 'B') sellBasket(state);
  else if (key === 'z' || key === 'Z' || key === 'x' || key === 'X') {
    const ids = CROPS.map((c) => c.id);
    let i = ids.indexOf(ui.seedId);
    i = (i + (key.toLowerCase() === 'z' ? -1 : 1) + ids.length) % ids.length;
    ui.seedId = ids[i];
  }
}
