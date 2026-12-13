import { createInput, readActions, endFrame } from './input.js';
import { createRenderer } from './render.js';
import { createWorld, step, startDay, nextDay, openShop, closeShop, buyRod, buyBait } from './world.js';
import { FIELD, STEP } from './config.js';
import { stageShot } from './shots.js';
import { SHOP } from './config.js';

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot') ?? 'live';
const seed = Number(params.get('seed') ?? '1');

const world = createWorld(seed);
const input = createInput();
const render = createRenderer(canvas);

if (shot !== 'live') stageShot(world, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const actions = readActions(input);
  if (shot === 'live') {
    if (world.state === 'title' && actions & 16) startDay(world);
    if (world.state === 'play') {
      if (actions & 1) world.hook.cast = true;
      if (actions & 2 && world.bite) world.bite.state = 2;
      step(world, input, dt);
    }
    if (world.state === 'over' && actions & 16) nextDay(world);
    if (world.state === 'over' && actions & 4) openShop(world);
    if (world.state === 'shop' && actions & 16) closeShop(world);
    if (world.state === 'shop' && actions & 8) buyRod(world, SHOP.rod3);
    if (world.state === 'shop' && actions & 4) buyBait(world, SHOP.bait2);
  }
  render(world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
