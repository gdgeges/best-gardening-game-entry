// crops.js - the Sunpatch crop catalogue.
// Every crop has one season it loves: harvest it in that season and the
// score it pays is boosted by half, so what you plant now is a real bet
// on what the calendar will reward when the crop comes ripe.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

// One year is twelve days: three days to a season, then the year turns.
export const DAYS_IN_YEAR = 12;
export const DAYS_PER_SEASON = 3;

export const SEASON_BONUS = 1.5;

export const CROPS = [
  {
    id: 'sprout', name: 'Sunsprout', season: 'Spring', growDays: 1,
    seedCost: 10, sellPrice: 50, score: 20,
    leaf: '#57a639', fruit: '#ffd94d', kind: 'sprout',
    blurb: 'Ripe tomorrow; in spring sun it scores 30. The first coin of the year.',
  },
  {
    id: 'pea', name: 'Pea Vine', season: 'Spring', growDays: 2,
    seedCost: 18, sellPrice: 110, score: 66,
    leaf: '#3f8f3a', fruit: '#8edd6a', kind: 'vine',
    blurb: 'Climbs fast and pods early.',
  },
  {
    id: 'jamberry', name: 'Jamberry', season: 'Summer', growDays: 2,
    seedCost: 24, sellPrice: 150, score: 90,
    leaf: '#2e7d46', fruit: '#c94f7c', kind: 'bush',
    blurb: 'Sweetest in the summer sun.',
  },
  {
    id: 'sunmelon', name: 'Sunmelon', season: 'Summer', growDays: 3,
    seedCost: 36, sellPrice: 260, score: 156,
    leaf: '#4c9a4c', fruit: '#ffb03a', kind: 'gourd',
    blurb: 'Slow, heavy and worth the wait.',
  },
  {
    id: 'grapes', name: 'Orchard Grapes', season: 'Autumn', growDays: 2,
    seedCost: 30, sellPrice: 190, score: 114,
    leaf: '#6a8f3f', fruit: '#7a4fd0', kind: 'vine',
    blurb: 'Autumn sugar in a bunch.',
  },
  {
    id: 'pumpkin', name: 'Golden Pumpkin', season: 'Autumn', growDays: 3,
    seedCost: 44, sellPrice: 340, score: 204,
    leaf: '#5d8a35', fruit: '#f28c1e', kind: 'gourd',
    blurb: 'The autumn showpiece.',
  },
  {
    id: 'frostroot', name: 'Frostroot', season: 'Winter', growDays: 2,
    seedCost: 34, sellPrice: 220, score: 132,
    leaf: '#7fae9d', fruit: '#e8f2ff', kind: 'root',
    blurb: 'Sweeter after the first frost.',
  },
  {
    id: 'crystalkale', name: 'Crystal Kale', season: 'Winter', growDays: 4,
    seedCost: 60, sellPrice: 520, score: 312,
    leaf: '#5f9ea0', fruit: '#bfe8ff', kind: 'leaf',
    blurb: 'Four cold days, one glittering payoff.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function seasonOfDay(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[idx];
}

// Score a single harvest of `crop` on `day`, with the season bonus when
// the crop is gathered in the season it loves.
export function harvestScore(crop, day) {
  const base = crop.score;
  return seasonOfDay(day) === crop.season ? Math.round(base * SEASON_BONUS) : base;
}

// Letter grade for a finished year, from the final score.
export function gradeForScore(score) {
  if (score >= 16000) return 'S';
  if (score >= 12000) return 'A';
  if (score >= 8000) return 'B';
  if (score >= 4000) return 'C';
  return 'D';
}
