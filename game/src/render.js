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
    g.addColorStop(0, '#1d5f8a');
    g.addColorStop(1, '#0a2a40');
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

  function player() {
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 44, 28, 44);
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook() {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, ROD.tipY + 40 + (world.hook.depth || 0));
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(ROD.tipX, ROD.tipY + 40 + (world.hook.depth || 0), HOOK.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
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

  function hud(world) {
    ctx.fillStyle = '#e8dcc8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}  Money ${world.money}  Bait ${world.bait}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`Rod: ${world.rod.name}`, 20, 54);
  }

  function title() {
    ctx.fillStyle = '#e8dcc8';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 260);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(10,20,32,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8dcc8';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — ${item.price}g  (press ${key === 'bait' || key === 'bait2' ? '1' : '2'})`, FIELD.width / 2, y);
      y += 36;
    }
    ctx.fillText(`Money: ${world.money}`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(10,20,32,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8dcc8';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} WORTH ${world.totalValue}g`, FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    let y = 260;
    for (const line of world.log.slice(0, 8)) {
      ctx.fillText(line, FIELD.width / 2, y);
      y += 28;
    }
    ctx.fillText('Press N for a new run', FIELD.width / 2, y + 30);
    ctx.textAlign = 'left';
  }

  let world;
  function draw() {
    clear();
    water();
    player();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    hook();
    for (const f of world.fish) fish(f);
    hud(world);
  }

  return {
    setWorld(w) { world = w; },
    draw,
  };
}
