import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a3c4a0', size: 20 },
  { name: 'Bass', value: 9, color: '#5d6d7e', size: 28 },
  { name: 'Catfish', value: 14, color: '#8d6e63', size: 38 },
  { name: 'Gar', value: 22, color: '#6b8e9e', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    dayLog: [],
    total: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0, fish: null, biteT: 0 },
    fish: [],
    random,
    message: '',
    over: false,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + world.random() * 0.5);
  world.fish.push({
    kind, size,
    x: 80 + world.random() * (1440 - 160),
    y: 200 + world.random() * 520,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteT: 0,
    pull: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayLog = [];
  world.hook.cast = false;
  world.hook.fish = null;
  world.hook.depth = 0;
  world.fish.length = 0;
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY || world.money < 0) {
    world.state = STATE_OVER;
    world.over = true;
    return;
  }
  startDay(world);
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { nextDay(world); return; }
  const hook = world.hook;
  const pressed = input.pressed();
  const down = input.down();
  if (pressed.has('Space') && !hook.cast && world.bait > 0) {
    hook.cast = true;
    world.bait -= 1;
    hook.depth = 0;
  }
  if (hook.cast) {
    const reeling = down.has('KeyR') || down.has('ArrowUp') || down.has('KeyW');
    hook.depth += (reeling ? -PLAYER.lineSpeed : PLAYER.lineSpeed * 0.6) * dt;
    if (hook.depth < 0) {
      hook.depth = 0;
      if (hook.fish) catchFish(world);
      hook.cast = false;
      hook.fish = null;
    }
    if (hook.depth > 640) hook.depth = 640;
  }
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > 1380) f.vx *= -1;
    if (hook.cast && !hook.fish && f.state === FISH_STATE.IDLE) {
      const dx = f.x - hook.x;
      const dy = f.y - (110 + hook.depth);
      if (dx * dx + dy * dy < 900) {
        f.state = FISH_STATE.BITING;
        f.biteT = 0;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      f.biteT += dt;
      if (f.biteT > FISH.biteWindow) {
        f.state = FISH_STATE.ESCAPING;
        f.vx = (world.random() - 0.5) * FISH.escapeSpeed;
      }
      if (hook.cast && !hook.fish && f.biteT > 0.15) {
        f.state = FISH_STATE.HOOKED;
        hook.fish = f;
        hook.x = f.x;
        hook.depth = f.y - 110;
      }
    }
    if (f.state === FISH_STATE.HOOKED && hook.fish === f) {
      const pull = FISH.pullBase + f.size * FISH.pullSpread / FISH.maxSize;
      f.x -= pull * dt * (1 / world.rod.pullMul);
      hook.x = f.x;
      hook.depth = f.y - 110;
      if (f.x < 80) {
        f.state = FISH_STATE.ESCAPING;
        hook.fish = null;
      }
    }
    if (f.state === FISH_STATE.ESCAPING && f.x < 60) {
      f.state = FISH_STATE.IDLE;
      f.vx = (world.random() - 0.5) * 60;
    }
  }
}

function catchFish(world) {
  const f = world.hook.fish;
  if (!f) return;
  world.caught.push(f.kind.name);
  world.dayLog.push({ name: f.kind.name, value: f.kind.value });
  world.total += f.kind.value;
  world.money += f.kind.value;
  f.state = FISH_STATE.IDLE;
  f.vx = (world.random() - 0.5) * 60;
}
