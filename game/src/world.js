import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8a3c', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 36 },
  { name: 'Gar', value: 22, color: '#8a9a5b', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE, time: 0, day: 1, money: START_MONEY, bait: START_BAIT,
    rod: SHOP.rod, line: 1, hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, depth: 0 },
    fish: [], caught: [], log: [], total: 0, random,
  };
  for (let i = 0; i < 8; i++) spawnFish(w);
  return w;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  const size = kind.size + (w.random() - 0.5) * 8;
  w.fish.push({
    kind, size, x: 80 + w.random() * (FIELD_W - 160), y: 160 + w.random() * 480,
    vx: (w.random() - 0.5) * 60, state: FISH_STATE.IDLE, biteT: 0, pull: 0,
  });
}

const FIELD_W = 1280;

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input & ACTION_START) { w.state = STATE_PLAY; w.time = 0; }
    return;
  }
  if (w.state === STATE_OVER) {
    if (input & ACTION_RESTART) { Object.assign(w, createWorld(12345)); w.state = STATE_TITLE; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input & ACTION_UPGRADE) buy(w, 'rod2');
    return;
  }
  w.time += dt;
  if (w.time >= DAY_SECONDS) { endDay(w); return; }
  if (input & ACTION_CAST && !w.hook.active) {
    w.hook.active = true;
    w.hook.x = ROD.tipX; w.hook.y = ROD.tipY + 40; w.hook.depth = 40;
  }
  if (w.hook.active) {
    if (input & ACTION_REEL) {
      w.hook.depth -= PLAYER.lineSpeed * dt * w.rod.pullMul;
      if (w.hook.depth <= 0) {
        w.hook.active = false;
        const f = w.fish.find((f) => f.state === FISH_STATE.HOOKED);
        if (f) catchFish(w, f);
      }
    } else {
      w.hook.depth += 30 * dt;
      if (w.hook.depth > 560) w.hook.depth = 560;
    }
    w.hook.y = ROD.tipY + 40 + w.hook.depth;
    for (const f of w.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const d = Math.hypot(f.x - w.hook.x, f.y - w.hook.y);
      if (d < f.size + HOOK_R) {
        if (w.random() < 0.5 + w.bait * 0.2) {
          f.state = FISH_STATE.BITING; f.biteT = FISH.biteWindow;
        }
      }
    }
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    } else if (f.state === FISH_STATE.BITING) {
      f.biteT -= dt;
      if (f.biteT <= 0) f.state = FISH_STATE.ESCAPING;
    } else if (f.state === FISH_STATE.HOOKED) {
      f.pull += dt * 40;
      f.x += Math.sin(f.pull) * 30 * dt;
      f.y += Math.cos(f.pull * 1.3) * 20 * dt;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * 3 * dt;
      if (Math.abs(f.x - (FIELD_W / 2)) > 600) f.state = FISH_STATE.IDLE;
    }
  }
}

const HOOK_R = 9;

function catchFish(w, f) {
  w.caught.push(f.kind.name);
  w.money += f.kind.value;
  w.total += f.kind.value;
  w.log.push(`Day ${w.day}: ${f.kind.name} for $${f.kind.value}`);
  f.state = FISH_STATE.IDLE;
  f.x = 80 + w.random() * (FIELD_W - 160);
}

function endDay(w) {
  w.money -= DOCK_FEE;
  w.log.push(`Day ${w.day} dock fee $${DOCK_FEE}`);
  if (w.day >= MAX_DAY || w.money < 0) {
    w.state = STATE_OVER;
  } else {
    w.state = STATE_SHOP;
  }
}

export function startDay(w) {
  w.day += 1; w.time = 0; w.state = STATE_PLAY;
  for (let i = w.fish.length; i < 8; i++) spawnFish(w);
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'rod2' || key === 'rod3') w.rod = SHOP[key];
  if (key === 'bait') w.bait += 1;
  return true;
}

export function dayWorth(w) { return w.total; }
