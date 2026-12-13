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
const seed = Number(params.get('seed') ?? 1);
const shot = params.get('shot') ?? '';

const input = createInput(window);
const world = createWorld(seed);
const render = createRenderer(canvas);

if (shot) stageShot(world, shot);

const SHOP_ITEMS = [];
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(world, input, dt);
  render(world);
  document.getElementById('status').textContent = `${world.state} day=${world.day} money=${world.money} caught=${world.caught.length}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
