// Personnages dessinés de la partie Environnement : Eli, son père, l'astronome (chaînes SVG pures).
// Les membres sont des groupes nommés (classes) : le CSS les fait bouger selon la pose
// (data-pose sur le conteneur), avec des transitions douces.

const ombre = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx / 6}" fill="#000" opacity=".35"/>`;

const yeux = (cx, cy, ecart, r = 2.6) => `<g class="perso-yeux">
  ${[-1, 1].map((s) => `<ellipse cx="${cx + s * ecart}" cy="${cy}" rx="${r}" ry="${r * 1.25}" fill="#24160e"/>
  <circle cx="${cx + s * ecart + r * 0.35}" cy="${cy - r * 0.45}" r="${r * 0.35}" fill="#fff"/>`).join('')}</g>`;

/** Eli : une petite fille en ciré jaune, sa tablette à la main. Poses : repos, tablette, cherche, montre. */
export function eliSVG(pose = 'repos') {
  return `<svg class="perso perso--eli" data-pose="${pose}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 280" aria-hidden="true">
<defs>
  <linearGradient id="eli-cire" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd85e"/><stop offset=".55" stop-color="#f5b83a"/><stop offset="1" stop-color="#c9822a"/></linearGradient>
  <radialGradient id="eli-peau" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6d3b0"/><stop offset="1" stop-color="#d9a77f"/></radialGradient>
  <linearGradient id="eli-ecran" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1446"/><stop offset=".5" stop-color="#5b4bb7"/><stop offset="1" stop-color="#0f1630"/></linearGradient>
</defs>
${ombre(70, 272, 42)}
<g class="eli-jambes">
  <rect x="56" y="198" width="11" height="68" rx="5" fill="#2c3354"/><rect x="73" y="198" width="11" height="68" rx="5" fill="#262c4a"/>
  <path d="M50 266 q10 -9 20 0 v5 h-20 z" fill="#c0392b"/><path d="M70 266 q10 -9 20 0 v5 h-20 z" fill="#a93226"/>
</g>
<path d="M58 118 Q70 102 84 118 Z" fill="#e0a032"/>
<path d="M44 124 Q70 108 96 124 L106 212 Q70 224 34 212 Z" fill="url(#eli-cire)"/>
<path d="M70 118 L70 214" stroke="#b8741f" stroke-width="2" opacity=".7"/>
<circle cx="64" cy="146" r="2.4" fill="#8a5a17"/><circle cx="64" cy="168" r="2.4" fill="#8a5a17"/><circle cx="64" cy="190" r="2.4" fill="#8a5a17"/>
<path d="M40 200 Q70 210 102 200" stroke="#fff" stroke-width="3" opacity=".25" fill="none"/>
<g class="eli-bras-g">
  <path d="M48 130 Q42 158 52 182" stroke="#f0ae36" stroke-width="13" fill="none" stroke-linecap="round"/>
  <circle cx="54" cy="186" r="7" fill="url(#eli-peau)"/>
  <g class="eli-tablette">
    <circle cx="58" cy="182" r="26" fill="#8f7dff" opacity=".22"/>
    <rect x="40" y="170" width="34" height="24" rx="3" fill="#0d0f1a" transform="rotate(-12 57 182)"/>
    <rect x="43" y="173" width="28" height="18" rx="2" fill="url(#eli-ecran)" transform="rotate(-12 57 182)"/>
    <path d="M45 188 Q57 178 70 176" stroke="#d7d2ff" stroke-width="2.4" opacity=".8" fill="none"/>
  </g>
</g>
<g class="eli-bras-d">
  <path d="M92 130 Q100 156 94 180" stroke="#f5b83a" stroke-width="13" fill="none" stroke-linecap="round"/>
  <circle cx="93" cy="184" r="7" fill="url(#eli-peau)"/>
  <path class="eli-doigt" d="M93 188 L93 199" stroke="#e7b48e" stroke-width="4" stroke-linecap="round"/>
</g>
<g class="eli-tete">
  <path d="M86 70 Q114 82 104 120 Q98 104 88 96 Z" fill="#4a2a1a"/>
  <rect x="63" y="104" width="14" height="14" rx="5" fill="#d9a77f"/>
  <ellipse cx="70" cy="86" rx="22" ry="24" fill="url(#eli-peau)"/>
  <ellipse cx="48" cy="90" rx="4" ry="6" fill="#d9a77f"/><ellipse cx="92" cy="90" rx="4" ry="6" fill="#d9a77f"/>
  <path d="M46 84 Q46 58 70 58 Q96 58 94 86 Q86 70 70 72 Q58 72 52 82 Z" fill="#5a3320"/>
  <path d="M60 64 Q70 60 82 66" stroke="#7a4a30" stroke-width="2" fill="none" opacity=".7"/>
  <circle cx="96" cy="76" r="5" fill="#e74c3c"/>
  ${yeux(70, 89, 8)}
  <path d="M60 81 q3 -2 6 0 M74 81 q3 -2 6 0" stroke="#5a3320" stroke-width="1.6" fill="none"/>
  <ellipse cx="58" cy="97" rx="5" ry="3" fill="#ff8a80" opacity=".35"/><ellipse cx="82" cy="97" rx="5" ry="3" fill="#ff8a80" opacity=".35"/>
  <path class="eli-bouche" d="M65 100 Q70 104 75 100" stroke="#8b3a2e" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse class="eli-bouche-o" cx="70" cy="101" rx="3" ry="3.6" fill="#6b2a22"/>
</g>
</svg>`;
}

