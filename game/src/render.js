// Turkey Escape — everything the player sees, drawn with canvas shapes.
// No images, no fonts from the network: flat colours, thick outlines and
// big text so every screenshot reads at thumbnail size.

import {
  CANVAS_W, CANVAS_H, GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H,
  TURKEY_SLIDE_H, GOAL_METRES, COLORS,
} from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.hudPanel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
}

// --- background -----------------------------------------------------------

function drawBackground(ctx, world) {
  const d = world.distancePx;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y + 2);

  // Low sun with a warm glow.
  ctx.fillStyle = COLORS.sunGlow;
  ctx.beginPath();
  ctx.arc(1050, 430, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(1050, 430, 58, 0, Math.PI * 2);
  ctx.fill();

  // Far hills, slow parallax.
  ctx.fillStyle = COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_W; x += 40) {
    const wx = x + d * 0.15;
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin(wx * 0.004) * 46);
  }
  ctx.lineTo(CANVAS_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Near hill.
  ctx.fillStyle = COLORS.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_W; x += 40) {
    const wx = x + d * 0.3;
    ctx.lineTo(x, GROUND_Y - 34 - Math.sin(wx * 0.006 + 2) * 22);
  }
  ctx.lineTo(CANVAS_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Barn on the left of the farm, scrolling slowly.
  const barnX = 880 - ((d * 0.3) % 2200);
  if (barnX > -260 && barnX < CANVAS_W + 60) {
    ctx.fillStyle = COLORS.barn;
    ctx.fillRect(barnX, GROUND_Y - 150, 190, 150);
    ctx.fillStyle = COLORS.barnRoof;
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 150);
    ctx.lineTo(barnX + 95, GROUND_Y - 205);
    ctx.lineTo(barnX + 202, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.barnDoor;
    ctx.fillRect(barnX + 70, GROUND_Y - 92, 50, 92);
    ctx.strokeStyle = COLORS.barnDoor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(barnX + 70, GROUND_Y - 92);
    ctx.lineTo(barnX + 120, GROUND_Y);
    ctx.moveTo(barnX + 120, GROUND_Y - 92);
    ctx.lineTo(barnX + 70, GROUND_Y);
    ctx.stroke();
  }

  // Ground and grass.
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 16);
  ctx.fillStyle = COLORS.grassDark;
  for (let x = 0; x < CANVAS_W; x += 46) {
    const wx = x + d;
    ctx.fillRect(x, GROUND_Y + 16, 22, 5 + ((wx * 7) % 9));
  }

  // Fence posts scrolling with the world.
  ctx.fillStyle = COLORS.fence;
  const firstPost = -((d * 1) % 160);
  for (let x = firstPost; x < CANVAS_W; x += 160) {
    ctx.fillRect(x, GROUND_Y - 52, 10, 52);
  }
  ctx.fillRect(0, GROUND_Y - 44, CANVAS_W, 7);
  ctx.fillRect(0, GROUND_Y - 24, CANVAS_W, 7);

  // The forest gate: it appears as the turkey nears the goal.
  const goalPx = GOAL_METRES * 8;
  const gateX = TURKEY_X + (goalPx - d);
  if (gateX > -100 && gateX < CANVAS_W + 200) {
    ctx.fillStyle = COLORS.tree;
    for (const tx of [gateX - 70, gateX + 130]) {
      ctx.fillStyle = COLORS.treeTrunk;
      ctx.fillRect(tx, GROUND_Y - 130, 22, 130);
      ctx.fillStyle = COLORS.tree;
      ctx.beginPath();
      ctx.arc(tx + 11, GROUND_Y - 165, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx - 34, GROUND_Y - 125, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx + 46, GROUND_Y - 125, 40, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(gateX - 46, GROUND_Y - 210, 150, 44);
    ctx.strokeStyle = COLORS.treeTrunk;
    ctx.lineWidth = 4;
    ctx.strokeRect(gateX - 46, GROUND_Y - 210, 150, 44);
    text(ctx, 'FOREST', gateX + 29, GROUND_Y - 180, 26, '#2e5d23', 'center');
  }
}

// --- characters -----------------------------------------------------------

function drawTurkey(ctx, x, groundY, runTime, opts = {}) {
  const { sliding = false, airborne = false, flash = false } = opts;
  const legSwing = airborne ? 0.5 : Math.sin(runTime * 16) * 0.9;
  const bodyY = groundY - (sliding ? TURKEY_SLIDE_H : TURKEY_H);
  ctx.save();
  ctx.translate(x, groundY);
  if (flash && Math.floor(runTime * 12) % 2 === 0) ctx.globalAlpha = 0.45;

  // Tail feather fan.
  ctx.fillStyle = COLORS.turkeyFeather;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, -26, 10, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.turkeyFeatherTip;
    ctx.beginPath();
    ctx.ellipse(0, -48, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.turkeyFeather;
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = COLORS.turkeyLeg;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const legA = sliding ? 0.2 : legSwing;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-8 + Math.sin(legA) * 14, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 + Math.sin(legA + Math.PI) * 14, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = COLORS.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, sliding ? -20 : -38, 34, sliding ? 18 : 32, sliding ? -0.15 : 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-6, sliding ? -16 : -30, 20, sliding ? 12 : 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = COLORS.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-4, sliding ? -22 : -36, 18, 10, airborne ? -0.7 : -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Head, beak, wattle, eye.
  const hx = sliding ? 30 : 26;
  const hy = sliding ? -34 : -62;
  ctx.fillStyle = COLORS.turkeyHead;
  ctx.beginPath();
  ctx.arc(hx, hy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(hx + 10, hy - 2);
  ctx.lineTo(hx + 26, hy + 3);
  ctx.lineTo(hx + 10, hy + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyWattle;
  ctx.beginPath();
  ctx.arc(hx + 8, hy + 11, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(hx + 5, hy - 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  void bodyY;
}

function drawFarmer(ctx, x, runTime, reaching) {
  const legSwing = Math.sin(runTime * 14) * 0.8;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  // Legs.
  ctx.strokeStyle = COLORS.farmerPants;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + Math.sin(legSwing) * 16, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 + Math.sin(legSwing + Math.PI) * 16, 0);
  ctx.stroke();
  // Body + apron.
  ctx.fillStyle = COLORS.farmerShirt;
  roundRect(ctx, -20, -108, 40, 60, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.farmerApron;
  ctx.fillRect(-14, -88, 28, 40);
  // Reaching arm.
  ctx.strokeStyle = COLORS.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(14, -96);
  ctx.lineTo(reaching ? 52 : 34, -82);
  ctx.stroke();
  ctx.fillStyle = COLORS.farmerSkin;
  ctx.beginPath();
  ctx.arc(reaching ? 54 : 36, -82, 7, 0, Math.PI * 2);
  ctx.fill();
  // Head + hat.
  ctx.fillStyle = COLORS.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -122, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.farmerHat;
  ctx.fillRect(-20, -136, 40, 9);
  ctx.fillRect(-11, -158, 22, 24);
  // Pitchfork in the other hand.
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -60);
  ctx.lineTo(-34, -140);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-40, -140);
  ctx.lineTo(-28, -140);
  ctx.stroke();
  ctx.restore();
}

// --- obstacles and pickups -------------------------------------------------

function drawObstacle(ctx, ob, runTime) {
  const box = ob.screenBox;
  if (!box) return;
  if (ob.kind === 'oven') {
    // Glow behind the oven.
    ctx.fillStyle = COLORS.ovenGlow;
    ctx.beginPath();
    ctx.arc(box.x + box.w / 2, box.y + box.h / 2, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.ovenBody;
    roundRect(ctx, box.x, box.y, box.w, box.h, 8);
    ctx.fill();
    ctx.fillStyle = COLORS.ovenDoor;
    roundRect(ctx, box.x + 14, box.y + 34, box.w - 28, box.h - 48, 6);
    ctx.fill();
    // Fire in the door window.
    ctx.fillStyle = COLORS.ovenFire;
    const flick = Math.sin(runTime * 9 + ob.phase) * 4;
    ctx.beginPath();
    ctx.ellipse(box.x + box.w / 2, box.y + 66 + flick, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.ellipse(box.x + box.w / 2, box.y + 70, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Chimney.
    ctx.fillStyle = COLORS.ovenBody;
    ctx.fillRect(box.x + box.w - 34, box.y - 26, 22, 26);
    text(ctx, 'OVEN', box.x + box.w / 2, box.y + 22, 20, '#ffffff', 'center');
  } else if (ob.kind === 'hay') {
    ctx.fillStyle = COLORS.hay;
    ctx.beginPath();
    ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.hayDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2 - 10, box.h / 2 - 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2 - 22, box.h / 2 - 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'snare') {
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(box.x + box.w / 2, GROUND_Y - 6, box.w / 2, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#c9a13a';
    ctx.beginPath();
    ctx.arc(box.x + box.w / 2, GROUND_Y - 12, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'SNARE', box.x + box.w / 2, GROUND_Y - 26, 14, '#ffd76a', 'center');
  } else if (ob.kind === 'knife') {
    // Branch, rope and the swinging blade.
    const topX = box.x + 8;
    ctx.strokeStyle = COLORS.treeTrunk;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(topX - 70, 108);
    ctx.lineTo(topX + 60, 150);
    ctx.stroke();
    ctx.strokeStyle = COLORS.knifeRope;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(topX, 150);
    ctx.lineTo(box.x + 8, box.y + 40);
    ctx.stroke();
    ctx.fillStyle = COLORS.knifeHandle;
    ctx.fillRect(box.x - 2, box.y + 30, 20, 26);
    ctx.fillStyle = COLORS.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(box.x, box.y + 56);
    ctx.lineTo(box.x + 16, box.y + 56);
    ctx.lineTo(box.x + 8, box.y + box.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(box.x + 3, box.y + 60);
    ctx.lineTo(box.x + 8, box.y + 60);
    ctx.lineTo(box.x + 6, box.y + box.h - 30);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCorn(ctx, x, y, runTime) {
  const bob = Math.sin(runTime * 5 + x * 0.01) * 3;
  ctx.fillStyle = COLORS.cornHusk;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 12 + bob);
  ctx.lineTo(x, y - 8 + bob);
  ctx.lineTo(x + 12, y + 12 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.corn;
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.fillRect(x - 6, y - 8 + bob, 3, 16);
  ctx.fillRect(x + 2, y - 8 + bob, 3, 16);
}

function drawFeather(ctx, x, y, runTime) {
  const bob = Math.sin(runTime * 4 + x * 0.01) * 5;
  ctx.fillStyle = 'rgba(255, 210, 62, 0.3)';
  ctx.beginPath();
  ctx.arc(x, y + bob, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.featherGold;
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 8, 18, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8923f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 16 + bob);
  ctx.lineTo(x + 8, y + 18 + bob);
  ctx.stroke();
}

// --- HUD and screens --------------------------------------------------------

function drawLives(ctx, x, y, lives) {
  for (let i = 0; i < 3; i += 1) {
    const cx = x + i * 34;
    ctx.fillStyle = i < lives ? COLORS.danger : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(cx, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 12, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 9, y + 2);
    ctx.lineTo(cx + 23, y + 2);
    ctx.lineTo(cx + 7, y + 20);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawHUD(ctx, w, input) {
  panel(ctx, 16, 14, 470, 64);
  text(ctx, `SCORE ${w.score}`, 32, 40, 26, COLORS.hudText);
  text(ctx, `${Math.floor(w.distanceM)} / ${GOAL_METRES} m`, 32, 66, 20, COLORS.hudAccent);
  // Progress bar to the forest.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 250, 46, 210, 14, 7);
  ctx.fill();
  ctx.fillStyle = COLORS.safe;
  const frac = Math.min(1, w.distanceM / GOAL_METRES);
  roundRect(ctx, 250, 46, 210 * frac, 14, 7);
  ctx.fill();

  panel(ctx, CANVAS_W - 236, 14, 220, 64);
  text(ctx, 'LIVES', CANVAS_W - 220, 40, 18, COLORS.hudText);
  drawLives(ctx, CANVAS_W - 220, 56, w.lives);

  // Farmer closing in?
  if (w.farmerGap < 90 && w.status === 'playing') {
    const blink = Math.floor(w.runTime * 4) % 2 === 0;
    if (blink) text(ctx, 'THE FARMER IS CLOSE!', CANVAS_W / 2, 120, 30, COLORS.danger, 'center');
  }

  // Touch buttons (also clickable with the mouse).
  const jumpBtn = { x: CANVAS_W - 150, y: CANVAS_H - 96, w: 130, h: 72 };
  const slideBtn = { x: CANVAS_W - 300, y: CANVAS_H - 96, w: 130, h: 72 };
  const muteBtn = { x: CANVAS_W - 52, y: 92, w: 36, h: 36 };
  if (input) {
    input.buttons.jump = jumpBtn;
    input.buttons.slide = slideBtn;
    input.buttons.mute = muteBtn;
  }
  ctx.fillStyle = 'rgba(20, 12, 40, 0.6)';
  roundRect(ctx, jumpBtn.x, jumpBtn.y, jumpBtn.w, jumpBtn.h, 12);
  ctx.fill();
  roundRect(ctx, slideBtn.x, slideBtn.y, slideBtn.w, slideBtn.h, 12);
  ctx.fill();
  text(ctx, 'JUMP', jumpBtn.x + 65, jumpBtn.y + 46, 22, COLORS.hudText, 'center');
  text(ctx, 'SLIDE', slideBtn.x + 65, slideBtn.y + 46, 22, COLORS.hudText, 'center');
  ctx.fillStyle = 'rgba(20, 12, 40, 0.6)';
  roundRect(ctx, muteBtn.x, muteBtn.y, muteBtn.w, muteBtn.h, 8);
  ctx.fill();
  text(ctx, 'M', muteBtn.x + 18, muteBtn.y + 26, 20, COLORS.hudText, 'center');
}

function drawMenu(ctx, world, input) {
  ctx.fillStyle = 'rgba(20, 10, 40, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'TURKEY ESCAPE', CANVAS_W / 2, 150, 84, COLORS.title, 'center');
  text(ctx, "Don't be Thanksgiving dinner!", CANVAS_W / 2, 200, 30, COLORS.hudText, 'center');
  text(ctx, 'Run 600 m to the forest. Jump the ovens, slide under the knives,', CANVAS_W / 2, 260, 24, COLORS.hudText, 'center');
  text(ctx, 'grab the corn — and do not let the farmer catch you.', CANVAS_W / 2, 292, 24, COLORS.hudText, 'center');
  panel(ctx, CANVAS_W / 2 - 330, 330, 660, 118);
  text(ctx, 'KEYBOARD  ·  Up / Space / W jump  ·  Down / S slide  ·  P pause  ·  M mute', CANVAS_W / 2, 366, 20, COLORS.hudText, 'center');
  text(ctx, 'MOUSE  ·  Click to jump  ·  Hold SLIDE to duck  ·  Click the buttons', CANVAS_W / 2, 398, 20, COLORS.hudText, 'center');
  text(ctx, '3 stumbles and the farmer catches you. 600 m and you are free.', CANVAS_W / 2, 430, 20, COLORS.hudAccent, 'center');
  const btn = { x: CANVAS_W / 2 - 150, y: 490, w: 300, h: 74 };
  ctx.fillStyle = COLORS.hudAccent;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 14);
  ctx.fill();
  text(ctx, 'START RUNNING', CANVAS_W / 2, btn.y + 48, 28, '#3a2e00', 'center');
  if (input) input.buttons.start = btn;
  text(ctx, 'Press Enter or click START', CANVAS_W / 2, 606, 18, 'rgba(255,255,255,0.75)', 'center');
}

function drawOver(ctx, w, input) {
  ctx.fillStyle = 'rgba(20, 10, 40, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  if (w.outcome === 'escaped') {
    text(ctx, 'ESCAPED!', CANVAS_W / 2, 190, 84, COLORS.safe, 'center');
    text(ctx, 'You made it to the forest. No Thanksgiving dinner this year!', CANVAS_W / 2, 244, 28, COLORS.hudText, 'center');
  } else {
    text(ctx, 'CAUGHT!', CANVAS_W / 2, 190, 84, COLORS.danger, 'center');
    text(ctx, 'The farmer got you... better luck next Thanksgiving.', CANVAS_W / 2, 244, 28, COLORS.hudText, 'center');
  }
  panel(ctx, CANVAS_W / 2 - 210, 290, 420, 120);
  text(ctx, `SCORE  ${w.score}`, CANVAS_W / 2, 336, 32, COLORS.hudText, 'center');
  text(ctx, `DISTANCE  ${Math.floor(w.distanceM)} m  ·  ${w.outcome === 'escaped' ? 'GOAL REACHED' : 'GOAL 600 m'}`, CANVAS_W / 2, 376, 20, COLORS.hudAccent, 'center');
  const btn = { x: CANVAS_W / 2 - 150, y: 450, w: 300, h: 74 };
  ctx.fillStyle = COLORS.hudAccent;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 14);
  ctx.fill();
  text(ctx, 'PLAY AGAIN', CANVAS_W / 2, btn.y + 48, 28, '#3a2e00', 'center');
  if (input) input.buttons.again = btn;
  text(ctx, 'Press Enter or click PLAY AGAIN', CANVAS_W / 2, 566, 18, 'rgba(255,255,255,0.75)', 'center');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 10, 40, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'PAUSED', CANVAS_W / 2, 330, 64, COLORS.hudText, 'center');
  text(ctx, 'Press P or click to keep running', CANVAS_W / 2, 380, 24, COLORS.hudAccent, 'center');
}

// --- main draw --------------------------------------------------------------

export function drawGame(ctx, game, input, runTime) {
  const w = game.world;
  ctx.save();
  if (w.shake > 0) {
    const s = w.shake * 22;
    ctx.translate((Math.sin(runTime * 61) * s) | 0, (Math.cos(runTime * 57) * s) | 0);
  }
  drawBackground(ctx, w);

  const t = w.turkey;
  const turkeyGroundY = GROUND_Y - t.y;
  const farmerX = TURKEY_X - w.farmerGap - 46;
  drawFarmer(ctx, farmerX, runTime, w.farmerGap < 90);

  for (const c of w.corns) drawCorn(ctx, c.screenX ?? 0, c.y, runTime);
  for (const f of w.feathers) drawFeather(ctx, f.screenX ?? 0, f.y, runTime);
  for (const ob of w.obstacles) drawObstacle(ctx, ob, runTime);

  drawTurkey(ctx, TURKEY_X, turkeyGroundY, runTime, {
    sliding: t.sliding,
    airborne: !t.onGround,
    flash: w.grace > 0,
  });

  if (w.flash > 0) {
    ctx.fillStyle = `rgba(255, 210, 62, ${w.flash * 0.5})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  ctx.restore();

  if (w.status === 'playing' || w.status === 'paused') drawHUD(ctx, w, input);
  if (w.status === 'menu') drawMenu(ctx, w, input);
  if (w.status === 'over') drawOver(ctx, w, input);
  if (w.status === 'paused') drawPaused(ctx);
}
