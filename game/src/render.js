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
    g.addColorStop(0, '#1d4e6b');
    g.addColorStop(1, '#0a1420');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,240,0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      const y = FIELD.waterY + 20 + i * 40;
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, y + Math.sin((x + i * 30) * 0.05) * 4);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#3a2e26';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 40);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(240,240,240,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  $${world.money}  Bait ${world.bait}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`Caught ${world.dayCaught}  Worth $${world.dayValue}`, 20, 52);
    if (world.messageTimer > 0) {
      ctx.fillStyle = '#ffd966';
      ctx.font = '22px monospace';
      ctx.fillText(world.message, 20, 84);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = '40px monospace';
    ctx.fillText(`Day ${world.day} — worth $${world.dayWorth}`, 300, 160);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Money $${world.money}`, 300, 220);
    const items = [SHOP.rod, SHOP.rod2, SHOP.rod3];
    items.forEach((it, i) => {
      const owned = i <= world.rodLevel;
      ctx.fillStyle = owned ? '#7fae7f' : '#e8e8e8';
      ctx.fillText(`${it.name} — $${it.price} ${owned ? '(owned)' : ''}`, 300, 280 + i * 40);
    });
    ctx.fillStyle = '#ffd966';
    ctx.fillText('Press U to buy next rod, B to fish again', 300, 460);
  }

  function title() {
    ctx.fillStyle = '#ffd966';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', 380, 260);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', 340, 340);
    ctx.fillText('Press Enter to start', 460, 400);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = '48px monospace';
    ctx.fillText('OUT OF BAIT', 440, 260);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '22px monospace';
    ctx.fillText(`Total worth $${world.totalValue}`, 460, 340);
    ctx.fillText('Press N to restart', 480, 400);
  }

  return {
    draw(world) {
      clear();
      water();
      player();
      if (world.state === STATE_PLAY) {
        if (world.cast) line(world.hookY);
        for (const f of world.fish) fish(f);
        hud(world);
      } else if (world.state === STATE_TITLE) {
        title();
      } else if (world.state === STATE_SHOP) {
        shop(world);
      } else if (world.state === STATE_OVER) {
        over(world);
      }
    },
  };
}
