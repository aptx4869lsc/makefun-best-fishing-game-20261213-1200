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
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const input = createInput(window);
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world);
  document.getElementById('status').textContent = renderer.statusText(world);
  return;
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    step(world, input.down(), input.pressed());
    endFrame(input);
    acc -= STEP;
  }
  renderer.draw(world);
  document.getElementById('status').textContent = renderer.statusText(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
