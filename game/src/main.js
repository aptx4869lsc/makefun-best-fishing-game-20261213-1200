import { createInput, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, step, startDay, nextDay } from './world.js';
import { FIELD, STEP } from './config.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const world = createWorld(seed);
const input = createInput();
const renderer = createRenderer(canvas);

if (shot) stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  step(world, input, dt);
  nextDay(world, input);
  renderer.draw(world);
  endFrame(input);
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world);
} else {
  requestAnimationFrame(frame);
}
