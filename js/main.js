// Point d'entrée : relie le moteur d'histoire (logique testée) au DOM.
import { SCENES, START_SCENE } from './histoire.js';
import { createStoryEngine } from './story-engine.js';
import { createTypewriter } from './typewriter.js';
import { WHEEL_YEARS, indexOfYear, computeTargetRotation, travelDirection } from './wheel.js';
import { decorFor, figurantSVG, wheelSVG } from './svg.js';
import { bubbleShift } from './layout.js';
import { startSceneFrom } from './parts.js';
import { createGameState, loadGameState, hasSave } from './game-state.js';
import { menuItems, showAccueil, savedStart, readReduce, writeReduce } from './accueil.js';
import { poseFor, idlePose, spriteFor, decorImages, decorFocus } from './staging.js';
import { ZONES, SEUILS, calculerIndicateurs, estReussi, conseilDelbo, scoreEquilibreNuit } from './rendre-la-nuit.js';
import { vueNuitSVG } from './rendre-la-nuit-svg.js';
import { createParcUI } from './parc-vivant-ui.js';
import { createEnvStage } from './env-scene.js';
import { createCarnetUI } from './carnet-ui.js';
import { createMissionUI } from './mission-ui.js';
import { createMiniGamesUI } from './minijeux-ui.js';

const $ = (id) => document.getElementById(id);
const store = (() => { try { return localStorage; } catch { return null; } })(); // null si le navigateur le bloque
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || readReduce(store);
if (readReduce(store)) document.documentElement.dataset.reduce = '';
const cssMs = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const restartAnim = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

const el = {
  scene: $('scene'), decor: $('decor'), crowd: $('crowd'), year: $('year'), title: $('scene-title'),
  delbo: $('delbo'), img: $('delbo-img'), bubble: $('bubble'), bubbleText: $('bubble-text'),
  warp: $('warp'), log: $('log'), next: $('next'), travel: $('travel'), back: $('back'), choices: $('choices'),
  overlay: $('wheel-overlay'), disc: $('wheel-disc'), caption: $('wheel-caption'),
};

// ?charger=1 (bouton « Charger une partie ») : reprend la partie sauvegardée.
const loading = new URLSearchParams(location.search).has('charger') && store && hasSave(store);
const game = loading ? loadGameState(store, { startScene: START_SCENE }) : createGameState({ startScene: START_SCENE });
const startId = loading ? savedStart(game.snapshot(), SCENES, START_SCENE) : startSceneFrom(location.search, SCENES, START_SCENE);
game.nextScene(startId);
const engine = createStoryEngine(SCENES, startId, { game });
const carnet = createCarnetUI(game);
const mission = createMissionUI(game, {
  sceneId: () => engine.scene().id,
  onNew: (e) => logLine('choice', `Nouvelle énigme dans la mission de Valchat : « ${e.titre} » (bouton 🎯 Mission).`),
});
// ?objectif=0 : mini-jeux gagnés tout de suite (tests, démonstration)
const objectif = new URLSearchParams(location.search).get('objectif');
const miniGames = createMiniGamesUI({ goal: objectif === null ? null : Number(objectif) });
const parc = createParcUI({ reduced }); // mini-jeu de 2042 (partie Environnement)
const envStage = createEnvStage({ scene: el.scene, crowd: el.crowd, reduced }); // mise en scène 2042 / 2018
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
  decorKey = null;
  showDecor(scene, scene.steps?.[0]);
  el.crowd.innerHTML = (scene.crowd ?? []).map((c, i) => {
    const src = spriteFor(c.id, idlePose(c.id, tick));
    const look = src ? `<img class="sprite" alt="${c.name}" src="${src}">` : figurantSVG(i);
    return `<div class="figurant${src ? ' figurant--sprite' : ''}" data-crowd="${c.id}" data-name="${c.name}" style="left:${c.x}%">${look}</div>`;
  }).join('');
  restartAnim(el.scene, 'is-entering');
  logLine('sep', `── ${scene.year} · ${scene.title} ──`);
  if (store) game.save(store); // sauvegarde à chaque nouvelle scène (« Charger une partie »)
  setPose('default');
  envStage.enter(scene);
}

