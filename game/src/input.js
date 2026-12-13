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
  const onKeyDown = (e) => {
    if (!e.repeat) pressed.add(e.code);
    down.add(e.code);
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  };
  const onKeyUp = (e) => down.delete(e.code);
  const onBlur = () => down.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  const mouse = { x: 0, y: 0, down: false };
  const onMouseMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  const onMouseDown = (e) => { mouse.down = true; pressed.add('MouseLeft'); };
  const onMouseUp = () => { mouse.down = false; };
  canvasMouse();
  function canvasMouse() {
    const c = document.getElementById('game');
    c.addEventListener('mousemove', onMouseMove);
    c.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
  }
  return {
    down, pressed, mouse,
    isDown: (codes) => codes.some((c) => down.has(c)),
    wasPressed: (codes) => codes.some((c) => pressed.has(c)),
    endFrame: () => pressed.clear(),
  };
}

export function actionOf(input, map) {
  if (input.wasPressed(map)) return true;
  return false;
}
