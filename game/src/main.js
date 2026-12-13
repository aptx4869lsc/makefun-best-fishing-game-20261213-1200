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

if (shot) stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (world.state === STATE_TITLE && input.pressed(ACTION_START)) startDay(world);
  else if (world.state === STATE_PLAY) {
    if (input.pressed(ACTION_SHOP)) world.state = STATE_SHOP;
    else step(world, input, dt);
  } else if (world.state === STATE_SHOP) {
    if (input.pressed(ACTION_SHOP)) world.state = STATE_PLAY;
    if (input.pressed(ACTION_UPGRADE)) {
      const bait = world.bait === 'bait' ? 'bait2' : 'bait3';
      if (world.money >= 20 && world.bait === 'bait') { world.money -= 8; world.bait = 'bait2'; }
    }
  } else if (world.state === STATE_OVER && input.pressed(ACTION_RESTART)) {
    Object.assign(world, createWorld(seed));
    startDay(world);
  }
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
