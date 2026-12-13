import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_TITLE, STATE_OVER, cast, reel, step, startDay, buy, restock, endDay } from './world.js';
import { stageShot } from './shots.js';
import { FIELD, STEP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

const world = createWorld(seed);
const input = createInput(canvas);
const render = createRenderer(canvas);

if (shot) stageShot(world, shot);

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update();
    acc -= STEP;
  }
  render.draw(world);
  requestAnimationFrame(frame);
}

function update() {
  const actions = input.takeActions();
  for (const a of actions) {
    if (a === ACTION_START) {
      if (world.state === STATE_TITLE) startDay(world);
      else if (world.state === STATE_OVER) { world.state = STATE_SHOP; }
    }
    if (a === ACTION_RESTART) {
      if (world.state === STATE_OVER || world.state === STATE_SHOP) location.reload();
    }
    if (a === ACTION_CAST && world.state === STATE_PLAY) cast(world);
    if (a === ACTION_REEL && world.state === STATE_PLAY) reel(world);
    if (a === ACTION_SHOP && world.state === STATE_PLAY) world.state = STATE_SHOP;
    if (a === ACTION_UPGRADE && world.state === STATE_SHOP) {
      if (!buy(world, 'rod2') && !buy(world, 'bait2')) restock(world, 5);
    }
  }
  if (world.state === STATE_PLAY) step(world, STEP);
  if (world.state === STATE_OVER && world.time >= 90) endDay(world);
}

requestAnimationFrame(frame);
