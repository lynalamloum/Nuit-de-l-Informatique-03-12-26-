// Générateurs SVG (chaînes de caractères pures → testables sans navigateur).
// Décors de fond par époque, silhouettes de figurants, disque de la roue.
import { DECORS_2042 } from './svg-2042.js';

const wrap = (theme, body, sky) => `<svg data-theme="${theme}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sky-${theme}" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
<rect width="1600" height="700" fill="url(#sky-${theme})"/>${body}</svg>`;

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

// Double hélice d'ADN stylisée
const helix = (x, y, h, color, op = 0.5) => repeat(14, (i) => {
  const t = i / 13;
  const yy = y + t * h;
  const dx = Math.sin(t * Math.PI * 3) * 40;
  return `<circle cx="${x + dx}" cy="${yy}" r="6" fill="${color}" opacity="${op}"/><circle cx="${x - dx}" cy="${yy}" r="6" fill="${color}" opacity="${op}"/><line x1="${x + dx}" y1="${yy}" x2="${x - dx}" y2="${yy}" stroke="${color}" stroke-width="2" opacity="${op * 0.6}"/>`;
});

const DECORS = {
  // Oslo 2014 : scène du Nobel, rideaux, médaille
  t2014: () => wrap('t2014', `
    <rect x="0" y="0" width="230" height="700" fill="#6b1420"/><rect x="1370" y="0" width="230" height="700" fill="#6b1420"/>
    ${repeat(6, (i) => `<rect x="${i * 38}" y="0" width="14" height="700" fill="#4d0d16" opacity=".6"/><rect x="${1380 + i * 38}" y="0" width="14" height="700" fill="#4d0d16" opacity=".6"/>`)}
    <circle cx="800" cy="210" r="120" fill="#d9a62e" opacity=".9"/><circle cx="800" cy="210" r="96" fill="none" stroke="#f6d77a" stroke-width="6"/>
    <text x="800" y="225" text-anchor="middle" font-size="44" font-family="Georgia,serif" fill="#5a3d07">NOBEL</text>
    <rect x="0" y="560" width="1600" height="140" fill="#2a1b12"/><rect x="0" y="555" width="1600" height="10" fill="#d9a62e" opacity=".7"/>`,
  ['#1a1033', '#3b1d4a', '#5a2a3c']),

  // 2034 : centre de régénération — cabines vitrées, bras robotisés, hologramme ADN
  t2034: () => wrap('t2034', `
    ${repeat(5, (i) => `<g transform="translate(${120 + i * 300},170)">
      <rect width="190" height="360" rx="95" fill="#bff3ff" opacity=".35" stroke="#7fe3ff" stroke-width="4"/>
      <rect x="20" y="300" width="150" height="12" rx="6" fill="#7fe3ff" opacity=".7"/>
      <path d="M95 -170 L95 -40 L140 20" stroke="#c8d6e5" stroke-width="12" fill="none" stroke-linecap="round"/>
      <circle cx="95" cy="-40" r="12" fill="#8395a7"/><circle cx="140" cy="20" r="8" fill="#48dbfb"/></g>`)}
    ${helix(800, 60, 380, '#48dbfb', 0.35)}
    <rect x="0" y="560" width="1600" height="140" fill="#dfe9f3"/><rect x="0" y="560" width="1600" height="4" fill="#7fe3ff"/>`,
  ['#f5fbff', '#d7eef9', '#b8dcef']),

  // 2012 : deux labos (France / USA), tableau avec Cas9, ciseaux sur l'ADN
  t2012: () => wrap('t2012', `
    <rect x="0" y="0" width="800" height="700" fill="#1e3a5f" opacity=".35"/>
    <rect x="800" y="0" width="800" height="700" fill="#1f5f4a" opacity=".3"/>
    <line x1="800" y1="0" x2="800" y2="560" stroke="#fff" stroke-width="3" stroke-dasharray="14 12" opacity=".5"/>
    <rect x="520" y="90" width="560" height="250" rx="10" fill="#203430" stroke="#8a6d3b" stroke-width="10"/>
    <text x="800" y="170" text-anchor="middle" font-size="46" font-family="Courier New,monospace" fill="#e8f5e9">CRISPR-Cas9</text>
    <text x="800" y="235" text-anchor="middle" font-size="30" font-family="Courier New,monospace" fill="#c8e6c9">ARN guide + Cas9 → ✂ ADN</text>
    <text x="800" y="295" text-anchor="middle" font-size="26" font-family="Courier New,monospace" fill="#a5d6a7">…ATG-CCG-[✂]-TTA…</text>
    <text x="400" y="420" text-anchor="middle" font-size="34" fill="#fff" opacity=".6">🇫🇷</text>
    <text x="1200" y="420" text-anchor="middle" font-size="34" fill="#fff" opacity=".6">🇺🇸</text>
    <rect x="0" y="560" width="1600" height="140" fill="#2d3436"/>
    ${repeat(8, (i) => `<rect x="${60 + i * 190}" y="520" width="60" height="40" rx="6" fill="#74b9ff" opacity=".5"/>`)}`,
  ['#dfe6e9', '#b2bec3', '#636e72']),

  // Kyoto 2006 : labo, fenêtre shoji, cerisier, microscope, boîtes de Petri
  t2006: () => wrap('t2006', `
    <rect x="1080" y="60" width="420" height="330" fill="#fff6e6" stroke="#5d4037" stroke-width="12"/>
    ${repeat(3, (i) => `<line x1="${1080 + (i + 1) * 105}" y1="60" x2="${1080 + (i + 1) * 105}" y2="390" stroke="#5d4037" stroke-width="5"/>`)}
    ${repeat(2, (i) => `<line x1="1080" y1="${60 + (i + 1) * 110}" x2="1500" y2="${60 + (i + 1) * 110}" stroke="#5d4037" stroke-width="5"/>`)}
    ${repeat(18, (i) => `<circle cx="${1110 + (i * 53) % 380}" cy="${90 + (i * 37) % 260}" r="${10 + (i % 3) * 4}" fill="#f8a5c2" opacity=".75"/>`)}
    <g transform="translate(190,250)" fill="#37474f"><rect x="40" y="250" width="160" height="30" rx="8"/><rect x="100" y="60" width="30" height="200"/><rect x="70" y="0" width="40" height="110" rx="10" transform="rotate(-25 90 55)"/><rect x="60" y="180" width="110" height="14"/></g>
    ${repeat(6, (i) => `<ellipse cx="${520 + i * 85}" cy="540" rx="34" ry="12" fill="#ffe0b2" stroke="#bcaaa4" stroke-width="3"/><circle cx="${520 + i * 85}" cy="538" r="${4 + (i % 3) * 2}" fill="#ff8a65" opacity=".8"/>`)}
    <rect x="0" y="555" width="1600" height="145" fill="#8d6e63"/><rect x="0" y="550" width="1600" height="10" fill="#6d4c41"/>`,
  ['#fff3e0', '#ffe0b2', '#ffcc80']),

  // 2042 : chaleur, soleil énorme, horizon qui a changé (à affiner par l'équipe 2042)
  t2042: () => wrap('t2042', `
    <circle cx="1150" cy="230" r="190" fill="#ffb142" opacity=".85"/><circle cx="1150" cy="230" r="260" fill="#ff793f" opacity=".2"/>
    ${repeat(7, (i) => `<rect x="${80 + i * 210}" y="${300 + (i % 3) * 40}" width="${90 + (i % 2) * 40}" height="${300 - (i % 3) * 40}" fill="#2c2c54" opacity=".55"/>`)}
    <rect x="0" y="520" width="1600" height="180" fill="#227093" opacity=".75"/>
    ${repeat(10, (i) => `<path d="M${i * 170} 540 q40 -18 80 0 t80 0" stroke="#d1ccc0" stroke-width="3" fill="none" opacity=".6"/>`)}`,
  ['#ffda79', '#ff9f43', '#cc4a1c']),

  ...DECORS_2042, // décors de la partie Environnement (js/svg-2042.js)

  default: () => wrap('default', '', ['#222', '#444']),
};

