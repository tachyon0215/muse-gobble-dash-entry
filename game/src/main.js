// Gobble Dash boot and loop: read input every frame, advance the world in fixed
// steps, paint the result, and move between title, play, paused, caught and escaped.
// ?seed=N fixes a run's random pattern; ?shot=start|play|kitchen|escaped stages a
// screenshot scene, paints it twice and sets window.__shotReady when it is done.

import { BEST_KEY, STEP_SECONDS } from './config.js';
import { createSeededRandom } from './random.js';
import { createWorld, EVENT_CAUGHT, EVENT_COLLECT, EVENT_ESCAPED, EVENT_GOBBLE, EVENT_HIT, EVENT_JUMP, stageForDistance } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSoundBank } from './audio.js';
import { stageShotScene } from './shots.js';

const MAX_FRAME_SECONDS = 0.25;
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const world = createWorld(createSeededRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSoundBank();

function readBestScore() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; }
  catch { return 0; }
}

function saveBestScore(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private mode: best lasts this visit */ }
}

function runShotScene(name) {
  const scene = stageShotScene(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.entities());
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBestScore();
  let accumulator = 0;
  let lastStamp = performance.now();

  function announce(message) { statusLine.textContent = message; }

  function beginRun() {
    sound.unlock();
    sound.gobble();
    world.reset();
    lastStageName = '';
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Running! Jump the ovens and fences, duck under the knives, reach the forest.');
  }

  function finishRun(kind) {
    if (world.state.score > best) { best = world.state.score; saveBestScore(best); }
    if (kind === 'caught') { screen = SCREEN_CAUGHT; sound.caught(); announce(`Caught at ${Math.floor(world.state.metres)} metres. Score ${world.state.score}.`); }
    else { screen = SCREEN_ESCAPED; sound.escaped(); announce(`Escaped! Score ${world.state.score}.`); }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) sound.toggleMute();
    if (actions & ACTION_CONFIRM) {
      sound.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) beginRun();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    } else if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
  }

  let lastStageName = '';

  function stepOnce() {
    if (screen === SCREEN_TITLE) return;
    const events = world.step(STEP_SECONDS, input);
    const stageName = stageForDistance(world.state.metres).name;
    if (stageName !== lastStageName) {
      if (lastStageName) {
        world.state.message = stageName + '!';
        world.state.messageSeconds = 1.6;
        announce('Now entering ' + stageName + '.');
      }
      lastStageName = stageName;
    }
    if (events & EVENT_JUMP) sound.jump();
    if (events & EVENT_GOBBLE) sound.gobble();
    if (events & EVENT_COLLECT) sound.collect(Boolean(events & 64));
    if (events & EVENT_HIT) { sound.hit(); announce(world.state.lives > 0 ? `Hit! ${world.state.lives} lives left.` : 'Hit!'); }
    if (events & EVENT_CAUGHT) finishRun('caught');
    else if (events & EVENT_ESCAPED) finishRun('escaped');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - lastStamp) / 1000, MAX_FRAME_SECONDS);
    lastStamp = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP_SECONDS && screen === SCREEN_PLAY) { stepOnce(); accumulator -= STEP_SECONDS; }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, world.entities());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });

  announce('Gobble Dash. Press Space or click to run.');
  requestAnimationFrame(frame);
}

if (shotName) runShotScene(shotName);
else runGame();
