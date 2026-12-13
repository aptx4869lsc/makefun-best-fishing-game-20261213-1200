import { FIELD, FISH, PLAYER, ROD, SHOP, STEP, START_BAIT, START_MONEY, DAY_SECONDS } from './config.js';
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
    caught: 0,
    caughtValue: 0,
    fish: [],
    hook: { x: PLAYER.x, y: ROD.tipY + 40, active: false, caught: null },
    line: { taut: false },
    rod: SHOP.rod,
    baitItem: SHOP.bait,
    boat: SHOP.boat,
    biteTimer: 0,
    biteFish: null,
    message: '',
    messageTimer: 0,
    random,
  };
  for (let i = 0; i < 14; i++) spawnFish(w, random);
  return w;
}

export function spawnFish(w, random) {
  const size = FISH.minSize + random() * (FISH.maxSize - FISH.minSize);
  const value = Math.round(size * size * 0.08);
  w.fish.push({
    x: 80 + random() * (FIELD.width - 160),
    y: FIELD.waterY + 60 + random() * (FIELD.height - FIELD.waterY - 120),
    size,
    value,
    dir: random() < 0.5 ? -1 : 1,
    speed: 30 + random() * 50,
    state: FISH_STATE.IDLE,
    pullX: 0,
    pullY: 0,
    biteTimer: 0,
  });
}

export function cast(w) {
  if (w.state !== STATE_PLAY || w.hook.active || w.bait <= 0) return false;
  w.bait--;
  w.hook.active = true;
  w.hook.caught = null;
  w.hook.x = PLAYER.x;
  w.hook.y = ROD.tipY + 30;
  return true;
}

export function step(w, dt) {
  if (w.state !== STATE_PLAY) return;
  w.time += dt;
  if (w.time >= DAY_SECONDS) { endDay(w); return; }

  const hook = w.hook;
  if (hook.active) {
    hook.y += 260 * dt;
    if (hook.y > FIELD.height - 30) hook.y = FIELD.height - 30;

    if (!hook.caught && w.biteFish) {
      const f = w.biteFish;
      if (f.state === FISH_STATE.BITING) {
        f.biteTimer -= dt;
        if (f.biteTimer <= 0) {
          f.state = FISH_STATE.ESCAPING;
          w.biteFish = null;
          show(w, 'The fish got away.');
        }
      }
    }

    if (!hook.caught && !w.biteFish) {
      for (const f of w.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const dx = f.x - hook.x, dy = f.y - hook.y;
        if (dx * dx + dy * dy < (f.size * 0.6 + 12) * (f.size * 0.6 + 12)) {
          f.state = FISH_STATE.BITING;
          f.biteTimer = FISH.biteWindow * (w.baitItem.biteMul);
          w.biteFish = f;
          show(w, 'Bite! Reel in!');
          break;
        }
      }
    }

    if (w.biteFish && w.biteFish.state === FISH_STATE.BITING) {
      const f = w.biteFish;
      f.pullX = Math.sin(w.time * 6) * FISH.pullSpread;
      f.pullY = Math.cos(w.time * 4) * 20;
      hook.x += (f.x + f.pullX - hook.x) * 0.12;
      hook.y += (f.y + f.pullY - hook.y) * 0.12;
      w.line.taut = true;
    } else {
      w.line.taut = false;
    }
  } else {
    w.line.taut = false;
    if (!w.biteFish && w.random() < 0.02) {
      const idx = Math.floor(w.random() * w.fish.length);
      const f = w.fish[idx];
      if (f && f.state === FISH_STATE.IDLE) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
        w.biteFish = f;
        show(w, 'Something is biting!');
      }
    }
  }

  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.dir * f.speed * dt;
      if (f.x < 60) { f.x = 60; f.dir = 1; }
      if (f.x > FIELD.width - 60) { f.x = FIELD.width - 60; f.dir = -1; }
      if (f.state === FISH_STATE.ESCAPING && w.random() < 0.01) f.state = FISH_STATE.IDLE;
    }
  }

  if (w.messageTimer > 0) w.messageTimer -= dt;
}

export function reel(w) {
  if (w.state !== STATE_PLAY || !w.hook.active) return;
  const hook = w.hook;
  if (w.biteFish && w.biteFish.state === FISH_STATE.BITING) {
    const f = w.biteFish;
    f.state = FISH_STATE.HOOKED;
    hook.caught = f;
    w.biteFish = null;
    show(w, 'Hooked!');
    return;
  }
  if (hook.caught) {
    hook.y -= 300 * (1 / 60);
    if (hook.y <= ROD.tipY + 20) {
      const f = hook.caught;
      w.money += f.value;
      w.caught++;
      w.caughtValue += f.value;
      w.fish = w.fish.filter((x) => x !== f);
      spawnFish(w, w.random);
      hook.active = false;
      hook.caught = null;
      show(w, `Caught a ${Math.round(f.size)}cm fish for $${f.value}.`);
    }
    return;
  }
  hook.y -= 260 * (1 / 60);
  if (hook.y < ROD.tipY + 20) { hook.active = false; }
}

export function endDay(w) {
  w.state = STATE_OVER;
  w.hook.active = false;
  w.biteFish = null;
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.hook.active = false;
  w.hook.caught = null;
  w.biteFish = null;
  for (const f of w.fish) f.state = FISH_STATE.IDLE;
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') w.rod = item;
  if (key === 'bait' || key === 'bait2' || key === 'bait3') w.baitItem = item;
  if (key === 'boat' || key === 'boat2') w.boat = item;
  return true;
}

export function restock(w, amount) {
  w.bait += amount;
}

function show(w, msg) {
  w.message = msg;
  w.messageTimer = 2.2;
}
