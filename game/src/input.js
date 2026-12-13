export const ACTION_CAST = 1;
export const ACTION_REEL = 2;
export const ACTION_SHOP = 4;
export const ACTION_UPGRADE = 8;
export const ACTION_START = 16;
export const ACTION_RESTART = 32;

const CAST = new Set(['Space', 'KeyC']);
const REEL = new Set(['KeyR', 'ArrowUp', 'KeyW']);
const SHOP = new Set(['KeyB']);
const UPGRADE = new Set(['KeyU']);
const START = new Set(['Enter']);
const RESTART = new Set(['KeyN']);

export function createInput() {
  const pressed = new Set();
  const once = new Set();

  function onKeyDown(event) {
    if (event.repeat) return;
    pressed.add(event.code);
    once.add(event.code);
    if (CAST.has(event.code) || REEL.has(event.code) || SHOP.has(event.code) ||
        UPGRADE.has(event.code) || START.has(event.code) || RESTART.has(event.code)) {
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    pressed.delete(event.code);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    down(code) { return pressed.has(code); },
    pressedActions() {
      const actions = [];
      if (once.has('Space') || once.has('KeyC')) actions.push(ACTION_CAST);
      if (once.has('KeyR') || once.has('ArrowUp') || once.has('KeyW')) actions.push(ACTION_REEL);
      if (once.has('KeyB')) actions.push(ACTION_SHOP);
      if (once.has('KeyU')) actions.push(ACTION_UPGRADE);
      if (once.has('Enter')) actions.push(ACTION_START);
      if (once.has('KeyN')) actions.push(ACTION_RESTART);
      once.clear();
      return actions;
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
