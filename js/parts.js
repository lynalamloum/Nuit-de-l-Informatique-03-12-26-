// Assemblage des parties de l'équipe (logique pure, sans DOM).
// Chaque coéquipier exporte un tableau de scènes ; on les fusionne puis on relie
// la dernière scène d'une partie à la première de la suivante.

/** Concatène les scènes de plusieurs parties. Erreur si deux scènes ont le même id. */
export function mergeParts(...parts) {
  const all = parts.flat();
  const seen = new Set();
  for (const s of all) {
    if (seen.has(s.id)) throw new Error(`Scène en double : ${s.id}`);
    seen.add(s.id);
  }
  return all;
}

/** Renvoie une copie des scènes où `fromId` sort vers `toId` (les scènes d'origine ne changent pas). */
export function linkScenes(scenes, fromId, toId, label) {
  for (const id of [fromId, toId]) {
    if (!scenes.some((s) => s.id === id)) throw new Error(`Scène inconnue : ${id}`);
  }
  return scenes.map((s) => (s.id === fromId ? { ...s, exit: { to: toId, label } } : s));
}

/** Scène de départ : `?scene=<id>` dans l'URL si elle existe, sinon `fallback`. */
export function startSceneFrom(search, scenes, fallback) {
  const wanted = new URLSearchParams(search).get('scene');
  return wanted && scenes.some((s) => s.id === wanted) ? wanted : fallback;
}
