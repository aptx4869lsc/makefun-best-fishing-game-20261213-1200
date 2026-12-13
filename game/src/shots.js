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
    world.hook.x = ROD.tipX + 30;
    world.hook.y = 300;
    world.biteFish = world.fish[0];
    world.biteFish.state = 1;
    world.biteFish.x = world.hook.x;
    world.biteFish.y = world.hook.y;
    world.message = 'Guadalupe Bass on the line — reel!';
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 80;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 3;
    world.caught = [{ name: 'Alligator Gar', value: 40 }, { name: 'Channel Cat', value: 14 }];
    world.money = 54;
    world.debt = 31;
    world.message = 'Day 3 — caught 2 fish, $54, still owe $31';
    return;
  }
}
