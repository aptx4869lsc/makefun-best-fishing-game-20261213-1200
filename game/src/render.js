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
    g.addColorStop(0, '#1b4f72');
    g.addColorStop(1, '#08243a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function rod(world) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    if (world.hook.active) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ROD.tipX, ROD.tipY);
      ctx.lineTo(world.hook.x, world.hook.y);
      ctx.stroke();
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.arc(world.hook.x, world.hook.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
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
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#101820';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8f0f5';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  $${world.money}  Catch: ${world.caught}  Log: $${world.dayEarned}`, 20, 34);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 60);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.strokeRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '28px monospace';
    ctx.fillText(title, FIELD.width / 2 - 220, 170);
    ctx.fillStyle = '#e8f0f5';
    ctx.font = '18px monospace';
    lines.forEach((l, i) => ctx.fillText(l, FIELD.width / 2 - 220, 210 + i * 26));
  }

  function draw(world) {
    clear();
    water();
    rod(world);
    world.fish.forEach(fish);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R (hold)', 'Shop: B', '', 'Your debt grows. Fish.']);
    } else if (world.state === STATE_SHOP) {
      const items = Object.entries(world.owned).map(([k, v]) => `${k}: $${v}`);
      panel('SHOP — B to close', ['Rods: ' + (world.rodLevel + 1), 'Bait: ' + world.baitName, 'Dock fee: $' + 10, 'Day earnings: $' + world.dayEarned].concat(items));
    } else if (world.state === STATE_OVER) {
      panel('GAME OVER', ['Days survived: ' + world.day, 'Total catch: ' + world.caught, 'Total earned: $' + world.totalEarned, '', 'Press N to restart']);
    }
  }
  return { draw };
}
