import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART } from './input.js';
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
const seed = Number(params.get('seed') || 1);

const world = createWorld(seed);
const input = createInput();
const render = createRenderer(canvas);

if (shot) {
  stageShot(world, shot, seed);
  render(world);
  document.getElementById('status').textContent = `shot:${shot}`;
} else {
  let last = 0;
  let acc = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    acc += dt;
    while (acc >= STEP) {
      const a = input.poll();
      if (world.state === STATE_TITLE && (a & ACTION_START)) startDay(world);
      else if (world.state === STATE_PLAY) step(world, STEP, a);
      else if (world.state === STATE_SHOP) {
        if (a & ACTION_UPGRADE) buy(world, 'rod2');
        if (a & ACTION_SHOP) buy(world, 'bait2');
        if (a & ACTION_START) {
          world.day++;
          if (world.day > 5) { world.state = STATE_OVER; }
          else startDay(world);
        }
      } else if (world.state === STATE_OVER && (a & ACTION_RESTART)) {
        Object.assign(world, createWorld(seed));
      }
      acc -= STEP;
    }
    render(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
