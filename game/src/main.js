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
const seedParam = Number(params.get('seed') ?? 1);

const input = createInput(canvas);
const world = createWorld(seedParam);
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seedParam);
} else {
  world.state = 'title';
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    step(world, input, STEP);
    endFrame(input);
    acc -= STEP;
  }
  renderer.draw(world, input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
