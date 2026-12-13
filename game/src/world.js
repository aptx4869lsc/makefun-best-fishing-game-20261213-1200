import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#b3c97f', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7fb3', size: 26 },
  { name: 'Catfish', value: 14, color: '#8a7f6a', size: 34 },
  { name: 'Gar', value: 22, color: '#6a8a7f', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    cast: false,
    reeling: false,
    hookY: FIELD.waterY,
    hooked: null,
    fish: [],
    random,
  };
  for (let i = 0; i < 6; i += 1) {
    spawnFish(world);
  }
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  world.fish.push({
    name: kind.name,
    value: kind.value,
    color: kind.color,
    size,
    x: 120 + world.random() * (FIELD.width - 240),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 120),
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = DAY_SECONDS;
  world.cast = false;
  world.reeling = false;
  world.hooked = null;
  world.hookY = FIELD.waterY;
  world.fish = [];
  for (let i = 0; i < 6; i += 1) spawnFish(world);
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time -= dt;
  if (world.time <= 0) {
    world.state = STATE_OVER;
    return;
  }
  if (world.cast && !world.hooked) {
    world.hookY += PLAYER.lineSpeed * dt;
    if (world.hookY > FIELD.height - 20) {
      world.cast = false;
      world.hookY = FIELD.waterY;
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > FIELD.width - 100) f.vx = -f.vx;
      if (world.cast && !world.hooked && world.hookY > FIELD.waterY + 40) {
        const dx = f.x - PLAYER.x;
        const dy = f.y - world.hookY;
        if (Math.hypot(dx, dy) < f.size + 12) {
          f.state = FISH_STATE.BITING;
          f.biteTimer = FISH.biteWindow;
        }
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (world.reeling) {
        f.state = FISH_STATE.HOOKED;
        world.hooked = f;
      } else if (f.biteTimer <= 0) {
        f.state = FISH_STATE.ESCAPING;
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y -= FISH.escapeSpeed * dt;
      if (f.y < FIELD.waterY) {
        f.state = FISH_STATE.IDLE;
        f.y = FIELD.height - 40;
      }
    }
  }
  if (world.hooked) {
    const pull = FISH.pullBase + world.hooked.size * FISH.pullSpread / FISH.maxSize;
    if (world.reeling) {
      world.hookY -= 90 * dt;
      world.hooked.y = world.hookY;
      if (world.hookY <= FIELD.waterY + 10) {
        world.money += world.hooked.value;
        world.caught += 1;
        world.hooked = null;
        world.cast = false;
        world.hookY = FIELD.waterY;
      }
    } else {
      world.hookY += pull * dt;
      world.hooked.y = world.hookY;
      if (world.hookY > FIELD.height - 20) {
        world.hooked.state = FISH_STATE.ESCAPING;
        world.hooked = null;
        world.cast = false;
        world.hookY = FIELD.waterY;
      }
    }
  }
}

export function buy(world) {
  if (world.money >= 40 && !world.rod2) {
    world.money -= 40;
    world.rod2 = true;
  } else if (world.money >= 120 && !world.rod3) {
    world.money -= 120;
    world.rod3 = true;
  } else if (world.money >= 12 && world.bait === 'worms') {
    world.money -= 12;
    world.bait = 'crickets';
  } else if (world.money >= 30 && world.bait === 'crickets') {
    world.money -= 30;
    world.bait = 'minnows';
  }
}

export function dayWorth(world) {
  return world.caught * 5;
}
