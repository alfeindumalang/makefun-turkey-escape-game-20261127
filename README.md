# Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/alfeindumalang/makefun-turkey-escape-game-20261127/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/alfeindumalang/makefun-turkey-escape-game-20261127/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original turkey escape game that plays offline in a desktop browser
from its own static files. You are the turkey on Thanksgiving evening: run
600 metres through the farmyard to the forest gate before the farmer catches
you. Jump the ovens, hay bales and snares, slide under the swinging carving
knives, grab the corn — and do not stumble three times, or you become dinner.

## How to play

Serve the game and open it in desktop Chrome:

```sh
node serve.ts
# game/ is on http://localhost:8080
```

- **Keyboard:** Up / Space / W jump, Down / S slide, P pause, M mute, Enter start or restart.
- **Mouse:** click anywhere (or the JUMP button) to jump, hold the SLIDE button to duck, click START or PLAY AGAIN.

Reach the forest gate at 600 m to escape. Each stumble costs one of 3 lives
and lets the farmer close in; three stumbles and you are caught.

## What is in the game

- `game/index.html` + `game/src/`: the whole game in vanilla canvas 2D, no
  framework, no images, no network requests — every sprite is drawn from
  shapes, every sound is a WebAudio oscillator beep.
- `game/src/config.js`: tuning constants; `random.js`: seeded RNG (no
  Math.random, so every run with the same seed builds the same farm);
  `input.js`: keyboard + mouse; `audio.js`: sounds; `world.js`: physics,
  obstacles, the farmer and scoring; `render.js`: all drawing; `shots.js`:
  deterministic screenshot scenes; `main.js`: the game loop.
- `main.ts`: the program that hands the game in (copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`).
- `screenshots/`: four real renders of the game (title, mid run, knife slide,
  escaped end screen).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
