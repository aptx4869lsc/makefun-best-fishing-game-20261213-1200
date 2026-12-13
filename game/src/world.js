import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8a4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5d', size: 34 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    baitKind: 'Worms',
    rod: SHOP.rod,
    rodLevel: 0,
    casts: 0,
    caught: 0,
    value: 0,
    dayValue: 0,
    log: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, depth: 0, cast: false, bite: null },
    biteTimer: 0,
    biteFish: null,
    reelPulse: 0,
    message: 'Cast with Space. Reel with R.',
    random,
  };
  for (let i = 0; i < 14; i++) world.fish.push(makeFish(random, world));
  return world;
}

function makeFish(random, world) {
  const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
  return {
    kind,
    x: 120 + random() * 1200,
    y: FIELD_Y(world) + 40 + random() * 520,
    vx: (random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    size: kind.size * (0.8 + random() * 0.5),
    phase: random() * 6.28,
  };
}

function FIELD_Y(world) {
  return 110;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayValue = 0;
  world.casts = 0;
  world.hook.cast = false;
  world.hook.bite = null;
  world.biteTimer = 0;
  world.biteFish = null;
  for (const f of world.fish) { f.state = FISH_STATE.IDLE; f.y = 150 + world.random() * 520; }
  world.message = 'Day ' + world.day + ' — cast with Space.';
}

export function step(world, input, dt) {
  world.time += dt;
  if (world.state === STATE_TITLE) {
    if (input.actions() & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.actions() & ACTION_RESTART) {
      const seed = (world.random() * 1e9) | 0;
      Object.assign(world, createWorld(seed));
      startDay(world);
    }
    return;
  }
  if (input.actions() & ACTION_SHOP) {
    world.state = STATE_SHOP;
    world.message = 'Shop — buy with U, close with B.';
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.actions() & ACTION_UPGRADE) buy(world);
    if (input.actions() & ACTION_SHOP) { world.state = STATE_PLAY; world.message = 'Back to the water.'; }
    return;
  }

  moveFish(world, dt);
  const hook = world.hook;

  if (input.actions() & ACTION_CAST && !hook.cast && world.bait > 0) {
    hook.cast = true;
    hook.x = ROD.tipX;
    hook.y = ROD.tipY + 30;
    hook.depth = 0;
    world.casts += 1;
    world.bait -= 1;
    world.message = 'Line out — wait for a bite.';
  }

  if (hook.cast) {
    hook.depth += PLAYER.lineSpeed * dt;
    hook.y = ROD.tipY + 30 + hook.depth;
    if (hook.y > 740) { hook.y = 740; hook.depth = 740 - ROD.tipY - 30; }

    if (!hook.bite && world.random() < dt * 0.9) {
      const target = nearestFish(world, hook);
      if (target) {
        hook.bite = true;
        world.biteFish = target;
        target.state = FISH_STATE.BITING;
        world.biteTimer = FISH.biteWindow;
        world.message = 'Bite! Reel with R now.';
      }
    }

    if (hook.bite) {
      world.biteTimer -= dt;
      const fish = world.biteFish;
      fish.x += (hook.x - fish.x) * dt * 4;
      fish.y += (hook.y - fish.y) * dt * 4;
      if (input.held() & ACTION_REEL) {
        hook.depth -= PLAYER.lineSpeed * 1.6 * world.rod.pullMul * dt;
        hook.y = ROD.tipY + 30 + hook.depth;
        world.reelPulse = 1;
        if (hook.y <= ROD.tipY + 60) {
          landFish(world, fish);
        }
      } else {
        hook.depth += FISH.pullBase * dt;
        hook.y = ROD.tipY + 30 + hook.depth;
      }
      if (world.biteTimer <= 0 || hook.y >= 738) {
        escapeFish(world, fish);
      }
    }
  }

  if (world.time >= DAY_SECONDS) endDay(world);
}

function nearestFish(world, hook) {
  let best = null;
  let bestD = 1e9;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const d = Math.hypot(f.x - hook.x, f.y - hook.y);
    if (d < bestD) { bestD = d; best = f; }
  }
  return bestD < 220 ? best : null;
}

function landFish(world, fish) {
  fish.state = FISH_STATE.IDLE;
  fish.y = 150 + world.random() * 520;
  world.hook.cast = false;
  world.hook.bite = false;
  world.hook.bite = null;
  world.biteFish = null;
  world.caught += 1;
  const gain = fish.kind.value;
  world.money += gain;
  world.dayValue += gain;
  world.value += gain;
  world.message = 'Caught a ' + fish.kind.name + ' — ' + gain + ' coins.';
  if (world.dayValue >= LEVEL_UP) world.message += ' Level up!';
}

function escapeFish(world, fish) {
  fish.state = FISH_STATE.ESCAPING;
  world.hook.cast = false;
  world.hook.bite = false;
  world.biteFish = null;
  world.message = 'It got away.';
  setTimeout(() => { fish.state = FISH_STATE.IDLE; }, 900);
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      f.phase += dt * 2;
      if (f.x < 100 || f.x > 1340) f.vx *= -1;
      if (f.y < 150) f.y = 150;
      if (f.y > 700) f.y = 700;
    }
  }
}

function buy(world) {
  const next = [SHOP.rod, SHOP.rod2, SHOP.rod3][world.rodLevel + 1];
  if (next && world.money >= next.price) {
    world.money -= next.price;
    world.rod = next;
    world.rodLevel += 1;
    world.message = 'Bought the ' + next.name + '.';
  } else if (world.money >= SHOP.bait3.price) {
    world.money -= SHOP.bait3.price;
    world.bait += SHOP.bait3.bites;
    world.baitKind = SHOP.bait3.name;
    world.message = 'Bought Shiners.';
  } else if (world.money >= SHOP.bait.price) {
    world.money -= SHOP.bait.price;
    world.bait += SHOP.bait.bites;
    world.baitKind = SHOP.bait.name;
    world.message = 'Bought Worms.';
  } else {
    world.message = 'Not enough coins.';
  }
}

function endDay(world) {
  world.state = STATE_OVER;
  world.money -= DOCK_FEE;
  world.log.unshift({
    day: world.day,
    casts: world.casts,
    caught: world.caught,
    value: world.dayValue,
    fee: DOCK_FEE,
  });
  world.message = 'Day ' + world.day + ' done. Worth ' + Math.max(0, world.dayValue - DOCK_FEE) + ' coins.';
}
