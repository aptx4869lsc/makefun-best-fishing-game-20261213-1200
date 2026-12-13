import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#9fd8a0', size: 20 },
  { name: 'Bass', value: 9, color: '#6fa8dc', size: 28 },
  { name: 'Catfish', value: 14, color: '#8d7f6a', size: 34 },
  { name: 'Gar', value: 22, color: '#5f7a61', size: 40 },
  { name: 'Sturgeon', value: 40, color: '#9aa7b0', size: 46 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    caught: [],
    caughtValue: 0,
    dayValue: 0,
    bestDay: 0,
    cast: false,
    hookY: ROD.tipY,
    hookTarget: ROD.tipY,
    line: SHOP.line,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    fish: [],
    hooked: null,
    biteTimer: 0,
    biteFish: null,
    message: '',
    messageTimer: 0,
    level: 1,
    seed,
    random: createRandom(seed),
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hookTarget = ROD.tipY;
  world.fish = [];
  world.hooked = null;
  world.biteFish = null;
  world.biteTimer = 0;
  world.dayValue = 0;
  world.caught = [];
  world.caughtValue = 0;
  for (let i = 0; i < 10; i++) spawnFish(world);
}

function spawnFish(world) {
  const r = world.random();
  const kindIndex = Math.min(FISH_KINDS.length - 1, Math.floor(r * FISH_KINDS.length * (0.5 + world.level * 0.15)));
  const kind = FISH_KINDS[kindIndex];
  const size = kind.size + (world.random() - 0.5) * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 400,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteAt: 1 + world.random() * 4,
    timer: 0,
  });
}

const FIELD_W = 1280;

export function step(world, actions, dt) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      const fresh = createWorld(world.seed + 1);
      Object.assign(world, fresh);
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_UPGRADE) buy(world);
    if (actions & ACTION_SHOP) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }

  if (actions & ACTION_CAST && !world.cast && !world.hooked) {
    world.cast = true;
    world.hookTarget = 620;
    world.message = 'Casting...';
    world.messageTimer = 1.2;
  }

  if (world.cast && !world.hooked) {
    const speed = PLAYER.lineSpeed * dt;
    if (world.hookY < world.hookTarget) world.hookY = Math.min(world.hookTarget, world.hookY + speed);
    else if (world.hookY > world.hookTarget) world.hookY = Math.max(world.hookTarget, world.hookY - speed);

    if (Math.abs(world.hookY - world.hookTarget) < 4 && !world.biteFish) {
      world.biteTimer += dt;
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        f.biteAt -= dt;
        if (f.biteAt <= 0) {
          f.state = FISH_STATE.BITING;
          world.biteFish = f;
          world.biteTimer = 0;
          world.message = 'Something bites!';
          world.messageTimer = 1.5;
          break;
        }
      }
    }

    if (world.biteFish && world.biteTimer >= FISH.biteWindow / world.bait.biteMul) {
      world.biteFish.state = FISH_STATE.ESCAPING;
      world.biteFish = null;
      world.biteTimer = 0;
      world.message = 'It got away.';
      world.messageTimer = 1.5;
    } else if (world.biteFish && (actions & ACTION_REEL)) {
      world.biteFish.state = FISH_STATE.HOOKED;
      world.hooked = world.biteFish;
      world.biteFish = null;
      world.message = 'Hooked! Reel it in.';
      world.messageTimer = 1.5;
    }
  }

  if (world.hooked) {
    const f = world.hooked;
    const pull = (FISH.pullBase + f.size * FISH.pullSpread / 10) * world.rod.pullMul;
    const dir = f.x < PLAYER.x ? 1 : -1;
    f.x += dir * pull * dt;
    f.y += Math.sin(world.time * 6) * 30 * dt;
    if (actions & ACTION_REEL) {
      f.x += (PLAYER.x - f.x) * 0.06;
      world.hookY -= 180 * dt;
      if (world.hookY <= ROD.tipY + 20) {
        catchFish(world, f);
      }
    }
    const escape = FISH.escapeSpeed * world.line.escapeMul * dt;
    f.x += dir * escape * dt * (1 - world.rod.pullMul * 0.3);
    if (f.x < 40 || f.x > FIELD_W - 40 || world.hookY < ROD.tipY) {
      f.state = FISH_STATE.ESCAPING;
      world.hooked = null;
      world.message = 'Line snapped.';
      world.messageTimer = 1.5;
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
      f.y += Math.sin(world.time * 2 + f.x) * 8 * dt;
      f.y = Math.max(180, Math.min(640, f.y));
    }
  }

  if (world.fish.length < 8 && world.random() < 0.02) spawnFish(world);

  if (world.messageTimer > 0) {
    world.messageTimer -= dt;
    if (world.messageTimer <= 0) world.message = '';
  }
}

function catchFish(world, f) {
  f.state = FISH_STATE.IDLE;
  world.caught.push(f.kind.name);
  world.caughtValue += f.kind.value;
  world.dayValue += f.kind.value;
  world.hooked = null;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.message = `Caught a ${f.kind.name}! +${f.kind.value}`;
  world.messageTimer = 1.8;
  if (world.caughtValue >= LEVEL_UP * world.level) {
    world.level += 1;
    world.message = `Level ${world.level}! Better fish are moving in.`;
    world.messageTimer = 2.2;
  }
}

function endDay(world) {
  world.dayValue = world.caughtValue;
  world.bestDay = Math.max(world.bestDay, world.dayValue);
  world.money += world.dayValue - DOCK_FEE;
  world.state = STATE_SHOP;
  world.message = `Day ${world.day} done. Dock fee $${DOCK_FEE}.`;
  world.messageTimer = 3;
}

export function buy(world) {
  const nextRod = ['rod', 'rod2', 'rod3'].find((k) => SHOP[k].price > world.rod.price);
  if (nextRod && world.money >= SHOP[nextRod].price) {
    world.money -= SHOP[nextRod].price;
    world.rod = SHOP[nextRod];
    world.message = `Bought ${SHOP[nextRod].name}.`;
    return;
  }
  const nextBait = ['bait', 'bait2', 'bait3'].find((k) => SHOP[k].price > world.bait.price);
  if (nextBait && world.money >= SHOP[nextBait].price) {
    world.money -= SHOP[nextBait].price;
    world.bait = SHOP[nextBait];
    world.message = `Bought ${SHOP[nextBait].name}.`;
    return;
  }
  const nextLine = ['line', 'line2'].find((k) => SHOP[k].price > world.line.price);
  if (nextLine && world.money >= SHOP[nextLine].price) {
    world.money -= SHOP[nextLine].price;
    world.line = SHOP[nextLine];
    world.message = `Bought ${SHOP[nextLine].name}.`;
    return;
  }
  if (world.day >= MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  world.day += 1;
  startDay(world);
}

export function dayWorth(world) {
  return world.dayValue;
}
