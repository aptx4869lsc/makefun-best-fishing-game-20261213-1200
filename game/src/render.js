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
    g.addColorStop(0, '#1d5b7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 20, FIELD.waterY + 2);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 12, FIELD.waterY - 40, 24, 40);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook() {
    ctx.strokeStyle = '#d0d0d0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
  }

  function hud() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  Bait ${world.bait}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 54);
    if (world.message) ctx.fillText(world.message, 20, FIELD.height - 20);
  }

  function shop() {
    ctx.fillStyle = 'rgba(10,20,32,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd966';
    ctx.font = '32px monospace';
    ctx.fillText('SHOP — press B to go back', 40, 80);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#e8e8e8';
    let y = 140;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'line']) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — $${item.price}`, 40, y);
      y += 36;
    }
    ctx.fillText(`Money: $${world.money}`, 40, y + 20);
  }

  function title() {
    ctx.fillStyle = '#ffd966';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 120, 200);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText('Press Enter to start fishing', FIELD.width / 2 - 140, 260);
  }

  function over() {
    ctx.fillStyle = 'rgba(10,20,32,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = '40px monospace';
    ctx.fillText('DAY OVER', FIELD.width / 2 - 80, 200);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Caught ${world.caught.length} fish, worth $${dayWorth(world)}`, FIELD.width / 2 - 120, 260);
    ctx.fillText('Press N for a new run', FIELD.width / 2 - 100, 300);
  }

  let world;
  return {
    setWorld(w) { world = w; },
    draw() {
      clear();
      if (world.state === STATE_TITLE) { title(); return; }
      if (world.state === STATE_OVER) { water(); over(); return; }
      if (world.state === STATE_SHOP) { shop(); return; }
      water();
      player();
      if (world.hook.inWater) hook();
      for (const f of world.fish) fish(f);
      if (world.hook.caught) {
        const f = world.hook.caught;
        f.x = world.hook.x; f.y = world.hook.y;
        fish(f);
      }
      hud();
    },
  };
}
