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

export function createInput(canvas) {
  const pressed = new Set();
  const justPressed = new Set();
  const codeFor = (e) => e.code || String(e.key);

  function onKeyDown(e) {
    const code = codeFor(e);
    if (pressed.has(code)) return;
    pressed.add(code);
    justPressed.add(code);
    if (CAST.has(code) || REEL.has(code) || code === 'Space') e.preventDefault();
  }
  function onKeyUp(e) {
    pressed.delete(codeFor(e));
  }

  canvas.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('keyup', onKeyUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const held = {
    cast: () => pressed.has('Space') || pressed.has('KeyC'),
    reel: () => REEL.has([...pressed][0]),
  };

  return {
    held,
    actions() {
      let a = 0;
      if (justPressed.has('Space') || justPressed.has('KeyC')) a |= ACTION_CAST;
      if (justPressed.has('KeyR') || justPressed.has('ArrowUp') || justPressed.has('KeyW')) a |= ACTION_REEL;
      if (justPressed.has('KeyB')) a |= ACTION_SHOP;
      if (justPressed.has('KeyU')) a |= ACTION_UPGRADE;
      if (justPressed.has('Enter')) a |= ACTION_START;
      if (justPressed.has('KeyN')) a |= ACTION_RESTART;
      return a;
    },
    endFrame() { justPressed.clear(); },
  };
}
