import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#e0a64e', size: 26 },
  { name: 'Trout', value: 14, color: '#8fd0a0', size: 22 },
  { name: 'Catfish', value: 22, color: '#9a7f6a', size: 34 },
  { name: 'Gar', value: 40, color: '#6f8f5a', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    coins: START_MONEY,
    debt: 40,
    caught: 0,
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY,
    reel: 0,
    fish: [],
    hooked: null,
    biteTimer: 0,
    rod: SHOP.rod,
    bait: SHOP.bait,
    won: false,
    random,
  };
  for (let i = 0; i < 5; i++) spawnFish(w);
  return w;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  w.fish.push({
    x: 200 + w.random() * 880,
    y: 160 + w.random() * 480,
    vx: (w.random() - 0.5) * 60,
    vy: (w.random() - 0.5) * 20,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
  });
}

export function startDay(w) {
  w.time = DAY_SECONDS;
  w.cast = false;
  w.reel = 0;
  w.hooked = null;
  w.fish = [];
  for (let i = 0; i < 5; i++) spawnFish(w);
}

export function step(w, actions, dt) {
  if (w.state === STATE_TITLE) {
    if (actions & ACTION_START) { w.state = STATE_PLAY; startDay(w); }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (actions & ACTION_SHOP) w.state = STATE_PLAY;
    return;
  }
  if (w.state === STATE_OVER) return;

  w.time -= dt;
  if (w.time <= 0) { endDay(w); return; }

  for (const f of w.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 120 || f.x > 1160) f.vx *= -1;
    if (f.y < 140 || f.y > 660) f.vy *= -1;
  }

  if (actions & ACTION_CAST && !w.cast && !w.hooked) {
    w.cast = true;
    w.hookX = ROD.tipX;
    w.hookY = ROD.tipY;
    w.reel = 0;
    w.biteTimer = 0.4 + w.random() * 1.2;
  }

  if (w.cast) {
    w.hookY += PLAYER.lineSpeed * dt;
    if (w.hookY > 660) w.hookY = 660;
    w.biteTimer -= dt;
    if (w.biteTimer <= 0 && !w.hooked) {
      const bite = w.fish.find((f) => Math.hypot(f.x - w.hookX, f.y - w.hookY) < f.size + 30);
      if (bite) {
        bite.state = FISH_STATE.HOOKED;
        w.hooked = bite;
      } else {
        w.biteTimer = 0.3;
      }
    }
    if (actions & ACTION_REEL && w.hooked) {
      const pull = (w.hooked.value * 0.6 + FISH.pullBase) * w.rod.pullMul;
      w.reel += pull * dt;
      w.hooked.x += (w.hookX - w.hooked.x) * dt * 2;
      w.hooked.y += (w.hookY - w.hooked.y) * dt * 2;
      if (w.reel >= 100) {
        w.coins += w.hooked.value;
        w.caught += 1;
        w.hooked.state = FISH_STATE.IDLE;
        w.hooked = null;
        w.cast = false;
        w.reel = 0;
      }
    } else if (w.hooked && w.random() < 0.02) {
      w.hooked.state = FISH_STATE.ESCAPING;
      w.hooked = null;
      w.cast = false;
      w.reel = 0;
    }
  }
}

function endDay(w) {
  w.state = STATE_SHOP;
  w.cast = false;
  w.hooked = null;
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.coins < item.price) return false;
  w.coins -= item.price;
  if (key.startsWith('rod')) w.rod = item;
  else w.bait = item;
  return true;
}

export function dayWorth(w) {
  return w.caught * 6 + w.coins;
}
