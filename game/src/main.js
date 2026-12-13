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
const input = createInput(window);
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
} else {
  world.state = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;

  if (world.state === 'play') {
    step(world, input, dt);
    if (input.action('shop')) world.state = 'shop';
  } else if (world.state === 'shop') {
    if (input.action('upgrade')) {
      world.state = 'play';
    }
  } else if (world.state === 'title') {
    if (input.action('start')) startDay(world);
  } else if (world.state === 'over') {
    if (input.action('restart')) {
      const fresh = createWorld(seed);
      Object.assign(world, fresh);
      startDay(world);
    }
  }

  render(world, input);
  endFrame(input);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
