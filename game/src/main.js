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

const world = createWorld(seed);
const input = createInput(canvas);
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
} else if (!params.has('autoplay')) {
  world.state = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    step(world, input, dt);
    endFrame(input);
  }
  render.draw();
  const status = document.getElementById('status');
  if (status) status.textContent = `day ${world.day} money ${world.money}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
