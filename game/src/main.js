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

const world = createWorld(seed);
const input = createInput();
const render = createRenderer(canvas);

if (shot) stageShot(world, shot);
else if (!shot) world.state = STATE_TITLE;

let last = performance.now();
let acc = 0;
const SHOP_ITEMS = [];

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update();
    acc -= STEP;
  }
  render(world);
  requestAnimationFrame(frame);
}

function update() {
  if (world.state === STATE_TITLE) {
    if (input.consume(ACTION_START)) startDay(world);
  } else if (world.state === STATE_PLAY) {
    if (input.consume(ACTION_CAST)) cast(world);
    if (input.consume(ACTION_REEL)) reel(world);
    if (input.consume(ACTION_SHOP)) { world.state = STATE_SHOP; endDay(world); }
    step(world, STEP);
  } else if (world.state === STATE_SHOP) {
    if (input.consume(ACTION_UPGRADE)) {
      const it = SHOP_ITEMS[0];
      if (it) buy(world, it);
    }
    if (input.consume(ACTION_START)) restock(world);
  } else if (world.state === STATE_OVER) {
    if (input.consume(ACTION_RESTART)) location.reload();
  }
  input.endFrame();
}

requestAnimationFrame(frame);
