import { createInput, readActions, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, step, startDay, nextDay, openShop, closeShop, buyRod, buyBait } from './world.js';
import { FIELD, STEP } from './config.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const input = createInput();
const world = createWorld(seed);
const render = createRenderer(canvas);

if (shotMode) {
  stageShot(world, shotMode, seed);
} else {
  world.state = 'title';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const actions = readActions(input);
  if (actions & ACTION_START) startDay(world);
  if (actions & ACTION_SHOP) openShop(world);
  if (actions & ACTION_UPGRADE) buyRod(world, 'rod2');
  if (actions & ACTION_RESTART) location.reload();
  if (world.state === 'play') {
    if (actions & ACTION_CAST) castHook(world);
    step(world, input, dt);
  }
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
