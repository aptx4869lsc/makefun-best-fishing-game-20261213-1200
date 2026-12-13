import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE, createWorld, step, startDay } from './world.js';

export function stageShot(world, kind, seed) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.cast = true;
    world.hookY = 420;
    world.fish = [
      { kind: { name: 'Bass' }, size: 28, value: 9, color: '#5a8f4a', y: 400, state: 1, phase: 0, pull: 60, struggle: 0, escape: 0, x: ROD.tipX + 30 },
      { kind: { name: 'Bluegill' }, size: 16, value: 3, color: '#7fb3d5', y: 520, state: 0, phase: 1, pull: 40, struggle: 0, escape: 0, x: ROD.tipX - 30 },
    ];
    world.message = 'Bite! Reel with R';
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayWorth = 34;
    world.money = 49;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalWorth = 212;
    world.caught = 19;
    return;
  }
}
