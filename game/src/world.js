import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#9fd6a8', size: 20 },
  { name: 'Bass', value: 9, color: '#6f8fbf', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7f6a', size: 34 },
  { name: 'Gar', value: 22, color: '#7fae8f', size: 40 },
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
    baitKind: SHOP.bait,
    caught: [],
    dayCaught: [],
    dayValue: 0,
    totalValue: 0,
    fish: [],
    hook: { cast: false, x: ROD.tipX, y: ROD.tipY, sinking: false, vx: 0, vy: 0 },
    bite: null,
    biteTimer: 0,
    pull: 0,
    message: '',
    random,
  };
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + world.random() * 0.6);
  world.fish.push({
    kind, size,
    x: 120 + world.random() * (FIELD_W - 240),
    y: 200 + world.random() * 480,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
  });
}

const FIELD_W = 1440;

export function startDay(world) {
  world.dayCaught = [];
  world.dayValue = 0;
  world.time = 0;
  world.hook.cast = false;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.bite = null;
  world.pull = 0;
  world.state = STATE_PLAY;
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY) { world.state = STATE_OVER; return; }
  startDay(world);
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  const hook = world.hook;

  if (input.pressed('Space') || input.pressed('KeyC')) {
    if (!hook.cast) {
      hook.cast = true;
      hook.x = ROD.tipX;
      hook.y = ROD.tipY;
      hook.sinking = true;
      hook.vx = 0;
      hook.vy = PLAYER.lineSpeed * 0.4;
    }
  }

  if (hook.cast) {
    if (hook.sinking) {
      hook.y += hook.vy * dt;
      if (hook.y > 760) { hook.sinking = false; }
    }
    if (input.down('KeyR') || input.down('ArrowUp') || input.down('KeyW')) {
      hook.y -= PLAYER.lineSpeed * dt;
      if (hook.y < ROD.tipY + 20) hook.y = ROD.tipY + 20;
    }
    hook.x = ROD.tipX + (hook.y - ROD.tipY) * 0.15;
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > FIELD_W - 100) f.vx = -f.vx;
      f.y += Math.sin(world.time + f.x * 0.01) * 8 * dt;
      const dx = f.x - hook.x;
      const dy = f.y - hook.y;
      if (hook.cast && !hook.sinking && Math.hypot(dx, dy) < f.size + HOOK_R) {
        if (world.random() < 0.5 * world.baitKind.biteMul) {
          f.state = FISH_STATE.BITING;
          world.bite = f;
          world.biteTimer = FISH.biteWindow;
        }
      }
    } else if (f.state === FISH_STATE.BITING) {
      world.biteTimer -= dt;
      f.x = hook.x;
      f.y = hook.y;
      if (world.biteTimer <= 0) {
        f.state = FISH_STATE.ESCAPING;
        world.bite = null;
      }
      if (input.pressed('Space') || input.pressed('KeyC')) {
        f.state = FISH_STATE.HOOKED;
        world.bite = null;
        world.pull = FISH.pullBase + world.random() * FISH.pullSpread;
      }
    } else if (f.state === FISH_STATE.HOOKED) {
      world.pull -= dt * 30;
      if (world.pull <= 0) {
        catchFish(world, f);
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y -= 120 * dt;
      if (f.y < 120) {
        f.state = FISH_STATE.IDLE;
        f.y = 200 + world.random() * 480;
      }
    }
  }
}

const HOOK_R = 10;

function catchFish(world, f) {
  world.caught.push(f.kind.name);
  world.dayCaught.push(f.kind.name);
  world.dayValue += f.kind.value;
  world.totalValue += f.kind.value;
  world.money += f.kind.value;
  f.state = FISH_STATE.IDLE;
  f.y = 200 + world.random() * 480;
  world.hook.cast = false;
  world.hook.y = ROD.tipY;
}
