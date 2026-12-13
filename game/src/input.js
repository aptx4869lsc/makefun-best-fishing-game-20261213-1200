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
  const onKey = (e, down_) => {
    const code = e.code;
    if (down_) down.add(code); else down.delete(code);
    if (down_ && !e.repeat) pressed.add(code);
  };
  addEventListener('keydown', (e) => { onKey(e, true); });
  addEventListener('keyup', (e) => { onKey(e, false); });
  return {
    down: () => down,
    pressed: () => pressed,
    consume(action) {
      const map = { [ACTION_CAST]: CAST, [ACTION_REEL]: REEL, [ACTION_SHOP]: SHOP, [ACTION_UPGRADE]: UPGRADE, [ACTION_START]: START, [ACTION_RESTART]: RESTART };
      const set = map[action];
      for (const code of set) if (pressed.has(code)) { pressed.delete(code); return true; }
      return false;
    },
    endFrame() { pressed.clear(); },
  };
}