export function decorFor(theme) {
  return (DECORS[theme] ?? DECORS.default)();
}

const PALETTE = [
  ['#5f27cd', '#341f97'], ['#10ac84', '#0b7a5e'], ['#ee5253', '#b33939'],
  ['#2e86de', '#1b4f72'], ['#ff9f43', '#c56f1b'], ['#576574', '#2f3640'],
];

// Silhouette générique (pas un personnage connu) : tête + corps + bras.
export function figurantSVG(index) {
  const [main, dark] = PALETTE[index % PALETTE.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200" aria-hidden="true">
<circle cx="50" cy="32" r="22" fill="${dark}"/>
<path d="M18 200 V95 q0 -38 32 -38 q32 0 32 38 V200 Z" fill="${main}"/>
<path d="M20 100 q-10 40 -4 70" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M80 100 q10 40 4 70" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/></svg>`;
}

// Disque de la roue : un segment par année, centré à i * seg (sens horaire depuis le haut).
export function wheelSVG(years) {
  const n = years.length;
  const seg = 360 / n;
  const R = 96;
  const pt = (deg, r) => {
    const a = (deg * Math.PI) / 180;
    return `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
  };
  const colors = ['#1e272e', '#2f3542'];
  return years.map((y, i) => {
    const c = i * seg;
    const d = `M0 0 L${pt(c - seg / 2, R)} A${R} ${R} 0 0 1 ${pt(c + seg / 2, R)} Z`;
    return `<g class="seg ${i % 2 ? 'seg--b' : 'seg--a'}" data-year="${y}">
<path d="${d}" fill="${colors[i % 2]}" stroke="#ffd166" stroke-width="1.2"/>
<text transform="rotate(${c}) translate(0 -66)" text-anchor="middle" dominant-baseline="middle">${y}</text></g>`;
  }).join('') + `<circle r="${R}" fill="none" stroke="#ffd166" stroke-width="4"/>`;
}
