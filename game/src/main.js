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

if (shot) stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;

  if (world.state === 'title' && input.pressed('Enter')) startDay(world);
  if (world.state === 'shop') {
    if (input.pressed('KeyU')) {
      if (world.money >= 40 && world.rod === SHOP.rod) { world.rod = SHOP.rod2; world.money -= 40; }
      else if (world.money >= 120 && world.rod === SHOP.rod2) { world.rod = SHOP.rod3; world.money -= 120; }
    }
    if (input.pressed('KeyB')) startDay(world);
  }
  if (world.state === 'play') {
    step(world, input, dt);
    if (world.time >= 90) nextDay(world);
  }
  if (world.state === 'over' && input.pressed('KeyN')) {
    const fresh = createWorld(seed);
    Object.assign(world, fresh);
    world.state = 'title';
  }

  render(world, input);
  const status = document.getElementById('status');
  status.textContent = `Day ${world.day} · $${world.money} · caught ${world.caught.length}`;
  endFrame(input);
  requestAnimationFrame(frame);
}

import { SHOP } from './config.js';
requestAnimationFrame(frame);
