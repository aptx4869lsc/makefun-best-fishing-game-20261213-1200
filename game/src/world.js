import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#4f7d5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 36 },
  { name: 'Gar', value: 22, color: '#8a9a6a', size: 44 },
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
    baitBoost: 1,
    escapeBoost: 1,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    caught: [],
    bite: null,
    biteTimer: 0,
    pull: 0,
    log: [],
    dayWorth: 0,
    over: false,
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.fish = [];
  world.caught = [];
  world.bite = null;
  world.biteTimer = 0;
  world.pull = 0;
  world.dayWorth = 0;
  world.over = false;
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 120),
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    value: Math.round(kind.value * (size / kind.size)),
  });
}

export function step(world, input) {
  if (world.state === STATE_TITLE) {
    if (input.start) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.restart) startDay(world);
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.upgrade) buy(world, 'rod2');
    return;
  }
  world.time += STEP;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  if (input.cast && !world.cast) {
    world.cast = true;
    world.hookY = ROD.tipY;
    world.bait = world.bait > 0 ? world.bait - 1 : 0;
  }
  if (world.cast) {
    world.hookY += PLAYER.lineSpeed * STEP;
    if (world.hookY > FIELD.height - 40) world.hookY = FIELD.height - 40;
    if (input.reel) world.hookY -= PLAYER.lineSpeed * 1.4 * STEP;
    world.hookY = Math.max(ROD.tipY, world.hookY);
    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - ROD.tipX;
      const dy = f.y - world.hookY;
      if (dx * dx + dy * dy < (f.size + HOOK.radius) * (f.size + HOOK.radius)) {
        f.state = FISH_STATE.BITING;
        world.bite = f;
        world.biteTimer = FISH.biteWindow;
      }
    }
  }
  if (world.bite) {
    world.biteTimer -= STEP;
    if (world.biteTimer <= 0) {
      world.bite.state = FISH_STATE.ESCAPING;
      world.bite = null;
    } else if (input.reel) {
      world.bite.state = FISH_STATE.HOOKED;
    }
  }
  if (world.bite && world.bite.state === FISH_STATE.HOOKED) {
    world.pull += (world.bite.kind.value * 0.4) * STEP;
    world.hookY -= PLAYER.lineSpeed * 0.5 * STEP * world.rod.pullMul;
    if (world.hookY <= ROD.tipY + 6) {
      catchFish(world);
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
      f.x += f.vx * STEP;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx = -f.vx;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * world.escapeBoost * STEP;
      if (f.y > FIELD.height + 60) f.state = FISH_STATE.IDLE, f.y = FIELD.waterY + 60 + world.random() * 200;
    }
  }
}

function catchFish(world) {
  const f = world.bite;
  world.caught.push({ name: f.kind.name, value: f.value });
  world.dayWorth += f.value;
  world.money += f.value;
  world.log.push(`Day ${world.day}: caught ${f.kind.name} worth $${f.value}`);
  f.state = FISH_STATE.IDLE;
  f.y = FIELD.waterY + 60 + world.random() * 200;
  world.bite = null;
}

function endDay(world) {
  world.state = STATE_SHOP;
  world.money -= DOCK_FEE;
  world.log.push(`Day ${world.day} dock fee $${DOCK_FEE}, day worth $${world.dayWorth}`);
  if (world.day >= MAX_DAY || world.money < 0) {
    world.state = STATE_OVER;
    world.over = true;
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key === 'rod2' || key === 'rod3') world.rod = item;
  if (key === 'bait') { world.bait += 3; world.baitBoost = item.biteMul; }
  if (key === 'line') world.escapeBoost = item.escapeMul;
  world.log.push(`Bought ${item.name} for $${item.price}`);
  return true;
}

export function dayWorth(world) {
  return world.dayWorth;
}
