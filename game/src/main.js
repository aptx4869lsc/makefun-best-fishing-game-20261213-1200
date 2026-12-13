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
const render = createRenderer(canvas);

if (shot) stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    const pressed = input.pressed();
    if (world.state === 'title' && pressed.has('Enter')) startDay(world);
    else if (world.state === 'shop' && pressed.has('Enter')) nextDay(world);
    else if (world.state === 'over' && pressed.has('Enter')) {
      world.state = 'title';
      world.day = 1;
      world.money = 20;
      world.caught = [];
    }
    step(world, input, dt);
  }
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
