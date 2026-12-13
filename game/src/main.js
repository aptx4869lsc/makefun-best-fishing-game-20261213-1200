import { createInput, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, step } from './world.js';
import { FIELD, STEP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const input = createInput(canvas);
const render = createRenderer(canvas);
let world = createWorld(1);

if (shot === 'start') {
  world.state = 'title';
} else if (shot === 'play') {
  world.state = 'play';
  world.time = 12;
  world.cast = true;
  world.hookY = 340;
  world.hookTargetY = 340;
} else if (shot === 'shop') {
  world.state = 'shop';
  world.day = 2;
  world.money = 34;
} else if (shot === 'end') {
  world.state = 'over';
  world.day = 8;
  world.log = [
    'Day 1: caught Bluegill (+$3)',
    'Day 2: caught Perch (+$5)',
    'Day 3 worth: $11',
    'Day 8 worth: $42',
    'The dock owns you',
  ];
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) step(world, input, dt);
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
