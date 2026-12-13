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
    g.addColorStop(0, '#1d5f7a');
    g.addColorStop(1, '#0a2b3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 60, 90);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#d9c8a4';
    ctx.fillRect(PLAYER.x - 70, 80, 24, 18);
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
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

  function fishList(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size - 10, f.y - 6);
      ctx.lineTo(f.x - f.size - 10, f.y + 6);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText('Day ' + world.day + '  ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', 20, 30);
    ctx.fillText('Coins ' + world.money, 20, 56);
    ctx.fillText('Caught ' + world.dayCaught.length, 20, 82);
    ctx.fillText(world.message, 20, FIELD.height - 20);
    if (world.hooked) {
      ctx.fillStyle = '#ffb347';
      ctx.fillRect(FIELD.width - 220, 24, 200, 14);
      ctx.fillStyle = '#e8e8e8';
      ctx.fillText('Tension ' + Math.round(world.lineTension) + '%', FIELD.width - 220, 56);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,16,26,0.86)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4e3c2';
    ctx.font = '44px monospace';
    ctx.fillText('Dock Shop — Day ' + world.day, 60, 90);
    ctx.font = '22px monospace';
    ctx.fillText('Coins: ' + world.money, 60, 140);
    ctx.fillText('Rod: ' + world.rod.name + ' (pull x' + world.rod.pullMul + ')', 60, 180);
    ctx.fillText('Next rod: ' + (world.rod === SHOP.rod3 ? 'maxed' : SHOP.rod3.name + ' for ' + SHOP.rod3.price), 60, 220);
    ctx.fillText('Day catch: ' + (world.dayCaught.join(', ') || 'nothing'), 60, 260);
    ctx.fillText('Day worth: ' + world.dayEarned + ' coins (dock fee ' + 5 + ')', 60, 300);
    ctx.fillText('[U] buy rod   [B] back out', 60, 380);
  }

  function title() {
    ctx.fillStyle = '#f4e3c2';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', 60, 200);
    ctx.font = '22px monospace';
    ctx.fillText('Eight days. Dock fees. One rod.', 60, 260);
    ctx.fillText('[Enter] cast off', 60, 320);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,16,26,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4e3c2';
    ctx.font = '44px monospace';
    ctx.fillText('Voyage ended', 60, 120);
    ctx.font = '22px monospace';
    ctx.fillText('Total caught: ' + world.caught.length, 60, 180);
    ctx.fillText('Total coins: ' + world.money, 60, 220);
    ctx.fillText('[R + Shift] fish again', 60, 300);
  }

  return function render(world) {
    clear();
    water();
    fishList(world);
    rod();
    if (world.cast || world.hooked) line(world.hookY);
    if (world.state === STATE_PLAY) hud(world);
    if (world.state === STATE_TITLE) title();
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