/* ---------- Décor : plusieurs images qui défilent (fondu + lent zoom), sinon décor dessiné ---------- */
// « Décor : … » dans le script met une image en avant à la bonne réplique ; le diaporama repart de là.
let slideTimer = null;
let decorKey = null;
let decorShown = null;
let lastFocus = null; // l'image demandée par la réplique précédente
function showSlide(i) {
  const imgs = el.decor.querySelectorAll('.photo');
  imgs.forEach((img, k) => img.classList.toggle('is-shown', k === i));
  decorShown = i;
  el.decor.dataset.decor = imgs[i].getAttribute('src'); // tests e2e
}
function startSlides() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    const n = el.decor.querySelectorAll('.photo').length;
    if (n > 1) showSlide((decorShown + 1) % n);
  }, SLIDE_MS);
}
function showDecor(scene, step) {
  const photos = decorImages(scene);
  const key = `${scene.id}|${photos.join()}`;
  if (key !== decorKey) {
    decorKey = key;
    lastFocus = null;
    clearInterval(slideTimer);
    if (!photos.length) { el.decor.innerHTML = decorFor(scene.theme); el.decor.dataset.decor = scene.theme; return; }
    el.decor.innerHTML = photos.map((src) => `<img class="photo" src="${src}" alt="">`).join('');
    showSlide(0);
    startSlides();
  }
  const wanted = decorFocus(step);
  if (wanted === lastFocus) return; // même « Décor : … » qu'avant : on laisse défiler
  lastFocus = wanted;
  const i = photos.indexOf(wanted);
  if (i !== -1 && i !== decorShown) { showSlide(i); startSlides(); }
}

/* ---------- Poses « au repos » : les personnages bougent sans qu'on clique ---------- */
const SLIDE_MS = 6000;
const IDLE_MS = 4500;
let tick = 0;
setInterval(() => {
  tick += 1;
  el.crowd.querySelectorAll('.figurant--sprite:not(.is-speaking) .sprite').forEach((img) => {
    img.src = spriteFor(img.parentElement.dataset.crowd, idlePose(img.parentElement.dataset.crowd, tick));
  });
  if (!el.delbo.classList.contains('is-speaking')) setPose(idlePose('delbo', tick));
}, IDLE_MS);

function clearSpeakers() {
  el.bubble.hidden = true;
  el.delbo.classList.remove('is-speaking');
  el.delbo.classList.add('is-back');
  el.crowd.querySelectorAll('.figurant').forEach((f) => {
    f.classList.remove('is-speaking');
    f.querySelector('.crowd-say')?.remove();
  });
}

function renderStep(step) {
  clearSpeakers();
  showDecor(engine.scene(), step);
  contempler(envStage.step(engine.scene(), step));
  switch (step.who) {
    case 'delbo':
    case 'thought':
      el.bubble.classList.toggle('bubble--thought', step.who === 'thought');
      el.bubbleText.textContent = step.text;
      el.bubble.hidden = false;
      restartAnim(el.bubble, 'pop');
      setPose(poseFor(step));
      el.delbo.classList.remove('is-back');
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
      const sprite = fig.querySelector('.sprite');
      if (sprite) sprite.src = spriteFor(step.crowd, poseFor(step));
      restartAnim(fig, 'is-speaking');
      break;
    }
    case 'choice':
      logLine('choice', step.text);
      showChoices(step);
      break;
    case 'game':
      logLine('narration', step.text);
      playMiniGame(step.game, step.text);
      break;
    case 'minigame':
      logLine('narration', step.text);
      if (step.id === 'parc-vivant') playParc(); // partie Environnement (?scene=environnement-2042)
      else openMinigame(); // « Jeu nuit » de la version finale
      break;
    default: // valchat, narration
      logLine(step.who, step.text, { typed: true });
  }
  updateControls();
}

/* ---------- Mini-jeux : l'histoire attend la fin du jeu ---------- */
const GAME_RESULTS = {
  course: ['Course réussie', 'Course passée'],
  vol: ['Vol réussi', 'Vol passé'],
  serpent: ['Réparation réussie', 'Réparation passée'],
};
function playMiniGame(name, text) {
  busy = true;
  updateControls();
  miniGames.play(name, text).then((r) => {
    const [ok, skipped] = GAME_RESULTS[name];
    logLine('answer', r.skipped ? `${skipped}.` : `${ok} : ${r.score} points (record ${r.best}).`);
    busy = false;
    handle(engine.next());
  }).catch((err) => { busy = false; updateControls(); console.error(err); });
}

