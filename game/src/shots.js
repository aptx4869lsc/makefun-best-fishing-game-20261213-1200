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
    world.hookY = 300;
    world.hookTargetY = 300;
    const f = world.fish[0];
    if (f) { f.x = ROD.tipX; f.y = 320; f.state = 1; }
    world.hooked = f || null;
    world.biteTimer = 0.8;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = 30;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.time = DAY_SECONDS;
    world.log = [
      'Day 1: caught Bluegill worth $3',
      'Day 1: caught Perch worth $5',
      'Day 1: caught Bass worth $9',
      'Day 1 ended: bank $34',
    ];
    return;
  }
}
