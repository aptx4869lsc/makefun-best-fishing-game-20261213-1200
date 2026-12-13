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
  const justPressed = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    const code = e.code;
    if (CAST.has(code) || REEL.has(code) || SHOP.has(code) || UPGRADE.has(code) || START.has(code) || RESTART.has(code)) {
      e.preventDefault();
    }
    if (!pressed.has(code)) justPressed.add(code);
    pressed.add(code);
  };
  const onKeyUp = (e) => pressed.delete(e.code);
  const onBlur = () => pressed.clear();
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  addEventListener('blur', onBlur);
  return {
    down(code) { return pressed.has(code); },
    hit(code) { return justPressed.has(code); },
    endFrame() { justPressed.clear(); },
  };
}

export function actionFor(code) {
  if (CAST.has(code)) return ACTION_CAST;
  if (REEL.has(code)) return ACTION_REEL;
  if (SHOP.has(code)) return ACTION_SHOP;
  if (UPGRADE.has(code)) return ACTION_UPGRADE;
  if (START.has(code)) return ACTION_START;
  if (RESTART.has(code)) return ACTION_RESTART;
  return 0;
}
