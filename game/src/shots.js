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
    world.hookY = FIELD.waterY + 180;
    world.fish = [
      { x: PLAYER.x + 60, y: world.hookY + 20, size: 22, color: '#7fb3d5', state: 2 },
      { x: PLAYER.x - 90, y: world.hookY - 40, size: 16, color: '#d5a76b', state: 0 },
      { x: PLAYER.x + 140, y: world.hookY + 60, size: 30, color: '#a76bd5', state: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.owned = { rod: true, bait: true };
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.caught = 47;
    return;
  }
}
