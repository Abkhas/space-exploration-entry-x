# SLACKWATER — The Tide-Mother's Delta

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--space--exploration--game-FFD97A)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Node](https://img.shields.io/badge/node-22-339933)](https://nodejs.org)

Captain Ines Duarte sails **SV KINGFISHER** down the glowing river-delta
that is the body of the colossal **Tide-Mother**, a moon-jellyfish the size
of a solar system, carrying lantern-cargo to the last lit world before the
**EBB** dims her. At every fork: **FEED** her (she opens a shortcut) or
**CUT** her (take fuel, kill a branch forever).

## The pinch

Four priced legs to WICK: **11 + 9 + 14 + 17 = 51 > FUEL 44**. The scan at
HERON halves the next leg (9 → 5) at slackwater; feeding her a lantern
opens the shortcut (14 → 7); cutting a tentacle buys +9 fuel and loses
the east branch forever. No scan, no feed, no cut: L4 refuses at
FORDLIGHT with FUEL 10, and the Ebb takes WICK at DAY 0.

## Play

```sh
node main.ts            # hand in (writes /output/dossier.json)
```

Or serve the game and open it in a desktop browser:

```sh
python3 -m http.server 8123 --directory game
# open http://localhost:8123
```

- **WASD / arrows** — thrust (with drift)
- **1–4** — select a leg · **ENTER** — fly the priced leg
- **SPACE** — scan · **F** — feed her a lantern · **C** — cut a tentacle
- **R** — ride the rapids (R restarts after arrival or loss)

## The entry

- `game/index.html` — the page; `game/src/main.js` — shot mode + live play
- `game/src/state.js` — route math, feed/cut branches, scan, rapids, lose path
- `game/src/river.js` — the delta: tentacle-rivers, worlds, leg costs
- `game/src/tidemother.js` — her bell, her radiant core, the Ebb front
- `game/src/rapids.js` — the white-water bend, wrecks, CURRENT gauge
- `game/src/render.js` — the HUD strip, the log, the pinch on the riverbank
- `screenshots/` — 4 frames of the game's own code (cover, scan, rapids, arrival)

Entry for the [best space exploration game bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200) ($175 USDC, final Mon 7 Dec 2026 19:00 WIB).
