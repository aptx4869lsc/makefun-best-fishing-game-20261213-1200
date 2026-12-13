import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8aa8', size: 24 },
  { name: 'Catfish', value: 15, color: '#8a7d6b', size: 34 },
  { name: 'Gar', value: 30, color: '#6b8e7b', size: 42 },
  { name: 'Sturgeon', value: 60, color: '#9aa5b1', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    caught: [],
    bite: null,
    log: [],
    dayWorth: 0,
    totalWorth: 0,
    over: false,
    random,
  };
  for (let i = 0; i < 8; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * FISH.minSize;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 400,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteT: 0,
    pull: 0,
    color: kind.color,
  });
}

const FIELD_W = 1280;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.fish = [];
  world.caught = [];
  world.bite = null;
  world.dayWorth = 0;
  world.over = false;
  for (let i = 0; i < 8; i++) spawnFish(world);
}

function biteChance(world) {
  const bait = SHOP[world.bait] || SHOP.bait;
  return 0.02 * bait.biteMul * (1 + world.day * 0.1);
}

export function step(world, dt, actions) {
  if (world.state === STATE_PLAY) {
    world.time += dt;
    if (actions & ACTION_CAST && !world.cast) {
      world.cast = true;
      world.hookY = ROD.tipY;
    }
    if (world.cast) {
      if (actions & ACTION_REEL) world.hookY -= PLAYER.lineSpeed * dt;
      else world.hookY += PLAYER.lineSpeed * 0.6 * dt;
      world.hookY = Math.max(ROD.tipY, Math.min(700, world.hookY));
    }
    for (const f of world.fish) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
      if (f.state === FISH_STATE.IDLE && world.cast && world.random() < biteChance(world) * dt * 60) {
        f.state = FISH_STATE.BITING;
        f.biteT = FISH.biteWindow;
      }
      if (f.state === FISH_STATE.BITING) {
        f.biteT -= dt;
        if (f.biteT <= 0) f.state = FISH_STATE.ESCAPING;
      }
    }
    if (world.bite && actions & ACTION_REEL) {
      const f = world.bite;
      f.pull += FISH.pullBase * dt;
      world.hookY -= (FISH.pullSpread - f.pull) * dt * 0.5;
      if (f.pull > 60 / world.rod.pullMul) {
        world.caught.push(f);
        world.dayWorth += f.kind.value;
        world.log.push({ name: f.kind.name, value: f.kind.value });
        f.state = FISH_STATE.IDLE;
        f.x = 80 + world.random() * (FIELD_W - 160);
        f.y = 200 + world.random() * 400;
        world.bite = null;
      }
    }
    if (world.time >= DAY_SECONDS) {
      world.state = STATE_SHOP;
      world.totalWorth += world.dayWorth;
    }
  }
}

export function buy(world, item) {
  const def = SHOP[item];
  if (!def || world.money < def.price) return false;
  world.money -= def.price;
  if (item === 'rod' || item === 'rod2' || item === 'rod3') world.rod = def;
  else world.bait = item;
  return true;
}

export function dayWorth(world) {
  return world.dayWorth;
}
