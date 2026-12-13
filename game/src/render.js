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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2030');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const y = FIELD.waterY + 20 + i * 30;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
  }

  function dock() {
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(0, FIELD.waterY - 30, FIELD.width, 30);
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(0, FIELD.waterY - 30, FIELD.width, 6);
  }

  function player() {
    ctx.fillStyle = '#d0a060';
    ctx.fillRect(PLAYER.x - 12, FIELD.waterY - 60, 24, 30);
    ctx.strokeStyle = '#8a6a3a';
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
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f, x, y) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(x, y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - f.size, y);
    ctx.lineTo(x - f.size - 10, y - 6);
    ctx.lineTo(x - f.size - 10, y + 6);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(x + f.size * 0.5, y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    ctx.fillText('Day ' + w.day + '/' + 8, 20, 30);
    ctx.fillText('Coins: ' + w.money, 20, 54);
    ctx.fillText('Bait: ' + w.bait, 20, 78);
    ctx.fillText('Rod: ' + w.rod.name, 20, 102);
    ctx.fillText('Bait: ' + w.baitKind.name, 160, 102);
    ctx.fillText('Day value: ' + w.dayEarned, 160, 30);
    ctx.fillText('Time: ' + Math.max(0, Math.ceil(DAY_SECONDS - w.time)) + 's', 160, 54);
    if (w.message) ctx.fillText(w.message, 20, FIELD.height - 20);
    if (w.bite && w.tension > 0) {
      ctx.fillStyle = '#f00';
      ctx.fillRect(400, 30, 100, 12);
      ctx.fillStyle = '#0f0';
      ctx.fillRect(400, 30, 100 * (w.tension / 100), 12);
    }
  }

  function title() {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '20px monospace';
    ctx.fillText('8 days. Cast with Space, reel with R, shop with B.', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.fillText('Press Enter to start', FIELD.width / 2, FIELD.height / 2 + 60);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    ctx.textAlign = 'left';
    const items = [
      ['Tackle Rod (40)', w.rod !== SHOP.rod2],
      ['Copper Rod (120)', w.rod === SHOP.rod2 && w.money >= 120],
      ['Grubs (5)', w.baitKind === SHOP.bait],
      ['Minnows (12)', w.baitKind === SHOP.bait2 && w.money >= 12],
    ];
    items.forEach((it, i) => {
      ctx.fillStyle = it[1] ? '#0f0' : '#555';
      ctx.fillText((it[1] ? 'Buy ' : '---- ') + it[0], 200, 200 + i * 40);
    });
    ctx.fillStyle = '#fff';
    ctx.fillText('Press U to buy, B to leave', 200, 400);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VACATION OVER', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '20px monospace';
    ctx.fillText('Total earned: ' + w.totalEarned + ' coins', FIELD.width / 2, FIELD.height / 2 + 10);
    ctx.fillText('Press P to restart', FIELD.width / 2, FIELD.height / 2 + 50);
    ctx.textAlign = 'left';
  }

  const HOOK_R = 10;

  return {
    draw(w) {
      clear();
      water();
      dock();
      player();
      if (w.hook.cast) line(w.hook);
      if (w.bite && w.bite.state !== FISH_STATE.IDLE) {
        fish(w.bite.kind, w.hook.x + 20, w.hook.y);
      }
      hud(w);
      if (w.state === STATE_TITLE) title();
      else if (w.state === STATE_SHOP) shop(w);
      else if (w.state === STATE_OVER) over(w);
    },
  };
}
