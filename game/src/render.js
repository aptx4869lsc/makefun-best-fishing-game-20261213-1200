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
    g.addColorStop(0, '#1d5a78');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 600) / 40) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function rodAndLine(w) {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 60, FIELD.height - 20);
    ctx.quadraticCurveTo(ROD.tipX - 40, ROD.tipY + 40, ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 70, FIELD.height - 30, 40, 20);
    if (w.cast) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ROD.tipX, ROD.tipY);
      ctx.lineTo(ROD.tipX, w.hookY);
      ctx.stroke();
      ctx.fillStyle = '#e0e0e0';
      ctx.beginPath();
      ctx.arc(ROD.tipX, w.hookY, FISH.radius, 0, 6.28);
      ctx.fill();
    }
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x || ROD.tipX, f.y, f.size, f.size * 0.5, 0, 0, 6.28);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo((f.x || ROD.tipX) - f.size, f.y);
    ctx.lineTo((f.x || ROD.tipX) - f.size - 10, f.y - 8);
    ctx.lineTo((f.x || ROD.tipX) - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc((f.x || ROD.tipX) + f.size * 0.4, f.y - 2, 2, 0, 6.28);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText('Day ' + w.day + '  ' + Math.max(0, Math.ceil(DAY_SECONDS - w.time)) + 's', 20, 30);
    ctx.fillText('Coins ' + w.money, 20, 56);
    ctx.fillText('Caught ' + w.caught, 20, 82);
    ctx.fillStyle = '#ffd966';
    ctx.fillText(w.message, 20, FIELD.height - 20);
    ctx.fillStyle = '#9fb8c8';
    ctx.font = '14px monospace';
    ctx.fillText('Space cast  R reel  B shop', 20, FIELD.height - 44);
  }

  function title(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText('Eight days. Five fish. One dock fee.', FIELD.width / 2, FIELD.height / 2 + 10);
    ctx.fillText('Press Enter to cast off', FIELD.width / 2, FIELD.height / 2 + 44);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.86)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE SHOP', FIELD.width / 2, 120);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.textAlign = 'left';
    const items = ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3'];
    items.forEach((key, i) => {
      const it = SHOP[key];
      const y = 180 + i * 44;
      ctx.fillText(it.name + ' — ' + it.price + ' coins', 220, y);
      ctx.fillStyle = w.rod === it || w.bait === it ? '#7fe0a0' : '#5a7a8a';
      ctx.fillText(w.rod === it || w.bait === it ? 'owned' : 'press ' + (i + 1), 760, y);
      ctx.fillStyle = '#e8e8e8';
    });
    ctx.fillText('Coins ' + w.money + '  —  B to go back', 220, 470);
    ctx.textAlign = 'left';
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TRIP OVER', FIELD.width / 2, FIELD.height / 2 - 30);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '22px monospace';
    ctx.fillText('Total worth ' + w.totalWorth + ' coins', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.fillText('Press N to fish again', FIELD.width / 2, FIELD.height / 2 + 56);
    ctx.textAlign = 'left';
  }

  return function render(w) {
    clear();
    water();
    rodAndLine(w);
    for (const f of w.fish) { f.x = ROD.tipX + Math.sin((f.y) / 30) * 30; fish(f); }
    if (w.state === STATE_TITLE) title(w);
    else if (w.state === STATE_SHOP) shop(w);
    else if (w.state === STATE_OVER) over(w);
    else hud(w);
  };
}
