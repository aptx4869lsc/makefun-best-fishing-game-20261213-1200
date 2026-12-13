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
  const down = new Set();
  const pressed = new Set();
  const state = { actions: 0 };

  function onKey(e) {
    const code = e.code;
    if (code === 'Tab' || code === 'Space') e.preventDefault();
    if (!down.has(code)) pressed.add(code);
    down.add(code);
  }
  function onKeyUp(e) {
    down.delete(e.code);
  }

  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);

  return {
    state,
    poll() {
      let a = 0;
      if (pressed.has('Enter') || down.has('Enter')) a |= ACTION_START;
      if (pressed.has('KeyN')) a |= ACTION_RESTART;
      if (CAST.has('Space') && down.has('Space') || CAST.has('KeyC') && down.has('KeyC')) a |= ACTION_CAST;
      if (REEL.has('KeyR') && down.has('KeyR') || REEL.has('ArrowUp') && down.has('ArrowUp') || REEL.has('KeyW') && down.has('KeyW')) a |= ACTION_REEL;
      if (SHOP.has('KeyB') && down.has('KeyB')) a |= ACTION_SHOP;
      if (UPGRADE.has('KeyU') && down.has('KeyU')) a |= ACTION_UPGRADE;
      state.actions = a;
      pressed.clear();
      return a;
    },
    dispose() {
      removeEventListener('keydown', onKey);
      removeEventListener('keyup', onKeyUp);
    },
  };
}
