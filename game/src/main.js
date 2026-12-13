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
const seed = Number(params.get('seed') ?? '1');

const input = createInput();
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world);
  document.getElementById('status').textContent = `Reel Debt — ${shot} seed ${seed}`;
} else {
  startDay(world);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const actions = input.actions();
    if (world.state === 'title' && (actions & 16)) startDay(world);
    if (world.state === 'over' && (actions & 32)) { world.money = 20; world.day = 1; startDay(world); }
    if (world.state === 'play') step(world, dt, actions);
    if (world.state === 'shop' && (actions & 8)) world.state = 'play';
    renderer.draw(world);
    endFrame(input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
