import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_OVER, STATE_TITLE, step, startDay, buy, dayWorth, nextDay } from './world.js';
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
const renderer = createRenderer(canvas);
renderer.setWorld(world);

if (shot) stageShot(world, shot, seed);
else if (!params.has('autoplay')) world.state = STATE_TITLE;

let last = performance.now();
let shopCursor = 0;
const shopKeys = ['rod2', 'rod3', 'bait2', 'bait3'];

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (world.state === STATE_PLAY) step(world, input, dt);
  if (world.state === STATE_TITLE && input.wasPressed([[ACTION_START, 'Enter']])) {
    startDay(world);
  }
  if (world.state === STATE_SHOP) {
    if (input.wasPressed([[ACTION_UPGRADE, 'KeyU']])) buy(world, shopKeys[shopCursor % shopKeys.length]);
    if (input.wasPressed([[ACTION_SHOP, 'KeyB']])) nextDay(world);
  }
  if (world.state === STATE_OVER && input.wasPressed([[ACTION_RESTART, 'KeyN']])) {
    world.state = STATE_TITLE;
  }
  renderer.draw();
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
