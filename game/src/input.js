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

export function createInput(target) {
  const down = new Set();
  const pressed = new Set();
  const onKey = (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (CAST.has(e.code)) { if (!down.has(ACTION_CAST)) pressed.add(ACTION_CAST); down.add(ACTION_CAST); }
    if (REEL.has(e.code)) { if (!down.has(ACTION_REEL)) pressed.add(ACTION_REEL); down.add(ACTION_REEL); }
    if (SHOP.has(e.code)) { if (!down.has(ACTION_SHOP)) pressed.add(ACTION_SHOP); down.add(ACTION_SHOP); }
    if (UPGRADE.has(e.code)) { if (!down.has(ACTION_UPGRADE)) pressed.add(ACTION_UPGRADE); down.add(ACTION_UPGRADE); }
    if (START.has(e.code)) { if (!down.has(ACTION_START)) pressed.add(ACTION_START); down.add(ACTION_START); }
    if (RESTART.has(e.code)) { if (!down.has(ACTION_RESTART)) pressed.add(ACTION_RESTART); down.add(ACTION_RESTART); }
  };
  const onKeyUp = (e) => {
    if (CAST.has(e.code)) down.delete(ACTION_CAST);
    if (REEL.has(e.code)) down.delete(ACTION_REEL);
    if (SHOP.has(e.code)) down.delete(ACTION_SHOP);
    if (UPGRADE.has(e.code)) down.delete(ACTION_UPGRADE);
    if (START.has(e.code)) down.delete(ACTION_START);
    if (RESTART.has(e.code)) down.delete(ACTION_RESTART);
  };
  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKeyUp);
  return {
    down: () => down,
    pressed: () => pressed,
    endFrame() { pressed.clear(); },
    dispose() { target.removeEventListener('keydown', onKey); target.removeEventListener('keyup', onKeyUp); },
  };
}
