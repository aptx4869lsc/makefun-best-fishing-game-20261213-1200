import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8a3a', size: 24 },
  { name: 'Catfish', value: 12, color: '#6b5b4a', size: 30 },
  { name: 'Gar', value: 20, color: '#8a9a5b', size: 38 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    coins: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    earned: 0,
    cast: false,
    reeling: false,
    hookDepth: 0,
    fish: [],
    hooked: null,
    pullForce: 0,
    random: createRandom(seed),
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.reeling = false;
  world.hookDepth = 0;
  world.fish = [];
  world.hooked = null;
  world.bait = Math.max(world.bait, START_BAIT);
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    return;
  }
  if (world.cast && world.hookDepth < 320) {
    world.hookDepth += 260 * dt;
  }
  if (world.reeling && world.hookDepth > 0) {
    world.hookDepth -= 200 * dt;
    if (world.hookDepth <= 0) {
      world.cast = false;
      world.hookDepth = 0;
    }
  }
  if (world.hooked) {
    const f = world.hooked;
    f.y = ROD.tipY + world.hookDepth;
    f.x += (PLAYER.x - f.x) * 0.04;
    world.pullForce = FISH.pullBase + Math.sin(world.time * 6) * FISH.pullSpread;
    if (world.reeling && world.hookDepth <= 0) {
      world.coins += f.value;
      world.caught += 1;
      world.earned += f.value;
      world.hooked = null;
      world.cast = false;
    }
    return;
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE && world.cast && world.hookDepth > 60) {
      const dx = f.x - PLAYER.x;
      const dy = f.y - (ROD.tipY + world.hookDepth);
      if (Math.hypot(dx, dy) < 40) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) f.state = FISH_STATE.ESCAPING;
      if (world.reeling) {
        f.state = FISH_STATE.HOOKED;
        world.hooked = f;
      }
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += 60 * dt;
    }
  }
  if (world.fish.length < 8 && world.random() < 0.04) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({
      x: PLAYER.x + (world.random() - 0.5) * 500,
      y: FIELD.waterY + 80 + world.random() * 400,
      size: kind.size,
      color: kind.color,
      state: FISH_STATE.IDLE,
      value: kind.value,
      biteTimer: 0,
    });
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (item && world.coins >= item.price) {
    world.coins -= item.price;
  }
}

export function dayWorth(world) {
  return world.earned - DOCK_FEE * world.day;
}

export function nextDay(world) {
  world.day += 1;
  world.coins -= DOCK_FEE;
  if (world.day > MAX_DAY || world.coins < 0) {
    world.state = STATE_OVER;
  }
}
