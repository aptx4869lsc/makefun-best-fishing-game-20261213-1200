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
const shot = params.get('shot') || '';
const seed = Number(params.get('seed') || 1);

const world = createWorld(seed);
const input = createInput(window);
const render = createRenderer(canvas);

if (shot) stageShot(world, shot);

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    step(world, input.poll());
    acc -= STEP;
  }
  render(world);
  const status = document.getElementById('status');
  if (status) status.textContent = 'Day ' + world.day + ' money ' + world.money + ' catch ' + world.caught.length;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
