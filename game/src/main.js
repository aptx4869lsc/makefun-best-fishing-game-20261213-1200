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

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world, input);
} else {
  let last = 0;
  let acc = 0;
  const frame = (t) => {
    if (!last) last = t;
    const dt = Math.min(0.25, (t - last) / 1000);
    last = t;
    acc += dt;
    while (acc >= STEP) {
      step(world, input.actions(), STEP);
      endFrame(input);
      acc -= STEP;
    }
    renderer.draw(world, input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
