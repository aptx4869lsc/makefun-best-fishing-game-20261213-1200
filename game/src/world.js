import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    lineStrength: 1,
    caught: [],
    totalWeight: 0,
    fish: [],
    hook: { active: false, x: ROD.tipX, y: ROD.tipY, depth: 0, fish: null },
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    message: '',
    random,
  };
  for (let i = 0; i < 14; i++) w.fish.push(makeFish(w));
  return w;
}

function makeFish(w) {
  const size = FISH.minSize + w.random() * (FISH.maxSize - FISH.minSize);
  return {
    x: 80 + w.random() * 1120,
    y: 150 + w.random() * 500,
    size,
    dir: w.random() < 0.5 ? -1 : 1,
    speed: 20 + w.random() * 50,
    state: FISH_STATE.IDLE,
    value: Math.round(size * size * 0.06),
    color: pickColor(w.random()),
    wiggle: w.random() * Math.PI * 2,
  };
}

function pickColor(r) {
  const palette = ['#7fb3d5', '#5dade2', '#48c9b0', '#f5b041', '#e67e22', '#af7ac5', '#aeb6bf'];
  return palette[Math.floor(r * palette.length) % palette.length];
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.caught = [];
  w.totalWeight = 0;
  w.hook.active = false;
  w.hook.fish = null;
  w.biteFish = null;
  w.pull = 0;
  w.message = '';
}

export function cast(w) {
  if (w.state !== STATE_PLAY || w.hook.active || w.bait <= 0) return;
  w.hook.active = true;
  w.hook.x = ROD.tipX;
  w.hook.y = ROD.tipY;
  w.hook.depth = 0;
  w.hook.fish = null;
  w.bait -= 1;
}

export function reel(w, dt) {
  if (!w.hook.active) return;
  w.hook.depth = Math.max(0, w.hook.depth - PLAYER.lineSpeed * dt);
  w.hook.y = ROD.tipY + w.hook.depth;
  if (w.hook.depth <= 0) {
    w.hook.active = false;
    if (w.hook.fish) landFish(w);
  }
}

function landFish(w) {
  const f = w.hook.fish;
  w.caught.push(f);
  w.totalWeight += f.size;
  w.money += f.value;
  w.hook.fish = null;
  w.message = `Caught a ${Math.round(f.size)}cm fish for $${f.value}!`;
}

export function step(w, dt) {
  if (w.state !== STATE_PLAY) return;
  w.time += dt;
  if (w.time >= DAY_SECONDS) { endDay(w); return; }

  for (const f of w.fish) {
    f.wiggle += dt * 6;
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.dir * f.speed * dt;
      if (f.x < 40) { f.x = 40; f.dir = 1; }
      if (f.x > 1240) { f.x = 1240; f.dir = -1; }
      f.y += Math.sin(f.wiggle) * 8 * dt;
      f.y = Math.max(150, Math.min(650, f.y));
    } else if (f.state === FISH_STATE.HOOKED) {
      f.x = w.hook.x;
      f.y = w.hook.y;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      f.x += f.dir * 30 * dt;
      if (f.y > 680) { f.state = FISH_STATE.IDLE; f.y = 160 + w.random() * 480; }
    }
  }

  if (w.hook.active && !w.hook.fish) {
    w.hook.depth = Math.min(560, w.hook.depth + PLAYER.lineSpeed * dt);
    w.hook.y = ROD.tipY + w.hook.depth;
    w.hook.x = ROD.tipX + Math.sin(w.time * 1.5) * 6;
    for (const f of w.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - w.hook.x, dy = f.y - w.hook.y;
      if (dx * dx + dy * dy < (f.size * 0.6 + HOOK_R) ** 2) {
        f.state = FISH_STATE.BITING;
        w.biteFish = f;
        w.biteTimer = FISH.biteWindow;
        break;
      }
    }
  }

  if (w.biteFish) {
    w.biteTimer -= dt;
    if (w.biteTimer <= 0) {
      w.biteFish.state = FISH_STATE.ESCAPING;
      w.biteFish = null;
      w.message = 'The fish got away!';
    }
  }

  if (w.hook.active && w.hook.fish) {
    const f = w.hook.fish;
    w.pull = FISH.pullBase + Math.sin(w.time * 9) * FISH.pullSpread;
    w.hook.depth = Math.max(0, w.hook.depth - (PLAYER.lineSpeed * w.rod.pullMul - w.pull * 0.4) * dt);
    w.hook.y = ROD.tipY + w.hook.depth;
    f.x = w.hook.x; f.y = w.hook.y;
    if (w.hook.depth <= 0) { landFish(w); w.hook.active = false; }
  }
}

const HOOK_R = 9;

export function hookFish(w) {
  if (!w.biteFish) return false;
  w.biteFish.state = FISH_STATE.HOOKED;
  w.hook.fish = w.biteFish;
  w.biteFish = null;
  w.message = 'Hooked! Reel it in!';
  return true;
}

export function endDay(w) {
  w.state = STATE_OVER;
  w.hook.active = false;
  w.message = `Day ${w.day} done: $${w.money}, ${w.caught.length} fish, ${Math.round(w.totalWeight)}cm`;
}

export function buy(w, item) {
  if (w.money < item.price) { w.message = 'Not enough money.'; return false; }
  w.money -= item.price;
  if (item.pullMul) { w.rod = item; w.message = `Bought ${item.name}.`; }
  else if (item.bites) { w.bait += item.bites; w.message = `Bought ${item.bites} bait.`; }
  else if (item.strength) { w.lineStrength = item.strength; w.message = `Bought ${item.name}.`; }
  return true;
}

export function restock(w) {
  w.day += 1;
  startDay(w);
}
