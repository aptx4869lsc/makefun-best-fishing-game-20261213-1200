import { createInput, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, step } from './world.js';
import { FIELD, STEP } from './config.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const shotSeed = Number(params.get('seed') ?? 1);

const input = createInput();
const world = createWorld(shotSeed);
const renderer = createRenderer(canvas);

if (shotMode) {
  stageShot(world, shotMode, shotSeed);
  renderer.draw(world);
  return;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const acts = 0
    | (input.wasPressed([['Space', 'KeyC']]) ? 1 : 0)
    | (input.isDown([['KeyR', 'ArrowUp', 'KeyW']]) ? 2 : 0)
    | (input.wasPressed([['KeyB']]) ? 4 : 0)
    | (input.wasPressed([['KeyU']]) ? 8 : 0)
    | (input.wasPressed([['Enter']]) ? 16 : 0)
    | (input.wasPressed([['KeyN']]) ? 32 : 0);
  step(world, dt, acts);
  renderer.draw(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
