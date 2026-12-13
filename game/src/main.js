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
const shot = params.get('shot') || 'play';
const seed = Number(params.get('seed') || 1);

const input = createInput();
const world = createWorld(seed);
const render = createRenderer(canvas);

if (shot !== 'play') {
  stageShot(world, shot, seed);
} else {
  startDay(world);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (world.state === 'title' && input.wasPressed([16])) startDay(world);
  if (world.state === 'play') {
    step(world, input, dt);
    if (input.wasPressed([4])) world.state = 'shop';
    if (world.time >= 90) nextDay(world);
  }
  if (world.state === 'shop' && input.wasPressed([4])) world.state = 'play';
  if (world.state === 'over' && input.wasPressed([32])) location.reload();
  render(world, input);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
