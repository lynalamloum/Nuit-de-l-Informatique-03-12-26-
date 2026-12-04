// Plus utilisé dans la version finale : remplacé en 2042 par le mini-jeu « Parc vivant » (js/parc-vivant*.js).
// Conservé pour que l'équipe décide elle-même de le supprimer.
// Mini-jeu « Rendre la nuit » : logique pure, sans DOM (testée avec node --test).
// Les valeurs sont des valeurs de jeu simplifiées, pas une simulation scientifique.

export const ZONES = ['commerces', 'residentiel', 'parcs'];

// État de départ : la ville de 2042, tout allumé, en blanc, vers le ciel, toute la nuit.
export const REGLAGES_2042 = Object.freeze({
  zones: Object.freeze({ commerces: true, residentiel: true, parcs: true }),
  orientation: 'ciel', // 'ciel' | 'sol'
  couleur: 'blanc', // 'blanc' | 'ambre'
  coupureNuit: false, // true = éteint de 1 h à 5 h
});

export const SEUILS = Object.freeze({ securite: 60, biodiversite: 50, etoiles: 50, energie: 40 });

const borne = (n) => Math.max(0, Math.min(100, n));

export function calculerIndicateurs(reglages) {
  const { zones, orientation, couleur, coupureNuit } = reglages;
  const allumees = ZONES.filter((z) => zones[z]).length;
  const versLeCiel = orientation === 'ciel';
  const blanc = couleur === 'blanc';

  const securite = 10
    + (zones.commerces ? 25 : 0)
    + (zones.residentiel ? 35 : 0)
    + (zones.parcs ? 15 : 0)
    + (versLeCiel ? 0 : 15)
    - (coupureNuit ? 10 : 0);

  const biodiversite = 100
    - (zones.commerces ? 15 : 0)
    - (zones.residentiel ? 15 : 0)
    - (zones.parcs ? 35 : 0)
    - (blanc ? 20 : 0)
    - (versLeCiel ? 10 : 0)
    - (coupureNuit ? 0 : 15);

  const etoiles = 100
    - (zones.commerces ? 20 : 0)
    - (zones.residentiel ? 15 : 0)
    - (zones.parcs ? 15 : 0)
    - (versLeCiel ? 35 : 0)
    - (blanc ? 10 : 0)
    - (coupureNuit ? 0 : 5);

  const energie = 100
    - allumees * 20
    - (coupureNuit ? 0 : 25)
    - (versLeCiel ? 15 : 0);

  return {
    securite: borne(securite),
    biodiversite: borne(biodiversite),
    etoiles: borne(etoiles),
    energie: borne(energie),
  };
}

export function estReussi(indicateurs) {
  return Object.entries(SEUILS).every(([cle, seuil]) => indicateurs[cle] >= seuil);
}

// Réplique de Delbo selon le premier indicateur insuffisant (ordre fixe).
export function conseilDelbo(indicateurs) {
  if (estReussi(indicateurs)) return 'Regarde ! Des étoiles… et une luciole !';
  if (indicateurs.securite < SEUILS.securite) return "Bon, d'accord, on ne va pas non plus traverser la ville à la lampe torche.";
  if (indicateurs.biodiversite < SEUILS.biodiversite) return 'Les parcs sont éclairés comme des stades. Les animaux, eux, aimeraient dormir.';
  if (indicateurs.etoiles < SEUILS.etoiles) return 'La lumière part vers le ciel. Pourquoi éclairer les nuages ?';
  return "Le compteur d'énergie s'affole. Faut-il vraiment tout allumer toute la nuit ?";
}

// Applique un changement sans modifier l'objet d'origine.
export function changerReglage(reglages, cle, valeur) {
  if (ZONES.includes(cle)) {
    return { ...reglages, zones: { ...reglages.zones, [cle]: Boolean(valeur) } };
  }
  if (!['orientation', 'couleur', 'coupureNuit'].includes(cle)) {
    throw new Error(`Réglage inconnu : ${cle}`);
  }
  return { ...reglages, [cle]: valeur };
}

// Résultat du mini-jeu pour la variable de la bible « equilibreNuit » (0 à 4) :
// un point par indicateur qui atteint son seuil.
export function scoreEquilibreNuit(indicateurs) {
  return Object.entries(SEUILS).filter(([cle, seuil]) => indicateurs[cle] >= seuil).length;
}
