import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#a8d08d', size: 20 },
  { name: 'Bass', value: 12, color: '#5b8a72', size: 30 },
  { name: 'Catfish', value: 20, color: '#8a7f6f', size: 38 },
  { name: 'Gar', value: 35, color: '#6b7f8a', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    caught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, depth: 0, cast: false, caught: null },
    line: { tension: 0, pull: 0 },
    bait: START_BAIT,
    upgrades: { rod: 'rod', bait: 'bait', line: false, boots: false },
    log: [],
    random,
    over: false,
  };
  for (let i = 0; i < 8; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * 6;
  world.fish.push({
    kind, size,
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 120),
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pull: 0,
  });
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE || world.state === STATE_OVER) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }

  const hook = world.hook;
  if (input.keydown && input.keydown.code === 'Space' && !hook.cast) {
    hook.cast = true;
    hook.depth = 0;
  }
  if (hook.cast) {
    hook.depth += PLAYER.lineSpeed * dt;
    hook.y = ROD.tipY + 40 + hook.depth;
    if (hook.y > FIELD.height - 40) hook.cast = false;
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
      if (hook.cast && Math.abs(f.x - hook.x) < 30 && Math.abs(f.y - hook.y) < 30) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) { f.state = FISH_STATE.IDLE; }
    } else if (f.state === FISH_STATE.HOOKED) {
      f.x = hook.x;
      f.y = hook.y;
      world.line.tension += world.line.pull * dt;
      if (world.line.tension > 100) {
        f.state = FISH_STATE.ESCAPING;
        world.line.tension = 0;
        world.log.push('The line snapped!');
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y -= FISH.escapeSpeed * dt;
      if (f.y < FIELD.waterY) { f.state = FISH_STATE.IDLE; f.y = FIELD.waterY + 40; }
    }
  }
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.fish = [];
  for (let i = 0; i < 8; i++) spawnFish(world);
}

export function buy(world, item) {
  const price = SHOP[item].price;
  if (world.money < price) return false;
  world.money -= price;
  if (item === 'rod' || item === 'rod2' || item === 'rod3') world.upgrades.rod = item;
  if (item === 'bait' || item === 'bait2') { world.upgrades.bait = item; world.bait = item; }
  if (item === 'line') world.upgrades.line = true;
  if (item === 'boots') world.upgrades.boots = true;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((sum, c) => sum + c.value, 0);
}

function endDay(world) {
  world.state = STATE_OVER;
  const fee = world.upgrades.boots ? DOCK_FEE * 0.5 : DOCK_FEE;
  world.money -= fee;
  world.log.push(`Day ${world.day} done. Caught ${world.caught.length} fish, worth ${dayWorth(world)}. Dock fee $${fee}.`);
  world.day++;
  if (world.day > MAX_DAY) world.over = true;
}
