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
    world.hook.inWater = true;
    world.hook.x = 500;
    world.hook.y = 300;
    world.fish.push({
      kind: { name: 'Bass', value: 9, color: '#5d8aa8', size: 30 },
      size: 30,
      x: 520,
      y: 310,
      vx: 20,
      vy: 0,
      state: 1,
      biteAt: 0,
    });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 1;
    world.caught = [{ kind: { name: 'Catfish', value: 14 } }, { kind: { name: 'Bass', value: 9 } }];
    world.caughtValue = 23;
    world.dayWorth = 13;
    world.totalWorth = 13;
    return;
  }
}
