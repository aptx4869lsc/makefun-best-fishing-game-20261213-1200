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
  const state = { actions: 0, mouse: { x: 640, y: 360 } };
  const onKeyDown = (e) => {
    if (CAST.has(e.code)) state.actions |= ACTION_CAST;
    if (REEL.has(e.code)) state.actions |= ACTION_REEL;
    if (SHOP.has(e.code)) state.actions |= ACTION_SHOP;
    if (UPGRADE.has(e.code)) state.actions |= ACTION_UPGRADE;
    if (START.has(e.code)) state.actions |= ACTION_START;
    if (RESTART.has(e.code)) state.actions |= ACTION_RESTART;
  };
  const onMouseMove = (e) => {
    const rect = target.getBoundingClientRect();
    state.mouse.x = ((e.clientX - rect.left) / rect.width) * 1280;
    state.mouse.y = ((e.clientY - rect.top) / rect.height) * 720;
  };
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('mousemove', onMouseMove);
  return {
    state,
    consume() { const a = state.actions; state.actions = 0; return a; },
    dispose() { target.removeEventListener('keydown', onKeyDown); target.removeEventListener('mousemove', onMouseMove); },
  };
}
