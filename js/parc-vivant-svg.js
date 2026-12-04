// Dessin du mini-jeu « Parc vivant » (2042) : la scène est dessinée une fois (chaîne SVG pure),
// puis parc-vivant-ui.js ne fait que changer des attributs (angle des têtes, opacités…).
import { LAMPES, FENETRES, ETOILES, ZONES } from './parc-vivant.js';
import { eliSVG, pereSVG } from './env-persos.js';

export const W = 1200;
export const H = 760;
export const SOL = 650; // pied des lampadaires
const HAUT = 430; // haut du mât

/** Abscisse du mât de chaque lampadaire ; la tête pivote 30 px à droite. */
export const LAMPE_X = Object.freeze({ l1: 300, l2: 640, l3: 900 });
export const pivot = (id) => ({ x: LAMPE_X[id] + 30, y: HAUT });

export const ZONE_POS = Object.freeze({ A: { x: 150, y: 560 }, B: { x: 470, y: 600 }, C: { x: 1090, y: 600 } });
export const ETOILE_POS = Object.freeze({
  e1: { x: 700, y: 120 }, e2: { x: 760, y: 178 }, e3: { x: 830, y: 128 }, e4: { x: 900, y: 182 }, e5: { x: 962, y: 108 },
});
export const LIEN_D = Object.freeze({
  'A-B': 'M150 560 Q310 512 470 600',
  'B-C': 'M470 600 Q780 520 1090 600',
});
export const SPHERES = Object.freeze({
  l1: { x: 380, y: 495, label: 'Lampadaire 1 : faire pivoter la tête, régler l’interrupteur' },
  l2: { x: 720, y: 495, label: 'Lampadaire 2 : faire pivoter la tête, régler l’interrupteur' },
  l3: { x: 980, y: 495, label: 'Lampadaire 3 : faire pivoter la tête, régler l’interrupteur' },
  enseigne: { x: 742, y: 252, label: 'Enseigne lumineuse : baisser le variateur' },
  bureaux: { x: 1150, y: 262, label: 'Bureaux vides : éteindre les fenêtres' },
  corridor: { x: 565, y: 632, label: 'Corridor écologique : relier les zones naturelles' },
  ciel: { x: 1030, y: 78, label: 'Ciel : relier les étoiles de Cassiopée' },
});

const rad = (d) => (d * Math.PI) / 180;
const f = (n) => n.toFixed(1);

/** Cône de lumière d'une tête orientée à `angle` degrés (0 = vers le sol, 90 = à l'horizontale). */
export function conePath(id, angle, longueur = 300, ouverture = 24) {
  const p = pivot(id);
  const at = (a, l) => ({ x: p.x + l * Math.sin(rad(a)), y: p.y + l * Math.cos(rad(a)) });
  const o = at(angle, 10);
  const g = at(angle - ouverture, longueur);
  const d = at(angle + ouverture, longueur);
  const c = at(angle, longueur * 1.12);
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
  return { x: p.x + (SOL - p.y) * Math.tan(rad(angle)), y: SOL + 18 };
}

// Pseudo-aléatoire déterministe : même ciel à chaque partie.
const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Étoiles de fond : chacune apparaît quand la pollution descend sous son seuil. */
export const ETOILES_FOND = Object.freeze(Array.from({ length: 110 }, (_, i) => ({
  x: Math.round(rnd(i, 1) * W), y: Math.round(14 + rnd(i, 2) * 400), r: +(0.7 + rnd(i, 3) * 1.8).toFixed(1),
  seuil: Math.round(12 + rnd(i, 4) * 60), scintille: rnd(i, 5) > 0.7,
})));

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

