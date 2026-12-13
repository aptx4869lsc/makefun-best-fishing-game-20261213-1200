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
    g.addColorStop(0, '#1d5a7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin(x * 0.05 + time * 2) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(0, FIELD.waterY - 24, FIELD.width, 24);
    ctx.fillStyle = '#8a6238';
    for (let x = 0; x < FIELD.width; x += 40) ctx.fillRect(x, FIELD.waterY - 24, 2, 24);
  }

  function player() {
    ctx.fillStyle = '#e8d5b0';
    ctx.beginPath();
    ctx.arc(PLAYER.x, FIELD.waterY - 60, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 55);
    ctx.lineTo(ROD.tipX + 40, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 40, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const s = f.size;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, s, s * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - s, f.y);
    ctx.lineTo(f.x - s * 1.6, f.y - s * 0.4);
    ctx.lineTo(f.x - s * 1.6, f.y + s * 0.4);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day} / ${MAX_DAY}`, 20, 34);
    ctx.fillText(`Money $${w.money}`, 20, 60);
    ctx.fillText(`Bait ${w.bait}`, 20, 86);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, FIELD.width - 140, 34);
    if (w.state === STATE_PLAY && w.cast && w.hookY > FIELD.waterY) {
      ctx.fillText(`Hook ${Math.round(w.hookY)}`, FIELD.width - 140, 60);
    }
  }

  function title(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText('Cast (Space), Reel (R), Shop (B), Upgrade (U)', FIELD.width / 2, 330);
    ctx.fillText('8 days. Dock fee $10/day. Pay it off.', FIELD.width / 2, 366);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    let y = 180;
    for (const k of Object.keys(SHOP)) {
      const it = SHOP[k];
      ctx.fillText(`${it.name} — $${it.price}`, FIELD.width / 2, y);
      y += 34;
    }
    ctx.fillText(`Money $${w.money}`, FIELD.width / 2, y + 10);
    ctx.fillText('Press B to close', FIELD.width / 2, y + 44);
    ctx.textAlign = 'left';
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DEBT COLLECTOR', FIELD.width / 2, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText(`You fished ${w.day} day(s) and paid $${w.earned}.`, FIELD.width / 2, 320);
    ctx.fillText(`The dock still wants $${Math.max(0, DOCK_FEE * MAX_DAY - w.earned)}.`, FIELD.width / 2, 356);
    ctx.fillText('Press Q to restart', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  let time = 0;
  return {
    draw(world, t) {
      time = t;
      clear();
      water();
      dock();
      player();
      if (world.state === STATE_TITLE) { title(world); return; }
      if (world.state === STATE_SHOP) { shop(world); return; }
      if (world.state === STATE_OVER) { over(world); return; }
      if (world.cast && world.hookY > FIELD.waterY) line(world.hookY);
      for (const f of world.fish) fish(f);
      hud(world);
    },
  };
}
