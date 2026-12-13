import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 6, color: '#5a8f6a', size: 22 },
  { name: 'Pike', value: 10, color: '#4a7a9a', size: 30 },
  { name: 'Catfish', value: 15, color: '#8a7a5a', size: 38 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    dayEarn: 0,
    rod: SHOP.rod,
    baitKind: SHOP.bait,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, fish: null },
    fish: [],
    random: createRandom(seed),
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = 0;
  world.dayEarn = 0;
  world.hook.cast = false;
  world.hook.fish = null;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const r = world.random();
  const kindIndex = Math.floor(r * FISH_KINDS.length);
  const size = FISH.minSize + r * (FISH.maxSize - FISH.minSize);
  world.fish.push({
    x: 100 + world.random() * (FIELD.width - 200),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 120),
    kindIndex,
    size,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 40,
    vy: (world.random() - 0.5) * 20,
    biteTimer: 0,
  });
}

export function step(world, actions, dt) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) startDay(world);
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_SHOP) closeShop(world);
    if (actions & ACTION_UPGRADE) buyRod(world);
    return;
  }
  if (actions & ACTION_SHOP) { openShop(world); return; }

  world.time += dt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }

  const hook = world.hook;
  if (actions & ACTION_CAST && !hook.cast) {
    hook.cast = true;
    hook.x = ROD.tipX;
    hook.y = ROD.tipY + 20;
  }
  if (hook.cast) {
    if (actions & ACTION_REEL) {
      hook.y -= PLAYER.lineSpeed * dt;
      if (hook.fish) {
        hook.fish.x = hook.x;
        hook.fish.y = hook.y;
      }
    } else {
      hook.y += 60 * dt;
    }
    if (hook.y < ROD.tipY + 20) {
      hook.cast = false;
      if (hook.fish) catchFish(world, hook.fish);
      hook.fish = null;
    }
    if (hook.y > FIELD.height - 20) {
      hook.cast = false;
      hook.fish = null;
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
      if (f.y < FIELD.waterY + 40 || f.y > FIELD.height - 60) f.vy *= -1;
      if (hook.cast && !hook.fish && dist(f, hook) < FISH.maxSize) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) f.state = FISH_STATE.IDLE;
    }
  }

  if (hook.cast && !hook.fish) {
    const biter = world.fish.find((f) => f.state === FISH_STATE.BITING);
    if (biter) {
      biter.state = FISH_STATE.HOOKED;
      hook.fish = biter;
    }
  }
  if (hook.fish && hook.fish.state === FISH_STATE.HOOKED) {
    const pull = FISH.pullBase + (hook.fish.size - FISH.minSize) * FISH.pullSpread / FISH.maxSize;
    if (!(actions & ACTION_REEL)) {
      hook.fish.escapeTimer = (hook.fish.escapeTimer ?? 0) + dt;
      if (hook.fish.escapeTimer > 0.8) {
        hook.fish.state = FISH_STATE.ESCAPING;
        hook.fish = null;
      }
    } else {
      hook.fish.escapeTimer = 0;
    }
  }
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function catchFish(world, fish) {
  const kind = FISH_KINDS[fish.kindIndex];
  world.caught += 1;
  world.dayEarn += kind.value;
  world.fish = world.fish.filter((f) => f !== fish);
}

function endDay(world) {
  world.state = STATE_OVER;
}

export function openShop(world) { world.state = STATE_SHOP; }
export function closeShop(world) { world.state = STATE_PLAY; }
export function buyRod(world) {
  if (world.money >= SHOP.rod2.price) { world.money -= SHOP.rod2.price; world.rod = SHOP.rod2; }
}
export function buyBait(world) {
  if (world.money >= SHOP.bait2.price && world.bait < 20) { world.money -= SHOP.bait2.price; world.bait += 5; }
}
