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

const input = createInput(canvas);
const world = createWorld(seed);
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  render.draw(world, input);
  return;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const actions = 0;
  if (input.justPressed('Space') || input.justPressed('KeyC')) actions |= ACTION_CAST;
  if (input.down('KeyR') || input.down('ArrowUp') || input.down('KeyW')) actions |= ACTION_REEL;
  if (input.justPressed('KeyB')) actions |= ACTION_SHOP;
  if (input.justPressed('KeyU')) actions |= ACTION_UPGRADE;
  if (input.justPressed('Enter')) actions |= ACTION_START;
  if (input.justPressed('KeyN')) actions |= ACTION_RESTART;
  step(world, actions, dt);
  render.draw(world, input);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
