// bot.js - a tireless gardener who plays Sunpatch by the calendar.
// It harvests what is ripe, sells the basket, then fills every empty bed
// with the crop whose score-per-day is best for a harvest on the day it
// would come ripe - the season bonus makes that a moving target, which
// is the whole game. The playtest drives a year with it; the screenshot
// setups use it to grow a garden worth photographing.

import { BED_COUNT, bedAt, endDay, harvest, isRipe, plant, refillCan, sellBasket, waterBed, buySeed } from './garden.js';
import { CROPS, DAYS_IN_YEAR, harvestScore } from './crops.js';

// Every crop that can still ripen if planted on `day`, best first.
// Rate = expected score / days taken, tilted toward quick crops: a bed
// that turns over keeps the basket filling, so a one-day crop is rated
// up and a four-day crop down for the days it ties the bed up beyond two.
export function rankedCropsForDay(day) {
  const ranked = [];
  for (const crop of CROPS) {
    const ripeDay = day + crop.growDays;
    if (ripeDay > DAYS_IN_YEAR) continue;
    const tilt = 1 + 0.35 * (2 - crop.growDays);
    ranked.push({ crop, rate: (harvestScore(crop, ripeDay) / crop.growDays) * tilt });
  }
  ranked.sort((a, b) => b.rate - a.rate);
  return ranked.map((entry) => entry.crop);
}

// The single best crop to plant on `day`, or null when the year is done.
export function bestCropForDay(day) {
  return rankedCropsForDay(day)[0] || null;
}

// Have a seed of `cropId` ready: in the seed box, or bought on the spot.
function ensureSeed(state, cropId) {
  if ((state.seeds[cropId] || 0) > 0) return true;
  return buySeed(state, cropId);
}

// Play one full day: gather, sell, sow, water, then sleep.
export function botDay(state) {
  for (let i = 0; i < BED_COUNT; i += 1) {
    if (isRipe(state, bedAt(state, i))) harvest(state, i);
  }
  sellBasket(state);
  // Fill every empty bed, best crop first, falling back down the list
  // when the purse cannot stretch to the favourite's seed: an early bed
  // of cheap sprouts beats a bed left empty while coins run short.
  const ranked = rankedCropsForDay(state.day);
  for (let i = 0; i < BED_COUNT; i += 1) {
    const bed = bedAt(state, i);
    if (bed.cropId) continue;
    for (const crop of ranked) {
      if (ensureSeed(state, crop.id) && plant(state, i, crop.id)) break;
    }
  }
  for (let i = 0; i < BED_COUNT; i += 1) {
    const bed = bedAt(state, i);
    if (!bed.cropId) continue;
    if (state.canWater <= 0) refillCan(state);
    waterBed(state, i);
  }
  endDay(state);
}

// Play from the current morning to the end of the year.
export function botYear(state) {
  while (!state.over) botDay(state);
  return state;
}