/* ---------- Choix et retour en arrière ---------- */
function showChoices(step) {
  el.choices.innerHTML = '';
  const q = document.createElement('p');
  q.className = 'choices-q';
  q.textContent = step.text;
  el.choices.append(q);
  step.options.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--choice';
    b.textContent = `${i + 1}. ${o.label}`;
    b.addEventListener('click', () => choose(o.key));
    el.choices.append(b);
  });
}

function updateControls() {
  const choosing = engine.awaitingChoice();
  el.choices.hidden = !choosing;
  if (!choosing) el.choices.innerHTML = '';
  if (!pendingTravel) el.next.hidden = choosing;
  el.back.disabled = !engine.canGoBack() || busy;
  const v = game.variables();
  document.body.dataset.confianceConnor = v.confianceConnor;
  document.body.dataset.confianceMina = v.confianceMina;
  document.body.dataset.visionProgres = v.visionProgres;
  document.body.dataset.equilibreNuit = v.equilibreNuit;
  carnet.refresh();
  mission.refresh();
}

function choose(key) {
  if (busy || !engine.awaitingChoice()) return;
  logLine('answer', engine.step().options.find((o) => o.key === key).label);
  handle(engine.choose(key));
}

function goBack() {
  if (busy || minigameOpen || parc.isOpen() || miniGames.isOpen()) return;
  typer?.skip();
  const r = engine.back();
  if (!r) return;
  pendingTravel = null;
  el.travel.hidden = true;
  el.next.hidden = false;
  el.next.disabled = false;
  el.next.textContent = 'Continuer ▸';
  if (r.sceneChanged) enterSceneDirectly();
  logLine('sep', '◂ retour');
  renderStep(r.step);
}

/* Nouveau lieu sans passer par la roue (même année, ou retour en arrière). */
function enterSceneDirectly() {
  const scene = engine.scene();
  renderScene(scene);
  setRotation(computeTargetRotation(0, indexOfYear(scene.year), WHEEL_YEARS.length, { turns: 0 }), false);
}

function handle(r) {
  if (r.sceneChanged) enterSceneDirectly();
  if (r.type === 'step' || r.type === 'choice') renderStep(r.step);
  else if (r.type === 'travel') offerTravel(r);
  else if (r.type === 'end') { el.next.disabled = true; el.next.textContent = 'À suivre…'; updateControls(); }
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
  if (busy || pendingTravel || minigameOpen || parc.isOpen() || engine.awaitingChoice() || miniGames.isOpen()) return;
  if (typer && !typer.isDone()) { typer.skip(); return; }
  handle(engine.next());
}

