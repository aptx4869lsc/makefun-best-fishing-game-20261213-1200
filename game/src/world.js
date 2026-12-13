import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8a4a', size: 26 },
  { name: 'Catfish', value: 15, color: '#6b5a4a', size: 34 },
  { name: 'Pike', value: 25, color: '#4a7d6b', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    coins: START_MONEY,
    bait: START_BAIT,
    cast: false,
    hookDepth: 0,
    fish: [],
    caught: [],
    owned: { rod: true, bait: true },
    pullMul: 1.0,
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    name: kind.name,
    value: kind.value,
    color: kind.color,
    size: kind.size,
    x: 120 + world.random() * 1040,
    y: FIELD.waterY + 40 + world.random() * 500,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = DAY_SECONDS;
  world.cast = false;
  world.hookDepth = 0;
  world.caught = [];
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function step(world, input, dt) {
  if (world.state === STATE_PLAY) {
    world.time -= dt;
    if (world.time <= 0) {
      world.time = 0;
      world.state = STATE_OVER;
      return;
    }
    if (input.pressed(ACTION_SHOP)) {
      world.state = STATE_SHOP;
      return;
    }
    if (input.pressed(ACTION_CAST) && !world.cast) {
      world.cast = true;
      world.hookDepth = 0;
    }
    if (world.cast) {
      if (input.held(ACTION_REEL)) {
        world.hookDepth -= PLAYER.lineSpeed * dt;
        if (world.hookDepth < 0) world.hookDepth = 0;
      } else {
        world.hookDepth += 40 * dt;
      }
      const hookY = ROD.tipY + world.hookDepth;
      for (const f of world.fish) {
        if (f.state === FISH_STATE.IDLE && Math.abs(f.x - ROD.tipX) < 30 && Math.abs(f.y - hookY) < 30) {
          f.state = FISH_STATE.BITING;
          f.biteTimer = FISH.biteWindow;
        }
        if (f.state === FISH_STATE.BITING) {
          f.biteTimer -= dt;
          if (f.biteTimer <= 0) f.state = FISH_STATE.ESCAPING;
        }
        if (f.state === FISH_STATE.HOOKED) {
          f.x = ROD.tipX;
          f.y = hookY;
          if (world.hookDepth <= 0) {
            world.caught.push(f);
            world.fish.splice(world.fish.indexOf(f), 1);
            world.cast = false;
            spawnFish(world);
          }
        }
      }
      if (input.held(ACTION_REEL)) {
        for (const f of world.fish) {
          if (f.state === FISH_STATE.BITING) f.state = FISH_STATE.HOOKED;
        }
      }
    }
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
        f.x += f.vx * dt;
        if (f.x < 100 || f.x > 1180) f.vx *= -1;
        if (f.state === FISH_STATE.ESCAPING && world.random() < 0.01) f.state = FISH_STATE.IDLE;
      }
    }
  } else if (world.state === STATE_SHOP) {
    if (input.pressed(ACTION_SHOP)) world.state = STATE_PLAY;
  } else if (world.state === STATE_OVER) {
    if (input.pressed(ACTION_RESTART)) {
      world.day = 1;
      world.coins = START_MONEY;
      startDay(world);
    }
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.owned[key]) return false;
  if (world.coins < item.price) return false;
  world.coins -= item.price;
  world.owned[key] = true;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') world.pullMul = item.pullMul;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((s, f) => s + f.value, 0);
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}
