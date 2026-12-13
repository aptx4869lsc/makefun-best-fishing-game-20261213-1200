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
    g.addColorStop(1, '#08131e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,240,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 600) * 0.02) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, FIELD.waterY - 24, FIELD.width, 24);
    ctx.fillStyle = '#5a4028';
    for (let x = 0; x < FIELD.width; x += 40) ctx.fillRect(x + 4, FIELD.waterY - 24, 6, 24);
  }

  function rodLine(world) {
    const tipX = ROD.tipX, tipY = ROD.tipY;
    const hookX = world.hookX, hookY = world.hookY;
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + hookX) / 2, (tipY + hookY) / 2 + 20, hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#b0bec5';
    ctx.beginPath();
    ctx.arc(hookX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 60, 20, 36);
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.fill();
    ctx.fillStyle = '#10202a';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#eceff1';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/${30}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 16, 24);
    ctx.fillText(`Coins ${world.coins}`, 16, 46);
    ctx.fillText(`Caught ${world.caught}`, 16, 68);
    if (world.state === STATE_PLAY && world.cast) {
      ctx.fillText('SPACE cast  R reel  B shop', 16, FIELD.height - 16);
    }
  }

  function title() {
    ctx.fillStyle = '#eceff1';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('You owe the dock 5 coins. Fish or drown.', FIELD.width / 2, 250);
    ctx.fillText('Press ENTER to open the day', FIELD.width / 2, 280);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,16,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd54f';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DOCK SHOP', FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#eceff1';
    const items = [
      ['Cheap Rod', 0],
      ['Tackle Rod', 40],
      ['Greenheart Rod', 120],
      ['Worm Cup', 0],
      ['Salted Shrimp', 25],
      ['Canned Tuna', 60],
    ];
    items.forEach((it, i) => {
      ctx.fillText(`${it[0]} — ${it[1]} coins`, FIELD.width / 2, 180 + i * 28);
    });
    ctx.fillText(`Coins ${world.coins}  Press B to fish`, FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,10,16,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ef5350';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE DOCK TOOK YOUR BOAT', FIELD.width / 2, 260);
    ctx.fillStyle = '#eceff1';
    ctx.font = '20px monospace';
    ctx.fillText(`You caught ${world.caught} fish and paid ${world.dayWorth} coins.`, FIELD.width / 2, 310);
    ctx.fillText('Press N for one more day', FIELD.width / 2, 340);
    ctx.textAlign = 'left';
  }

  return {
    draw(world, input) {
      clear();
      water();
      dock();
      player();
      if (world.state === STATE_TITLE) { title(); return; }
      if (world.state === STATE_SHOP) { shop(world); return; }
      if (world.state === STATE_OVER) { over(world); return; }
      rodLine(world);
      world.fish.forEach(fish);
      hud(world);
    },
  };
}
