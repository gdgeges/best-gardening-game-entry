[![make.fun best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200) [![rank](https://make.fun/badge/best-gardening-game-20261201-2200/gdgeges/best-gardening-game-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200) [![reward](https://make.fun/badge/best-gardening-game-20261201-2200/gdgeges/best-gardening-game-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunpatch Garden

A complete gardening game for the desktop browser, played with keyboard
and mouse from static files - no build step, no network.

One year at Sunpatch lasts twelve days: three days of Spring, Summer,
Autumn and Winter on the season calendar. Work 24 beds with a watering
can, a seed shelf and a harvest basket. Every crop loves one season, and
a crop gathered in its own season scores half as much again, so what you
plant now is a bet on what the calendar will reward when it ripens.
Water and soil moisture carry between days; rain in the night is a gift.

## Play

Open `game/index.html` in a browser (or serve `game/` statically).
Click a bed to work it with the tool in hand; keys: arrows move,
1-4 pick a tool, Space works the bed, Z/X change seed, B sells the
basket, N ends the day.

## Layout

- `main.ts` - hands the entry in: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` with the kit library.
- `vendor/makefun-game.ts` - the kit's dossier library, unchanged.
- `game/src/garden.js` - the rules: beds, moisture, growth, seasons.
- `game/src/crops.js` - the crop catalogue and the year's grading.
- `game/src/bot.js` - a tireless gardener who plays by the calendar.
- `game/src/render.js` - every pixel, canvas-drawn.
- `game/src/input.js` - mouse and keyboard.
- `game/src/main.js` - boots the game; `?shot=` poses a screenshot.
- `tools/playtest.mjs` - headless year: `node tools/playtest.mjs`
  reports the day-1 harvest loop and the full-year score, harvests and
  grade (seed 7: score 20238, 138 harvests, grade S).
- `screenshots/` - real renders of the game, taken with
  `tools/serve.mjs` + `tools/shots.py` from the states in `shots.json`.

## License

MIT - see `LICENSE`.
