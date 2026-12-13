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
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 44, 28, 44);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 12, 36, 12);
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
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
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 7);
    ctx.lineTo(f.x - f.size - 10, f.y + 7);
    ctx.closePath();
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '20px monospace';
    ctx.fillText('Day ' + world.day + '  Money $' + world.money, 20, 34);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', 20, 60);
    ctx.fillText('Bait: ' + SHOP[world.bait].name + '  Rod: ' + world.rod.name, 20, 86);
    if (world.hook.active && world.hook.fish) {
      ctx.fillStyle = '#ffd166';
      ctx.fillText('Tension ' + Math.round(world.tension) + '%', 20, 112);
    }
    ctx.fillStyle = '#e8f1f5';
    ctx.fillText(world.message, 20, FIELD.height - 20);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,16,24,0.88)';
    ctx.fillRect(340, 140, 600, 440);
    ctx.strokeStyle = '#7fb3d5';
    ctx.lineWidth = 2;
    ctx.strokeRect(340, 140, 600, 440);
    ctx.fillStyle = '#ffd166';
    ctx.font = '28px monospace';
    ctx.fillText(title, 380, 190);
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '18px monospace';
    lines.forEach((line, i) => ctx.fillText(line, 380, 230 + i * 26));
  }

  return function render(world) {
    clear();
    water();
    player();
    for (const f of world.fish) fish(f);
    if (world.hook.active) line(world.hook);
    if (world.state === STATE_PLAY || world.state === STATE_SHOP) hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast with Space', 'Reel with R', 'Bait shop: B', 'Enter to start']);
    }
    if (world.state === STATE_SHOP) {
      const lines = [
        'Day ' + world.day + ' ledger',
        'Caught: ' + world.caught.map((c) => c.name).join(', ') || 'nothing',
        'Day worth: $' + Math.max(0, world.dayWorth),
        'Dock fee: $' + (10 * world.day),
        'Money: $' + world.money,
        '',
        '[U] Tackle Rod $40',
        '[U] Bamboo Pro $120',
        '[B] Crickets $15',
        '[B] Nightcrawlers $45',
        '[B] Back to water',
      ];
      panel('DOCK SHOP', lines);
    }
    if (world.state === STATE_OVER) {
      panel('OUT OF CASH', [
        'Days fished: ' + world.day,
        'Total catch value: $' + world.totalWorth,
        'Escapes: ' + world.escapeCount,
        'Press N to restart',
      ]);
    }
  };
}
