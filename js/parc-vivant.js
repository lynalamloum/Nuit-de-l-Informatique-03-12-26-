// Mini-jeu « Parc vivant » (2042) : logique pure, sans DOM (testée avec node --test).
// Il se joue sur les berges de la ville de 2042 (illustration assets/decors/2042-ville.jpg).
// Valchat confie une mission à Delbot : rendre la nuit à un parc urbain de sa projection.
// Le joueur agit directement sur le paysage :
//   - il fait pivoter la tête des lampadaires (0° = vers le sol, 120° = vers le ciel) ;
//   - il bascule leur interrupteur : allumé → détecteur de présence → éteint ;
//   - il baisse le variateur de l'enseigne « OUVERT 24/7 » et éteint les bureaux vides ;
//   - il relie les zones naturelles (corridor écologique) là où la lumière ne fait plus barrage ;
//   - quand le ciel est assez sombre, il relie les étoiles de Cassiopée.
// Les valeurs sont des indicateurs pédagogiques simulés, pas une mesure scientifique.

export const LAMPES = Object.freeze(['l1', 'l2', 'l3']);
export const MODES = Object.freeze(['allume', 'detecteur', 'eteint']);
export const FENETRES = Object.freeze(['f1', 'f2', 'f3', 'f4', 'f5', 'f6']);
export const ZONES = Object.freeze({ A: 'Bosquet', B: 'Rivière', C: 'Berges' });
// Chaque lien du corridor traverse des sources de lumière qui peuvent lui faire barrage.
export const LIENS = Object.freeze({ 'A-B': ['l1'], 'B-C': ['l2', 'l3', 'enseigne'] });
export const ETOILES = Object.freeze(['e1', 'e2', 'e3', 'e4', 'e5']); // Cassiopée, dans l'ordre du « W »

export const ANGLE_MAX = 120;
export const ANGLE_DEPART = 105;
export const ANGLE_CHEMIN = 60; // au-delà, le faisceau part dans le ciel et n'éclaire plus le chemin
export const ANGLE_BON = 15; // faisceau dirigé vers le sol
export const ENSEIGNE_BARRAGE = 20;
export const SEUILS = Object.freeze({ ciel: 30, energie: 60 }); // pollution ≤ 30 ; énergie ≥ 60

const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.round(v)));
const lien = (a, b) => [a, b].sort((x, y) => x.localeCompare(y)).join('-');

/** Parc de 2042 : tout est allumé, les faisceaux partent vers le ciel. */
export function creerParc() {
  return {
    lampes: Object.fromEntries(LAMPES.map((id) => [id, { angle: ANGLE_DEPART, mode: 'allume' }])),
    enseigne: 100,
    fenetres: Object.fromEntries(FENETRES.map((id) => [id, true])),
    liens: [],
    traces: [],
    fini: false,
  };
}

function verifLampe(s, id) {
  if (!s.lampes[id]) throw new Error(`Lampadaire inconnu : ${id}`);
}

const avecLampe = (s, id, change) => ({ ...s, lampes: { ...s.lampes, [id]: { ...s.lampes[id], ...change } } });

/** Fait pivoter la tête d'un lampadaire (degrés, bornés entre 0 et 120). */
export function tournerLampe(s, id, angle) {
  verifLampe(s, id);
  if (s.fini) return s;
  return avecLampe(s, id, { angle: clamp(angle, 0, ANGLE_MAX) });
}

/** Interrupteur à trois positions : allumé → détecteur → éteint → allumé. */
export function basculerLampe(s, id) {
  verifLampe(s, id);
  if (s.fini) return s;
  const mode = MODES[(MODES.indexOf(s.lampes[id].mode) + 1) % MODES.length];
  return avecLampe(s, id, { mode });
}

/** Variateur de l'enseigne publicitaire (0 à 100). */
export function reglerEnseigne(s, valeur) {
  if (s.fini) return s;
  return { ...s, enseigne: clamp(valeur, 0, 100) };
}

/** Allume ou éteint une fenêtre de bureau vide. */
export function basculerFenetre(s, id) {
  if (!(id in s.fenetres)) throw new Error(`Fenêtre inconnue : ${id}`);
  if (s.fini) return s;
  return { ...s, fenetres: { ...s.fenetres, [id]: !s.fenetres[id] } };
}

/** Le faisceau du lampadaire éclaire-t-il le chemin ? (allumé ou détecteur, et pas tourné vers le ciel) */
export const eclaireChemin = (l) => l.mode !== 'eteint' && l.angle <= ANGLE_CHEMIN;

/** Pollution lumineuse, de 0 (ciel noir) à 100. */
export function pollution(s) {
  const lampes = LAMPES.reduce((t, id) => {
    const l = s.lampes[id];
    if (l.mode === 'eteint') return t;
    return t + (4 + (12 * l.angle) / ANGLE_MAX) * (l.mode === 'detecteur' ? 0.25 : 1);
  }, 0);
  const fenetres = FENETRES.filter((id) => s.fenetres[id]).length * 3;
  return Math.min(100, Math.round(lampes + s.enseigne * 0.25 + fenetres));
}

