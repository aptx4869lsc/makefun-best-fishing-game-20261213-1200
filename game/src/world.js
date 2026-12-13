import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#d5a76b', size: 24 },
  { name: 'Crappie', value: 15, color: '#c9a227', size: 30 },
  { name: 'Catfish', value: 25, color: '#6b8e23', size: 38 },
  { name: 'Gar', value: 40, color: '#5f9ea0', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    caught: 0,
    totalEarned: 0,
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY,
    fish: [],
    biting: false,
    biteTimer: 0,
    hookedFish: null,
    shopItems: [],
    rod: SHOP.rod,
    bait: SHOP.bait,
    line: SHOP.line,
  };
  for (let i = 0; i < 8; i++) {
    const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
    world.fish.push({
      x: 200 + random() * 880,
      y: 150 + random() * 450,
      size: kind.size,
      color: kind.color,
      value: kind.value,
      name: kind.name,
      state: FISH_STATE.IDLE,
      vx: (random() - 0.5) * 40,
      vy: (random() - 0.5) * 20,
    });
  }
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.biting = false;
  world.hookedFish = null;
  for (const f of world.fish) f.state = FISH_STATE.IDLE;
}

export function step(world, actions, dt) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) return;
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_UPGRADE) buy(world);
    return;
  }
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    return;
  }
  if (actions & ACTION_CAST && !world.cast) {
    world.cast = true;
    world.hookX = ROD.tipX + (Math.random() - 0.5) * 200;
    world.hookY = 200 + Math.random() * 300;
  }
  if (world.cast) {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE) {
        const dx = f.x - world.hookX;
        const dy = f.y - world.hookY;
        if (dx * dx + dy * dy < 900) {
          f.state = FISH_STATE.BITING;
          world.biting = true;
          world.biteTimer = FISH.biteWindow;
        }
      }
    }
    if (world.biting) {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        world.biting = false;
        for (const f of world.fish) if (f.state === FISH_STATE.BITING) f.state = FISH_STATE.IDLE;
      }
    }
    if (actions & ACTION_REEL && world.biting) {
      const hooked = world.fish.find((f) => f.state === FISH_STATE.BITING);
      if (hooked) {
        hooked.state = FISH_STATE.HOOKED;
        world.hookedFish = hooked;
        world.biting = false;
        world.money += hooked.value;
        world.caught += 1;
        world.totalEarned += hooked.value;
        hooked.state = FISH_STATE.ESCAPING;
        setTimeout(() => { hooked.state = FISH_STATE.IDLE; }, 500);
      }
    }
  }
  for (const f of world.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 100 || f.x > 1180) f.vx *= -1;
    if (f.y < 140 || f.y > 680) f.vy *= -1;
  }
}

export function buy(world) {
  const item = world.shopItems.find((i) => !i.owned);
  if (item && world.money >= item.price) {
    world.money -= item.price;
    item.owned = true;
  }
}

export function dayWorth(world) {
  return world.totalEarned - DOCK_FEE * world.day;
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}
