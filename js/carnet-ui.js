// Affichage du carnet (bouton, badge, notifications, frise, pages, musée).
// Toute la logique (tri, statuts, textes des notifications) est dans carnet.js, testée à part.
import { PAGES, frise, projections, fiches, genre, notificationsFor, unreadCount, readNotice, museum } from './carnet.js';
import { resultatsNuit } from './archives-environnement.js';

const $ = (id) => document.getElementById(id);
const byId = new Map(PAGES.map((p) => [p.id, p]));
const TOAST_MS = 7000;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const parDate = (ids) => ids.map((id) => byId.get(id)).sort((a, b) => a.date.localeCompare(b.date));
const STATUT = { nouvelle: 'Nouvelle', lue: 'Lue', inconnue: '?' };
// Bandeau en tête de page : faits réels, science vérifiée et fiction ne se confondent jamais.
const BANDEAU = {
  fait: '📜 Fait historique vérifié — sources en bas de page.',
  science: '🔬 Connaissances scientifiques — résultats publiés, sources en bas de page.',
  fiction: '🎭 Fiction — ce monde est inventé pour le jeu, il ne décrit pas des faits réels.',
};

function esc(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

/** Relie le carnet à l'état de la partie. `onOpenChange(ouvert)` prévient main.js. */
export function createCarnetUI(game, { onOpenChange = () => {} } = {}) {
  const el = {
    btn: $('carnet-btn'), badge: $('carnet-badge'), toasts: $('toasts'), panel: $('carnet'),
    close: $('carnet-close'), frise: $('carnet-frise'), projections: $('carnet-projections'), sciences: $('carnet-sciences'),
    musee: $('carnet-musee'), page: $('carnet-page'),
  };
  const archives = () => game.variables().archives;
  const lues = () => game.variables().pagesLues;
  let known = [...archives()];

  function toast(text, type) {
    const t = document.createElement('div');
    t.className = `toast toast--${type}`;
    t.textContent = text;
    t.addEventListener('click', open);
    el.toasts.append(t);
    setTimeout(() => t.remove(), TOAST_MS);
  }

  const item = (p) => (p.statut === 'inconnue'
    ? `<li><span class="page page--inconnue" data-page="${p.id}" data-annee="${p.annee}"><b>${p.annee}</b> ${esc(p.titre)}</span></li>`
    : `<li><button type="button" class="page page--${p.statut} page--${genre(p)}" data-page="${p.id}" data-annee="${p.annee}">`
      + `<b>${p.annee}</b> ${esc(p.titre)} <i>${STATUT[p.statut]}</i></button></li>`);

  function renderIndex() {
    el.frise.innerHTML = frise(archives(), lues()).map(item).join('');
    const proj = projections(archives(), lues());
    el.projections.innerHTML = proj.length ? proj.map(item).join('') : '<li class="vide">Aucune page.</li>';
    if (el.sciences) {
      const sci = fiches(archives(), lues());
      el.sciences.innerHTML = sci.length ? sci.map(item).join('') : '<li class="vide">Aucune fiche.</li>';
    }
    el.musee.innerHTML = museum(archives()).map((s) => `<section class="salle" data-salle="${esc(s.nom)}"><h4>${esc(s.nom)}</h4>`
      + (s.archives.length
        ? `<ul>${parDate(s.archives).map((p) => `<li>${p.annee} · ${esc(cap(p.titre))}</li>`).join('')}</ul>`
        : '<p class="vide">Salle encore vide.</p>')
      + '</section>').join('');
  }

  function renderPage(id) {
    const p = byId.get(id);
    const para = (label, text) => (text ? `<h4>${label}</h4><p>${esc(text)}</p>` : '');
    el.page.dataset.genre = genre(p);
    el.page.innerHTML = `<p class="page-bandeau page-bandeau--${genre(p)}">${BANDEAU[genre(p)]}</p>`
      + `<p class="page-date">${esc(p.dateLongue)} · ${esc(p.nature)}</p>`
      + `<h3>${esc(cap(p.titre))}</h3>`
      + `<p>${esc(p.resume)}</p>`
      + (p.sections ?? []).map(([titre, texte]) => para(titre, texte)).join('')
      + (p.resultats ? resultats() : '')
      + para('Pourquoi cette archive compte', p.pourquoi)
      + para('Nuance', p.nuance)
      + para('Question', p.question)
      + (p.sources.length ? `<h4>Sources</h4><ul>${p.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '')
      + (p.salle ? `<p class="page-salle">Salle du musée : ${esc(p.salle)}</p>` : '');
  }

  // Bilan de la mission « Parc vivant » du joueur (page P01)
  function resultats() {
    const lignes = resultatsNuit(game.variables().objectifsNuit);
    if (!lignes) return '<h4>Ta mission</h4><p>Mission passée ou pas encore jouée : accomplis-la en 2042 et ton bilan apparaîtra ici.</p>';
    const n = lignes.filter((l) => l.ok).length;
    return `<h4>Ta mission</h4><p>Équilibre trouvé : ${n} / 4.</p><ul class="page-bilan">`
      + lignes.map((l) => `<li class="${l.ok ? 'is-ok' : 'is-ko'}">${l.ok ? '✓' : '✗'} ${esc(l.nom)}</li>`).join('') + '</ul>';
  }

  function read(id) {
    renderPage(id);
    if (game.markRead(id)) toast(readNotice(id), 'lue');
    refresh();
    el.page.scrollIntoView({ block: 'start' }); // téléphone : la page est sous la frise
  }

  function open() {
    renderIndex();
    el.panel.hidden = false;
    onOpenChange(true);
    el.close.focus({ preventScroll: true });
  }
  function close() {
    el.panel.hidden = true;
    onOpenChange(false);
    el.btn.focus({ preventScroll: true });
  }

  /** À appeler après chaque action : notifie les nouvelles pages et met le badge à jour. */
  function refresh() {
    const now = archives();
    now.filter((id) => !known.includes(id)).forEach((id) => {
      const avant = now.slice(0, now.indexOf(id));
      notificationsFor(id, avant).forEach((n) => toast(n.text, n.type));
    });
    known = [...now];
    const n = unreadCount(now, lues());
    el.badge.textContent = String(n);
    el.badge.hidden = n === 0;
    if (!el.panel.hidden) renderIndex();
  }

  el.btn.addEventListener('click', (e) => { e.stopPropagation(); open(); });
  el.close.addEventListener('click', close);
  el.panel.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-page]');
    if (b) read(b.dataset.page);
    else if (e.target === el.panel) close();
  });
  el.toasts.addEventListener('click', (e) => e.stopPropagation());

  return { refresh, open, close, isOpen: () => !el.panel.hidden };
}
