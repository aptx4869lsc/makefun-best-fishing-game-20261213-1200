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

const world = createWorld(seed);
const input = createInput();
const renderer = createRenderer(canvas);

if (shot) stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (world.state === STATE_TITLE && input.pressed([ACTION_START])) startDay(world);
    if (world.state === STATE_OVER && input.pressed([ACTION_START])) {
      world.day += 1;
      startDay(world);
    }
    if (world.state === STATE_PLAY && input.pressed([ACTION_SHOP])) world.state = STATE_SHOP;
    else if (world.state === STATE_SHOP && input.pressed([ACTION_SHOP])) world.state = STATE_PLAY;
    if (world.state === STATE_SHOP) {
      const keys = ['rod2', 'rod3', 'bait2', 'bait3'];
      for (const k of keys) {
        const item = { rod2: undefined, rod3: undefined, bait2: undefined, bait3: undefined }[k];
      }
    }
    step(world, dt, input);
  }
  renderer.render(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
