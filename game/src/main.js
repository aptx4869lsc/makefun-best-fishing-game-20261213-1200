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
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

const world = createWorld(seed);
const input = createInput(window);
const renderer = createRenderer(canvas);
renderer.setWorld(world);

if (shot) stageShot(world, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const actions = input.consume();
  if (world.state === STATE_TITLE && actions.start) startDay(world);
  if (world.state === STATE_PLAY) {
    if (actions.cast) cast(world);
    if (actions.reel) reel(world);
    if (actions.shop) restock(world);
    if (actions.upgrade) buy(world, 'rod2');
    step(world, dt);
    if (world.hook.active && world.hook.fish) hookFish(world, world.hook.fish);
    if (world.time >= 90) endDay(world);
  }
  if (world.state === STATE_OVER && actions.restart) {
    location.reload();
  }
  renderer.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
