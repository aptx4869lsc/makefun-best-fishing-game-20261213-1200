import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d5a2', size: 20 },
  { name: 'Bass', value: 9, color: '#6fa8dc', size: 28 },
  { name: 'Catfish', value: 14, color: '#8d6e63', size: 36 },
  { name: 'Gar', value: 22, color: '#5d8aa2', size: 44 },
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
    caught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, active: false, depth: 0 },
    line: [],
    bite: null,
    biteTimer: 0,
    message: '',
    random,
  };
  for (let i = 0; i < 8; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 380,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    value: Math.round(kind.value * (size / kind.size)),
  });
}

const FIELD_W = 1280;

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.start) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.restart) { world.state = STATE_TITLE; }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.shop) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  moveFish(world, dt);

  if (input.cast && !world.hook.active) {
    world.hook.active = true;
    world.hook.depth = 0;
    world.bite = null;
  }
  if (world.hook.active) {
    if (input.reel) {
      world.hook.depth -= PLAYER.lineSpeed * dt;
      if (world.hook.depth <= 0) {
        world.hook.active = false;
        if (world.bite) {
          world.caught.push(world.bite);
          world.money += world.bite.value;
          world.bite = null;
          world.message = `Caught ${world.bite ? '' : ''}${world.caught[world.caught.length - 1].kind.name}! +${world.caught[world.caught.length - 1].value}`;
        }
      }
    } else {
      world.hook.depth += 90 * dt;
      if (world.hook.depth > 460) world.hook.active = false;
    }
    world.hook.y = ROD.tipY + 40 + world.hook.depth;
    world.hook.x = ROD.tipX;
    tryBite(world);
  }

  if (world.bite && world.bite.state === FISH_STATE.HOOKED) {
    world.bite.x = world.hook.x;
    world.bite.y = world.hook.y;
  }

  if (world.time >= DAY_SECONDS) endDay(world);
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += 40 * dt;
      if (f.y > 660) f.state = FISH_STATE.IDLE;
    }
  }
}

function tryBite(world) {
  if (world.bite) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - world.hook.x;
    const dy = f.y - world.hook.y;
    if (dx * dx + dy * dy < 900) {
      if (world.random() < 0.04 * world.bait.biteMul) {
        f.state = FISH_STATE.BITING;
        world.bite = f;
        world.biteTimer = FISH.biteWindow;
      }
      break;
    }
  }
}

export function startDay(world) {
  world.time = 0;
  world.hook.active = false;
  world.bite = null;
  world.message = `Day ${world.day}: fish the pond before the sun sets.`;
}

export function endDay(world) {
  world.state = STATE_SHOP;
  world.message = `Day ${world.day} done. Dock fee $${DOCK_FEE}.`;
  world.money -= DOCK_FEE;
  world.day++;
  if (world.day > MAX_DAY) world.state = STATE_OVER;
}

export function buy(world, item) {
  if (world.money < item.price) { world.message = 'Not enough cash.'; return false; }
  world.money -= item.price;
  if (item.pullMul) world.rod = item;
  else world.bait = item;
  world.message = `Bought ${item.name}.`;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((s, f) => s + f.value, 0);
}
