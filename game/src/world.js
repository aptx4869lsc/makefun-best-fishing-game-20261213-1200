import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8c5e0', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7d4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 36 },
  { name: 'Gar', value: 22, color: '#8a9a6a', size: 42 },
  { name: 'Gar Pike', value: 40, color: '#4a6a5a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    caught: [],
    log: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY, inWater: false, line: 0 },
    cast: false,
    bite: null,
    biteTimer: 0,
    reelPulse: 0,
    dayTime: DAY_SECONDS,
    totalValue: 0,
    dayValue: 0,
    over: false,
    random,
  };
  for (let i = 0; i < 14; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + world.random() * 0.5);
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 380,
    vx: (world.random() - 0.5) * 60,
    vy: (world.random() - 0.5) * 30,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pullX: 0,
    pullY: 0,
    value: Math.round(kind.value * (size / kind.size)),
  });
}

const FIELD_W = 1280;

export function step(world, actions) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      const seed = (world.random() * 1e9) | 0;
      Object.assign(world, createWorld(seed));
      world.state = STATE_TITLE;
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_SHOP) world.state = STATE_PLAY;
    return;
  }
  if (actions & ACTION_SHOP) {
    world.state = STATE_SHOP;
    return;
  }

  world.time += STEP;
  world.dayTime -= STEP;
  if (world.dayTime <= 0) {
    endDay(world);
    return;
  }

  moveFish(world);
  moveHook(world, actions);
  tryBite(world);
  if (world.bite) {
    world.biteTimer -= STEP;
    if (world.biteTimer <= 0) {
      escapeFish(world);
    }
  }
  if (actions & ACTION_CAST && !world.cast && !world.bite) {
    world.cast = true;
    world.hook.inWater = true;
    world.hook.y = 200;
  }
}

function moveFish(world) {
  for (const f of world.fish) {
    if (f.state === FISH_STATE.HOOKED) continue;
    f.x += f.vx * STEP;
    f.y += f.vy * STEP;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    if (f.y < 180 || f.y > 620) f.vy *= -1;
    if (f.state === FISH_STATE.ESCAPING) {
      f.y -= 40 * STEP;
      if (f.y < 140) f.state = FISH_STATE.IDLE;
    }
  }
}

function moveHook(world, actions) {
  if (!world.hook.inWater) return;
  const reel = (actions & ACTION_REEL) ? 1 : 0;
  const speed = PLAYER.lineSpeed * (reel ? 1 : 0.15) * SHOP[world.rod].pullMul;
  world.hook.y -= speed * STEP * (reel ? 1 : 0.2);
  if (world.hook.y < ROD.tipY + 20) {
    world.hook.y = ROD.tipY + 20;
    if (world.bite) {
      catchFish(world);
    } else {
      world.hook.inWater = false;
      world.cast = false;
    }
  }
  if (world.hook.y > 620) world.hook.y = 620;
}

function tryBite(world) {
  if (world.bite || !world.hook.inWater) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - world.hook.x;
    const dy = f.y - world.hook.y;
    if (dx * dx + dy * dy < 900) {
      f.state = FISH_STATE.BITING;
      world.bite = f;
      world.biteTimer = FISH.biteWindow;
      return;
    }
  }
}

function catchFish(world) {
  const f = world.bite;
  if (!f) return;
  f.state = FISH_STATE.HOOKED;
  world.caught.push(f);
  world.dayValue += f.value;
  world.totalValue += f.value;
  world.log.unshift({ day: world.day, name: f.kind.name, value: f.value });
  world.bite = null;
  world.hook.inWater = false;
  world.cast = false;
  if (world.caught.length % LEVEL_UP === 0) {
    world.money += 5;
  }
}

function escapeFish(world) {
  const f = world.bite;
  if (!f) return;
  f.state = FISH_STATE.ESCAPING;
  world.bite = null;
  world.cast = false;
  world.hook.inWater = false;
}

function endDay(world) {
  world.dayValue = world.caught.reduce((s, f) => s + f.value, 0);
  world.money += world.dayValue - DOCK_FEE;
  world.state = STATE_OVER;
  world.over = true;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.dayTime = DAY_SECONDS;
  world.dayValue = 0;
  world.caught = [];
  world.hook = { x: ROD.tipX, y: ROD.tipY, inWater: false, line: 0 };
  world.cast = false;
  world.bite = null;
}

export function buy(world, item) {
  const def = SHOP[item];
  if (!def || world.money < def.price) return false;
  world.money -= def.price;
  if (item.startsWith('rod')) world.rod = item;
  else world.bait = item;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((s, f) => s + f.value, 0);
}
