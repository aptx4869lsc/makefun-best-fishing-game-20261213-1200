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
    g.addColorStop(0, '#1d5a7a');
    g.addColorStop(1, '#0a2a3d');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,240,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d8c49a';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 44, 20, 44);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(240,240,240,0.7)';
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

  function fish(world) {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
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
      }
      if (f.state === FISH_STATE.HOOKED) {
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(PLAYER.x, world.hookY, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day} / ${8}`, 20, 30);
    ctx.fillText(`Money $${world.money}`, 20, 56);
    ctx.fillText(`Caught ${world.caught}`, 20, 82);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 140, 30);
    if (world.reeling) ctx.fillText('REELING', FIELD.width - 140, 56);
  }

  function panel(title, body) {
    ctx.fillStyle = 'rgba(8,19,30,0.92)';
    ctx.fillRect(FIELD.width / 2 - 220, FIELD.height / 2 - 120, 440, 240);
    ctx.strokeStyle = '#5a8aa8';
    ctx.strokeRect(FIELD.width / 2 - 220, FIELD.height / 2 - 120, 440, 240);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText(title, FIELD.width / 2 - 180, FIELD.height / 2 - 70);
    ctx.font = '18px monospace';
    for (let i = 0; i < body.length; i++) ctx.fillText(body[i], FIELD.width / 2 - 180, FIELD.height / 2 - 30 + i * 26);
  }

  function draw(world) {
    clear();
    water();
    player();
    if (world.cast) line(world.hookY);
    fish(world);
    hud(world);
    if (world.state === STATE_TITLE) panel('REEL DEBT', ['Cast with SPACE', 'Reel with R', 'Shop with B', 'Press ENTER']);
    if (world.state === STATE_SHOP) {
      const items = Object.values(SHOP).map(s => `${s.name} $${s.price}`);
      panel('SHOP (U to buy)', items.slice(0, 6));
    }
    if (world.state === STATE_OVER) panel('GAME OVER', [`Day worth $${dayWorth(world)}`, 'Press N']);
  }

  function statusText(world) {
    if (world.state === STATE_OVER) return `Game over. Day worth $${dayWorth(world)}.`;
    return `Day ${world.day}, money $${world.money}, caught ${world.caught}.`;
  }

  return { draw, statusText };
}
