import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#9fbf6a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7f4f', size: 28 },
  { name: 'Pike', value: 16, color: '#4a7a8a', size: 38 },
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
    dayValue: 0,
    rod: SHOP.rod,
    baitKind: SHOP.bait,
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, tension: 0, fish: null },
    random,
    log: [],
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = DAY_SECONDS;
  world.dayValue = 0;
  world.caught = 0;
  world.fish = [];
  world.hook = { x: ROD.tipX, y: ROD.tipY, cast: false, tension: 0, fish: null };
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 100 + world.random() * 1240,
    y: 180 + world.random() * 520,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 40,
    vy: (world.random() - 0.5) * 20,
    biteTimer: 0,
  });
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.pressed().has('Enter')) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.pressed().has('KeyN')) Object.assign(world, createWorld(1));
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.pressed().has('KeyB')) buyRod(world);
    if (input.pressed().has('KeyU')) buyBait(world);
    if (input.pressed().has('Enter')) { world.state = STATE_PLAY; }
    return;
  }
  if (input.pressed().has('KeyB')) { world.state = STATE_SHOP; return; }

  world.time -= dt;
  if (world.time <= 0) { endDay(world); return; }

  const hook = world.hook;
  if (input.held().has('Space') && !hook.cast) {
    hook.cast = true;
    hook.x = ROD.tipX + 180;
    hook.y = 300;
  }
  if (hook.cast) {
    if (input.held().has('KeyR')) hook.y -= 260 * dt;
    else hook.y += 120 * dt;
    hook.y = Math.max(170, Math.min(760, hook.y));
    if (world.bait <= 0) hook.cast = false;
    else {
      world.fish.forEach((f) => {
        if (f.state !== FISH_STATE.IDLE) return;
        const d = Math.hypot(f.x - hook.x, f.y - hook.y);
        if (d < f.size + 14) {
          f.state = FISH_STATE.BITING;
          f.biteTimer = FISH.biteWindow;
        }
      });
      const biter = world.fish.find((f) => f.state === FISH_STATE.BITING);
      if (biter) {
        biter.biteTimer -= dt;
        if (biter.biteTimer <= 0) biter.state = FISH_STATE.ESCAPING;
        if (input.held().has('KeyR')) {
          biter.state = FISH_STATE.HOOKED;
          hook.fish = biter;
          world.bait--;
        }
      }
      if (hook.fish) {
        const f = hook.fish;
        f.x += (hook.x - f.x) * 4 * dt;
        f.y += (hook.y - f.y) * 4 * dt;
        hook.tension += FISH.pullBase * world.rod.pullMul * dt;
        if (input.held().has('KeyR')) hook.tension -= 40 * dt;
        if (hook.tension > 100) { f.state = FISH_STATE.ESCAPING; hook.fish = null; hook.tension = 0; }
        if (hook.y < 200) {
          world.caught++;
          world.dayValue += f.value;
          world.money += f.value;
          world.log.push(`${f.value}lb ${FISH_KINDS.find((k) => k.color === f.color)?.name ?? 'fish'}`);
          f.state = FISH_STATE.IDLE;
          f.x = 100 + world.random() * 1240;
          f.y = 180 + world.random() * 520;
          hook.fish = null;
          hook.tension = 0;
        }
      }
    }
  }
  world.fish.forEach((f) => {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 60 || f.x > 1380) f.vx *= -1;
      if (f.y < 170 || f.y > 760) f.vy *= -1;
    }
  });
}

function buyRod(world) {
  if (world.money >= SHOP.rod2.price) { world.money -= SHOP.rod2.price; world.rod = SHOP.rod2; }
  else if (world.money >= SHOP.rod3.price) { world.money -= SHOP.rod3.price; world.rod = SHOP.rod3; }
}

function buyBait(world) {
  if (world.money >= SHOP.bait3.price) { world.money -= SHOP.bait3.price; world.bait += 6; world.baitKind = SHOP.bait3; }
  else if (world.money >= SHOP.bait2.price) { world.money -= SHOP.bait2.price; world.bait += 4; world.baitKind = SHOP.bait2; }
  else { world.bait += 2; }
}

function endDay(world) {
  world.money -= DOCK_FEE;
  world.state = STATE_OVER;
}
