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

if (shot) {
  stageShot(world, shot, seed);
} else {
  world.state = STATE_TITLE;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const actions = input.actions();
  if (world.state === STATE_TITLE && actions.start) startDay(world);
  if (world.state === STATE_PLAY) step(world, actions, dt);
  if (world.state === STATE_SHOP && actions.shop) {
    world.state = STATE_PLAY;
    world.day++;
    startDay(world);
  }
  render(world);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
