// Petit Delbo en pixel art pour le mini-jeu de course (16 × 23 pixels, dessiné ×2).
// Une lettre = une couleur de PALETTE, « . » = transparent. Même look que les images de Delbo :
// cheveux bruns, veste en cuir marron, pull vert de Noël à motif rouge, jean.

export const PALETTE = {
  h: '#5a3418', // cheveux
  s: '#e8b48a', // peau
  e: '#1a1a1a', // yeux
  t: '#b07a5a', // barbe
  j: '#7a4a2a', // veste
  g: '#2f4a2e', // pull
  r: '#c0392b', // motif du pull
  w: '#efe3c8', // motif clair
  p: '#2b3550', // jean
  b: '#151515', // chaussures
};

const TOP = [
  '......hhhhh.....',
  '....hhhhhhhh....',
  '...hhhhhhhhhh...',
  '...hhhhssssh....',
  '...hhsssseses...',
  '...hhssssssss...',
  '....hsssssss....',
  '.....sstttss....',
  '......ssss......',
  '....jjgggggj....',
  '...jjgwgwgwgj...',
  '..jjjggrrrggjj..',
  '..jjggrrrrrgjj..',
  '..jjggrrrrrgjs..',
  '..sjgggrrrggj...',
  '...jgggggggggj..',
  '....pppppppp....',
];

/** Images de la course : deux pour courir, une pour sauter. */
export const DELBO_FRAMES = {
  run1: [...TOP,
    '....ppp..ppp....',
    '...ppp....ppp...',
    '..ppp......pp...',
    '.bbb.......bbb..',
    '.bb.........bb..',
    '................',
  ],
  run2: [...TOP,
    '.....pppppp.....',
    '.....ppp.pp.....',
    '.....pp..pp.....',
    '....bbb..bbb....',
    '....bb....bb....',
    '................',
  ],
  jump: [...TOP,
    '....ppppppp.....',
    '...pppp..ppp....',
    '..bbpp....bbb...',
    '..bb............',
    '................',
    '................',
  ],
};

/** Liste des pixels colorés d'une image : [{ x, y, color }]. */
export function spritePixels(rows, palette = PALETTE) {
  return rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === '.' ? [] : [{ x, y, color: palette[c] }])));
}
