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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#08222f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      ctx.lineTo(x, FIELD.waterY + Math.sin((x + world.time * 60) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 48, FIELD.height - 48, 16, 16);
  }

  function line() {
    if (!world.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hookX, world.hookY);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(world.hookX, world.hookY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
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
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.4, f.y - s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day} / ${MAX_DAY}`, 20, 30);
    ctx.fillText(`Money: $${world.money}`, 20, 56);
    ctx.fillText(`Bait: ${world.bait}`, 20, 82);
    if (world.cast && world.hooked) {
      ctx.fillText(`${world.hooked.name} on the line!`, 20, 108);
    }
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 160, 30);
  }

  function title() {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, FIELD.height / 2 + 50);
    ctx.textAlign = 'left';
  }

  function shop() {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#fff';
    let y = 180;
    for (const item of world.shopItems) {
      ctx.fillText(`${item.name} - $${item.price} (press ${item.key})`, FIELD.width / 2, y);
      y += 36;
    }
    ctx.fillText(`Money: $${world.money}`, FIELD.width / 2, y + 20);
    ctx.fillText('Press B to go fishing', FIELD.width / 2, y + 56);
    ctx.textAlign = 'left';
  }

  function over() {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DAY OVER', FIELD.width / 2, FIELD.height / 2 - 60);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.fillText(`Caught ${world.caught} fish, earned $${world.earned}`, FIELD.width / 2, FIELD.height / 2);
    ctx.fillText(`Total money: $${world.money}`, FIELD.width / 2, FIELD.height / 2 + 36);
    ctx.fillText('Press N to restart', FIELD.width / 2, FIELD.height / 2 + 80);
    ctx.textAlign = 'left';
  }

  return {
    draw(world, input) {
      clear();
      water();
      rod();
      line();
      for (const f of world.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY) fish(f);
      hud();
      if (world.state === STATE_TITLE) title();
      else if (world.state === STATE_SHOP) shop();
      else if (world.state === STATE_OVER) over();
    },
  };
}
