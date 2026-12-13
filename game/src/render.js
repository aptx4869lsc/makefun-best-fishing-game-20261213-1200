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
    g.addColorStop(0, '#123a5a');
    g.addColorStop(1, '#071a2c');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 20, FIELD.waterY + 2);
    }
    ctx.stroke();
  }

  function rodAndLine(world) {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 60, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    if (world.hook.active) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ROD.tipX, ROD.tipY);
      ctx.lineTo(world.hook.x, world.hook.y);
      ctx.stroke();
      ctx.fillStyle = '#c9c9c9';
      ctx.beginPath();
      ctx.arc(world.hook.x, world.hook.y, FISH.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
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
    ctx.fillStyle = '#e8eef4';
    ctx.font = '20px monospace';
    ctx.fillText('Day ' + world.day + '  Money ' + world.money, 20, 30);
    ctx.fillText(world.message, 20, 58);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', FIELD.width - 160, 30);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.9)';
    ctx.fillRect(140, 140, 1000, 440);
    ctx.strokeStyle = '#3f6f8f';
    ctx.strokeRect(140, 140, 1000, 440);
    ctx.fillStyle = '#ffd56a';
    ctx.font = '34px monospace';
    ctx.fillText(title, 180, 200);
    ctx.fillStyle = '#e8eef4';
    ctx.font = '20px monospace';
    lines.forEach((line, i) => ctx.fillText(line, 180, 250 + i * 32));
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R', 'Shop: B', 'Enter to start']);
      return;
    }
    if (world.state === STATE_SHOP) {
      const items = Object.keys(SHOP).map((k) => SHOP[k].name + ' $' + SHOP[k].price);
      panel('SHOP — money ' + world.money, items);
      return;
    }
    if (world.state === STATE_OVER) {
      panel('DAY OVER', ['Caught value ' + world.log.reduce((s, e) => s + e.value, 0), 'Press N for a new day']);
      return;
    }
    rodAndLine(world);
    world.fish.forEach(fish);
    hud(world);
  };
}
