import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d59a4e', size: 20 },
  { name: 'Bass', value: 9, color: '#6fae6f', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7f6a', size: 38 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    earned: 0,
    caught: 0,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    random: createRandom(seed),
  };
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.cast = false;
  w.hookY = ROD.tipY;
  w.fish = [];
  for (let i = 0; i < 6; i++) {
    const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
    w.fish.push({
      x: 200 + w.random() * 880,
      y: 200 + w.random() * 400,
      size: kind.size,
      color: kind.color,
      value: kind.value,
      state: FISH_STATE.IDLE,
      bite: 0,
    });
  }
}

export function step(w, actions, dt) {
  if (w.state === STATE_TITLE) {
    if (actions.has(ACTION_START)) startDay(w);
    return;
  }
  if (w.state === STATE_SHOP) {
    if (actions.has(ACTION_UPGRADE)) buy(w, 'bait3');
    if (actions.has(ACTION_SHOP)) buy(w, 'rod2');
    if (actions.has(ACTION_START)) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (actions.has(ACTION_RESTART)) Object.assign(w, createWorld(1));
    return;
  }
  w.time += dt;
  if (actions.has(ACTION_CAST) && !w.cast) {
    w.cast = true;
    w.hookY = ROD.tipY;
  }
  if (w.cast) {
    if (actions.has(ACTION_REEL)) w.hookY -= PLAYER.lineSpeed * dt;
    else w.hookY += 120 * dt;
    w.hookY = Math.max(ROD.tipY, Math.min(FIELD_H(w), w.hookY));
    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE && Math.abs(f.x - PLAYER.x) < 40 && Math.abs(f.y - w.hookY) < 30) {
        f.state = FISH_STATE.BITING;
        f.bite = FISH.biteWindow;
      }
      if (f.state === FISH_STATE.BITING) {
        f.bite -= dt;
        if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
      }
      if (f.state === FISH_STATE.HOOKED) {
        f.x = PLAYER.x;
        f.y = w.hookY;
        if (actions.has(ACTION_REEL) && w.hookY <= ROD.tipY + 4) {
          w.money += f.value;
          w.earned += f.value;
          w.caught += 1;
          f.state = FISH_STATE.IDLE;
          f.x = 200 + w.random() * 880;
          f.y = 200 + w.random() * 400;
        }
      }
    }
  }
  if (w.time >= DAY_SECONDS) {
    w.money -= DOCK_FEE;
    w.state = STATE_SHOP;
  }
  if (w.money < -LEVEL_UP && w.day >= MAX_DAY) w.state = STATE_OVER;
}

function FIELD_H(w) { return 720; }

export function buy(w, key) {
  const it = SHOP[key];
  if (w.money >= it.price) {
    w.money -= it.price;
    if (key.startsWith('rod')) w.rod = it;
    else w.bait = it;
  }
}

export function dayWorth(w) {
  return w.earned - DOCK_FEE * (w.day - 1);
}

export function nextDay(w) {
  w.day += 1;
  startDay(w);
}
