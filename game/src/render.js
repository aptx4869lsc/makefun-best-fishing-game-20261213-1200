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
    g.addColorStop(0, '#1d5c74');
    g.addColorStop(1, '#0a2a38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      const y = FIELD.waterY + Math.sin((x + Date.now() / 400) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size * 0.6, f.size * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size * 0.6, 0);
    ctx.lineTo(-f.size * 1.0, -f.size * 0.3);
    ctx.lineTo(-f.size * 1.0, f.size * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0a1420';
    ctx.beginPath();
    ctx.arc(f.size * 0.3, -f.size * 0.08, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c9d6df';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function rod() {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#d9c39a';
    ctx.fillRect(PLAYER.x - 60, FIELD.height - 60, 40, 40);
  }

  function hud(world) {
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '18px monospace';
    ctx.fillText('Day ' + world.day + '  $' + world.money + '  ' + Math.ceil(world.time) + 's', 20, 34);
    ctx.fillText('Rod: ' + world.rod.name + '  Bait: ' + world.bait.name, 20, 58);
    if (world.message) ctx.fillText(world.message, 20, FIELD.height - 20);
  }

  function title() {
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 220);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with SPACE, reel with R, shop with B', FIELD.width / 2, 270);
    ctx.fillText('Press ENTER to start', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,16,24,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 90);
    ctx.font = '18px monospace';
    ctx.textAlign = 'left';
    let y = 150;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      const owned = (key.startsWith('rod') && world.rod === item) || (key.startsWith('bait') && world.bait === item);
      ctx.fillText(item.name + ' — $' + item.price + (owned ? ' (owned)' : ''), 220, y);
      y += 34;
    }
    ctx.fillText('Press U to buy the selected item, B to close', 220, y + 20);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,16,24,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DAY ' + world.day + ' WORTH $' + world.dayCaught.reduce((s, c) => s + c.value, 0), FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    let y = 260;
    for (const c of world.dayCaught) {
      ctx.fillText(c.name + ' — $' + c.value, FIELD.width / 2, y);
      y += 28;
    }
    ctx.fillText('Press N for a new run', FIELD.width / 2, y + 30);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    for (const f of world.fish) fish(f);
    line(world.hook);
    rod();
    hud(world);
  };
}
