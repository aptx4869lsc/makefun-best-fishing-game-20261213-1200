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
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size - 10, -8);
    ctx.lineTo(-f.size - 10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0a1420';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -f.size * 0.1, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function line(world) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, world.lineY);
    ctx.stroke();
    ctx.fillStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.arc(PLAYER.x, world.lineY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function rod() {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(PLAYER.x, FIELD.waterY - 34, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 22, 20, 22);
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText('Day ' + world.day + '  $' + world.money + '  Catch: ' + world.caught.length, 20, 30);
    ctx.fillText(world.message, 20, 56);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', FIELD.width - 140, 30);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.86)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = 'bold 44px monospace';
    ctx.fillText(title, 80, 120);
    ctx.font = '20px monospace';
    lines.forEach((l, i) => ctx.fillText(l, 80, 190 + i * 32));
  }

  return function render(world) {
    clear();
    water();
    for (const f of world.fish) fish(f);
    rod();
    player();
    if (world.cast || world.hooked) line(world);
    if (world.hooked) {
      const f = world.hooked;
      f.x = PLAYER.x;
      f.y = world.lineY;
      fish(f);
    }
    if (world.state === STATE_PLAY || world.state === STATE_SHOP || world.state === STATE_OVER) hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast with Space', 'Reel with R', 'Shop with B / U', 'Enter to start']);
    } else if (world.state === STATE_SHOP) {
      panel('SHOP — DAY ' + world.day, [
        'Rod: ' + world.rod.name,
        'Bait: ' + world.bait.name,
        'Money: $' + world.money,
        'Day worth: $' + world.dayWorth,
        'U: buy next   Space: next day',
      ]);
    } else if (world.state === STATE_OVER) {
      panel('GAME OVER', ['Total worth: $' + world.totalWorth, 'Days: ' + world.day, 'N: restart']);
    }
  };
}
