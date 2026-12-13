import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_OVER, STATE_TITLE, step, startDay, buy, dayWorth } from './world.js';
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
const render = createRenderer(canvas);

if (shot) stageShot(world, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (world.state === STATE_PLAY) step(world, input, dt);
  if (input.start && world.state === STATE_TITLE) { world.state = STATE_PLAY; input.start = false; }
  if (input.restart && world.state === STATE_OVER) { startDay(world); input.restart = false; }
  if (input.shop && world.state === STATE_PLAY) { world.state = STATE_SHOP; input.shop = false; }
  if (input.upgrade && world.state === STATE_SHOP) {
    const items = [world.rod === undefined ? null : null];
    buy(world, { name: 'Tackle Rod', price: 40, pullMul: 1.35 });
    input.upgrade = false;
  }
  render(world, world.hook);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
