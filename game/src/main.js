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
const renderer = createRenderer(canvas);
const world = createWorld(shot ? hashSeed(shot) : 1);

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    step(world, input, STEP);
    acc -= STEP;
  }
  renderer.draw(world);
  endFrame(input);
  requestAnimationFrame(frame);
}

function hashSeed(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h) || 1;
}

if (shot) {
  import('./shots.js').then((m) => m.stageShot(world, shot, hashSeed(shot)));
}

requestAnimationFrame(frame);
