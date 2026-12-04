// Écran commun des mini-jeux : course (Delbo), vol (Valentin), serpent (Margaret).
// Les règles sont dans runner.js, flyer.js et snake.js (testées) ; le dessin dans draw-*.js.
import { createRunner } from './runner.js';
import { createFlyer, FLYER } from './flyer.js';
import { createSnake, SNAKE } from './snake.js';
import { canSkip } from './rng.js';
import { drawCourse } from './draw-course.js';
import { drawVol } from './draw-vol.js';
import { drawSerpent, CELL } from './draw-serpent.js';

const $ = (id) => document.getElementById(id);
const narrow = () => innerWidth < 700; // téléphone : la course montre moins loin, Delbo est plus grand

const KINDS = {
  course: {
    create: createRunner, goal: 500, draw: drawCourse, size: () => [narrow() ? 400 : 640, 200],
    ready: 'Appuie sur Espace (ou touche l’écran) pour courir, puis pour sauter.',
    over: 'Rattrapé ! Espace ou toucher pour réessayer.',
    won: 'Bravo, tu as semé Connor !',
  },
  vol: {
    create: createFlyer, goal: 10, draw: drawVol, size: () => [FLYER.width, FLYER.height],
    ready: 'Appuie sur Espace (ou touche l’écran) pour décoller, puis pour remonter.',
    over: 'Valentin a touché le bord du tunnel ! Espace ou toucher pour réessayer.',
    won: 'Bravo, Delbo est de retour en 2026 !',
  },
  serpent: {
    create: createSnake, goal: 12, draw: drawSerpent, size: () => [SNAKE.cols * CELL, SNAKE.rows * CELL], pad: true,
    ready: 'Flèches, ZQSD ou glisse le doigt pour guider le câble ; Espace pour commencer.',
    over: 'Court-circuit ! Espace (ou touche l’écran) pour réessayer.',
    won: 'La borne redémarre : « Dépôt mémoriel — accès partiel ».',
  },
};

const KEY_DIRS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  z: 'up', w: 'up', s: 'down', q: 'left', a: 'left', d: 'right',
};
const SWIPE = 24; // px : en dessous, c'est un simple toucher

/** `goal` : objectif imposé à tous les jeux (?objectif=… pour tester), sinon celui de chaque jeu. */
export function createMiniGamesUI({ goal: forcedGoal = null } = {}) {
  const el = {
    root: $('runner'), title: $('runner-titre'), canvas: $('runner-canvas'), msg: $('runner-msg'),
    score: $('runner-score'), goal: $('runner-goal'), best: $('runner-best'),
    skip: $('runner-skip'), done: $('runner-done'), pad: $('runner-pad'),
  };
  const ctx = el.canvas.getContext('2d');
  let kind = null;
  let game = null;
  let finish = null;
  let last = 0;
  let time = 0;
  let swipe = null;
  let lockedUntil = 0; // après une chute, une petite pause : on ne relance pas sans le vouloir
  let lastPhase = null;

  function render() {
    const s = game.state();
    if (s.phase === 'over' && lastPhase !== 'over') lockedUntil = performance.now() + 600;
    lastPhase = s.phase;
    kind.draw(ctx, s, time);
    el.root.dataset.phase = s.phase;
    if (el.root.dataset.game === 'course') el.root.dataset.jumpY = String(Math.round(s.player.y)); // tests e2e
    el.score.textContent = String(s.score);
    el.best.textContent = String(s.best);
    el.msg.textContent = s.phase === 'running' ? '' : kind[s.phase];
    el.done.hidden = s.phase !== 'won';
    el.skip.hidden = !canSkip(s);
  }

  function loop(now) {
    if (!game) return;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    time += dt;
    game.step(dt);
    render();
    requestAnimationFrame(loop);
  }

  const act = (fn) => {
    if (!game) return;
    const { phase } = game.state();
    if (phase === 'won' || (phase === 'over' && performance.now() < lockedUntil)) return;
    fn();
    render();
  };
  const press = () => act(() => game.press());
  const turn = (dir) => act(() => (game.turn ? game.turn(dir) : game.press()));

  function close(skipped) {
    const s = game.state();
    game = null;
    el.root.hidden = true;
    finish?.({ score: s.score, best: s.best, skipped });
  }

  el.canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (kind?.pad) swipe = { x: e.clientX, y: e.clientY };
    else press();
  });
  el.canvas.addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) { press(); return; }
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 'right' : 'left');
    else turn(dy > 0 ? 'down' : 'up');
  });
  el.pad.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-dir]');
    if (b) turn(b.dataset.dir);
  });
  el.done.addEventListener('click', () => close(false));
  el.skip.addEventListener('click', () => close(true));

  return {
    isOpen: () => game !== null,

    /** Ouvre le mini-jeu `name` avec sa consigne ; la promesse se termine quand il est gagné ou passé. */
    play(name, text) {
      kind = KINDS[name];
      const goal = forcedGoal ?? kind.goal;
      game = kind.create({ goal });
      lastPhase = null;
      [el.canvas.width, el.canvas.height] = kind.size();
      el.canvas.style.setProperty('--ratio', String(el.canvas.width / el.canvas.height));
      el.root.dataset.game = name;
      el.title.textContent = text;
      el.goal.textContent = String(goal);
      el.pad.hidden = !kind.pad;
      el.root.hidden = false;
      render();
      last = performance.now();
      requestAnimationFrame(loop);
      return new Promise((resolve) => { finish = resolve; });
    },

    /** Clavier pendant un mini-jeu. Entrée continue l'histoire après une victoire. */
    key(e) {
      const dir = KEY_DIRS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (kind.pad && dir) { e.preventDefault(); turn(dir); return; }
      if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); press(); return; }
      if (e.key === 'Enter' && !el.done.hidden) { e.preventDefault(); el.done.click(); }
    },
  };
}
