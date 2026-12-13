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
    g.addColorStop(0, '#1a4d5e');
    g.addColorStop(1, '#0a2a33');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const y = FIELD.waterY + 20 + i * 100 + Math.sin(Date.now() / 600 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
  }

  function rod() {
    ctx.strokeStyle = '#8b6914';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX - 40, FIELD.height - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(ROD.tipX - 46, FIELD.height - 26, 12, 12);
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, 5, 0, Math.PI * 2);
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
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f.x + f.dir * f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/${8}  $${world.money}  Catch:$${world.caughtValue}`, 20, 30);
    if (world.message) ctx.fillText(world.message, 20, 56);
    if (world.hooked) {
      ctx.fillStyle = '#ff6b6b';
      ctx.fillText('PULL', ROD.tipX + 20, world.hooked.y);
      ctx.fillStyle = '#333';
      ctx.fillRect(ROD.tipX + 60, world.hooked.y - 8, 100, 12);
      ctx.fillStyle = '#4caf50';
      ctx.fillRect(ROD.tipX + 60, world.hooked.y - 8, world.pull, 12);
    }
  }

  function title(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with Space or click. Reel with R. Sell with B.', FIELD.width / 2, 260);
    ctx.fillText('8 days. Dock fee $5/day. Survive.', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(200, 120, 880, 480);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SHOP — Day ${world.day} — $${world.money}`, FIELD.width / 2, 170);
    ctx.font = '16px monospace';
    let y = 220;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — $${item.price}`, 280, y);
      y += 36;
    }
    ctx.fillText('Press U to buy selected. B to close.', FIELD.width / 2, 560);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE SEASON IS OVER', FIELD.width / 2, 260);
    ctx.font = '20px monospace';
    ctx.fillText(`Total catch value: $${world.caughtValue}`, FIELD.width / 2, 320);
    ctx.fillText(`Days fished: ${world.day - 1}`, FIELD.width / 2, 350);
    ctx.fillText('Press N to restart', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    rod();
    if (world.state === STATE_TITLE) { title(world); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    for (const f of world.fish) if (f.state !== FISH_STATE.HOOKED) fish(f);
    if (world.cast) line(world.hookY);
    if (world.hooked) fish(world.hooked);
    hud(world);
  };
}