/** Le père d'Eli : long manteau, écharpe. Poses : repos, regarde. */
export function pereSVG(pose = 'repos') {
  return `<svg class="perso perso--pere" data-pose="${pose}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 420" aria-hidden="true">
<defs>
  <linearGradient id="pere-manteau" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46808a"/><stop offset=".6" stop-color="#2b5961"/><stop offset="1" stop-color="#173238"/></linearGradient>
  <radialGradient id="pere-peau" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#d8a47c"/><stop offset="1" stop-color="#a86f4c"/></radialGradient>
</defs>
${ombre(85, 412, 56)}
<rect x="64" y="270" width="18" height="138" rx="6" fill="#262a35"/><rect x="88" y="270" width="18" height="138" rx="6" fill="#20242e"/>
<path d="M56 404 q14 -10 28 0 v6 h-28 z" fill="#15171d"/><path d="M86 404 q14 -10 28 0 v6 h-28 z" fill="#15171d"/>
<path d="M50 146 Q85 126 120 146 L130 306 Q85 320 40 306 Z" fill="url(#pere-manteau)"/>
<path d="M85 140 L76 200 M85 140 L94 200" stroke="#173238" stroke-width="3" fill="none"/>
<path d="M85 150 L85 304" stroke="#173238" stroke-width="2" opacity=".6"/>
<path d="M64 140 Q85 156 106 140 L104 152 Q85 168 66 152 Z" fill="#b03a2e"/><path d="M96 150 L102 196 L92 194 Z" fill="#922f25"/>
<g class="pere-bras">
  <path d="M54 152 Q40 200 50 250" stroke="#2f626a" stroke-width="18" fill="none" stroke-linecap="round"/>
  <ellipse cx="51" cy="258" rx="8" ry="10" fill="url(#pere-peau)"/>
</g>
<g class="pere-bras-d">
  <path d="M116 152 Q130 200 120 250" stroke="#23484f" stroke-width="18" fill="none" stroke-linecap="round"/>
  <ellipse cx="119" cy="258" rx="8" ry="10" fill="url(#pere-peau)"/>
</g>
<g class="pere-tete">
  <rect x="76" y="118" width="18" height="22" rx="6" fill="#a86f4c"/>
  <ellipse cx="85" cy="94" rx="23" ry="28" fill="url(#pere-peau)"/>
  <ellipse cx="62" cy="96" rx="4" ry="7" fill="#a86f4c"/><ellipse cx="108" cy="96" rx="4" ry="7" fill="#a86f4c"/>
  <path d="M61 88 Q60 62 85 62 Q110 62 109 88 Q104 74 85 74 Q68 74 61 88 Z" fill="#2a1d16"/>
  <path d="M64 104 Q66 124 85 126 Q104 124 106 104 Q100 116 85 116 Q70 116 64 104 Z" fill="#3a2a20" opacity=".75"/>
  ${yeux(85, 94, 9, 2.6)}
  <path d="M72 84 q5 -3 10 0 M88 84 q5 -3 10 0" stroke="#2a1d16" stroke-width="2.2" fill="none"/>
  <path d="M84 96 Q82 104 86 106" stroke="#8a5537" stroke-width="1.6" fill="none"/>
  <path class="pere-bouche" d="M78 112 Q85 115 92 112" stroke="#5e2f20" stroke-width="2" fill="none" stroke-linecap="round"/>
</g>
</svg>`;
}

