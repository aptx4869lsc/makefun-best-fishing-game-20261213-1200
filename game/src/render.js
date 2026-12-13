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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2030');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d0d0d0';
    ctx.fillRect(PLAYER.x - 8, 60, 16, 50);
    ctx.strokeStyle = '#c8a060';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook(world) {
    if (!world.hook.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, 5, 0, Math.PI * 2);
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
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/${8}  Money $${world.money}  Bait: ${world.bait}  Rod: ${world.rod.name}`, 20, 30);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s  Caught today: ${world.dayCaught.length}  Earned: $${world.dayEarned}`, 20, 54);
    if (world.message) ctx.fillText(world.message, 20, 78);
    if (world.bite && world.bite.state === 1) {
      ctx.fillStyle = '#ff5050';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('BITE!', FIELD.width / 2 - 40, FIELD.height / 2);
    }
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Eight days. One dock fee. Cast with Space.', FIELD.width / 2, 260);
    ctx.fillText('Reel with R. Shop with B.', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 150);
    ctx.font = '20px monospace';
    ctx.fillText(`Tackle Rod — $${SHOP.rod2.price}  (pull x${SHOP.rod2.pullMul})`, FIELD.width / 2, 220);
    ctx.fillText(`Cricket bait — $${SHOP.bait2.price}  (bite x${SHOP.bait2.biteMul})`, FIELD.width / 2, 260);
    ctx.fillText(`Money: $${world.money}`, FIELD.width / 2, 320);
    ctx.fillText('Press U to buy rod, I to buy bait, B to close', FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  function gameOver(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SEASON OVER', FIELD.width / 2, 200);
    ctx.font = '22px monospace';
    ctx.fillText(`Total caught: ${world.caught.length} fish`, FIELD.width / 2, 270);
    ctx.fillText(`Total earned: $${world.caught.reduce((s, f) => s + f.kind.value, 0)}`, FIELD.width / 2, 310);
    ctx.fillText(`Money left: $${world.money}`, FIELD.width / 2, 350);
    ctx.fillText('Press Enter to restart', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) { title(); return; }
    player();
    for (const f of world.fish) fish(f);
    hook(world);
    hud(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) gameOver(world);
  };
}
