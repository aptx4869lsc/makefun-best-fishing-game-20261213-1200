import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d8ea', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8aa8', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 34 },
  { name: 'Gar', value: 22, color: '#7a8b6a', size: 40 },
  { name: 'Sturgeon', value: 40, color: '#9aa5b1', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    log: [],
    fish: [],
    hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, fish: null },
    line: [],
    biteTimer: 0,
    biteFish: null,
    reelPulse: 0,
    dayTime: DAY_SECONDS,
    random,
    totalCaught: 0,
  };
}

export function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const fromLeft = world.random() < 0.5;
  world.fish.push({
    kind,
    x: fromLeft ? -30 : 1310,
    y: 160 + world.random() * 480,
    vx: (fromLeft ? 1 : -1) * (30 + world.random() * 50),
    state: FISH_STATE.IDLE,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    name: kind.name,
    wiggle: world.random() * Math.PI * 2,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.dayTime = DAY_SECONDS;
  world.fish = [];
  world.hook.active = false;
  world.hook.fish = null;
  world.biteFish = null;
  world.caught = [];
  world.log = [];
  for (let i = 0; i < 8; i++) spawnFish(world);
}

export function cast(world) {
  if (world.state !== STATE_PLAY || world.hook.active || world.bait <= 0) return;
  world.bait--;
  world.hook.active = true;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY + 40;
  world.hook.fish = null;
  world.line = [];
}

export function reel(world) {
  if (!world.hook.active) return;
  if (world.hook.fish) {
    world.reelPulse = 0.3;
    const f = world.hook.fish;
    f.y -= 120 * (1 / 60);
    if (f.y <= ROD.tipY + 30) {
      world.caught.push(f);
      world.totalCaught++;
      world.money += f.value;
      world.log.push({ name: f.name, value: f.value });
      world.hook.fish = null;
      world.hook.active = false;
    }
  } else {
    world.hook.y -= 200 * (1 / 60);
    if (world.hook.y <= ROD.tipY + 20) {
      world.hook.active = false;
    }
  }
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  world.dayTime -= dt;
  if (world.dayTime <= 0) {
    endDay(world);
    return;
  }
  if (world.random() < 0.02) spawnFish(world);
  for (const f of world.fish) {
    f.x += f.vx * dt;
    f.wiggle += dt * 6;
    if (f.state === FISH_STATE.IDLE && world.hook.active && !world.hook.fish) {
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
        f.state = FISH_STATE.BITING;
        world.biteFish = f;
        world.biteTimer = FISH.biteWindow;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        f.state = FISH_STATE.ESCAPING;
        world.biteFish = null;
      }
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.vx *= 1.02;
    }
  }
  world.fish = world.fish.filter(f => f.x > -60 && f.x < 1340);
  if (world.biteFish && world.biteFish.state === FISH_STATE.BITING) {
    world.hook.fish = world.biteFish;
    world.biteFish.state = FISH_STATE.HOOKED;
    world.biteFish = null;
  }
  if (world.reelPulse > 0) world.reelPulse -= dt;
}

export function hookFish(world) {
  return world.hook.fish;
}

export function endDay(world) {
  world.state = STATE_SHOP;
  world.hook.active = false;
  world.money -= DOCK_FEE;
  if (world.money < 0) world.money = 0;
}

export function buy(world, item) {
  if (world.money < item.price) return false;
  world.money -= item.price;
  if (item === SHOP.rod2) world.rod = SHOP.rod2;
  if (item === SHOP.rod3) world.rod = SHOP.rod3;
  if (item === SHOP.bait || item === SHOP.bait2) world.bait += item.count;
  return true;
}

export function restock(world) {
  world.state = STATE_PLAY;
  world.dayTime = DAY_SECONDS;
  if (world.day >= MAX_DAY) {
    world.state = STATE_OVER;
  }
}
