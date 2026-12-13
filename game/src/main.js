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
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world);
  document.getElementById('status').textContent = renderer.statusText(world);
  return;
}

let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    const actions = input.actions();
    if (world.state === STATE_TITLE && (actions & ACTION_START)) startDay(world);
    if (world.state === STATE_OVER && (actions & ACTION_RESTART)) { world.state = STATE_TITLE; }
    if (world.state === STATE_PLAY) {
      if (actions & ACTION_CAST) world.cast = true;
      if (actions & ACTION_REEL) world.reeling = true;
      if (actions & ACTION_SHOP) world.state = STATE_SHOP;
    } else if (world.state === STATE_SHOP) {
      if (actions & ACTION_SHOP) world.state = STATE_PLAY;
      if (actions & ACTION_UPGRADE) buy(world);
    }
    step(world, STEP);
    endFrame(input);
    acc -= STEP;
  }
  renderer.draw(world);
  document.getElementById('status').textContent = renderer.statusText(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