function defs() {
  return `<defs>
  <linearGradient id="pv-nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03061a"/><stop offset=".6" stop-color="#0c1638"/><stop offset="1" stop-color="#1c2a52"/></linearGradient>
  <linearGradient id="pv-orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d7f9c"/><stop offset=".55" stop-color="#d8a86f"/><stop offset="1" stop-color="#ffd59a"/></linearGradient>
  <linearGradient id="pv-pelouse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18321f"/><stop offset="1" stop-color="#0a160e"/></linearGradient>
  <linearGradient id="pv-allee" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b5a63"/><stop offset="1" stop-color="#34333b"/></linearGradient>
  <radialGradient id="pv-eau" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#2a4a78"/><stop offset="1" stop-color="#0c1a33"/></radialGradient>
  <radialGradient id="pv-lumiere" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>
  <radialGradient id="pv-glow-sphere" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bff6ff"/><stop offset=".45" stop-color="#6ee7ff" stop-opacity=".8"/><stop offset="1" stop-color="#6ee7ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="pv-faisceau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf0" stop-opacity=".75"/><stop offset="1" stop-color="#fffdf0" stop-opacity=".05"/></linearGradient>
  <pattern id="pv-briques" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#3a3346"/>
    <path d="M0 6 H24 M12 0 V6 M0 12 V6 M24 12 V6" stroke="#2c2636" stroke-width="1.2"/></pattern>
  <pattern id="pv-beton" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#2b3047"/>
    <path d="M0 20 H40 M20 0 V40" stroke="#252a3e" stroke-width="1"/></pattern>
  <filter id="pv-flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="pv-neon" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>`;
}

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
      <circle cx="${p.x}" cy="${p.y}" r="26" fill="transparent"/><circle class="pv-etoile-halo" cx="${p.x}" cy="${p.y}" r="12" fill="url(#pv-lumiere)"/>
      <path d="M${p.x} ${p.y - 9} L${p.x + 2.5} ${p.y - 2.5} L${p.x + 9} ${p.y} L${p.x + 2.5} ${p.y + 2.5} L${p.x} ${p.y + 9} L${p.x - 2.5} ${p.y + 2.5} L${p.x - 9} ${p.y} L${p.x - 2.5} ${p.y - 2.5} Z" fill="#fff"/></g>`;
  }).join('');
  return `<rect width="${W}" height="${H}" fill="url(#pv-nuit)"/>
<g id="pv-etoiles">${fond}</g>
<path class="pv-voie-lactee" d="M-40 420 Q400 160 1240 40" stroke="#c7d2fe" stroke-width="90" fill="none" opacity="0" filter="url(#pv-flou)"/>
<g id="pv-cassiopee">${traces}${etoiles}</g>
<rect id="pv-halo-ciel" width="${W}" height="${H}" fill="url(#pv-orange)" opacity=".85"/>`;
}

function ville() {
  const loin = [[0, 150], [70, 200], [150, 120], [230, 230], [330, 170], [760, 210], [820, 160], [1120, 190]]
    .map(([x, h]) => `<rect x="${x}" y="${470 - h}" width="80" height="${h}" fill="#151a2e"/>
      ${repeat(Math.floor(h / 40), (j) => `<rect class="pv-loin-fenetre" x="${x + 14}" y="${482 - h + j * 40}" width="52" height="10" fill="#ffe29a" opacity=".35"/>`)}`).join('');
  // Immeuble de l'enseigne
  const enseigne = `<g id="pv-immeuble-enseigne">
    <rect x="470" y="330" width="290" height="140" fill="url(#pv-beton)"/>
    <rect x="470" y="330" width="290" height="8" fill="#3c4466"/>
    ${repeat(5, (i) => `<rect x="${490 + i * 54}" y="360" width="34" height="80" fill="#1a2036"/>`)}
    <rect class="pv-reflet" x="470" y="338" width="290" height="132" fill="#ff4fa3" opacity=".35"/>
    <rect x="560" y="315" width="6" height="18" fill="#2a2f45"/><rect x="680" y="315" width="6" height="18" fill="#2a2f45"/>
    <g id="pv-enseigne">
      <rect x="520" y="255" width="210" height="62" rx="10" fill="#22152a" stroke="#4a2c54" stroke-width="3"/>
      <g class="pv-neon" filter="url(#pv-neon)"><rect x="526" y="261" width="198" height="50" rx="8" fill="none" stroke="#ff4fa3" stroke-width="4"/>
      <text x="625" y="297" text-anchor="middle" font-size="30" font-weight="700" font-family="Arial,sans-serif" fill="#ffd1ea">OUVERT 24/7</text></g>
    </g>
  </g>`;
  // Bureaux vides
  const fen = FENETRES.map((id, i) => {
    const x = 890 + (i % 2) * 110;
    const y = 270 + Math.floor(i / 2) * 50; // au-dessus de la tête du lampadaire 3
    return `<g class="pv-fenetre is-allumee" data-fenetre="${id}" role="button" tabindex="0" aria-label="Fenêtre ${i + 1} des bureaux vides">
      <rect x="${x}" y="${y}" width="86" height="40" rx="2" fill="#11152a"/>
      <rect class="pv-fenetre-lumiere" x="${x}" y="${y}" width="86" height="40" rx="2" fill="#ffe9a8"/>
      <path d="M${x + 43} ${y} V${y + 40} M${x} ${y + 20} H${x + 86}" stroke="#2c2636" stroke-width="3"/></g>`;
  }).join('');
  const bureaux = `<g id="pv-bureaux">
    <rect x="860" y="250" width="260" height="220" fill="url(#pv-briques)"/>
    <rect x="852" y="242" width="276" height="12" fill="#4b4258"/>
    <rect class="pv-reflet" x="860" y="250" width="40" height="220" fill="#ff4fa3" opacity=".3"/>
    ${fen}</g>`;
  return `<g class="pv-loin">${loin}</g>${enseigne}${bureaux}`;
}

function arbre(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-7 0 Q-4 -50 -9 -86 L9 -86 Q4 -50 7 0 Z" fill="#3b2a20"/>
    <circle cx="-26" cy="-96" r="36" fill="#173d29"/><circle cx="24" cy="-100" r="38" fill="#1a4630"/>
    <circle cx="0" cy="-132" r="40" fill="#1f5136"/><circle cx="-10" cy="-140" r="22" fill="#2a6644" opacity=".6"/>
    <circle cx="18" cy="-118" r="16" fill="#2a6644" opacity=".45"/></g>`;
}

