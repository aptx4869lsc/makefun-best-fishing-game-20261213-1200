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
    g.addColorStop(0, '#1d5f7a');
    g.addColorStop(1, '#0a2a38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 400) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d5b0';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 50);
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(PLAYER.x - 20, 100, 40, 12);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    if (f.state === FISH_STATE.IDLE && f.y < FIELD.waterY) return;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.floor(world.time)}s`, 20, 30);
    ctx.fillText(`Fish: ${world.caught}  Coin: ${world.money}`, 20, 56);
    if (world.state === STATE_PLAY) {
      ctx.fillText('Space/C: cast   R: reel   B: shop', 20, FIELD.height - 20);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(340, 200, 760, 400);
    ctx.strokeStyle = '#7fb3d5';
    ctx.strokeRect(340, 200, 760, 400);
    ctx.fillStyle = '#fff';
    ctx.font = '28px monospace';
    ctx.fillText(title, 380, 250);
    ctx.font = '18px monospace';
    lines.forEach((t, i) => ctx.fillText(t, 380, 300 + i * 28));
  }

  function draw(world, input) {
    clear();
    water();
    player();
    if (world.cast) line(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Eight days on the water.', 'Cast, hook, reel — pay the dock.', 'Enter to start']);
    } else if (world.state === STATE_SHOP) {
      const items = [`Rod: ${world.rod}   Bait: ${world.bait}`, 'U: buy rod   B: leave'];
      panel('SHOP', items);
    } else if (world.state === STATE_OVER) {
      panel('DAY EIGHT ENDS', [`Caught: ${world.caught}`, `Coin: ${world.money}`, 'N: restart']);
    }
  }

  return { draw };
}
