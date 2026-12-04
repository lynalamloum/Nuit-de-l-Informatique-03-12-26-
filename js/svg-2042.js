// Décors de la partie « Environnement » (2042 → 2018). Chaînes SVG pures.
// Même cadre que js/svg.js : viewBox 1600×700, sol vers y = 560.
// Les décors sont faits de couches nommées (classes env-…) : js/env-scene.js et le CSS
// les font évoluer au fil des répliques (le ciel s'assombrit, les halos s'éteignent, les étoiles apparaissent…).

const wrap = (theme, body, sky) => `<svg data-theme="${theme}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sky-${theme}" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>
<filter id="env-flou-${theme}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="env-flou-leger-${theme}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<rect width="1600" height="700" fill="url(#sky-${theme})"/>${body}</svg>`;

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

// Pseudo-aléatoire déterministe (même dessin à chaque affichage, donc testable).
const rnd = (i, k = 0) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const stars = (n, { top = 0, height = 520, seed = 0, max = 3, cls = '' } = {}) => repeat(n, (i) => {
  const x = (rnd(i, seed) * 1600).toFixed(0);
  const y = (top + rnd(i, seed + 1) * height).toFixed(0);
  const r = (0.8 + rnd(i, seed + 2) * (max - 0.8)).toFixed(1);
  const d = (rnd(i, seed + 4) * 3.5).toFixed(2);
  return `<circle class="${cls}${rnd(i, seed + 5) > 0.75 ? ' env-scintille' : ''}" cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${(0.45 + rnd(i, seed + 3) * 0.55).toFixed(2)}" style="--d:${d}s"/>`;
});

