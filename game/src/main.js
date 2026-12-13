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
const seed = Number(params.get('seed') || 1);

const input = createInput(canvas);
const renderer = createRenderer(canvas);
const world = createWorld(seed);

if (shot) stageShot(world, shot, seed);

let last = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || STEP);
  last = t;
  if (!shot) step(world, input, dt);
  renderer.draw(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
