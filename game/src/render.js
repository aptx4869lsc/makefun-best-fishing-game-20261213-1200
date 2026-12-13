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
    g.addColorStop(0, '#1b4f72');
    g.addColorStop(1, '#08131e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(40, FIELD.waterY - 24, 220, 24);
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(60, FIELD.waterY, 12, 60);
    ctx.fillRect(220, FIELD.waterY, 12, 60);
  }

  function player() {
    ctx.fillStyle = '#d7ccc8';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 66, 28, 42);
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 28, 36, 10);
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 58);
    ctx.lineTo(ROD.tipX + 40, ROD.tipY - 20);
    ctx.stroke();
  }

  function line(hook) {
    if (!hook.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 40, ROD.tipY - 20);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size * 0.7, f.size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size * 0.7, f.y);
    ctx.lineTo(f.x - f.size * 1.1, f.y - f.size * 0.25);
    ctx.lineTo(f.x - f.size * 1.1, f.y + f.size * 0.25);
    ctx.closePath();
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.floor(world.time)}s`, 24, 34);
    ctx.fillText(`$ ${world.money}`, 24, 62);
    ctx.fillText(`Bait: ${world.bait}`, 24, 90);
    ctx.fillText(`Caught: ${world.dayCaught.length}`, FIELD.width - 200, 34);
    ctx.fillText(`Day worth: $${world.dayEarned}`, FIELD.width - 260, 62);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '44px monospace';
    ctx.fillText(title, FIELD.width / 2 - 160, 200);
    ctx.font = '22px monospace';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2 - 260, 280 + i * 36));
  }

  return function render(world) {
    clear();
    water();
    dock();
    if (world.state === STATE_TITLE) {
      player();
      panel('REEL DEBT', ['Cast with Space', 'Reel with R', 'Hook a bite with Space', '8 days, dock fee $5/day']);
      return;
    }
    if (world.state === STATE_SHOP) {
      player();
      const lines = [
        `Day ${world.day} worth: $${world.dayEarned}`,
        `Money: $${world.money}`,
        `Rod: ${world.rod.name}`,
        `Bait: ${world.bait}`,
        '[U] upgrade rod  [B] buy bait  [Enter] next day',
      ];
      panel('DOCK SHOP', lines);
      return;
    }
    if (world.state === STATE_OVER) {
      panel('VOYAGE END', [`Total earned: $${world.totalEarned}`, `Caught: ${world.caught.length} fish`, '[N] restart']);
      return;
    }
    player();
    for (const f of world.fish) fish(f);
    line(world.hook);
    if (world.hook.caught) fish(world.hook.caught);
    hud(world);
    if (world.biteFish) {
      ctx.fillStyle = '#ffeb3b';
      ctx.font = '28px monospace';
      ctx.fillText('BITE! Press Space', FIELD.width / 2 - 120, FIELD.height - 40);
    }
  };
}
