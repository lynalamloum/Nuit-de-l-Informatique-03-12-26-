// Dessin du serpent de Margaret sur un <canvas> (règles dans js/snake.js).
// Écran de la borne d'archives : grille, câble, fragments de mémoire.
import { SNAKE } from './snake.js';
import { MARGARET_HEAD, spritePixels } from './pixel-art.js';

export const CELL = 24;
const HEAD = spritePixels(MARGARET_HEAD);

function drawScreen(ctx) {
  ctx.fillStyle = '#071510';
  ctx.fillRect(0, 0, SNAKE.cols * CELL, SNAKE.rows * CELL);
  ctx.fillStyle = '#12301f';
  for (let x = 0; x <= SNAKE.cols; x++) ctx.fillRect(x * CELL, 0, 1, SNAKE.rows * CELL);
  for (let y = 0; y <= SNAKE.rows; y++) ctx.fillRect(0, y * CELL, SNAKE.cols * CELL, 1);
}

/** Fragment de mémoire : petite disquette dorée qui clignote doucement. */
function drawFragment(ctx, f, time) {
  const x = f.x * CELL + 4;
  const y = f.y * CELL + 4;
  ctx.fillStyle = Math.floor(time * 3) % 2 ? '#ffd166' : '#f4b942';
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = '#2b1d00';
  ctx.fillRect(x + 4, y + 2, 8, 5);
  ctx.fillStyle = '#fffbe6';
  ctx.fillRect(x + 3, y + 10, 10, 4);
}

function drawCable(ctx, body) {
  body.slice(1).forEach((c) => {
    ctx.fillStyle = '#3b2a26'; // gaine couleur du gilet de Margaret
    ctx.fillRect(c.x * CELL + 3, c.y * CELL + 3, CELL - 6, CELL - 6);
    ctx.fillStyle = '#6ee7ff'; // âme du câble
    ctx.fillRect(c.x * CELL + 9, c.y * CELL + 9, CELL - 18, CELL - 18);
  });
  const h = body[0];
  for (const px of HEAD) {
    ctx.fillStyle = px.color;
    ctx.fillRect(h.x * CELL + px.x * 2, h.y * CELL + px.y * 2, 2, 2);
  }
}

/** Dessine une image du serpent. */
export function drawSerpent(ctx, s, time) {
  drawScreen(ctx);
  if (s.phase !== 'won') drawFragment(ctx, s.food, time);
  drawCable(ctx, s.body);
}
