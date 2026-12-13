import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a9c0d6', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8a6a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7a5d', size: 34 },
  { name: 'Gar', value: 22, color: '#6d7a5a', size: 40 },
  { name: 'Sturgeon', value: 40, color: '#9aa7b0', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    fish: [],
    hooked: null,
    lineY: ROD.tipY + 40,
    cast: false,
    biteTimer: 0,
    biteWindow: 0,
    caught: [],
    log: [],
    dayWorth: 0,
    totalWorth: 0,
    message: 'Cast with Space. Reel with R.',
    random,
  };
  for (let i = 0; i < 5; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const r = world.random;
  const kind = FISH_KINDS[Math.floor(r() * FISH_KINDS.length)];
  const size = kind.size + (r() - 0.5) * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + r() * (FIELD.width - 160),
    y: FIELD.waterY + 40 + r() * (FIELD.height - FIELD.waterY - 120),
    vx: (r() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteAt: 0,
    pull: 0,
    color: kind.color,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hooked = null;
  world.dayWorth = 0;
  world.caught = [];
  world.log = [];
  world.fish = [];
  for (let i = 0; i < 5; i++) spawnFish(world);
  world.message = 'Day ' + world.day + ' — cast with Space';
}

export function step(world, action) {
  if (world.state === STATE_TITLE) {
    if (action & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (action & ACTION_RESTART) {
      world.day = 1;
      world.money = START_MONEY;
      world.rod = SHOP.rod;
      world.bait = SHOP[START_BAIT];
      world.totalWorth = 0;
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (action & ACTION_UPGRADE) buy(world);
    if (action & ACTION_CAST) startDay(world);
    return;
  }

  world.time += STEP;
  if (action & ACTION_CAST && !world.cast && !world.hooked) {
    world.cast = true;
    world.lineY = ROD.tipY + 40;
    world.biteTimer = 0.4 + world.random() * 1.6;
    world.message = 'Line is in. Waiting for a bite.';
  }
  if (world.cast && !world.hooked) {
    world.lineY += FISH.lineSpeed * STEP * 0.35;
    if (world.lineY > FIELD.height - 60) world.lineY = FIELD.height - 60;
    world.biteTimer -= STEP;
    if (world.biteTimer <= 0) {
      const near = world.fish
        .filter((f) => f.state === FISH_STATE.IDLE && Math.abs(f.x - PLAYER.x) < 220)
        .sort((a, b) => Math.abs(a.x - PLAYER.x) - Math.abs(b.x - PLAYER.x))[0];
      if (near) {
        near.state = FISH_STATE.BITING;
        world.hooked = near;
        world.biteWindow = FISH.biteWindow / world.bait.biteMul;
        world.message = 'BITE! Reel with R!';
      } else {
        world.biteTimer = 0.6 + world.random() * 1.2;
      }
    }
  }
  if (world.hooked) {
    const f = world.hooked;
    if (action & ACTION_REEL) {
      f.pull += STEP * 60;
      world.lineY -= FISH.lineSpeed * STEP * (0.5 + world.rod.pullMul * 0.5);
      if (world.lineY <= ROD.tipY + 30) {
        world.money += f.kind.value;
        world.dayWorth += f.kind.value;
        world.totalWorth += f.kind.value;
        world.caught.push(f.kind.name);
        world.log.push('Caught ' + f.kind.name + ' for $' + f.kind.value);
        world.message = 'Caught ' + f.kind.name + '! $' + f.kind.value;
        f.state = FISH_STATE.IDLE;
        f.x = 80 + world.random() * (FIELD.width - 160);
        f.y = FIELD.height - 80;
        world.hooked = null;
        world.cast = false;
        world.lineY = ROD.tipY + 40;
      }
    } else {
      f.pull -= STEP * 30;
      if (f.pull < 0) f.pull = 0;
      world.lineY += FISH.escapeSpeed * STEP * 0.4;
      if (world.lineY > FIELD.height - 50) {
        world.message = f.kind.name + ' got away.';
        f.state = FISH_STATE.ESCAPING;
        world.hooked = null;
        world.cast = false;
        world.lineY = ROD.tipY + 40;
        setTimeout(() => { f.state = FISH_STATE.IDLE; }, 600);
      }
    }
    world.biteWindow -= STEP;
    if (world.biteWindow <= 0 && world.hooked) {
      world.message = 'Too slow — ' + f.kind.name + ' spat the hook.';
      f.state = FISH_STATE.ESCAPING;
      world.hooked = null;
      world.cast = false;
      world.lineY = ROD.tipY + 40;
      setTimeout(() => { f.state = FISH_STATE.IDLE; }, 600);
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
      f.x += f.vx * STEP;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
    }
  }

  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    world.money -= DOCK_FEE;
    world.message = 'Day ' + world.day + ' worth $' + world.dayWorth + '. Dock fee $' + DOCK_FEE + '. Shop with U, next day with Space.';
  }
}

export function buy(world) {
  const next = world.rod === SHOP.rod ? SHOP.rod2 : world.rod === SHOP.rod2 ? SHOP.rod3 : null;
  if (next && world.money >= next.price) {
    world.money -= next.price;
    world.rod = next;
    world.message = 'Bought ' + next.name + '.';
    return;
  }
  const nb = world.bait === SHOP.bait ? SHOP.bait2 : world.bait === SHOP.bait2 ? SHOP.bait3 : null;
  if (nb && world.money >= nb.price) {
    world.money -= nb.price;
    world.bait = nb;
    world.message = 'Bought ' + nb.name + '.';
    return;
  }
  world.message = 'Nothing left to buy.';
}

export function dayWorth(world) {
  return world.dayWorth;
}
