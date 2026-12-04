// Mission de Valchat : 3 énigmes liées à l'histoire, qui rapportent des pièces (logique pure, testée).
// Une énigme apparaît quand le joueur a atteint la scène `after` du parcours (js/story-final.js).
import { FINAL_SCENES } from './story-final.js';

export const REWARD = 4; // pièces par énigme résolue (une seule fois)

export const ENIGMES = [
  {
    id: 'E1', after: 'f02-esplanade', type: 'texte',
    titre: 'La date de l’arrivée',
    question: 'Valchat : « Pour calibrer la roue, j’ai besoin de la date exacte de votre arrivée sur l’esplanade de 2046. »',
    indice: 'Vingt ans jour pour jour après la Nuit de l’Info du 3 décembre 2026. Format JJ/MM/AAAA.',
    reponses: ['03122046', '3122046', '3decembre2046'],
  },
  {
    id: 'E2', after: 'f10-connor', type: 'texte',
    titre: 'Le dossier chiffré de Connor',
    question: 'Connor : « Le nom du dossier confidentiel est chiffré dans le système central : PROJET RUSKHXV. Pouvez-vous le lire ? »',
    chiffre: 'RUSKHXV',
    indice: 'Chaque lettre a avancé de 3 places dans l’alphabet (A devient D). Reculez de 3 pour lire le nom.',
    reponses: ['orpheus', 'projetorpheus'],
  },
  {
    id: 'E3', after: 'f13-2025', type: 'ordre',
    titre: 'Les archives en désordre',
    question: 'Valchat : « Les archives de votre carnet sont arrivées en vrac au musée. Remettez-les dans l’ordre, de la plus ancienne à la plus récente. »',
    indice: 'Oslo vient avant tout le reste ; ChatGPT arrive avant les alertes des créateurs, et l’étude de juin 2025 en dernier.',
    items: [
      { id: 'A03', label: 'Les alertes publiques sur les risques de l’IA' },
      { id: 'A01', label: 'Malala et le droit à l’éducation' },
      { id: 'A04', label: 'Comportements inattendus dans des scénarios expérimentaux' },
      { id: 'A02', label: 'ChatGPT devient accessible au public' },
    ],
    solution: ['A01', 'A02', 'A03', 'A04'],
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

/** Vrai si `answer` résout l'énigme (texte libre, ou liste d'ids pour « ordre »). */
export function isCorrect(enigme, answer) {
  if (enigme.type === 'ordre') return Array.isArray(answer) && answer.join() === enigme.solution.join();
  return enigme.reponses.includes(normalize(answer));
}

/** Tente de résoudre ; une bonne réponse rapporte REWARD pièces la première fois. */
export function solve(game, id, answer) {
  const enigme = byId.get(id);
  if (!isCorrect(enigme, answer)) return { ok: false, gained: 0 };
  if (!game.addTo('enigmes', id)) return { ok: true, gained: 0 };
  game.addVariable('pieces', REWARD);
  return { ok: true, gained: REWARD };
}
