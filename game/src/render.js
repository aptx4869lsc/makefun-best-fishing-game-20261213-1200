import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';
import { FISH_KINDS } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#08131e';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const grad = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    grad.addColorStop(0, '#1d4e6b');
    grad.addColorStop(1, '#0a2233');
    ctx.fillStyle = grad;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, FIELD.waterY + 20 + i * 30);
      ctx.lineTo(FIELD.width, FIELD.waterY + 20 + i * 30);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 50);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook(world) {
    if (!world.hook.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size - 10, f.y - 6);
      ctx.lineTo(f.x - f.size - 10, f.y + 6);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY_DAYS}`, 20, 30);
    ctx.fillText(`Money ${world.money}`, 20, 56);
    ctx.fillText(`Bait ${world.bait}`, 20, 82);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 108);
    ctx.fillText(world.message, 20, FIELD.height - 20);
  }

  const MAX_DAY_DAYS = 8;

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = '32px monospace';
    ctx.fillText('Shop', FIELD.width / 2 - 40, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} - ${item.price}g`, 200, y);
      y += 30;
    }
    ctx.fillText('Press U to buy rod, B to close', 200, y + 20);
  }

  function title() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 120, FIELD.height / 2);
    ctx.font = '20px monospace';
    ctx.fillText('Press Enter to start', FIELD.width / 2 - 100, FIELD.height / 2 + 50);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '36px monospace';
    ctx.fillText('Trip Over', FIELD.width / 2 - 80, FIELD.height / 2 - 40);
    ctx.font = '20px monospace';
    ctx.fillText(`Total caught value: ${world.totalValue}`, FIELD.width / 2 - 120, FIELD.height / 2);
    ctx.fillText('Press N to restart', FIELD.width / 2 - 100, FIELD.height / 2 + 50);
  }

  return function render(world) {
    clear();
    water();
    player();
    fish(world);
    hook(world);
    if (world.state === STATE_TITLE) title();
    else if (world.state === STATE_SHOP) { hud(world); shop(world); }
    else if (world.state === STATE_OVER) over(world);
    else hud(world);
  };
}
