# sunpatch-garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/gdgeges/sunpatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/gdgeges/sunpatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Garden is an original gardening game for the make.fun bounty "Make the best gardening game". Plant seeds in twelve soil beds, water them with the can in hand, squash aphids, and harvest in combos through four seasons on a visible calendar. A full year is twelve days: spring, summer, autumn, winter, each with its own weather and events (rain, drought, frost, aphids). Crops grow through five visible stages, grow faster in their favourite season, and score more when harvested in a combo. The year ends with a final score, harvest counts and a grade.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and press Enter to play. No build step, no network requests: the game is plain static files under `game/`.

## How to play

- WASD or arrow keys: move the gardener
- Mouse click (or Space) on a bed: plant a seed, water a crop, squash a pest, or harvest a ripe crop
- 1-4: pick a seed (Tomato, Carrot, Pumpkin, Sunflower)
- B: buy one seed of the selected kind with coins
- R: restart the year
- M: mute the generated sounds

## Layout

- `game/` — the playable game (index.html, style.css, src/*.js, one job per file)
- `screenshots/` — real renders of the game's own code in headless Chrome
- `main.ts` — copies game/ and screenshots/ to /output and writes dossier.json
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `tools/shoot.js` — headless playtest and screenshot shooter (needs the puppeteer-core setup it references)

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
