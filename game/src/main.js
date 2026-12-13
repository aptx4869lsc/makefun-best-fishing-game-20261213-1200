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
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed') || 1);

const input = createInput();
const world = createWorld(seedParam);
const renderer = createRenderer(canvas);

if (shotParam) {
  stageShot(world, shotParam, seedParam);
  renderer.draw(world, input);
  return;
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    step(world, input, STEP);
    acc -= STEP;
  }
  renderer.draw(world, input);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
