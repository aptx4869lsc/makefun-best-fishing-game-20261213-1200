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

  function onKeyUp(e) { down.delete(e.code); }

  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);

  return {
    state,
    endFrame() { pressed.clear(); },
    isDown(code) { return down.has(code); },
    isPressed(code) { return pressed.has(code); },
    consume(action) {
      let out = false;
      if (action === ACTION_CAST && (pressed.has('Space') || pressed.has('KeyC'))) out = true;
      if (action === ACTION_REEL && (pressed.has('KeyR') || pressed.has('ArrowUp') || pressed.has('KeyW'))) out = true;
      if (action === ACTION_SHOP && pressed.has('KeyB')) out = true;
      if (action === ACTION_UPGRADE && pressed.has('KeyU')) out = true;
      if (action === ACTION_START && pressed.has('Enter')) out = true;
      if (action === ACTION_RESTART && pressed.has('KeyR') && e_shift) out = true;
      return out;
    },
  };
}

let e_shift = false;
addEventListener('keydown', (e) => { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') e_shift = true; });
addEventListener('keyup', (e) => { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') e_shift = false; });
