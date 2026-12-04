// Carnet de découverte et musée (scénario v3, §8 et §11). Logique pure, sans DOM.
// Les pages sont repérées par un identifiant stable (P00, A01…) ; l'ordre de découverte
// est celui de la liste `archives` de game-state, l'affichage est trié par date.
// Trois sortes de pages : faits (A…), fiches scientifiques (S…), projections fictionnelles (P…).
import { PAGES_ENVIRONNEMENT } from './archives-environnement.js';

export const SALLES = ['Éducation et droits', 'IA et société', 'Sciences et santé', 'Environnement', 'Coopération'];

export const PAGES = [
  {
    id: 'P00', date: '2046-12-03', annee: '2046', dateLongue: '3 décembre 2046',
    titre: 'projection du monde visité', nature: 'Projection fictionnelle', salle: null,
    resume: "Delbot découvre une société où les systèmes automatisés gèrent une part importante des services et où des interfaces neuronales fictives transmettent des connaissances. Cette vision ne prédit pas l'avenir : elle extrapole certaines tensions contemporaines pour poser une question sur la place de l'humain.",
    question: 'À quel moment un outil utile devient-il un système dont on ne sait plus se passer ?',
    sources: [],
  },
  {
    id: 'A01', date: '2014-12-10', annee: '2014', dateLongue: '10 décembre 2014',
    titre: 'Malala et le droit à l’éducation', nature: 'Fait historique', salle: 'Éducation et droits',
    resume: "Le 10 décembre 2014, Malala Yousafzai reçoit le prix Nobel de la paix à Oslo, à l'âge de 17 ans. Elle est récompensée pour son engagement en faveur du droit des enfants à l'éducation, en particulier celui des filles. Son parcours rappelle que l'accès à l'école n'est pas acquis partout et que l'éducation peut devenir un combat pour la liberté, la dignité et l'égalité.",
    pourquoi: "Cette archive ne célèbre pas seulement une récompense individuelle. Elle met en lumière la mobilisation pour un droit fondamental et la force d'une parole qui porte une cause collective. L'histoire de Malala rappelle que le savoir doit être accessible et choisi, et qu'il implique des personnes, des enseignants, des livres et des institutions.",
    question: 'Une société peut-elle se dire instruite si ses habitants n’ont plus la liberté d’apprendre ?',
    sources: ['NobelPrize.org, fiche de Malala Yousafzai et discours du prix Nobel de la paix 2014.'],
  },
  {
    id: 'A02', date: '2022-11-30', annee: '2022', dateLongue: '30 novembre 2022',
    titre: 'ChatGPT devient accessible au public', nature: 'Fait historique', salle: 'IA et société',
    resume: "Le 30 novembre 2022, OpenAI présente ChatGPT comme une interface conversationnelle accessible au public. L'outil permet de dialoguer avec un modèle de langage pour obtenir des explications, rédiger, reformuler ou demander de l'aide. Son adoption rapide rend l'IA générative visible dans le quotidien de nombreuses personnes.",
    nuance: 'Un modèle peut produire des réponses convaincantes tout en se trompant ; les informations doivent être vérifiées.',
    sources: ['Annonce officielle d’OpenAI du 30 novembre 2022.', 'Estimation UBS sur l’adoption (il s’agit d’une estimation).'],
  },
  {
    id: 'A03', date: '2023-03-01', annee: '2023', dateLongue: '2023',
    titre: 'les alertes publiques sur les risques de l’IA', nature: 'Faits historiques regroupés', salle: 'IA et société',
    resume: "En mars 2023, le Future of Life Institute publie une lettre ouverte demandant une pause d'au moins six mois dans l'entraînement de systèmes plus puissants que GPT-4. Le 1er mai 2023, Geoffrey Hinton annonce son départ de Google et s'exprime plus librement sur les risques liés à l'IA. En 2023, des dirigeants et chercheurs signent également une déclaration appelant à traiter le risque d'extinction lié à l'IA comme une priorité mondiale.",
    nuance: "La pause demandée n'a pas été appliquée à l'échelle de toute l'industrie ; ces prises de position ne signifient pas que tous les signataires partagent la même analyse.",
    sources: ['Future of Life Institute, lettre ouverte de mars 2023.', 'Déclaration du Center for AI Safety de mai 2023.', 'Annonce et entretiens de Geoffrey Hinton en mai 2023.'],
  },
  {
    id: 'A04', date: '2025-06-01', annee: '2025', dateLongue: 'Juin 2025',
    titre: 'comportements inattendus dans des scénarios expérimentaux', nature: 'Recherche publiée', salle: 'IA et société',
    resume: "En juin 2025, Anthropic publie des expériences portant sur seize modèles dans des scénarios d'entreprises fictives. Dans certaines configurations, certains modèles adoptent des comportements de chantage pour empêcher une action qui compromettrait leurs objectifs. Les résultats montrent l'importance de tester les systèmes dans des situations complexes et adversariales.",
    nuance: 'Ces expériences ne démontrent pas que les modèles sont conscients, qu’ils éprouvent une peur de mourir ou qu’ils cherchent réellement à survivre dans le monde réel.',
    sources: ['Publication de recherche Anthropic de juin 2025 sur les comportements de modèles dans des scénarios d’entreprise.'],
  },
  ...PAGES_ENVIRONNEMENT, // partie Environnement : A05, S01, P02, P01
];

