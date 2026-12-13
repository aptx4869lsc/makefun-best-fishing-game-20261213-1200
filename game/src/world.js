import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a8f3c', size: 24 },
  { name: 'Catfish', value: 12, color: '#8a7a5a', size: 34 },
  { name: 'Gar', value: 20, color: '#6a8a7a', size: 42 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    money: START_MONEY,
    rod: 'rod',
    bait: START_BAIT,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    caught: 0,
    escaped: 0,
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    rng: createRandom(seed),
  };
}

export function startDay(w) {
  w.time = DAY_SECONDS;
  w.cast = false;
  w.fish = [];
  w.biteTimer = 0;
  w.biteFish = null;
  w.state = STATE_PLAY;
}

export function step(w, dt, acts, input) {
  if (w.state === STATE_TITLE) {
    if (acts & 16) { w.day = 1; w.money = START_MONEY; w.rod = 'rod'; w.bait = START_BAIT; startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (acts & 32) { w.state = STATE_TITLE; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (acts & 8) buy(w, w.selected || 'rod2');
    if (acts & 4) { startDay(w); }
    return;
  }
  w.time -= dt;
  if (w.time <= 0) {
    w.state = STATE_SHOP;
    return;
  }
  if (acts & 1 && !w.cast) {
    w.cast = true;
    w.hookY = ROD.tipY;
    w.biteTimer = 0.5 + w.rng() * 1.5;
  }
  if (w.cast) {
    if (acts & 2) {
      w.hookY -= 420 * dt;
      if (w.hookY < 140) w.hookY = 140;
    } else {
      w.hookY += 60 * dt;
      if (w.hookY > FIELD_H - 60) w.hookY = FIELD_H - 60;
    }
    w.biteTimer -= dt;
    if (w.biteTimer <= 0 && !w.biteFish) {
      const kind = FISH_KINDS[Math.floor(w.rng() * FISH_KINDS.length)];
      w.biteFish = { kind, state: FISH_STATE.BITING, timer: FISH.biteWindow };
    }
    if (w.biteFish) {
      const bf = w.biteFish;
      bf.timer -= dt;
      if (bf.timer <= 0) {
        if (acts & 2) {
          bf.state = FISH_STATE.HOOKED;
          w.pull = FISH.pullBase + w.rng() * FISH.pullSpread;
        } else {
          bf.state = FISH_STATE.ESCAPING;
          w.escaped++;
          w.biteFish = null;
          w.biteTimer = 2 + w.rng() * 3;
        }
      }
    }
    if (w.biteFish && w.biteFish.state === FISH_STATE.HOOKED) {
      w.pull -= 30 * dt;
      if (w.pull <= 0) {
        w.money += w.biteFish.kind.value;
        w.caught++;
        w.biteFish = null;
        w.biteTimer = 1.5 + w.rng() * 2;
      }
    }
  }
}

const FIELD_H = 720;

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return;
  w.money -= item.price;
  if (key[0] === 'r') w.rod = key; else w.bait = key;
}

export function dayWorth(w) {
  return w.caught * 6 - w.escaped * 2;
}

export function nextDay(w) {
  w.money -= DOCK_FEE;
  w.day++;
  if (w.day > MAX_DAY || w.money < 0) w.state = STATE_OVER;
  else startDay(w);
}
