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
    g.addColorStop(0, '#1a4a6e');
    g.addColorStop(1, '#0a2a44');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const y = FIELD.waterY + 20 + i * 50;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 36);
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hook(w) {
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(w.hook.x, w.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#ddd';
    ctx.beginPath();
    ctx.arc(w.hook.x, w.hook.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${w.day}  $${w.money}  ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 30);
    ctx.fillText(`Caught: ${w.caught.length}  Worth: $${w.dayWorth}`, 20, 52);
    if (w.cast) ctx.fillText('REEL (R)', 20, 74);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with SPACE, reel with R', FIELD.width / 2, 250);
    ctx.fillText('Press ENTER to fish', FIELD.width / 2, 280);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${w.day} WORTH: $${w.dayWorth}`, FIELD.width / 2, 120);
    ctx.font = '16px monospace';
    let y = 180;
    for (const [key, item] of Object.entries(SHOP)) {
      ctx.fillText(`${item.name} - $${item.price} (U)`, FIELD.width / 2, y);
      y += 28;
    }
    ctx.fillText(`Bait: ${w.bait}  Rod: ${SHOP[w.rod].name}`, FIELD.width / 2, y + 20);
    ctx.fillText('Press B to go back', FIELD.width / 2, y + 50);
    ctx.textAlign = 'left';
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BANKRUPT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText(`Total worth: $${w.totalWorth}`, FIELD.width / 2, 260);
    ctx.fillText('Press N to restart', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  return function render(w) {
    clear();
    water();
    player();
    for (const f of w.fish) fish(f);
    if (w.cast || w.hook.caught) hook(w);
    if (w.state === STATE_PLAY) hud(w);
    if (w.state === STATE_TITLE) title();
    if (w.state === STATE_SHOP) shop(w);
    if (w.state === STATE_OVER) over(w);
  };
}
