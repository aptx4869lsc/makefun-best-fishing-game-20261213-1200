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
  stageShot(world, shot);
} else {
  world.state = STATE_TITLE;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    step(world, input, dt);
    if (input.hit('Enter') && world.state === STATE_TITLE) startDay(world);
    if (input.hit('KeyB') && world.state === STATE_PLAY) world.state = STATE_SHOP;
    if (input.hit('KeyU') && world.state === STATE_SHOP) {
      if (!buy(world, 'rod2')) buy(world, 'bait2');
      world.state = STATE_PLAY;
    }
    if (world.time >= 90 && world.state === STATE_PLAY) world.state = STATE_OVER;
    if (input.hit('KeyN') && world.state === STATE_OVER) {
      world.day += 1;
      startDay(world);
    }
    input.endFrame();
  }
  render(world);
  const status = document.getElementById('status');
  status.textContent = 'Day ' + world.day + ' money ' + world.money + ' caught ' + world.caught.length + ' worth ' + dayWorth(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
