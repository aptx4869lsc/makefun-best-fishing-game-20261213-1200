import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8a4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5d', size: 34 },
  { name: 'Gar', value: 22, color: '#6f7f52', size: 40 },
];

export function createWorld(seed) {
  const rnd = createRandom(seed);
  return {
    state: STATE_TITLE,
    seed,
    rnd,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    dayCaught: [],
    dayValue: 0,
    totalValue: 0,
    hook: { x: PLAYER.x, y: ROD.tipY + 40, cast: false, depth: 0, line: 0 },
    fish: [],
    bite: null,
    tension: 0,
    message: '',
    log: [],
  };
}

export function spawnFish(world, rnd) {
  const kind = FISH_KINDS[Math.floor(rnd() * FISH_KINDS.length)];
  const size = kind.size + rnd() * 6;
  const fromLeft = rnd() < 0.5;
  world.fish.push({
    kind,
    size,
    x: fromLeft ? -40 : FIELD_W + 40,
    y: 180 + rnd() * 520,
    vx: (fromLeft ? 1 : -1) * (30 + rnd() * 50),
    state: FISH_STATE.IDLE,
    biteT: 0,
  });
}

const FIELD_W = 1440;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayValue = 0;
  world.fish = [];
  world.bite = null;
  world.tension = 0;
  world.hook.cast = false;
  world.hook.depth = 0;
  world.message = `Day ${world.day} — dock fee $${DOCK_FEE} paid`;
  world.log.push(world.message);
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  if (world.rnd() < 0.04 && world.fish.length < FISH.maxOnLine) spawnFish(world, world.rnd);
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < -60 || f.x > FIELD_W + 60) f.vx *= -1;
    if (f.state === FISH_STATE.IDLE && world.hook.cast && near(f, world.hook) && world.bait > 0) {
      f.state = FISH_STATE.BITING;
      f.biteT = FISH.biteWindow;
      world.bite = f;
      world.message = 'Bite! Reel now!';
    }
  }
  if (world.bite) {
    const f = world.bite;
    f.biteT -= dt;
    if (f.state === FISH_STATE.BITING) {
      world.tension += dt * 40;
      if (f.biteT <= 0) {
        f.state = FISH_STATE.ESCAPING;
        world.bite = null;
        world.message = 'It got away.';
      }
    } else if (f.state === FISH_STATE.HOOKED) {
      world.tension -= dt * 30;
      world.tension = Math.max(0, world.tension);
      f.x += (PLAYER.x - f.x) * dt * 0.8 * world.rod.pullMul;
      if (Math.abs(f.x - PLAYER.x) < 30 && world.tension < 20) {
        catchFish(world, f);
      }
    }
  }
  world.tension = Math.max(0, Math.min(100, world.tension));
}

function near(f, hook) {
  const dx = f.x - hook.x;
  const dy = f.y - hook.y;
  return dx * dx + dy * dy < 60 * 60;
}

export function catchFish(world, f) {
  world.bait -= 1;
  world.money += f.kind.value;
  world.dayValue += f.kind.value;
  world.totalValue += f.kind.value;
  world.dayCaught.push(f.kind.name);
  world.log.push(`Caught ${f.kind.name} (+$${f.kind.value})`);
  world.message = `Caught ${f.kind.name}! +$${f.kind.value}`;
  world.fish = world.fish.filter((x) => x !== f);
  world.bite = null;
  world.tension = 0;
}

export function endDay(world) {
  world.state = STATE_OVER;
  world.message = `Day ${world.day} worth $${world.dayValue}. Shop? (B)`;
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    world.message = `Trip over. Total $${world.totalValue}.`;
    return;
  }
  startDay(world);
}

export function openShop(world) {
  world.state = STATE_SHOP;
  world.message = 'Shop: U rod, B bait, Enter done';
}

export function closeShop(world) {
  world.state = STATE_PLAY;
  startDay(world);
}

export function buyRod(world, rod) {
  if (world.money >= rod.price) {
    world.money -= rod.price;
    world.rod = rod;
    world.message = `Bought ${rod.name}.`;
  }
}

export function buyBait(world, bait) {
  if (world.money >= bait.price) {
    world.money -= bait.price;
    world.bait += bait.bites;
    world.message = `Bought ${bait.name}.`;
  }
}
