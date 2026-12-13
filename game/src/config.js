export const FIELD = { width: 1280, height: 720, waterY: 96 };
export const STEP = 1 / 60;
export const PLAYER = { x: 640, lineSpeed: 420 };
export const ROD = { tipX: 640, tipY: 120 };
export const HOOK = { radius: 9 };
export const FISH = {
  minSize: 14, maxSize: 46, maxOnLine: 6, biteWindow: 1.1,
  pullBase: 26, pullSpread: 70, escapeSpeed: 190,
};
export const SHOP = {
  rod: { name: 'Cheap Rod', price: 0, pullMul: 1.0 },
  rod2: { name: 'Tackle Rod', price: 40, pullMul: 1.35 },
  rod3: { name: 'Guadalupe Bass Rod', price: 120, pullMul: 1.8 },
  bait: { name: 'Worms', price: 0, biteMul: 1.0 },
  bait2: { name: 'Crickets', price: 15, biteMul: 1.25 },
  bait3: { name: 'Nightcrawlers', price: 45, biteMul: 1.6 },
};
export const START_BAIT = 'bait';
export const START_MONEY = 0;
export const DAY_SECONDS = 90;
export const MAX_DAY = 8;
export const DOCK_FEE = 5;
export const LEVEL_UP = 10;
