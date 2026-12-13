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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = '#3a7a9a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    for (let x = 0; x <= FIELD.width; x += 20) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d5c8a0';
    ctx.fillRect(PLAYER.x - 12, FIELD.waterY - 40, 24, 40);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(w) {
    if (!w.hook.cast) return;
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(w.hook.x, w.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(w.hook.x, w.hook.y, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(w) {
    for (const f of w.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size - 8, f.y - 6);
      ctx.lineTo(f.x - f.size - 8, f.y + 6);
      ctx.fill();
    }
  }

  function hud(w) {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${w.day}  Money $${w.money}  Caught ${w.caught.length}  ${Math.max(0, DAY_SECONDS - w.time).toFixed(0)}s`, 20, 30);
    if (w.message) ctx.fillText(w.message, 20, 55);
  }

  function title() {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 260);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    let y = 180;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'lure']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} - $${item.price}`, 200, y);
      y += 30;
    }
    ctx.fillText(`Money: $${w.money}`, 200, y + 20);
  }

  function over(w) {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DAY OVER', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText(w.message, FIELD.width / 2, 250);
    ctx.fillText('Press N for next day', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  return function render(w) {
    clear();
    water();
    fish(w);
    player();
    line(w);
    hud(w);
    if (w.state === STATE_TITLE) title();
    if (w.state === STATE_SHOP) shop(w);
    if (w.state === STATE_OVER) over(w);
  };
}
