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
window.addEventListener('keydown', input.keydown);
window.addEventListener('keyup', input.keyup);

const world = createWorld(seed);
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  render(world);
  document.getElementById('status').textContent = `Reel Debt — ${shot} shot`;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (world.state === STATE_TITLE) {
      if (input.pressed.has('Enter')) { world.state = STATE_PLAY; world.time = 0; }
    } else if (world.state === STATE_PLAY) {
      if (input.pressed.has('KeyB')) world.state = STATE_SHOP;
      step(world, input, dt);
    } else if (world.state === STATE_SHOP) {
      if (input.pressed.has('KeyB')) world.state = STATE_PLAY;
    } else if (world.state === STATE_OVER) {
      if (input.pressed.has('KeyN')) { world.state = STATE_TITLE; }
    }
    render(world);
    endFrame(input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
