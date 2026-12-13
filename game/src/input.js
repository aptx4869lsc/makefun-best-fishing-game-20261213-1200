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
  const down = new Set();
  const onKey = (e) => {
    if (e.repeat) return;
    down.add(e.code);
    const all = [CAST, REEL, SHOP, UPGRADE, START, RESTART];
    for (const s of all) if (s.has(e.code)) pressed.add([ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART][all.indexOf(s)]);
  };
  addEventListener('keydown', onKey);
  addEventListener('keyup', (e) => down.delete(e.code));
  return {
    pressed: () => pressed,
    endFrame: () => pressed.clear(),
    isDown: (code) => down.has(code),
  };
}
