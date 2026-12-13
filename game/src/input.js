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
const RESTART = new Set(['KeyP']);

export function createInput(target) {
  const state = { actions: 0, down: new Set() };
  const onKeyDown = (e) => {
    if (CAST.has(e.code)) state.actions |= ACTION_CAST;
    if (REEL.has(e.code)) state.actions |= ACTION_REEL;
    if (SHOP.has(e.code)) state.actions |= ACTION_SHOP;
    if (UPGRADE.has(e.code)) state.actions |= ACTION_UPGRADE;
    if (START.has(e.code)) state.actions |= ACTION_START;
    if (RESTART.has(e.code)) state.actions |= ACTION_RESTART;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
    state.down.add(e.code);
  };
  const onKeyUp = (e) => { state.down.delete(e.code); };
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  return {
    state,
    endFrame() { state.actions = 0; },
    dispose() { target.removeEventListener('keydown', onKeyDown); target.removeEventListener('keyup', onKeyUp); },
  };
}
