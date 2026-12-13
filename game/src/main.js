import { createInput, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, step, startDay, nextDay } from './world.js';
import { FIELD, STEP } from './config.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const world = createWorld(seed);
const input = createInput(window);
const renderer = createRenderer(canvas);

if (shot) stageShot(world, shot, seed);
else if (world.state === STATE_TITLE) { /* title */ }

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (world.state === STATE_PLAY) step(world, input, dt);
    if (input.isPressed('Enter') && world.state === STATE_TITLE) startDay(world);
    if (input.isPressed('KeyB') && world.state === STATE_PLAY) world.state = STATE_SHOP;
    if (input.isPressed('KeyB') && world.state === STATE_SHOP) world.state = STATE_PLAY;
    if (input.isPressed('KeyN') && world.state === STATE_OVER) location.reload();
  }
  renderer.draw(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
