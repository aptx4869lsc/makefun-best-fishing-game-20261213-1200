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
    world.hook.depth = 200;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 40 + world.hook.depth;
    world.bite = { kind: { name: 'Bass', value: 14, color: '#5a7d4a', size: 32 }, timer: 1.1, state: 1 };
    world.tension = 40;
    world.message = 'A Bass is biting!';
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 60;
    world.message = 'Shop open';
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalEarned = 142;
    world.message = 'Vacation over. You earned 142 coins.';
    return;
  }
}
