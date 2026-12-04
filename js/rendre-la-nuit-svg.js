// Plus utilisé dans la version finale : remplacé en 2042 par le mini-jeu « Parc vivant » (js/parc-vivant*.js).
// Conservé pour que l'équipe décide elle-même de le supprimer.
// Vue du mini-jeu « Rendre la nuit » : chaîne SVG pure, calculée à partir des réglages.
import { estReussi } from './rendre-la-nuit.js';

const LAMPES = { commerces: 70, residentiel: 200, parcs: 330 };
const COULEURS = { blanc: '#f5f7ff', ambre: '#ffb347' };

const rnd = (i, k) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// Mélange deux couleurs hexadécimales (t = 0 → a, t = 1 → b).
const mix = (a, b, t) => {
  const pa = a.match(/\w\w/g).map((h) => Number.parseInt(h, 16));
  const pb = b.match(/\w\w/g).map((h) => Number.parseInt(h, 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

function lampe(x, couleur, versLeCiel) {
  const lumiere = versLeCiel
    ? `<circle cx="${x}" cy="88" r="34" fill="${couleur}" opacity=".35"/>`
    : `<polygon points="${x - 6},100 ${x + 6},100 ${x + 26},150 ${x - 26},150" fill="${couleur}" opacity=".3"/>`;
  return `<g class="lamp">${lumiere}<rect x="${x - 2}" y="98" width="4" height="52" fill="#2d3436"/><rect x="${x - 8}" y="94" width="16" height="6" rx="3" fill="${couleur}"/></g>`;
}

export function vueNuitSVG(reglages, indicateurs) {
  const t = indicateurs.etoiles / 100;
  const ciel = mix('a49fbf', '0b1636', t);
  const horizon = mix('fff1c1', '1b2a4a', t);
  const nbEtoiles = Math.round(indicateurs.etoiles / 4);
  const etoiles = Array.from({ length: nbEtoiles }, (_, i) =>
    `<circle class="star" cx="${(rnd(i, 1) * 400).toFixed(0)}" cy="${(6 + rnd(i, 2) * 80).toFixed(0)}" r="${(0.6 + rnd(i, 3) * 1.4).toFixed(1)}" fill="#fff"/>`).join('');
  const couleur = COULEURS[reglages.couleur] ?? COULEURS.blanc;
  const lampes = Object.entries(LAMPES)
    .filter(([zone]) => reglages.zones[zone])
    .map(([, x]) => lampe(x, couleur, reglages.orientation === 'ciel')).join('');
  const luciole = estReussi(indicateurs)
    ? '<g class="luciole"><circle cx="300" cy="128" r="9" fill="#d4ff6b" opacity=".35"/><circle cx="300" cy="128" r="3" fill="#eaff9e"/></g>'
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180" role="img" aria-label="Aperçu de la ville et de son ciel">
<defs><linearGradient id="nuit-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ciel}"/><stop offset="1" stop-color="${horizon}"/></linearGradient></defs>
<rect width="400" height="180" fill="url(#nuit-ciel)"/>${etoiles}
<rect x="20" y="96" width="44" height="54" fill="#2f2b40"/><rect x="96" y="80" width="40" height="70" fill="#2f2b40"/>
<rect x="160" y="104" width="28" height="46" fill="#2f2b40"/><rect x="214" y="90" width="38" height="60" fill="#2f2b40"/>
<circle cx="300" cy="112" r="20" fill="#2e5e3a"/><circle cx="352" cy="108" r="22" fill="#2e5e3a"/>
${lampes}${luciole}<rect y="150" width="400" height="30" fill="#3b3f4a"/></svg>`;
}
