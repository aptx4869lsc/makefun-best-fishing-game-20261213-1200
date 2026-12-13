import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_OVER, STATE_TITLE, step, startDay, buy, dayWorth } from './world.js';
import { stageShot } from './shots.js';
import { FIELD, STEP } from './config.js';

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
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!shot) {
    if (world.state === STATE_TITLE && input.isPressed([[ACTION_START]])) startDay(world);
    if (world.state === STATE_OVER && input.isPressed([[ACTION_RESTART]])) startDay(world);
    if (world.state === STATE_PLAY && input.isPressed([[ACTION_SHOP]])) world.state = STATE_SHOP;
    if (world.state === STATE_SHOP && input.isPressed([[ACTION_UPGRADE]])) world.state = STATE_PLAY;
    step(world, input, dt);
  }
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
