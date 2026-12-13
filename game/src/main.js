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
const world = createWorld(shot ? Number(shot === 'play' ? 1 : 1) : 1);
const renderer = createRenderer(canvas);

if (shot) {
  const { stageShot } = await import('./shots.js');
  stageShot(world, shot, 1);
  renderer.draw(world, input);
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(world, input.actions(), dt);
    renderer.draw(world, input);
    endFrame(input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
