// Staged scenes for the screenshots in shots.json.
// Each scene puts the world into a real, reachable game state (the same entities,
// HUD values and panels a player sees) and names the screen the renderer should show,
// so a screenshot is a true render of the game and never a mock-up.

import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { KIND_CORN, KIND_FENCE, KIND_GOLDEN, KIND_HAY, KIND_KNIFE, KIND_OVEN } from './world.js';

export function stageShotScene(name, world) {
  const state = world.state;
  world.reset();
  world.setNextSpawn(99999);

  if (name === 'start') {
    state.score = 0;
    return { screen: SCREEN_TITLE, best: 0 };
  }

  if (name === 'play') {
    state.metres = 238;
    state.score = 640;
    state.cornEaten = 5;
    state.lives = 3;
    state.farmerGap = 118;
    state.message = 'Corn! +25';
    state.messageSeconds = 9;
    world.addEntity({ kind: KIND_OVEN, x: 760, y: 500, width: 92, height: 118, passed: false, wobble: 1.2 });
    world.addEntity({ kind: KIND_KNIFE, x: 1010, y: 492, width: 104, height: 30, passed: false, wobble: 0.4 });
    world.addEntity({ kind: KIND_CORN, x: 620, y: 574, width: 34, height: 34, passed: true, wobble: 0 });
    world.addEntity({ kind: KIND_HAY, x: 430, y: 566, width: 84, height: 52, passed: false, wobble: 0 });
    return { screen: SCREEN_PLAY, best: 1240 };
  }

  if (name === 'kitchen') {
    state.metres = 864;
    state.score = 1980;
    state.cornEaten = 11;
    state.lives = 2;
    state.farmerGap = 74;
    state.message = 'Nearly carved!';
    state.messageSeconds = 9;
    world.addEntity({ kind: KIND_OVEN, x: 690, y: 500, width: 92, height: 118, passed: false, wobble: 2.4 });
    world.addEntity({ kind: KIND_OVEN, x: 1080, y: 500, width: 92, height: 118, passed: false, wobble: 0.8 });
    world.addEntity({ kind: KIND_KNIFE, x: 520, y: 492, width: 104, height: 30, passed: false, wobble: 1.7 });
    world.addEntity({ kind: KIND_GOLDEN, x: 900, y: 574, width: 34, height: 34, passed: true, wobble: 0 });
    world.addEntity({ kind: KIND_FENCE, x: 180, y: 552, width: 96, height: 66, passed: true, wobble: 0 });
    return { screen: SCREEN_PLAY, best: 2410 };
  }

  if (name === 'escaped') {
    state.metres = 1800;
    state.score = 4310;
    state.cornEaten = 17;
    state.lives = 2;
    state.farmerGap = 190;
    state.finished = 'escaped';
    return { screen: SCREEN_ESCAPED, best: 4310 };
  }

  if (name === 'caught') {
    state.metres = 512;
    state.score = 1130;
    state.cornEaten = 7;
    state.lives = 0;
    state.farmerGap = 30;
    state.finished = 'caught';
    world.addEntity({ kind: KIND_OVEN, x: 820, y: 500, width: 92, height: 118, passed: false, wobble: 0.5 });
    return { screen: SCREEN_CAUGHT, best: 1980 };
  }

  return { screen: SCREEN_TITLE, best: 0 };
}
