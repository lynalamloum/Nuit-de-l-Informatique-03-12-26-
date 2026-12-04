// Décors de la partie « Environnement » (2042 → 2018). Chaînes SVG pures.
// Même cadre que js/svg.js : viewBox 1600×700, sol vers y = 560.

const wrap = (theme, body, sky) => `<svg data-theme="${theme}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sky-${theme}" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
<rect width="1600" height="700" fill="url(#sky-${theme})"/>${body}</svg>`;

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

// Pseudo-aléatoire déterministe (même dessin à chaque affichage, donc testable).
const rnd = (i, k = 0) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const stars = (n, { top = 0, height = 520, seed = 0, max = 3 } = {}) => repeat(n, (i) => {
  const x = (rnd(i, seed) * 1600).toFixed(0);
  const y = (top + rnd(i, seed + 1) * height).toFixed(0);
  const r = (0.8 + rnd(i, seed + 2) * (max - 0.8)).toFixed(1);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${(0.4 + rnd(i, seed + 3) * 0.6).toFixed(2)}"/>`;
});

// Lampadaire LED blanc avec son halo
const lamp = (x, color = '#f5f7ff') => `<g transform="translate(${x},0)">
<rect x="-4" y="390" width="8" height="170" fill="#2d3436"/><rect x="-4" y="390" width="46" height="8" fill="#2d3436"/>
<ellipse cx="38" cy="402" rx="16" ry="6" fill="${color}"/>
<circle cx="38" cy="404" r="90" fill="${color}" opacity=".18"/><polygon points="24,406 52,406 110,560 -34,560" fill="${color}" opacity=".12"/></g>`;

export const DECORS_2042 = {
  // 2042, 3 h 17 du matin : ville éclairée comme en plein jour, ciel sans étoiles
  'ville-2042': () => wrap('ville-2042', `
    <ellipse cx="800" cy="560" rx="1100" ry="260" fill="#fff6d5" opacity=".35"/>
    ${repeat(9, (i) => {
      const w = 120 + (i % 3) * 30;
      const h = 230 + ((i * 53) % 150);
      const x = i * 180 - 20;
      return `<g><rect x="${x}" y="${560 - h}" width="${w}" height="${h}" fill="#34304a"/>
      ${repeat(Math.floor(h / 45), (j) => `<rect x="${x + 14}" y="${575 - h + j * 45}" width="${w - 28}" height="24" rx="3" fill="${['#74b9ff', '#fd79a8', '#ffeaa7', '#55efc4'][(i + j) % 4]}" opacity=".85"/>`)}</g>`;
    })}
    <rect x="1000" y="300" width="300" height="70" rx="8" fill="#e84393"/><text x="1150" y="347" text-anchor="middle" font-size="34" font-family="Arial,sans-serif" font-weight="bold" fill="#fff">OUVERT 24/7</text>
    ${repeat(7, (i) => lamp(60 + i * 240))}
    <g transform="translate(1290,0)">${repeat(3, (i) => `<rect x="${i * 90 + 26}" y="470" width="12" height="90" fill="#5d4037"/><circle cx="${i * 90 + 32}" cy="450" r="46" fill="#3d7a4a"/>`)}</g>
    <rect x="0" y="560" width="1600" height="140" fill="#57606f"/><rect x="0" y="600" width="1600" height="6" fill="#dfe4ea" opacity=".6"/>`,
  ['#8e8aa6', '#cfc6b0', '#fff1c1']),

  // Août 2018, Cévennes : ciel étoilé, Voie lactée, étoiles filantes, montagnes
  'cevennes-2018': () => wrap('cevennes-2018', `
    <g transform="rotate(-18 800 260)" opacity=".5">
      <ellipse cx="800" cy="260" rx="900" ry="80" fill="#c7d2fe" opacity=".25"/>
      <ellipse cx="800" cy="260" rx="760" ry="40" fill="#e0e7ff" opacity=".3"/>
    </g>
    ${stars(220, { height: 430, seed: 3 })}
    ${stars(60, { top: 180, height: 140, seed: 9, max: 1.6 })}
    <line x1="260" y1="90" x2="420" y2="150" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/>
    <line x1="1150" y1="60" x2="1260" y2="110" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>
    <path d="M0 470 L180 360 L330 430 L520 320 L700 420 L900 340 L1080 430 L1260 350 L1450 420 L1600 380 L1600 700 L0 700 Z" fill="#141c33"/>
    <path d="M0 520 L220 450 L430 500 L640 440 L860 510 L1100 455 L1340 515 L1600 470 L1600 700 L0 700 Z" fill="#0b1124"/>
    <g fill="#2d3a5a"><rect x="380" y="500" width="60" height="16" rx="6" transform="rotate(-30 410 508)"/><rect x="404" y="512" width="6" height="48"/>
    <rect x="1160" y="500" width="60" height="16" rx="6" transform="rotate(-25 1190 508)"/><rect x="1184" y="512" width="6" height="48"/></g>
    <rect x="0" y="560" width="1600" height="140" fill="#070b18"/>`,
  ['#02040f', '#0b1636', '#1b2a4a']),

  // Transition vers 2038 : les étoiles laissent place au code
  'code-2018': () => wrap('code-2018', `
    ${stars(70, { height: 200, seed: 21 })}
    ${repeat(22, (i) => {
      const y = 150 + i * 20;
      const op = Math.min(1, 0.15 + i * 0.04).toFixed(2);
      const line = ['if (ville.productive) { eclairage++; }', 'objectif = maximiser(activite);', '// biodiversite : non specifiee', 'for (const rue of ville) allumer(rue);', 'return succes; // 100 %'][i % 5];
      return `<text x="${330 + (i % 4) * 50}" y="${y}" font-size="18" font-family="Courier New,monospace" fill="#55efc4" opacity="${op}">${line}</text>`;
    })}
    <rect x="0" y="560" width="1600" height="140" fill="#05080f"/>`,
  ['#02040f', '#03120d', '#05080f']),
};
