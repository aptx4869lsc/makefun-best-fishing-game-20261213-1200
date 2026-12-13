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
    world.hook.cast = true;
    world.hook.x = 900;
    world.hook.y = 420;
    world.fish = [
      { kind: { name: 'Bass', value: 9, color: '#5d8a4a', size: 28 }, size: 30, x: 860, y: 400, vx: 40, state: 0, biteT: 0 },
      { kind: { name: 'Perch', value: 5, color: '#d9a441', size: 20 }, size: 22, x: 1120, y: 520, vx: -30, state: 0, biteT: 0 },
    ];
    world.bite = null;
    world.tension = 0;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 84;
    world.bait = 5;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 3;
    world.dayValue = 41;
    world.totalValue = 97;
    world.dayCaught = ['Bluegill', 'Bass', 'Catfish'];
    return;
  }
}
