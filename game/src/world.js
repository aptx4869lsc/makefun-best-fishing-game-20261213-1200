import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d8ea', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8aa8', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 36 },
  { name: 'Gar', value: 22, color: '#4a6b5a', size: 42 },
  { name: 'Sturgeon', value: 35, color: '#8a7a6a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    baitUp: SHOP.bait,
    lineUp: null,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    hooked: null,
    biteTimer: 0,
    biteWindow: 0,
    caught: [],
    dayWorth: 0,
    totalWorth: 0,
    message: '',
    messageTimer: 0,
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 80),
    vx: (world.random() - 0.5) * 60,
    vy: (world.random() - 0.5) * 30,
    state: FISH_STATE.IDLE,
    biteDelay: 1 + world.random() * 4,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hooked = null;
  world.biteTimer = 0;
  world.biteWindow = 0;
  world.caught = [];
  world.dayWorth = 0;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function step(world, dt, actions) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      const seed = (world.random() * 1e9) | 0;
      return createWorld(seed);
    }
    return world;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_UPGRADE) tryBuy(world);
    if (actions & ACTION_CAST) { world.state = STATE_PLAY; }
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    world.message = `Day ${world.day} done — $${world.dayWorth}. Dock fee $${DOCK_FEE}.`;
    world.messageTimer = 3;
    return;
  }

  if (actions & ACTION_CAST && !world.cast && world.bait > 0) {
    world.cast = true;
    world.bait--;
    world.hookY = ROD.tipY;
    world.hooked = null;
  }

  if (world.cast) {
    if (actions & ACTION_REEL) {
      world.hookY -= PLAYER.lineSpeed * dt;
      if (world.hooked) {
        world.hooked.x = ROD.tipX;
        world.hooked.y = world.hookY;
      }
      if (world.hookY <= ROD.tipY) {
        world.cast = false;
        if (world.hooked) {
          world.caught.push(world.hooked);
          world.dayWorth += world.hooked.kind.value;
          world.totalWorth += world.hooked.kind.value;
          world.hooked = null;
          world.message = `Caught a ${world.caught[world.caught.length - 1].kind.name}! +$${world.hooked ? 0 : world.caught[world.caught.length - 1].kind.value}`;
          world.messageTimer = 2;
        }
      }
    } else {
      world.hookY += PLAYER.lineSpeed * 0.3 * dt;
      if (world.hookY > FIELD.height - 20) world.hookY = FIELD.height - 20;
    }

    if (!world.hooked && world.biteTimer <= 0) {
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const dx = f.x - ROD.tipX;
        const dy = f.y - world.hookY;
        if (dx * dx + dy * dy < 900) {
          f.state = FISH_STATE.BITING;
          world.hooked = f;
          world.biteWindow = FISH.biteWindow;
          break;
        }
      }
    }

    if (world.hooked) {
      world.biteWindow -= dt;
      if (world.biteWindow <= 0 && !actions) {
        world.hooked.state = FISH_STATE.ESCAPING;
        world.hooked = null;
        world.message = 'Fish got away!';
        world.messageTimer = 1.5;
      }
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 40 || f.x > FIELD.width - 40) f.vx *= -1;
      if (f.y < FIELD.waterY + 30 || f.y > FIELD.height - 40) f.vy *= -1;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      if (f.y > FIELD.height + 60) {
        f.state = FISH_STATE.IDLE;
        f.y = FIELD.waterY + 40 + world.random() * 40;
        f.biteDelay = 2 + world.random() * 3;
      }
    }
  }

  if (world.messageTimer > 0) world.messageTimer -= dt;
}

export function tryBuy(world) {
  if (world.money >= SHOP.rod2.price && world.rod === SHOP.rod) {
    world.rod = SHOP.rod2; world.money -= SHOP.rod2.price;
    world.message = 'Bought Tackle Rod.'; world.messageTimer = 2; return;
  }
  if (world.money >= SHOP.rod3.price && world.rod === SHOP.rod2) {
    world.rod = SHOP.rod3; world.money -= SHOP.rod3.price;
    world.message = 'Bought Bamboo Pole.'; world.messageTimer = 2; return;
  }
  if (world.money >= SHOP.bait.price) {
    world.bait += 3; world.money -= SHOP.bait.price;
    world.message = 'Bought worm bucket.'; world.messageTimer = 2; return;
  }
  if (world.money >= SHOP.line.price && !world.lineUp) {
    world.lineUp = SHOP.line; world.money -= SHOP.line.price;
    world.message = 'Bought braided line.'; world.messageTimer = 2; return;
  }
  world.message = 'Not enough cash.'; world.messageTimer = 1.5;
}

export function dayWorth(world) { return world.dayWorth; }
