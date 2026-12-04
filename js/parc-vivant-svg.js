// Dessin du mini-jeu « Parc vivant » (2042), dans la direction artistique du jeu :
// la mission se joue sur l'illustration de la ville de 2042 (assets/decors/2042-ville.jpg, 1280 × 720).
// Par-dessus la photo : les lampadaires de la promenade, leurs faisceaux, la nuit qui tombe, les étoiles,
// les animaux, Eli et son père, et les sphères lumineuses qui signalent ce qu'on peut manipuler.
// La scène est dessinée une fois (chaîne SVG pure) ; parc-vivant-ui.js ne change ensuite que des attributs.
import { LAMPES, FENETRES, ETOILES, ZONES } from './parc-vivant.js';

export const W = 1280;
export const H = 720;
export const PHOTO = 'assets/decors/2042-ville.jpg';

// Lampadaires plantés sur la promenade : plus petits au loin (perspective de l'illustration).
const LAMPES_POS = Object.freeze({
  l1: { x: 228, y: 600, s: 0.78 },
  l2: { x: 470, y: 642, s: 0.9 },
  l3: { x: 704, y: 694, s: 1.02 },
});
const MAT = 300; // hauteur du mât à l'échelle 1

/** Abscisse du pied de chaque lampadaire (le passant déclenche les détecteurs en passant devant). */
export const LAMPE_X = Object.freeze(Object.fromEntries(LAMPES.map((id) => [id, LAMPES_POS[id].x])));
/** Pivot de la tête (elle dépasse un peu à droite du mât). */
export const pivot = (id) => {
  const l = LAMPES_POS[id];
  return { x: Math.round(l.x + 30 * l.s), y: Math.round(l.y - MAT * l.s) }; // pixels entiers
};
/** Pied du lampadaire, là où la lumière touche le sol. */
const sol = (id) => LAMPES_POS[id].y;

// Le bosquet de gauche, la rivière sous le pont, les arbres des berges à droite.
export const ZONE_POS = Object.freeze({ A: { x: 168, y: 452 }, B: { x: 366, y: 500 }, C: { x: 1222, y: 458 } });
export const LIEN_D = Object.freeze({
  'A-B': 'M168 452 Q262 418 366 500',
  'B-C': 'M366 500 Q800 418 1222 458',
});
// Cassiopée, dans le ciel bleu à droite de la grande flèche.
export const ETOILE_POS = Object.freeze({
  e1: { x: 852, y: 40 }, e2: { x: 900, y: 92 }, e3: { x: 958, y: 46 }, e4: { x: 1012, y: 88 }, e5: { x: 1070, y: 30 },
});
// L'enseigne holographique (visage géant) de la tour de droite, et les bureaux vides au-dessus
// (la sphère des bureaux est à gauche des fenêtres : au doigt, elle ne doit pas les recouvrir).
const ENSEIGNE = { x: 1128, y: 238, w: 68, h: 160 };
export const VARIATEUR = Object.freeze({ x: 1000, y: 232, h: 120 }); // rail du variateur : de y + 16 à y + 16 + h
const FENETRE_POS = FENETRES.map((_, i) => ({ x: 1140 + (i % 2) * 66, y: 104 + Math.floor(i / 2) * 42 }));

export const SPHERES = Object.freeze({
  l1: { x: 228, y: 470, label: 'Lampadaire 1 : faire pivoter la tête, régler l’interrupteur' },
  l2: { x: 470, y: 494, label: 'Lampadaire 2 : faire pivoter la tête, régler l’interrupteur' },
  l3: { x: 704, y: 528, label: 'Lampadaire 3 : faire pivoter la tête, régler l’interrupteur' },
  enseigne: { x: 1094, y: 318, label: 'Enseigne holographique : baisser le variateur' },
  bureaux: { x: 1098, y: 128, label: 'Bureaux vides : éteindre les fenêtres' },
  corridor: { x: 590, y: 498, label: 'Corridor écologique : relier les zones naturelles' },
  ciel: { x: 1150, y: 58, label: 'Ciel : relier les étoiles de Cassiopée' },
});

const rad = (d) => (d * Math.PI) / 180;
const f = (n) => n.toFixed(1);

/** Cône de lumière d'une tête orientée à `angle` degrés (0 = vers le sol, 90 = à l'horizontale). */
export function conePath(id, angle, ouverture = 22) {
  const p = pivot(id);
  const longueur = MAT * LAMPES_POS[id].s * 1.05;
  const at = (a, l) => ({ x: p.x + l * Math.sin(rad(a)), y: p.y + l * Math.cos(rad(a)) });
  const o = at(angle, 8);
  const g = at(angle - ouverture, longueur);
  const d = at(angle + ouverture, longueur);
  const c = at(angle, longueur * 1.1);
  return `M${f(o.x)} ${f(o.y)} L${f(g.x)} ${f(g.y)} Q${f(c.x)} ${f(c.y)} ${f(d.x)} ${f(d.y)} Z`;
}

