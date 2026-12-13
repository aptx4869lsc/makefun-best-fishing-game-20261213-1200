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
    const grad = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    grad.addColorStop(0, '#1a4a6a');
    grad.addColorStop(1, '#0a2030');
    ctx.fillStyle = grad;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const y = FIELD.waterY + 30 + i * 90 + Math.sin(Date.now() / 600 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(PLAYER.x - 12, FIELD.waterY - 60, 24, 60);
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(fish) {
    const x = PLAYER.x + (fish.state === FISH_STATE.ESCAPING ? 0 : 0);
    const y = fish.state === FISH_STATE.BITING ? world_hookY(fish) : world_hookY(fish);
    ctx.fillStyle = fish.kind.color;
    ctx.beginPath();
    ctx.ellipse(x, y, fish.size, fish.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + fish.size * 0.5, y - fish.size * 0.15, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function world_hookY(fish) {
    return fish._hookY ?? ROD.tipY;
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  Catch $${world.dayValue}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 52);
    if (world.hooked) {
      ctx.fillStyle = '#ffd700';
      ctx.fillText(`${world.hooked.kind.name} on the line!`, 20, 74);
    }
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, FIELD.height / 2 + 10);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, FIELD.height / 2 + 40);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 100);
    ctx.font = '18px monospace';
    let y = 160;
    for (const key of ['rod', 'rod2', 'rod3']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} - $${item.price} (pull x${item.pullMul})`, FIELD.width / 2, y);
      y += 36;
    }
    for (const key of ['bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} - $${item.price} (bite x${item.biteMul})`, FIELD.width / 2, y);
      y += 36;
    }
    ctx.fillText(`Press B to close`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function gameOver(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} WORTH $${world.dayValue}`, FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.font = '18px monospace';
    ctx.fillText('Press N for next day', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.textAlign = 'left';
  }

  return {
    draw(world) {
      clear();
      water();
      player();
      if (world.cast) {
        line(world.hookY);
        if (world.hooked) fish(world.hooked);
      }
      hud(world);
      if (world.state === STATE_TITLE) title();
      if (world.state === STATE_SHOP) shop(world);
      if (world.state === STATE_OVER) gameOver(world);
    },
  };
}
