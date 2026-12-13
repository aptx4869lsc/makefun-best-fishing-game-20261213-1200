import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#9acd6a', size: 20 },
  { name: 'Bass', value: 9, color: '#5c7a3a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 34 },
  { name: 'Gar', value: 22, color: '#8a9a7a', size: 40 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    money: START_MONEY,
    caught: 0,
    cast: false,
    reeling: false,
    hookY: null,
    fish: [],
    upgrades: { rod: false, rod2: false, rod3: false, bait: false, boots: false },
    random: createRandom(seed),
  };
}

export function startDay(world, day) {
  world.day = day;
  world.time = DAY_SECONDS;
  world.caught = 0;
  world.cast = false;
  world.reeling = false;
  world.hookY = null;
  world.fish = [];
  world.state = STATE_PLAY;
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time -= dt;
  if (world.time <= 0) {
    world.state = STATE_OVER;
    return;
  }
  if (world.cast && world.hookY == null) {
    world.hookY = ROD.tipY;
  }
  if (world.hookY != null) {
    if (world.reeling) {
      world.hookY -= PLAYER.lineSpeed * dt;
      if (world.hookY <= ROD.tipY + 10) {
        world.hookY = null;
        world.cast = false;
      }
    } else {
      world.hookY += 60 * dt;
      if (world.hookY > FIELD.height - 20) world.hookY = FIELD.height - 20;
    }
  }
  if (world.random() < 0.02 && world.fish.length < FISH.maxOnLine) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({
      x: PLAYER.x + (world.random() - 0.5) * 200,
      y: world.hookY ?? 200 + world.random() * 300,
      size: kind.size,
      color: kind.color,
      state: FISH_STATE.IDLE,
      value: kind.value,
    });
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE && world.hookY != null && Math.abs(f.x - PLAYER.x) < 30 && Math.abs(f.y - world.hookY) < 20) {
      f.state = FISH_STATE.BITING;
      f.bite = FISH.biteWindow;
    }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (world.reeling) {
        f.state = FISH_STATE.HOOKED;
      } else if (f.bite <= 0) {
        f.state = FISH_STATE.ESCAPING;
      }
    }
    if (f.state === FISH_STATE.HOOKED && world.hookY != null) {
      f.x += (PLAYER.x - f.x) * dt * 4;
      f.y = world.hookY;
      if (world.hookY <= ROD.tipY + 12) {
        world.caught += 1;
        world.money += f.value;
        f.state = FISH_STATE.IDLE;
        world.fish = world.fish.filter((g) => g !== f);
      }
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      if (f.y > FIELD.height) world.fish = world.fish.filter((g) => g !== f);
    }
  }
}

export function buy(world) {
  const order = ['rod', 'rod2', 'rod3', 'bait', 'boots'];
  const key = order.find((k) => !world.upgrades[k]);
  if (!key) return;
  const item = SHOP[key];
  if (world.money >= item.price) {
    world.money -= item.price;
    world.upgrades[key] = true;
  }
}

export function dayWorth(world) {
  return world.money;
}
