import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7d4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 38 },
  { name: 'Gar', value: 22, color: '#8a9a6b', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0, dir: 1 },
    fish: [],
    bite: null,
    biteTimer: 0,
    reelPulse: 0,
    message: '',
    random,
  };
  for (let i = 0; i < 14; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind, size,
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 80),
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
  });
}

function biteChance(world) {
  const bait = SHOP[world.bait] || SHOP.bait;
  return 0.35 * (bait.biteMul || 1);
}

export function step(world, input, dt) {
  if (world.state === STATE_PLAY) {
    world.time += dt;
    moveFish(world, dt);
    updateHook(world, input, dt);
    checkBites(world, dt);
    updateBite(world, input, dt);
  }
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
    if (f.state === FISH_STATE.ESCAPING) {
      f.y -= 60 * dt;
      if (f.y < FIELD.waterY + 20) {
        f.state = FISH_STATE.IDLE;
        f.y = FIELD.height - 60;
      }
    }
  }
}

function updateHook(world, input, dt) {
  const h = world.hook;
  if (!h.cast) {
    if (input.isDown([ACTION_CAST])) {
      h.cast = true;
      h.x = ROD.tipX;
      h.y = ROD.tipY;
      h.dir = 1;
    }
    return;
  }
  const reeling = input.isDown([ACTION_REEL]);
  if (reeling) world.reelPulse = 1;
  else world.reelPulse = Math.max(0, world.reelPulse - dt * 3);
  const speed = PLAYER.lineSpeed * (reeling ? 1 : 0.35);
  if (h.dir > 0) h.y += speed * dt;
  else h.y -= speed * dt;
  if (h.y >= FIELD.height - 40) { h.y = FIELD.height - 40; h.dir = -1; }
  if (h.y <= ROD.tipY + 10) { h.y = ROD.tipY + 10; h.dir = 1; }
  if (input.wasPressed([ACTION_CAST])) h.dir *= -1;
}

function checkBites(world, dt) {
  const h = world.hook;
  if (world.bite) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - h.x, dy = f.y - h.y;
    if (dx * dx + dy * dy < 900) {
      if (world.random() < biteChance(world) * dt) {
        f.state = FISH_STATE.BITING;
        world.bite = f;
        world.biteTimer = FISH.biteWindow;
      }
    }
  }
}

function updateBite(world, input, dt) {
  if (!world.bite) return;
  const f = world.bite;
  world.biteTimer -= dt;
  if (input.isDown([ACTION_REEL])) {
    f.state = FISH_STATE.HOOKED;
    world.bite = null;
    world.message = 'Hooked ' + f.kind.name + '!';
    return;
  }
  if (world.biteTimer <= 0) {
    f.state = FISH_STATE.ESCAPING;
    world.bite = null;
    world.message = 'It got away.';
  }
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayEarned = 0;
  world.hook.cast = false;
  world.hook.y = ROD.tipY;
  world.bite = null;
  world.message = 'Day ' + world.day + ' — cast with Space.';
}

export function nextDay(world) {
  world.day += 1;
  world.money += world.dayEarned - DOCK_FEE;
  if (world.day > MAX_DAY || world.money < 0) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item) return false;
  if (world.money < item.price) {
    world.message = 'Not enough for ' + item.name + '.';
    return false;
  }
  world.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') world.rod = key;
  else world.bait = key;
  world.message = 'Bought ' + item.name + '.';
  return true;
}
