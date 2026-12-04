// Hasard reproductible pour les mini-jeux : même graine → même partie (tests).

/** Petit générateur pseudo-aléatoire (mulberry32) : même graine → même partie. */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Entier au hasard entre 0 et n − 1. */
export const pick = (rand, n) => Math.floor(rand() * n);

/** Après 3 essais ratés, un bouton « Passer » apparaît : un mini-jeu ne bloque jamais l'histoire. */
export const canSkip = ({ phase, tries }) => phase !== 'running' && tries >= 3;
