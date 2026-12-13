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
    g.addColorStop(0, '#1a5276');
    g.addColorStop(1, '#0b2b3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const y = FIELD.waterY + 20 + i * 90;
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 4);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#d5d8dc';
    ctx.fillRect(PLAYER.x - 8, FIELD.waterY - 60, 16, 60);
    ctx.strokeStyle = '#aeb6bf';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 50);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 5, 0, Math.PI * 2);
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
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.4, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  Caught ${world.caught.length}  Worth $${world.dayWorth}`, 20, 30);
    ctx.fillText(world.message, 20, 56);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(world.daySeconds - world.time))}s`, FIELD.width - 120, 30);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '28px monospace';
    ctx.fillText('SHOP', FIELD.width / 2 - 40, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const k of Object.values(SHOP)) {
      ctx.fillText(`${k.name} - $${k.price}`, 200, y); y += 30;
    }
    ctx.fillText(`U to buy, B to leave`, 200, y + 20);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 120, FIELD.height / 2 - 40);
    ctx.font = '20px monospace';
    ctx.fillText('Press Enter to fish', FIELD.width / 2 - 100, FIELD.height / 2 + 20);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '36px monospace';
    ctx.fillText(`DAY ${world.day} WORTH $${world.dayWorth}`, FIELD.width / 2 - 160, FIELD.height / 2);
    ctx.font = '20px monospace';
    ctx.fillText('Press N for next day', FIELD.width / 2 - 120, FIELD.height / 2 + 50);
  }

  return function render(world) {
    clear();
    water();
    player();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    if (world.hook.inWater) line(world.hook);
    if (world.biteFish) fish(world.biteFish);
    if (world.hook.caught) fish(world.hook.caught);
    hud(world);
  };
}
