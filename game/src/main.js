import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_TITLE, STATE_OVER, cast, reel, step, startDay, buy, restock, endDay, hookFish } from './world.js';
import { stageShot } from './shots.js';
import { FIELD, STEP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const input = createInput(canvas);
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) stageShot(world, shot);

let last = 0;
let acc = 0;

function frame(t) {
  if (!last) last = t;
  const dt = Math.min((t - last) / 1000, 0.1);
  last = t;
  acc += dt;
  while (acc >= STEP) {
    update();
    acc -= STEP;
  }
  renderer.draw(world, input);
  input.endFrame();
  requestAnimationFrame(frame);
}

function update() {
  const a = input.actions();
  if (world.state === STATE_TITLE) {
    if (a & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (a & ACTION_RESTART) startDay(world);
    return;
  }
  if (a & ACTION_SHOP) {
    world.state = world.state === STATE_SHOP ? STATE_PLAY : STATE_SHOP;
    return;
  }
  if (world.state === STATE_SHOP) {
    if (a & ACTION_UPGRADE) buy(world);
    return;
  }
  if (a & ACTION_CAST) cast(world);
  if (a & ACTION_REEL) reel(world, STEP);
  step(world, STEP);
}

requestAnimationFrame(frame);
