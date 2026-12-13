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
  const held = Object.create(null);
  const pressed = Object.create(null);
  const code = (e) => e.code;

  function onKeyDown(e) {
    if (e.repeat) return;
    held[code(e)] = true;
    pressed[code(e)] = true;
  }
  function onKeyUp(e) {
    held[code(e)] = false;
  }
  function onMouse(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', (e) => { pressed.mouse = true; held.mouse = true; onMouse(e); });
  canvas.addEventListener('mouseup', () => { held.mouse = false; });
  canvas.addEventListener('mousemove', (e) => { const p = onMouse(e); pressed.mouseX = p.x; pressed.mouseY = p.y; });

  return {
    down(code) { return !!held[code]; },
    justPressed(code) { return !!pressed[code]; },
    mouseDown() { return !!held.mouse; },
    mouseJustPressed() { return !!pressed.mouse; },
    mouseX() { return pressed.mouseX ?? 640; },
    mouseY() { return pressed.mouseY ?? 360; },
    endFrame() { for (const k of Object.keys(pressed)) delete pressed[k]; },
  };
}
