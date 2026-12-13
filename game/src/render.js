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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const dir = f.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size - 10, -8);
    ctx.lineTo(-f.size - 10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hook(h) {
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();
    ctx.fillStyle = '#eceff1';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function rod() {
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, 660);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(PLAYER.x - 60, 650, 40, 20);
  }

  function hud(world) {
    ctx.fillStyle = '#eceff1';
    ctx.font = '18px monospace';
    ctx.fillText('Day ' + world.day + '  ' + Math.ceil(world.dayTime) + 's', 20, 30);
    ctx.fillText('Coins ' + world.money, 20, 54);
    ctx.fillText('Caught ' + world.caught.length + '  Worth ' + world.caughtValue, 20, 78);
    ctx.fillText('Rod ' + world.rod.name + '  Bait ' + world.bait.name, 20, 102);
    if (world.logTimer > 0 && world.log.length) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = '22px monospace';
      ctx.fillText(world.log[0], 20, 660);
    }
  }

  function title() {
    ctx.fillStyle = '#eceff1';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 320);
    ctx.fillText('Press Enter to start day 1', FIELD.width / 2, 350);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(10,20,32,0.85)';
    ctx.fillRect(200, 120, 880, 480);
    ctx.fillStyle = '#eceff1';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', 640, 170);
    ctx.font = '18px monospace';
    ctx.textAlign = 'left';
    const items = ['rod2', 'rod3', 'bait2', 'bait3', 'line2'];
    items.forEach((k, i) => {
      const item = SHOP[k];
      const y = 220 + i * 50;
      ctx.fillText(item.name + ' — ' + item.price + ' coins', 260, y);
      ctx.fillText('press ' + (i + 1) + ' to buy', 700, y);
    });
    ctx.textAlign = 'center';
    ctx.fillText('B to go back out', 640, 560);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(10,20,32,0.85)';
    ctx.fillRect(200, 120, 880, 480);
    ctx.fillStyle = '#eceff1';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DAY ' + world.day + ' OVER', 640, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Caught ' + world.caught.length + ' fish', 640, 250);
    ctx.fillText('Day worth ' + Math.max(0, world.dayWorth) + ' coins', 640, 280);
    ctx.fillText('Total ' + world.totalWorth + ' coins', 640, 310);
    ctx.fillText('Press N for a new run', 640, 380);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    rod();
    if (world.state === STATE_TITLE) {
      title();
      return;
    }
    for (const f of world.fish) fish(f);
    if (world.hook.inWater || world.hook.caught) hook(world.hook);
    hud(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
