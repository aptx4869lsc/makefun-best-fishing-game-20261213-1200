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
let running = true;

function frame(now) {
  if (!running) return;
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    tick();
    acc -= STEP;
  }
  render.draw(world, input);
  requestAnimationFrame(frame);
}

function tick() {
  if (world.state === STATE_TITLE) {
    if (input.pressed('Enter')) { startDay(world); }
  } else if (world.state === STATE_PLAY) {
    if (input.pressed('KeyB')) { world.state = STATE_SHOP; return; }
    if (input.pressed('KeyC') || input.pressed('Space')) world.cast = true;
    if (input.held('KeyR') || input.held('ArrowUp') || input.held('KeyW')) world.reeling = true;
    step(world, STEP);
  } else if (world.state === STATE_SHOP) {
    if (input.pressed('KeyU')) buy(world);
    if (input.pressed('KeyB')) world.state = STATE_PLAY;
  } else if (world.state === STATE_OVER) {
    if (input.pressed('KeyN')) { startDay(world); }
  }
  endFrame(input);
}

requestAnimationFrame(frame);
