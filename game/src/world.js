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
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 34 },
  { name: 'Pike', value: 22, color: '#4a6b5a', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    dockPaid: false,
    time: 0,
    cast: false,
    hook: null,
    fish: [],
    caught: 0,
    dayValue: 0,
    random,
  };
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.cast = false;
  w.hook = null;
  w.fish = [];
  w.caught = 0;
  w.dayValue = 0;
  w.dockPaid = false;
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(w);
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  w.fish.push({
    name: kind.name,
    value: kind.value,
    color: kind.color,
    size: kind.size,
    size0: kind.size,
    x: 200 + w.random() * 1040,
    y: FIELD.waterY + 40 + w.random() * 600,
    vx: (w.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    bite: 0,
  });
}

export function step(w, actions, dt) {
  if (w.state === STATE_TITLE) {
    if (actions & 16) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (actions & 32) {
      if (w.day >= MAX_DAY) { w.state = STATE_TITLE; w.day = 1; w.money = START_MONEY; w.bait = START_BAIT; }
      else { w.day += 1; startDay(w); }
    }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (actions & 8) buyRod(w);
    if (actions & 4) w.state = STATE_PLAY;
    return;
  }
  if (w.state !== STATE_PLAY) return;

  w.time += dt;
  if (w.time >= DAY_SECONDS) {
    w.state = STATE_OVER;
    return;
  }

  if (actions & 1 && !w.cast && !w.hook) {
    w.cast = true;
    w.hook = { x: ROD.tipX, y: ROD.tipY, vy: 120 };
  }

  if (w.hook) {
    const h = w.hook;
    if (actions & 2) h.vy -= 600 * dt;
    else h.vy += 200 * dt;
    h.y += h.vy * dt;
    h.x += (PLAYER.x - h.x) * 0.4 * dt;
    if (h.y > FIELD.height - 20) { h.y = FIELD.height - 20; h.vy = 0; }
    if (h.y < FIELD.waterY + 20) { h.y = FIELD.waterY + 20; h.vy = 0; }

    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE) {
        const d = Math.hypot(f.x - h.x, f.y - h.y);
        if (d < f.size + 12) {
          f.state = FISH_STATE.BITING;
          f.bite = FISH.biteWindow;
        }
      } else if (f.state === FISH_STATE.BITING) {
        f.bite -= dt;
        if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
        if (actions & 2 && Math.hypot(f.x - h.x, f.y - h.y) < f.size + 20) {
          f.state = FISH_STATE.HOOKED;
        }
      } else if (f.state === FISH_STATE.HOOKED) {
        const pull = FISH.pullBase + f.size0 * FISH.pullSpread / 10;
        h.x += (f.x - h.x) * pull * 0.5 * dt * w.rod.pullMul;
        h.y += (f.y - h.y) * pull * 0.3 * dt * w.rod.pullMul;
        if (Math.hypot(f.x - h.x, f.y - h.y) < 8) {
          w.money += f.value;
          w.dayValue += f.value;
          w.caught += 1;
          f.state = FISH_STATE.IDLE;
          f.x = 200 + w.random() * 1040;
          f.y = FIELD.waterY + 40 + w.random() * 600;
        }
        if (w.time > DAY_SECONDS * 0.9) f.state = FISH_STATE.ESCAPING;
      } else if (f.state === FISH_STATE.ESCAPING) {
        f.x += (f.x < PLAYER.x ? -1 : 1) * FISH.escapeSpeed * dt;
        if (Math.abs(f.x - PLAYER.x) > 700) {
          f.state = FISH_STATE.IDLE;
          f.x = 200 + w.random() * 1040;
          f.y = FIELD.waterY + 40 + w.random() * 600;
        }
      }
    }
  }

  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      if (f.x < 120 || f.x > FIELD.width - 120) f.vx *= -1;
    }
  }

  if (actions & 4 && w.state === STATE_PLAY) {
    w.state = STATE_SHOP;
  }
}

function buyRod(w) {
  if (w.money >= SHOP.rod2.price) {
    w.money -= SHOP.rod2.price;
    w.rod = SHOP.rod2;
  }
}