/** Angle de la tête pour viser le point (px, py) : la tête suit le doigt ou la souris. */
export function angleVers(id, px, py) {
  const p = pivot(id);
  return (Math.atan2(px - p.x, py - p.y) * 180) / Math.PI;
}

/** Centre de la tache de lumière au sol (null si le faisceau ne touche pas le sol). */
export function flaque(id, angle) {
  if (angle >= 75) return null;
  const p = pivot(id);
  return { x: p.x + (sol(id) - p.y) * Math.tan(rad(angle)), y: sol(id) + 4 };
}

/** Position du passant sur la promenade (k de 0 à 1) : il grandit en s'approchant. */
export function passantPos(k) {
  return { x: -40 + k * 860, y: 588 + k * 112, s: 0.72 + k * 0.32 };
}

// Pseudo-aléatoire déterministe : même ciel à chaque partie.
const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
// Morceaux de ciel libres dans l'illustration (pas d'étoile devant les tours ni dans le feuillage).
const CIELS = [{ x: 330, y: 60, w: 250, h: 190 }, { x: 580, y: 70, w: 120, h: 90 }, { x: 840, y: 6, w: 340, h: 118 }];

/** Étoiles de fond : chacune apparaît quand la pollution descend sous son seuil. */
export const ETOILES_FOND = Object.freeze(Array.from({ length: 110 }, (_, i) => {
  const c = CIELS[i % CIELS.length];
  return {
    x: Math.round(c.x + rnd(i, 1) * c.w), y: Math.round(c.y + rnd(i, 2) * c.h), r: +(0.6 + rnd(i, 3) * 1.4).toFixed(1),
    seuil: Math.round(12 + rnd(i, 4) * 60), scintille: rnd(i, 5) > 0.7,
  };
}));

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

function defs() {
  return `<defs>
  <linearGradient id="pv-ciel-nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040f"/><stop offset=".55" stop-color="#06102a" stop-opacity=".85"/><stop offset="1" stop-color="#0a1736" stop-opacity="0"/></linearGradient>
  <linearGradient id="pv-halo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a6b" stop-opacity="0"/><stop offset=".7" stop-color="#ff9a6b" stop-opacity=".35"/><stop offset="1" stop-color="#ffc58a" stop-opacity=".55"/></linearGradient>
  <radialGradient id="pv-lumiere" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8" stop-opacity=".95"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>
  <radialGradient id="pv-glow-sphere" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e6fbff"/><stop offset=".4" stop-color="#8fe9ff" stop-opacity=".85"/><stop offset="1" stop-color="#6ee7ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="pv-flaque-g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1cf" stop-opacity=".9"/><stop offset="1" stop-color="#fff1cf" stop-opacity="0"/></radialGradient>
  <linearGradient id="pv-faisceau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></linearGradient>
  <linearGradient id="pv-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1d26"/><stop offset=".45" stop-color="#4a5060"/><stop offset="1" stop-color="#14161d"/></linearGradient>
  <linearGradient id="pv-holo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe8ff" stop-opacity=".5"/><stop offset="1" stop-color="#6ab8ff" stop-opacity=".2"/></linearGradient>
  <filter id="pv-flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="pv-doux" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>`;
}

