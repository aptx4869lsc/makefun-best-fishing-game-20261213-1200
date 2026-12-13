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
    world.hookX = 900;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 3;
    world.money = 64;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.money = 38;
    world.log = [
      { day: 1, name: 'Bluegill', value: 3 },
      { day: 1, name: 'dock fee', value: -6 },
      { day: 2, name: 'Bass', value: 9 },
      { day: 2, name: 'dock fee', value: -6 },
      { day: 3, name: 'Catfish', value: 14 },
    ];
    return;
  }
}