/** L'astronome des Cévennes, près de sa lunette. Poses : repos, observe. */
export function astronomeSVG(pose = 'repos') {
  return `<svg class="perso perso--astronome" data-pose="${pose}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" aria-hidden="true">
<defs>
  <linearGradient id="astro-veste" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4b8c"/><stop offset="1" stop-color="#3b2147"/></linearGradient>
  <linearGradient id="astro-tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ecf4"/><stop offset="1" stop-color="#8f98ab"/></linearGradient>
  <radialGradient id="astro-peau" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#8d5a3b"/><stop offset="1" stop-color="#5e3a24"/></radialGradient>
</defs>
${ombre(150, 412, 110)}
<g class="astro-lunette">
  <path d="M80 410 L100 300 L120 410 M100 300 L60 410" stroke="#4a4f5e" stroke-width="5" fill="none"/>
  <g transform="rotate(-38 100 296)"><rect x="40" y="280" width="150" height="30" rx="8" fill="url(#astro-tube)"/>
  <rect x="180" y="276" width="20" height="38" rx="4" fill="#5a6274"/><rect x="34" y="286" width="12" height="18" rx="3" fill="#2b2f3a"/></g>
  <circle cx="100" cy="300" r="8" fill="#2b2f3a"/>
</g>
<rect x="186" y="280" width="18" height="126" rx="6" fill="#232634"/><rect x="208" y="280" width="18" height="126" rx="6" fill="#1d202c"/>
<path d="M180 404 q12 -9 26 0 v6 h-26 z" fill="#121318"/><path d="M204 404 q12 -9 26 0 v6 h-26 z" fill="#121318"/>
<path d="M172 160 Q206 142 240 160 L248 296 Q206 308 164 296 Z" fill="url(#astro-veste)"/>
<g class="astro-bras"><path d="M176 170 Q150 210 128 236" stroke="#5c3769" stroke-width="16" fill="none" stroke-linecap="round"/>
<circle cx="124" cy="240" r="8" fill="url(#astro-peau)"/></g>
<path d="M236 170 Q250 220 240 262" stroke="#4a2b56" stroke-width="16" fill="none" stroke-linecap="round"/>
<g class="astro-tete">
  <rect x="198" y="132" width="16" height="22" rx="6" fill="#5e3a24"/>
  <ellipse cx="206" cy="110" rx="22" ry="26" fill="url(#astro-peau)"/>
  <path d="M182 104 Q180 76 206 74 Q232 76 230 104 Q228 92 206 90 Q186 92 182 104 Z" fill="#d9d9d9"/>
  <path d="M182 104 Q178 122 186 130 M230 104 Q234 122 226 130" stroke="#d9d9d9" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="198" cy="110" r="7" fill="none" stroke="#c9a54a" stroke-width="2"/><circle cx="214" cy="110" r="7" fill="none" stroke="#c9a54a" stroke-width="2"/>
  ${yeux(206, 110, 8, 2.2)}
  <path d="M199 124 Q206 128 213 124" stroke="#3a2012" stroke-width="2" fill="none" stroke-linecap="round"/>
  <circle class="astro-lampe" cx="206" cy="80" r="5" fill="#ff4d4d" opacity=".85"/>
</g>
</svg>`;
}
