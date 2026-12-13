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
const seed = Number(params.get('seed') ?? 1);
const shot = params.get('shot') ?? '';

const input = createInput();
const world = createWorld(seed);
const renderer = createRenderer(canvas);

if (shot) stageShot(world, shot);
else if (world.state === STATE_TITLE) { /* wait for Enter */ }

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    const p = input.down();
    const pr = input.pressed();
    if (pr.has(ACTION_START) && world.state === STATE_TITLE) startDay(world);
    if (pr.has(ACTION_RESTART) && world.state === STATE_OVER) startDay(world);
    if (pr.has(ACTION_SHOP) && (world.state === STATE_PLAY || world.state === STATE_SHOP)) {
      world.state = world.state === STATE_SHOP ? STATE_PLAY : STATE_SHOP;
    }
    if (world.state === STATE_PLAY) {
      if (p.has(ACTION_CAST)) world.cast = true;
      if (p.has(ACTION_REEL)) world.reeling = true; else world.reeling = p.has(ACTION_REEL);
      if (pr.has(ACTION_UPGRADE)) buy(world, 'rod2');
    }
    step(world, STEP);
    input.clearPressed();
    acc -= STEP;
  }
  renderer.draw(world);
  const status = document.getElementById('status');
  status.textContent = `day ${world.day} / ${MAX_DAY_Days()}  money $${world.money}  caught ${world.caught}  ${world.state}`;
  requestAnimationFrame(frame);
}
function MAX_DAY_Days() { return 8; }
requestAnimationFrame(frame);
