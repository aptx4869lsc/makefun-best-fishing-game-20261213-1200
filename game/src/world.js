import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a7d4a', size: 26 },
  { name: 'Catfish', value: 14, color: '#6a5a4a', size: 34 },
  { name: 'Gar', value: 22, color: '#4a6a5a', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    caught: 0,
    bestDay: 0,
    time: 0,
    cast: false,
    hook: null,
    fish: [],
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    shopList: [],
    random,
  };
  return w;
}

export function startDay(w) {
  w.time = 0;
  w.cast = false;
  w.hook = null;
  w.fish = [];
  w.state = STATE_PLAY;
}

export function step(w, actions, dt) {
  if (w.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      w.day = 1; w.money = START_MONEY; w.caught = 0; w.bestDay = 0;
      startDay(w);
    }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (actions & ACTION_UPGRADE) buy(w);
    if (actions & ACTION_CAST) w.state = STATE_PLAY;
    return;
  }
  w.time += dt;
  if (actions & ACTION_CAST && !w.cast) {
    w.cast = true;
    w.hook = { x: ROD.tipX, y: FIELD.waterY + 40 };
  }
  if (w.cast && w.hook) {
    if (actions & ACTION_REEL) w.hook.y -= PLAYER.lineSpeed * dt;
    else w.hook.y += 60 * dt;
    if (w.hook.y < ROD.tipY + 10) {
      w.cast = false;
      w.hook = null;
    }
  }
  if (w.random() < 0.02 && w.fish.length < FISH.maxOnLine) {
    const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
    w.fish.push({
      name: kind.name, value: kind.value, color: kind.color, size: kind.size,
      x: 300 + w.random() * 680, y: FIELD.waterY + 60 + w.random() * 400,
      state: FISH_STATE.IDLE, vx: 0, vy: 0,
    });
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE && w.hook && Math.hypot(f.x - w.hook.x, f.y - w.hook.y) < 40) {
      f.state = FISH_STATE.BITING;
      f.bite = 1.0;
    }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.x += (f.x - 640) * 0.02;
      f.y += 30 * dt;
      if (f.y > FIELD.height + 40) f.state = FISH_STATE.IDLE;
    }
  }
  if (w.time >= DAY_SECONDS) {
    const worth = dayWorth(w);
    w.bestDay = Math.max(w.bestDay, worth);
    w.money += worth - DOCK_FEE;
    w.day++;
    if (w.day > MAX_DAY || w.money < 0) {
      w.state = STATE_OVER;
    } else {
      w.state = STATE_SHOP;
      w.shopList = [
        { name: SHOP.rod2.name, price: SHOP.rod2.price, owned: w.rod === SHOP.rod2 || w.rod === SHOP.rod3 },
        { name: SHOP.rod3.name, price: SHOP.rod3.price, owned: w.rod === SHOP.rod3 },
        { name: SHOP.bait2.name, price: SHOP.bait2.price, owned: w.bait === SHOP.bait2 || w.bait === SHOP.bait3 },
        { name: SHOP.bait3.name, price: SHOP.bait3.price, owned: w.bait === SHOP.bait3 },
      ];
    }
  }
}

export function buy(w) {
  const item = w.shopList.find((s) => !s.owned);
  if (!item || w.money < item.price) return;
  w.money -= item.price;
  if (item.name === SHOP.rod2.name) w.rod = SHOP.rod2;
  else if (item.name === SHOP.rod3.name) w.rod = SHOP.rod3;
  else if (item.name === SHOP.bait2.name) w.bait = SHOP.bait2;
  else if (item.name === SHOP.bait3.name) w.bait = SHOP.bait3;
  item.owned = true;
}

export function dayWorth(w) {
  return w.caught * 3 + w.money;
}
