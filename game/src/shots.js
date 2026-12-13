import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE, createWorld, step, startDay } from './world.js';

export function stageShot(world, kind) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.hook.active = true;
    world.hook.depth = 120;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 40 + 120;
    world.fish = [];
    const f = { kind: { name: 'Bass', value: 9, color: '#5f8f5a' }, size: 28, x: ROD.tipX + 40, y: world.hook.y, vx: 40, state: 0, color: '#5f8f5a' };
    world.fish.push(f);
    world.message = 'Bite! Reel now!';
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.dayWorth = 34;
    world.money = 58;
    world.caught = [{ name: 'Bass', value: 9, size: 28 }, { name: 'Catfish', value: 14, size: 38 }];
    world.message = 'Day 2 ledger';
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.totalWorth = 214;
    world.escapeCount = 5;
    world.message = 'Out of cash';
    return;
  }
}

export function runShot(kind, seed) {
  const world = createWorld(seed);
  stageShot(world, kind);
  for (let i = 0; i < 30; i++) step(world, STEP, 0);
  return world;
}
