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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#08222f');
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
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 34, 28, 34);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 40, 36, 8);
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 30);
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
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}  ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 30);
    ctx.fillText(`\$${w.money}`, 20, 56);
    ctx.fillText(`Caught: ${w.caught}`, 20, 82);
    if (w.state === STATE_PLAY) {
      ctx.fillText('Space: cast   R: reel   B: shop', 20, FIELD.height - 20);
    }
  }

  function panel(title, rows) {
    ctx.fillStyle = 'rgba(4,16,24,0.92)';
    ctx.fillRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.strokeStyle = '#3f7f9e';
    ctx.strokeRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.fillStyle = '#ffd166';
    ctx.font = '28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 170);
    ctx.textAlign = 'left';
    ctx.font = '18px monospace';
    ctx.fillStyle = '#cfe8f5';
    let y = 210;
    for (const r of rows) {
      ctx.fillText(r, FIELD.width / 2 - 230, y);
      y += 28;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9ad0e6';
    ctx.fillText('B: back to water', FIELD.width / 2, 450);
    ctx.textAlign = 'left';
  }

  function draw(w) {
    clear();
    water();
    player();
    if (w.hook.active) line(w.hook);
    for (const f of w.fish) {
      if (f.state !== FISH_STATE.IDLE) fish(f);
    }
    if (w.hooked) fish(w.hook.fish);
    hud(w);
    if (w.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast, reel, sell.', 'Pay the dock fee.', 'Survive 8 days.']);
    } else if (w.state === STATE_SHOP) {
      panel('SHOP', [`Money: $${w.money}`, `Day worth: $${dayWorth(w)}`, 'B: back', 'U: buy Tackle Rod $40']);
    } else if (w.state === STATE_OVER) {
      panel('GAME OVER', [`Days survived: ${w.day}`, `Total caught: ${w.caught}`, 'N: restart']);
    }
  }

  return { draw };
}
