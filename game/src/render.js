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
    g.addColorStop(0, '#1d4e6b');
    g.addColorStop(1, '#0a2233');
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
    ctx.strokeStyle = '#c9a66b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(w) {
    if (!w.hook.active) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(w.hook.x, w.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(w.hook.x, w.hook.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(w) {
    for (const f of w.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size - 10, f.y - 6);
      ctx.lineTo(f.x - f.size - 10, f.y + 6);
      ctx.fill();
      if (f.state === FISH_STATE.BITING) {
        ctx.fillStyle = '#fff';
        ctx.font = '16px monospace';
        ctx.fillText('!', f.x - 4, f.y - f.size - 6);
      }
    }
  }

  function hud(w) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${w.day}/${5}  $${w.money}  bait ${w.bait}  ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 30);
    ctx.fillText(`Rod: ${w.rod.name}`, 20, 54);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0c674';
    ctx.font = 'bold 44px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 160);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    lines.forEach((l, i) => ctx.fillText(l, FIELD.width / 2, 230 + i * 30));
    ctx.textAlign = 'left';
  }

  function shop(w) {
    panel('Shop — Day ' + w.day, [
      `Money: $${w.money}`,
      `[U] Tackle Rod  $40   [U] Carbon Rod  $120`,
      `[U] Worms x10  $2    [U] Minnows x10  $6`,
      `[B] Back to the water`,
    ]);
  }

  function over(w) {
    const total = w.caught.reduce((s, n) => s + n.length, 0);
    panel('The Dock Ledger', [
      `Days fished: ${w.day}`,
      `Fish caught: ${w.caught.length}`,
      `Final money: $${w.money}`,
      `[N] Fish again`,
    ]);
  }

  return function render(w) {
    clear();
    water();
    rod();
    fish(w);
    line(w);
    hud(w);
    if (w.state === STATE_TITLE) panel('REEL DEBT', ['[Enter] Cast off', 'Space casts, R reels, B shop']);
    else if (w.state === STATE_SHOP) shop(w);
    else if (w.state === STATE_OVER) over(w);
  };
}
