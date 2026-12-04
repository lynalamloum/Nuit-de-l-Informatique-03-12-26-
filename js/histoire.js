// Histoire complète : scénario v3 (LYNA_Scenario_v3.pdf), scènes S01 → S18 dans l'ordre du document.
// La partie 2014 → 2042 de Jessy (js/story-data.js) reste incluse sans modification :
// elle n'est pas sur le parcours du scénario v3 mais s'ouvre avec ?scene=intro-2014.
import { mergeParts, linkScenes } from './parts.js';
import { V3_SCENES } from './story-v3.js';
import * as partie from './story-data.js';
import { insererEnvironnement } from './environnement.js'; // 2042 et 2018, entre S10 et S11

export const START_SCENE = V3_SCENES[0].id;

const PARCOURS = insererEnvironnement(V3_SCENES);
let scenes = mergeParts(PARCOURS, partie.SCENES);
for (let i = 0; i < PARCOURS.length - 1; i++) {
  const [from, to] = [PARCOURS[i], PARCOURS[i + 1]];
  const label = to.year === from.year ? 'Continuer ▸' : `Tourner la roue → ${to.year}`;
  scenes = linkScenes(scenes, from.id, to.id, label);
}

export const SCENES = scenes;
