import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 6, color: '#5a7a4a', size: 24 },
  { name: 'Catfish', value: 9, color: '#8a7a5a', size: 34 },
  { name: 'Gar', value: 14, color: '#9aa8a0', size: 40 },
  { name: 'Pike', value: 22, color: '#4a7a8a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    debt: 0,
    caught: 0,
    cast: false,
    reeling: false,
    hook: null,
    fish: [],
    hooked: null,
    hp: 100,
    hpMax: 100,
    rod: SHOP.rod,
    bait: SHOP.bait,
    shopList: [],
    random,
  };
  return w;
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.cast = false;
  w.reeling = false;
  w.hook = null;
  w.hooked = null;
  w.hp = w.hpMax;
  w.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(w);
  w.shopList = [SHOP.rod2, SHOP.rod3, SHOP.bait2, SHOP.bait3];
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  w.fish.push({
    x: 120 + w.random() * 1040,
    y: 160 + w.random() * 480,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    name: kind.name,
    state: FISH_STATE.IDLE,
    vx: (w.random() - 0.5) * 40,
    bite: 0,
  });
}

export function step(w, dt) {
  if (w.state !== STATE_PLAY) return;
  w.time += dt;
  if (w.time >= DAY_SECONDS) {
    w.day += 1;
    w.money -= DOCK_FEE;
    w.debt += DOCK_FEE;
    if (w.day > MAX_DAY) {
      w.state = STATE_OVER;
      return;
    }
    startDay(w);
    return;
  }
  if (w.cast && !w.hook) {
    w.hook = { x: ROD.tipX, y: ROD.tipY };
  }
  if (w.hook && !w.hooked) {
    w.hook.y += 260 * dt;
    if (w.hook.y > FIELD_H()) w.hook.y = FIELD_H();
    for (const f of w.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - w.hook.x;
      const dy = f.y - w.hook.y;
      if (dx * dx + dy * dy < (f.size + 12) * (f.size + 12)) {
        f.state = FISH_STATE.BITING;
        f.bite = 1.1;
        w.hooked = f;
        break;
      }
    }
  }
  if (w.hooked) {
    const f = w.hooked;
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (w.reeling) {
        f.state = FISH_STATE.HOOKED;
        w.hp = w.hpMax;
      } else if (f.bite <= 0) {
        f.state = FISH_STATE.ESCAPING;
        w.hooked = null;
      }
    } else if (f.state === FISH_STATE.HOOKED) {
      const pull = (26 + w.random() * 70) * (w.rod.pullMul || 1);
      if (w.reeling) {
        w.hp -= pull * dt * 0.5;
        f.y -= 90 * dt;
        f.x += (w.random() - 0.5) * 60 * dt;
      } else {
        w.hp += 18 * dt;
      }
      if (f.y <= ROD.tipY + 20) {
        w.money += f.value;
        w.caught += 1;
        w.fish = w.fish.filter((x) => x !== f);
        w.hooked = null;
        w.hook = null;
        w.cast = false;
      }
      if (w.hp <= 0) {
        f.state = FISH_STATE.ESCAPING;
        w.hooked = null;
        w.hp = w.hpMax;
      }
    }
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
      f.x += f.vx * dt;
      if (f.x < 80 || f.x > 1200) f.vx = -f.vx;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += 200 * dt;
      if (f.y > 700) f.state = FISH_STATE.IDLE;
    }
  }
}

function FIELD_H() { return 720; }

export function buy(w, key) {
  const item = key === 'rod2' || key === 'rod3' ? SHOP[key] : SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'rod2' || key === 'rod3') w.rod = item;
  else w.bait = item;
  return true;
}

export function dayWorth(w) {
  return Math.max(0, w.money + w.caught * 4 - w.debt);
}
