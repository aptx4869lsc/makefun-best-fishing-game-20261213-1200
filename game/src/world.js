import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8c5a0', size: 20 },
  { name: 'Yellow Bass', value: 8, color: '#d9c84a', size: 24 },
  { name: 'Channel Cat', value: 14, color: '#8a7a5a', size: 30 },
  { name: 'Guadalupe Bass', value: 22, color: '#4a7a5a', size: 34 },
  { name: 'Alligator Gar', value: 40, color: '#5a6a4a', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    debt: 60,
    caught: [],
    log: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null },
    cast: false,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    pullTarget: 0,
    message: '',
    seed,
    random,
  };
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const fromLeft = world.random() < 0.5;
  world.fish.push({
    kind,
    x: fromLeft ? -40 : FIELD.width + 40,
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 120),
    vx: (fromLeft ? 1 : -1) * (20 + world.random() * 40),
    state: FISH_STATE.IDLE,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    name: kind.name,
    biteT: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = [];
  world.hook.inWater = false;
  world.hook.caught = null;
  world.cast = false;
  world.biteTimer = 0;
  world.biteFish = null;
  world.pull = 0;
  world.pullTarget = 0;
  world.message = `Day ${world.day} — dock fee $${DOCK_FEE} owed`;
  world.log.push(world.message);
}

export function step(world, dt, input) {
  if (world.state === STATE_PLAY) stepPlay(world, dt, input);
  else if (world.state === STATE_SHOP) stepShop(world, dt, input);
}

function stepPlay(world, dt, input) {
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  if (input.pressed([ACTION_CAST]) && !world.cast) {
    world.cast = true;
    world.hook.inWater = true;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 60;
    world.message = 'Line in the water — wait for a bite';
    return;
  }
  if (world.cast && world.hook.inWater) {
    if (input.held([ACTION_REEL])) {
      world.hook.y -= PLAYER.lineSpeed * dt;
      if (world.hook.y <= ROD.tipY + 40) {
        landFish(world);
      }
    } else {
      world.hook.y += 18 * dt;
      if (world.hook.y > FIELD.height - 20) {
        world.hook.y = FIELD.height - 20;
      }
    }
    if (!world.biteFish) {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) tryBite(world);
    } else {
      world.biteFish.biteT += dt;
      if (world.biteFish.biteT > FISH.biteWindow) {
        escapeFish(world);
      }
      if (input.held([ACTION_REEL])) {
        world.pullTarget = FISH.pullBase + world.random() * FISH.pullSpread;
        world.pull += (world.pullTarget - world.pull) * Math.min(1, dt * 6);
        world.hook.y -= world.pull * world.rod.pullMul * dt;
        if (world.hook.y <= ROD.tipY + 40) landFish(world);
      }
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < -60 || f.x > FIELD.width + 60) {
        f.x = f.x < 0 ? FIELD.width + 40 : -40;
        f.vx *= -1;
      }
    }
  }
}

function tryBite(world) {
  const near = world.fish.filter(
    (f) => f.state === FISH_STATE.IDLE && Math.abs(f.x - world.hook.x) < 50 && Math.abs(f.y - world.hook.y) < 40,
  );
  if (near.length === 0) {
    world.biteTimer = 0.4 + world.random() * 0.8;
    return;
  }
  const pick = near[Math.floor(world.random() * near.length)];
  pick.state = FISH_STATE.BITING;
  world.biteFish = pick;
  world.message = `${pick.name} on the line — reel!`;
}

function escapeFish(world) {
  const f = world.biteFish;
  if (!f) return;
  f.state = FISH_STATE.ESCAPING;
  f.vx = (Math.random() < 0.5 ? -1 : 1) * FISH.escapeSpeed;
  world.biteFish = null;
  world.biteTimer = 0;
  world.message = `${f.name} got off the hook`;
  world.log.push(world.message);
}

function landFish(world) {
  const f = world.biteFish;
  if (!f) {
    world.cast = false;
    world.hook.inWater = false;
    return;
  }
  f.state = FISH_STATE.HOOKED;
  world.caught.push(f);
  world.money += f.value;
  world.message = `${f.name} landed — +$${f.value}`;
  world.log.push(world.message);
  world.biteFish = null;
  world.biteTimer = 0;
  world.cast = false;
  world.hook.inWater = false;
}

function endDay(world) {
  world.state = STATE_OVER;
  world.debt -= world.money;
  if (world.debt <= 0) {
    world.message = `Day ${world.day} — debt paid! You kept $${-world.debt}`;
    world.state = STATE_TITLE;
    world.day = 1;
    world.money = 0;
    world.debt = 60;
  } else {
    world.message = `Day ${world.day} — caught ${world.caught.length} fish, $${world.money}, still owe $${world.debt}`;
  }
  world.log.push(world.message);
}

export function buy(world, item) {
  if (world.money < item.price) {
    world.message = `Not enough for ${item.name}`;
    return false;
  }
  world.money -= item.price;
  if (item.pullMul) world.rod = item;
  if (item.biteMul) world.bait = item;
  world.message = `Bought ${item.name}`;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((s, f) => s + f.value, 0);
}
