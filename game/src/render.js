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
    ctx.fillStyle = '#123a52';
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = '#2d6a8f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3d28';
    ctx.fillRect(0, FIELD.waterY - 24, 180, 24);
    ctx.fillStyle = '#7a5638';
    ctx.fillRect(20, FIELD.waterY - 60, 14, 40);
    ctx.fillRect(150, FIELD.waterY - 60, 14, 40);
  }

  function player() {
    ctx.fillStyle = '#d9c8a8';
    ctx.fillRect(640, FIELD.waterY - 44, 40, 24);
    ctx.fillStyle = '#3a5a78';
    ctx.fillRect(648, FIELD.waterY - 60, 24, 18);
    ctx.strokeStyle = '#8a6f52';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(680, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = '#cfe8f5';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size * (f.vx < 0 ? 1 : -1), f.y);
    ctx.lineTo(f.x - f.size * 1.6 * (f.vx < 0 ? 1 : -1), f.y - f.size * 0.5);
    ctx.lineTo(f.x - f.size * 1.6 * (f.vx < 0 ? 1 : -1), f.y + f.size * 0.5);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  $${world.money}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`Caught: ${world.totalCaught}  Value: $${world.totalValue}`, 20, 56);
    if (world.message) ctx.fillText(world.message, 20, 82);
  }

  function title() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', 520, 300);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R. Eight days, then the dock takes its cut.', 400, 350);
    ctx.fillText('Press Enter to fish.', 560, 390);
  }

  function shop(world) {
    ctx.fillStyle = '#0d1b28';
    ctx.fillRect(400, 200, 640, 400);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText('Shop', 560, 250);
    ctx.font = '18px monospace';
    let y = 300;
    for (const id of ['rod', 'rod2', 'rod3']) {
      const s = SHOP[id];
      ctx.fillText(`${s.name} - $${s.price} (pull x${s.pullMul})`, 440, y);
      y += 36;
    }
    y += 10;
    for (const id of ['bait', 'bait2', 'bait3']) {
      const s = SHOP[id];
      ctx.fillText(`${s.name} - $${s.price} (bite x${s.biteMul})`, 440, y);
      y += 36;
    }
    ctx.fillText(`Press U to buy the highlighted item.`, 440, 540);
  }

  function over(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '40px monospace';
    ctx.fillText('The season is done', 500, 260);
    ctx.font = '22px monospace';
    ctx.fillText(`You caught ${world.totalCaught} fish worth $${world.totalValue}.`, 460, 320);
    ctx.fillText(`The dock took $${8 * 5} in fees.`, 500, 356);
    ctx.fillText('Press N to start again.', 540, 420);
  }

  return function render(world, input) {
    clear();
    water();
    dock();
    player();
    if (world.state === STATE_PLAY) {
      line(world.hook);
      for (const f of world.fish) fish(f);
      hud(world);
    } else if (world.state === STATE_TITLE) {
      title();
    } else if (world.state === STATE_SHOP) {
      shop(world);
    } else if (world.state === STATE_OVER) {
      over(world);
    }
  };
}
