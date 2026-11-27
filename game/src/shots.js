// Turkey Escape — deterministic screenshot scenes.
// ?shot=title | play | knife | end stages the world into one fixed moment
// with the seeded run, so the four screenshots are reproducible: the same
// seed always shows the same farm, the same obstacles and the same HUD.

import { GROUND_Y, TURKEY_X, SHOT_SEED } from './config.js';

function screenBoxFor(kind, screenX, runTime, phase) {
  if (kind === 'knife') {
    const swing = Math.sin(runTime * 2.2 + phase) * 26;
    return { x: screenX + swing, y: 150, w: 16, h: GROUND_Y - 55 - 150 };
  }
  const shape = { oven: { w: 116, h: 122 }, hay: { w: 92, h: 70 }, snare: { w: 74, h: 26 } }[kind];
  return { x: screenX, y: GROUND_Y - shape.h, w: shape.w, h: shape.h };
}

export function stageShot(game, name) {
  const { world, reset } = game;
  reset(SHOT_SEED);
  const w = world;

  if (name === 'title') {
    w.status = 'menu';
    w.obstacles = [
      { kind: 'oven', shape: { w: 116, h: 122 }, x: 700, phase: 0.5, screenX: 700, screenBox: screenBoxFor('oven', 700, 2, 0.5) },
      { kind: 'hay', shape: { w: 92, h: 70 }, x: 980, phase: 1.2, screenX: 980, screenBox: screenBoxFor('hay', 980, 2, 1.2) },
    ];
    w.corns = [
      { x: 560, y: GROUND_Y - 120, screenX: 560, taken: false },
      { x: 606, y: GROUND_Y - 120, screenX: 606, taken: false },
    ];
    return 2;
  }

  if (name === 'play') {
    w.status = 'playing';
    w.distancePx = 312 * 8;
    w.distanceM = 312;
    w.wholeMetres = 312;
    w.score = 486;
    w.lives = 3;
    w.speed = 380;
    w.turkey.y = 128;
    w.turkey.vy = -220;
    w.turkey.onGround = false;
    const ovenX = TURKEY_X + 30;
    w.obstacles = [
      { kind: 'oven', shape: { w: 116, h: 122 }, x: w.distancePx + ovenX - TURKEY_X, phase: 0.5, screenX: ovenX, screenBox: screenBoxFor('oven', ovenX, 2, 0.5) },
      { kind: 'hay', shape: { w: 92, h: 70 }, x: w.distancePx + 620, phase: 1.2, screenX: 620, screenBox: screenBoxFor('hay', 620, 2, 1.2) },
    ];
    w.corns = [
      { x: w.distancePx + 420, y: GROUND_Y - 150, screenX: 420, taken: false },
      { x: w.distancePx + 466, y: GROUND_Y - 150, screenX: 466, taken: false },
      { x: w.distancePx + 512, y: GROUND_Y - 150, screenX: 512, taken: false },
    ];
    w.feathers = [
      { x: w.distancePx + 760, y: GROUND_Y - 210, screenX: 760, taken: false },
    ];
    return 2;
  }

  if (name === 'knife') {
    w.status = 'playing';
    w.distancePx = 428 * 8;
    w.distanceM = 428;
    w.wholeMetres = 428;
    w.score = 712;
    w.lives = 2;
    w.speed = 430;
    w.farmerGap = 58;
    w.turkey.sliding = true;
    w.turkey.slideTime = 0.3;
    const knifeX = TURKEY_X + 44;
    w.obstacles = [
      { kind: 'knife', shape: { w: 60, h: 0 }, x: w.distancePx + knifeX - TURKEY_X, phase: 0.9, screenX: knifeX, screenBox: screenBoxFor('knife', knifeX, 2, 0.9) },
      { kind: 'oven', shape: { w: 116, h: 122 }, x: w.distancePx + 560, phase: 0.5, screenX: 560, screenBox: screenBoxFor('oven', 560, 2, 0.5) },
    ];
    w.corns = [
      { x: w.distancePx + 700, y: GROUND_Y - 100, screenX: 700, taken: false },
      { x: w.distancePx + 746, y: GROUND_Y - 100, screenX: 746, taken: false },
    ];
    return 2;
  }

  // 'end': the turkey escaped at the forest gate.
  w.status = 'over';
  w.outcome = 'escaped';
  w.distancePx = 600 * 8;
  w.distanceM = 600;
  w.wholeMetres = 600;
  w.score = 1240;
  w.lives = 2;
  w.obstacles = [];
  w.corns = [];
  w.feathers = [];
  return 2;
}
