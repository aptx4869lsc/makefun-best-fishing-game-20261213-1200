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
    g.addColorStop(0, '#1d5c74');
    g.addColorStop(1, '#08222e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,235,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d9b5';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 44, 20, 44);
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX + 26, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(230,240,245,0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 26, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c9ced3';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size * 1.7, -f.size * 0.6);
    ctx.lineTo(-f.size * 1.7, f.size * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0a1420';
    ctx.beginPath();
    ctx.arc(f.size * 0.45, -f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hud(world) {
    ctx.fillStyle = '#e8d9b5';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}   Money $${world.money}   Bait ${world.bait}`, 20, 34);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}   Caught ${world.caught}   Best ${world.best}`, 20, 60);
    if (world.hook.fish) {
      ctx.fillStyle = '#ffd166';
      ctx.fillText(`${world.hook.fish.name} on the line — hold R`, FIELD.width / 2 - 90, FIELD.height - 20);
    }
  }

  function title(world) {
    clear();
    water();
    ctx.fillStyle = '#e8d9b5';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 220);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 280);
    ctx.fillText('Enter to fish today', FIELD.width / 2, 320);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    clear();
    ctx.fillStyle = '#e8d9b5';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('SHOP', 40, 70);
    ctx.font = '20px monospace';
    let y = 130;
    for (const item of world.shopItems) {
      ctx.fillText(`${item.name} — $${item.price}`, 40, y);
      y += 34;
    }
    ctx.fillText('U to buy, B to leave', 40, y + 20);
  }

  function over(world) {
    clear();
    ctx.fillStyle = '#e8d9b5';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} DONE`, FIELD.width / 2, 240);
    ctx.font = '24px monospace';
    ctx.fillText(`Caught ${world.caught} fish, earned $${world.dayEarned}`, FIELD.width / 2, 300);
    ctx.fillText(`Bank total $${world.money}`, FIELD.width / 2, 340);
    ctx.fillText('Press N for the next day', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  return {
    draw(world, input) {
      if (world.state === STATE_TITLE) { title(world); return; }
      if (world.state === STATE_SHOP) { shop(world); return; }
      if (world.state === STATE_OVER) { over(world); return; }
      clear();
      water();
      player();
      for (const f of world.fish) if (f.state !== FISH_STATE.HOOKED) fish(f);
      line(world.hook);
      if (world.hook.fish) fish(world.hook.fish);
      hud(world);
    },
  };
}
