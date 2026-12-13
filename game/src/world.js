import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9b26a', size: 20 },
  { name: 'Bass', value: 9, color: '#5f8f5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5c', size: 38 },
  { name: 'Gar', value: 22, color: '#6f7f8c', size: 44 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    seed,
    random: createRandom(seed),
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, depth: 0, fish: null },
    fish: [],
    biteTimer: 0,
    biteFish: null,
    tension: 0,
    message: 'Cast with Space. Reel with R.',
    dayWorth: 0,
    totalWorth: 0,
    escapeCount: 0,
  };
}

export function spawnFish(world) {
  const r = world.random;
  const kind = FISH_KINDS[Math.floor(r() * FISH_KINDS.length)];
  const size = FISH.minSize + r() * (FISH.maxSize - FISH.minSize);
  const fromLeft = r() < 0.5;
  world.fish.push({
    kind,
    size,
    x: fromLeft ? -40 : 1320,
    y: 150 + r() * 480,
    vx: (fromLeft ? 1 : -1) * (30 + r() * 60),
    state: FISH_STATE.IDLE,
    color: kind.color,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = [];
  world.dayWorth = 0;
  world.hook.active = false;
  world.hook.fish = null;
  world.fish = [];
  world.biteTimer = 1 + world.random() * 2;
  world.biteFish = null;
  world.tension = 0;
  world.message = 'Day ' + world.day + ' — cast and catch.';
}

export function step(world, dt, actions) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      world.day = 1;
      world.money = START_MONEY;
      world.totalWorth = 0;
      world.escapeCount = 0;
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_SHOP) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }

  if ((actions & ACTION_CAST) && !world.hook.active && !world.biteFish) {
    world.hook.active = true;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 40;
    world.hook.depth = 0;
    world.hook.fish = null;
    world.message = 'Line is in the water.';
  }

  if (world.hook.active) {
    if (actions & ACTION_REEL) {
      world.hook.depth -= PLAYER.lineSpeed * dt;
      if (world.hook.depth <= 0) {
        world.hook.depth = 0;
        if (world.hook.fish) landFish(world);
        else world.hook.active = false;
      }
    } else if (!(actions & ACTION_CAST)) {
      world.hook.depth += 55 * dt;
    }
    world.hook.y = ROD.tipY + 40 + world.hook.depth;
  }

  if (world.biteFish) {
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      world.biteFish.state = FISH_STATE.ESCAPING;
      world.biteFish = null;
      world.message = 'It got away.';
      world.escapeCount++;
    }
    return;
  }

  if (world.hook.active && !world.hook.fish) {
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const dx = f.x - world.hook.x;
        const dy = f.y - world.hook.y;
        if (dx * dx + dy * dy < (f.size + 18) * (f.size + 18)) {
          f.state = FISH_STATE.BITING;
          world.biteFish = f;
          world.biteTimer = FISH.biteWindow;
          world.message = 'Bite! Reel now!';
          break;
        }
      }
      world.biteTimer = 0.6 + world.random() * 1.4;
    }
  }

  if (world.biteFish && (actions & ACTION_REEL)) {
    world.biteFish.state = FISH_STATE.HOOKED;
    world.hook.fish = world.biteFish;
    world.biteFish = null;
    world.tension = 0;
    world.message = 'Hooked! Keep reeling.';
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      if (f.x < -60 || f.x > 1340) f.vx = -f.vx;
    }
    if (f.state === FISH_STATE.HOOKED && world.hook.active) {
      f.x += (world.hook.x - f.x) * 6 * dt;
      f.y += (world.hook.y - f.y) * 6 * dt;
      world.tension += dt * 40;
      if (world.tension > 100) {
        f.state = FISH_STATE.ESCAPING;
        world.hook.fish = null;
        world.message = 'Line snapped!';
        world.escapeCount++;
      }
    }
  }

  while (world.fish.length < 6 && world.random() < 0.04) spawnFish(world);
  world.fish = world.fish.filter((f) => f.state !== FISH_STATE.ESCAPING || f.x > -80 && f.x < 1360);
}

function landFish(world) {
  const f = world.hook.fish;
  if (!f) return;
  world.caught.push({ name: f.kind.name, value: f.kind.value, size: Math.round(f.size) });
  world.money += f.kind.value;
  world.dayWorth += f.kind.value;
  world.totalWorth += f.kind.value;
  world.hook.active = false;
  world.hook.fish = null;
  world.message = 'Caught a ' + f.kind.name + '!';
}

function endDay(world) {
  const fee = DOCK_FEE * world.day;
  world.money -= fee;
  world.message = 'Day ' + world.day + ' worth ' + Math.max(0, world.dayWorth) + ' after ' + fee + ' dock fee.';
  if (world.day >= MAX_DAY || world.money < 0) {
    world.state = STATE_OVER;
    return;
  }
  world.state = STATE_SHOP;
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') world.rod = item;
  else world.bait = key;
  return true;
}

export function dayWorth(world) {
  return Math.max(0, world.dayWorth);
}
