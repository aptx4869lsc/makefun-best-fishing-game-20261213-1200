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
const seed = Number(params.get('seed') || 1);

const world = createWorld(seed);
const input = createInput(window);
const render = createRenderer(canvas);

if (shot) stageShot(world, shot, seed);
else startDay(world);

let last = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (!shot) {
    step(world, input);
    if (input.shop && world.state === STATE_PLAY) world.state = STATE_SHOP;
    if (input.start && world.state === STATE_SHOP) startDay(world);
  }
  render(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
