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
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      const y = FIELD.waterY + Math.sin((x + Date.now() / 600) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 40, 28, 40);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(w) {
    if (!w.cast) return;
    const hx = ROD.tipX;
    const hy = ROD.tipY + (FIELD.height - ROD.tipY) * w.line;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    if (w.hooked) {
      ctx.fillStyle = w.hooked.color;
      ctx.beginPath();
      ctx.ellipse(hx, hy, w.hooked.size * 0.6, w.hooked.size * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(hx + w.hooked.size * 0.3, hy - 2, 4, 4);
    } else {
      ctx.fillStyle = '#c9c9c9';
      ctx.beginPath();
      ctx.arc(hx, hy, HOOK.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(w) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}   Money $${w.money}   Debt $${w.debt}   Worth $${w.dayWorth}`, 20, 40);
    ctx.fillText(`${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, FIELD.width - 60, 40);
  }

  function title() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 320);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 360);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(10,20,32,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 36px monospace';
    ctx.fillText('SHOP', 340, 140);
    ctx.font = '20px monospace';
    const items = ['bait', 'bait2', 'bait3', 'rod2', 'rod3'];
    for (let i = 0; i < items.length; i++) {
      const y = 200 + i * 60;
      ctx.fillText(`${SHOP[items[i]].name} — $${SHOP[items[i]].price}`, 360, y + 28);
    }
    ctx.fillText(`Money $${w.money}`, 360, 560);
    ctx.fillText('Click an item, press B to leave', 360, 600);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(10,20,32,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${w.day} WORTH $${w.dayWorth}`, FIELD.width / 2, 300);
    ctx.font = '20px monospace';
    ctx.fillText(`Debt $${w.debt}   Press Enter for the next day`, FIELD.width / 2, 360);
    ctx.textAlign = 'left';
  }

  return function render(w) {
    clear();
    water();
    player();
    if (w.state === STATE_PLAY) { line(w); hud(w); }
    if (w.state === STATE_TITLE) title();
    if (w.state === STATE_SHOP) shop(w);
    if (w.state === STATE_OVER) over(w);
  };
}
