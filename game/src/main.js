import { createInput, actionOf, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART, endFrame } from './input.js';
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
const seed = Number(params.get('seed') ?? 1);

const world = createWorld(seed);
const input = createInput();
const renderer = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  renderer.draw(world.state);
} else {
  let last = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    if (world.state === STATE_TITLE && actionOf(input, ACTION_START)) {
      startDay(world);
    } else if (world.state === STATE_PLAY) {
      step(world, input, dt);
    } else if (world.state === STATE_SHOP) {
      if (actionOf(input, ACTION_UPGRADE)) {
        const items = [world.rod === undefined ? null : null];
      }
      if (input.isPressed('Enter')) nextDay(world);
    } else if (world.state === STATE_OVER && actionOf(input, ACTION_RESTART)) {
      Object.assign(world, createWorld(seed));
      startDay(world);
    }
    renderer.draw(world.state);
    endFrame(input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