function sol() {
  const herbes = repeat(46, (i) => {
    const x = 990 + (i * 37) % 220;
    const h = 22 + (i * 13) % 26;
    return `<path d="M${x} 700 q${(i % 3) - 1 * 4} ${-h / 2} ${(i % 2 ? 6 : -6)} ${-h}" stroke="${i % 2 ? '#2f5a33' : '#24482a'}" stroke-width="3" fill="none"/>`;
  });
  return `<rect x="0" y="470" width="${W}" height="${H - 470}" fill="url(#pv-pelouse)"/>
<path d="M0 632 Q300 618 600 640 T1200 628 L1200 690 Q900 700 600 694 T0 690 Z" fill="url(#pv-allee)"/>
<path d="M0 660 Q300 648 600 668 T1200 658" stroke="#76747f" stroke-width="2" stroke-dasharray="14 18" fill="none" opacity=".5"/>
<g id="pv-zone-A">${arbre(90, 600, 1.05)}${arbre(200, 590, 0.85)}${arbre(40, 620, 0.7)}</g>
<g id="pv-zone-B"><ellipse cx="470" cy="600" rx="120" ry="26" fill="url(#pv-eau)"/>
  <ellipse class="pv-reflet-etoiles" cx="470" cy="598" rx="100" ry="16" fill="#cfd8ff" opacity="0"/>
  ${repeat(3, (i) => `<ellipse class="pv-ride" cx="${430 + i * 40}" cy="${598 + (i % 2) * 6}" rx="40" ry="7" fill="none" stroke="#9fb6ff" stroke-width="1.5" style="--d:${i * 1.6}s"/>`)}
  <path d="M360 596 q8 -26 4 -40 M372 600 q2 -22 10 -34 M572 598 q-6 -24 2 -38" stroke="#2f5a33" stroke-width="3" fill="none"/></g>
<g id="pv-zone-C">${herbes}</g>
<g class="pv-reflet-sol"><ellipse cx="620" cy="486" rx="200" ry="14" fill="#ff4fa3" opacity=".35"/></g>`;
}

