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
    g.addColorStop(0, '#1b6b8c');
    g.addColorStop(1, '#06202e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      const y = FIELD.waterY + Math.sin(x * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function rod(world) {
    ctx.strokeStyle = '#c9a06b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 60, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    if (world.cast || world.hookY > ROD.tipY) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ROD.tipX, ROD.tipY);
      ctx.lineTo(ROD.tipX, Math.max(world.hookY, ROD.tipY));
      ctx.stroke();
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.arc(ROD.tipX, Math.max(world.hookY, ROD.tipY), FISH.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function fish(world) {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE && f.y < FIELD.waterY) continue;
      ctx.fillStyle = f.color;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-f.size, 0);
      ctx.lineTo(-f.size - 8, -6);
      ctx.lineTo(-f.size - 8, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}   ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 34);
    ctx.fillText(`\$${world.money}`, 20, 60);
    ctx.fillText(`Caught: ${world.caught}`, 20, 86);
    if (world.state === STATE_PLAY) {
      ctx.fillText('C: cast   R: reel   B: shop', FIELD.width - 260, 34);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,16,24,0.92)';
    ctx.fillRect(FIELD.width / 2 - 220, 120, 440, 300);
    ctx.strokeStyle = '#7fb3d5';
    ctx.strokeRect(FIELD.width / 2 - 220, 120, 440, 300);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText(title, FIELD.width / 2 - 190, 170);
    ctx.font = '18px monospace';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2 - 190, 210 + i * 26));
  }

  function draw(world, input) {
    clear();
    water();
    fish(world);
    rod(world);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast. Reel. Pay the dock.', '', 'Enter: start fishing']);
    } else if (world.state === STATE_SHOP) {
      const items = Object.values(SHOP);
      panel('SHOP — B: back, U: buy', items.map(s => `${s.name} \$${s.price}`));
    } else if (world.state === STATE_OVER) {
      panel('DAY END', [`Worth: \$${dayWorth(world)}`, 'N: next day']);
    }
  }

  return { draw };
}
