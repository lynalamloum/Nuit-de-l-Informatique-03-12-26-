// Écran du mini-jeu de course : dessin sur <canvas> et commandes (Espace, toucher).
// Les règles (saut, obstacles, score) sont dans runner.js, testées à part.
import { createRunner, canSkip } from './runner.js';
import { DELBO_FRAMES, spritePixels } from './pixel-art.js';

const $ = (id) => document.getElementById(id);
const H = 200;
const narrow = () => innerWidth < 700; // téléphone : on voit moins loin, mais Delbo est plus grand
const GROUND = 172;
const SCALE = 2;
const FRAMES = Object.fromEntries(Object.entries(DELBO_FRAMES).map(([k, rows]) => [k, spritePixels(rows)]));
const MESSAGES = {
  ready: 'Appuie sur Espace (ou touche l’écran) pour courir, puis pour sauter.',
  running: '',
  over: 'Rattrapé ! Espace ou toucher pour réessayer.',
  won: 'Bravo, tu as semé Connor !',
};

/* ---------- Dessin ---------- */
function drawSky(ctx, distance) {
  const W = ctx.canvas.width;
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, '#0d1330');
  g.addColorStop(1, '#2b3a6b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // immeubles de 2046, qui défilent plus lentement que le sol
  for (let i = 0; i < 12; i++) {
    const bw = 46 + (i * 37) % 30;
    const bh = 50 + (i * 53) % 70;
    const x = ((i * 70 - distance * 0.2) % 840 + 840) % 840 - 100;
    ctx.fillStyle = '#1a2450';
    ctx.fillRect(x, GROUND - bh, bw, bh);
    ctx.fillStyle = '#6ee7ff55';
    for (let wy = GROUND - bh + 8; wy < GROUND - 8; wy += 12) {
      for (let wx = x + 6; wx < x + bw - 6; wx += 10) if ((wx + wy + i) % 3) ctx.fillRect(wx, wy, 4, 5);
    }
  }
}

function drawGround(ctx, distance) {
  const W = ctx.canvas.width;
  ctx.fillStyle = '#3d3a4a';
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, GROUND, W, 2);
  ctx.fillStyle = '#8a86a0';
  for (let x = -(distance % 40); x < W; x += 40) ctx.fillRect(x, GROUND + 12, 16, 3);
}

function drawObstacle(ctx, o) {
  const top = GROUND - o.h;
  if (o.kind === 'borne') { // borne d'identité numérique
    ctx.fillStyle = '#2d5bd7'; ctx.fillRect(o.x, top, o.w, o.h);
    ctx.fillStyle = '#6ee7ff'; ctx.fillRect(o.x + 3, top + 4, o.w - 6, 10);
  } else if (o.kind === 'robot') { // robot livreur
    ctx.fillStyle = '#b9c0cc'; ctx.fillRect(o.x, top, o.w, o.h - 6);
    ctx.fillStyle = '#6ee7ff'; ctx.fillRect(o.x + o.w - 10, top + 6, 6, 6);
    ctx.fillStyle = '#151515'; ctx.fillRect(o.x + 3, GROUND - 6, 8, 6); ctx.fillRect(o.x + o.w - 11, GROUND - 6, 8, 6);
  } else { // drone posé au sol
    ctx.fillStyle = '#4b4f5c'; ctx.fillRect(o.x + 6, top + 8, o.w - 12, o.h - 8);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(o.x + o.w / 2 - 2, top + 12, 4, 4);
    ctx.fillStyle = '#9aa0ad'; ctx.fillRect(o.x, top, 16, 3); ctx.fillRect(o.x + o.w - 16, top, 16, 3);
  }
}

function drawDelbo(ctx, s, time) {
  const p = s.player;
  const frame = p.y > 0 ? 'jump' : (s.phase === 'running' && Math.floor(time * 10) % 2 ? 'run2' : 'run1');
  const top = GROUND - 23 * SCALE - p.y;
  for (const px of FRAMES[frame]) {
    ctx.fillStyle = px.color;
    ctx.fillRect(p.x + px.x * SCALE, top + px.y * SCALE, SCALE, SCALE);
  }
}

/* ---------- Écran ---------- */
export function createRunnerUI({ goal = 500 } = {}) {
  const el = {
    root: $('runner'), title: $('runner-titre'), canvas: $('runner-canvas'), msg: $('runner-msg'),
    score: $('runner-score'), goal: $('runner-goal'), best: $('runner-best'),
    skip: $('runner-skip'), done: $('runner-done'),
  };
  const ctx = el.canvas.getContext('2d');
  let runner = null;
  let finish = null;
  let last = 0;
  let time = 0;

  function render() {
    const s = runner.state();
    drawSky(ctx, s.distance);
    drawGround(ctx, s.distance);
    s.obstacles.forEach((o) => drawObstacle(ctx, o));
    drawDelbo(ctx, s, time);
    el.root.dataset.phase = s.phase;
    el.root.dataset.jumpY = String(Math.round(s.player.y));
    el.score.textContent = String(s.score);
    el.best.textContent = String(s.best);
    el.msg.textContent = MESSAGES[s.phase];
    el.done.hidden = s.phase !== 'won';
    el.skip.hidden = !canSkip(s);
  }

  function loop(now) {
    if (!runner) return;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    time += dt;
    runner.step(dt);
    render();
    requestAnimationFrame(loop);
  }

  function press() {
    if (!runner || runner.state().phase === 'won') return;
    runner.press();
    render();
  }

  function close(skipped) {
    const s = runner.state();
    runner = null;
    el.root.hidden = true;
    finish?.({ score: s.score, best: s.best, skipped });
  }

  el.canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  el.done.addEventListener('click', () => close(false));
  el.skip.addEventListener('click', () => close(true));

  return {
    isOpen: () => runner !== null,

    /** Ouvre la course avec sa consigne ; la promesse se termine quand elle est gagnée ou passée. */
    play(text) {
      runner = createRunner({ goal });
      el.canvas.width = narrow() ? 400 : 640;
      el.title.textContent = text;
      el.goal.textContent = String(goal);
      el.root.hidden = false;
      render();
      last = performance.now();
      requestAnimationFrame(loop);
      return new Promise((resolve) => { finish = resolve; });
    },

    /** Touches pendant la course : Espace / ↑ pour courir et sauter, Entrée pour continuer après la victoire. */
    key(e) {
      if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); press(); return; }
      if (e.key === 'Enter' && !el.done.hidden) { e.preventDefault(); el.done.click(); }
    },
  };
}
