import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#4f7d5a', size: 24 },
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 34 },
  { name: 'Gar', value: 22, color: '#8a9a6b', size: 40 },
  { name: 'Pike', value: 35, color: '#3d6b5a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    caught: 0,
    cast: false,
    hook: null,
    fish: [],
    owned: [],
    biteTimer: 0,
    hooked: null,
    log: [],
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hook = null;
  world.fish = [];
  world.hooked = null;
  world.biteTimer = 0;
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.wasPressed([16])) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.wasPressed([32])) {
      Object.assign(world, createWorld(1));
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.wasPressed([4])) {
      world.state = STATE_PLAY;
      return;
    }
    if (input.wasPressed([8])) buy(world, 'rod2');
    return;
  }
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    return;
  }
  if (input.wasPressed([1]) && !world.cast) {
    world.cast = true;
    world.hook = { x: ROD.tipX + 26, y: FIELD.waterY + 40 };
    world.biteTimer = 0.6 + world.random() * 1.4;
  }
  if (world.cast && world.hook) {
    world.hook.y += PLAYER.lineSpeed * dt;
    if (world.hook.y > FIELD.height - 30) {
      world.hook.y = FIELD.height - 30;
    }
    if (world.hooked) {
      if (input.isDown([2])) {
        world.hooked.power = (world.hooked.power || 0) + dt;
      }
      world.hook.x = ROD.tipX + 26 + Math.sin(world.hooked.power * 3) * 30;
      world.hook.y -= 20 * dt;
      if (world.hooked.power > 2) {
        world.money += world.hooked.value;
        world.caught += 1;
        world.log.push(world.hooked.name);
        world.hooked = null;
        world.cast = false;
        world.hook = null;
      }
    } else {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
        world.hooked = { ...kind, power: 0 };
      }
    }
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.owned.includes(item.name)) return;
  if (world.money < item.price) return;
  world.money -= item.price;
  world.owned.push(item.name);
}

export function dayWorth(world) {
  return world.money + world.caught * 2;
}
