import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d6d7e', size: 24 },
  { name: 'Catfish', value: 14, color: '#8d6e63', size: 34 },
  { name: 'Gar', value: 22, color: '#6b8e23', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    caught: 0,
    dayEarned: 0,
    totalEarned: 0,
    rodLevel: 0,
    baitLevel: 0,
    hook: { x: ROD.tipX, y: ROD.tipY + 40, active: false, vx: 0, vy: 0 },
    fish: [],
    biteTimer: 0,
    hooked: null,
    random,
  };
  return world;
}

export function startDay(world) {
  world.time = 0;
  world.dayEarned = 0;
  world.hook.active = false;
  world.hooked = null;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  world.fish.push({
    x: 100 + world.random() * (FIELD_W - 200),
    y: 150 + world.random() * 400,
    size, color: kind.color, value: kind.value, kind: kind.name,
    state: FISH_STATE.IDLE, vx: (world.random() - 0.5) * 40, vy: 0,
  });
}

const FIELD_W = 1280;

export function step(world, pressed, reelHeld, dt) {
  if (world.state === STATE_TITLE) {
    if (pressed.has(16)) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (pressed.has(32)) { Object.assign(world, createWorld(1)); world.state = STATE_TITLE; }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (pressed.has(ACTION_SHOP)) world.state = STATE_PLAY;
    return;
  }
  if (pressed.has(ACTION_SHOP)) { world.state = STATE_SHOP; return; }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.money += world.dayEarned - DOCK_FEE;
    world.totalEarned += Math.max(0, world.dayEarned - DOCK_FEE);
    if (world.day >= MAX_DAY || world.money < 0) { world.state = STATE_OVER; return; }
    world.day++;
    startDay(world);
    return;
  }

  const hook = world.hook;
  if (pressed.has(ACTION_CAST) && !hook.active) {
    hook.active = true;
    hook.x = ROD.tipX;
    hook.y = ROD.tipY + 40;
    hook.vy = 180;
  }
  if (hook.active) {
    hook.vy += 60 * dt;
    hook.y += hook.vy * dt;
    if (hook.y > 660) { hook.active = false; }
    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - hook.x, dy = f.y - hook.y;
      if (dx * dx + dy * dy < (f.size + 10) * (f.size + 10)) {
        f.state = FISH_STATE.HOOKED;
        world.hooked = f;
        world.biteTimer = FISH.biteWindow;
        break;
      }
    }
  }
  if (world.hooked) {
    const f = world.hooked;
    world.biteTimer -= dt;
    if (reelHeld) {
      f.y -= 90 * dt;
      f.x += (PLAYER.x - f.x) * 0.8 * dt;
      if (f.y < ROD.tipY + 30) {
        world.money += f.value;
        world.dayEarned += f.value;
        world.caught++;
        f.state = FISH_STATE.IDLE;
        world.hooked = null;
        spawnFish(world);
      }
    } else {
      f.y += FISH.pullBase * dt;
      f.x += Math.sin(world.time * 3) * FISH.pullSpread * dt;
    }
    if (world.biteTimer <= 0 || f.y > 680) {
      f.state = FISH_STATE.ESCAPING;
      f.vy = -FISH.escapeSpeed;
      world.hooked = null;
      setTimeout(() => { f.state = FISH_STATE.IDLE; }, 800);
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      f.y += Math.sin(world.time * 2 + f.x) * 8 * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    }
  }
}

export function buy(world, item) {
  const price = SHOP[item]?.price ?? 0;
  if (world.money >= price) {
    world.money -= price;
    if (item.startsWith('rod')) world.rodLevel = Number(item.slice(3));
    if (item.startsWith('bait')) world.baitLevel = Number(item.slice(4));
    return true;
  }
  return false;
}
