// Histoire complète : scénario v3 (LYNA_Scenario_v3.pdf), scènes S01 → S18 dans l'ordre du document.
// La partie 2014 → 2042 de Jessy (js/story-data.js) reste incluse sans modification :
// elle n'est pas sur le parcours du scénario v3 mais s'ouvre avec ?scene=intro-2014.
import { mergeParts, linkScenes } from './parts.js';
import { V3_SCENES } from './story-v3.js';
import * as partie from './story-data.js';
import { SCENES_ENVIRONNEMENT } from './environnement.js'; // partie Environnement 2042 → 2018 (?scene=environnement-2042)

export const START_SCENE = V3_SCENES[0].id;

let scenes = mergeParts(V3_SCENES, partie.SCENES, SCENES_ENVIRONNEMENT);
for (let i = 0; i < V3_SCENES.length - 1; i++) {
  const [from, to] = [V3_SCENES[i], V3_SCENES[i + 1]];
  const label = to.year === from.year ? 'Continuer ▸' : `Tourner la roue → ${to.year}`;
  scenes = linkScenes(scenes, from.id, to.id, label);
}

export const SCENES = scenes;
