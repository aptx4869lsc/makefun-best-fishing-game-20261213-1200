import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#4a7c59', size: 24 },
  { name: 'Catfish', value: 15, color: '#6b5b4a', size: 34 },
  { name: 'Gar', value: 22, color: '#8a9a5b', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    timeLeft: DAY_SECONDS,
    money: START_MONEY,
    caught: 0,
    paid: 0,
    cast: false,
    hookY: ROD.tipY,
    biteTimer: 0,
    fish: [],
    owned: { rod: false, rod2: false, rod3: false, bait: false, bait2: false, license: false },
    random,
    rodLevel: 0,
    baitLevel: 0,
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = DAY_SECONDS;
  world.timeLeft = DAY_SECONDS;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.biteTimer = 0;
  world.fish = [];
  for (let i = 0; i < 5; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 100 + world.random() * (FIELD_W - 200),
    y: 200 + world.random() * 380,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 60,
    vy: (world.random() - 0.5) * 20,
  });
}

const FIELD_W = 1280;

export function step(world, dt, cast, reel) {
  if (world.state !== STATE_PLAY) return;
  world.timeLeft -= dt;
  if (world.timeLeft <= 0) {
    world.state = STATE_SHOP;
    return;
  }

  if (cast && !world.cast) {
    world.cast = true;
    world.hookY = ROD.tipY;
  }
  if (!cast && world.cast && world.hookY <= ROD.tipY + 2) {
    world.cast = false;
  }

  if (world.cast) {
    if (reel) world.hookY -= 420 * dt;
    else world.hookY += 180 * dt;
    world.hookY = Math.max(ROD.tipY, Math.min(world.hookY, 700));

    if (world.biteTimer > 0) {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        escapeFish(world);
      }
    }

    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE && Math.abs(f.x - ROD.tipX) < 30 && Math.abs(f.y - world.hookY) < 24) {
        f.state = FISH_STATE.BITING;
        world.biteTimer = 1.1;
      }
    }

    if (reel && world.biteTimer > 0) {
      const hooked = world.fish.find((f) => f.state === FISH_STATE.BITING);
      if (hooked) {
        hooked.state = FISH_STATE.HOOKED;
        world.caught += 1;
        world.money += hooked.value;
        world.biteTimer = 0;
        world.cast = false;
        world.hookY = ROD.tipY;
      }
    }
  }

  for (const f of world.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    if (f.y < 180 || f.y > 680) f.vy *= -1;
  }
}

function escapeFish(world) {
  const biting = world.fish.find((f) => f.state === FISH_STATE.BITING);
  if (biting) biting.state = FISH_STATE.ESCAPING;
  world.biteTimer = 0;
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.owned[key] || world.money < item.price) return false;
  world.money -= item.price;
  world.owned[key] = true;
  if (key === 'rod2') world.rodLevel = 1;
  if (key === 'rod3') world.rodLevel = 2;
  if (key === 'bait2') world.baitLevel = 1;
  return true;
}

export function dayWorth(world) {
  return world.caught * 5 + world.money;
}

export function nextDay(world) {
  const fee = world.owned.license ? DOCK_FEE * 0.5 : DOCK_FEE;
  world.money -= fee;
  world.paid += fee;
  world.day += 1;
  world.caught = 0;
  if (world.money < 0 || world.day > MAX_DAY) {
    world.state = STATE_OVER;
  } else {
    startDay(world);
  }
}
