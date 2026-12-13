import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 9, color: '#4f7d5a', size: 26 },
  { name: 'Catfish', value: 15, color: '#6b5b4a', size: 34 },
  { name: 'Pike', value: 24, color: '#5a7d4f', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    value: 0,
    cast: false,
    hook: null,
    fish: [],
    shopItems: [],
    rod: SHOP.rod,
    baitKind: SHOP.bait,
  };
  for (let i = 0; i < 6; i++) spawnFish(w, random);
  return w;
}

function spawnFish(w, random) {
  const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
  w.fish.push({
    name: kind.name, value: kind.value, color: kind.color, size: kind.size,
    x: 120 + random() * 1200,
    y: 180 + random() * 520,
    state: FISH_STATE.IDLE,
    vx: (random() - 0.5) * 60,
    vy: (random() - 0.5) * 30,
  });
}

export function startDay(w) {
  w.time = 0;
  w.cast = false;
  w.hook = null;
  w.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(w, Math.floor(Math.random() * 1e9) | 0);
  w.state = STATE_PLAY;
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.pressed(16)) { w.day = 1; w.money = START_MONEY; w.bait = START_BAIT; w.caught = 0; w.value = 0; startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.pressed(32)) { w.state = STATE_TITLE; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.pressed(4)) w.state = STATE_PLAY;
    if (input.pressed(8)) {
      const item = w.shopItems[0];
      if (item && w.money >= item.price) {
        w.money -= item.price;
        if (item.name.startsWith('Tackle')) w.rod = SHOP.rod2;
        if (item.name.startsWith('Greenheart')) w.rod = SHOP.rod3;
        if (item.name.startsWith('Crickets')) w.baitKind = SHOP.bait2;
        if (item.name.startsWith('Minnows')) w.baitKind = SHOP.bait3;
      }
    }
    return;
  }

  w.time += dt;
  if (w.time >= DAY_SECONDS) {
    w.money -= DOCK_FEE;
    w.value += w.money;
    if (w.day >= MAX_DAY) { w.state = STATE_OVER; return; }
    w.day++;
    w.state = STATE_SHOP;
    w.shopItems = [
      { name: 'Tackle Rod — 40 coins', price: 40 },
      { name: 'Greenheart Rod — 120 coins', price: 120 },
      { name: 'Crickets — 5 coins', price: 5 },
      { name: 'Minnows — 12 coins', price: 12 },
    ];
    return;
  }

  if (input.pressed(1) && !w.cast) {
    w.cast = true;
    w.hook = { x: ROD.tipX, y: ROD.tipY };
  }
  if (w.cast && w.hook) {
    const targetY = 260 + (w.hook.x - ROD.tipX) * 0.2;
    w.hook.y += Math.min(460 * dt, targetY - w.hook.y);
    if (input.isDown(2)) w.hook.y -= 300 * dt;
    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE && Math.hypot(f.x - w.hook.x, f.y - w.hook.y) < f.size + 12) {
        f.state = FISH_STATE.BITING;
        f.bite = 1.1;
      }
      if (f.state === FISH_STATE.BITING) {
        f.bite -= dt;
        f.x = w.hook.x; f.y = w.hook.y;
        if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
        if (input.isDown(2)) { f.state = FISH_STATE.HOOKED; f.pull = 0; }
      }
      if (f.state === FISH_STATE.HOOKED) {
        f.pull += (FISH.pullBase + f.size) * w.rod.pullMul * dt;
        f.x = w.hook.x; f.y = w.hook.y + f.pull * 0.1;
        if (input.isDown(2)) f.pull -= 90 * dt;
        if (f.pull > FISH.pullSpread + f.size) { f.state = FISH_STATE.ESCAPING; }
        if (f.y < ROD.tipY + 20) {
          w.caught++; w.value += f.value; w.money += f.value;
          f.state = FISH_STATE.IDLE; f.x = 120 + Math.random() * 1200; f.y = 500;
        }
      }
      if (f.state === FISH_STATE.ESCAPING) {
        f.y += FISH.escapeSpeed * dt;
        if (f.y > FIELD_H) f.state = FISH_STATE.IDLE;
      }
    }
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.x < 80 || f.x > 1360) f.vx *= -1;
      if (f.y < 170 || f.y > 740) f.vy *= -1;
    }
  }
}

const FIELD_H = 800;
