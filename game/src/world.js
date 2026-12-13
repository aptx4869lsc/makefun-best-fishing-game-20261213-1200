import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a3c9a8', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8aa0', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7f6f', size: 36 },
  { name: 'Gar', value: 22, color: '#6b8e83', size: 42 },
  { name: 'Pike', value: 34, color: '#4f6d6a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    debt: 60,
    caught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, cast: false, depth: 0 },
    line: [],
    rod: SHOP.rod,
    bait: SHOP.bait,
    permit: null,
    bite: null,
    biteTimer: 0,
    message: '',
    messageTimer: 0,
    random,
    dayWorth: 0,
    totalWorth: 0,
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
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 120),
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    value: Math.round(kind.value * (0.7 + size / kind.size * 0.6)),
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = [];
  world.dayWorth = 0;
  world.hook.cast = false;
  world.hook.depth = 0;
  world.bite = null;
  world.fish.length = 0;
  for (let i = 0; i < 6 + world.day; i++) spawnFish(world);
}

export function step(world, dt, actions) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      world.day = 1;
      world.money = START_MONEY;
      world.debt = 60;
      world.totalWorth = 0;
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_UPGRADE) buy(world, 'rod2');
    return;
  }
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  moveFish(world, dt);
  moveHook(world, dt, actions);
  tryBite(world, dt);
  if (world.bite && (actions & ACTION_REEL)) {
    world.bite = null;
    world.message = 'You reeled too slow — it got away.';
    world.messageTimer = 2;
  }
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
    }
  }
}

function moveHook(world, dt, actions) {
  const h = world.hook;
  if (actions & ACTION_CAST && !h.cast) {
    h.cast = true;
    h.depth = 0;
  }
  if (h.cast) {
    if (actions & ACTION_REEL) h.depth -= PLAYER.lineSpeed * dt;
    else h.depth += 40 * dt;
    h.depth = Math.max(0, Math.min(FIELD.height - FIELD.waterY - 40, h.depth));
    h.x = ROD.tipX;
    h.y = FIELD.waterY + h.depth;
  }
}

function tryBite(world, dt) {
  const h = world.hook;
  if (!h.cast || world.bite) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - h.x;
    const dy = f.y - h.y;
    if (dx * dx + dy * dy < (f.size + HOOK.radius) * (f.size + HOOK.radius)) {
      f.state = FISH_STATE.BITING;
      world.bite = f;
      world.biteTimer = FISH.biteWindow;
      return;
    }
  }
}

function endDay(world) {
  world.state = STATE_SHOP;
  world.dayWorth = world.caught.reduce((s, c) => s + c.value, 0);
  world.totalWorth += world.dayWorth;
  const fee = DOCK_FEE * (world.permit ? SHOP.license.feeMul : 1);
  world.money += world.dayWorth - fee;
  world.debt = Math.max(0, world.debt - world.dayWorth);
  if (world.day >= MAX_DAY || world.debt <= 0) {
    world.state = STATE_OVER;
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') world.rod = SHOP[key];
  if (key === 'bait' || key === 'bait2') world.bait = SHOP[key];
  if (key === 'license') world.permit = SHOP[key];
  return true;
}

export function dayWorth(world) {
  return world.dayWorth;
}
