// Turkey Escape — shared tuning constants.
// One place for every number the world, the renderer and the HUD agree on,
// so a balance change never needs hunting through the game code.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The ground line the turkey runs on (pixels from the top of the canvas).
export const GROUND_Y = 600;

// The turkey stays at this screen x; the world scrolls past it.
export const TURKEY_X = 280;
export const TURKEY_W = 64;
export const TURKEY_H = 72;
export const TURKEY_SLIDE_H = 38;

// Jump physics: pixels and pixels per second. The apex (~224 px) and the
// air time (~0.83 s) leave a comfortable window above the tallest oven
// (122 px) even at top speed, so a well-timed jump always clears it.
export const GRAVITY = 2600;
export const JUMP_VELOCITY = -1080;

// Run speed in pixels per second; it grows with distance, up to the cap.
export const SPEED_START = 300;
export const SPEED_PER_METRE = 0.55;
export const SPEED_MAX = 560;

// One metre of escape distance is this many scrolled pixels.
export const PIXELS_PER_METRE = 8;
// Reach the forest gate at this distance to escape.
export const GOAL_METRES = 600;

// Lives: three stumbles and the farmer catches the turkey.
export const START_LIVES = 3;
// How far behind the turkey the farmer starts (pixels).
export const FARMER_GAP_START = 190;
// A stumble lets the farmer close in by this much.
export const FARMER_GAP_STUMBLE = 62;
// Each clean 100 m of running pushes him back this much.
export const FARMER_GAP_RECOVER = 14;

// Points.
export const POINTS_CORN = 10;
export const POINTS_FEATHER = 50;
export const POINTS_METRE = 1;

// Obstacle spacing in scrolled pixels (seeded, see world.js). The minimum
// leaves room for one full jump (0.75 s of air) even at top speed.
export const OBSTACLE_GAP_MIN = 460;
export const OBSTACLE_GAP_MAX = 640;

// Slide lasts this long at most (seconds); the player can stand up sooner.
export const SLIDE_MAX = 0.9;
// Brief invulnerability after a stumble, so one obstacle cannot eat two lives.
export const STUMBLE_GRACE = 1.1;

// The seeded run every screenshot and every deterministic test uses.
export const SHOT_SEED = 1;

// Palette: a farmyard at dusk, flat colours with strong contrast.
export const COLORS = {
  skyTop: '#2e1b52',
  skyMid: '#8a3a6b',
  skyLow: '#ff7e3d',
  sun: '#ffd76a',
  sunGlow: 'rgba(255, 190, 90, 0.35)',
  hillFar: '#5d3a6e',
  hillNear: '#43307a',
  ground: '#6e4a26',
  grass: '#4c7a2e',
  grassDark: '#3c6124',
  fence: '#8a5a2e',
  barn: '#a33327',
  barnRoof: '#6e2018',
  barnDoor: '#5d1a12',
  tree: '#2e5d23',
  treeTrunk: '#5a3a1e',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b421e',
  turkeyHead: '#c98a4b',
  turkeyBeak: '#e8a13a',
  turkeyWattle: '#c93a3a',
  turkeyFeather: '#a06a35',
  turkeyFeatherTip: '#d8b25a',
  turkeyLeg: '#e8a13a',
  farmerHat: '#3a2e1e',
  farmerShirt: '#3f6db3',
  farmerApron: '#e8e0cc',
  farmerSkin: '#e8b98a',
  farmerPants: '#4a3a28',
  ovenBody: '#5a5a60',
  ovenDoor: '#2b2b30',
  ovenFire: '#ff9a2e',
  ovenGlow: 'rgba(255, 120, 30, 0.45)',
  knifeBlade: '#cfd6dd',
  knifeHandle: '#4a2e1e',
  knifeRope: '#8a6a3a',
  hay: '#d8b25a',
  hayDark: '#b8923f',
  corn: '#ffd23e',
  cornHusk: '#5da53a',
  featherGold: '#ffd23e',
  hudPanel: 'rgba(20, 12, 40, 0.62)',
  hudText: '#ffffff',
  hudAccent: '#ffd23e',
  title: '#ffd76a',
  danger: '#ff5a3a',
  safe: '#7be382',
};
