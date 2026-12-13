import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_OVER, STATE_TITLE, step, startDay, buy, dayWorth, nextDay } from './world.js';
import { stageShot } from './shots.js';
import { FIELD, STEP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');
const seed = seedParam ? Number(seedParam) || 1 : 1;

const input = createInput();
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world, input);
  document.getElementById('status').textContent = 'shot:' + shot;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let acts = 0;
    for (const code of input.keys) acts |= input.action(code);
    if (input.justPressed('Enter')) acts |= ACTION_START;
    if (input.justPressed('KeyN')) acts |= ACTION_RESTART;
    if (input.mouse.down) acts |= ACTION_CAST;
    if (input.wheel.delta) acts |= ACTION_REEL;
    step(world, dt, acts, input);
    renderer.draw(world, input);
    endFrame(input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
