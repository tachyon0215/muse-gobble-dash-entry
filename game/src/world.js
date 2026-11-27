// Gobble Dash world: the running simulation, with no drawing in it.
// The turkey runs in place while the farm scrolls past; obstacles and corn are
// spawned ahead by distance, the farmer's gap widens when the turkey runs clean
// and snaps shut when it clips something, and reaching the gate wins the run.

import { FARMER, FREEDOM_METRES, OBSTACLES, PICKUPS, RUN, STAGE, STAGES, TURKEY } from './config.js';
import { pickWeighted, randomBetween } from './random.js';

export const EVENT_JUMP = 1;
export const EVENT_COLLECT = 2;
export const EVENT_HIT = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_GOBBLE = 32;

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_HAY = 'hay';
export const KIND_FENCE = 'fence';
export const KIND_CORN = 'corn';
export const KIND_GOLDEN = 'golden-corn';

const OBSTACLE_BOXES = {
  [KIND_OVEN]: { width: 92, height: 118 },
  [KIND_KNIFE]: { width: 104, height: 30 },
  [KIND_HAY]: { width: 84, height: 52 },
  [KIND_FENCE]: { width: 96, height: 66 },
};

export function stageForDistance(metres) {
  for (const stage of STAGES) if (metres < stage.until) return stage;
  return STAGES[STAGES.length - 1];
}

