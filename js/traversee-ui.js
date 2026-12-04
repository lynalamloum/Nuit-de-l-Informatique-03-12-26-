// Affichage de la traversée sous la Manche (défi Eurotunnel). Les événements, les libellés
// FR/EN et le défi bilingue sont dans eurotunnel.js, testés à part.
import { EVENEMENTS, etatApres, texte, QUIZ, verifierQuiz, PIECES_QUIZ } from './eurotunnel.js';

const $ = (id) => document.getElementById(id);

/** `secouer()` fait trembler l'écran ; `onPieces()` met à jour le compteur ; `onFin()` reprend l'histoire. */
export function createTraverseeUI(game, { secouer = () => {}, onPieces = () => {}, onFin = () => {} }) {
  const el = {
    root: $('traversee'), steps: $('tr-steps'), emoji: $('tr-emoji'), title: $('tr-event-title'),
    text: $('tr-event-text'), quiz: $('tr-quiz'), next: $('tr-next'),
  };
  const root = document.documentElement;
  let index = -1;
  let gagnees = new Set(); // une pièce par bonne réponse, une seule fois par traversée

  function langue(l) {
    root.lang = l;
    root.dataset.langue = l;
    document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = texte(l, n.dataset.i18n); });
  }

  function montrer(i) {
    index = i;
    const ev = EVENEMENTS[i];
    const etat = etatApres(i);
    if (etat.sombre) root.dataset.tunnel = ''; else delete root.dataset.tunnel;
    langue(etat.langue);
    if (etat.secousse) secouer();
    el.root.dataset.evenement = ev.id;
    el.steps.innerHTML = EVENEMENTS.map((e, k) => `<li class="${k < i ? 'is-done' : k === i ? 'is-current' : ''}"`
      + ` title="${e.titre[etat.langue]}">${e.emoji}</li>`).join('');
    el.emoji.textContent = ev.emoji;
    el.title.textContent = ev.titre[etat.langue];
    el.text.textContent = ev.texte[etat.langue];
    el.quiz.hidden = ev.id !== 'pause';
    if (ev.id === 'pause') afficherQuiz();
    el.next.textContent = texte(etat.langue, i === EVENEMENTS.length - 1 ? 'tr-end' : 'tr-next');
    el.next.focus({ preventScroll: true });
  }

  function afficherQuiz() {
    el.quiz.innerHTML = QUIZ.map((q) => `<label class="tr-q" data-q="${q.id}"><span>${q.question}</span>`
      + `<input type="text" name="${q.id}" autocomplete="off" lang="en" aria-label="${q.question}"><b class="tr-res"></b></label>`).join('')
      + `<button type="submit" class="btn" data-i18n="tr-check">${texte('fr', 'tr-check')}</button><p class="tr-score" aria-live="polite"></p>`;
  }

  el.quiz.addEventListener('submit', (e) => {
    e.preventDefault();
    let bonnes = 0;
    for (const q of QUIZ) {
      const ok = verifierQuiz(q, el.quiz.elements[q.id].value);
      const res = el.quiz.querySelector(`[data-q="${q.id}"] .tr-res`);
      res.textContent = ok ? '✓' : `✗ (${q.solution})`;
      res.className = `tr-res ${ok ? 'is-ok' : 'is-ko'}`;
      if (ok) {
        bonnes += 1;
        if (!gagnees.has(q.id)) { gagnees.add(q.id); game.addVariable('pieces', PIECES_QUIZ); }
      }
    }
    el.quiz.querySelector('.tr-score').textContent = `${bonnes} / ${QUIZ.length} : `
      + (bonnes === QUIZ.length ? 'bravo, Malala serait fière de vous !' : 'Delbot : « Pas grave, on apprend en se trompant. »');
    onPieces();
  });

  function fermer() {
    if (index < 0) return;
    index = -1;
    delete root.dataset.tunnel;
    langue('fr');
    el.root.hidden = true;
    onFin();
  }

  el.next.addEventListener('click', () => (index >= EVENEMENTS.length - 1 ? fermer() : montrer(index + 1)));

  return {
    open() { gagnees = new Set(); el.root.hidden = false; montrer(0); },
    close: fermer,
    isOpen: () => index >= 0,
  };
}
