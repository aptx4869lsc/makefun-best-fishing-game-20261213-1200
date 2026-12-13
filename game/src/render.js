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
    g.addColorStop(0, '#1d5a7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#d9c5a0';
    ctx.fillRect(PLAYER.x - 60, FIELD.height - 40, 40, 24);
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  Money $${world.money}  Bait ${world.bait}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, DAY_SECONDS - world.time).toFixed(0)}s`, 20, 56);
    if (world.hooked) ctx.fillText(`Tension ${Math.round(world.hooked.tension ?? 0)}%`, 20, 82);
  }

  function title() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 260);
    ctx.fillText('Press Enter to fish day one', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SHOP — Day ${world.day} — Money $${world.money}`, FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const key of ['rod', 'rod2', 'rod3']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — $${item.price} (pull x${item.pullMul})`, FIELD.width / 2, y);
      y += 30;
    }
    for (const key of ['bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — $${item.price} (bite x${item.biteMul})`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText('Press B to go back out', FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE DOCK OWNS YOU', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    let y = 260;
    for (const entry of world.log.slice(-6)) { ctx.fillText(entry, FIELD.width / 2, y); y += 26; }
    ctx.fillText('Press N for a new run', FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    rod();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    line(world.cast ? world.hookY : ROD.tipY);
    for (const f of world.fish) fish(f);
    hud(world);
  };
}
