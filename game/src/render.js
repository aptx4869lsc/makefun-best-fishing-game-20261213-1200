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
    g.addColorStop(0, '#1b6b8a');
    g.addColorStop(1, '#06202e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 4);
      ctx.lineTo(x + 12, FIELD.waterY + 4);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 60);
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
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
    ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day} / ${8}`, 20, 30);
    ctx.fillText(`Coins: ${world.coins}`, 20, 54);
    ctx.fillText(`Caught: ${world.caught}`, 20, 78);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 140, 30);
  }

  function draw(world) {
    clear();
    water();
    rod();
    if (world.cast) line(world.hookY);
    for (const f of world.fish) fish(f);
    hud(world);
    if (world.state === STATE_TITLE) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 56px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText('Cast with Space / Click — Reel with R / Up', FIELD.width / 2, FIELD.height / 2 + 10);
      ctx.fillText('Press Enter to start Day 1', FIELD.width / 2, FIELD.height / 2 + 40);
      ctx.textAlign = 'left';
    }
    if (world.state === STATE_SHOP) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 40px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('THE DOCK SHOP', FIELD.width / 2, 120);
      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText(`Coins: ${world.coins}`, FIELD.width / 2, 160);
      let y = 220;
      for (const item of shopItems()) {
        ctx.fillText(`${item.name} — ${item.price} coins (U)`, FIELD.width / 2, y);
        y += 36;
      }
      ctx.fillText('Day worth: ' + dayWorth(world), FIELD.width / 2, y + 10);
      ctx.fillText('Press B to fish again', FIELD.width / 2, y + 50);
      ctx.textAlign = 'left';
    }
    if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ef476f';
      ctx.font = 'bold 48px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('OUT OF DEBT', FIELD.width / 2, FIELD.height / 2 - 20);
      ctx.fillStyle = '#fff';
      ctx.font = '22px monospace';
      ctx.fillText(`You caught ${world.caught} fish and paid the dock`, FIELD.width / 2, FIELD.height / 2 + 30);
      ctx.fillText('Press N for a new run', FIELD.width / 2, FIELD.height / 2 + 64);
      ctx.textAlign = 'left';
    }
  }

  function shopItems() {
    return [
      { name: SHOP.rod2.name, price: SHOP.rod2.price },
      { name: SHOP.rod3.name, price: SHOP.rod3.price },
      { name: SHOP.bait2.name, price: SHOP.bait2.price },
      { name: SHOP.bait3.name, price: SHOP.bait3.price },
    ];
  }

  return { draw };
}
