import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a76a', size: 20 },
  { name: 'Crappie', value: 8, color: '#9fb3d5', size: 24 },
  { name: 'Bass', value: 14, color: '#5a8f6b', size: 30 },
  { name: 'Catfish', value: 22, color: '#6b5a4a', size: 38 },
  { name: 'Gar', value: 34, color: '#8f9aa7', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE, time: 0, day: 1, money: START_MONEY, bait: START_BAIT,
    rod: SHOP.rod, caught: [], log: [], hook: { active: false, x: ROD.tipX, y: ROD.tipY, depth: 0 },
    fish: [], bite: null, reelPulse: 0, dayWorth: 0, totalWorth: 0, message: '',
  };
  for (let i = 0; i < 14; i++) spawnFish(world, random);
  return world;
}

function spawnFish(world, random) {
  const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + random() * 0.5);
  world.fish.push({
    kind, size, x: 60 + random() * (FIELD.width - 120),
    y: FIELD.waterY + 40 + random() * (FIELD.height - FIELD.waterY - 120),
    dir: random() < 0.5 ? -1 : 1, speed: 20 + random() * 40,
    state: FISH_STATE.IDLE, biteT: 0, struggle: 0,
  });
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE || world.state === STATE_OVER) return;
  if (world.state === STATE_SHOP) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }
  moveFish(world, dt);
  if (input.cast && !world.hook.active) {
    world.hook.active = true;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY;
    world.hook.depth = 0;
  }
  if (world.hook.active) {
    if (input.reel) {
      world.hook.depth -= PLAYER.lineSpeed * dt;
      world.reelPulse = 1;
    } else {
      world.hook.depth += 18 * dt;
      world.reelPulse = Math.max(0, world.reelPulse - dt * 2);
    }
    world.hook.depth = Math.max(0, world.hook.depth);
    world.hook.x = ROD.tipX + Math.sin(world.time * 1.7) * 6;
    world.hook.y = ROD.tipY + world.hook.depth;
    if (world.hook.depth <= 0 && input.reel) landFish(world);
    tryBite(world, dt);
  }
  if (world.bite) {
    world.bite.t -= dt;
    if (world.bite.t <= 0) {
      if (input.reel) landFish(world);
      else { world.bite.fish.state = FISH_STATE.ESCAPING; world.bite = null; world.message = 'It got away.'; }
    }
  }
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    if (f.state === FISH_STATE.HOOKED) continue;
    f.x += f.dir * f.speed * dt;
    if (f.x < 40 || f.x > FIELD.width - 40) f.dir *= -1;
  }
}

function tryBite(world, dt) {
  if (world.bite || !world.hook.active || world.hook.depth < 30) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - world.hook.x, dy = f.y - world.hook.y;
    if (dx * dx + dy * dy < (f.size + 18) * (f.size + 18)) {
      f.state = FISH_STATE.BITING;
      world.bite = { fish: f, t: FISH.biteWindow };
      world.message = 'Bite!';
      return;
    }
  }
}

function landFish(world) {
  if (!world.bite) return;
  const f = world.bite.fish;
  world.caught.push({ name: f.kind.name, value: f.kind.value, size: Math.round(f.size) });
  world.money += f.kind.value;
  world.dayWorth += f.kind.value;
  world.message = 'Caught a ' + f.kind.name + '!';
  f.state = FISH_STATE.IDLE;
  f.x = 60 + Math.random() * (FIELD.width - 120);
  world.bite = null;
  world.hook.active = false;
  world.hook.depth = 0;
}

function endDay(world) {
  world.state = STATE_OVER;
  world.totalWorth += world.dayWorth;
  world.message = 'Day ' + world.day + ' worth $' + world.dayWorth + '.';
}

export function startDay(world) {
  world.day += 1;
  world.time = 0;
  world.dayWorth = 0;
  world.caught = [];
  world.state = STATE_PLAY;
  world.message = 'Day ' + world.day + ' — cast away.';
}

export function buy(world, item) {
  if (world.money < item.price) { world.message = 'Not enough.'; return false; }
  world.money -= item.price;
  if (item.pullMul) world.rod = item;
  if (item.biteMul) world.bait = item;
  world.message = 'Bought ' + item.name + '.';
  return true;
}

export function dayWorth(world) { return world.dayWorth; }
