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
    g.addColorStop(0, '#1d5f78');
    g.addColorStop(1, '#0a2a38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(PLAYER.x - 52, FIELD.waterY - 28, 24, 16);
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(f.x - f.size, f.y);
        ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
        ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
        ctx.fill();
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day} / ${5}`, 20, 30);
    ctx.fillText(`Coins: ${world.coins}`, 20, 56);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 82);
    const worth = world.caught.reduce((s, f) => s + f.value, 0);
    ctx.fillText(`Catch: ${world.caught.length} fish (${worth}g)`, 20, 108);
    if (world.state === STATE_PLAY) {
      ctx.fillText('Space: cast   R: reel   B: shop', FIELD.width - 320, 30);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('SHOP', FIELD.width / 2 - 60, 80);
    ctx.font = '20px monospace';
    let y = 140;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      const owned = world.owned[key];
      ctx.fillStyle = owned ? '#7f7' : '#fff';
      ctx.fillText(`${item.name} - ${item.price}g${owned ? ' (owned)' : ''}`, 120, y);
      y += 34;
    }
    ctx.fillStyle = '#fff';
    ctx.fillText(`Coins: ${world.coins}`, 120, y + 20);
    ctx.fillText('U: buy selected   B: leave', 120, y + 50);
  }

  function title() {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 56px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 140, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText('Cast, hook, and pay the dock before the week is out.', FIELD.width / 2 - 230, 320);
    ctx.fillText('Press Enter to fish', FIELD.width / 2 - 110, 360);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 44px monospace';
    ctx.fillText('WEEK OVER', FIELD.width / 2 - 120, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    const worth = dayWorth(world);
    ctx.fillText(`You caught ${world.caught.length} fish worth ${worth}g`, FIELD.width / 2 - 150, 320);
    ctx.fillText(`Dock fee: ${8}g   Net: ${worth - 8}g`, FIELD.width / 2 - 140, 356);
    ctx.fillText('Press N to restart', FIELD.width / 2 - 100, 400);
  }

  return {
    draw(world, input) {
      clear();
      water();
      fish(world);
      rod();
      const hookY = world.cast ? Math.min(FIELD.height - 20, ROD.tipY + world.hookDepth) : ROD.tipY + 20;
      line(hookY);
      if (world.state === STATE_TITLE) title();
      else if (world.state === STATE_SHOP) shop(world);
      else if (world.state === STATE_OVER) over(world);
      else hud(world);
    },
  };
}
