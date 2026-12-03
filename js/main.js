// Point d'entrée : relie le moteur d'histoire (logique testée) au DOM.
import { SCENES, START_SCENE } from './story-data.js';
import { createStoryEngine } from './story-engine.js';
import { createTypewriter } from './typewriter.js';
import { WHEEL_YEARS, indexOfYear, computeTargetRotation, travelDirection } from './wheel.js';
import { decorFor, figurantSVG, wheelSVG } from './svg.js';
import { bubbleShift } from './layout.js';
import { startSceneFrom } from './parts.js';

const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssMs = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const restartAnim = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

const el = {
  scene: $('scene'), decor: $('decor'), crowd: $('crowd'), year: $('year'), title: $('scene-title'),
  delbo: $('delbo'), img: $('delbo-img'), bubble: $('bubble'), bubbleText: $('bubble-text'),
  warp: $('warp'), log: $('log'), next: $('next'), travel: $('travel'),
  overlay: $('wheel-overlay'), disc: $('wheel-disc'), caption: $('wheel-caption'),
};

const engine = createStoryEngine(SCENES, startSceneFrom(location.search, SCENES, START_SCENE));
let typer = null;
let busy = false;
let pendingTravel = null;
let rotation = 0;

/* ---------- Delbo : image selon la pose (repli sur default.png) ---------- */
const missingPoses = new Set();
function setPose(pose = 'default') {
  const wanted = missingPoses.has(pose) ? 'default' : pose;
  if (el.delbo.dataset.pose === wanted) return;
  el.delbo.dataset.pose = wanted;
  el.img.onload = () => el.delbo.classList.remove('is-placeholder');
  el.img.onerror = () => {
    if (wanted !== 'default') { missingPoses.add(wanted); el.delbo.dataset.pose = ''; setPose('default'); }
    else el.delbo.classList.add('is-placeholder');
  };
  el.img.src = `assets/delbo/${wanted}.png`;
}

/* ---------- Terminal ---------- */
function logLine(kind, text, { typed = false } = {}) {
  const p = document.createElement('p');
  p.className = `line line--${kind}`;
  el.log.append(p);
  const scroll = () => { el.log.scrollTop = el.log.scrollHeight; };
  if (!typed || reduced) { p.textContent = text; scroll(); return; }
  p.classList.add('is-typing');
  typer = createTypewriter(text, {
    speed: reduced ? 0 : 18,
    onUpdate: (t) => { p.textContent = t; scroll(); },
    onDone: () => { p.classList.remove('is-typing'); typer = null; },
  });
}

/* ---------- Scène ---------- */
function renderScene(scene) {
  document.body.dataset.year = String(scene.year);
  el.year.textContent = scene.year;
  restartAnim(el.year, 'bump');
  el.title.textContent = scene.title;
  el.decor.innerHTML = decorFor(scene.theme);
  el.crowd.innerHTML = (scene.crowd ?? []).map((c, i) =>
    `<div class="figurant" data-crowd="${c.id}" data-name="${c.name}" style="left:${c.x}%">${figurantSVG(i)}</div>`).join('');
  restartAnim(el.scene, 'is-entering');
  logLine('sep', `── ${scene.year} · ${scene.title} ──`);
  setPose('default');
}

function clearSpeakers() {
  el.bubble.hidden = true;
  el.delbo.classList.remove('is-speaking');
  el.crowd.querySelectorAll('.figurant').forEach((f) => {
    f.classList.remove('is-speaking');
    f.querySelector('.crowd-say')?.remove();
  });
}

function renderStep(step) {
  clearSpeakers();
  switch (step.who) {
    case 'delbo':
    case 'thought':
      el.bubble.classList.toggle('bubble--thought', step.who === 'thought');
      el.bubbleText.textContent = step.text;
      el.bubble.hidden = false;
      restartAnim(el.bubble, 'pop');
      setPose(step.pose ?? 'default');
      restartAnim(el.delbo, 'is-speaking');
      break;
    case 'crowd': {
      const fig = el.crowd.querySelector(`[data-crowd="${step.crowd}"]`);
      const say = document.createElement('div');
      say.className = 'crowd-say';
      say.innerHTML = `<b></b><span></span>`;
      say.querySelector('b').textContent = fig.dataset.name;
      say.querySelector('span').textContent = step.text;
      fig.append(say);
      fitCrowdBubble(fig, say);
      restartAnim(fig, 'is-speaking');
      break;
    }
    default: // valchat, narration
      logLine(step.who, step.text, { typed: true });
  }
}

