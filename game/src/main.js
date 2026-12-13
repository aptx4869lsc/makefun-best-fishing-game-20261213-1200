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
const shot = params.get('shot') ?? 'play';
const seed = Number(params.get('seed') ?? 1) || 1;

const world = createWorld(seed);
const input = createInput(window);
const render = createRenderer(canvas);

if (shot !== 'play') stageShot(world, shot, seed);
if (shot === 'start') { /* title screen, no world step needed */ }

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (shot === 'play') {
    step(world, input, dt);
    if (input.justPressed('Enter') && world.state === 'title') startDay(world);
    if (input.justPressed('KeyN') && world.state === 'over') { world.state = 'title'; }
  }
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
