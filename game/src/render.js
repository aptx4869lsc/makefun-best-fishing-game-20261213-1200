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
    g.addColorStop(0, '#1a4d6e');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 20, FIELD.waterY + Math.sin((x + 20) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 30, 60, 60, 36);
    ctx.strokeStyle = '#8a6f4f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook() {
    if (world.cast) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.moveTo(ROD.tipX, ROD.tipY);
      ctx.lineTo(ROD.tipX, world.hookY);
      ctx.stroke();
      ctx.fillStyle = '#c0c0c0';
      ctx.beginPath();
      ctx.arc(ROD.tipX, world.hookY, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function fishList() {
    for (const f of world.fish) {
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(f.x + f.size * 0.4, f.y - 2, 3, 3);
    }
  }

  function hud() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money ${world.money}  Bait ${world.bait}  Worth ${world.dayWorth}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 50);
  }

  function title() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast: Space  Reel: R  Shop: B', FIELD.width / 2, 260);
    ctx.fillText('Press Enter to start', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  function shop() {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const key of ['rod2', 'rod3', 'bait', 'bait2', 'map']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} - ${item.price}g (press ${key === 'rod2' ? '1' : key === 'rod3' ? '2' : key === 'bait' ? '3' : key === 'bait2' ? '4' : '5'})`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText(`Day worth: ${world.dayWorth}g  Next day: Enter`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over() {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FISHING OVER', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText(`Total worth: ${world.totalWorth}g`, FIELD.width / 2, 260);
    ctx.fillText('Press N to restart', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  const world = { cast: false, hookY: ROD.tipY, fish: [], dayWorth: 0, day: 1, money: 0, bait: 10, time: 0, totalWorth: 0 };

  return {
    draw(state) {
      clear();
      water();
      player();
      hook();
      fishList();
      hud();
      if (state === STATE_TITLE) title();
      if (state === STATE_SHOP) shop();
      if (state === STATE_OVER) over();
    },
  };
}
