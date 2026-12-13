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
const shotMode = params.get('shot');
const seedParam = params.get('seed');
const seed = seedParam ? Number(seedParam) || 1 : 1;

const input = createInput(canvas);
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shotMode) {
  stageShot(world, shotMode);
} else {
  world.state = STATE_TITLE;
}

let last = 0;
let acc = 0;
let running = true;

function frame(t) {
  if (!running) return;
  if (!last) last = t;
  let dt = (t - last) / 1000;
  last = t;
  if (dt > 0.25) dt = 0.25;
  acc += dt;
  while (acc >= STEP) {
    update();
    acc -= STEP;
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}

function update() {
  if (world.state === STATE_TITLE) {
    if (input.take(ACTION_START)) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.take(ACTION_RESTART)) {
      world.state = STATE_TITLE;
      world.money = 20;
      world.day = 1;
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.take(ACTION_SHOP)) world.state = STATE_PLAY;
    if (input.take(ACTION_UPGRADE)) buy(world, 'rod2');
    return;
  }
  if (input.take(ACTION_CAST)) world.cast = true;
  if (input.take(ACTION_REEL)) world.reeling = true;
  if (input.take(ACTION_SHOP)) world.state = STATE_SHOP;
  step(world, STEP);
}

requestAnimationFrame(frame);
