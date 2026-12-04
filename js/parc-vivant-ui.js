// Écran du mini-jeu « Parc vivant » (2042). Règles : parc-vivant.js ; dessin : parc-vivant-svg.js.
// Même interface que les autres mini-jeux : play() renvoie une promesse, isOpen(), key(e).
// On agit directement sur le paysage : des sphères lumineuses signalent ce qui peut être manipulé.
import {
  LAMPES, FENETRES, ETOILES, ZONES, LIENS, ANGLE_BON, ENSEIGNE_BARRAGE, creerParc, tournerLampe, basculerLampe, reglerEnseigne,
  basculerFenetre, relier, liensActifs, corridor, eclaireChemin, constellationVisible, relierEtoiles, pollution,
  bilan, scoreParc, conseil, conseilBilan,
} from './parc-vivant.js';
import { parcSVG, conePath, angleVers, flaque, pivot, passantPos, LAMPE_X, VARIATEUR } from './parc-vivant-svg.js';

const $ = (id) => document.getElementById(id);
const PAS = 10; // degrés (ou % du variateur) par touche fléchée
const PASSANT_MS = 11000; // un piéton traverse le parc
const PASSANT_PAUSE = 2500;
const NOMS = { allume: 'allumé', detecteur: 'détecteur de présence', eteint: 'éteint' };
const OBSTACLES = { l1: 'le lampadaire 1', l2: 'le lampadaire 2', l3: 'le lampadaire 3', enseigne: 'l’enseigne' };
const ICONES_ZONE = { A: '🌳', B: '💧', C: '🌿' };
// Zones voisines (reliables directement), d'après les liens du corridor
const VOISINS = Object.fromEntries(Object.keys(ZONES).map((z) => [z,
  Object.keys(LIENS).filter((c) => c.split('-').includes(z)).map((c) => c.split('-').find((x) => x !== z))]));
const nomsZones = (ids) => ids.map((z) => `${ICONES_ZONE[z]} ${ZONES[z].toLowerCase()}`).join(' ou ');
const OBJECTIFS = [
  ['securite', '🚶', 'Chemin sûr'], ['biodiversite', '🦋', 'Corridor'], ['ciel', '✨', 'Ciel noir'], ['energie', '⚡', 'Énergie'],
];

