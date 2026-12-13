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
    g.addColorStop(0, '#1b6f8c');
    g.addColorStop(1, '#06202e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 400) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 46, 28, 46);
    ctx.fillStyle = '#5a3d1e';
    ctx.fillRect(PLAYER.x - 20, FIELD.waterY - 12, 40, 12);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 40);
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
    ctx.arc(hook.x, hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/${MAX_DAY}  ${w.time.toFixed(1)}s`, 20, 34);
    ctx.fillText(`$ ${w.money}  bait ${w.bait}`, 20, 62);
    ctx.fillText(`Caught ${w.caught}  Best ${w.best}`, 20, 90);
    if (w.state === STATE_PLAY && w.hook.cast && w.hook.fish) {
      ctx.fillStyle = '#ffd24a';
      ctx.fillText('REEL!', FIELD.width - 120, 34);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(360, 200, 720, 360);
    ctx.strokeStyle = '#3f6f8a';
    ctx.strokeRect(360, 200, 720, 360);
    ctx.fillStyle = '#ffd24a';
    ctx.font = '34px monospace';
    ctx.fillText(title, 400, 260);
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '20px monospace';
    lines.forEach((l, i) => ctx.fillText(l, 400, 310 + i * 28));
  }

  const HOOK_R = 10;

  function draw(world) {
    clear();
    water();
    player();
    if (world.hook.cast) line(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Space cast', 'R reel', 'B shop', '8 days', 'dock fee $6']);
    } else if (world.state === STATE_SHOP) {
      const items = [
        `Cheap Rod   $0`,
        `Tackle Rod  $40  [U]`,
        `Copper Rod  $120 [U]`,
        `Worm  $2   Grub $5  Candle $12`,
        `Bait: ${world.bait}   Money: $${world.money}`,
      ];
      panel('SHOP', items);
    } else if (world.state === STATE_OVER) {
      panel('DAY WORTH', [
        `Day ${world.day} worth  $${world.dayWorth}`,
        `Caught ${world.caught}  Best ${world.best}`,
        `Total $${world.total}`,
        'Press Enter for next day',
      ]);
    }
  }

  return { draw };
}
