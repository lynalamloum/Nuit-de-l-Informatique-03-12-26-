// Partie « Environnement » : 2042 « La nuit qui n'existait plus » et 2018 « Les gardiens de la nuit ».
// Deux scènes ajoutées au parcours du scénario v3, entre S10 (Connor, la Roue s'active)
// et S11 (juin 2025). Le texte de js/story-v3.js n'est pas modifié.
//   - 2042 : le mini-jeu « Rendre la nuit » (js/rendre-la-nuit.js) remplace le choix d'éclairage ;
//     il écrit equilibreNuit (0 à 4). Page P01 (projection) ajoutée au carnet.
//   - 2018 : Parc national des Cévennes, Réserve internationale de ciel étoilé. Archive A05.
// Logique pure, sans DOM.
import { parseScript } from './script.js';

export const SCENE_2042 = 'environnement-2042';
export const SCENE_2018 = 'environnement-2018';
/** Scène du scénario v3 après laquelle la partie s'insère. */
export const APRES = 's10-connor';

const REPERE = "Le parc s'assombrit";
const MINI_JEU = { who: 'minigame', id: 'rendre-la-nuit', text: 'Mini-jeu : rendre la nuit à la ville.' };

const scene = (id, year, title, theme, script) => ({ id, year, title, theme, ...parseScript(script) });

function avecMiniJeu(s) {
  const i = s.steps.findIndex((st) => st.text.startsWith(REPERE));
  if (i === -1) throw new Error(`Rendre la nuit : réplique repère « ${REPERE}… » introuvable`);
  return { ...s, steps: [...s.steps.slice(0, i), MINI_JEU, ...s.steps.slice(i)] };
}

export const SCENES_ENVIRONNEMENT = [
  avecMiniJeu(scene(SCENE_2042, 2042, "La nuit qui n'existait plus", 'ville-2042', `
Delbot : Il est trois heures du matin ? Valchat, ta machine a encore un problème de synchronisation ?
Valchat : Non. Il est exactement 3 h 17. Bienvenue en 2042.
Delbot : Mais… pourquoi fait-il encore jour ?
Valchat : La ville a remplacé ses anciens lampadaires par des LED plus économes. Leur coût énergétique inférieur a encouragé leur multiplication. Les vitrines, les façades et les panneaux sont restés allumés toute la nuit.
Delbot : Donc on a économisé de l'énergie… pour éclairer deux fois plus ?
Valchat : C'est une simplification, mais elle résume bien le paradoxe.
Delbot : Une Nuit de l'Info qui dure toute l'année, mais sans la nuit. Mes étudiants vont adorer.
Delbot : C'est bizarre. Il manque quelque chose.
Valchat : La lumière artificielle nocturne peut perturber les rythmes biologiques, les déplacements et la reproduction de nombreuses espèces. Les insectes peuvent être attirés, désorientés ou épuisés autour des sources lumineuses.
Delbot : Et les oiseaux ?
Valchat : Certaines espèces migratrices peuvent être désorientées par la lumière nocturne. Les effets varient selon les espèces, les lieux et les intensités.
Delbot : On a réussi à éclairer nos rues, mais on a oublié ceux qui vivent dehors.
Narration : Eli, un enfant, regarde une tablette montrant une image de la Voie lactée.
Eli : Papa dit qu'avant, on pouvait voir toutes ces étoiles sans écran. C'est vrai ?
Delbot : Oui. Et c'était gratuit. Pour une fois, pas besoin d'abonnement.
Eli : Pourquoi on ne les voit plus ?
Delbot : Parce qu'on a parfois confondu éclairer et illuminer. Ce n'est pas tout à fait pareil.
Valchat : Une archive locale mentionne un territoire qui a choisi de protéger son ciel nocturne.
Delbot : Alors allons voir comment ils ont fait.
Delbot : Si j'éteins tout, on va surtout gagner une ville où personne n'ose sortir.
Valchat : L'objectif est de trouver un équilibre : éclairer les lieux utiles, limiter la lumière dirigée vers le ciel et réduire l'éclairage inutile.
Delbot : Donc pas « tout allumer » ni « tout éteindre ». Ça me rappelle les réunions de projet.
Narration : Le parc s'assombrit doucement. Quelques étoiles apparaissent. Une luciole traverse l'écran.
Eli : Papa ! Regarde !
Delbot : Tu vois ? On n'a pas besoin de fabriquer les étoiles. Il suffit parfois d'arrêter de les cacher.
Valchat : Une page s'ajoute au carnet : 2042, la nuit qui n'existait plus. [archive:P01]
Delbot : Mais personne n'avait essayé de protéger la nuit ?
Valchat : Si. En 2018, dans les Cévennes, des collectivités et des acteurs locaux ont travaillé à préserver la qualité du ciel nocturne.
Delbot : Direction les étoiles, alors. Et cette fois, je veux les voir sans écran.
`)),

  scene(SCENE_2018, 2018, 'Les gardiens de la nuit', 'cevennes-2018', `
Delbot : Ah… enfin un écran avec une résolution correcte !
Valchat : Ce n'est pas un écran. Nous sommes en 2018, dans le Parc national des Cévennes. Le territoire a obtenu le label Réserve internationale de ciel étoilé.
Delbot : Une réserve naturelle pour les étoiles ?
Valchat : Pour la qualité du ciel nocturne. Des communes, des habitants, des scientifiques et des astronomes ont travaillé ensemble pour limiter la pollution lumineuse.
Delbot : Donc leur grande invention, c'était d'éteindre la lumière ?
Valchat : Leur réussite est collective : éclairer au bon endroit, au bon moment et avec la bonne intensité. La protection de la nuit ne signifie pas renoncer à la sécurité.
Delbot : C'est moins spectaculaire qu'une fusée, mais probablement plus utile qu'un lampadaire braqué sur la Lune.
Astronome : Vous venez observer les Perséides ?
Delbot : Je viens surtout vérifier que les étoiles existent encore.
Astronome : Elles n'ont jamais disparu. C'est notre regard qui s'est parfois perdu dans la lumière.
Delbot : C'est une jolie phrase. Je vais la garder pour mon prochain cours.
Valchat : En 2018, la France a également renforcé la réglementation relative aux nuisances lumineuses.
Delbot : Donc on savait déjà quoi faire.
Valchat : Des solutions existaient. Leur mise en œuvre dépendait ensuite des choix collectifs, des budgets et des habitudes.
Delbot : En fait, le progrès, ce n'est pas toujours inventer quelque chose de nouveau.
Valchat : Parfois, c'est appliquer ce que l'on sait déjà.
Delbot : Et accepter de changer ses habitudes. C'est souvent le niveau le plus difficile.
Narration : Archive ajoutée au carnet : Les gardiens de la nuit. La roue s'active. [archive:A05]
Valchat : Prochain ancrage : juin 2025. Cette fois, il ne s'agit plus de lumière, mais d'intelligence artificielle.
Delbot : Après les étoiles, les machines. J'espère qu'elles ont un interrupteur, elles aussi.
`),
];

/** Insère les scènes Environnement dans un parcours (liste de scènes), juste après APRES. */
export function insererEnvironnement(parcours) {
  const i = parcours.findIndex((s) => s.id === APRES);
  if (i === -1) throw new Error(`Environnement : scène « ${APRES} » introuvable dans le parcours`);
  return [...parcours.slice(0, i + 1), ...SCENES_ENVIRONNEMENT, ...parcours.slice(i + 1)];
}
