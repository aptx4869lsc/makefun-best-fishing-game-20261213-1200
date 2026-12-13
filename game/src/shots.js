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
    world.hook.cast = true;
    world.hook.x = 900;
    world.hook.y = 420;
    world.hook.depth = 250;
    world.message = 'Bite! Reel with R now.';
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 84;
    world.rodLevel = 1;
    world.message = 'Shop — buy with U, close with B.';
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 3;
    world.casts = 9;
    world.caught = 4;
    world.dayValue = 38;
    world.message = 'Day 3 done. Worth 33 coins.';
    return;
  }
}
