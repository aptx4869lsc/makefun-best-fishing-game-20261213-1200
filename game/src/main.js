import { createInput, actionOf, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART, endFrame } from './input.js';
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
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  render.draw(world);
  requestAnimationFrame(frame);
}

function update(dt) {
  if (world.state === STATE_TITLE) {
    if (actionOf(input, 'Enter') & ACTION_START) startDay(world);
    endFrame(input);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actionOf(input, 'KeyN') & ACTION_RESTART) {
      world.state = STATE_TITLE;
      world.day = 1;
      world.money = 20;
    }
    endFrame(input);
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actionOf(input, 'KeyB') & ACTION_SHOP) world.state = STATE_PLAY;
    if (actionOf(input, 'KeyU') & ACTION_UPGRADE) buy(world, 'rod2');
    endFrame(input);
    return;
  }

  const cast = !!(actionOf(input, 'Space') & ACTION_CAST);
  const reel = !!(actionOf(input, 'KeyR') & ACTION_REEL);
  step(world, dt, cast, reel);
  endFrame(input);
}

requestAnimationFrame(frame);
