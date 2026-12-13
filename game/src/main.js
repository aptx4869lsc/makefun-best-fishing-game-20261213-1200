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
const seed = Number(params.get('seed') ?? 1);

const input = createInput();
const world = createWorld(seed);
const render = createRenderer(canvas);

if (shot) stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (world.state === STATE_PLAY) step(world, input, dt);
  if (input.pressed('Space') || input.pressed('KeyC')) {
    if (world.state === STATE_TITLE) startDay(world);
    else if (world.state === STATE_PLAY && !world.cast) { world.cast = true; world.hook.x = ROD.tipX; world.hook.y = ROD.tipY + 40; }
  }
  if (input.pressed('KeyB') && world.state === STATE_PLAY) world.state = STATE_SHOP;
  if (input.pressed('KeyU') && world.state === STATE_SHOP) world.state = STATE_PLAY;
  if (input.pressed('Enter') && world.state === STATE_OVER) nextDay(world);
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
