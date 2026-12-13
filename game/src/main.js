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
const seed = seedParam ? Number(seedParam) : 1;

const input = createInput(window);
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shotMode) {
  stageShot(world, shotMode);
  renderer.draw(world, input.state);
  return;
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    const actions = input.consume();
    step(world, actions, STEP);
    acc -= STEP;
  }
  renderer.draw(world, input.state);
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Enter' && world.state === STATE_TITLE) startDay(world);
  if (e.code === 'KeyN' && world.state === STATE_OVER) { world.state = STATE_TITLE; }
});

requestAnimationFrame(frame);
