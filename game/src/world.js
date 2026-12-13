import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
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
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 34 },
  { name: 'Gar', value: 22, color: '#4f7a5a', size: 40 },
  { name: 'Sturgeon', value: 40, color: '#8a7f99', size: 46 },
];

const BAIT_KEYS = { worms: 'bait', crickets: 'bait2', minnows: 'bait3' };
const ROD_KEYS = { cheap: 'rod', tackle: 'rod2', greenheart: 'rod3' };

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: 'cheap',
    bait: START_BAIT,
    caught: [],
    totalValue: 0,
    cast: false,
    hookY: ROD.tipY + 40,
    hookTarget: ROD.tipY + 40,
    fish: [],
    hooked: null,
    biteTimer: 0,
    biteWindow: 0,
    dayTime: DAY_SECONDS,
    log: [],
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayTime = DAY_SECONDS;
  world.cast = false;
  world.hooked = null;
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

function spawnFish(world) {
  const r = world.random();
  const kind = FISH_KINDS[Math.floor(r * FISH_KINDS.length)];
  const size = kind.size * (0.8 + world.random() * 0.5);
  world.fish.push({
    kind,
    size,
    x: 120 + world.random() * (FIELD_W - 240),
    y: 200 + world.random() * 380,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteAt: 2 + world.random() * 6,
    timer: 0,
  });
}

const FIELD_W = 1280;

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.isPressed('Enter')) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.isPressed('KeyN')) {
      const fresh = createWorld(1);
      Object.assign(world, fresh);
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.isPressed('KeyB')) world.state = STATE_PLAY;
    if (input.isPressed('KeyU')) buy(world, 'rod', 'greenheart');
    return;
  }

  world.time += dt;
  world.dayTime -= dt;
  if (world.dayTime <= 0) {
    world.state = STATE_OVER;
    world.log.push(`Day ${world.day}: ${world.caught.length} fish, $${world.totalValue - DOCK_FEE}`);
    return;
  }

  const baitDef = SHOP[BAIT_KEYS[world.bait]];
  const rodDef = SHOP[ROD_KEYS[world.rod]];

  if (input.isPressed('Space') && !world.cast && !world.hooked) {
    world.cast = true;
    world.hookTarget = 200 + world.random() * 380;
  }

  if (world.cast) {
    const speed = PLAYER.lineSpeed * dt;
    if (world.hookY < world.hookTarget) world.hookY = Math.min(world.hookTarget, world.hookY + speed);
    else {
      world.biteTimer += dt;
      const hook = { x: ROD.tipX, y: world.hookY };
      let best = null;
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const d = Math.hypot(f.x - hook.x, f.y - hook.y);
        if (d < f.size + HOOK_R && (!best || d < best.d)) best = { f, d };
      }
      if (best) {
        best.f.state = FISH_STATE.BITING;
        world.hooked = best.f;
        world.biteWindow = FISH.biteWindow / baitDef.biteMul;
        world.biteTimer = 0;
      }
      if (world.biteTimer > 4 && !world.hooked) {
        world.cast = false;
        world.hookY = ROD.tipY + 40;
      }
    }
  }

  if (world.hooked) {
    const f = world.hooked;
    if (f.state === FISH_STATE.BITING) {
      world.biteWindow -= dt;
      if (input.isPressed('KeyR')) {
        f.state = FISH_STATE.HOOKED;
        f.timer = 0;
      } else if (world.biteWindow <= 0) {
        f.state = FISH_STATE.ESCAPING;
        f.timer = 0;
      }
    } else if (f.state === FISH_STATE.HOOKED) {
      f.timer += dt;
      const pull = FISH.pullBase + world.random() * FISH.pullSpread;
      world.hookY -= pull * rodDef.pullMul * dt;
      if (world.hookY <= ROD.tipY + 10) {
        world.caught.push(f.kind.name);
        world.totalValue += f.kind.value;
        world.log.push(`Caught a ${f.kind.name} ($${f.kind.value})`);
        world.hooked = null;
        world.cast = false;
        world.hookY = ROD.tipY + 40;
        const idx = world.fish.indexOf(f);
        if (idx >= 0) world.fish.splice(idx, 1);
        spawnFish(world);
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.timer += dt;
      if (f.timer > 1.2) {
        f.state = FISH_STATE.IDLE;
        world.hooked = null;
      }
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > FIELD_W - 100) f.vx *= -1;
    }
    if (f.state === FISH_STATE.IDLE) {
      f.biteAt -= dt;
      if (f.biteAt <= 0) f.biteAt = 3 + world.random() * 6;
    }
  }
}

const HOOK_R = 9;

export function buy(world, kind, key) {
  const def = kind === 'rod' ? SHOP[ROD_KEYS[key]] : SHOP[BAIT_KEYS[key]];
  if (world.money < def.price) return false;
  world.money -= def.price;
  if (kind === 'rod') world.rod = key;
  else world.bait = key;
  return true;
}

export function dayWorth(world) {
  return Math.max(0, world.totalValue - DOCK_FEE);
}