/** Nuit, halo lumineux de la ville, étoiles et Cassiopée (par-dessus la photo). */
function ciel() {
  const fond = ETOILES_FOND.map((e) => `<circle class="pv-etoile-fond${e.scintille ? ' is-scintille' : ''}" cx="${e.x}" cy="${e.y}" r="${e.r}" data-seuil="${e.seuil}" fill="#fff"/>`).join('');
  const traces = ETOILES.slice(1).map((id, i) => {
    const a = ETOILE_POS[ETOILES[i]];
    const b = ETOILE_POS[id];
    return `<line class="pv-trace" data-trace="${ETOILES[i]}-${id}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  }).join('');
  const etoiles = ETOILES.map((id, i) => {
    const p = ETOILE_POS[id];
    return `<g class="pv-etoile" data-etoile="${id}" role="button" tabindex="-1" aria-label="Étoile ${i + 1} de Cassiopée">
      <circle cx="${p.x}" cy="${p.y}" r="24" fill="transparent"/><circle class="pv-etoile-halo" cx="${p.x}" cy="${p.y}" r="12" fill="url(#pv-lumiere)"/>
      <path d="M${p.x} ${p.y - 8} L${p.x + 2} ${p.y - 2} L${p.x + 8} ${p.y} L${p.x + 2} ${p.y + 2} L${p.x} ${p.y + 8} L${p.x - 2} ${p.y + 2} L${p.x - 8} ${p.y} L${p.x - 2} ${p.y - 2} Z" fill="#fff"/></g>`;
  }).join('');
  return `<rect id="pv-nuit" width="${W}" height="${H}" fill="#040817"/>
<rect id="pv-ciel" width="${W}" height="330" fill="url(#pv-ciel-nuit)"/>
<rect id="pv-halo-ciel" y="150" width="${W}" height="330" fill="url(#pv-halo)"/>
<g id="pv-etoiles">${fond}</g>
<g id="pv-cassiopee">${traces}${etoiles}</g>`;
}

/** Ce que la ville allume pour rien : l'enseigne holographique et les bureaux vides. */
function ville() {
  const e = ENSEIGNE;
  const fen = FENETRES.map((id, i) => {
    const { x, y } = FENETRE_POS[i];
    return `<g class="pv-fenetre is-allumee" data-fenetre="${id}" role="button" tabindex="0" aria-label="Fenêtre ${i + 1} des bureaux vides">
      <rect class="pv-fenetre-cadre" x="${x}" y="${y}" width="56" height="32" rx="2" fill="#070b16"/>
      <rect class="pv-fenetre-lumiere" x="${x + 2}" y="${y + 2}" width="52" height="28" rx="2" fill="#ffcf7a" filter="url(#pv-doux)"/></g>`;
  }).join('');
  return `<g id="pv-enseigne">
    <rect class="pv-enseigne-eteinte" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="4" fill="#060a14"/>
    <rect class="pv-neon" x="${e.x - 6}" y="${e.y - 6}" width="${e.w + 12}" height="${e.h + 12}" rx="8" fill="url(#pv-holo)" filter="url(#pv-doux)"/>
    <ellipse class="pv-reflet" cx="${e.x + e.w / 2}" cy="${e.y + e.h + 70}" rx="120" ry="40" fill="#7cc8ff" filter="url(#pv-flou)"/>
  </g>
  <g id="pv-bureaux">${fen}</g>`;
}

function lampadaire(id) {
  const { x, y, s } = LAMPES_POS[id];
  const p = pivot(id);
  const haut = p.y;
  const papillons = repeat(5, (i) => `<circle class="pv-papillon" cx="${f(p.x)}" cy="${f(p.y + 10)}" r="${f(2.2 * s)}" fill="#f3e6c4" style="--i:${i}"/>`);
  const ix = x + 14 * s;
  const iy = y - 92 * s;
  return `<g class="pv-lampe" data-lampe="${id}" data-mode="allume">
  <ellipse class="pv-lueur" cx="${f(p.x)}" cy="${f(p.y - 70 * s)}" rx="${f(120 * s)}" ry="${f(100 * s)}" fill="#fff2c7" filter="url(#pv-flou)"/>
  <path class="pv-cone" d="${conePath(id, 105)}" fill="url(#pv-faisceau)" filter="url(#pv-doux)"/>
  <ellipse class="pv-flaque" cx="${f(p.x)}" cy="${y + 4}" rx="${f(95 * s)}" ry="${f(18 * s)}" fill="url(#pv-flaque-g)"/>
  <ellipse cx="${x}" cy="${y + 2}" rx="${f(16 * s)}" ry="${f(4 * s)}" fill="#000" opacity=".45"/>
  <rect x="${f(x - 4 * s)}" y="${f(haut)}" width="${f(8 * s)}" height="${f(y - haut)}" fill="url(#pv-metal)"/>
  <rect x="${f(x - 9 * s)}" y="${f(y - 14 * s)}" width="${f(18 * s)}" height="${f(16 * s)}" rx="${f(3 * s)}" fill="#1c1f28"/>
  <rect x="${f(x - 2 * s)}" y="${f(haut - 4 * s)}" width="${f(34 * s)}" height="${f(6 * s)}" rx="${f(3 * s)}" fill="#2e333f"/>
  <g class="pv-tete" transform="rotate(-105 ${f(p.x)} ${f(p.y)})">
    <path d="M${f(p.x - 20 * s)} ${f(p.y - 4 * s)} L${f(p.x + 20 * s)} ${f(p.y - 4 * s)} L${f(p.x + 14 * s)} ${f(p.y + 9 * s)} L${f(p.x - 14 * s)} ${f(p.y + 9 * s)} Z" fill="#2b2f3a"/>
    <rect class="pv-ampoule" x="${f(p.x - 13 * s)}" y="${f(p.y + 8 * s)}" width="${f(26 * s)}" height="${f(3.5 * s)}" rx="1.5" fill="#fffbe8"/>
    <circle class="pv-poignee" cx="${f(p.x)}" cy="${f(p.y + 34 * s)}" r="${f(13 * s)}" fill="none" stroke="#8fe9ff" stroke-width="2.5"/>
  </g>
  <circle class="pv-prise" cx="${f(p.x)}" cy="${f(p.y)}" r="48" fill="transparent"/>
  <g class="pv-insectes">${papillons}</g>
  <g class="pv-inter" data-lampe="${id}" role="button" tabindex="-1" aria-label="Interrupteur du lampadaire ${id.slice(1)}">
    <rect x="${f(ix)}" y="${f(iy)}" width="78" height="62" rx="8" fill="rgba(8,14,30,.82)" stroke="#8fe9ff" stroke-width="1.5"/>
    ${['allume', 'detecteur', 'eteint'].map((m, i) => `<circle class="pv-led pv-led--${m}" cx="${f(ix + 13)}" cy="${f(iy + 13 + i * 18)}" r="5"/>`).join('')}
    ${['allumé', 'détecteur', 'éteint'].map((t, i) => `<text x="${f(ix + 24)}" y="${f(iy + 17 + i * 18)}" font-size="12" fill="#d7ecf7">${t}</text>`).join('')}
  </g>
</g>`;
}

function corridor() {
  const liens = Object.entries(LIEN_D).map(([cle, d]) => `<path id="pv-lien-${cle}" class="pv-lien" data-lien="${cle}" d="${d}"/>
    <g class="pv-lucioles" data-lien="${cle}">${repeat(5, (i) => `<circle r="3" fill="#e4ff8a"><animateMotion dur="${5 + i}s" begin="${i * 1.1}s" repeatCount="indefinite" rotate="auto"><mpath href="#pv-lien-${cle}"/></animateMotion></circle>`)}</g>`).join('');
  const icones = { A: '🌳', B: '💧', C: '🌿' };
  const zones = Object.entries(ZONE_POS).map(([z, p]) => `<g class="pv-zone" data-zone="${z}" role="button" tabindex="-1" aria-label="Zone naturelle : ${ZONES[z]}">
    <circle cx="${p.x}" cy="${p.y}" r="26" fill="#08261a" fill-opacity=".6" stroke="#9ff5c0" stroke-width="2.5"/>
    <text x="${p.x}" y="${p.y + 6}" text-anchor="middle" font-size="19">${icones[z]}</text>
    <text class="pv-zone-nom" x="${p.x}" y="${p.y + 46}" text-anchor="middle" font-size="15">${ZONES[z]}</text></g>`).join('');
  // Le voyageur : un petit hérisson qui tente le passage entre deux zones (animé par parc-vivant-ui.js)
  const voyageur = `<g id="pv-voyageur" class="pv-voyageur" aria-hidden="true"><g class="pv-voyageur-corps">${herisson()}
    <circle class="pv-voyageur-lueur" cx="0" cy="-9" r="26" fill="#d9ff6b" opacity="0"/></g></g>`;
  return `<g id="pv-corridor">${liens}${zones}${voyageur}</g>`;
}

function herisson() {
  return `<ellipse cx="0" cy="-9" rx="17" ry="11" fill="#5d4330"/>
    ${repeat(8, (i) => `<path d="M${-15 + i * 4} -14 l2 -9 l2 9z" fill="#3b2a1e"/>`)}
    <ellipse cx="14" cy="-6" rx="7" ry="5.5" fill="#b08a66"/><circle cx="20" cy="-7" r="2" fill="#111"/>
    <circle cx="16" cy="-8.5" r="1.3" fill="#111"/>`;
}

/** Les animaux qui reviennent avec l'obscurité. */
function faune() {
  return `<g id="pv-herisson" transform="translate(120 612) scale(1.1)">${herisson()}</g>
  <g id="pv-chouette" transform="translate(262 232)"><ellipse cx="0" cy="0" rx="11" ry="15" fill="#7a5c3e"/>
    <circle cx="-4.5" cy="-5" r="4.2" fill="#ffe48a"/><circle cx="4.5" cy="-5" r="4.2" fill="#ffe48a"/>
    <circle cx="-4.5" cy="-5" r="1.8" fill="#111"/><circle cx="4.5" cy="-5" r="1.8" fill="#111"/><path d="M-2 0 L0 3.5 L2 0 Z" fill="#e0a040"/></g>
  <g id="pv-papillons-nuit">${repeat(6, (i) => `<g class="pv-phalene" style="--i:${i}"><path d="M0 0 q-8 -7 -10 2 q5 3 10 -2 q8 -7 10 2 q-5 3 -10 -2" fill="#efe3c6" transform="translate(${1150 + (i % 3) * 34} ${410 - (i % 2) * 26})"/></g>`)}</g>
  <path id="pv-chauve-souris" d="M0 0 q8 -8 16 0 q4 -4 8 0 q4 -4 8 0 q8 -8 16 0 q-10 2 -16 6 q-4 -3 -8 0 q-6 -4 -16 -6 Z" fill="#0b0b12" transform="translate(640 200)"/>`;
}

function passant() {
  return `<g id="pv-passant" transform="translate(-40 588)">
    <ellipse cx="0" cy="0" rx="16" ry="4" fill="#000" opacity=".45"/>
    <rect x="-8" y="-50" width="7" height="48" rx="3" fill="#1d2130"/><rect x="2" y="-50" width="7" height="48" rx="3" fill="#171a27"/>
    <path d="M-15 -104 Q0 -112 15 -104 L17 -46 L-17 -46 Z" fill="#6e3a33"/>
    <circle cx="0" cy="-120" r="12" fill="#c08a64"/><path d="M-12 -124 Q0 -138 12 -124 Q6 -130 0 -130 Q-6 -130 -12 -124 Z" fill="#2a1d16"/>
    <rect x="13" y="-90" width="11" height="15" rx="2" fill="#3d3024"/>
    <g class="pv-doute"><circle cx="20" cy="-150" r="12" fill="#fff"/><text x="20" y="-144" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">?</text></g>
  </g>`;
}

/** Eli et son père, dessinés par Jessy, au premier plan à droite. */
function famille() {
  return `<g id="pv-famille">
  <g class="perso perso--pere" data-pose="repos"><image href="assets/personnages/pere.png" x="948" y="388" width="216" height="322"/></g>
  <g class="perso perso--eli" data-pose="repos">
    <path class="pv-regard" d="M928 520 Q990 300 958 52" fill="none" stroke="#dff6ff" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/>
    <image href="assets/personnages/eli.png" x="852" y="478" width="150" height="230"/>
    <circle class="pv-reflet-yeux" cx="926" cy="522" r="26" fill="url(#pv-lumiere)"/>
  </g>
</g>`;
}

function spheres() {
  return Object.entries(SPHERES).map(([cible, p]) => `<g class="pv-sphere" data-cible="${cible}" role="button" tabindex="0" aria-label="${p.label}">
    <circle cx="${p.x}" cy="${p.y}" r="30" fill="transparent"/>
    <circle class="pv-sphere-halo" cx="${p.x}" cy="${p.y}" r="22" fill="url(#pv-glow-sphere)"/>
    <circle class="pv-sphere-coeur" cx="${p.x}" cy="${p.y}" r="7.5" fill="#f2fdff"/>
    <path class="pv-sphere-ok" d="M${p.x - 6} ${p.y} l4 5 l9 -10" stroke="#0b3b2a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join('');
}

function variateur() {
  const { x, y, h } = VARIATEUR;
  return `<g class="pv-variateur" role="slider" tabindex="-1" aria-label="Variateur de l’enseigne" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
    <rect x="${x}" y="${y}" width="52" height="${h + 32}" rx="10" fill="rgba(8,14,30,.85)" stroke="#8fe9ff" stroke-width="1.5"/>
    <rect x="${x + 22}" y="${y + 16}" width="8" height="${h}" rx="4" fill="#263049"/>
    <rect class="pv-variateur-niveau" x="${x + 22}" y="${y + 16}" width="8" height="${h}" rx="4" fill="#7cc8ff"/>
    <g class="pv-variateur-bouton"><rect x="${x + 6}" y="${y + 9}" width="40" height="14" rx="5" fill="#eef4ff"/><rect x="${x + 12}" y="${y + 14}" width="28" height="3" fill="#8a93ab"/></g>
  </g>`;
}

/** Scène complète, à l'état de départ : la ville de 2042 en pleine nuit… éclairée comme en plein jour. */
export function parcSVG() {
  const lampes = LAMPES.map((id) => lampadaire(id)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Les berges de la ville de 2042, à 3 h 17 du matin">
${defs()}<image class="pv-photo" href="${PHOTO}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
${ciel()}${ville()}${faune()}${corridor()}${lampes}${passant()}${famille()}
${variateur()}${spheres()}</svg>`;
}
