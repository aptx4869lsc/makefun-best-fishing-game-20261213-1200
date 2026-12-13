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
const seed = Number(params.get('seed') ?? 1);

const input = createInput(window);
const renderer = createRenderer(canvas);
const world = createWorld(seed);

if (shot) stageShot(world, shot);
else if (input.pressed(ACTION_START)) startDay(world);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (input.pressed(ACTION_START) && world.state === STATE_TITLE) startDay(world);
    if (input.pressed(ACTION_CAST)) cast(world);
    if (input.down(ACTION_REEL)) reel(world);
    if (input.pressed(ACTION_SHOP) && world.state === STATE_PLAY) endDay(world);
    if (input.pressed(ACTION_UPGRADE) && world.state === STATE_SHOP) buy(world, SHOP.rod2);
    if (input.pressed(ACTION_START) && world.state === STATE_SHOP) restock(world);
    if (input.pressed(ACTION_RESTART) && world.state === STATE_OVER) location.reload();
    step(world, dt);
  }
  renderer.draw(world);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
