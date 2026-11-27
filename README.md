# Gobble Dash — Barnyard Breakout

![Game](https://img.shields.io/badge/type-browser%20game-orange)
![Offline](https://img.shields.io/badge/plays-offline-green)
![Competition](https://img.shields.io/badge/make.fun-turkey--run--game--01-blue)

You are the turkey, and Thanksgiving is coming. Farmer Bram is right behind you
with a carving fork. Run **1,800 metres** from Sunnybrook Farmyard, through the
Kitchen Yard, and down Harvest Road to the Freedom Forest — jump the hot ovens,
hay bales and fences, duck under the flying carving knives, and grab corn on the
way to keep your strength (and your lead) up.

An entry for make.fun's **turkey-run-game-01** — "Make the best turkey escape game".

## How to play

- **Space / ↑ / W** (or tap the upper half of the screen) — jump
- **↓ / S** (or hold the lower half) — duck under knives
- **P / Esc** — pause, **M** — mute, **Space / click** — start and restart

You have 3 lives. Every hit costs a life and lets the farmer close in — watch the
FARMER meter in the HUD. If he catches you, or your lives run out, it is dinner
time. Reach the forest gate for a +500 freedom bonus and the escaped ending.

Three stages that grow harder as you run: the farmyard, the kitchen yard (more
ovens), and harvest road at dusk (more knives). Speed rises with distance, so a
clean run is a fast run.

## Run it locally

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Open that address in desktop Chrome. The game is static files only and makes no
network request.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with `vendor/makefun-game.ts`,
byte-identically on repeat runs.

## Layout

- `game/index.html` — page shell
- `game/src/config.js` — all tuning numbers and colours
- `game/src/world.js` — the running simulation (spawning, farmer pressure, collisions)
- `game/src/render.js` — canvas drawing: scenery, turkey, farmer, obstacles, HUD, panels
- `game/src/input.js` — keyboard and pointer controls
- `game/src/audio.js` — WebAudio chirps made in code (no audio files)
- `game/src/shots.js` — staged screenshot scenes
- `game/src/main.js` — boot and the game loop
- `screenshots/` — real renders of the game (title, farmyard run, kitchen yard, escaped ending)

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/tachyon0215/muse-gobble-dash-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/tachyon0215/muse-gobble-dash-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)
