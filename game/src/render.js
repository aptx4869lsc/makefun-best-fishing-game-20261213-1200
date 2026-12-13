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
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 12, FIELD.waterY + 2);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 60, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(PLAYER.x - 70, FIELD.height - 50, 20, 30);
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText('Day ' + world.day + '/' + 8, 20, 30);
    ctx.fillText('$' + world.money, 20, 52);
    ctx.fillText('Bait ' + world.bait, 20, 74);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)), 20, 96);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd700';
    ctx.font = '32px monospace';
    ctx.fillText('SHOP — $' + world.money, 40, 80);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#fff';
    let y = 140;
    for (const k of Object.keys(SHOP)) {
      const it = SHOP[k];
      ctx.fillText(it.name + ' — $' + it.price + (it.pullMul ? ' (pull x' + it.pullMul + ')' : ' (+' + it.count + ')'), 40, y);
      y += 36;
    }
    ctx.fillText('Press B to close', 40, y + 20);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd700';
    ctx.font = '36px monospace';
    ctx.fillText('The Dock Takes Its Cut', FIELD.width / 2 - 180, 200);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#fff';
    ctx.fillText('Total catch value: $' + world.caught.reduce((s, f) => s + f.value, 0), FIELD.width / 2 - 160, 260);
    ctx.fillText('Days fished: ' + (world.day - 1), FIELD.width / 2 - 140, 300);
    ctx.fillText('Press N to fish again', FIELD.width / 2 - 130, 360);
  }

  return function render(world) {
    clear();
    water();
    rod();
    if (world.state === STATE_PLAY || world.state === STATE_SHOP) {
      line(world.cast ? world.hookY : ROD.tipY + 20);
      for (const f of world.fish) fish(f);
      hud(world);
    }
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
    if (world.state === STATE_TITLE) {
      ctx.fillStyle = '#ffd700';
      ctx.font = '40px monospace';
      ctx.fillText('REEL DEBT', FIELD.width / 2 - 120, 200);
      ctx.font = '18px monospace';
      ctx.fillStyle = '#fff';
      ctx.fillText('Cast: Space  Reel: R  Shop: B', FIELD.width / 2 - 150, 260);
      ctx.fillText('Pay the dock fee. Catch the fish. Survive 8 days.', FIELD.width / 2 - 190, 300);
    }
  };
}
