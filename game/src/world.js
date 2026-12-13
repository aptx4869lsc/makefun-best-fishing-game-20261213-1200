import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a8f5a', size: 24 },
  { name: 'Catfish', value: 14, color: '#8a7a5a', size: 34 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    caught: 0,
    cast: false,
    hook: { x: ROD.tipX, y: ROD.tipY },
    fish: [],
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    random,
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.fish = [];
  world.hook = { x: ROD.tipX, y: ROD.tipY };
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.consume(16)) startDay(world);
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.consume(4)) world.state = STATE_PLAY;
    if (input.consume(8)) buy(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.consume(32)) {
      world.state = STATE_TITLE;
      world.day = 1;
      world.money = START_MONEY;
      world.caught = 0;
    }
    return;
  }
  world.time += dt;
  if (input.consume(1)) world.cast = true;
  if (input.consume(2) && world.cast) {
    world.hook.y -= 420 * dt;
    if (world.hook.y < FIELD.waterY + 40) {
      world.hook.y = FIELD.waterY + 40;
      world.cast = false;
      world.fish.push(spawnFish(world));
    }
  }
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
  }
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  return {
    x: ROD.tipX + (world.random() - 0.5) * 200,
    y: FIELD.waterY + 60 + world.random() * 300,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
  };
}

export function buy(world) {
  if (world.money >= 40 && world.rod === SHOP.rod) { world.rod = SHOP.rod2; world.money -= 40; }
  else if (world.money >= 120 && world.rod === SHOP.rod2) { world.rod = SHOP.rod3; world.money -= 120; }
  else if (world.money >= 15 && world.bait === SHOP.bait) { world.bait = SHOP.bait2; world.money -= 15; }
  else if (world.money >= 45 && world.bait === SHOP.bait2) { world.bait = SHOP.bait3; world.money -= 45; }
}

export function dayWorth(world) {
  return world.caught * 5 + world.money;
}

export function nextDay(world) {
  world.day += 1;
  startDay(world);
}
