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
    g.addColorStop(0, '#1d5f8a');
    g.addColorStop(1, '#0a2c44');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x / 30) * 3);
      ctx.lineTo(x + 20, FIELD.waterY + Math.sin((x + 20) / 30) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d5b0';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 40, 20, 40);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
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
      ctx.lineTo(f.x - s * 1.6, f.y - s * 0.5);
      ctx.lineTo(f.x - s * 1.6, f.y + s * 0.5);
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
    ctx.fillText(`Day ${world.day}  ${Math.ceil(world.time)}s`, 20, 30);
    ctx.fillText(`Coins ${world.money}`, 20, 56);
    ctx.fillText(`Caught ${world.caught}`, 20, 82);
    ctx.fillText(`Log: ${dayWorth(world)} coins`, FIELD.width - 220, 30);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '34px monospace';
    ctx.fillText('Dock Shop', FIELD.width / 2 - 80, 120);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#fff';
    let y = 180;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      const owned = world.upgrades[key];
      ctx.fillText(`${item.name} — ${item.price} coins ${owned ? '(owned)' : ''}`, 200, y);
      y += 34;
    }
    ctx.fillText('Press U to buy the next, B to go back', 200, y + 20);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff8a5c';
    ctx.font = '40px monospace';
    ctx.fillText('The dock collected its fee', FIELD.width / 2 - 180, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText(`You caught ${world.caught} fish worth ${dayWorth(world)} coins`, FIELD.width / 2 - 170, 320);
    ctx.fillText(`The day was worth ${dayWorth(world) - DOCK_FEE} coins after the fee`, FIELD.width / 2 - 190, 356);
    ctx.fillText('Press N to fish again', FIELD.width / 2 - 110, 420);
  }

  function title() {
    ctx.fillStyle = '#ffd76a';
    ctx.font = '52px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 130, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2 - 210, 320);
    ctx.fillText('Every day the dock takes five coins. Pay it back.', FIELD.width / 2 - 230, 356);
    ctx.fillText('Press Enter to start', FIELD.width / 2 - 110, 420);
  }

  return {
    draw(world) {
      clear();
      water();
      fish(world);
      player();
      if (world.hookY != null) line(world.hookY);
      if (world.state === STATE_PLAY || world.state === STATE_SHOP) hud(world);
      if (world.state === STATE_TITLE) title();
      if (world.state === STATE_SHOP) shop(world);
      if (world.state === STATE_OVER) over(world);
    },
  };
}
