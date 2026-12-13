import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_TITLE, STATE_OVER, cast, reel, step, startDay, buy, restock, endDay, hookFish } from './world.js';
import { stageShot } from './shots.js';
import { FIELD, STEP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

const world = createWorld(seed);
const input = createInput(window);
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot);
} else {
  world.state = STATE_TITLE;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const actions = input.take();
  for (const code of actions.pressed) {
    const a = actionFor(code);
    if (a === ACTION_START && world.state === STATE_TITLE) startDay(world);
    if (a === ACTION_CAST) cast(world);
    if (a === ACTION_REEL) reel(world);
    if (a === ACTION_SHOP && world.state === STATE_SHOP) restock(world);
    if (a === ACTION_UPGRADE && world.state === STATE_SHOP) {
      if (world.rod === undefined || world.rod.name !== 'Boat Rod') buy(world, SHOP.rod2);
      else buy(world, SHOP.bait);
    }
    if (a === ACTION_RESTART && world.state === STATE_OVER) {
      Object.assign(world, createWorld(seed));
    }
  }
  step(world, dt);
  render(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