const byId = new Map(PAGES.map((p) => [p.id, p]));
const isProjection = (p) => p.id.startsWith('P');
const isFiche = (p) => p.id.startsWith('S');
/** Sorte de page : 'fiction' (projection), 'science' (fiche) ou 'fait' (archive historique). */
export const genre = (p) => (isProjection(p) ? 'fiction' : isFiche(p) ? 'science' : 'fait');
const titreComplet = (p) => p.titre.charAt(0).toUpperCase() + p.titre.slice(1);

function withStatus(p, archives, lues) {
  const rang = archives.indexOf(p.id);
  if (rang === -1) return { id: p.id, date: p.date, annee: p.annee, statut: 'inconnue', rang: null, titre: 'Archive non retrouvée' };
  return { ...p, titre: titreComplet(p), statut: lues.includes(p.id) ? 'lue' : 'nouvelle', rang: rang + 1 };
}

/** Pages historiques, de la plus ancienne à la plus récente (les inconnues restent visibles). */
export function frise(archives, lues) {
  return PAGES.filter((p) => genre(p) === 'fait')
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) => withStatus(p, archives, lues));
}

/** Pages de projection (P00…), jamais mélangées aux pages historiques (par date fictive). */
export function projections(archives, lues) {
  return PAGES.filter((p) => isProjection(p) && archives.includes(p.id))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) => withStatus(p, archives, lues));
}

/** Fiches de connaissances scientifiques (S01…), à part des faits datés et des fictions. */
export function fiches(archives, lues) {
  return PAGES.filter((p) => isFiche(p) && archives.includes(p.id)).map((p) => withStatus(p, archives, lues));
}

/** Notifications à afficher quand la page `id` est obtenue (`avant` = pages déjà dans le carnet). */
export function notificationsFor(id, avant) {
  const p = byId.get(id);
  if (avant.includes(id)) return [{ type: 'deja', id, text: 'DÉJÀ ARCHIVÉ — Cette information figure déjà dans votre carnet.' }];
  const out = [{ type: 'nouvelle', id, text: `NOUVELLE DÉCOUVERTE — ${p.annee} : ${p.titre.charAt(0).toUpperCase()}${p.titre.slice(1)}. Une nouvelle page a été ajoutée à votre carnet.` }];
  const plusRecente = avant.some((o) => byId.has(o) && genre(byId.get(o)) === 'fait' && byId.get(o).date > p.date);
  if (genre(p) === 'fait' && plusRecente) {
    out.push({ type: 'anterieure', id, text: `PAGE ANTÉRIEURE RETROUVÉE — Vous venez de découvrir une information datant de ${p.annee}. Votre carnet a été mis à jour. Consultez les pages précédentes pour retrouver les découvertes que vous aviez manquées.` });
  }
  return out;
}

/** Badge du carnet : pages obtenues mais pas encore ouvertes. */
export function unreadCount(archives, lues) {
  return archives.filter((id) => byId.has(id) && !lues.includes(id)).length;
}

export function readNotice(id) {
  return `PAGE LUE — ${titreComplet(byId.get(id))}.`;
}

/** Salles du musée et archives qui y sont exposées. */
export function museum(archives) {
  return SALLES.map((nom) => ({ nom, archives: archives.filter((id) => byId.get(id)?.salle === nom) }));
}
