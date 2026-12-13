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
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 20, FIELD.waterY + 10);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 40, 28, 40);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook(h) {
    if (!h.active) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(h.x, h.y, HOOK.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.fill();
    if (f.state === FISH_STATE.BITING) {
      ctx.fillStyle = '#fff';
      ctx.fillText('!', f.x, f.y - f.size);
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  Bait ${world.bait}  ${world.rod.name}`, 16, 24);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s  Catch $${world.total}`, 16, 44);
  }

  function title(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 260);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} END — $${world.total}`, FIELD.width / 2, 160);
    ctx.font = '18px monospace';
    let y = 220;
    for (const key of ['rod2', 'rod3', 'bait', 'bait2', 'line']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — $${item.price} (press ${key === 'line' ? 'L' : key === 'bait2' ? 'K' : key === 'bait' ? 'J' : key === 'rod3' ? 'I' : 'H'})`, FIELD.width / 2, y);
      y += 28;
    }
    ctx.fillText('Press Enter to fish again', FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', FIELD.width / 2, 240);
    ctx.font = '18px monospace';
    ctx.fillText(`You caught ${world.caught.length} fish and earned $${world.total}`, FIELD.width / 2, 300);
    ctx.fillText('Press N to restart', FIELD.width / 2, 340);
    ctx.textAlign = 'left';
  }

  return {
    draw(world) {
      clear();
      water();
      player();
      for (const f of world.fish) fish(f);
      hook(world.hook);
      hud(world);
      if (world.state === STATE_TITLE) title(world);
      if (world.state === STATE_SHOP) shop(world);
      if (world.state === STATE_OVER) over(world);
    },
  };
}
