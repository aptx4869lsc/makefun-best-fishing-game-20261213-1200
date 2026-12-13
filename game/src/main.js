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

const input = createInput();
const world = createWorld(seed);
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
} else {
  world.state = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (world.state === 'title' && input.isPressed('Enter')) startDay(world);
    if (world.state === 'shop' && input.isPressed('Enter')) nextDay(world);
    if (world.state === 'over' && input.isPressed('Enter')) {
      Object.assign(world, createWorld(seed));
      world.state = 'title';
    }
    if (world.state === 'play' && input.isPressed('KeyB')) {
      world.state = 'shop';
    }
    step(world, input, dt);
  }
  render(world);
  const status = document.getElementById('status');
  if (status) status.textContent = `Reel Debt — day ${world.day} — ${world.state}`;
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
