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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2030');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, FIELD.waterY + 20 + i * 40);
      ctx.lineTo(FIELD.width, FIELD.waterY + 20 + i * 40);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#d9c8a0';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 40, 28, 40);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, 4, 0, Math.PI * 2);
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
    ctx.arc(f.x + f.size * 0.4, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e0d0';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  ${Math.ceil(world.dayTime)}s`, 20, 30);
    ctx.fillText(`Caught: ${world.caught.length}  Worth $${Math.max(0, world.totalValue - 10)}`, 20, 52);
  }

  function draw(world) {
    clear();
    water();
    player();
    if (world.cast) line(world.hookY);
    for (const f of world.fish) fish(f);
    if (world.hooked && world.hooked.state === 2) fish(world.hooked);
    hud(world);

    if (world.state === STATE_TITLE) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#e8e0d0';
      ctx.font = 'bold 48px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
      ctx.font = '18px monospace';
      ctx.fillText('Space to cast, R to reel, B for shop', FIELD.width / 2, FIELD.height / 2 + 10);
      ctx.fillText('Press Enter to start', FIELD.width / 2, FIELD.height / 2 + 40);
      ctx.textAlign = 'left';
    }

    if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#e8e0d0';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Day ${world.day} done`, FIELD.width / 2, FIELD.height / 2 - 60);
      ctx.font = '20px monospace';
      ctx.fillText(`Caught ${world.caught.length} fish, worth $${Math.max(0, world.totalValue - 10)}`, FIELD.width / 2, FIELD.height / 2 - 10);
      ctx.fillText('Press N for a new day', FIELD.width / 2, FIELD.height / 2 + 30);
      ctx.textAlign = 'left';
    }

    if (world.state === STATE_SHOP) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#e8e0d0';
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SHOP', FIELD.width / 2, 120);
      ctx.font = '16px monospace';
      let y = 170;
      for (const k of ['rod', 'rod2', 'rod3']) {
        ctx.fillText(`${SHOP[k].name} — $${SHOP[k].price}`, FIELD.width / 2, y);
        y += 28;
      }
      for (const k of ['bait', 'bait2', 'bait3']) {
        ctx.fillText(`${SHOP[k].name} — $${SHOP[k].price}`, FIELD.width / 2, y);
        y += 28;
      }
      ctx.fillText('B to leave, U to buy Greenheart', FIELD.width / 2, y + 20);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}
