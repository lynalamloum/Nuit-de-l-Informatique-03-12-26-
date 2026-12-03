// Calculs de mise en page purs (sans DOM), testés avec node --test.

/**
 * Décalage horizontal (px) à appliquer à une bulle centrée sur `centreX`
 * pour qu'elle reste dans la scène, à `marge` px des bords.
 * Si la bulle est plus large que la place disponible, on la colle à la marge gauche.
 */
export function bubbleShift(centreX, largeurBulle, largeurScene, marge = 0) {
  const gauche = centreX - largeurBulle / 2;
  const droite = centreX + largeurBulle / 2;
  if (largeurBulle > largeurScene - 2 * marge) return marge - gauche;
  if (gauche < marge) return marge - gauche;
  if (droite > largeurScene - marge) return largeurScene - marge - droite;
  return 0;
}
