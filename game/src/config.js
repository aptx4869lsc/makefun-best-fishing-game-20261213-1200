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
  rod3: { name: 'Bamboo Pole', price: 120, pullMul: 1.8 },
  bait: { name: 'Worm Cup', price: 15, biteMul: 1.5 },
  bait2: { name: 'Cricket Tin', price: 45, biteMul: 2.2 },
  line: { name: 'Fishing Line', price: 25, escapeMul: 0.7 },
  boots: { name: 'Waders', price: 60, dockFeeMul: 0.5 },
};
export const START_BAIT = 'worm';
export const START_MONEY = 20;
export const DAY_SECONDS = 90;
export const MAX_DAY = 8;
export const DOCK_FEE = 10;
export const LEVEL_UP = 1.15;
