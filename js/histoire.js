// Histoire complète dans l'ordre de la bible (LYNA_Bible_2046.pdf, §3 « Structure narrative ») :
// Prologue 2026 → I 2046 → II 2042 → III 2018 → partie 2014 → 2034 → 2012 → 2006
// → VII 2038 → VIII 2046 → Épilogue 2026.
// Les textes de la partie 2014 → 2006 (js/story-data.js) ne sont pas modifiés :
// on relie seulement les scènes entre elles avec linkScenes.
import { mergeParts, linkScenes } from './parts.js';
import { parseScript } from './script.js';
import { BIBLE_SCENES } from './story-bible.js';
import * as partie from './story-data.js';
import { enrichirEnvironnement } from './environnement.js'; // décors, mini-jeu et archives des actes II et III

export const START_SCENE = 'prologue-2026';

const ORDER = [
  'prologue-2026',
  'acte1-2046',
  'acte2-2042',
  'acte3-2018',
  partie.PART_ENTRY, // 2014 → 2034 → 2012 → 2006 : sorties d'origine gardées
  'kyoto-2006',
  'acte7-2038',
  'acte8-2046',
  'epilogue-2026',
];

// Choix 3 de la bible (acte IV, 2034), ajouté à la fin de la scène 2034 sans toucher à ses répliques.
const CHOIX_3 = parseScript(`
Choix : Comment réagir au progrès médical ?
A) « Si la technologie peut soigner, il faut la développer au plus vite. » [visionProgres=liberte]
B) « Il faut avancer, mais avec des preuves et un accompagnement humain. » [visionProgres=equilibre]
C) « Je préfère limiter ces technologies tant qu'on ne maîtrise pas tout. » [visionProgres=prudence]
`).steps;
const withChoice3 = partie.SCENES.map((s) =>
  (s.id === 'hopital-2034' ? { ...s, steps: [...s.steps, ...CHOIX_3] } : s));

let scenes = mergeParts(enrichirEnvironnement(BIBLE_SCENES), withChoice3);
const yearOf = (id) => scenes.find((s) => s.id === id).year;
for (let i = 0; i < ORDER.length - 1; i++) {
  const [from, to] = [ORDER[i], ORDER[i + 1]];
  if (from === partie.PART_ENTRY) continue; // la partie s'enchaîne déjà jusqu'à 2006
  scenes = linkScenes(scenes, from, to, `Tourner la roue → ${yearOf(to)}`);
}

export const SCENES = scenes;
