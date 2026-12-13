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
    world.hook.y = ROD.tipY + 40 + world.hook.depth;
    world.hook.x = ROD.tipX + 40;
    world.message = 'Bite! Reel now';
    world.bite = { state: 1, kind: world.fish[0].kind, size: 24, x: world.hook.x + 20, y: world.hook.y, biteAt: 11 };
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    world.message = 'Shop — buy with U';
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = world.fish.slice(0, 5).map((f) => ({ kind: f.kind }));
    world.message = 'The season is over';
    return;
  }
}
