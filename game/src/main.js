import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_OVER, STATE_TITLE, step, startDay, buy, dayWorth } from './world.js';
import { stageShot } from './shots.js';
import { FIELD, STEP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

const input = createInput();
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world, 0);
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let act = 0;
    act |= actionOf(input, 'Space');
    act |= actionOf(input, 'KeyC');
    act |= actionOf(input, 'KeyR');
    act |= actionOf(input, 'ArrowUp');
    act |= actionOf(input, 'KeyW');
    act |= actionOf(input, 'KeyB');
    act |= actionOf(input, 'KeyU');
    act |= actionOf(input, 'Enter');
    act |= actionOf(input, 'KeyQ');
    step(world, act, dt);
    renderer.draw(world, now / 1000);
    endFrame(input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
