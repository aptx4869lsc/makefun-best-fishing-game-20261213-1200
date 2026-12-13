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
const shotMode = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const input = createInput();
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shotMode) {
  stageShot(world, shotMode, seed);
  renderer.draw(world, input);
  return;
}

let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    step(world, input, STEP);
    endFrame(input);
    acc -= STEP;
  }
  renderer.draw(world, input);
  requestAnimationFrame(frame);
}

if (world.state === STATE_TITLE) {
  if (input.wasPressed(ACTION_START)) startDay(world);
}
requestAnimationFrame(frame);
