import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Catfish', value: 9, color: '#5d6d7e', size: 26 },
  { name: 'Bass', value: 14, color: '#4a6fa5', size: 22 },
  { name: 'Gar', value: 22, color: '#6b8e23', size: 34 },
  { name: 'Sturgeon', value: 40, color: '#78909c', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    coins: START_MONEY,
    caught: 0,
    dayWorth: 0,
    cast: false,
    reeling: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY + 40,
    fish: [],
    rod: SHOP.rod,
    bait: SHOP.bait,
    random,
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.reeling = false;
  world.fish = [];
  world.hookX = ROD.tipX;
  world.hookY = ROD.tipY + 40;
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    world.dayWorth = dayWorth(world);
    return;
  }
  if (world.cast) {
    world.hookY += 180 * dt;
    if (world.hookY > FIELD_H - 40) world.hookY = FIELD_H - 40;
  }
  if (world.reeling) {
    world.hookY -= 260 * dt;
    if (world.hookY < ROD.tipY + 30) {
      const f = world.fish.find((x) => x.state === FISH_STATE.HOOKED);
      if (f) {
        world.coins += f.value;
        world.caught += 1;
        f.state = FISH_STATE.IDLE;
        f.x = -999;
      }
      world.cast = false;
      world.reeling = false;
      world.hookY = ROD.tipY + 40;
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += (world.hookX - f.x) * 0.4 * dt;
      f.y += (world.hookY - f.y) * 0.4 * dt;
      if (Math.hypot(f.x - world.hookX, f.y - world.hookY) < FISH.radius + f.size * 0.5) {
        f.state = FISH_STATE.BITING;
        f.bite = 1.1;
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
      if (world.reeling) f.state = FISH_STATE.HOOKED;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += (f.x < world.hookX ? -1 : 1) * 60 * dt;
    }
  }
  if (world.fish.length < FISH.maxOnLine && world.random() < 0.02) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({ ...kind, x: 200 + world.random() * 880, y: 200 + world.random() * 380, state: FISH_STATE.IDLE });
  }
}

const FIELD_H = 720;

export function buy(world, key) {
  const item = SHOP[key];
  if (item && world.coins >= item.price) {
    world.coins -= item.price;
    if (key.startsWith('rod')) world.rod = item;
    else world.bait = item;
  }
}

export function dayWorth(world) {
  return world.caught * 6 - DOCK_FEE;
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) world.state = STATE_OVER;
}
