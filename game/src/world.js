import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8aa8', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 38 },
  { name: 'Gar', value: 22, color: '#7d8f69', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE, time: 0, day: 1, money: START_MONEY, bait: START_BAIT,
    rod: SHOP.rod, caught: [], log: [], hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, fish: null, bite: 0 },
    fish: [], random,
  };
  for (let i = 0; i < 14; i++) w.fish.push(makeFish(random, w));
  return w;
}

function makeFish(random, w) {
  const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + random() * 0.5);
  return {
    kind, size, x: 80 + random() * (FIELD.width - 160), y: 180 + random() * 460,
    vx: (random() - 0.5) * 60, state: FISH_STATE.IDLE, pull: 0, bite: 0,
  };
}

import { FIELD } from './config.js';

export function step(w, dt, action) {
  w.time += dt;
  if (w.state === STATE_PLAY) {
    if (action & ACTION_CAST && !w.hook.active) {
      w.hook.active = true;
      w.hook.x = ROD.tipX; w.hook.y = ROD.tipY + 40;
      w.hook.fish = null; w.hook.bite = 0;
    }
    if (action & ACTION_REEL && w.hook.active) {
      w.hook.y -= PLAYER.lineSpeed * dt;
      if (w.hook.fish) w.hook.fish.y = w.hook.y;
      if (w.hook.y <= ROD.tipY + 10) landFish(w);
    }
    if (w.hook.active && w.hook.y < FIELD.height - 20) {
      w.hook.y += 60 * dt;
      for (const f of w.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const d = Math.hypot(f.x - w.hook.x, f.y - w.hook.y);
        if (d < f.size + HOOK.radius + 6) {
          f.state = FISH_STATE.BITING; f.bite = FISH.biteWindow;
          w.hook.fish = f;
        }
      }
    }
    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE) {
        f.x += f.vx * dt; f.y += Math.sin(w.time + f.x) * 6 * dt;
        if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
      } else if (f.state === FISH_STATE.BITING) {
        f.bite -= dt;
        f.pull = Math.sin(w.time * 6 + f.x) * FISH.pullSpread + FISH.pullBase;
        w.hook.x += Math.cos(w.time * 3) * f.pull * dt * 0.4;
        if (f.bite <= 0) escapeFish(w, f);
      } else if (f.state === FISH_STATE.HOOKED) {
        w.hook.x = f.x; w.hook.y = f.y;
      } else if (f.state === FISH_STATE.ESCAPING) {
        f.y += FISH.escapeSpeed * dt;
        if (f.y > FIELD.height + 60) { f.state = FISH_STATE.IDLE; f.y = 180 + w.random() * 460; }
      }
    }
    if (w.time >= DAY_SECONDS) endDay(w);
  }
}

function escapeFish(w, f) {
  f.state = FISH_STATE.ESCAPING;
  if (w.hook.fish === f) { w.hook.fish = null; w.hook.active = false; }
  w.log.push(`A ${f.kind.name} got away.`);
}

function landFish(w) {
  const f = w.hook.fish;
  if (!f) { w.hook.active = false; return; }
  f.state = FISH_STATE.HOOKED;
  w.money += f.kind.value;
  w.caught.push(f.kind.name);
  w.log.push(`Caught a ${f.kind.name} — worth $${f.kind.value}.`);
  w.hook.active = false; w.hook.fish = null;
  const idx = w.fish.indexOf(f);
  w.fish[idx] = makeFish(w.random, w);
}

export function cast(w) { /* cast handled via action in step */ }
export function reel(w) { /* reel handled via action in step */ }

export function startDay(w) {
  w.state = STATE_PLAY; w.time = 0;
  w.fish.forEach((f, i) => { if (f.state !== FISH_STATE.IDLE) w.fish[i] = makeFish(w.random, w); });
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') w.rod = item;
  else w.bait += item.count;
  w.log.push(`Bought ${item.name}.`);
  return true;
}

export function restock(w) { /* alias */ }

export function endDay(w) {
  w.money -= DOCK_FEE;
  w.log.push(`Day ${w.day} done. Dock fee $${DOCK_FEE}.`);
  if (w.day >= MAX_DAY || w.money < 0) { w.state = STATE_OVER; return; }
  w.day += 1; w.state = STATE_SHOP;
}

export function hookFish(w) { return w.hook; }
