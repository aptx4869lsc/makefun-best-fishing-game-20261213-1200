import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a647', size: 20 },
  { name: 'Bass', value: 9, color: '#4a7c59', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6d4f', size: 34 },
  { name: 'Gar', value: 22, color: '#6b7f8a', size: 40 },
  { name: 'Sturgeon', value: 35, color: '#9aa7b0', size: 46 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: START_BAIT,
    caught: [],
    totalValue: 0,
    dayValue: 0,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    hooked: null,
    biteTimer: 0,
    reelProgress: 0,
    random: createRandom(seed),
    log: [],
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayValue = 0;
  world.caught = [];
  world.cast = false;
  world.hookY = ROD.tipY;
  world.fish = [];
  world.hooked = null;
  world.biteTimer = 0;
  world.reelProgress = 0;
  world.log = [];
}

export function step(world, dt, actions) {
  if (world.state === STATE_TITLE || world.state === STATE_OVER) return;
  if (world.state === STATE_SHOP) return;

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    world.totalValue += world.dayValue;
    return;
  }

  if (actions.includes(ACTION_CAST) && !world.cast && !world.hooked) {
    world.cast = true;
    world.hookY = ROD.tipY;
    world.biteTimer = 0.5 + world.random() * 2.5;
  }

  if (world.cast && !world.hooked) {
    world.hookY += PLAYER.lineSpeed * dt;
    if (world.hookY > FIELD.height - 40) {
      world.hookY = FIELD.height - 40;
    }
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
      world.hooked = {
        kind,
        state: FISH_STATE.BITING,
        timer: FISH.biteWindow,
        pull: FISH.pullBase + world.random() * FISH.pullSpread,
        size: kind.size,
      };
      world.fish.push(world.hooked);
    }
  }

  if (world.hooked) {
    const fish = world.hooked;
    if (fish.state === FISH_STATE.BITING) {
      fish.timer -= dt;
      if (fish.timer <= 0) {
        fish.state = FISH_STATE.ESCAPING;
        fish.escapeVy = FISH.escapeSpeed * (0.5 + world.random());
      }
    } else if (fish.state === FISH_STATE.ESCAPING) {
      world.hookY -= fish.escapeVy * dt;
      if (world.hookY <= ROD.tipY) {
        world.hooked = null;
        world.cast = false;
        world.fish = world.fish.filter((f) => f !== fish);
      }
    }
  }

  if (world.hooked && actions.includes(ACTION_REEL)) {
    const fish = world.hooked;
    if (fish.state === FISH_STATE.BITING) {
      fish.state = FISH_STATE.HOOKED;
      fish.timer = 0;
    }
    if (fish.state === FISH_STATE.HOOKED) {
      world.reelProgress += dt * 100 * world.rod.pullMul / fish.pull;
      world.hookY -= PLAYER.lineSpeed * dt * world.rod.pullMul;
      if (world.hookY <= ROD.tipY) {
        world.caught.push(fish.kind);
        world.dayValue += fish.kind.value;
        world.log.push({ name: fish.kind.name, value: fish.kind.value });
        world.hooked = null;
        world.cast = false;
        world.fish = world.fish.filter((f) => f !== fish);
        world.reelProgress = 0;
      }
    }
  }
}

export function buy(world, item) {
  if (world.money >= item.price) {
    world.money -= item.price;
    if (item.pullMul) world.rod = item;
    if (item.biteMul) world.bait = item;
    return true;
  }
  return false;
}

export function dayWorth(world) {
  return world.dayValue;
}
