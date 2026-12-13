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
    g.addColorStop(0, '#1b4f6b');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9d9d9';
    ctx.fillRect(PLAYER.x - 10, 60, 20, 36);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(PLAYER.x - 14, 52, 28, 12);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 14, 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText('Day ' + w.day + '  $' + w.money + '  Caught ' + w.totalCaught, 16, 28);
    ctx.fillText(Math.max(0, Math.ceil(DAY_SECONDS - w.time)) + 's', FIELD.width - 60, 28);
    if (w.message) ctx.fillText(w.message, 16, FIELD.height - 16);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 140, FIELD.height / 2 - 40);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with Space, reel with R. Press B for the shop.', FIELD.width / 2 - 230, FIELD.height / 2 + 10);
    ctx.fillText('Press Enter to fish.', FIELD.width / 2 - 90, FIELD.height / 2 + 40);
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px monospace';
    ctx.fillText('SHOP — Day ' + w.day + ' worth $' + w.dayWorth(w), 200, 120);
    ctx.font = '18px monospace';
    ctx.fillText('Rod: ' + SHOP[w.rod].name + '   Bait: ' + SHOP[w.bait].name, 200, 170);
    ctx.fillText('Money: $' + w.money, 200, 200);
    ctx.fillText('U: buy best gear    B: back to the water', 200, 230);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('THE DOCK TOOK EVERYTHING', FIELD.width / 2 - 220, FIELD.height / 2 - 30);
    ctx.font = '20px monospace';
    ctx.fillText('Caught ' + w.totalCaught + ' fish worth $' + w.totalValue, FIELD.width / 2 - 150, FIELD.height / 2 + 10);
    ctx.fillText('Press N to try again', FIELD.width / 2 - 90, FIELD.height / 2 + 50);
  }

  return function render(w) {
    clear();
    water();
    player();
    if (w.state === STATE_TITLE) { title(); return; }
    if (w.state === STATE_SHOP) { shop(w); return; }
    if (w.state === STATE_OVER) { over(w); return; }
    if (w.cast) line(w.lineEndY);
    for (const f of w.fish) if (f.state !== FISH_STATE.HOOKED) fish(f);
    if (w.bite && w.bite.state === FISH_STATE.HOOKED) fish(w.bite);
    hud(w);
  };
}
