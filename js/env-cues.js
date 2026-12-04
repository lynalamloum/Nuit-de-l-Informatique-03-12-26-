// Événements visuels de la partie Environnement : chaque réplique importante déclenche
// une action à l'écran (logique pure, sans DOM). Le texte de l'histoire ne change pas :
// on repère une réplique par son début, et l'état visuel vaut jusqu'au repère suivant.
// L'état est recalculé à partir de la position dans la scène : « Retour » fonctionne donc aussi.
import { SCENE_2042, SCENE_2018 } from './environnement.js';

/** La scène de 2042 de la version finale (js/story-final.js), sur l'illustration de la ville. */
export const SCENE_FINALE_2042 = 'f08-2042';

// [début de la réplique, jetons d'état (classes CSS), pause de contemplation en ms]
const CUES = {
  [SCENE_2042]: [
    ['Il est trois heures du matin', ['jour']],
    ['La ville a remplacé', ['jour', 'led']],
    ["C'est bizarre", ['jour', 'regard-ciel']],
    ['La lumière artificielle nocturne', ['jour', 'insectes']],
    ['Certaines espèces migratrices', ['jour', 'oiseaux']],
    ['On a réussi à éclairer', ['jour']],
    ['Eli, un enfant', ['jour', 'famille', 'tablette'], 1200],
    ['Papa dit', ['jour', 'famille', 'tablette']],
    ['Pourquoi on ne les voit plus', ['jour', 'famille', 'cherche']],
    ['Une archive locale', ['jour', 'famille', 'holo']],
    ["Si j'éteins tout", ['jour', 'famille']],
    ['Mission pour toi', ['jour', 'famille', 'mission']],
    ["Le parc s'assombrit", ['nuit', 'famille', 'cinematique', 'zoom'], 4200],
    ['Papa ! Regarde', ['nuit', 'famille', 'montre', 'zoom'], 1800],
    ['Tu vois ?', ['nuit', 'famille', 'montre', 'zoom', 'regard-ciel']],
    ['Archive débloquée', ['nuit', 'famille', 'montre', 'archive']],
    ['Mais personne', ['nuit', 'famille', 'archive', 'holo']],
  ],
  [SCENE_2018]: [
    ['Ah… enfin', ['cevennes']],
    ['Vous venez observer', ['cevennes', 'perseides', 'astronome']],
    ['Je viens surtout vérifier', ['cevennes', 'perseides', 'regard-ciel']],
    ["Elles n'ont jamais disparu", ['cevennes', 'perseides', 'astronome', 'regard-ciel'], 1500],
    ['Archive ajoutée au musée', ['cevennes', 'archive']],
  ],
  // Version finale : après la mission, la nuit tombe vraiment sur l'illustration de la ville.
  [SCENE_FINALE_2042]: [
    ['Avenue urbaine', ['jour']],
    ['Mais… pourquoi fait-il encore jour', ['jour', 'regard-ciel']],
    ['Non. Il est exactement', ['jour']],
    ["Papa, c'est vrai qu'avant", ['jour', 'cherche']],
    ['Bon, d\'accord', ['jour']],
    ['Mission de Valchat', ['jour', 'mission']],
    ["C'est la valorisation circulaire", ['nuit', 'cinematique', 'zoom'], 4200],
    ['Papa ! Regarde', ['nuit', 'montre', 'zoom', 'archive'], 1800],
    ['Mais personne', ['nuit', 'archive']],
  ],
};

export const SCENES_MISES_EN_SCENE = Object.freeze(Object.keys(CUES));

/** Repère qui commence à la réplique `step`, ou null. */
export function cueOf(sceneId, step) {
  const c = (CUES[sceneId] ?? []).find(([debut]) => step?.text?.startsWith(debut));
  return c ? { jetons: c[1], pause: c[2] ?? 0 } : null;
}

/** État visuel à la réplique n° `index` : le dernier repère rencontré depuis le début de la scène. */
export function cueAt(scene, index) {
  for (let i = Math.min(index, scene.steps.length - 1); i >= 0; i--) {
    const c = cueOf(scene.id, scene.steps[i]);
    if (c) return { ...c, debut: i === index };
  }
  return { jetons: [], pause: 0, debut: false };
}

/** Tous les débuts de répliques repérés (pour vérifier qu'ils existent bien dans l'histoire). */
export const debutsReperes = (sceneId) => (CUES[sceneId] ?? []).map(([debut]) => debut);
