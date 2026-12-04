// Écran d'accueil (maquette de Jessy) : logique pure, testée dans tests/unit/accueil.test.js.
// L'affichage est dans index.html (#accueil) et js/main.js.

export const MENU = [
  { id: 'nouvelle', label: 'Nouvelle partie', icon: '▷' },
  { id: 'charger', label: 'Charger une partie', icon: '🗀' },
  { id: 'parametres', label: 'Paramètres', icon: '⚙' },
  { id: 'archives', label: 'Archives', icon: '📖' },
  { id: 'credits', label: 'Crédits', icon: 'ⓘ' },
  { id: 'quitter', label: 'Quitter', icon: '⏻' },
];

/** Boutons du menu ; « Charger » est grisé sans sauvegarde. */
export function menuItems({ hasSave }) {
  return MENU.map((m) => ({ ...m, disabled: m.id === 'charger' && !hasSave }));
}

/** L'accueil s'affiche au lancement, sauf si l'adresse demande une scène (?scene=…) ou un chargement (?charger=1). */
export function showAccueil(search) {
  const q = new URLSearchParams(search);
  return !q.has('scene') && !q.has('charger');
}

/** Scène où reprendre une sauvegarde : la sienne si elle existe encore, sinon le début. */
export function savedStart(saved, scenes, fallback) {
  const id = saved?.currentScene;
  return id && scenes.some((s) => s.id === id) ? id : fallback;
}

const REDUCE_KEY = 'lyna2046-reduire-animations';

/** Paramètre « Réduire les animations » choisi dans l'accueil. */
export function readReduce(storage) {
  try {
    return storage.getItem(REDUCE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeReduce(storage, on) {
  try {
    storage.setItem(REDUCE_KEY, on ? '1' : '0');
  } catch {
    // stockage bloqué : le réglage ne sera pas retenu
  }
}