export function createParcUI({ reduced = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
  const el = {
    root: $('parc'), vue: $('parc-vue'), conseil: $('parc-conseil'), objectifs: $('parc-objectifs'),
    skip: $('parc-skip'), fin: $('parc-fin'), finObjectifs: $('parc-fin-objectifs'), finTexte: $('parc-fin-texte'), done: $('parc-done'),
  };
  let s = null;
  let cible = null;
  let choixZone = null;
  let choixEtoile = null;
  let finish = null;
  let message = null; // retour d'action, prioritaire sur le conseil pendant quelques secondes
  let messageTimer = null;
  let raf = null;
  let t0 = 0;
  let svg = null;
  let drag = null;
  let voyage = null; // animation du hérisson voyageur

  const q = (sel) => svg.querySelector(sel);
  const qa = (sel) => svg.querySelectorAll(sel);

  function dire(texte, ms = 4500) {
    message = texte;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => { message = null; render(); }, ms);
    render();
  }

  /* ---------- Rendu : on change des attributs, le dessin reste en place ---------- */
  function renderLampe(id) {
    const l = s.lampes[id];
    const g = q(`.pv-lampe[data-lampe="${id}"]`);
    const p = pivot(id);
    g.dataset.mode = l.mode;
    g.classList.toggle('is-ciel', l.angle > 60);
    g.classList.toggle('is-bon', eclaireChemin(l) && l.angle <= ANGLE_BON);
    g.querySelector('.pv-tete').setAttribute('transform', `rotate(${-l.angle} ${p.x} ${p.y})`);
    g.querySelector('.pv-cone').setAttribute('d', conePath(id, l.angle));
    const fl = flaque(id, l.angle);
    const tache = g.querySelector('.pv-flaque');
    if (fl) { tache.setAttribute('cx', fl.x.toFixed(0)); tache.style.setProperty('--force', String(1 - l.angle / 75)); }
    tache.classList.toggle('is-vide', !fl);
    g.querySelector('.pv-lueur').style.setProperty('--force', String(Math.max(0, (l.angle - 40) / 80)));
    g.querySelector('.pv-inter').setAttribute('aria-label', `Interrupteur du lampadaire ${id.slice(1)} : ${NOMS[l.mode]}`);
  }

  function render() {
    if (!s) return;
    const p = pollution(s);
    const b = bilan(s);
    el.root.dataset.pollution = String(p);
    el.root.dataset.cible = cible ?? '';
    svg.style.setProperty('--pollution', String(p / 100));
    LAMPES.forEach(renderLampe);
    // étoiles : chacune apparaît sous son seuil de pollution
    qa('.pv-etoile-fond').forEach((c) => c.classList.toggle('is-visible', p <= Number(c.dataset.seuil)));
    // enseigne, reflets, variateur
    svg.style.setProperty('--enseigne', String(s.enseigne / 100));
    const v = q('.pv-variateur');
    v.setAttribute('aria-valuenow', String(s.enseigne));
    v.setAttribute('aria-valuetext', `${s.enseigne} %`);
    const k = VARIATEUR.h / 100;
    q('.pv-variateur-bouton').setAttribute('transform', `translate(0 ${((100 - s.enseigne) * k).toFixed(0)})`);
    const niveau = q('.pv-variateur-niveau');
    niveau.setAttribute('y', String(VARIATEUR.y + 16 + (100 - s.enseigne) * k));
    niveau.setAttribute('height', String(s.enseigne * k));
    FENETRES.forEach((id) => {
      const f = q(`.pv-fenetre[data-fenetre="${id}"]`);
      f.classList.toggle('is-allumee', s.fenetres[id]);
      f.setAttribute('aria-pressed', String(!s.fenetres[id]));
    });
    // corridor : liens actifs, lucioles, animaux
    const actifs = liensActifs(s);
    qa('.pv-lien').forEach((l) => {
      l.classList.toggle('is-trace', s.liens.includes(l.dataset.lien));
      l.classList.toggle('is-actif', actifs.includes(l.dataset.lien));
    });
    qa('.pv-lucioles').forEach((g) => g.classList.toggle('is-actif', actifs.includes(g.dataset.lien)));
    qa('.pv-zone').forEach((z) => {
      const id = z.dataset.zone;
      z.classList.toggle('is-choisie', id === choixZone);
      z.classList.toggle('is-voisine', !!choixZone && VOISINS[choixZone].includes(id));
      z.classList.toggle('is-reliee', actifs.some((c) => c.split('-').includes(id)));
      z.setAttribute('aria-pressed', String(id === choixZone));
    });
    svg.classList.toggle('has-herisson', actifs.includes('A-B'));
    svg.classList.toggle('has-chouette', corridor(s));
    svg.classList.toggle('has-phalenes', s.enseigne <= ENSEIGNE_BARRAGE);
    // constellation
    const visible = constellationVisible(s);
    svg.classList.toggle('has-constellation', visible);
    qa('.pv-trace').forEach((t) => t.classList.toggle('is-trace', s.traces.includes(t.dataset.trace)));
    qa('.pv-etoile').forEach((e) => e.classList.toggle('is-choisie', e.dataset.etoile === choixEtoile));
    svg.classList.toggle('is-fini', s.fini);
    // la famille réagit : Eli lève les yeux quand les étoiles reviennent
    const eli = q('.perso--eli');
    eli.dataset.pose = s.fini ? 'montre' : p <= 50 ? 'cherche' : 'repos'; // elle lève les yeux, puis montre le ciel
    q('.perso--pere').dataset.pose = s.fini ? 'regarde' : 'repos';
    // sphères : faites / à faire
    const fait = {
      ...Object.fromEntries(LAMPES.map((id) => [id, eclaireChemin(s.lampes[id]) && s.lampes[id].angle <= ANGLE_BON])),
      enseigne: s.enseigne <= ENSEIGNE_BARRAGE,
      bureaux: FENETRES.every((id) => !s.fenetres[id]),
      corridor: corridor(s),
      ciel: s.fini,
    };
    qa('.pv-sphere').forEach((sp) => {
      sp.classList.toggle('is-fait', fait[sp.dataset.cible]);
      sp.classList.toggle('is-cible', sp.dataset.cible === cible);
      sp.setAttribute('aria-pressed', String(sp.dataset.cible === cible));
    });
    // poignées : seulement celles de l'élément choisi sont actives au clavier
    qa('.pv-inter, .pv-zone, .pv-etoile, .pv-variateur').forEach((h) => h.setAttribute('tabindex', '-1'));
    if (LAMPES.includes(cible)) q(`.pv-inter[data-lampe="${cible}"]`).setAttribute('tabindex', '0');
    if (cible === 'enseigne') v.setAttribute('tabindex', '0');
    if (cible === 'corridor') qa('.pv-zone').forEach((z) => z.setAttribute('tabindex', '0'));
    if (cible === 'ciel' && visible) qa('.pv-etoile').forEach((e) => e.setAttribute('tabindex', '0'));
    // objectifs (secondaires) et conseil de Delbot
    const objectifs = OBJECTIFS.map(([k, icone, nom]) => `<li class="parc-objectif${b[k] ? ' is-ok' : ''}" data-objectif="${k}">${icone} ${nom}</li>`).join('');
    if (el.objectifs.innerHTML !== objectifs) el.objectifs.innerHTML = objectifs;
    el.conseil.textContent = `Delbot : « ${message ?? conseil(s)} »`;
  }

  /* ---------- Actions ---------- */
  function choisir(c) {
    cible = c;
    choixZone = null;
    choixEtoile = null;
    if (c === 'ciel' && !constellationVisible(s)) dire('Trop de lumière : on ne distingue encore aucune constellation.');
    else if (c === 'corridor') dire('Clique deux zones voisines pour ouvrir un passage sombre entre elles.');
    else if (LAMPES.includes(c)) dire('Fais glisser la tête du lampadaire, ou utilise les flèches. Son interrupteur est sur le mât.');
    else if (c === 'enseigne') dire('Fais glisser le variateur vers le bas, ou utilise les flèches.');
    else if (c === 'bureaux') dire('Personne ne travaille à cette heure-ci : clique les fenêtres pour les éteindre.');
    render();
  }

  function tourner(id, angle) {
    s = tournerLampe(s, id, angle);
    render();
  }

  function basculer(id) {
    s = basculerLampe(s, id);
    const m = s.lampes[id].mode;
    dire(m === 'detecteur' ? 'Détecteur de présence : la lampe veille, et s’allume quand quelqu’un passe.'
      : m === 'eteint' ? 'Lampadaire éteint. Attention à ceux qui marchent sur le chemin.' : 'Lampadaire allumé en continu.');
  }

  function variateur(v) {
    s = reglerEnseigne(s, v);
    render();
  }

  function fenetre(id) {
    s = basculerFenetre(s, id);
    render();
  }

  /** Le hérisson tente de passer de la zone a à la zone b : il traverse, ou recule devant la lumière. */
  function voyager(a, b, ok) {
    cancelAnimationFrame(voyage);
    const cle = [a, b].sort((x, y) => x.localeCompare(y)).join('-');
    const chemin = q(`#pv-lien-${cle}`);
    const g = q('#pv-voyageur');
    if (reduced || !chemin?.getTotalLength) return;
    const total = chemin.getTotalLength();
    const sens = cle.startsWith(a) ? 1 : -1; // le tracé va de la première zone à la seconde
    const duree = ok ? 2600 : 2200;
    const t0v = performance.now();
    g.classList.add('is-visible');
    g.classList.toggle('is-ok', ok);
    g.classList.remove('is-bloque');
    const pas = (now) => {
      const k = Math.min(1, (now - t0v) / duree);
      // passage ouvert : il traverse ; sinon il avance jusqu'à la lumière (45 %), s'arrête, puis rebrousse chemin
      let avance = ok ? k : (k < 0.45 ? k : k < 0.6 ? 0.45 : 0.45 - ((k - 0.6) / 0.4) * 0.45);
      if (!ok) g.classList.toggle('is-bloque', k >= 0.45 && k < 0.6);
      const retour = !ok && k >= 0.6;
      const l = sens === 1 ? avance * total : (1 - avance) * total;
      const p = chemin.getPointAtLength(l);
      const dir = (sens === 1) !== retour ? 1 : -1;
      g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${dir * 1.6} 1.6)`);
      if (k < 1) { voyage = requestAnimationFrame(pas); return; }
      g.classList.remove('is-visible', 'is-bloque');
    };
    voyage = requestAnimationFrame(pas);
  }

  function zone(z) {
    if (cible !== 'corridor') { cible = 'corridor'; choixEtoile = null; }
    if (!choixZone || choixZone === z) {
      choixZone = choixZone === z ? null : z;
      if (choixZone) dire(`${ICONES_ZONE[z]} ${ZONES[z]} choisi. Clique maintenant une zone voisine : ${nomsZones(VOISINS[z])}.`);
      else render();
      return;
    }
    const a = choixZone;
    const r = relier(s, a, z);
    choixZone = null;
    if (r.obstacles[0] === 'distance') {
      dire(`${ZONES[a]} et ${ZONES[z]} sont trop éloignés : les animaux font étape au bord de la 💧 rivière.`);
      const riviere = q('.pv-zone[data-zone="B"]');
      riviere?.classList.add('is-indice');
      setTimeout(() => riviere?.classList.remove('is-indice'), 2400);
      return;
    }
    voyager(a, z, r.ok);
    if (r.ok) {
      s = r.etat;
      dire(`Passage ouvert entre ${ZONES[a].toLowerCase()} et ${ZONES[z].toLowerCase()} : un hérisson traverse, les lucioles suivent.`);
      return;
    }
    const flash = q(`.pv-lien[data-lien="${[a, z].sort((x, y) => x.localeCompare(y)).join('-')}"]`);
    flash?.classList.add('is-bloque');
    r.obstacles.forEach((o) => q(o === 'enseigne' ? '#pv-enseigne' : `.pv-lampe[data-lampe="${o}"]`)?.classList.add('is-obstacle'));
    setTimeout(() => qa('.is-obstacle, .is-bloque').forEach((n) => n.classList.remove('is-obstacle', 'is-bloque')), 2400);
    const lampe = r.obstacles.some((o) => o !== 'enseigne');
    dire(`Le hérisson recule : ${r.obstacles.map((o) => OBSTACLES[o]).join(' et ')} ${r.obstacles.length > 1 ? 'font' : 'fait'} barrage.`
      + (lampe ? ' Mets ce lampadaire en détecteur de présence.' : ' Baisse l’enseigne.'), 6000);
  }

  function etoile(id) {
    if (!constellationVisible(s)) return;
    if (!choixEtoile || choixEtoile === id) { choixEtoile = choixEtoile === id ? null : id; render(); return; }
    const avant = s;
    s = relierEtoiles(s, choixEtoile, id);
    choixEtoile = id; // on continue le tracé depuis cette étoile
    if (s === avant) dire('Relie les étoiles voisines, une à une, pour dessiner le « W » de Cassiopée.');
    if (s.fini) terminer(); else render();
  }

  function terminer() {
    choixEtoile = null;
    cible = null;
    dire('Cassiopée ! Le ciel est revenu au-dessus de la ville.', 60000);
    const b = bilan(s);
    setTimeout(() => {
      if (!s) return;
      el.finObjectifs.innerHTML = OBJECTIFS.map(([k, icone, nom]) => `<li class="parc-objectif${b[k] ? ' is-ok' : ''}" data-objectif="${k}">${icone} ${nom} ${b[k] ? '✓' : '✗'}</li>`).join('');
      el.finTexte.textContent = `Delbot : « ${conseilBilan(b)} » — Indicateurs pédagogiques simulés, pas une mesure scientifique.`;
      el.fin.hidden = false;
      el.done.focus({ preventScroll: true });
    }, reduced ? 0 : 1800);
  }

  function close(skipped) {
    if (!s) return; // déjà fermé (double clic)
    const score = scoreParc(s);
    const resultat = bilan(s);
    cancelAnimationFrame(raf);
    cancelAnimationFrame(voyage);
    clearTimeout(messageTimer);
    s = null;
    el.root.hidden = true;
    finish?.({ score, skipped, bilan: resultat });
  }

  /* ---------- Le passant : les détecteurs s'allument à son passage ---------- */
  function passant(now) {
    if (!s) return;
    const cycle = PASSANT_MS + PASSANT_PAUSE;
    const k = ((now - t0) % cycle) / PASSANT_MS;
    const g = q('#pv-passant');
    if (k > 1) { g.classList.add('is-absent'); raf = requestAnimationFrame(passant); return; }
    g.classList.remove('is-absent');
    const pos = passantPos(k);
    const x = pos.x;
    let doute = false;
    LAMPES.forEach((id) => {
      const proche = Math.abs(x - LAMPE_X[id]) < 150;
      q(`.pv-lampe[data-lampe="${id}"]`).classList.toggle('is-presence', proche && s.lampes[id].mode === 'detecteur');
      if (proche && !eclaireChemin(s.lampes[id])) doute = true;
    });
    g.classList.toggle('is-doute', doute);
    g.setAttribute('transform', `translate(${x.toFixed(0)} ${pos.y.toFixed(0)}) scale(${pos.s.toFixed(2)})`);
    raf = requestAnimationFrame(passant);
  }

  /* ---------- Souris et toucher : glisser la tête d'un lampadaire, le variateur ---------- */
  const point = (e) => {
    const m = svg.getScreenCTM().inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return { x: p.x, y: p.y };
  };

  function pointerDown(e) {
    const lampe = e.target.closest('.pv-tete, .pv-prise');
    const bouton = e.target.closest('.pv-variateur');
    if (lampe) {
      const id = lampe.closest('.pv-lampe').dataset.lampe;
      if (cible !== id) choisir(id);
      drag = { type: 'lampe', id };
    } else if (bouton && cible === 'enseigne') drag = { type: 'variateur' };
    else return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    pointerMove(e);
  }

  function pointerMove(e) {
    if (!drag) return;
    const p = point(e);
    if (drag.type === 'lampe') tourner(drag.id, angleVers(drag.id, p.x, p.y));
    else variateur(((VARIATEUR.y + 16 + VARIATEUR.h - p.y) / VARIATEUR.h) * 100);
  }

  function pointerUp() { drag = null; }

  function clic(e) {
    if (drag) return;
    const sp = e.target.closest('.pv-sphere');
    if (sp) { choisir(sp.dataset.cible === cible ? null : sp.dataset.cible); return; }
    const inter = e.target.closest('.pv-inter');
    if (inter) { basculer(inter.dataset.lampe); return; }
    const fen = e.target.closest('.pv-fenetre');
    if (fen) { fenetre(fen.dataset.fenetre); return; }
    const z = e.target.closest('.pv-zone');
    if (z) { zone(z.dataset.zone); return; }
    const et = e.target.closest('.pv-etoile');
    if (et && cible === 'ciel') etoile(et.dataset.etoile);
  }

  /* ---------- Mise en place ---------- */
  el.vue.innerHTML = parcSVG();
  svg = el.vue.querySelector('svg');
  if (reduced) svg.pauseAnimations?.();
  svg.addEventListener('pointerdown', pointerDown);
  svg.addEventListener('pointermove', pointerMove);
  svg.addEventListener('pointerup', pointerUp);
  svg.addEventListener('pointercancel', pointerUp);
  svg.addEventListener('click', clic);
  el.skip.addEventListener('click', () => close(true));
  el.done.addEventListener('click', () => close(false));

  return {
    isOpen: () => s !== null,

    /** Ouvre la mission ; la promesse donne { score (0 à 4), skipped, bilan }. */
    play() {
      s = creerParc();
      cible = null;
      choixZone = null;
      choixEtoile = null;
      message = null;
      el.fin.hidden = true;
      el.root.hidden = false;
      render();
      t0 = performance.now();
      raf = requestAnimationFrame(passant);
      q('.pv-sphere').focus({ preventScroll: true });
      return new Promise((resolve) => { finish = resolve; });
    },

    /** Clavier : Tab parcourt les sphères et les poignées, Entrée / Espace agit, flèches pour tourner et doser. */
    key(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (!el.fin.hidden) return; // le bouton « Continuer » gère Entrée lui-même
      const t = e.target instanceof Element ? e.target : null;
      if (t instanceof HTMLButtonElement) return;
      const fleche = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (fleche && LAMPES.includes(cible) && !t?.closest('.pv-variateur')) {
        e.preventDefault();
        tourner(cible, s.lampes[cible].angle + fleche * PAS);
        return;
      }
      if (t?.closest('.pv-variateur') && (fleche || e.key === 'Home' || e.key === 'End')) {
        e.preventDefault();
        variateur(e.key === 'Home' ? 0 : e.key === 'End' ? 100 : s.enseigne + fleche * PAS);
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && t?.closest('[role="button"]')) {
        e.preventDefault();
        t.closest('[role="button"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    },
  };
}
