import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a76a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a8f5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7a6a', size: 36 },
  { name: 'Gar', value: 22, color: '#6a8a7a', size: 44 },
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
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0 },
    line: [],
    caught: [],
    log: [],
    dayLog: [],
    bite: null,
    reelIn: 0,
    message: '',
    random,
  };
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * 6;
  world.fish.push({
    kind, size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 520,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteT: 0,
    pull: 0,
  });
}

const FIELD_W = 1440;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayLog = [];
  world.hook.cast = false;
  world.hook.depth = 0;
  world.bite = null;
  world.reelIn = 0;
}

export function step(world, dt, input) {
  world.time += dt;
  if (world.state === STATE_PLAY) stepPlay(world, dt, input);
}

function stepPlay(world, dt, input) {
  if (input.state.actions & ACTION_CAST && !world.hook.cast) cast(world);
  if (world.hook.cast) {
    world.hook.depth += FISH.lineSpeed * dt;
    if (world.hook.depth > 600) world.hook.depth = 600;
    world.hook.y = ROD.tipY + world.hook.depth;
    world.hook.x = ROD.tipX + Math.sin(world.time * 2) * 30;
    moveFish(world, dt);
    checkBite(world);
  }
  if (input.state.actions & ACTION_REEL && world.bite) reel(world, dt);
  if (world.time > DAY_SECONDS) endDay(world);
}

function cast(world) {
  world.hook.cast = true;
  world.hook.depth = 0;
  world.bite = null;
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
  }
}

function checkBite(world) {
  if (world.bite) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - world.hook.x, dy = f.y - world.hook.y;
    if (dx * dx + dy * dy < 40 * 40 && world.random() < 0.02 * world.baitKind.biteMul) {
      f.state = FISH_STATE.BITING;
      f.biteT = FISH.biteWindow;
      world.bite = f;
      world.message = 'Bite! Reel!';
      return;
    }
  }
}

function reel(world, dt) {
  const f = world.bite;
  if (!f) return;
  f.biteT -= dt;
  if (f.biteT <= 0) {
    f.state = FISH_STATE.ESCAPING;
    world.bite = null;
    world.message = 'It got away.';
    return;
  }
  f.pull += (world.random() - 0.5) * FISH.pullSpread * dt;
  f.pull = Math.max(-FISH.pullBase, Math.min(FISH.pullBase, f.pull));
  world.reelIn += (world.rod.pullMul * 60 - f.pull) * dt;
  if (world.reelIn > 100) {
    f.state = FISH_STATE.HOOKED;
    world.caught.push(f);
    world.dayLog.push({ name: f.kind.name, value: f.kind.value });
    world.money += f.kind.value;
    world.bite = null;
    world.reelIn = 0;
    world.message = `Caught ${f.kind.name}! +${f.kind.value}`;
    respawn(world, f);
  }
}

function respawn(world, f) {
  const idx = world.fish.indexOf(f);
  if (idx >= 0) world.fish.splice(idx, 1);
  spawnFish(world);
}

function endDay(world) {
  world.state = STATE_SHOP;
  world.message = `Day ${world.day} done. Dock fee ${DOCK_FEE}.`;
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY || world.money < 0) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}
