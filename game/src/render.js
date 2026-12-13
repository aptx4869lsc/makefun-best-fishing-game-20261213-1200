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
    g.addColorStop(0, '#1b6f8f');
    g.addColorStop(1, '#06202e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin(x * 0.03) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3d1e';
    ctx.fillRect(0, FIELD.waterY - 18, 220, 18);
    ctx.fillRect(1060, FIELD.waterY - 18, 220, 18);
    ctx.fillStyle = '#7a5228';
    ctx.fillRect(40, FIELD.waterY - 60, 12, 42);
    ctx.fillRect(1228, FIELD.waterY - 60, 12, 42);
  }

  function player() {
    ctx.fillStyle = '#d9cbb8';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 66, 20, 48);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 70, 28, 8);
    ctx.strokeStyle = '#3b2a18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hookX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const dir = f.vx < 0 ? -1 : 1;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - dir * f.size, f.y);
    ctx.lineTo(f.x - dir * f.size * 1.7, f.y - f.size * 0.5);
    ctx.lineTo(f.x - dir * f.size * 1.7, f.y + f.size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0a1420';
    ctx.beginPath();
    ctx.arc(f.x + dir * f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/${MAX_DAY}  ${w.time.toFixed(0)}s`, 20, 34);
    ctx.fillText(`Coins ${w.coins}`, 20, 60);
    ctx.fillText(`Caught ${w.caught}  Worth ${dayWorth(w)}`, 20, 86);
    if (w.cast && w.hookY > FIELD.waterY) {
      ctx.fillText(`Reeling: ${w.reel.toFixed(0)}%`, FIELD.width - 180, 34);
    }
  }

  function title(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2d58a';
    ctx.font = 'bold 64px monospace';
    ctx.fillText('REEL DEBT', 300, 260);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '22px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', 320, 320);
    ctx.fillText('Pay the dock fee, clear the debt, survive 8 days', 320, 352);
    ctx.fillText('Press Enter to fish', 480, 420);
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2d58a';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('SHOP', 560, 120);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    let y = 180;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — ${item.price} coins`, 420, y);
      y += 34;
    }
    ctx.fillText(`Coins ${w.coins}  Debt ${w.debt}`, 420, y + 20);
    ctx.fillText('Press B to close', 500, y + 60);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2d58a';
    ctx.font = 'bold 48px monospace';
    ctx.fillText(w.won ? 'DEBT CLEARED' : 'GAME OVER', 380, 280);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '22px monospace';
    ctx.fillText(`Caught ${w.caught} fish, worth ${dayWorth(w)} coins`, 400, 340);
    ctx.fillText(`Press N to restart`, 500, 400);
  }

  return {
    draw(world, input) {
      clear();
      water();
      dock();
      player();
      for (const f of world.fish) fish(f);
      if (world.cast) line(world.hookX, world.hookY);
      if (world.state === STATE_PLAY) hud(world);
      if (world.state === STATE_TITLE) title(world);
      if (world.state === STATE_SHOP) shop(world);
      if (world.state === STATE_OVER) over(world);
    },
  };
}
