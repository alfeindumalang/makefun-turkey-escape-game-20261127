// Turkey Escape — the main loop: states, timing and wiring.
// The world updates on a fixed 1/60 s step so the game plays the same on
// any machine; rendering runs on requestAnimationFrame.

import { CANVAS_W, CANVAS_H, TURKEY_X, SHOT_SEED } from './config.js';
import { makeWorld } from './world.js';
import { drawGame } from './render.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const urlSeed = Number(params.get('seed'));

let seed = Number.isFinite(urlSeed) && urlSeed > 0 ? Math.floor(urlSeed) : SHOT_SEED;
const game = makeWorld(seed);
const input = makeInput(canvas);
const audio = makeAudio();

let runTime = 0;
let last = performance.now();
let fixedRunTime = null;

if (shotName) {
  fixedRunTime = stageShot(game, shotName);
  runTime = fixedRunTime;
}

// A handle for the headless play-tests: they read the live state through it.
window.__game = {
  get status() { return game.world.status; },
  get outcome() { return game.world.outcome; },
  get score() { return game.world.score; },
  get lives() { return game.world.lives; },
  get distanceM() { return Math.floor(game.world.distanceM); },
  get speed() { return Math.round(game.world.speed); },
  get turkeyY() { return Math.round(game.world.turkey.y); },
  get turkeySliding() { return game.world.turkey.sliding; },
  get obstacles() { return game.world.obstacles.length; },
  get farmerGap() { return Math.round(game.world.farmerGap); },
  // Nearest obstacle ahead of the turkey, for the headless play-tests.
  get ahead() {
    const w = game.world;
    let best = null;
    for (const ob of w.obstacles) {
      const dist = (ob.screenX ?? 0) - TURKEY_X;
      if (dist > -40 && (!best || dist < best.dist)) best = { kind: ob.kind, dist: Math.round(dist) };
    }
    return best;
  },
};

function frame(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  if (fixedRunTime === null) runTime += dt;

  const w = game.world;

  // A staged screenshot scene is frozen: the world never advances, so the
  // captured frame is exactly the moment shots.js staged.
  if (fixedRunTime === null) {
    if (w.status === 'menu') {
      if (input.startPressed || input.jumpPressed) {
        audio.click();
        game.start();
      }
    } else if (w.status === 'playing') {
      if (input.pausePressed) {
        w.status = 'paused';
      } else {
        game.update(dt, input, audio);
      }
    } else if (w.status === 'paused') {
      if (input.pausePressed || input.startPressed) w.status = 'playing';
    } else if (w.status === 'over') {
      if (input.startPressed || input.jumpPressed) {
        seed += 1;
        game.reset(seed);
        game.start();
        audio.click();
      }
    }

    if (input.mutePressed) audio.toggleMute();
  }

  drawGame(ctx, game, input, runTime);
  input.endFrame();
  requestAnimationFrame(frame);
}

window.addEventListener('blur', () => {
  if (game.world.status === 'playing') game.world.status = 'paused';
});

requestAnimationFrame(frame);
