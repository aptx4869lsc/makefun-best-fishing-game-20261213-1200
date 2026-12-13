import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8c6a', size: 24 },
  { name: 'Catfish', value: 14, color: '#8a7a5d', size: 34 },
  { name: 'Gar', value: 22, color: '#6f8f5a', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    money: START_MONEY,
    caught: 0,
    rod: SHOP.rod,
    bait: SHOP.bait,
    line: SHOP.line,
    hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, fish: null },
    hooked: false,
    fish: [],
    cast: false,
    reeling: false,
    random,
  };
  for (let i = 0; i < 5; i++) spawnFish(w);
  return w;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  w.fish.push({
    x: 100 + w.random() * (FIELD_W - 200),
    y: 160 + w.random() * 400,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (w.random() - 0.5) * 40,
  });
}

const FIELD_W = 1280;

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = DAY_SECONDS;
  w.hook.active = false;
  w.hooked = false;
  w.cast = false;
}

export function step(w, dt) {
  if (w.state !== STATE_PLAY) return;
  w.time -= dt;
  if (w.time <= 0) {
    w.time = 0;
    endDay(w);
    return;
  }
  if (w.cast && !w.hook.active) {
    w.hook.active = true;
    w.hook.x = ROD.tipX;
    w.hook.y = ROD.tipY + 40;
  }
  if (w.hook.active) {
    const speed = w.reeling ? PLAYER.lineSpeed : 60;
    w.hook.y -= speed * dt;
    if (w.hook.y < ROD.tipY + 30) {
      w.hook.active = false;
      w.cast = false;
    }
    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE && Math.hypot(f.x - w.hook.x, f.y - w.hook.y) < f.size + FISH.radius) {
        f.state = FISH_STATE.BITING;
        f.bite = FISH.biteWindow;
      }
    }
  }
  if (w.hooked) {
    const f = w.hook.fish;
    f.x += (w.hook.x - f.x) * 0.2;
    f.y += (w.hook.y - f.y) * 0.2;
    if (w.reeling) {
      w.hook.y -= PLAYER.lineSpeed * dt * w.rod.pullMul;
    } else {
      w.hook.y += FISH.pullBase * dt;
    }
    if (w.hook.y <= ROD.tipY + 40) {
      w.money += f.value;
      w.caught += 1;
      w.hooked = false;
      w.hook.fish = null;
      w.hook.active = false;
      spawnFish(w);
    }
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      if (f.y > 700) f.state = FISH_STATE.IDLE;
    }
  }
}

function endDay(w) {
  w.money -= DOCK_FEE;
  if (w.day >= MAX_DAY || w.money < 0) {
    w.state = STATE_OVER;
  } else {
    w.state = STATE_SHOP;
  }
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key.startsWith('rod')) w.rod = item;
  if (key.startsWith('bait')) w.bait = item;
  if (key.startsWith('line')) w.line = item;
  return true;
}

export function dayWorth(w) {
  return Math.max(0, w.money);
}