export function createWorld(random) {
  const state = {
    metres: 0,
    score: 0,
    lives: RUN.startLives,
    cornEaten: 0,
    farmerGap: FARMER.startGap,
    turkeyY: STAGE.groundY - TURKEY.height,
    turkeyVelocityY: 0,
    onGround: true,
    coyote: 0,
    ducking: false,
    invulnerable: 0,
    runSeconds: 0,
    legPhase: 0,
    finished: null,
    message: '',
    messageSeconds: 0,
  };
  let entities = [];
  let nextSpawnAt = OBSTACLES.firstSpawnAt;
  let nextCornAt = 55;
  let jumpWasHeld = false;

  function turkeyBox() {
    const height = state.ducking && state.onGround ? TURKEY.duckHeight : TURKEY.height;
    return { x: TURKEY.x, y: STAGE.groundY - height, width: TURKEY.width, height };
  }

  function spawnObstacle() {
    const stageIndex = STAGES.indexOf(stageForDistance(state.metres));
    const kind = pickWeighted(random, [
      { value: KIND_HAY, weight: 30 },
      { value: KIND_FENCE, weight: 26 },
      { value: KIND_OVEN, weight: stageIndex === 0 ? 14 : 30 },
      { value: KIND_KNIFE, weight: stageIndex === 0 ? 12 : 26 },
    ]);
    const box = OBSTACLE_BOXES[kind];
    const y = kind === KIND_KNIFE
      ? STAGE.groundY - OBSTACLES.knifeAltitude - box.height
      : STAGE.groundY - box.height;
    entities.push({ kind, x: STAGE.width + 60, y, width: box.width, height: box.height, passed: false, wobble: random() * 6.28 });
    const gap = randomBetween(random, OBSTACLES.gapMinMetres, OBSTACLES.gapMaxMetres)
      * (1 - Math.min(0.28, state.metres / FREEDOM_METRES * 0.28));
    nextSpawnAt = state.metres + gap;
  }

  function spawnCorn() {
    const golden = random() < 0.22;
    const airborne = random() < 0.45;
    entities.push({
      kind: golden ? KIND_GOLDEN : KIND_CORN,
      x: STAGE.width + 60,
      y: airborne ? STAGE.groundY - 150 : STAGE.groundY - 44,
      width: 34, height: 34, passed: true, wobble: random() * 6.28,
    });
    nextCornAt = state.metres + randomBetween(random, 40, 95);
  }

  function reset() {
    state.metres = 0;
    state.score = 0;
    state.lives = RUN.startLives;
    state.cornEaten = 0;
    state.farmerGap = FARMER.startGap;
    state.turkeyY = STAGE.groundY - TURKEY.height;
    state.turkeyVelocityY = 0;
    state.onGround = true;
    state.coyote = 0;
    state.ducking = false;
    state.invulnerable = 0;
    state.runSeconds = 0;
    state.legPhase = 0;
    state.finished = null;
    state.message = '';
    state.messageSeconds = 0;
    entities = [];
    nextSpawnAt = OBSTACLES.firstSpawnAt;
    nextCornAt = 55;
    jumpWasHeld = false;
  }

  function step(dt, input) {
    if (state.finished) return 0;
    let events = 0;
    state.runSeconds += dt;
    const speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.metres * RUN.speedPerMetre);
    const travel = speed * dt;
    state.metres += travel / RUN.pixelsPerMetre;
    state.score += Math.round(travel / RUN.pixelsPerMetre * 2);
    state.legPhase += dt * (6 + speed / 55);
    if (state.messageSeconds > 0) state.messageSeconds -= dt;
    if (state.invulnerable > 0) state.invulnerable -= dt;

    // Farmer pressure: clean running slowly opens the gap again.
    state.farmerGap = Math.min(FARMER.startGap + 60, state.farmerGap + FARMER.recoverPerSecond * dt);

    // Jumping uses a fresh press plus a short coyote window, so a late press still counts.
    const jumpHeld = input.jumpHeld();
    state.ducking = input.duckHeld() && state.onGround;
    if (state.onGround) state.coyote = TURKEY.coyoteSeconds; else state.coyote -= dt;
    if (jumpHeld && !jumpWasHeld && state.coyote > 0 && !state.ducking) {
      state.turkeyVelocityY = TURKEY.jumpVelocity;
      state.onGround = false;
      state.coyote = 0;
      events |= EVENT_JUMP;
      if (random() < 0.3) events |= EVENT_GOBBLE;
    }
    jumpWasHeld = jumpHeld;
    if (!state.onGround) {
      state.turkeyVelocityY += TURKEY.gravity * dt * (jumpHeld ? 0.82 : 1.25);
      state.turkeyY += state.turkeyVelocityY * dt;
      const floorY = STAGE.groundY - TURKEY.height;
      if (state.turkeyY >= floorY) {
        state.turkeyY = floorY;
        state.turkeyVelocityY = 0;
        state.onGround = true;
      }
    }

    if (state.metres >= nextSpawnAt && state.metres < FREEDOM_METRES - 70) spawnObstacle();
    if (state.metres >= nextCornAt && state.metres < FREEDOM_METRES - 40) spawnCorn();

    const box = turkeyBox();
    const effectiveBox = state.onGround && !state.ducking
      ? { x: box.x, y: state.turkeyY, width: box.width, height: TURKEY.height }
      : box;
    for (const entity of entities) {
      entity.x -= travel;
      entity.wobble += dt * 3;
      const overlaps = effectiveBox.x < entity.x + entity.width - 10
        && effectiveBox.x + effectiveBox.width - 8 > entity.x + 8
        && effectiveBox.y < entity.y + entity.height - 6
        && effectiveBox.y + effectiveBox.height > entity.y + 6;
      if (!overlaps) {
        if (!entity.passed && entity.x + entity.width < effectiveBox.x && entity.kind !== KIND_CORN && entity.kind !== KIND_GOLDEN) {
          entity.passed = true;
          state.score += 10;
        }
        continue;
      }
      if (entity.kind === KIND_CORN || entity.kind === KIND_GOLDEN) {
        const golden = entity.kind === KIND_GOLDEN;
        state.score += golden ? PICKUPS.goldenPoints : PICKUPS.cornPoints;
        state.cornEaten += 1;
        state.farmerGap = Math.min(FARMER.startGap + 60, state.farmerGap + PICKUPS.gapBonus);
        state.message = golden ? 'Golden corn! +75' : 'Corn! +25';
        state.messageSeconds = 1.1;
        entity.x = -9999;
        events |= EVENT_COLLECT | (golden ? 64 : 0);
      } else if (state.invulnerable <= 0) {
        state.lives -= 1;
        state.invulnerable = TURKEY.invulnerableSeconds;
        state.farmerGap -= entity.kind === KIND_KNIFE ? FARMER.stumblePenalty : FARMER.hitPenalty;
        state.message = entity.kind === KIND_OVEN ? 'Ouch — hot oven!'
          : entity.kind === KIND_KNIFE ? 'Nearly carved!'
          : 'Tripped!';
        state.messageSeconds = 1.3;
        entity.x = -9999;
        events |= EVENT_HIT;
        if (state.lives <= 0 || state.farmerGap <= FARMER.caughtGap) {
          state.finished = 'caught';
          events |= EVENT_CAUGHT;
        }
      }
    }
    entities = entities.filter((entity) => entity.x + entity.width > -80);

    if (state.farmerGap <= FARMER.caughtGap && !state.finished) {
      state.finished = 'caught';
      events |= EVENT_CAUGHT;
    }
    if (state.metres >= FREEDOM_METRES && !state.finished) {
      state.finished = 'escaped';
      state.score += 500;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  return {
    state,
    reset,
    step,
    entities() { return entities; },
    addEntity(entity) { entities.push(entity); },
    setNextSpawn(metres) { nextSpawnAt = metres; nextCornAt = metres + 400; },
    speedNow() { return Math.min(RUN.maxSpeed, RUN.startSpeed + state.metres * RUN.speedPerMetre); },
  };
}
