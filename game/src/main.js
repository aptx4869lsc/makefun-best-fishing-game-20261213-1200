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
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
} else {
  world.state = STATE_TITLE;
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update();
    acc -= STEP;
  }
  render.draw(world, input);
  requestAnimationFrame(frame);
}

function update() {
  if (world.state === STATE_TITLE) {
    if (input.wasPressed([ACTION_START])) startDay(world);
    endFrame(input);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.wasPressed([ACTION_RESTART])) startDay(world);
    endFrame(input);
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.wasPressed([ACTION_SHOP])) { world.state = STATE_PLAY; }
    if (input.wasPressed([ACTION_UPGRADE])) buy(world, 'rod3');
    endFrame(input);
    return;
  }
  if (input.wasPressed([ACTION_CAST])) world.cast = true;
  if (input.wasPressed([ACTION_REEL])) world.reeling = true;
  if (input.wasPressed([ACTION_SHOP])) world.state = STATE_SHOP;
  step(world, STEP);
  endFrame(input);
}

requestAnimationFrame(frame);
