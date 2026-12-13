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

const input = createInput(canvas);
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world, 0);
} else {
  let last = performance.now();
  let acc = 0;
  const status = document.getElementById('status');
  const loop = (now) => {
    acc += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (acc >= STEP) {
      step(world, input, STEP);
      endFrame(input);
      acc -= STEP;
    }
    renderer.draw(world, now / 1000);
    status.textContent = world.statusText();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
