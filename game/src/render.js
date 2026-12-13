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
    g.addColorStop(0, '#1b4f72');
    g.addColorStop(1, '#0b2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      const y = FIELD.waterY + Math.sin((x + Date.now() / 400) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d5b106';
    ctx.fillRect(PLAYER.x - 60, 60, 120, 50);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(PLAYER.x - 10, 40, 20, 30);
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 50);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(h) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(h.x, h.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 10;

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
    ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY_DAY}`, 20, 30);
    ctx.fillText(`Money $${world.money}`, 20, 56);
    ctx.fillText(`Bait ${world.bait}`, 20, 82);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 160, 30);
  }

  const MAX_DAY_DAY = 8;

  function title(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 300);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R', FIELD.width / 2, 360);
    ctx.fillText('Press Enter to start', FIELD.width / 2, 390);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} WORTH — $${world.dayEarned} (fee $${10})`, FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    let y = 250;
    for (const e of world.log) {
      ctx.fillText(`Day ${e.day}: ${e.caught.join(', ') || 'nothing'} = $${e.earned}`, FIELD.width / 2, y);
      y += 26;
    }
    ctx.fillText('Press U for a better rod, Enter for the next day', FIELD.width / 2, FIELD.height - 80);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DEBT SETTLED — $${world.totalEarned}`, FIELD.width / 2, 300);
    ctx.font = '20px monospace';
    ctx.fillText('Press N to fish again', FIELD.width / 2, 360);
    ctx.textAlign = 'left';
  }

  return {
    draw(world) {
      clear();
      water();
      player();
      if (world.state === STATE_TITLE) { title(world); return; }
      if (world.state === STATE_SHOP) { shop(world); return; }
      if (world.state === STATE_OVER) { over(world); return; }
      line(world.hook);
      for (const f of world.fish) fish(f);
      hud(world);
    },
  };
}
