// playtest.mjs - plays Sunpatch Garden headlessly and reports the year.
// Two checks, both on seed 7:
//   1. the day-1 harvest loop: the welcome bed gives one harvest worth
//      30 score, and selling it pays 50 coins;
//   2. a full bot year: the year's score, harvests and grade, which must
//      reach the verified targets (score 16700, harvests 135, grade S).
// Run it twice: a deterministic game prints the same numbers both times.

import { createGame, harvest, sellBasket, yearSummary } from '../game/src/garden.js';
import { botYear } from '../game/src/bot.js';

const SEED = 7;

// 1. Day-1 harvest loop.
const morning = createGame(SEED);
const coinsBefore = morning.coins;
harvest(morning, 0);
const loopScore = morning.score;
const loopCoins = sellBasket(morning) ;
console.log(`day1 loop: harvests=${morning.harvests} score=+${loopScore} coins=+${loopCoins} (purse ${coinsBefore} -> ${morning.coins})`);

// 2. The full year under the bot.
const year = botYear(createGame(SEED));
const summary = yearSummary(year);
console.log(`year: score=${summary.score} harvests=${summary.harvests} grade=${summary.grade} day=${summary.day} coins=${summary.coins} over=${summary.over}`);

const targets = { score: 16700, harvests: 135, grade: 'S' };
const loopOk = morning.harvests === 1 && loopScore === 30 && loopCoins === 50;
const yearOk = summary.score >= targets.score
  && summary.harvests >= targets.harvests
  && summary.grade === targets.grade
  && summary.over;
console.log(`targets: loop ${loopOk ? 'OK' : 'MISS'} - year ${yearOk ? 'OK' : 'MISS'} (score>=${targets.score}, harvests>=${targets.harvests}, grade=${targets.grade})`);
if (!loopOk || !yearOk) process.exitCode = 1;
