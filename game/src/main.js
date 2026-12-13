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

const input = createInput();
const renderer = createRenderer(canvas);
const world = createWorld(seed);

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
  while (acc >= STEP) {
    const actions = input.pressedActions();
    if (world.state === STATE_PLAY) {
      step(world, STEP, actions);
    }
    if (actions.includes(ACTION_SHOP) && world.state === STATE_PLAY) {
      world.state = STATE_SHOP;
    } else if (actions.includes(ACTION_SHOP) && world.state === STATE_SHOP) {
      world.state = STATE_PLAY;
    }
    if (actions.includes(ACTION_START) && world.state === STATE_TITLE) {
      startDay(world);
    }
    if (actions.includes(ACTION_RESTART) && world.state === STATE_OVER) {
      world.day += 1;
      startDay(world);
    }
    acc -= STEP;
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
