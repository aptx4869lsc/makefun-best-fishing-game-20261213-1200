import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#b8c77a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7f9a', size: 28 },
  { name: 'Pike', value: 16, color: '#3f6f5a', size: 38 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    dayValue: 0,
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY,
    fish: [],
    rod: SHOP.rod,
    baitName: SHOP.bait.name,
    rodName: SHOP.rod.name,
    random,
  };
  return world;
}

export function startDay(world) {
  world.time = 0;
  world.caught = 0;
  world.dayValue = 0;
  world.cast = false;
  world.hookX = ROD.tipX;
  world.hookY = ROD.tipY;
  world.fish = [];
  world.state = STATE_PLAY;
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.wasPressed([['Enter']])) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.wasPressed([['KeyN']])) {
      world.day = 1;
      world.money = START_MONEY;
      world.bait = START_BAIT;
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.wasPressed([['KeyB']])) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    return;
  }

  if (input.wasPressed([['Space', 'KeyC']]) && !world.cast) {
    world.cast = true;
    world.hookX = ROD.tipX + (world.random() - 0.5) * 500;
    world.hookY = 300 + world.random() * 350;
  }

  if (world.cast) {
    if (input.isDown([['KeyR', 'ArrowUp', 'KeyW']])) {
      const dx = ROD.tipX - world.hookX;
      const dy = ROD.tipY - world.hookY;
      const d = Math.hypot(dx, dy) || 1;
      world.hookX += (dx / d) * 460 * dt;
      world.hookY += (dy / d) * 460 * dt;
      if (d < 20) {
        world.cast = false;
        world.caught += 1;
        world.dayValue += 5;
      }
    }
  }

  if (world.fish.length < FISH.maxOnLine && world.random() < 0.02) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({
      x: world.hookX + (world.random() - 0.5) * 200,
      y: world.hookY + (world.random() - 0.5) * 120,
      size: kind.size,
      color: kind.color,
      value: kind.value,
      state: FISH_STATE.IDLE,
    });
  }

  world.fish.forEach((f) => {
    if (f.state === FISH_STATE.IDLE && Math.hypot(f.x - world.hookX, f.y - world.hookY) < 30) {
      f.state = FISH_STATE.BITING;
    }
    if (f.state === FISH_STATE.BITING) {
      f.x += (world.hookX - f.x) * dt * 2;
      f.y += (world.hookY - f.y) * dt * 2;
    }
  });
}

export function statusText(world) {
  return `Reel Debt — Day ${world.day}, caught ${world.caught}, \$${world.dayValue}`;
}
