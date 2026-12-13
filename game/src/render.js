import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';
import { FISH_KINDS } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#08131e';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1d5c74');
    g.addColorStop(1, '#0a2a38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    for (let x = 0; x <= FIELD.width; x += 30) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 4);
    }
    ctx.stroke();
  }

  function sky() {
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(0, 0, FIELD.width, FIELD.waterY);
    ctx.fillStyle = '#f2d6a0';
    ctx.fillRect(0, FIELD.waterY - 30, FIELD.width, 30);
  }

  function rod() {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 10);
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
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fishList(world) {
    for (const f of world.fish) {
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
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(f.x - f.size - 4, f.y - f.size * 0.45 - 14, f.size * 2 + 8, 6);
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText('Day ' + world.day + '/' + 8, 20, 30);
    ctx.fillText('$' + world.money, 20, 56);
    ctx.fillText('Bait: ' + (SHOP[world.bait]?.name || world.bait), 20, 82);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', FIELD.width - 160, 30);
    if (world.message) ctx.fillText(world.message, FIELD.width / 2 - 120, FIELD.height - 20);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Eight days. Cast with Space, reel with R.', FIELD.width / 2, 250);
    ctx.fillText('Press Enter to fish.', FIELD.width / 2, 280);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP — Day ' + world.day, FIELD.width / 2, 120);
    ctx.font = '20px monospace';
    const items = ['rod2', 'rod3', 'bait2', 'bait3'];
    items.forEach((k, i) => {
      const item = SHOP[k];
      ctx.fillText(item.name + ' — $' + item.price + ' (press ' + (i < 2 ? '1' : '2') + ')', FIELD.width / 2, 200 + i * 40);
    });
    ctx.fillText('Money: $' + world.money, FIELD.width / 2, 400);
    ctx.fillText('Press B to close', FIELD.width / 2, 440);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(world.money < 0 ? 'BOAT SOLD' : 'SEASON OVER', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Caught ' + world.caught.length + ' fish, earned $' + world.caught.reduce((s, f) => s + f.value, 0), FIELD.width / 2, 250);
    ctx.fillText('Press N to restart', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  return function render(world, input) {
    clear();
    if (world.state === STATE_TITLE) { sky(); water(); rod(); title(); return; }
    if (world.state === STATE_SHOP) { water(); shop(world); return; }
    if (world.state === STATE_OVER) { water(); over(world); return; }
    sky();
    water();
    rod();
    fishList(world);
    line(world.hook);
    hud(world);
  };
}
