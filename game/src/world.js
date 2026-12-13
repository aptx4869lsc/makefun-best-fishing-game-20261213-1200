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
  { name: 'Catfish', value: 14, color: '#8a6f52', size: 36 },
  { name: 'Gar', value: 22, color: '#6f8f7a', size: 42 },
];

const BAIT_IDS = { worms: 'bait', crickets: 'bait2', minnows: 'bait3' };
const ROD_IDS = { cheap: 'rod', tackle: 'rod2', copper: 'rod3' };

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'cheap',
    caught: [],
    dayLog: [],
    totalCaught: 0,
    totalValue: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, fish: null },
    fish: [],
    random,
    message: '',
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  const dir = world.random() < 0.5 ? -1 : 1;
  world.fish.push({
    kind,
    size,
    x: dir < 0 ? -size : FIELD_W + size,
    y: 200 + world.random() * 520,
    vx: dir * (30 + world.random() * 50),
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pull: 0,
    escapeTimer: 0,
  });
}

const FIELD_W = 1440;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayLog = [];
  world.hook = { x: ROD.tipX, y: ROD.tipY, cast: false, fish: null };
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;

  if (input.action('cast') && !world.hook.cast) {
    world.hook.cast = true;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY;
  }

  if (world.hook.cast) {
    const hook = world.hook;
    const reel = input.held('reel');
    const speed = reel ? PLAYER.lineSpeed : PLAYER.lineSpeed * 0.35;
    hook.y += speed * dt;

    if (reel && hook.fish) {
      const rod = SHOP[ROD_IDS[world.rod]];
      hook.y -= rod.pullMul * FISH.pullBase * dt * (1 + hook.fish.size / FISH.maxSize);
      hook.fish.pull = rod.pullMul * FISH.pullSpread;
    }

    if (hook.y > FIELD_H - 20) {
      hook.y = FIELD_H - 20;
      if (reel) hook.y -= 200 * dt;
    }

    if (hook.y <= ROD.tipY + 10 && reel) {
      landFish(world);
    }

    for (const fish of world.fish) {
      if (fish.state !== FISH_STATE.IDLE) continue;
      const dx = fish.x - hook.x;
      const dy = fish.y - hook.y;
      if (dx * dx + dy * dy < (fish.size + HOOK_R) * (fish.size + HOOK_R)) {
        fish.state = FISH_STATE.BITING;
        fish.biteTimer = FISH.biteWindow;
      }
    }
  }

  for (const fish of world.fish) {
    if (fish.state === FISH_STATE.IDLE) {
      fish.x += fish.vx * dt;
      if (fish.x < -60 || fish.x > FIELD_W + 60) fish.vx = -fish.vx;
    } else if (fish.state === FISH_STATE.BITING) {
      fish.biteTimer -= dt;
      if (fish.biteTimer <= 0) {
        fish.state = FISH_STATE.ESCAPING;
        fish.escapeTimer = 1.2;
        world.hook.fish = null;
      }
    } else if (fish.state === FISH_STATE.HOOKED) {
      const hook = world.hook;
      hook.x = fish.x;
      hook.y = fish.y;
      fish.x += Math.sin(world.time * 6) * 40 * dt;
    } else if (fish.state === FISH_STATE.ESCAPING) {
      fish.escapeTimer -= dt;
      fish.y -= FISH.escapeSpeed * dt;
      if (fish.escapeTimer <= 0) fish.state = FISH_STATE.IDLE;
    }
  }

  if (world.time >= DAY_SECONDS) nextDay(world);
}

const FIELD_H = 800;
const HOOK_R = 10;

function landFish(world) {
  const hook = world.hook;
  const fish = hook.fish;
  if (!fish) return;
  const value = Math.round(fish.kind.value * (fish.size / FISH.maxSize + 0.5));
  world.money += value;
  world.totalValue += value;
  world.totalCaught += 1;
  world.caught.push({ name: fish.kind.name, value });
  world.dayLog.push({ name: fish.kind.name, value });
  world.message = `Caught ${fish.kind.name} for $${value}`;
  const idx = world.fish.indexOf(fish);
  world.fish.splice(idx, 1);
  spawnFish(world);
  world.hook.cast = false;
  world.hook.fish = null;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
}
