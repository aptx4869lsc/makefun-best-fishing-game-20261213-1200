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

  function onKey(e) {
    const code = e.code;
    if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;
    if (!down.has(code)) pressed.add(code);
    down.add(code);
  }
  function onKeyUp(e) { down.delete(e.code); }

  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);

  return {
    isDown(...codes) { return codes.some((c) => down.has(c)); },
    isPressed(...codes) { return codes.some((c) => pressed.has(c)); },
    endFrame() { pressed.clear(); },
    destroy() {
      removeEventListener('keydown', onKey);
      removeEventListener('keyup', onKeyUp);
    },
  };
}

export function actionOf(code) {
  if (CAST.has(code)) return ACTION_CAST;
  if (REEL.has(code)) return ACTION_REEL;
  if (SHOP.has(code)) return ACTION_SHOP;
  if (UPGRADE.has(code)) return ACTION_UPGRADE;
  if (START.has(code)) return ACTION_START;
  if (RESTART.has(code)) return ACTION_RESTART;
  return 0;
}
