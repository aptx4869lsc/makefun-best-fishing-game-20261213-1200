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
    g.addColorStop(0, '#1d5c74');
    g.addColorStop(1, '#06202c');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,235,0.35)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6 + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + 6 + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#4a3320';
    ctx.fillRect(0, FIELD.waterY - 18, FIELD.width, 18);
    ctx.fillStyle = '#6b4a2e';
    for (let x = 0; x < FIELD.width; x += 40) ctx.fillRect(x + 4, FIELD.waterY - 18, 6, 18);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '16px monospace';
    ctx.fillText('MUD CREEK DOCK — day ' + (arguments[0]?.day || 1), 16, FIELD.waterY - 26);
  }

  function angler() {
    ctx.strokeStyle = '#e8e2d0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(PLAYER.x, FIELD.waterY - 40, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 28);
    ctx.lineTo(PLAYER.x, FIELD.waterY - 6);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = 'rgba(240,240,240,0.8)';
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hookX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  function fish(world) {
    for (const f of world.fish) {
      const s = f.size;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, s, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - s, f.y);
      ctx.lineTo(f.x - s - 8, f.y - 5);
      ctx.lineTo(f.x - s - 8, f.y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#08131e';
      ctx.beginPath();
      ctx.arc(f.x + s * 0.5, f.y - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '20px monospace';
    ctx.fillText('$ ' + world.money, 16, 30);
    ctx.fillText('catch: ' + world.caught.length, 16, 56);
    ctx.fillText('time: ' + Math.ceil(world.timeLeft) + 's', FIELD.width - 140, 30);
    const bait = SHOP[world.bait];
    ctx.fillText(bait.name, FIELD.width - 140, 56);
    if (world.biteFlash > 0) {
      ctx.fillStyle = '#ffd34d';
      ctx.fillText('BITE! reel now (R)', FIELD.width / 2 - 110, 90);
    }
  }

  function title(world) {
    ctx.fillStyle = 'rgba(4,10,16,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 64px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 150, 220);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '20px monospace';
    ctx.fillText('Mud Creek is watching your line.', FIELD.width / 2 - 190, 280);
    ctx.fillText('Cast: Space   Reel: R   Shop: B   Buy: U', FIELD.width / 2 - 210, 330);
    ctx.fillText('5 days. The dock takes $10 a night. Make it count.', FIELD.width / 2 - 250, 360);
    ctx.fillText('press Enter', FIELD.width / 2 - 90, 430);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,16,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('NIGHT SHOP', FIELD.width / 2 - 120, 140);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '20px monospace';
    let y = 210;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(item.name + ' — $' + item.price, FIELD.width / 2 - 160, y);
      y += 34;
    }
    ctx.fillText('day worth so far: $' + dayWorth(world), FIELD.width / 2 - 130, y + 10);
    ctx.fillText('press B to fish again', FIELD.width / 2 - 120, y + 50);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,10,16,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff8a5c';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('THE DOCK OWNS YOU', FIELD.width / 2 - 190, 220);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '22px monospace';
    ctx.fillText('5 days, $' + world.totalEarned + ' earned, dock fees $' + (DOCK_FEE * 5) + '.', FIELD.width / 2 - 230, 280);
    ctx.fillText('You kept $' + Math.max(0, world.totalEarned - DOCK_FEE * 5) + '.', FIELD.width / 2 - 110, 320);
    ctx.fillText('press N to try again', FIELD.width / 2 - 120, 400);
  }

  return {
    draw(world, input) {
      clear();
      water();
      dock();
      angler();
      fish(world);
      if (world.cast) line(world.hookX, world.hookY);
      hud(world);
      if (world.state === STATE_TITLE) title(world);
      else if (world.state === STATE_SHOP) shop(world);
      else if (world.state === STATE_OVER) over(world);
    },
  };
}
