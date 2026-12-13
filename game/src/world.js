import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8a4a', size: 24 },
  { name: 'Catfish', value: 6, color: '#8a7a5a', size: 28 },
  { name: 'Trout', value: 10, color: '#e0a060', size: 22 },
  { name: 'Gar', value: 15, color: '#6a8a7a', size: 34 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    coins: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    caught: 0,
    time: 0,
    cast: false,
    hookY: 0,
    fish: [],
    log: [],
  };
  return world;
}

export function startDay(world) {
  world.time = 0;
  world.cast = false;
  world.fish = [];
  for (let i = 0; i < 8; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(Math.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 100 + Math.random() * 1080,
    y: 200 + Math.random() * 400,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (Math.random() - 0.5) * 60,
    vy: (Math.random() - 0.5) * 30,
  });
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.pressed('Enter')) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.pressed('KeyN')) { reset(world); }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.pressed('KeyB')) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }

  if (input.pressed('Space') && !world.cast) {
    world.cast = true;
    world.hookY = 200;
  }

  if (world.cast) {
    if (input.down('KeyR')) world.hookY -= 420 * dt;
    else world.hookY += 260 * dt;
    world.hookY = Math.max(120, Math.min(FIELD.height - 20, world.hookY));

    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - PLAYER.x;
      const dy = f.y - world.hookY;
      if (Math.hypot(dx, dy) < f.size + FISH.radius) {
        f.state = FISH_STATE.HOOKED;
        world.caught += 1;
        world.coins += f.value;
        world.log.push(`${f.value} coins — ${f.name}`);
        world.cast = false;
        break;
      }
    }
  }

  for (const f of world.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
    if (f.y < 180 || f.y > FIELD.height - 40) f.vy *= -1;
  }
}

function endDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  world.state = STATE_SHOP;
}

function reset(world) {
  world.state = STATE_TITLE;
  world.day = 1;
  world.coins = START_MONEY;
  world.caught = 0;
  world.log = [];
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.coins < item.price) return false;
  world.coins -= item.price;
  if (key.startsWith('rod')) world.rod = key;
  else world.bait = key;
  return true;
}

export function dayWorth(world) {
  return world.log.reduce((s, e) => s + Number(e.split(' ')[0]), 0);
}
