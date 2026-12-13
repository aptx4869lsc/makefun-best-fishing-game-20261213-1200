import { createInput, ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, STATE_PLAY, STATE_SHOP, STATE_TITLE, STATE_OVER, step, startDay, buy } from './world.js';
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
const render = createRenderer(canvas);

if (shot === 'start') stageShot(world, 'start');
else if (shot === 'play') stageShot(world, 'play');
else if (shot === 'end') stageShot(world, 'end');
else if (shot === 'shop') stageShot(world, 'shop');
else world.state = STATE_TITLE;

let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    const pressed = input.consumePressed();
    step(world, pressed, input.isHeld(ACTION_REEL), STEP);
    acc -= STEP;
  }
  render.draw(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
