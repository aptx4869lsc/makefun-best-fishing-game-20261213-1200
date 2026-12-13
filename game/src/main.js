import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_TITLE, STATE_OVER, step, startDay, buy } from './world.js';
import { stageShot } from './shots.js';
import { FIELD, STEP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1);
const shot = params.get('shot');

const world = createWorld(seed);
const input = createInput(window);
const render = createRenderer(canvas);

if (shot === 'start') stageShot(world, 'start');
else if (shot === 'play') { stageShot(world, 'play'); }
else if (shot === 'end') { stageShot(world, 'end'); }
else { world.state = STATE_TITLE; }

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const action = input.poll();
  if (world.state === STATE_TITLE && (action & ACTION_START)) startDay(world);
  if (world.state === STATE_PLAY) step(world, dt, action);
  if (world.state === STATE_SHOP) {
    if (action & ACTION_SHOP) world.state = STATE_PLAY;
    if (action & ACTION_UPGRADE) buy(world, 'rod2');
  }
  if (world.state === STATE_OVER && (action & ACTION_RESTART)) location.reload();
  render(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
