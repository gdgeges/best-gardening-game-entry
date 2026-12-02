// garden.js - the rules of Sunpatch Garden, with no DOM in sight.
// The browser front end and the headless playtest both drive this same
// state machine, so the game that is screenshotted is the game that is
// simulated. Everything random comes from the seeded rng in the state.

import { createRng } from './rng.js';
import {
  CROPS, DAYS_IN_YEAR, cropById, gradeForScore, harvestScore, seasonOfDay,
} from './crops.js';

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const BED_COUNT = GRID_COLS * GRID_ROWS;

export const CAN_CAPACITY = 40; // watering-can loads before a refill
export const MOISTURE_MAX = 100;
export const MOISTURE_TO_GROW = 25; // a bed drier than this grows nothing
export const DAILY_DRYING = 30; // moisture every bed loses overnight
export const WATER_PER_USE = 45; // moisture one can-load adds to a bed
export const RAIN_AMOUNT = 40;
export const RAIN_CHANCE = 0.3;

function emptyBed() {
  return { cropId: null, age: 0, moisture: 60, jitter: 0 };
}

// A fresh year at Sunpatch: a purse of coins, a starter bundle of seed,
// and a welcome bed already ripe so the first morning teaches harvesting.
export function createGame(seed) {
  const rng = createRng(seed);
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) beds.push(emptyBed());

  const state = {
    seed,
    rng,
    day: 1,
    coins: 160,
    score: 0,
    harvests: 0,
    canWater: CAN_CAPACITY,
    weather: 'Sunny',
    over: false,
    grade: null,
    seeds: { sprout: 6, pea: 3 },
    basket: {},
    beds,
    note: 'Harvest the ripe Sunsprout, then plant for the season ahead.',
  };

  // The starter corner: one ripe bed, one mid-growth, one just sown, so
  // the garden opens showing several stages of growth at once.
  plantDirect(state, 0, 'sprout', 1);
  plantDirect(state, 1, 'pea', 1);
  plantDirect(state, 2, 'sprout', 0);
  return state;
}

// Put a crop in a bed at a given age without spending seed (setup only).
function plantDirect(state, index, cropId, age) {
  const bed = state.beds[index];
  bed.cropId = cropId;
  bed.age = age;
  bed.jitter = state.rng.range(-1, 1);
}

export function bedAt(state, index) {
  return state.beds[index];
}

export function isRipe(state, bed) {
  if (!bed.cropId) return false;
  return bed.age >= cropById(bed.cropId).growDays;
}

// Buy one packet of seed with coins. Returns true when the sale happens.
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop || state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return true;
}

// Sow a seed from the inventory into an empty bed.
export function plant(state, index, cropId) {
  const bed = state.beds[index];
  if (state.over || bed.cropId) return false;
  if ((state.seeds[cropId] || 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.age = 0;
  bed.jitter = state.rng.range(-1, 1);
  return true;
}

// Pour one load of the can onto a bed. Dry soil drinks it all in.
export function waterBed(state, index) {
  const bed = state.beds[index];
  if (state.over || state.canWater <= 0) return false;
  if (bed.moisture >= MOISTURE_MAX) return false;
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + WATER_PER_USE);
  state.canWater -= 1;
  return true;
}

// Refill the can at the well. Free, but it is the morning's small chore.
export function refillCan(state) {
  state.canWater = CAN_CAPACITY;
}

// Dig a bed clear, losing whatever grew there.
export function clearBed(state, index) {
  const bed = state.beds[index];
  if (!bed.cropId) return false;
  bed.cropId = null;
  bed.age = 0;
  return true;
}

// Gather a ripe crop into the harvest basket. The score lands at once;
// the coins land when the basket is sold at the stall.
export function harvest(state, index) {
  const bed = state.beds[index];
  if (state.over || !isRipe(state, bed)) return false;
  const crop = cropById(bed.cropId);
  state.basket[crop.id] = (state.basket[crop.id] || 0) + 1;
  state.score += harvestScore(crop, state.day);
  state.harvests += 1;
  bed.cropId = null;
  bed.age = 0;
  state.note = `Harvested ${crop.name}.`;
  return true;
}

// Sell everything in the basket. Returns the coins gained.
export function sellBasket(state) {
  let gained = 0;
  for (const crop of CROPS) {
    const count = state.basket[crop.id] || 0;
    gained += count * crop.sellPrice;
  }
  if (gained > 0) {
    state.coins += gained;
    state.basket = {};
    state.note = `Sold the basket for ${gained} coins.`;
  }
  return gained;
}

// Sleep: crops in moist soil grow a day older, every bed dries a little,
// the weather turns, the can is refilled, and the calendar moves on.
// After the last day the year is graded and the game is over.
export function endDay(state) {
  if (state.over) return state;
  for (const bed of state.beds) {
    if (bed.cropId && bed.moisture >= MOISTURE_TO_GROW) bed.age += 1;
    bed.moisture = Math.max(0, bed.moisture - DAILY_DRYING);
    // An empty bed rests under the dew and wakes a little less dry.
    if (!bed.cropId) bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + 10);
  }
  state.day += 1;
  if (state.day > DAYS_IN_YEAR) {
    state.over = true;
    state.grade = gradeForScore(state.score);
    state.note = 'The year is over. The garden rests.';
    return state;
  }
  state.weather = state.rng.chance(RAIN_CHANCE) ? 'Rain' : 'Sunny';
  if (state.weather === 'Rain') {
    for (const bed of state.beds) {
      bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + RAIN_AMOUNT);
    }
    state.note = 'Rain in the night: every bed drank deep.';
  } else {
    state.note = `Day ${state.day} of ${DAYS_IN_YEAR} - ${seasonOfDay(state.day)}.`;
  }
  refillCan(state);
  return state;
}

// A one-line standing of the year, for panels and the playtest alike.
export function yearSummary(state) {
  return {
    day: Math.min(state.day, DAYS_IN_YEAR),
    score: state.score,
    harvests: state.harvests,
    coins: state.coins,
    grade: state.grade || gradeForScore(state.score),
    over: state.over,
  };
    }
