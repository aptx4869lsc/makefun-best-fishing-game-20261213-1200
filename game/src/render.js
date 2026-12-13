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
    g.addColorStop(0, '#1d5f7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + Date.now() / 400) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 40);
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
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.dir, 1);
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size * 1.6, -f.size * 0.5);
    ctx.lineTo(-f.size * 1.6, f.size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText('Day ' + world.day + '  $' + world.money + '  Bait: ' + world.bait.name, 16, 28);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', 16, 50);
    if (world.message) ctx.fillText(world.message, 16, 72);
    ctx.fillText('Caught: ' + world.caught.map(c => c.name).join(', ') || 'none', 16, FIELD.height - 16);
  }

  function title(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0d0a0';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#c0c0c0';
    ctx.fillText('Cast: Space   Reel: R   Shop: B', FIELD.width / 2, FIELD.height / 2 + 10);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, FIELD.height / 2 + 40);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0d0a0';
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP — $' + world.money, FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#e8e8e8';
    let y = 170;
    for (const item of [SHOP.rod2, SHOP.rod3, SHOP.bait2, SHOP.bait3]) {
      ctx.fillText(item.name + ' — $' + item.price + ' (U)', FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText('Day worth so far: $' + world.dayWorth, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0d0a0';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DAY ' + world.day + ' DONE', FIELD.width / 2, FIELD.height / 2 - 60);
    ctx.font = '22px monospace';
    ctx.fillStyle = '#e8e8e8';
    ctx.fillText('Caught: ' + (world.caught.map(c => c.name).join(', ') || 'nothing'), FIELD.width / 2, FIELD.height / 2 - 10);
    ctx.fillText('Day worth: $' + world.dayWorth, FIELD.width / 2, FIELD.height / 2 + 24);
    ctx.fillText('Total: $' + world.totalWorth, FIELD.width / 2, FIELD.height / 2 + 56);
    ctx.fillText('Press N for next day', FIELD.width / 2, FIELD.height / 2 + 96);
    ctx.textAlign = 'left';
  }

  return function render(world, hook) {
    clear();
    water();
    rod();
    for (const f of world.fish) fish(f);
    if (hook.active) line(hook);
    hud(world);
    if (world.state === STATE_TITLE) title(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
