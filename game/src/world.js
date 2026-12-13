import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#9fd08a', size: 20 },
  { name: 'Bass', value: 9, color: '#6fa8dc', size: 26 },
  { name: 'Catfish', value: 14, color: '#8a7f6a', size: 34 },
  { name: 'Gar', value: 22, color: '#7f9a6a', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    time: 0,
    dayEarned: 0,
    totalEarned: 0,
    rod: SHOP.rod,
    baitItem: SHOP.bait,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false },
    fish: [],
    shopItems: [],
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    name: kind.name,
    value: kind.value,
    color: kind.color,
    size: kind.size,
    x: 200 + world.random() * 1040,
    y: 180 + world.random() * 500,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 40,
    vy: (world.random() - 0.5) * 20,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayEarned = 0;
  world.hook.cast = false;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  for (const f of world.fish) { f.state = FISH_STATE.IDLE; f.x = 200 + world.random() * 1040; f.y = 180 + world.random() * 500; }
}

export function step(world, dt, actions) {
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    world.money -= DOCK_FEE;
    world.shopItems = [
      { name: SHOP.rod2.name, price: SHOP.rod2.price, pullMul: SHOP.rod2.pullMul },
      { name: SHOP.rod3.name, price: SHOP.rod3.price, pullMul: SHOP.rod3.pullMul },
      { name: SHOP.bait2.name, price: SHOP.bait2.price, biteMul: SHOP.bait2.biteMul },
    ];
    return;
  }

  if (actions & 1 && !world.hook.cast) {
    world.hook.cast = true;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 20;
  }

  if (world.hook.cast) {
    if (actions & 2) {
      world.hook.y -= 200 * dt;
      if (world.hook.y < FIELD.waterY + 20) world.hook.y = FIELD.waterY + 20;
    } else {
      world.hook.y += 60 * dt;
      if (world.hook.y > FIELD.height - 40) { world.hook.cast = false; }
    }

    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE) {
        const dx = f.x - world.hook.x;
        const dy = f.y - world.hook.y;
        if (dx * dx + dy * dy < 900) {
          if (world.random() < 0.02 * world.baitItem.biteMul) f.state = FISH_STATE.BITING;
        }
      } else if (f.state === FISH_STATE.BITING) {
        f.state = FISH_STATE.HOOKED;
      }
    }

    const hooked = world.fish.find((f) => f.state === FISH_STATE.HOOKED);
    if (hooked) {
      hooked.x = world.hook.x;
      hooked.y = world.hook.y;
      if (actions & 2) {
        hooked.y -= 120 * dt;
        if (hooked.y < FIELD.waterY + 10) {
          world.money += hooked.value;
          world.dayEarned += hooked.value;
          hooked.state = FISH_STATE.ESCAPING;
          hooked.x = -100;
          spawnFish(world);
        }
      } else {
        hooked.y += 40 * dt;
        if (hooked.y > FIELD.height - 60) {
          hooked.state = FISH_STATE.ESCAPING;
          hooked.x = -100;
          spawnFish(world);
        }
      }
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 100 || f.x > 1340) f.vx *= -1;
      if (f.y < 160 || f.y > 680) f.vy *= -1;
    }
  }
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}
