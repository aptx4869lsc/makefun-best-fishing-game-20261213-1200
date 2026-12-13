import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#08131e';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1c4f6e');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const y = FIELD.waterY + 20 + i * 55 + Math.sin(Date.now() / 900 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) {
        ctx.lineTo(x, y + Math.sin(x / 60 + Date.now() / 500 + i) * 4);
      }
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#d8cfc4';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 50);
    ctx.strokeStyle = '#8a6f5c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY, hookX) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hookX, hookY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.dir * f.size, f.y);
    ctx.lineTo(f.x - f.dir * f.size * 1.6, f.y - f.size * 0.4);
    ctx.lineTo(f.x - f.dir * f.size * 1.6, f.y + f.size * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + f.dir * f.size * 0.5, f.y - f.size * 0.1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e3d8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/8`, 24, 34);
    ctx.fillText(`$${world.money}`, 200, 34);
    ctx.fillText(`${Math.ceil(world.dayTime)}s`, 340, 34);
    if (world.messageTimer > 0) {
      ctx.fillStyle = '#f0d894';
      ctx.fillText(world.message, FIELD.width / 2 - 80, 70);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e3d8';
    ctx.font = '34px monospace';
    ctx.fillText('The Dock Shop', 80, 90);
    ctx.font = '20px monospace';
    let y = 150;
    for (const key of ['rod2', 'rod3']) {
      const item = SHOP[key];
      const owned = world.rod === item;
      ctx.fillText(`${item.name} — $${item.price} (pull x${item.pullMul})`, 80, y);
      y += 40;
    }
    for (const key of ['bait2', 'bait3']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} bait — $${item.price} (bite x${item.biteMul})`, 80, y);
      y += 40;
    }
    ctx.fillText(`Bought: $${world.money}`, 80, y + 20);
    ctx.fillText('Press B to fish again', 80, y + 60);
  }

  function title() {
    ctx.fillStyle = '#e8e3d8';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', 80, 200);
    ctx.font = '22px monospace';
    ctx.fillText('Eight days. A dock fee every night. Pay it off.', 80, 260);
    ctx.fillText('Space to cast, R to reel, B for the shop.', 80, 300);
    ctx.fillText('Press Enter to start', 80, 340);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e3d8';
    ctx.font = '48px monospace';
    ctx.fillText('The season is over', 80, 160);
    ctx.font = '22px monospace';
    let y = 230;
    for (const row of world.log) {
      const sign = row.value < 0 ? '-' : '+';
      ctx.fillText(`Day ${row.day}: ${row.name} ${sign}$${Math.abs(row.value)}`, 80, y);
      y += 30;
    }
    ctx.fillText(`Final: $${world.money}`, 80, y + 20);
    ctx.fillText('Press P to start over', 80, y + 60);
  }

  return function render(world) {
    clear();
    if (world.state === STATE_TITLE) {
      water();
      title();
      return;
    }
    if (world.state === STATE_OVER) {
      over(world);
      return;
    }
    if (world.state === STATE_SHOP) {
      shop(world);
      return;
    }
    water();
    player();
    for (const f of world.fish) fish(f);
    if (world.cast || world.hooked) {
      const hy = world.hooked ? world.hooked.y : world.hookY;
      const hx = world.hooked ? world.hooked.x : world.hookX;
      line(hy, hx);
    }
    hud(world);
  };
}