/* Recadre la bulle d'un figurant pour qu'elle ne sorte pas de la scène.
   fig.offsetLeft = centre du figurant (il est centré via « translate », ignoré par offsetLeft). */
const BUBBLE_MARGIN = 8;
function fitCrowdBubble(fig, say) {
  say.style.marginLeft = '0px';
  const shift = bubbleShift(fig.offsetLeft, say.offsetWidth, el.crowd.clientWidth, BUBBLE_MARGIN);
  say.style.marginLeft = `${shift}px`;
}
addEventListener('resize', () => {
  el.crowd.querySelectorAll('.crowd-say').forEach((say) => fitCrowdBubble(say.parentElement, say));
});

/* ---------- Avancer dans le dialogue ---------- */
function advance() {
  if (busy || pendingTravel) return;
  if (typer && !typer.isDone()) { typer.skip(); return; }
  const r = engine.next();
  if (r.type === 'step') renderStep(r.step);
  else if (r.type === 'travel') offerTravel(r);
  else if (r.type === 'end') { el.next.disabled = true; el.next.textContent = 'À suivre…'; }
}

function offerTravel(r) {
  pendingTravel = r;
  el.next.hidden = true;
  el.travel.textContent = `🎡 ${r.label}`;
  el.travel.hidden = false;
  el.travel.focus({ preventScroll: true });
}

/* ---------- La roue ---------- */
function setRotation(deg, animate) {
  if (!animate) el.disc.style.transition = 'none';
  el.disc.style.transform = `rotate(${deg}deg)`;
  el.disc.dataset.rotation = String(deg);
  if (!animate) { void el.disc.offsetWidth; el.disc.style.transition = ''; }
  rotation = deg;
}

function afterTransition(node, ms) {
  return new Promise((resolve) => {
    let done = false;
    const end = () => { if (done) return; done = true; node.removeEventListener('transitionend', end); resolve(); };
    node.addEventListener('transitionend', end);
    setTimeout(end, ms + 150);
  });
}

async function doTravel() {
  if (!pendingTravel || busy) return;
  busy = true;
  const r = pendingTravel;
  el.travel.hidden = true;

  el.overlay.hidden = false;
  el.overlay.classList.remove('is-leaving');
  el.caption.textContent = `${r.from} → ${r.to}`;
  el.disc.querySelectorAll('.seg').forEach((s) => s.classList.toggle('is-target', false));
  await wait(reduced ? 0 : 450); // laisse la roue apparaître

  const target = computeTargetRotation(rotation, indexOfYear(r.to), WHEEL_YEARS.length, {
    turns: 3, direction: travelDirection(r.from, r.to),
  });
  const wheel = el.overlay.querySelector('.wheel');
  wheel.classList.add('is-spinning');
  setRotation(target, true);
  await afterTransition(el.disc, cssMs('--spin-ms'));
  wheel.classList.remove('is-spinning');
  el.disc.querySelector(`.seg[data-year="${r.to}"]`)?.classList.add('is-target');
  await wait(reduced ? 0 : 900);

  el.overlay.classList.add('is-leaving');
  restartAnim(el.warp, 'is-on');
  engine.travel();
  pendingTravel = null;
  renderScene(engine.scene());
  renderStep(engine.step());
  await wait(reduced ? 0 : 400);
  el.overlay.hidden = true;
  el.next.hidden = false;
  el.next.focus({ preventScroll: true });
  busy = false;
}

/* ---------- Effet d'appui sur les boutons ---------- */
function pressEffect(btn) {
  btn.addEventListener('pointerdown', (e) => {
    const b = btn.getBoundingClientRect();
    btn.style.setProperty('--rx', `${e.clientX - b.left}px`);
    btn.style.setProperty('--ry', `${e.clientY - b.top}px`);
    restartAnim(btn, 'is-pressed');
  });
  btn.addEventListener('animationend', (e) => { if (e.animationName === 'ripple') btn.classList.remove('is-pressed'); });
}

/* ---------- Démarrage ---------- */
el.disc.innerHTML = wheelSVG(WHEEL_YEARS);
setRotation(computeTargetRotation(0, indexOfYear(engine.scene().year), WHEEL_YEARS.length, { turns: 0 }), false);

[el.next, el.travel].forEach(pressEffect);
el.next.addEventListener('click', advance);
el.travel.addEventListener('click', doTravel);
el.scene.addEventListener('click', advance); // cliquer sur la BD avance aussi
document.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLButtonElement) return; // le bouton gère déjà Entrée/Espace
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (pendingTravel) doTravel(); else advance();
  }
});

renderScene(engine.scene());
renderStep(engine.step());
