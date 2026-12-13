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
    g.addColorStop(0, '#1d5b7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 12, FIELD.waterY + 2);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d5b0';
    ctx.fillRect(PLAYER.x - 10, 60, 20, 50);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 70);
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
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 5;

  function fish(f) {
    const kind = FISH_KINDS[f.kindIdx];
    ctx.fillStyle = kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, kind.size, kind.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - kind.size, f.y);
    ctx.lineTo(f.x - kind.size * 1.6, f.y - kind.size * 0.4);
    ctx.lineTo(f.x - kind.size * 1.6, f.y + kind.size * 0.4);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/${MAX_DAY}  ${w.money}g`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 56);
    if (w.state === STATE_PLAY) ctx.fillText('Space: cast   R: reel   B: shop', 20, FIELD.height - 20);
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(200, 120, 1040, 560);
    ctx.fillStyle = '#ffd966';
    ctx.font = '32px monospace';
    ctx.fillText(`Shop — Day ${w.day}   Money: ${w.money}g`, 240, 180);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#fff';
    let y = 230;
    for (const item of shopItems(w)) {
      ctx.fillText(`${item.name} — ${item.price}g   [${item.key}]`, 240, y);
      y += 34;
    }
    ctx.fillText('B: close', 240, y + 10);
  }

  function shopItems(w) {
    const items = [];
    if (w.rod < 3) items.push({ name: SHOP['rod' + (w.rod + 1)].name, price: SHOP['rod' + (w.rod + 1)].price, key: 'U' });
    if (w.baitLevel < 3) items.push({ name: SHOP['bait' + (w.baitLevel + 1)].name, price: SHOP['bait' + (w.baitLevel + 1)].price, key: 'U' });
    return items;
  }

  function draw(world, input) {
    clear();
    water();
    player();
    if (world.hook.cast) line(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_TITLE) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ffd966';
      ctx.font = '48px monospace';
      ctx.fillText('REEL DEBT', 520, 340);
      ctx.font = '22px monospace';
      ctx.fillStyle = '#fff';
      ctx.fillText('Eight days. Dock fee 6g. Get out of the red.', 380, 400);
      ctx.fillText('Enter to start', 560, 450);
    }
    if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ff6b6b';
      ctx.font = '44px monospace';
      ctx.fillText(world.won ? 'You cleared the debt' : 'GAME OVER', 480, 340);
      ctx.fillStyle = '#fff';
      ctx.font = '22px monospace';
      ctx.fillText(`Final worth: ${world.earnings}g`, 520, 400);
      ctx.fillText('N: restart', 580, 440);
    }
  }

  return { draw };
}
