import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a8a4a', size: 24 },
  { name: 'Catfish', value: 12, color: '#6a5a4a', size: 34 },
  { name: 'Trout', value: 6, color: '#c8a878', size: 20 },
  { name: 'Gar', value: 20, color: '#8a9a6a', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    caught: 0,
    cast: false,
    reeling: false,
    hookY: FIELD.waterY + 40,
    fish: [],
    bait: START_BAIT,
    rod: SHOP.rod,
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    state: FISH_STATE.IDLE,
    x: 100 + world.random() * (FIELD.width - 200),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 120),
    size: kind.size,
    color: kind.color,
    value: kind.value,
    name: kind.name,
    biteTimer: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.reeling = false;
  world.hookY = FIELD.waterY + 40;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    return;
  }
  if (world.cast) {
    if (world.reeling) {
      world.hookY -= 200 * dt;
      if (world.hookY < FIELD.waterY + 20) {
        world.cast = false;
        world.reeling = false;
      }
    } else {
      world.hookY += 60 * dt;
      if (world.hookY > FIELD.height - 40) world.hookY = FIELD.height - 40;
    }
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE && Math.abs(f.x - PLAYER.x) < 30 && Math.abs(f.y - world.hookY) < 30) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
      }
      if (f.state === FISH_STATE.BITING) {
        f.biteTimer -= dt;
        if (f.biteTimer <= 0) f.state = FISH_STATE.IDLE;
        if (world.reeling && f.biteTimer > 0) {
          f.state = FISH_STATE.HOOKED;
          world.money += f.value;
          world.caught += 1;
        }
      }
    }
  }
}

export function buy(world) {
  const item = SHOP.rod2;
  if (world.money >= item.price) {
    world.money -= item.price;
    world.rod = item;
  }
}

export function dayWorth(world) {
  return world.money + world.caught * 5;
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) world.state = STATE_OVER;
  startDay(world);
}
