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
    world.hook = { x: ROD.tipX + 40, y: FIELD.waterY + 180 };
    for (let i = 0; i < 4; i++) {
      world.fish.push({
        x: 300 + i * 260, y: FIELD.waterY + 160 + i * 60, size: 18 + i * 4,
        color: '#7fb3d5', state: 0, value: 3, kind: 'Bluegill',
      });
    }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.coins = 84;
    world.rod = 'Cheap Rod';
    world.bait = 'Worms';
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.coins = 96;
    world.debt = 64;
    return;
  }
}
