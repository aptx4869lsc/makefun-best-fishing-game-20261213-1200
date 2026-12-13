import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#a8c97f', size: 20 },
  { name: 'Bass', value: 9, color: '#6f8fae', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7f6a', size: 36 },
  { name: 'Gar', value: 22, color: '#5d7a6a', size: 44 },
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
    dayCaught: [],
    dayEarned: 0,
    totalEarned: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0 },
    fish: [],
    bite: null,
    pull: 0,
    message: '',
    random,
  };
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind, size,
    x: 120 + world.random() * (FIELD_W - 240),
    y: 200 + world.random() * 480,
    dir: world.random() < 0.5 ? -1 : 1,
    speed: 30 + world.random() * 50,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

const FIELD_W = 1440;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayEarned = 0;
  world.hook.cast = false;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.bite = null;
  world.pull = 0;
  world.message = '';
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

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { nextDay(world); return; }
  const hook = world.hook;
  if (input.isDown(ACTION_CAST) && !hook.cast) {
    hook.cast = true;
    hook.x = ROD.tipX;
    hook.y = ROD.tipY;
  }
  if (hook.cast) {
    if (input.isDown(ACTION_REEL)) {
      hook.y -= PLAYER.lineSpeed * dt;
      if (hook.y < ROD.tipY) { hook.cast = false; hook.y = ROD.tipY; }
    } else {
      hook.y += PLAYER.lineSpeed * 0.6 * dt;
      if (hook.y > 760) { hook.cast = false; hook.y = ROD.tipY; }
    }
    hook.x += (PLAYER.x - hook.x) * dt * 2;
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.dir * f.speed * dt;
      if (f.x < 100 || f.x > FIELD_W - 100) f.dir *= -1;
      if (hook.cast && world.random() < dt * 0.6 * SHOP[world.bait].biteMul) {
        f.state = FISH_STATE.BITING;
        f.biteAt = world.time;
      }
    } else if (f.state === FISH_STATE.BITING) {
      if (world.time - f.biteAt > FISH.biteWindow) {
        f.state = FISH_STATE.ESCAPING;
      } else if (hook.cast && Math.hypot(f.x - hook.x, f.y - hook.y) < 40) {
        f.state = FISH_STATE.HOOKED;
        world.bite = f;
        world.pull = FISH.pullBase + world.random() * FISH.pullSpread;
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.dir * FISH.escapeSpeed * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.state = FISH_STATE.IDLE;
    }
  }
  if (world.bite) {
    const b = world.bite;
    if (input.isDown(ACTION_REEL)) {
      world.pull -= 40 * dt;
      b.x += (hook.x - b.x) * dt * 3;
      b.y += (hook.y - b.y) * dt * 3;
      if (world.pull <= 0) {
        world.caught.push(b);
        world.dayCaught.push(b);
        world.dayEarned += b.kind.value;
        world.totalEarned += b.kind.value;
        world.money += b.kind.value;
        b.state = FISH_STATE.IDLE;
        b.x = 120 + world.random() * (FIELD_W - 240);
        b.y = 200 + world.random() * 480;
        world.bite = null;
        world.pull = 0;
      }
    } else {
      world.pull += 20 * dt;
      if (world.pull > FISH.pullBase + FISH.pullSpread + 30) {
        b.state = FISH_STATE.ESCAPING;
        world.bite = null;
        world.pull = 0;
      }
    }
  }
}
