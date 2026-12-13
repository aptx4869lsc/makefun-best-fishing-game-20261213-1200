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
const seed = Number(params.get('seed') ?? '1');

const input = createInput();
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
} else {
  world.state = STATE_TITLE;
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const pressed = input.take();
  while (acc >= STEP) {
    if (input.action(pressed, ACTION_START) && world.state === STATE_TITLE) {
      startDay(world, 1);
    } else if (input.action(pressed, ACTION_RESTART) && world.state === STATE_OVER) {
      startDay(world, 1);
    } else if (world.state === STATE_PLAY) {
      if (input.action(pressed, ACTION_CAST)) world.cast = true;
      if (input.action(pressed, ACTION_REEL)) world.reeling = true;
      if (input.action(pressed, ACTION_SHOP)) world.state = STATE_SHOP;
    } else if (world.state === STATE_SHOP) {
      if (input.action(pressed, ACTION_SHOP)) world.state = STATE_PLAY;
      if (input.action(pressed, ACTION_UPGRADE)) buy(world);
    }
    step(world, STEP);
    acc -= STEP;
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
