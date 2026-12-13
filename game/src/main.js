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
const seed = Number(params.get('seed') ?? 1);
const shot = params.get('shot') ?? '';

const world = createWorld(seed);
const input = createInput();
const render = createRenderer(canvas);

if (shot === 'start') stageShot(world, 'start');
if (shot === 'play') stageShot(world, 'play');
if (shot === 'end') stageShot(world, 'end');

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const a = input.actions();
  if (a & ACTION_START) {
    if (world.state === STATE_TITLE || world.state === STATE_OVER) startDay(world);
  }
  if (a & ACTION_RESTART) {
    if (world.state === STATE_OVER) { world.day += 1; startDay(world); }
  }
  if (a & ACTION_CAST && world.state === STATE_PLAY) cast(world);
  if (a & ACTION_REEL && world.state === STATE_PLAY) {
    reel(world, dt);
    if (world.biteFish) hookFish(world);
  }
  if (a & ACTION_SHOP) {
    if (world.state === STATE_PLAY) world.state = STATE_SHOP;
    else if (world.state === STATE_SHOP) world.state = STATE_PLAY;
    else if (world.state === STATE_OVER) restock(world);
  }
  if (a & ACTION_UPGRADE && world.state === STATE_SHOP) {
    const items = Object.values((await import('./config.js')).SHOP);
    buy(world, items[world.day % items.length]);
  }
  step(world, dt);
  render.draw(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
