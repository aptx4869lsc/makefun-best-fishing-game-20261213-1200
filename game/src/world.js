import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#9fd8c0', size: 18 },
  { name: 'Bass', value: 9, color: '#5f8f5a', size: 26 },
  { name: 'Catfish', value: 14, color: '#8a7a5a', size: 34 },
  { name: 'Gar', value: 22, color: '#6f9bb5', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    time: 0,
    timeLeft: DAY_SECONDS,
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY + 40,
    fish: [],
    caught: [],
    totalEarned: 0,
    biteFlash: 0,
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.timeLeft = DAY_SECONDS;
  world.cast = false;
  world.fish = [];
  world.caught = [];
  world.hookX = ROD.tipX;
  world.hookY = ROD.tipY + 40;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    name: kind.name,
    value: kind.value,
    color: kind.color,
    size,
    x: 120 + world.random() * (FIELD_W - 240),
    y: 180 + world.random() * 380,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pull: 0,
  });
}

const FIELD_W = 1280;

export function step(world, actions, held, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  world.timeLeft -= dt;
  if (world.biteFlash > 0) world.biteFlash -= dt;

  if (actions & ACTION_CAST && !world.cast) {
    world.cast = true;
    world.hookX = ROD.tipX + (world.random() - 0.5) * 500;
    world.hookY = 200 + world.random() * 380;
  }

  if (world.cast) {
    if (held.reel()) {
      world.hookY -= 260 * dt;
      if (world.hookY < ROD.tipY + 40) {
        world.cast = false;
        const catchList = world.fish.filter((f) => f.state === FISH_STATE.HOOKED);
        for (const f of catchList) {
          world.caught.push({ name: f.name, value: f.value });
          world.totalEarned += f.value;
        }
        world.fish = world.fish.filter((f) => f.state !== FISH_STATE.HOOKED);
      }
    }
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE) {
        const dx = world.hookX - f.x;
        const dy = world.hookY - f.y;
        if (dx * dx + dy * dy < 900) {
          f.state = FISH_STATE.BITING;
          f.biteTimer = FISH.biteWindow;
        }
      } else if (f.state === FISH_STATE.BITING) {
        f.biteTimer -= dt;
        if (f.biteTimer <= 0) f.state = FISH_STATE.ESCAPING;
        if (held.reel()) {
          f.state = FISH_STATE.HOOKED;
          world.biteFlash = 0;
        }
      } else if (f.state === FISH_STATE.HOOKED) {
        f.x = world.hookX;
        f.y = world.hookY;
      } else if (f.state === FISH_STATE.ESCAPING) {
        f.y += FISH.escapeSpeed * dt;
        if (f.y > 700) f.state = FISH_STATE.IDLE;
      }
    }
  } else {
    if (world.random() < 0.02 && world.fish.length < FISH.maxOnLine) spawnFish(world);
  }

  if (world.timeLeft <= 0) {
    world.state = STATE_SHOP;
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key.startsWith('rod')) world.rod = key;
  else world.bait = key;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((s, f) => s + f.value, 0);
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}
