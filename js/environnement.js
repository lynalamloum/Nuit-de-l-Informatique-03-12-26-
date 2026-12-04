// Partie « Environnement » branchée sur les actes II (2042) et III (2018) de la bible.
// Les répliques de js/story-bible.js ne sont pas réécrites. On ajoute :
//   - les décors (js/svg-2042.js) ;
//   - l'étape mini-jeu « Rendre la nuit » (js/rendre-la-nuit.js), juste avant
//     la réplique où le parc s'assombrit. Elle remplace le choix A/B/C
//     « Quel éclairage choisir ? » : c'est le mini-jeu qui donne equilibreNuit (0 à 4) ;
//   - le déblocage des archives P01 (2042) et A05 (2018) (js/archives-environnement.js).
// Logique pure, sans DOM.

export const ACTE_2042 = 'acte2-2042';
export const ACTE_2018 = 'acte3-2018';

const THEMES = { [ACTE_2042]: 'ville-2042', [ACTE_2018]: 'cevennes-2018' };
const REPERE = "Le parc s'assombrit";
const CHOIX_REMPLACE = /éclairage/;
const MINI_JEU = { who: 'minigame', id: 'rendre-la-nuit', text: 'Mini-jeu : rendre la nuit à la ville.' };
const ARCHIVES = {
  [ACTE_2042]: { repere: /^Archive débloquée/, id: 'P01' },
  [ACTE_2018]: { repere: /^Archive ajoutée/, id: 'A05' },
};

function ajouterMiniJeu(steps) {
  if (steps.some((st) => st.who === 'minigame')) return steps;
  const choix = steps.find((st) => st.who === 'choice' && CHOIX_REMPLACE.test(st.text));
  const gardees = steps.filter((st) => st !== choix && !(choix && st.only?.choice === choix.id));
  const i = gardees.findIndex((st) => st.text.startsWith(REPERE));
  if (i === -1) throw new Error(`Rendre la nuit : réplique repère « ${REPERE}… » introuvable dans ${ACTE_2042}`);
  return [...gardees.slice(0, i), MINI_JEU, ...gardees.slice(i)];
}

function ajouterArchive(steps, { repere, id }) {
  return steps.map((st) => (repere.test(st.text) && st.who !== 'choice'
    ? { ...st, effects: { unlock: [...new Set([...(st.effects?.unlock ?? []), id])] } }
    : st));
}

/** Renvoie une copie des scènes avec les décors, le mini-jeu et les archives de la partie Environnement. */
export function enrichirEnvironnement(scenes) {
  return scenes.map((s) => {
    if (!THEMES[s.id]) return s;
    let steps = s.id === ACTE_2042 ? ajouterMiniJeu(s.steps) : s.steps;
    steps = ajouterArchive(steps, ARCHIVES[s.id]);
    return { ...s, theme: s.theme ?? THEMES[s.id], steps };
  });
}
