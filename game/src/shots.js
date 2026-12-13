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
    world.hook.depth = 120;
    world.message = 'A bluegill is biting! Reel in!';
    world.bite = { kind: { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 }, size: 18, x: PLAYER.x + 20, y: FIELD.waterY + 120, vx: 30, state: 1, biteT: 1 };
    world.reelPct = 0.4;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [{ name: 'Bluegill' }, { name: 'Bass' }, { name: 'Catfish' }];
    world.money = 84;
    return;
  }
}