function offerTravel(r) {
  pendingTravel = r;
  el.next.hidden = true;
  el.travel.textContent = `🎡 ${r.label}`;
  el.travel.hidden = false;
  el.travel.focus({ preventScroll: true });
  updateControls();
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

/* « Remous sous la Manche » : l'écran tremble un peu à l'arrivée dans une autre époque. */
let shakes = 0;
function shake() {
  shakes += 1;
  document.body.dataset.secousses = String(shakes);
  restartAnim(document.querySelector('.app'), 'is-shaking');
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
  shake();
  pendingTravel = null;
  renderScene(engine.scene());
  renderStep(engine.step());
  await wait(reduced ? 0 : 400);
  el.overlay.hidden = true;
  busy = false;
  updateControls();
  if (!el.next.hidden) el.next.focus({ preventScroll: true });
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

/* ---------- Mini-jeu « Parc vivant » (2042, partie Environnement) ---------- */
// Mission confiée par Valchat : equilibreNuit reçoit le score (0 à 4). « Passer » ne change rien.
function playParc() {
  busy = true;
  updateControls();
  parc.play().then((r) => {
    if (!r.skipped) game.setVariable('equilibreNuit', r.score);
    logLine('answer', r.skipped ? 'Mission passée.' : `Mission accomplie : équilibre ${r.score} / 4.`);
    busy = false;
    el.next.focus({ preventScroll: true });
    handle(engine.next());
  }).catch((err) => { busy = false; updateControls(); console.error(err); });
}

/* Pause de contemplation voulue par la mise en scène (partie Environnement) : « Continuer » attend. */
function contempler(ms) {
  if (!ms) return;
  busy = true;
  el.next.disabled = true;
  setTimeout(() => { busy = false; el.next.disabled = false; updateControls(); }, ms);
}

/* ---------- Mini-jeu « Rendre la nuit » (2042) ---------- */
// Remplace un choix d'éclairage A/B/C : « Valider » écrit equilibreNuit (0 à 4,
// un point par indicateur au-dessus de son seuil). « Passer » ne change rien.
const mg = {
  root: $('minigame'), form: $('mg-form'), view: $('mg-view'), gauges: $('mg-gauges'),
  hint: $('mg-hint'), skip: $('mg-skip'), done: $('mg-done'),
};
const GAUGES = [
  ['securite', '🛡️ Sécurité'], ['biodiversite', '🦋 Biodiversité'],
  ['etoiles', '✨ Étoiles visibles'], ['energie', "⚡ Économie d'énergie"],
];
let minigameOpen = false;

function lireReglages() {
  const f = mg.form.elements;
  return {
    zones: Object.fromEntries(ZONES.map((z) => [z, f[z].checked])),
    orientation: f.orientation.value,
    couleur: f.couleur.value,
    coupureNuit: f.coupureNuit.checked,
  };
}

function majMinigame() {
  const reglages = lireReglages();
  const ind = calculerIndicateurs(reglages);
  mg.view.innerHTML = vueNuitSVG(reglages, ind);
  mg.gauges.innerHTML = GAUGES.map(([k, label]) => `<li class="gauge${ind[k] >= SEUILS[k] ? ' is-ok' : ''}" data-gauge="${k}">
    <span class="gauge-label"><span>${label}</span><span>${ind[k]} / 100</span></span>
    <div class="gauge-bar" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${ind[k]}">
      <i style="width:${ind[k]}%"></i><b style="left:${SEUILS[k]}%"></b></div></li>`).join('');
  mg.hint.textContent = `Delbot : « ${conseilDelbo(ind)} »`;
  mg.done.textContent = estReussi(ind) ? 'Continuer ▸' : 'Valider ces réglages ▸';
  mg.done.classList.toggle('is-ok', estReussi(ind));
}

function openMinigame() {
  minigameOpen = true;
  mg.form.reset(); // revient à la ville de 2042 (tout allumé, blanc, vers le ciel)
  majMinigame();
  mg.root.hidden = false;
  mg.form.querySelector('input').focus({ preventScroll: true });
}

function closeMinigame({ valider }) {
  if (!minigameOpen) return;
  if (valider) game.setVariable('equilibreNuit', scoreEquilibreNuit(calculerIndicateurs(lireReglages())));
  minigameOpen = false;
  mg.root.hidden = true;
  el.next.focus({ preventScroll: true });
  advance();
}

mg.form.addEventListener('change', majMinigame);
mg.skip.addEventListener('click', () => closeMinigame({ valider: false }));
mg.done.addEventListener('click', () => closeMinigame({ valider: true }));
[mg.skip, mg.done].forEach(pressEffect);

/* ---------- Démarrage ---------- */
el.disc.innerHTML = wheelSVG(WHEEL_YEARS);
setRotation(computeTargetRotation(0, indexOfYear(engine.scene().year), WHEEL_YEARS.length, { turns: 0 }), false);

[el.next, el.travel, el.back].forEach(pressEffect);
el.next.addEventListener('click', advance);
el.back.addEventListener('click', goBack);
el.travel.addEventListener('click', doTravel);
el.scene.addEventListener('click', advance); // cliquer sur la BD avance aussi
document.addEventListener('keydown', (e) => {
  if (carnet.isOpen() && !acc.root.hidden) { if (e.key === 'Escape') carnet.close(); return; }
  if (!acc.root.hidden) { accueilKey(e); return; }
  if (miniGames.isOpen()) { miniGames.key(e); return; }
  if (minigameOpen) { if (e.key === 'Escape') closeMinigame({ valider: false }); return; } // le mini-jeu garde ses touches
  if (parc.isOpen()) { parc.key(e); return; } // le mini-jeu de 2042 garde ses touches
  if (carnet.isOpen()) { if (e.key === 'Escape') carnet.close(); return; }
  if (mission.isOpen()) { if (e.key === 'Escape') mission.close(); return; }
  if (e.target instanceof HTMLButtonElement) return; // le bouton gère déjà Entrée/Espace
  if (engine.awaitingChoice() && /^[1-9]$/.test(e.key)) {
    el.choices.querySelectorAll('button')[Number(e.key) - 1]?.click();
    return;
  }
  if (e.key === 'Backspace' || e.key === 'ArrowLeft') { e.preventDefault(); goBack(); return; }
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (pendingTravel) doTravel(); else advance();
  }
});

/* ---------- Écran d'accueil ---------- */
const acc = { root: $('accueil'), menu: $('accueil-menu'), panel: $('accueil-panneau') };
let accTimer = null;
let started = false;

function startGame() {
  if (started) return;
  started = true;
  renderScene(engine.scene());
  renderStep(engine.step());
}

function accPanel(html) {
  acc.panel.innerHTML = html;
  acc.panel.hidden = false;
}

const ACTIONS = {
  nouvelle() {
    clearInterval(accTimer);
    acc.root.hidden = true;
    startGame();
    el.next.focus({ preventScroll: true });
  },
  charger() { location.search = '?charger=1'; },
  parametres() {
    accPanel(`<h2>Paramètres</h2>
      <label><input type="checkbox" id="opt-reduce"${reduced ? ' checked' : ''}> Réduire les animations (roue, tremblement, zoom)</label>
      <label>Langue <select disabled aria-label="Langue"><option>Français</option><option>English (bientôt)</option></select></label>`);
    $('opt-reduce').addEventListener('change', (e) => {
      reduced = e.target.checked || matchMedia('(prefers-reduced-motion: reduce)').matches;
      writeReduce(store, e.target.checked);
      if (e.target.checked) document.documentElement.dataset.reduce = '';
      else delete document.documentElement.dataset.reduce;
    });
  },
  archives() { carnet.open(); },
  credits() {
    accPanel(`<h2>Crédits</h2>
      <p>« 2046 : Les archives de l'oubli », un jeu de l'équipe LYNA pour la Nuit de l'Info 2026, Université Paris Nanterre.</p>
      <p>Scénario, dialogues et illustrations : l'équipe. Les sources des archives historiques sont dans le carnet.</p>`);
  },
  quitter() {
    accPanel('<h2>À bientôt !</h2><p>Merci d\'avoir joué. Vous pouvez fermer cet onglet.</p>');
    window.close();
  },
};

function openAccueil() {
  acc.menu.innerHTML = menuItems({ hasSave: Boolean(store && hasSave(store)) }).map((m) =>
    `<button type="button" class="accueil-btn" data-menu="${m.id}"${m.disabled ? ' disabled' : ''}>`
    + `<span class="accueil-icone" aria-hidden="true">${m.icon}</span>${m.label}</button>`).join('');
  acc.root.hidden = false;
  acc.menu.querySelector('button').focus({ preventScroll: true });
  let i = 0;
  const photos = acc.root.querySelectorAll('.accueil-fond .photo');
  accTimer = setInterval(() => {
    photos[i].classList.remove('is-shown');
    i = (i + 1) % photos.length;
    photos[i].classList.add('is-shown');
  }, 7000);
}

acc.menu.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-menu]');
  if (b && !b.disabled) ACTIONS[b.dataset.menu]();
});

/** Clavier sur l'accueil : flèches haut/bas entre les boutons (Entrée les active). */
function accueilKey(e) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const btns = [...acc.menu.querySelectorAll('button:not(:disabled)')];
  const at = btns.indexOf(document.activeElement);
  const next = e.key === 'ArrowDown' ? at + 1 : at - 1 + btns.length;
  btns[next % btns.length].focus();
}

if (showAccueil(location.search)) openAccueil();
else startGame();