const arbre = (x, y, s = 1, c = ['#1d4a30', '#235a3a', '#2c6b46']) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-8 0 Q-4 -60 -10 -100 L10 -100 Q4 -60 8 0 Z" fill="#3a2a1f"/>
<g class="env-feuillage" style="--d:${((x * 7) % 10) / 4}s"><circle cx="-34" cy="-110" r="44" fill="${c[0]}"/><circle cx="32" cy="-114" r="46" fill="${c[0]}"/>
<circle cx="0" cy="-150" r="50" fill="${c[1]}"/><circle cx="-14" cy="-164" r="26" fill="${c[2]}" opacity=".7"/>
<circle cx="22" cy="-136" r="20" fill="${c[2]}" opacity=".5"/></g></g>`;

// Lampadaire de 2042 : tête orientée vers le ciel (halo), et le même faisceau redressé vers le sol (la nuit).
const lampadaire = (x, i) => `<g class="env-lampe" style="--i:${i}">
<rect x="${x - 5}" y="372" width="10" height="190" fill="#262a36"/><rect x="${x - 5}" y="370" width="48" height="8" rx="3" fill="#262a36"/>
<g class="env-halo"><circle cx="${x + 40}" cy="372" r="120" fill="#fff6d8" opacity=".22"/>
<path d="M${x + 30} 368 L${x - 40} 120 Q${x + 40} 90 ${x + 130} 130 L${x + 52} 368 Z" fill="#fff8e2" opacity=".2"/></g>
<g class="env-cone-sol"><path d="M${x + 30} 384 L${x - 20} 560 L${x + 100} 560 L${x + 50} 384 Z" fill="#ffd89a" opacity=".22"/>
<ellipse cx="${x + 40}" cy="562" rx="70" ry="10" fill="#ffd89a" opacity=".3"/></g>
<path d="M${x + 24} 366 L${x + 56} 366 L${x + 50} 384 L${x + 30} 384 Z" fill="#3a3f4f"/>
<ellipse class="env-ampoule" cx="${x + 40}" cy="380" rx="10" ry="4" fill="#fffbe8"/></g>`;

const immeuble = (x, w, h, i, fond = '#2c2a40') => `<g>
<rect x="${x}" y="${560 - h}" width="${w}" height="${h}" fill="${fond}"/>
<rect x="${x}" y="${560 - h}" width="${w}" height="${h}" fill="url(#env-briques)" opacity=".5"/>
<rect x="${x - 4}" y="${556 - h}" width="${w + 8}" height="8" fill="#3d3a55"/>
${repeat(Math.floor((h - 30) / 46), (j) => repeat(Math.floor((w - 20) / 40), (k) => {
    const allumee = (i + j + k) % 3 !== 0;
    return `<rect class="${allumee ? 'env-fenetre' : ''}" x="${x + 14 + k * 40}" y="${578 - h + j * 46}" width="26" height="30" rx="2" fill="${allumee ? '#ffe9a8' : '#191a2b'}" style="--d:${((j + k) % 5) * 0.4}s"/>`;
  }))}</g>`;

export const DECORS_2042 = {
  // 2042, 3 h 17 du matin : un parc en ville, éclairé comme en plein jour.
  // Au fil des répliques : insectes autour des lampes, oiseaux désorientés, puis la nuit revient.
  'ville-2042': () => wrap('ville-2042', `
  <defs>
    <linearGradient id="env-nuit-2042" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040f"/><stop offset=".55" stop-color="#0b1636"/><stop offset="1" stop-color="#1d2b50"/></linearGradient>
    <pattern id="env-briques" width="26" height="13" patternUnits="userSpaceOnUse"><path d="M0 6.5 H26 M13 0 V6.5 M0 13 V6.5 M26 13 V6.5" stroke="#1d1b2c" stroke-width="1.3"/></pattern>
    <linearGradient id="env-pelouse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d5a37"/><stop offset="1" stop-color="#16301d"/></linearGradient>
    <linearGradient id="env-allee" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b8994"/><stop offset="1" stop-color="#55535e"/></linearGradient>
  </defs>
  <rect class="env-ciel-nuit" width="1600" height="700" fill="url(#env-nuit-2042)"/>
  <g class="env-etoiles">${stars(200, { height: 400, seed: 31, max: 3.6, cls: 'env-etoile' })}</g>
  <path class="env-voie" d="M-60 360 Q600 120 1660 60" stroke="#c7d2fe" stroke-width="120" fill="none" filter="url(#env-flou-ville-2042)"/>
  <g class="env-constel" stroke="#9fe3ff" stroke-width="2.5" fill="#fff">
    <path d="M980 120 L1040 175 L1110 128 L1180 182 L1244 110" fill="none"/>
    ${[[980, 120], [1040, 175], [1110, 128], [1180, 182], [1244, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}
  </g>
  <ellipse class="env-brume" cx="800" cy="520" rx="1100" ry="300" fill="#fff4d2" opacity=".45" filter="url(#env-flou-ville-2042)"/>
  <g class="env-plan-loin">
    ${repeat(12, (i) => { const h = 150 + ((i * 71) % 130); const x = i * 140 - 30; return `<rect x="${x}" y="${470 - h}" width="120" height="${h + 90}" fill="#3e3b57" opacity=".8"/>${repeat(Math.floor(h / 36), (j) => `<rect class="env-fenetre" x="${x + 16}" y="${484 - h + j * 36}" width="88" height="10" fill="#fff0bf" opacity=".55" style="--d:${(j % 4) * 0.5}s"/>`)}`; })}
  </g>
  <g class="env-plan-milieu">
    ${immeuble(20, 190, 300, 0)}${immeuble(230, 150, 240, 1, '#33304a')}
    ${immeuble(1180, 170, 280, 2, '#33304a')}${immeuble(1370, 220, 330, 3)}
    <g class="env-enseigne"><rect x="1186" y="226" width="200" height="56" rx="8" fill="#22152a"/>
      <rect class="env-neon" x="1192" y="232" width="188" height="44" rx="6" fill="none" stroke="#ff4fa3" stroke-width="4"/>
      <text class="env-neon" x="1286" y="264" text-anchor="middle" font-size="26" font-weight="700" font-family="Arial,sans-serif" fill="#ffd1ea">OUVERT 24/7</text>
      <rect class="env-neon-reflet" x="1180" y="282" width="170" height="278" fill="#ff4fa3" opacity=".18"/></g>
  </g>
  <rect x="0" y="470" width="1600" height="230" fill="url(#env-pelouse)"/>
  <g class="env-arbres">${arbre(470, 520, 1.1)}${arbre(640, 505, 0.9, ['#1a4229', '#215236', '#2a6142'])}${arbre(1010, 520, 1.15)}${arbre(860, 500, 0.8)}</g>
  <path d="M0 560 Q400 540 800 566 T1600 552 L1600 610 Q1200 626 800 618 T0 612 Z" fill="url(#env-allee)"/>
  <g class="env-banc" transform="translate(700 520)"><rect x="0" y="20" width="120" height="10" rx="3" fill="#6b4a33"/><rect x="0" y="0" width="120" height="8" rx="3" fill="#7a573d"/>
    <rect x="10" y="30" width="8" height="24" fill="#2a2e3a"/><rect x="102" y="30" width="8" height="24" fill="#2a2e3a"/></g>
  ${[90, 400, 760, 1100, 1440].map((x, i) => lampadaire(x, i)).join('')}
  <g class="env-insectes" transform="translate(440 380)">${repeat(14, (i) => `<g class="env-insecte" style="--i:${i % 9}"><path d="M0 0 q-7 -6 -9 1 q4 3 9 -1 q7 -6 9 1 q-4 3 -9 -1" fill="#f6ecd0"/></g>`)}</g>
  <g class="env-oiseaux">${repeat(7, (i) => `<path class="env-oiseau" d="M0 0 q8 -8 16 0 q8 -8 16 0" stroke="#2a2440" stroke-width="3" fill="none" style="--i:${i}"/>`)}</g>
  <g class="env-luciole"><circle r="14" fill="#d9ff6b" opacity=".35" filter="url(#env-flou-leger-ville-2042)"/><circle r="4" fill="#f2ffb8"/></g>
  <g class="env-animaux">
    <g class="env-chouette" style="--d:2.5s" transform="translate(1030 392)"><ellipse cx="0" cy="0" rx="16" ry="22" fill="#7a5c3e"/>
      <path d="M-14 -14 L-10 -26 L-4 -16 Z M14 -14 L10 -26 L4 -16 Z" fill="#7a5c3e"/><ellipse cx="0" cy="6" rx="10" ry="13" fill="#b89a74"/>
      <circle cx="-6" cy="-8" r="6" fill="#ffe48a"/><circle cx="6" cy="-8" r="6" fill="#ffe48a"/><circle cx="-6" cy="-8" r="2.6" fill="#111"/><circle cx="6" cy="-8" r="2.6" fill="#111"/>
      <path d="M-2 -2 L0 3 L2 -2 Z" fill="#e0a040"/></g>
    <g class="env-herisson" style="--d:3.5s"><g transform="translate(0 586)"><ellipse cx="0" cy="0" rx="24" ry="14" fill="#5a4636"/>
      ${repeat(10, (i) => `<path d="M${-20 + i * 4.4} -7 l2 -12 l2 12" fill="#3b2d22"/>`)}
      <ellipse cx="24" cy="3" rx="10" ry="6.5" fill="#c9a888"/><circle cx="33" cy="2" r="2.2" fill="#111"/><circle cx="26" cy="0" r="1.5" fill="#111"/></g></g>
    <g class="env-chauve-souris" style="--d:1s"><path d="M0 0 q-10 -12 -26 -6 q8 2 10 8 q6 -6 16 -2 q10 -4 16 2 q2 -6 10 -8 q-16 -6 -26 6 Z" fill="#1a1528"/></g>
    ${repeat(5, (i) => `<g class="env-phalene" style="--i:${i};--d:${2 + i * 0.6}s"><path d="M0 0 q-9 -7 -11 2 q5 4 11 -2 q9 -7 11 2 q-5 4 -11 -2" fill="#e9dcc0" transform="translate(${430 + i * 230} ${330 + (i % 2) * 60})"/></g>`)}
  </g>
  <g class="env-holo" transform="translate(620 60)">
    <rect width="360" height="200" rx="14" fill="#06263a" fill-opacity=".72" stroke="#6ee7ff" stroke-width="3"/>
    <rect x="14" y="14" width="332" height="128" rx="8" fill="#030b1c"/>
    ${stars(40, { top: 0, height: 1, seed: 77, max: 1.6 }).replace(/cx="(\d+)" cy="(\d+)"/g, (m, x) => `cx="${20 + (Number(x) % 320)}" cy="${20 + (Number(x) * 7) % 80}"`)}
    <path d="M14 142 L80 92 L130 120 L190 78 L250 118 L300 96 L346 120 L346 142 Z" fill="#14244a"/>
    <text x="24" y="168" font-size="17" font-weight="700" font-family="Courier New,monospace" fill="#bff6ff">ARCHIVE · Cévennes, 2018</text>
    <text x="24" y="188" font-size="13" font-family="Courier New,monospace" fill="#6ee7ff">Réserve internationale de ciel étoilé</text>
    <rect class="env-holo-scan" x="0" y="0" width="360" height="4" fill="#bff6ff" opacity=".35"/>
  </g>
  <g class="env-premier-plan">${repeat(60, (i) => `<path d="M${i * 28} 700 q${(i % 3) * 3 - 3} -30 ${i % 2 ? 8 : -8} -${38 + (i * 13) % 30}" stroke="${i % 2 ? '#0f2416' : '#132c1b'}" stroke-width="5" fill="none"/>`)}</g>`,
  ['#a7a2bd', '#dccfb6', '#fff0c4']),

  // Août 2018, Cévennes : Réserve internationale de ciel étoilé. Voie lactée, Perséides, montagnes.
  'cevennes-2018': () => wrap('cevennes-2018', `
    <defs>
      <linearGradient id="env-montagne" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2544"/><stop offset="1" stop-color="#0b1124"/></linearGradient>
    </defs>
    <g class="env-voie-2018" transform="rotate(-18 800 260)">
      <ellipse cx="800" cy="260" rx="950" ry="110" fill="#8ea2e8" opacity=".14" filter="url(#env-flou-cevennes-2018)"/>
      <ellipse cx="800" cy="260" rx="780" ry="54" fill="#e0e7ff" opacity=".22" filter="url(#env-flou-cevennes-2018)"/>
      <ellipse cx="760" cy="266" rx="420" ry="14" fill="#1a1030" opacity=".45" filter="url(#env-flou-leger-cevennes-2018)"/>
      ${stars(160, { top: 190, height: 140, seed: 9, max: 1.4, cls: 'env-etoile' })}
    </g>
    <g class="env-etoiles">${stars(240, { height: 440, seed: 3, cls: 'env-etoile' })}</g>
    <g class="env-constel" stroke="#9fe3ff" stroke-width="2.5" fill="#fff">
      <path d="M260 110 L320 165 L390 118 L460 172 L524 100" fill="none"/>
      ${[[260, 110], [320, 165], [390, 118], [460, 172], [524, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}
    </g>
    ${repeat(4, (i) => `<line class="env-filante" x1="${300 + i * 330}" y1="${60 + (i % 2) * 50}" x2="${420 + i * 330}" y2="${110 + (i % 2) * 50}" stroke="#fff" stroke-width="3" stroke-linecap="round" style="--i:${i}"/>`)}
    <path d="M0 470 L180 360 L330 430 L520 320 L700 420 L900 340 L1080 430 L1260 350 L1450 420 L1600 380 L1600 700 L0 700 Z" fill="url(#env-montagne)"/>
    <path d="M520 320 L560 344 L600 338 L640 370 L700 420 L520 400 Z" fill="#26345c" opacity=".5"/>
    <path d="M0 520 L220 450 L430 500 L640 440 L860 510 L1100 455 L1340 515 L1600 470 L1600 700 L0 700 Z" fill="#0b1124"/>
    <g class="env-village">${repeat(9, (i) => `<rect x="${1040 + i * 26}" y="${500 + (i % 3) * 8}" width="18" height="14" fill="#141a30"/><circle cx="${1049 + i * 26}" cy="${520 + (i % 3) * 8}" r="2.2" fill="#ffcf80" opacity=".8"/>`)}</g>
    <g fill="#2d3a5a"><rect x="380" y="500" width="60" height="16" rx="6" transform="rotate(-30 410 508)"/><rect x="404" y="512" width="6" height="48"/></g>
    <rect x="0" y="560" width="1600" height="140" fill="#070b18"/>
    <g class="env-premier-plan">${repeat(60, (i) => `<path d="M${i * 28} 700 q${(i % 3) * 3 - 3} -26 ${i % 2 ? 8 : -8} -${30 + (i * 13) % 26}" stroke="#04070f" stroke-width="5" fill="none"/>`)}</g>`,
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
