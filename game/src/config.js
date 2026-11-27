// Gobble Dash tuning: every distance, speed and colour the game uses, in one place.
// The playfield is a fixed 1280x720 stage; the renderer letterboxes it to any window,
// so gameplay never depends on the size of the screen it happens to run on.

export const STAGE = { width: 1280, height: 720, groundY: 618, horizonY: 470 };

/** Fixed simulation step: sixty updates a second, whatever the display does. */
export const STEP_SECONDS = 1 / 60;

/** Metres the turkey must cover to reach the forest gate and freedom. */
export const FREEDOM_METRES = 1800;

export const TURKEY = {
  x: 252,
  width: 86,
  height: 64,
  duckHeight: 40,
  gravity: 2500,
  jumpVelocity: -1080,
  coyoteSeconds: 0.09,
  invulnerableSeconds: 1.6,
};

export const RUN = {
  startSpeed: 335,
  speedPerMetre: 0.115,
  maxSpeed: 560,
  pixelsPerMetre: 9,
  startLives: 3,
};

export const FARMER = {
  // Gap is measured in pixels of daylight between the farmer's hands and the turkey.
  startGap: 210,
  caughtGap: 26,
  dangerGap: 95,
  recoverPerSecond: 13,
  hitPenalty: 74,
  stumblePenalty: 46,
};

export const OBSTACLES = {
  firstSpawnMetres: 28,
  gapMinMetres: 34,
  gapMaxMetres: 62,
  knifeAltitude: 96,
};

export const PICKUPS = {
  cornPoints: 25,
  goldenPoints: 75,
  gapBonus: 16,
};

export const STAGES = [
  { until: 600, name: 'Sunnybrook Farmyard', sky: '#8ec9e8', skyLow: '#f7d774', ground: '#79a84b', dirt: '#8a6238' },
  { until: 1200, name: 'The Kitchen Yard', sky: '#e8905a', skyLow: '#f7b733', ground: '#6f8f3e', dirt: '#7a4b2a' },
  { until: 1801, name: 'Harvest Road to the Pines', sky: '#5d7fb8', skyLow: '#e88ca0', ground: '#4f7d3a', dirt: '#6b4a2f' },
];

export const PALETTE = {
  ink: '#2b1c10',
  cream: '#fff6df',
  panel: '#3a2415',
  panelEdge: '#ffb347',
  turkeyBody: '#8a5230',
  turkeyWing: '#6e3f22',
  turkeyTail: ['#b3541e', '#d2691e', '#e8a33c', '#8f6b1f', '#a0522d'],
  turkeyHead: '#dfe8f2',
  wattle: '#e5534b',
  beak: '#f2a81d',
  farmerCoat: '#3f6212',
  farmerHat: '#d9a441',
  farmerSkin: '#e8b08a',
  ovenBody: '#4b5563',
  ovenDoor: '#1f2937',
  ovenGlow: '#ff7b2f',
  knifeBlade: '#d7dde6',
  knifeHandle: '#7a4a26',
  hay: '#e8c33c',
  fence: '#a9805a',
  corn: '#f2c94c',
  cornHusk: '#4d9b47',
  heart: '#e5534b',
  white: '#ffffff',
};

export const FONT_STACK = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'gobble-dash.best-score';
