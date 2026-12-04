// Histoire complète : version finale des dialogues (js/story-final.js), du prologue 2026 au musée.
// La partie 2014 → 2042 de Jessy (js/story-data.js) reste incluse sans modification :
// elle n'est pas sur le parcours mais s'ouvre avec ?scene=intro-2014.
import { mergeParts, linkScenes } from './parts.js';
import { FINAL_SCENES } from './story-final.js';
import * as partie from './story-data.js';
import { SCENES_ENVIRONNEMENT } from './environnement.js'; // partie Environnement 2042 → 2018 (?scene=environnement-2042)

export const START_SCENE = FINAL_SCENES[0].id;

let scenes = mergeParts(FINAL_SCENES, partie.SCENES, SCENES_ENVIRONNEMENT);
for (let i = 0; i < FINAL_SCENES.length - 1; i++) {
  const [from, to] = [FINAL_SCENES[i], FINAL_SCENES[i + 1]];
  const label = to.year === from.year ? 'Continuer ▸' : `Tourner la roue → ${to.year}`;
  scenes = linkScenes(scenes, from.id, to.id, label);
}

export const SCENES = scenes;
