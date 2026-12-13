import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a83b', size: 20 },
  { name: 'Bass', value: 12, color: '#4f7a52', size: 30 },
  { name: 'Catfish', value: 25, color: '#6b5a7a', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    fish: [],
    hook: { active: false, x: ROD.tipX, y: ROD.tipY, depth: 0 },
    line: [],
    caught: [],
    bite: null,
    biteTimer: 0,
    message: 'Cast with Space. Reel with R.',
    log: [],
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.fish = [];
  world.caught = [];
  world.hook.active = false;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.hook.depth = 0;
  world.line = [];
  world.bite = null;
  world.biteTimer = 0;
  world.message = 'Day ' + world.day + ' — cast and reel.';
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 380,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteAt: 2 + world.random() * 6,
  });
}

const FIELD_W = 1280;

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (input.hit('Space')) cast(world);
  if (input.down('KeyR')) reel(world, dt);
  for (const f of world.fish) moveFish(world, f, dt);
  if (world.bite) {
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      world.bite = null;
      world.message = 'It got away.';
    }
  }
}

function cast(world) {
  if (world.hook.active) return;
  world.hook.active = true;
  world.hook.depth = 0;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.line = [];
  world.message = 'Line out. Wait for a bite.';
}

function reel(world, dt) {
  if (!world.hook.active) return;
  world.hook.depth = Math.max(0, world.hook.depth - PLAYER.lineSpeed * dt);
  if (world.hook.depth <= 0 && world.bite) landFish(world);
}

function moveFish(world, f, dt) {
  f.x += f.vx * dt;
  if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
  if (f.state === FISH_STATE.IDLE) {
    f.biteAt -= dt;
    if (f.biteAt <= 0 && world.hook.active && !world.bite) {
      f.state = FISH_STATE.BITING;
      world.bite = f;
      world.biteTimer = FISH.biteWindow;
      world.message = 'Bite! Reel it in!';
    }
  }
}

function landFish(world) {
  const f = world.bite;
  if (!f) return;
  world.caught.push(f);
  world.money += f.kind.value;
  world.log.push({ day: world.day, name: f.kind.name, value: f.kind.value });
  world.bite = null;
  f.state = FISH_STATE.IDLE;
  f.biteAt = 3 + world.random() * 5;
  world.message = 'Caught a ' + f.kind.name + ' (+' + f.kind.value + ').';
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key.startsWith('rod')) world.rod = item;
  else world.bait = item;
  return true;
}

export function dayWorth(world) {
  return world.log.reduce((sum, e) => sum + e.value, 0);
}
