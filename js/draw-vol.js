// Dessin du vol de Valentin sur un <canvas> (règles dans js/flyer.js).
import { FLYER } from './flyer.js';
import { VALENTIN_FLY, spritePixels } from './pixel-art.js';

const SCALE = 2;
const VALENTIN = spritePixels(VALENTIN_FLY);

function drawTunnel(ctx, distance, time) {
  const g = ctx.createLinearGradient(0, 0, 0, FLYER.height);
  g.addColorStop(0, '#1b0f3a');
  g.addColorStop(1, '#3a1d5c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FLYER.width, FLYER.height);
  // étoiles du tunnel temporel, qui défilent
  for (let i = 0; i < 40; i++) {
    const x = ((i * 97 - distance * (0.3 + (i % 3) * 0.2)) % FLYER.width + FLYER.width) % FLYER.width;
    const y = (i * 53) % FLYER.height;
    ctx.fillStyle = i % 4 ? '#ffffff55' : '#6ee7ffaa';
    ctx.fillRect(x, y, i % 5 ? 2 : 3, 2);
  }
  ctx.fillStyle = `rgba(255, 209, 102, ${0.15 + 0.1 * Math.sin(time * 4)})`;
  ctx.fillRect(0, 0, FLYER.width, 3);
  ctx.fillRect(0, FLYER.height - 3, FLYER.width, 3);
}

/** Porte temporelle : deux colonnes lumineuses, le passage entre elles. */
function drawGate(ctx, gate) {
  const top = gate.gapY - FLYER.gap / 2;
  const bottom = gate.gapY + FLYER.gap / 2;
  for (const [y, h] of [[0, top], [bottom, FLYER.height - bottom]]) {
    ctx.fillStyle = '#24476b';
    ctx.fillRect(gate.x, y, FLYER.gateWidth, h);
    ctx.fillStyle = '#6ee7ff';
    ctx.fillRect(gate.x + 6, y, 4, h);
    ctx.fillRect(gate.x + FLYER.gateWidth - 10, y, 4, h);
  }
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(gate.x - 4, top - 8, FLYER.gateWidth + 8, 8);
  ctx.fillRect(gate.x - 4, bottom, FLYER.gateWidth + 8, 8);
}

function drawValentin(ctx, p, time, flying) {
  const left = p.x - 8 * SCALE;
  const top = p.y - 8 * SCALE;
  if (flying) { // flamme du réacteur, qui vacille
    const f = Math.floor(time * 12) % 2 ? 10 : 6;
    ctx.fillStyle = '#ff7a1a';
    ctx.fillRect(left - f + 2, top + 11 * SCALE, f, 6);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(left - f / 2 + 2, top + 11 * SCALE + 1, f / 2, 4);
  }
  for (const px of VALENTIN) {
    ctx.fillStyle = px.color;
    ctx.fillRect(left + px.x * SCALE, top + px.y * SCALE, SCALE, SCALE);
  }
}

/** Dessine une image du vol. */
export function drawVol(ctx, s, time) {
  drawTunnel(ctx, s.distance, time);
  s.gates.forEach((g) => drawGate(ctx, g));
  drawValentin(ctx, s.player, time, s.phase === 'running');
}
