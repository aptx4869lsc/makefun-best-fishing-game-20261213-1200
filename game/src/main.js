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
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const input = createInput();
const world = createWorld(seed);
const render = createRenderer(canvas);

if (shot) stageShot(world, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const codes = input.take();
  const action = actionFromCodes(codes);
  if (world.state === STATE_TITLE && (action & ACTION_START)) startDay(world);
  if (world.state === STATE_PLAY) {
    if (action & ACTION_CAST) world.hook.active = true;
    if (action & ACTION_REEL) world.hook.depth = Math.max(0, world.hook.depth - 200 * dt);
    if (action & ACTION_SHOP) world.state = STATE_SHOP;
  } else if (world.state === STATE_SHOP) {
    if (action & ACTION_SHOP) world.state = STATE_PLAY;
  } else if (world.state === STATE_OVER) {
    if (action & ACTION_RESTART) location.reload();
  }
  step(world, dt, action);
  render(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

import { actionFromCodes } from './input.js';
