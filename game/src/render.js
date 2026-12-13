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
    g.addColorStop(0, '#1d5a7a');
    g.addColorStop(1, '#0a2a3a');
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

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 34, 28, 34);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX + 40, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 40, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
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
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`Coins ${world.money}`, 20, 54);
    ctx.fillText(`Caught ${world.caught}`, 20, 78);
    if (world.hooked) {
      ctx.fillStyle = '#ffd34d';
      ctx.fillText(`${world.hooked.name} on the line — hold R!`, 400, 30);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(240, 140, 800, 440);
    ctx.fillStyle = '#ffd34d';
    ctx.font = '28px monospace';
    ctx.fillText('SHOP', 280, 190);
    ctx.font = '16px monospace';
    ctx.fillStyle = '#e8e8e8';
    let y = 230;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      const owned = (key === 'bait' && world.bait === 'worms') || world[key] === true;
      ctx.fillText(`${item.name} — ${item.price}g`, 280, y);
      ctx.fillStyle = owned ? '#7fbf7f' : '#aaa';
      ctx.fillText(owned ? 'owned' : 'press U', 620, y);
      ctx.fillStyle = '#e8e8e8';
      y += 34;
    }
    ctx.fillText(`Day worth so far: ${dayWorth(world)}g`, 280, 500);
    ctx.fillText('B close', 900, 500);
  }

  function title() {
    ctx.fillStyle = '#ffd34d';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', 420, 300);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText('Press Enter to fish day one', 440, 360);
    ctx.fillText('Space cast · R reel · B shop', 430, 390);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(240, 160, 800, 400);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = '36px monospace';
    ctx.fillText('DOCK FEE UNPAID', 380, 240);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`You caught ${world.caught} fish worth ${dayWorth(world)}g`, 340, 300);
    ctx.fillText(`The dock takes ${DOCK_FEE}g. You have ${world.money}g.`, 320, 330);
    ctx.fillText('Press Q to try the day again', 400, 500);
  }

  return {
    draw(world, input) {
      clear();
      water();
      if (world.state === STATE_TITLE) {
        player();
        title();
        return;
      }
      player();
      if (world.state === STATE_SHOP) {
        shop(world);
        return;
      }
      if (world.state === STATE_OVER) {
        over(world);
        return;
      }
      line(world.hookY);
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        fish(f);
      }
      if (world.hooked) fish(world.hooked);
      hud(world);
    },
  };
}
