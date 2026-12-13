import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#9fd08a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7d9a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6a5a4a', size: 38 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    earned: 0,
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY,
    fish: [],
    rod: SHOP.rod,
    random: createRandom(seed),
  };
}

export function startDay(w) {
  w.time = 0;
  w.cast = false;
  w.fish = [];
  w.state = STATE_PLAY;
}

export function step(w, mask, dt) {
  if (w.state === STATE_TITLE) {
    if (mask & 16) { w.day = 1; w.money = START_MONEY; w.bait = START_BAIT; w.caught = 0; w.earned = 0; startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (mask & 32) { w.state = STATE_TITLE; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (mask & 4) w.state = STATE_PLAY;
    return;
  }
  if (mask & 8) { w.state = STATE_SHOP; return; }

  w.time += dt;
  if (w.time >= DAY_SECONDS) {
    w.money += dayWorth(w) - DOCK_FEE;
    w.day += 1;
    if (w.day > MAX_DAY) { w.state = STATE_OVER; }
    else { startDay(w); }
    return;
  }

  if ((mask & 1) && !w.cast && w.bait > 0) {
    w.cast = true;
    w.bait -= 1;
    w.hookX = ROD.tipX + (w.random() - 0.5) * 200;
    w.hookY = FIELD.waterY + 120 + w.random() * 300;
  }

  if (w.cast && (mask & 2)) {
    w.hookY -= 420 * dt;
    if (w.hookY < ROD.tipY + 20) { w.cast = false; w.hookY = ROD.tipY; }
  }

  if (w.cast && w.fish.length < FISH.maxOnLine) {
    if (w.random() < 0.02) {
      const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
      w.fish.push({
        x: w.hookX + (w.random() - 0.5) * 60,
        y: w.hookY + 40,
        size: kind.size,
        color: kind.color,
        value: kind.value,
        state: FISH_STATE.BITING,
        bite: FISH.biteWindow,
      });
    }
  }

  for (const f of w.fish) {
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += 190 * dt;
      if (f.y > FIELD.height + 40) f.state = -1;
    }
  }
  w.fish = w.fish.filter((f) => f.state !== -1);
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') w.rod = item;
  else if (key === 'bait' || key === 'bait2') w.bait += item.count;
  else if (key === 'line') w.lineMul = item.mul;
  return true;
}

export function dayWorth(w) {
  return w.earned + w.caught * 3;
}
