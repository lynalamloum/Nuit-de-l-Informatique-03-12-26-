// Affichage du Cyber Escape Challenge (mission de Valchat) : bouton, compteur de pièces, panneau des énigmes.
// Les règles (énigmes disponibles, bonnes réponses, pièces, aide graduée) sont dans enigmes.js, testées à part.
import { ENIGMES, REWARD, available, solve, aide } from './enigmes.js';

const $ = (id) => document.getElementById(id);

function esc(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

/** `sceneId()` donne la scène courante ; `onNew(enigme)` prévient quand une énigme apparaît. */
export function createMissionUI(game, { sceneId, onNew = () => {} }) {
  const el = {
    btn: $('mission-btn'), badge: $('mission-badge'), pieces: $('pieces'),
    panel: $('mission'), close: $('mission-close'), list: $('mission-list'),
  };
  let known = new Set(available(sceneId()).map((e) => e.id));
  const feedback = {}; // message sous chaque énigme
  const erreurs = {}; // mauvaises réponses par énigme (aide graduée)

  const solved = (id) => game.get('enigmes').includes(id);

  function body(e) {
    if (solved(e.id)) return `<p class="enigme-ok">✓ Résolue : +${REWARD} pièces</p>`;
    const msg = feedback[e.id] ? `<p class="enigme-msg">${esc(feedback[e.id])}</p>` : '';
    const niveau = aide(erreurs[e.id] ?? 0);
    const indice = `<details class="enigme-indice"${niveau === 'aucune' ? '' : ' open'}><summary>Indice</summary><p>${esc(e.indice)}</p></details>`;
    const solution = niveau === 'solution' ? `<p class="enigme-solution">Solution accompagnée : ${esc(e.solutionTexte)}</p>` : '';
    const valider = '<button type="submit" class="btn">Valider</button>';
    if (e.type === 'relier') {
      const choix = `<option value="">— choisir —</option>${e.options.map((o) => `<option value="${o.id}">${esc(o.label)}</option>`).join('')}`;
      const lignes = e.items.map((it) => `<label class="enigme-lien"><span>${esc(it.label)}</span>`
        + `<select name="${it.id}" aria-label="${esc(it.label)}">${choix}</select></label>`).join('');
      return `<form class="enigme-form enigme-form--relier">${lignes}${valider}</form>${msg}${indice}${solution}`;
    }
    return `<form class="enigme-form"><input type="text" name="reponse" autocomplete="off" aria-label="Réponse" placeholder="Votre réponse">`
      + `${valider}</form>${msg}${indice}${solution}`;
  }

  function render() {
    const open = new Set(available(sceneId()).map((e) => e.id));
    el.list.innerHTML = ENIGMES.map((e) => (open.has(e.id)
      ? `<li class="enigme enigme--ouverte${solved(e.id) ? ' enigme--resolue' : ''}" data-enigme="${e.id}">`
        + `<h3>${esc(e.titre)}</h3><p>${esc(e.question)}</p>${body(e)}</li>`
      : `<li class="enigme enigme--fermee" data-enigme="${e.id}"><h3>🔒 Énigme verrouillée</h3><p>Elle apparaîtra plus loin dans l’histoire.</p></li>`)).join('');
  }

  function answer(id, value) {
    const r = solve(game, id, value);
    if (!r.ok) erreurs[id] = (erreurs[id] ?? 0) + 1;
    feedback[id] = r.ok ? '' : 'Pas tout à fait… Relisez l’indice et réessayez.';
    refresh();
    render();
  }

  /** À appeler après chaque action : met à jour les pièces, le badge et signale les nouvelles énigmes. */
  function refresh() {
    const now = available(sceneId());
    now.filter((e) => !known.has(e.id)).forEach(onNew);
    known = new Set(now.map((e) => e.id));
    el.pieces.textContent = String(game.get('pieces'));
    const todo = now.filter((e) => !solved(e.id)).length;
    el.badge.textContent = String(todo);
    el.badge.hidden = todo === 0;
    if (!el.panel.hidden) render();
  }

  function open() {
    render();
    el.panel.hidden = false;
    el.close.focus({ preventScroll: true });
  }
  function close() {
    el.panel.hidden = true;
    el.btn.focus({ preventScroll: true });
  }

  el.btn.addEventListener('click', (e) => { e.stopPropagation(); open(); });
  el.close.addEventListener('click', close);
  el.panel.addEventListener('click', (e) => { if (e.target === el.panel) close(); });
  el.panel.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const id = form.closest('[data-enigme]').dataset.enigme;
    const value = form.elements.reponse ? form.elements.reponse.value : Object.fromEntries(new FormData(form));
    answer(id, value);
  });

  return { refresh, open, close, isOpen: () => !el.panel.hidden };
}
