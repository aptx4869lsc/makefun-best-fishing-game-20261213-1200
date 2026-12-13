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
    world.hook.x = ROD.tipX + 40;
    world.hook.y = FIELD.waterY + 120;
    world.biteFish = { kind: { name: 'Bass', value: 9, color: '#5dade2', size: 28 }, state: 1, x: world.hook.x, y: world.hook.y, size: 28, struggle: 0 };
    world.message = 'Bite! Reel with R!';
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 80;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.dayWorth = 47;
    world.caught = [{ kind: { name: 'Catfish', value: 14 } }, { kind: { name: 'Bass', value: 9 } }];
    world.message = 'Day done';
    return;
  }
}
