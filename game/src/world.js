// Turkey Escape — the world: the turkey, the farmer, the obstacles and the
// farmyard they run through. One update() step per frame moves everything;
// the renderer only reads the snapshot this module exposes.

import {
  CANVAS_W, GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H, TURKEY_SLIDE_H,
  GRAVITY, JUMP_VELOCITY, SPEED_START, SPEED_PER_METRE, SPEED_MAX,
  PIXELS_PER_METRE, GOAL_METRES, START_LIVES, FARMER_GAP_START,
  FARMER_GAP_STUMBLE, FARMER_GAP_RECOVER, POINTS_CORN, POINTS_FEATHER,
  POINTS_METRE, OBSTACLE_GAP_MIN, OBSTACLE_GAP_MAX, SLIDE_MAX, STUMBLE_GRACE,
} from './config.js';
import { makeRandom } from './random.js';

// Obstacle shapes (width, height above the ground, how to beat them).
const OBSTACLE_KINDS = {
  oven: { w: 116, h: 122, beat: 'jump' },
  hay: { w: 92, h: 70, beat: 'jump' },
  snare: { w: 74, h: 26, beat: 'jump' },
  knife: { w: 60, h: 0, beat: 'slide' }, // the blade hangs from a branch
};

export function makeWorld(seed) {
  let rng = makeRandom(seed);
  const world = {
    status: 'menu', // menu | playing | paused | over
    outcome: null, // 'escaped' | 'caught'
    distancePx: 0,
    distanceM: 0,
    wholeMetres: 0,
    speed: SPEED_START,
    score: 0,
    lives: START_LIVES,
    farmerGap: FARMER_GAP_START,
    turkey: { y: 0, vy: 0, onGround: true, sliding: false, slideTime: 0 },
    obstacles: [],
    corns: [],
    feathers: [],
    nextSpawnAt: 520,
    nextCornAt: 700,
    grace: 0,
    runTime: 0,
    shake: 0,
    swingPhase: rng.next() * Math.PI * 2,
    lastRecoverMark: 0,
    flash: 0, // golden flash timer after a feather
  };

  function speedNow() {
    return Math.min(SPEED_START + world.distanceM * SPEED_PER_METRE, SPEED_MAX);
  }

  function spawnObstacle(atPx) {
    const roll = rng.next();
    const kind = roll < 0.38 ? 'oven' : roll < 0.62 ? 'hay' : roll < 0.82 ? 'knife' : 'snare';
    const shape = OBSTACLE_KINDS[kind];
    world.obstacles.push({
      kind, shape,
      x: atPx,
      phase: rng.next() * Math.PI * 2,
      passed: false,
    });
    // A knife always hangs under a branch; the others stand on the ground.
  }

  function spawnCorn(atPx) {
    const n = rng.int(3, 5);
    for (let i = 0; i < n; i += 1) {
      world.corns.push({ x: atPx + i * 46, y: GROUND_Y - rng.int(60, 170), taken: false });
    }
    // One golden feather in five clusters, floating higher than the corn.
    if (rng.chance(0.2)) {
      world.feathers.push({ x: atPx + n * 46 + 60, y: GROUND_Y - 210, taken: false });
    }
  }

  function turkeyBox() {
    const t = world.turkey;
    const h = t.sliding ? TURKEY_SLIDE_H : TURKEY_H;
    return {
      x: TURKEY_X,
      y: GROUND_Y - h - t.y,
      w: TURKEY_W,
      h,
    };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function stumble(audio) {
    if (world.grace > 0 || world.status !== 'playing') return;
    world.lives -= 1;
    world.grace = STUMBLE_GRACE;
    world.farmerGap = Math.max(24, world.farmerGap - FARMER_GAP_STUMBLE);
    world.shake = 0.35;
    if (audio) audio.stumble();
    if (world.lives <= 0) {
      world.status = 'over';
      world.outcome = 'caught';
      if (audio) audio.lose();
    }
  }

  function update(dt, input, audio) {
    if (world.status !== 'playing') return;
    world.runTime += dt;
    if (world.grace > 0) world.grace -= dt;
    if (world.shake > 0) world.shake -= dt;
    if (world.flash > 0) world.flash -= dt;

    const t = world.turkey;
    // Jump: only from the ground, and never while sliding.
    if (input.jumpPressed && t.onGround && !t.sliding) {
      t.vy = JUMP_VELOCITY;
      t.onGround = false;
      if (audio) audio.jump();
    }
    // Slide: hold to duck; it ends on its own after SLIDE_MAX.
    if (input.slideHeld && t.onGround) {
      if (!t.sliding) t.slideTime = 0;
      t.sliding = true;
      t.slideTime += dt;
      if (t.slideTime >= SLIDE_MAX) t.sliding = false;
    } else {
      t.sliding = false;
    }
    // Gravity.
    if (!t.onGround) {
      t.vy += GRAVITY * dt;
      t.y += -t.vy * dt; // vy is negative going up; y is height above ground
      if (t.y <= 0) {
        t.y = 0;
        t.vy = 0;
        t.onGround = true;
      }
    }

    // Scroll the farm past the turkey.
    world.speed = speedNow();
    world.distancePx += world.speed * dt;
    world.distanceM = world.distancePx / PIXELS_PER_METRE;
    const metres = Math.floor(world.distanceM);
    if (metres > world.wholeMetres) {
      world.score += (metres - world.wholeMetres) * POINTS_METRE;
      world.wholeMetres = metres;
    }
    // Clean running pushes the farmer back a little every 100 m.
    if (world.wholeMetres - world.lastRecoverMark >= 100) {
      world.lastRecoverMark = world.wholeMetres;
      world.farmerGap = Math.min(FARMER_GAP_START, world.farmerGap + FARMER_GAP_RECOVER);
    }

    // Spawn what lies ahead.
    if (world.distancePx + CANVAS_W + 200 >= world.nextSpawnAt) {
      spawnObstacle(world.nextSpawnAt + CANVAS_W + 120);
      world.nextSpawnAt += rng.int(OBSTACLE_GAP_MIN, OBSTACLE_GAP_MAX);
    }
    if (world.distancePx + CANVAS_W + 200 >= world.nextCornAt) {
      spawnCorn(world.nextCornAt + CANVAS_W + 120);
      world.nextCornAt += rng.int(420, 760);
    }

    const box = turkeyBox();
    const screenX = (wx) => TURKEY_X + (wx - world.distancePx);

    // Obstacles: move, collide, clean up.
    for (const ob of world.obstacles) {
      const sx = screenX(ob.x);
      if (sx < -260) continue;
      let obBox;
      if (ob.kind === 'knife') {
        // The blade swings from its branch; its tip hangs low enough that a
        // standing turkey is caught, a sliding one slips underneath.
        const swing = Math.sin(world.runTime * 2.2 + ob.phase) * 26;
        obBox = { x: sx + swing, y: 150, w: 16, h: GROUND_Y - 55 - 150 };
      } else {
        obBox = { x: sx, y: GROUND_Y - ob.shape.h, w: ob.shape.w, h: ob.shape.h };
      }
      ob.screenBox = obBox;
      ob.screenX = sx;
      if (!ob.passed && sx + ob.shape.w < TURKEY_X) ob.passed = true;
      if (overlaps(box, obBox)) {
        stumble(audio);
        ob.hit = true;
      }
    }
    world.obstacles = world.obstacles.filter((o) => screenX(o.x) > -260 && !o.hit);

    // Corn and feathers.
    for (const c of world.corns) {
      const sx = screenX(c.x);
      c.screenX = sx;
      if (!c.taken && overlaps(box, { x: sx - 14, y: c.y - 14, w: 28, h: 28 })) {
        c.taken = true;
        world.score += POINTS_CORN;
        if (audio) audio.collect();
      }
    }
    world.corns = world.corns.filter((c) => screenX(c.x) > -120 && !c.taken);
    for (const f of world.feathers) {
      const sx = screenX(f.x);
      f.screenX = sx;
      if (!f.taken && overlaps(box, { x: sx - 16, y: f.y - 16, w: 32, h: 32 })) {
        f.taken = true;
        world.score += POINTS_FEATHER;
        world.flash = 0.5;
        if (audio) audio.feather();
      }
    }
    world.feathers = world.feathers.filter((f) => screenX(f.x) > -120 && !f.taken);

    // The farmer closes in when the gap is gone.
    if (world.farmerGap <= 24 && world.status === 'playing') {
      world.status = 'over';
      world.outcome = 'caught';
      if (audio) audio.lose();
    }
    // Reach the forest gate and the turkey is free.
    if (world.distanceM >= GOAL_METRES && world.status === 'playing') {
      world.status = 'over';
      world.outcome = 'escaped';
      if (audio) audio.win();
    }
  }

  function start() {
    world.status = 'playing';
    world.outcome = null;
  }

  function reset(newSeed) {
    // Fresh state, same object identity: every closure that captured `world`
    // keeps seeing the current run, and the seeded generator restarts too.
    const fresh = makeWorld(newSeed);
    rng = makeRandom(newSeed);
    for (const k of Object.keys(world)) delete world[k];
    Object.assign(world, fresh.world);
  }

  return { world, update, start, reset, turkeyBox, speedNow };
}
