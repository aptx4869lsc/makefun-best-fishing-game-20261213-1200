import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#c9a86a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a8a6a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6a5a4a', size: 38 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: 0,
    dayWorth: 0,
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY,
    fish: [],
    random,
  };
  return w;
}

export function startDay(w) {
  w.time = 0;
  w.cast = false;
  w.hookX = ROD.tipX;
  w.hookY = ROD.tipY;
  w.fish = [];
  w.dayWorth = 0;
  w.money -= DOCK_FEE;
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.actions & 16) { w.state = STATE_PLAY; startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.actions & 32) { Object.assign(w, createWorld(1)); w.state = STATE_PLAY; startDay(w); }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.actions & 4) w.state = STATE_PLAY;
    if (input.actions & 8) buy(w);
    return;
  }
  if (input.actions & 4) { w.state = STATE_SHOP; return; }

  w.time += dt;
  if (w.time >= DAY_SECONDS) { endDay(w); return; }

  if (input.actions & 1 && !w.cast) {
    w.cast = true;
    w.hookX = ROD.tipX + (w.random() - 0.5) * 200;
    w.hookY = 300 + w.random() * 300;
    spawnFish(w);
  }

  if (w.cast) {
    if (input.actions & 2) {
      w.hookY -= 260 * dt;
      if (w.hookY < ROD.tipY + 20) {
        w.cast = false;
        w.hookY = ROD.tipY;
      }
    } else {
      w.hookY += 120 * dt;
      if (w.hookY > FIELD_H) { w.cast = false; }
    }
    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE && near(f, w.hookX, w.hookY, 26)) {
        f.state = FISH_STATE.BITING;
        f.bite = 1.1;
      }
      if (f.state === FISH_STATE.BITING) {
        f.bite -= dt;
        if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
        if (input.actions & 2 && f.bite > 0) {
          f.state = FISH_STATE.HOOKED;
          f.pull = 0;
        }
      }
      if (f.state === FISH_STATE.HOOKED) {
        f.pull += (FISH.pullBase + w.random() * FISH.pullSpread) * dt / w.rod.pullMul;
        f.x += (w.random() - 0.5) * 60 * dt;
        f.y += (w.random() - 0.5) * 40 * dt;
        if (f.pull >= 100) {
          w.caught += 1;
          w.dayWorth += f.value;
          w.money += f.value;
          f.state = FISH_STATE.IDLE;
          f.x = -100;
        }
      }
      if (f.state === FISH_STATE.ESCAPING) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < -80 || f.x > 1600) f.state = FISH_STATE.IDLE;
      }
    }
    w.fish = w.fish.filter((f) => f.state !== FISH_STATE.IDLE || f.x > -90);
  }
}

const FIELD_H = 800;

function near(f, x, y, r) {
  const dx = f.x - x, dy = f.y - y;
  return dx * dx + dy * dy < r * r;
}

function spawnFish(w) {
  for (let i = 0; i < 4; i++) {
    const k = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
    w.fish.push({
      x: 200 + w.random() * 1100,
      y: 200 + w.random() * 450,
      size: k.size,
      color: k.color,
      state: FISH_STATE.IDLE,
      vx: (w.random() - 0.5) * 60,
      vy: (w.random() - 0.5) * 30,
      kind: FISH_KINDS.indexOf(k),
      value: k.value,
    });
  }
}

function endDay(w) {
  w.day += 1;
  if (w.day > MAX_DAY || w.money < 0) {
    w.state = STATE_OVER;
    return;
  }
  startDay(w);
}

function buy(w) {
  for (const k of Object.keys(SHOP)) {
    const it = SHOP[k];
    if (it.price > 0 && it.price <= w.money && w.random() < 0.02) {
      w.money -= it.price;
      if (k.startsWith('rod')) w.rod = it;
      else w.bait = FISH_KINDS.indexOf(it) || 0;
      return;
    }
  }
}
