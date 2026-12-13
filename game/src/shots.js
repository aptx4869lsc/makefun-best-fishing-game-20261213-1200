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
    world.hook.y = 300;
    world.hook.x = 500;
    world.fish = [];
    for (let i = 0; i < 5; i++) {
      world.spawnFish();
      const f = world.fish[world.fish.length - 1];
      f.x = 300 + i * 120;
      f.y = 280 + i * 60;
    }
    const bass = world.fish[2];
    bass.state = 1;
    world.biteFish = bass;
    world.biteTimer = 0.6;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.dayWorth = 34;
    world.caught = [
      { name: 'Bluegill', value: 3, size: 16 },
      { name: 'Bass', value: 9, size: 28 },
      { name: 'Catfish', value: 14, size: 38 },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalWorth = 142;
    return;
  }
}
