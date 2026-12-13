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
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 40, 28, 40);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(PLAYER.x - 22, FIELD.waterY - 12, 44, 12);
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 34);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      const s = f.size;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, s, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - s, f.y);
      ctx.lineTo(f.x - s * 1.6, f.y - s * 0.4);
      ctx.lineTo(f.x - s * 1.6, f.y + s * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day} / ${MAX_DAY}`, 20, 30);
    ctx.fillText(`Coins: ${world.coins}`, 20, 56);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 82);
    if (world.state === STATE_PLAY) {
      ctx.fillText('Space: cast   R: reel   B: shop', FIELD.width - 320, 30);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = '34px monospace';
    ctx.fillText(`SHOP — coins: ${world.coins}`, 60, 80);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#fff';
    let y = 130;
    for (const k of Object.keys(SHOP)) {
      const it = SHOP[k];
      ctx.fillText(`${it.name} — ${it.price} coins`, 60, y);
      y += 34;
    }
    ctx.fillText('Press B to close', 60, y + 20);
  }

  function title() {
    ctx.fillStyle = '#ffd166';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 160, 200);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText('A day of fishing on a dock you cannot afford to lose.', FIELD.width / 2 - 260, 260);
    ctx.fillText('Press Enter to start', FIELD.width / 2 - 120, 320);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = '48px monospace';
    ctx.fillText('THE DOCK CALLED IN ITS DEBT', FIELD.width / 2 - 300, 240);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.fillText(`You caught ${world.caught} fish and earned ${world.coins} coins.`, FIELD.width / 2 - 240, 300);
    ctx.fillText('Press N to try again', FIELD.width / 2 - 140, 360);
  }

  return function render(world, input) {
    clear();
    if (world.state === STATE_TITLE) { title(); return; }
    water();
    fish(world);
    player();
    if (world.cast) line(world.hookY);
    hud(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
