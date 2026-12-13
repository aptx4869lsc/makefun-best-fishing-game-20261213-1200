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
    g.addColorStop(0, '#123a5a');
    g.addColorStop(1, '#071c2e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 20, FIELD.waterY + Math.sin((x + 20) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#e8d5b0';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 44, 28, 28);
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d94f4f';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size - 10, f.y - 8);
      ctx.lineTo(f.x - f.size - 10, f.y + 8);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  Bait ${world.bait}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 54);
    if (world.bite) {
      ctx.fillStyle = '#ffd94f';
      ctx.fillText('BITE! Reel now!', FIELD.width / 2 - 60, FIELD.height - 30);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd94f';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(title, FIELD.width / 2 - ctx.measureText(title).width / 2, 140);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2 - 220, 220 + i * 30));
  }

  return function render(world) {
    clear();
    water();
    fish(world);
    player();
    if (world.cast) line(world.hookY);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R', 'Shop: B', 'Start: Enter']);
    } else if (world.state === STATE_SHOP) {
      panel('THE DOCK', [`Day worth: $${world.dayWorth}`, 'B: Tackle Rod $40', 'U: buy', 'Space: next day']);
    } else if (world.state === STATE_OVER) {
      panel('GAME OVER', world.log.slice(-4));
    }
  };
}
