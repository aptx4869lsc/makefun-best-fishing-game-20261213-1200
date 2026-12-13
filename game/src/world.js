import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a8a6a', size: 22 },
  { name: 'Catfish', value: 15, color: '#8a7a5a', size: 30 },
  { name: 'Trout', value: 25, color: '#d4a574', size: 26 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    time: 0,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    caught: [],
    rod: SHOP.rod,
    random,
  };
  return w;
}

export function startDay(w) {
  w.time = 0;
  w.cast = false;
  w.fish = [];
  w.state = STATE_PLAY;
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.wasPressed('Enter')) startDay(w);
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.wasPressed('KeyB')) w.state = STATE_PLAY;
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.wasPressed('KeyN')) {
      w.day = 1; w.money = START_MONEY; w.bait = START_BAIT;
      startDay(w);
    }
    return;
  }
  w.time += dt;
  if (input.wasPressed('KeyB')) { w.state = STATE_SHOP; return; }
  if (input.wasPressed('Space') && !w.cast && w.bait > 0) {
    w.cast = true; w.bait--; w.hookY = ROD.tipY;
  }
  if (w.cast) {
    if (input.isDown('KeyR')) w.hookY -= PLAYER.lineSpeed * dt;
    else w.hookY += 120 * dt;
    if (w.hookY > FIELD_H) w.cast = false;
    if (w.hookY < ROD.tipY) w.hookY = ROD.tipY;
  }
  if (w.time >= DAY_SECONDS) {
    w.state = STATE_OVER;
  }
}

const FIELD_H = 720;

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'bait' || key === 'bait2') w.bait += item.count;
  if (key === 'rod2' || key === 'rod3') w.rod = item;
  return true;
}

export function dayWorth(w) {
  return w.money + w.caught.reduce((s, f) => s + f.value, 0);
}

export function nextDay(w) {
  w.day++;
  if (w.day > MAX_DAY) { w.state = STATE_OVER; return; }
  startDay(w);
}
