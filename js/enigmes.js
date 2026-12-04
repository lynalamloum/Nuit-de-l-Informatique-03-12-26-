// Cyber Escape Challenge (mission de Valchat) : 3 énigmes liées à l'histoire, qui rapportent des pièces
// (logique pure, testée). Solutions et explications : docs/cyber-escape.md.
// Une énigme apparaît quand le joueur a atteint la scène `after` du parcours (js/story-final.js).
import { FINAL_SCENES } from './story-final.js';

export const REWARD = 4; // pièces par énigme résolue (une seule fois)

export const ENIGMES = [
  {
    id: 'E1', after: 'f03-margaret', type: 'texte',
    titre: 'La borne de maintenance 1202',
    question: 'Margaret : « La borne refuse mon badge 1202. Pour la forcer en mode maintenance, il faut taper la date du jour, comme sur un vieux terminal. »',
    indice: 'Valchat l’a annoncée à votre arrivée : vingt ans jour pour jour après la Nuit de l’Info du 3 décembre 2026. Format JJ/MM/AAAA.',
    solutionTexte: '03/12/2046',
    reponses: ['03122046', '3122046', '3decembre2046'],
  },
  {
    id: 'E2', after: 'f10-connor', type: 'texte',
    titre: 'Le dossier chiffré de Connor',
    question: 'Connor : « Le nom du dossier confidentiel est chiffré dans le système central : PROJET RUSKHXV. Pouvez-vous le lire ? »',
    chiffre: 'RUSKHXV',
    indice: 'Chiffre de César : chaque lettre a avancé de 3 places dans l’alphabet (A devient D). Reculez de 3 pour lire le nom.',
    solutionTexte: 'R→O, U→R, S→P, K→H, H→E, X→U, V→S : ORPHEUS',
    reponses: ['orpheus', 'projetorpheus'],
  },
  {
    id: 'E3', after: 'f13-2025', type: 'relier',
    titre: 'Le tableau d’enquête',
    question: 'Valchat : « Pour comprendre Valentin, reliez chaque difficulté rencontrée pendant le voyage à la réussite humaine qui l’a surmontée. »',
    items: [
      { id: 'apollo', label: 'Le logiciel d’Apollo risque de saturer en pleine descente lunaire.' },
      { id: 'savoir', label: 'L’accès au savoir est confisqué par la peur.' },
      { id: 'maladies', label: 'Des maladies semblent incurables.' },
      { id: 'oceans', label: 'Les océans saturent de plastique et la nuit étoilée disparaît.' },
    ],
    options: [
      { id: 'cleanup', label: 'The Ocean Cleanup et les réserves de ciel étoilé (2018)' },
      { id: 'hamilton', label: 'Margaret Hamilton et l’ingénierie logicielle' },
      { id: 'ips', label: 'Les cellules iPS (2006) et CRISPR-Cas9 (2012)' },
      { id: 'malala', label: 'Malala et le droit à l’éducation (2014)' },
    ],
    solution: { apollo: 'hamilton', savoir: 'malala', maladies: 'ips', oceans: 'cleanup' },
    indice: 'Le badge 1202 de Margaret est un clin d’œil à une alarme d’Apollo 11. Oslo, Kyoto et le Pacifique sont les autres pistes.',
    solutionTexte: 'Apollo → Margaret Hamilton ; savoir → Malala ; maladies → iPS et CRISPR-Cas9 ; océans → The Ocean Cleanup.',
  },
];

const ORDER = FINAL_SCENES.map((s) => s.id);
const byId = new Map(ENIGMES.map((e) => [e.id, e]));

/** Minuscules, sans accents, espaces ni ponctuation : « 3 Décembre » → « 3decembre ». */
export const normalize = (text) => String(text).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]/g, '');

/** Énigmes disponibles quand le joueur est à la scène `sceneId` (aucune hors du parcours). */
export function available(sceneId) {
  const here = ORDER.indexOf(sceneId);
  if (here === -1) return [];
  return ENIGMES.filter((e) => ORDER.indexOf(e.after) <= here);
}

/** Vrai si `answer` résout l'énigme : texte libre, ou { difficulté: solution } pour le tableau d'enquête. */
export function isCorrect(enigme, answer) {
  if (enigme.type === 'relier') return enigme.items.every((it) => answer?.[it.id] === enigme.solution[it.id]);
  return enigme.reponses.includes(normalize(answer));
}

/** Aide graduée (Cyber Escape) : rien, puis l'indice après 2 erreurs, puis la solution après 3. */
export function aide(erreurs) {
  if (erreurs >= 3) return 'solution';
  return erreurs >= 2 ? 'indice' : 'aucune';
}

/** Tente de résoudre ; une bonne réponse rapporte REWARD pièces la première fois. */
export function solve(game, id, answer) {
  const enigme = byId.get(id);
  if (!isCorrect(enigme, answer)) return { ok: false, gained: 0 };
  if (!game.addTo('enigmes', id)) return { ok: true, gained: 0 };
  game.addVariable('pieces', REWARD);
  return { ok: true, gained: REWARD };
}
