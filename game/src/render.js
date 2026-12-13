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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6 + Math.sin(x / 30) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + 6 + Math.sin((x + 12) / 30) * 3);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#e8d5b0';
    ctx.fillRect(PLAYER.x - 52, FIELD.height - 52, 24, 24);
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}  $${w.money}  Bait:${w.bait}`, 20, 30);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 56);
    if (w.state === STATE_PLAY) {
      ctx.fillText('C:Cast  R:Reel  B:Shop', FIELD.width - 260, 30);
    }
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = '40px monospace';
    ctx.fillText('SHOP', FIELD.width / 2 - 60, 120);
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    let y = 180;
    for (const [key, item] of Object.entries(SHOP)) {
      ctx.fillText(`${item.name} - $${item.price}`, 200, y);
      y += 36;
    }
    ctx.fillText(`Day worth: $${dayWorth(w)}`, 200, y + 20);
    ctx.fillText('Press B to close', 200, y + 60);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = '48px monospace';
    ctx.fillText('GAME OVER', FIELD.width / 2 - 120, 200);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.fillText(`You survived ${w.day} days`, FIELD.width / 2 - 120, 280);
    ctx.fillText(`Total worth: $${dayWorth(w)}`, FIELD.width / 2 - 120, 320);
    ctx.fillText('Press N to restart', FIELD.width / 2 - 120, 380);
  }

  function title(w) {
    ctx.fillStyle = '#ffd966';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 160, 200);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText('A fishing game with a debt to pay', FIELD.width / 2 - 220, 260);
    ctx.fillText('Press Enter to start', FIELD.width / 2 - 140, 340);
  }

  return function render(w) {
    clear();
    water();
    rod();
    if (w.state === STATE_TITLE) { title(w); return; }
    if (w.state === STATE_SHOP) { shop(w); return; }
    if (w.state === STATE_OVER) { over(w); return; }
    line(w.hookY);
    for (const f of w.fish) fish(f);
    hud(w);
  };
}
