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
    g.addColorStop(0, '#1b6f8f');
    g.addColorStop(1, '#06202e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x / 40) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) / 40) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 34, 28, 34);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 40, 36, 10);
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 38);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x + 4, hookY);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(PLAYER.x + 4, hookY, FISH.minSize / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      const s = f.size;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, s, s * 0.45, 0, 0, Math.PI * 2);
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
    ctx.fillText(`Day ${world.day} / ${5}`, 20, 30);
    ctx.fillText(`Coins: ${world.coins}`, 20, 56);
    ctx.fillText(`Caught: ${world.caught}`, 20, 82);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 160, 30);
    if (world.reeling && world.hooked) {
      ctx.fillText(`PULL ${Math.round(world.pullForce)}`, FIELD.width - 160, 56);
    }
  }

  function title() {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText('Cast with Space · Reel with R · Shop with B', FIELD.width / 2, 330);
    ctx.fillText('Pay the dock fee each night. Survive 5 days.', FIELD.width / 2, 362);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NIGHT SHOP', FIELD.width / 2, 140);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    let y = 210;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — ${item.price} coins`, FIELD.width / 2, y);
      y += 34;
    }
    ctx.fillText(`Coins: ${world.coins}`, FIELD.width / 2, y + 10);
    ctx.fillText('Press U to buy Tackle Rod · Space to fish again', FIELD.width / 2, y + 50);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOAT SOLD', FIELD.width / 2, 240);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.fillText(`You caught ${world.caught} fish and paid ${world.earned} coins`, FIELD.width / 2, 310);
    ctx.fillText('Press P to try again', FIELD.width / 2, 360);
    ctx.textAlign = 'left';
  }

  return {
    draw(world, input) {
      clear();
      water();
      fish(world);
      player();
      if (world.cast && world.hookDepth > 0) line(ROD.tipY + world.hookDepth);
      if (world.hooked && world.hooked.y > FIELD.waterY) {
        ctx.fillStyle = '#fff';
        ctx.font = '18px monospace';
        ctx.fillText('!', world.hooked.x, world.hooked.y - 20);
      }
      hud(world);
      if (world.state === STATE_TITLE) title();
      if (world.state === STATE_SHOP) shop(world);
      if (world.state === STATE_OVER) over(world);
    },
  };
}
