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
const seed = Number(params.get('seed') ?? '1');

const input = createInput(canvas);
const renderer = createRenderer(canvas);
const world = createWorld(seed);

if (shot === 'start') {
  world.state = 'title';
} else if (shot === 'play') {
  world.state = 'play';
  world.time = 12;
  world.cast = true;
  world.hook.y = 300;
} else if (shot === 'shop') {
  world.state = 'shop';
  world.time = 30;
} else if (shot === 'end') {
  world.state = 'over';
  world.time = 90;
  world.day = 8;
  world.caught = 47;
  world.money = 312;
}

let last = performance.now();
let acc = 0;

function frame(now) {
  acc += Math.min((now - last) / 1000, 0.25);
  last = now;
  while (acc >= STEP) {
    step(world, input, STEP);
    acc -= STEP;
  }
  renderer.draw(world, input);
  endFrame(input);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
