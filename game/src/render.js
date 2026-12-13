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
    g.addColorStop(0, '#1b6b8a');
    g.addColorStop(1, '#06202e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 600) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function boat() {
    ctx.fillStyle = '#5a3a1e';
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 60, FIELD.waterY - 8);
    ctx.lineTo(PLAYER.x + 60, FIELD.waterY - 8);
    ctx.lineTo(PLAYER.x + 40, FIELD.waterY + 18);
    ctx.lineTo(PLAYER.x - 40, FIELD.waterY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#caa06a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, FIELD.waterY - 8);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.minSize / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE && !world.cast) continue;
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
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`Coins ${world.money}  Bait ${world.bait}`, 20, 56);
    ctx.fillText(`Caught ${world.caught}  Worth ${world.worth}`, 20, 82);
    if (world.state === STATE_PLAY && world.cast) {
      ctx.fillText('R: reel', FIELD.width - 120, 30);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(360, 200, 720, 400);
    ctx.strokeStyle = '#7fb3d5';
    ctx.strokeRect(360, 200, 720, 400);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText(title, 400, 250);
    ctx.font = '18px monospace';
    lines.forEach((t, i) => ctx.fillText(t, 400, 300 + i * 28));
  }

  function draw(world) {
    clear();
    water();
    boat();
    if (world.cast) line(world.hookY);
    fish(world);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R', 'Shop: B', 'Eight days, one dock fee.', 'Press Enter to cast off.']);
    } else if (world.state === STATE_SHOP) {
      const items = [`Cheap Rod 0`, `Tackle Rod 40`, `Copper Rod 120`, `Worm 0`, `Minnow 8`, `Candle 20`];
      panel('SHOP — B to close', items);
    } else if (world.state === STATE_OVER) {
      panel('THE BOAT SOLD', [`Days survived: ${world.day}`, `Fish caught: ${world.caught}`, `Day worth: ${world.worth}`, 'Press P to restart.']);
    }
  }

  return { draw };
}