function lampadaire(id) {
  const x = LAMPE_X[id];
  const p = pivot(id);
  const papillons = repeat(5, (i) => `<circle class="pv-papillon" cx="${p.x}" cy="${p.y + 10}" r="2.6" fill="#f3e6c4" style="--i:${i}"/>`);
  return `<g class="pv-lampe" data-lampe="${id}" data-mode="allume">
  <ellipse class="pv-lueur" cx="${p.x}" cy="${p.y - 60}" rx="110" ry="90" fill="#fff2c7" opacity=".3" filter="url(#pv-flou)"/>
  <path class="pv-cone" d="${conePath(id, 105)}" fill="url(#pv-faisceau)"/>
  <ellipse class="pv-flaque" cx="${p.x}" cy="${SOL + 18}" rx="90" ry="16" fill="#fff4cf" opacity="0"/>
  <rect x="${x - 5}" y="${HAUT}" width="10" height="${SOL - HAUT + 8}" fill="#2a2e3a"/><rect x="${x - 9}" y="${SOL}" width="18" height="12" rx="3" fill="#20232d"/>
  <rect x="${x - 3}" y="${HAUT - 4}" width="36" height="7" rx="3" fill="#2a2e3a"/>
  <g class="pv-tete" transform="rotate(-105 ${p.x} ${p.y})">
    <path d="M${p.x - 18} ${p.y - 4} L${p.x + 18} ${p.y - 4} L${p.x + 11} ${p.y + 12} L${p.x - 11} ${p.y + 12} Z" fill="#3a3f4f"/>
    <ellipse class="pv-ampoule" cx="${p.x}" cy="${p.y + 12}" rx="11" ry="4" fill="#fffbe8"/>
    <circle class="pv-poignee" cx="${p.x}" cy="${p.y + 34}" r="13" fill="none" stroke="#6ee7ff" stroke-width="3"/>
  </g>
  <circle class="pv-prise" cx="${p.x}" cy="${p.y}" r="44" fill="transparent"/>
  <g class="pv-insectes">${papillons}</g>
  <g class="pv-inter" data-lampe="${id}" role="button" tabindex="-1" aria-label="Interrupteur du lampadaire ${id.slice(1)}">
    <rect x="${x - 22}" y="540" width="44" height="58" rx="7" fill="#1b1e28" stroke="#6ee7ff" stroke-width="2"/>
    ${['allume', 'detecteur', 'eteint'].map((m, i) => `<circle class="pv-led pv-led--${m}" cx="${x}" cy="${552 + i * 17}" r="5"/>`).join('')}
    <text x="${x + 30}" y="${557}" font-size="12" fill="#cfe9ff">on</text><text x="${x + 30}" y="${574}" font-size="12" fill="#cfe9ff">⦿ capteur</text><text x="${x + 30}" y="${591}" font-size="12" fill="#cfe9ff">off</text>
  </g>
</g>`;
}

function corridor() {
  const liens = Object.entries(LIEN_D).map(([cle, d]) => `<path id="pv-lien-${cle}" class="pv-lien" data-lien="${cle}" d="${d}"/>
    <g class="pv-lucioles" data-lien="${cle}">${repeat(4, (i) => `<circle r="3.4" fill="#d9ff6b"><animateMotion dur="${5 + i}s" begin="${i * 1.3}s" repeatCount="indefinite" rotate="auto"><mpath href="#pv-lien-${cle}"/></animateMotion></circle>`)}</g>`).join('');
  const zones = Object.entries(ZONE_POS).map(([z, p]) => `<g class="pv-zone" data-zone="${z}" role="button" tabindex="-1" aria-label="Zone naturelle : ${ZONES[z]}">
    <circle cx="${p.x}" cy="${p.y}" r="30" fill="#0b2a1c" fill-opacity=".55" stroke="#7cf0a8" stroke-width="3"/>
    <text x="${p.x}" y="${p.y + 52}" text-anchor="middle" font-size="18" font-weight="700" fill="#c8ffd9">${ZONES[z]}</text>
    <text x="${p.x}" y="${p.y + 7}" text-anchor="middle" font-size="22">${{ A: '🌳', B: '💧', C: '🌾' }[z]}</text></g>`).join('');
  // Le voyageur : un petit hérisson qui tente le passage entre deux zones (animé par parc-vivant-ui.js)
  const voyageur = `<g id="pv-voyageur" class="pv-voyageur" aria-hidden="true"><g class="pv-voyageur-corps">
    <ellipse cx="0" cy="-9" rx="17" ry="11" fill="#6b4a2f"/>
    ${repeat(7, (i) => `<path d="M${-14 + i * 4.5} -14 l2 -9 l2 9z" fill="#4a3220"/>`)}
    <ellipse cx="14" cy="-6" rx="7" ry="5.5" fill="#b08a66"/><circle cx="20" cy="-7" r="2" fill="#1b1b1b"/>
    <circle cx="16" cy="-8.5" r="1.4" fill="#1b1b1b"/>
    <circle class="pv-voyageur-lueur" cx="0" cy="-9" r="26" fill="#d9ff6b" opacity="0"/></g></g>`;
  return `<g id="pv-corridor">${liens}${zones}${voyageur}</g>`;
}

