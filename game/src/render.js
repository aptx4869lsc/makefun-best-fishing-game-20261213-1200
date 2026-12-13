import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#0a1420';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1d5f8a');
    g.addColorStop(1, '#082238');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = '#7fd4ff';
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin(x * 0.03 + performance.now() * 0.002) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function dock() {
    ctx.fillStyle = '#5a3d1e';
    ctx.fillRect(0, FIELD.waterY - 18, 150, 18);
    ctx.fillStyle = '#7a5428';
    ctx.fillRect(20, FIELD.waterY - 60, 14, 42);
    ctx.fillRect(110, FIELD.waterY - 60, 14, 42);
    ctx.fillRect(0, FIELD.waterY - 66, 150, 8);
  }

  function angler() {
    ctx.fillStyle = '#e8e2d0';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 44, 20, 26);
    ctx.fillStyle = '#c94f4f';
    ctx.fillRect(PLAYER.x - 12, FIELD.waterY - 58, 24, 16);
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(PLAYER.x - 12, FIELD.waterY - 18, 8, 18);
    ctx.fillRect(PLAYER.x + 4, FIELD.waterY - 18, 8, 18);
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 6, FIELD.waterY - 50);
    ctx.lineTo(ROD.tipX + 26, ROD.tipY - 6);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = '#dfe9ef';
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 26, ROD.tipY - 6);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#aab7c2';
    ctx.beginPath();
    ctx.arc(hookX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 7);
    ctx.lineTo(f.x - f.size - 10, f.y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b0b0b';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${6}`, 24, 34);
    ctx.fillText(`\$${world.money}`, 24, 60);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 24, 86);
    ctx.fillText(`Caught ${world.caught}`, 200, 34);
    ctx.fillText(`Log \$${dayWorth(world)}`, 200, 60);
    if (world.state === STATE_PLAY && world.cast && !world.hook) {
      ctx.fillText('Space cast · R reel · B shop', 420, 34);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(6, 20, 32, 0.92)';
    ctx.fillRect(300, 140, 680, 440);
    ctx.strokeStyle = '#7fd4ff';
    ctx.strokeRect(300, 140, 680, 440);
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '26px monospace';
    ctx.fillText('SHOP — U buy · B leave', 340, 190);
    ctx.font = '18px monospace';
    const rows = Object.values(SHOP);
    rows.forEach((item, i) => {
      const owned = world.owned.includes(item.name);
      const label = `${item.name} \$${item.price}${owned ? ' (owned)' : ''}`;
      ctx.fillText(label, 340, 230 + i * 34);
    });
    ctx.fillText(`Cash \$${world.money}`, 340, 230 + rows.length * 34 + 20);
  }

  function title() {
    ctx.fillStyle = 'rgba(6, 20, 32, 0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '52px monospace';
    ctx.fillText('REEL DEBT', 470, 300);
    ctx.font = '20px monospace';
    ctx.fillText('You owe the dock \$10 a day. Fish it off.', 360, 350);
    ctx.fillText('Enter start', 520, 400);
  }

  function gameOver(world) {
    ctx.fillStyle = 'rgba(6, 20, 32, 0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '40px monospace';
    ctx.fillText(`DAY ${world.day} — LOG \$${dayWorth(world)}`, 380, 300);
    ctx.font = '20px monospace';
    ctx.fillText('N restart', 520, 350);
  }

  return {
    draw(world, input) {
      clear();
      water();
      dock();
      angler();
      if (world.hook) line(world.hook.x, world.hook.y);
      world.fish.forEach(fish);
      hud(world);
      if (world.state === STATE_TITLE) title();
      else if (world.state === STATE_SHOP) shop(world);
      else if (world.state === STATE_OVER) gameOver(world);
    },
  };
}
