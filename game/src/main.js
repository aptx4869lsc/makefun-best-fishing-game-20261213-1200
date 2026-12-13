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

const world = createWorld(seed);
if (shot) stageShot(world, shot);

const input = createInput(window);
const render = createRenderer(canvas);

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    let actions = 0;
    if (input.take(ACTION_START)) actions |= ACTION_START;
    if (input.take(ACTION_RESTART)) actions |= ACTION_RESTART;
    if (input.take(ACTION_CAST)) actions |= ACTION_CAST;
    if (input.take(ACTION_REEL)) actions |= ACTION_REEL;
    if (input.take(ACTION_SHOP)) actions |= ACTION_SHOP;
    if (input.take(ACTION_UPGRADE)) actions |= ACTION_UPGRADE;
    if (input.isDown(ACTION_REEL)) actions |= ACTION_REEL;
    if (input.isDown(ACTION_CAST)) actions |= ACTION_CAST;
    step(world, STEP, actions);
    acc -= STEP;
  }
  render(world);
  const status = document.getElementById('status');
  status.textContent = 'Reel Debt — day ' + world.day + ', money $' + world.money + ', day worth $' + dayWorth(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