function faune() {
  return `<g id="pv-herisson" transform="translate(250 612)">
    <ellipse cx="0" cy="0" rx="22" ry="13" fill="#5a4636"/>${repeat(9, (i) => `<path d="M${-18 + i * 4.5} -6 l2 -12 l2 12" fill="#3b2d22"/>`)}
    <ellipse cx="22" cy="3" rx="9" ry="6" fill="#c9a888"/><circle cx="30" cy="2" r="2" fill="#111"/><circle cx="24" cy="0" r="1.4" fill="#111"/></g>
  <g id="pv-chouette" transform="translate(208 470)"><ellipse cx="0" cy="0" rx="13" ry="18" fill="#8a6b4a"/>
    <circle cx="-5" cy="-6" r="5" fill="#ffe48a"/><circle cx="5" cy="-6" r="5" fill="#ffe48a"/><circle cx="-5" cy="-6" r="2" fill="#111"/><circle cx="5" cy="-6" r="2" fill="#111"/>
    <path d="M-2 0 L0 4 L2 0 Z" fill="#f0b24a"/></g>
  <g id="pv-papillons-nuit">${repeat(6, (i) => `<g class="pv-phalene" style="--i:${i}"><path d="M0 0 q-10 -8 -12 2 q6 4 12 -2 q10 -8 12 2 q-6 4 -12 -2" fill="#e9dcc0" transform="translate(${960 + (i % 3) * 50} ${560 - (i % 2) * 30})"/></g>`)}</g>`;
}

function passant() {
  return `<g id="pv-passant" transform="translate(-60 0)">
    <ellipse cx="0" cy="684" rx="16" ry="4" fill="#000" opacity=".4"/>
    <rect x="-8" y="636" width="7" height="46" rx="3" fill="#232837"/><rect x="2" y="636" width="7" height="46" rx="3" fill="#1c2030"/>
    <path d="M-14 586 Q0 578 14 586 L16 642 L-16 642 Z" fill="#8c3b3b"/>
    <circle cx="0" cy="570" r="12" fill="#c58c63"/><path d="M-12 566 Q0 552 12 566 Q6 560 0 560 Q-6 560 -12 566 Z" fill="#2a1d16"/>
    <rect x="12" y="598" width="12" height="16" rx="2" fill="#4a3a2a"/>
    <g class="pv-doute"><circle cx="18" cy="540" r="12" fill="#fff"/><text x="18" y="546" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">?</text></g>
  </g>`;
}

function spheres() {
  return Object.entries(SPHERES).map(([cible, p]) => `<g class="pv-sphere" data-cible="${cible}" role="button" tabindex="0" aria-label="${p.label}">
    <circle cx="${p.x}" cy="${p.y}" r="34" fill="transparent"/>
    <circle class="pv-sphere-halo" cx="${p.x}" cy="${p.y}" r="26" fill="url(#pv-glow-sphere)"/>
    <circle class="pv-sphere-coeur" cx="${p.x}" cy="${p.y}" r="9" fill="#e9fdff"/>
    <path class="pv-sphere-ok" d="M${p.x - 7} ${p.y} l5 6 l10 -12" stroke="#0b3b2a" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`).join('');
}

function variateur() {
  return `<g class="pv-variateur" role="slider" tabindex="-1" aria-label="Variateur de l’enseigne" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
    <rect x="752" y="232" width="56" height="150" rx="10" fill="#141824" stroke="#6ee7ff" stroke-width="2"/>
    <rect x="776" y="248" width="8" height="120" rx="4" fill="#2c3550"/>
    <rect class="pv-variateur-niveau" x="776" y="248" width="8" height="120" rx="4" fill="#ff4fa3"/>
    <g class="pv-variateur-bouton"><rect x="760" y="242" width="40" height="14" rx="5" fill="#e9ecf5"/><rect x="766" y="247" width="28" height="3" fill="#8a93ab"/></g>
  </g>`;
}

/** Place un personnage (son <svg> racine) dans la scène. */
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);

/** Scène complète du parc de 2042, à l'état de départ. */
export function parcSVG() {
  const lampes = LAMPES.map((id) => lampadaire(id)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Le parc de 2042, en pleine nuit">
${defs()}${ciel()}${ville()}${sol()}${faune()}${corridor()}${lampes}${passant()}
<g id="pv-famille">
  ${place(eliSVG('repos'), 660, 512, 104, 208)}
  ${place(pereSVG('repos'), 738, 450, 128, 316)}
</g>
${variateur()}${spheres()}</svg>`;
}
