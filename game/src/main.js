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

if (shot) stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  const pressed = input.pressedActions();
  const held = input.heldActions();
  const actions = pressed | held;
  if (world.state === STATE_SHOP && (pressed & ACTION_UPGRADE)) {
    buy(world, 'rod2');
  }
  step(world, actions);
  render(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