/** Énergie restante (100 = rien ne consomme). */
export function energie(s) {
  const conso = LAMPES.reduce((t, id) => t + { allume: 12, detecteur: 4, eteint: 0 }[s.lampes[id].mode], 0)
    + s.enseigne * 0.25 + FENETRES.filter((id) => s.fenetres[id]).length * 3;
  return Math.max(0, Math.round(100 - conso));
}

/** Sources qui font barrage sur un lien du corridor (vide = les animaux peuvent passer). */
export function obstacles(s, cle) {
  return (LIENS[cle] ?? []).filter((src) => (src === 'enseigne'
    ? s.enseigne > ENSEIGNE_BARRAGE
    : s.lampes[src].mode === 'allume'));
}

/** Tente de relier deux zones naturelles. Renvoie { etat, ok, obstacles }. */
export function relier(s, a, b) {
  const cle = lien(a, b);
  if (!LIENS[cle]) return { etat: s, ok: false, obstacles: ['distance'] };
  const bloque = obstacles(s, cle);
  if (bloque.length || s.fini) return { etat: s, ok: false, obstacles: bloque };
  const liens = s.liens.includes(cle) ? s.liens : [...s.liens, cle];
  return { etat: { ...s, liens }, ok: true, obstacles: [] };
}

/** Liens tracés qui fonctionnent encore (une lampe rallumée coupe le corridor). */
export const liensActifs = (s) => s.liens.filter((cle) => obstacles(s, cle).length === 0);
export const corridor = (s) => Object.keys(LIENS).every((cle) => liensActifs(s).includes(cle));

/** Le chemin reste-t-il sûr pour les piétons ? */
export const securite = (s) => LAMPES.every((id) => eclaireChemin(s.lampes[id]));

/** La constellation ne se voit que quand le ciel est assez sombre. */
export const constellationVisible = (s) => pollution(s) <= SEUILS.ciel;

/** Relie deux étoiles voisines de Cassiopée. Renvoie le nouvel état (inchangé si impossible). */
export function relierEtoiles(s, a, b) {
  const i = ETOILES.indexOf(a);
  const j = ETOILES.indexOf(b);
  if (i === -1 || j === -1 || Math.abs(i - j) !== 1 || !constellationVisible(s) || s.fini) return s;
  const cle = lien(a, b);
  if (s.traces.includes(cle)) return s;
  const traces = [...s.traces, cle];
  return { ...s, traces, fini: traces.length === ETOILES.length - 1 };
}

/** Bilan : quatre réussites, plus les valeurs affichées (secondaires). */
export function bilan(s) {
  const p = pollution(s);
  const e = energie(s);
  return {
    securite: securite(s),
    biodiversite: corridor(s),
    ciel: p <= SEUILS.ciel,
    energie: e >= SEUILS.energie,
    pollution: p,
    energieRestante: e,
  };
}

/** equilibreNuit (0 à 4) : un point par réussite. */
export function scoreParc(s) {
  const b = bilan(s);
  return [b.securite, b.biodiversite, b.ciel, b.energie].filter(Boolean).length;
}

/** Conseil de Delbot pendant la mission : la prochaine chose à regarder. */
export function conseil(s) {
  const b = bilan(s);
  if (!b.securite) {
    const l = LAMPES.find((id) => !eclaireChemin(s.lampes[id]));
    return s.lampes[l].mode === 'eteint'
      ? 'Un lampadaire est éteint : le chemin est plongé dans le noir. Un détecteur de présence ferait mieux l’affaire.'
      : 'Les lampadaires éclairent les nuages au lieu du chemin. Fais pivoter leur tête vers le sol.';
  }
  if (s.enseigne > ENSEIGNE_BARRAGE || FENETRES.some((id) => s.fenetres[id])) {
    return 'L’enseigne et les bureaux vides brillent pour personne. Baisse-les.';
  }
  if (!b.biodiversite) return 'Relie le bosquet, la rivière et les berges : les animaux ont besoin d’un passage sombre.';
  if (!b.ciel) return 'Le ciel est encore trop clair pour voir les constellations.';
  if (!s.fini) return 'Le ciel est assez sombre : relie les étoiles de Cassiopée.';
  return 'Mission accomplie.';
}

/** Phrase de Delbot à la fin, selon la première réussite manquante. */
export function conseilBilan(b) {
  if (b.securite && b.biodiversite && b.ciel && b.energie) return 'Des étoiles, un chemin sûr, et des lucioles qui passent. C’est ça, éclairer juste.';
  if (!b.securite) return 'On a retrouvé les étoiles, mais le chemin est trop sombre pour ceux qui rentrent chez eux.';
  if (!b.biodiversite) return 'Le ciel est revenu, mais les animaux restent coincés entre deux zones éclairées.';
  if (!b.energie) return 'Le ciel est sombre, mais le compteur tourne encore : un détecteur aurait suffi.';
  return 'On y est presque : le ciel reste un peu trop clair.';
}
