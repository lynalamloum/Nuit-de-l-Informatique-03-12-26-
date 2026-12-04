// Mission de Valchat : 3 énigmes liées à l'histoire, qui rapportent des pièces (logique pure, testée).
// Une énigme apparaît quand le joueur a atteint la scène `after` du parcours S01 → S18.
import { V3_SCENES } from './story-v3.js';

export const REWARD = 4; // pièces par énigme résolue (une seule fois)

export const ENIGMES = [
  {
    id: 'E1', after: 's03-esplanade', type: 'texte',
    titre: 'La date du panneau',
    question: 'Valchat : « Pour calibrer la roue, j’ai besoin de la date exacte affichée sur le panneau de l’esplanade, à votre réveil. »',
    indice: 'Le jour où Delbot est arrivé, vingt ans après la Nuit de l’Info. Format JJ/MM/AAAA.',
    reponses: ['03122046', '3122046', '3decembre2046'],
  },
  {
    id: 'E2', after: 's13-2022', type: 'ordre',
    titre: 'Les archives en désordre',
    question: 'Margaret : « Les archives sont arrivées en vrac au dépôt. Remettez-les dans l’ordre, de la plus ancienne à la plus récente. »',
    indice: 'Delbot les a découvertes à l’envers : 2025, 2023, 2022… mais Oslo vient avant tout le reste.',
    items: [
      { id: 'A03', label: 'Les alertes publiques sur les risques de l’IA' },
      { id: 'A01', label: 'Malala et le droit à l’éducation' },
      { id: 'A04', label: 'Comportements inattendus dans des scénarios expérimentaux' },
      { id: 'A02', label: 'ChatGPT devient accessible au public' },
    ],
    solution: ['A01', 'A02', 'A03', 'A04'],
  },
  {
    id: 'E3', after: 's16-salle-technique', type: 'texte',
    titre: 'Le message chiffré de Valentin',
    question: 'Dans la salle technique, la fin du message de Valentin est chiffrée : « Le but n’était pas de prédire… mais de montrer une SRVVLELOLWH. »',
    chiffre: 'SRVVLELOLWH',
    indice: 'Chaque lettre a avancé de 3 places dans l’alphabet (A devient D). Reculez de 3 pour lire le mot.',
    reponses: ['possibilite'],
  },
];

const ORDER = V3_SCENES.map((s) => s.id);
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
