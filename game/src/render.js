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
    g.addColorStop(0, '#1d5b7a');
    g.addColorStop(1, '#08222f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.02) * 4);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#3b2a1e';
    ctx.fillRect(PLAYER.x - 14, 40, 28, 56);
    ctx.fillStyle = '#d9b98a';
    ctx.beginPath();
    ctx.arc(PLAYER.x, 34, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 50);
    ctx.lineTo(ROD.tipX + 30, ROD.tipY - 10);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(240,240,240,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 30, ROD.tipY - 10);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 9;

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8f0f5';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/5   Money $${world.money}   Catch $${world.dayValue}`, 20, 30);
    ctx.fillText(`${world.rod.name} / ${world.bait.name} / ${world.line.name}`, 20, 54);
    if (world.message) {
      ctx.fillStyle = '#ffd966';
      ctx.fillText(world.message, 20, FIELD.height - 20);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(`${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 60, 30);
  }

  function overlay(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = 'bold 52px monospace';
    ctx.fillText(title, FIELD.width / 2 - ctx.measureText(title).width / 2, 220);
    ctx.fillStyle = '#e8f0f5';
    ctx.font = '22px monospace';
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2 - ctx.measureText(line).width / 2, 300 + i * 40);
    });
  }

  function shop(world) {
    overlay(`Day ${world.day} worth $${world.dayValue}`, [
      `Money $${world.money} after the $${5} dock fee`,
      'Press U to buy the next upgrade, B to fish again',
    ]);
  }

  function render(world) {
    clear();
    water();
    player();
    if (world.state === STATE_PLAY || world.state === STATE_SHOP) {
      line(world.hookY);
      for (const f of world.fish) fish(f);
      hud(world);
    }
    if (world.state === STATE_TITLE) {
      overlay('REEL DEBT', [
        'Cast with Space, reel with R',
        'Watch the line, set the hook, pay the dock fee',
        'Press Enter to open the season',
      ]);
    } else if (world.state === STATE_SHOP) {
      shop(world);
    } else if (world.state === STATE_OVER) {
      overlay('SEASON OVER', [
        `Best day $${world.bestDay}   Total caught ${world.caught.length}`,
        'Press N for a new season',
      ]);
    }
  }

  return { render };
}
