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
    g.addColorStop(0, '#123a52');
    g.addColorStop(1, '#071b28');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(120,200,230,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 20, FIELD.waterY + Math.sin((x + 20) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 44, 28, 44);
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(230,230,230,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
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
        ctx.fillRect(f.x - 4, f.y - f.size - 10, 8, 4);
      }
    }
  }

  function hud(w) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${w.day}  Money ${w.money}  Caught ${w.caught}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 54);
    if (w.bite) {
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('BITE! Reel now (R)', FIELD.width / 2 - 70, FIELD.height - 20);
    }
  }

  function shop(w) {
    clear();
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText(`Day ${w.day} worth: ${w.dayWorth} coins`, FIELD.width / 2 - 120, 80);
    ctx.font = '18px monospace';
    let y = 140;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — ${item.price} coins`, 200, y);
      y += 30;
    }
    ctx.fillText('Press U to buy the selected item', 200, y + 20);
    ctx.fillText('Day total so far: ' + w.dayWorth, 200, y + 60);
  }

  function over(w) {
    clear();
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText(`Trip over. Caught ${w.caught}, earned ${w.total} coins.`, FIELD.width / 2 - 180, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Press N to restart', FIELD.width / 2 - 80, 260);
  }

  function title() {
    clear();
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '40px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 100, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with Space, reel with R, open shop with B', FIELD.width / 2 - 190, 260);
    ctx.fillText('Press Enter to fish', FIELD.width / 2 - 80, 300);
  }

  return {
    draw(w, hookY) {
      if (w.state === STATE_TITLE) return title();
      if (w.state === STATE_OVER) return over(w);
      if (w.state === STATE_SHOP) return shop(w);
      clear();
      water();
      player();
      if (w.cast) line(hookY);
      fish(w);
      hud(w);
    },
  };
}
