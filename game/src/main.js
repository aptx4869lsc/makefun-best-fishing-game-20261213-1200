import { createInput, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, step, startDay, nextDay, openShop, closeShop, buyRod, buyBait } from './world.js';
import { FIELD, STEP } from './config.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

const world = createWorld(seed);
const input = createInput();
const render = createRenderer(canvas);

if (shot) stageShot(world, shot, seed);
else if (world.state === 'title') { /* wait for Enter */ }

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  const pressed = input.pressed();
  if (pressed.has(16) && world.state === 'title') startDay(world);
  if (pressed.has(32) && world.state === 'over') location.reload();
  if (pressed.has(4) && world.state === 'play') openShop(world);
  if (pressed.has(4) && world.state === 'shop') closeShop(world);
  if (pressed.has(8) && world.state === 'shop') { buyRod(world); buyBait(world); }

  step(world, input, dt);
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
