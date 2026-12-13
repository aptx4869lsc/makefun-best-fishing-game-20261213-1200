import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#f4a261', size: 26 },
  { name: 'Pike', value: 15, color: '#e76f51', size: 38 },
  { name: 'Catfish', value: 22, color: '#8d99ae', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    coins: START_MONEY,
    caught: 0,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    rod: SHOP.rod,
    bait: SHOP.bait,
    random,
  };
  for (let i = 0; i < 8; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 100 + world.random() * 1080,
    y: 200 + world.random() * 400,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 40,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.fish = [];
  for (let i = 0; i < 6 + world.day; i++) spawnFish(world);
}

export function step(world, input, dt) {
  if (world.state === STATE_PLAY) {
    world.time += dt;
    if (input.wasPressed(1)) {
      world.cast = true;
      world.hookY = ROD.tipY;
    }
    if (world.cast) {
      if (input.isDown(2)) world.hookY -= PLAYER.lineSpeed * dt;
      else world.hookY += PLAYER.lineSpeed * 0.6 * dt;
      world.hookY = Math.max(ROD.tipY, Math.min(FIELD.height - 40, world.hookY));
      for (const f of world.fish) {
        if (f.state === FISH_STATE.IDLE && Math.abs(f.x - ROD.tipX) < 30 && Math.abs(f.y - world.hookY) < 24) {
          f.state = FISH_STATE.BITING;
          f.biteTimer = 1.1;
        }
      }
      const hooked = world.fish.find((f) => f.state === FISH_STATE.BITING);
      if (hooked) {
        hooked.biteTimer -= dt;
        if (hooked.biteTimer <= 0) {
          hooked.state = FISH_STATE.ESCAPING;
        }
      }
      const onHook = world.fish.find((f) => f.state === FISH_STATE.HOOKED);
      if (onHook) {
        onHook.y = world.hookY;
        if (input.isDown(2)) {
          onHook.pull = (onHook.pull ?? 0) + dt * 60;
          if (onHook.pull > 100) {
            world.coins += onHook.value;
            world.caught++;
            onHook.state = FISH_STATE.IDLE;
            onHook.x = 100 + world.random() * 1080;
            onHook.y = 200 + world.random() * 400;
          }
        } else {
          onHook.pull = Math.max(0, (onHook.pull ?? 0) - dt * 30);
        }
      }
    }
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
        f.x += f.vx * dt;
        if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
      }
    }
    if (world.time >= DAY_SECONDS) {
      world.state = STATE_SHOP;
    }
  }
  if (world.state === STATE_SHOP && input.wasPressed(4)) {
    startDay(world);
  }
  if (world.state === STATE_OVER && input.wasPressed(32)) {
    Object.assign(world, createWorld(1));
    startDay(world);
  }
}

export function buy(world, item) {
  if (world.coins >= item.price) {
    world.coins -= item.price;
    return true;
  }
  return false;
}

export function dayWorth(world) {
  return world.caught * 5 - DOCK_FEE;
}

export function nextDay(world) {
  world.day++;
  if (world.day > MAX_DAY) world.state = STATE_OVER;
}
