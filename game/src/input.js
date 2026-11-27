// Keyboard and pointer controls for Gobble Dash.
// Held state drives jumping and ducking; one-shot presses (confirm, pause, mute)
// are queued as flags and consumed exactly once by the game loop.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const JUMP_CODES = new Set(['ArrowUp', 'KeyW', 'Space']);
const DUCK_CODES = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_CODES = new Set(['Space', 'Enter']);
const PAUSE_CODES = new Set(['KeyP', 'Escape']);
const MUTE_CODES = new Set(['KeyM']);

export function createInput(canvas) {
  let jumping = false;
  let ducking = false;
  let queuedActions = 0;
  let pointerHeld = false;

  window.addEventListener('keydown', (event) => {
    if (JUMP_CODES.has(event.code)) {
      jumping = true;
      if (CONFIRM_CODES.has(event.code) && !event.repeat) queuedActions |= ACTION_CONFIRM;
    } else if (DUCK_CODES.has(event.code)) {
      ducking = true;
    } else if (event.code === 'Enter') {
      if (!event.repeat) queuedActions |= ACTION_CONFIRM;
    } else if (PAUSE_CODES.has(event.code)) {
      if (!event.repeat) queuedActions |= ACTION_PAUSE;
    } else if (MUTE_CODES.has(event.code)) {
      if (!event.repeat) queuedActions |= ACTION_MUTE;
    } else {
      return;
    }
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    if (JUMP_CODES.has(event.code)) jumping = false;
    if (DUCK_CODES.has(event.code)) ducking = false;
  });

  window.addEventListener('blur', () => {
    jumping = false;
    ducking = false;
    pointerHeld = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    pointerHeld = true;
    queuedActions |= ACTION_CONFIRM;
    // A tap on the upper half jumps; a tap on the lower half ducks while held.
    canvas.dataset.pointerZone = event.clientY > window.innerHeight / 2 ? 'low' : 'high';
  });
  window.addEventListener('pointerup', () => { pointerHeld = false; });
  window.addEventListener('pointercancel', () => { pointerHeld = false; });

  return {
    jumpHeld() { return jumping || (pointerHeld && canvas.dataset.pointerZone !== 'low'); },
    duckHeld() { return ducking || (pointerHeld && canvas.dataset.pointerZone === 'low'); },
    takeActions() {
      const taken = queuedActions;
      queuedActions = 0;
      return taken;
    },
  };
}
