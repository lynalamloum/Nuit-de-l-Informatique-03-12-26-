// Pages du carnet de la partie « Environnement », au format de js/carnet.js (ajoutées à PAGES).
// Trois sortes de pages, jamais mélangées :
//   - A05 : fait historique vérifié (frise des archives, salle Environnement du musée) ;
//   - S01 : fiche de connaissances scientifiques (liste « Comprendre ») ;
//   - P02, P01 : projections fictionnelles (2038, 2042), présentées comme de la fiction.
// `sections` (facultatif) : paragraphes titrés affichés après le résumé.
// Sources vérifiées le 4 décembre 2026. Aucun chiffre sans source ; pas de chiffre dans les fictions
// en dehors de ceux, sourcés, qui décrivent le monde réel.

export const PAGES_ENVIRONNEMENT = [
  {
    id: 'A05', date: '2018-08-13', annee: '2018', dateLongue: '13 août 2018',
    titre: 'la reconquête du ciel étoilé', nature: 'Fait historique', salle: 'Environnement',
    resume: "Le 13 août 2018, l'International Dark-Sky Association (devenue DarkSky International en 2023) attribue au Parc national des Cévennes le label de Réserve internationale de ciel étoilé (RICE). C'est alors la plus grande réserve de ce type en Europe, et la deuxième en France après le Pic du Midi. Le 27 décembre de la même année, un arrêté national encadre les nuisances lumineuses dans tout le pays.",
    sections: [
      ['Le contexte', "Dans les années 2010, l'éclairage nocturne progresse presque partout. Le ciel des Cévennes, peu peuplées, reste l'un des plus sombres de France métropolitaine : on y voit encore la Voie lactée à l'œil nu. Le Parc décide de le protéger avant qu'il ne disparaisse."],
      ["Qu'est-ce qu'une RICE ?", "Une Réserve internationale de ciel étoilé est un territoire reconnu pour la qualité exceptionnelle de sa nuit. Il comprend une zone cœur, très protégée, et une zone périphérique où les communes s'engagent à adapter leur éclairage. Le label est attribué par DarkSky International après des mesures de la qualité du ciel et un plan de gestion de l'éclairage."],
      ['Pourquoi protéger la nuit ?', "L'obscurité fait partie de l'environnement : beaucoup d'animaux se déplacent, chassent ou se reproduisent la nuit, et nos propres rythmes biologiques en dépendent. Le ciel étoilé est aussi un patrimoine culturel partagé par toute l'humanité."],
      ['Qui a agi ?', "Les collectivités (communes et Parc) ont revu l'éclairage public ; des scientifiques et des astronomes ont mesuré la luminosité du ciel ; des associations ont expliqué la démarche et organisé des soirées d'observation ; les habitants et les professionnels du tourisme ont adapté leurs propres lumières."],
      ['Les mesures', "Extinction d'une partie de l'éclairage au cœur de la nuit, lampadaires qui éclairent vers le sol et non vers le ciel, lumière plus chaude et moins puissante, éclairage seulement là où il sert. L'arrêté du 27 décembre 2018 limite aussi, au niveau national, la lumière envoyée vers le ciel et fixe des horaires d'extinction pour certains éclairages (vitrines, bureaux, parkings…)."],
      ['Biodiversité, énergie, patrimoine', "Moins de lumière inutile, c'est moins d'animaux désorientés, moins d'électricité gaspillée et un ciel que l'on peut à nouveau transmettre. Le label est aussi devenu un atout pour le tourisme d'astronomie."],
    ],
    pourquoi: "La réussite est collective : elle montre qu'un territoire peut choisir d'éclairer au bon endroit, au bon moment et avec la bonne intensité, sans renoncer à la sécurité.",
    nuance: 'Protéger la nuit ne veut pas dire tout éteindre : la sécurité des habitants et des usagers reste prise en compte.',
    question: 'Que perd-on quand on ne voit plus les étoiles ?',
    sources: [
      'DarkSky International, fiche « Cévennes National Park International Dark Sky Reserve » : https://darksky.org/places/cevennes-dark-sky-reserve/',
      'Parc national des Cévennes, communiqué sur la pollution lumineuse : https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/documents/downloads/cp_pollution_lumineuse.pdf',
      "Parc national des Cévennes, rapport d'activités 2018 : https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/rapport_dactivites_2018_v6.pdf",
      'Ministère de la Transition écologique, arrêté du 27 décembre 2018 relatif aux nuisances lumineuses : https://www.ecologie.gouv.fr/politiques-publiques/arrete-du-27-decembre-2018-relatif-prevention-reduction-limitation-nuisances',
    ],
  },
  {
    id: 'S01', date: '2023-01-01', annee: 'Science', dateLongue: 'Fiche scientifique',
    titre: 'comprendre la pollution lumineuse', nature: 'Connaissances scientifiques', salle: null,
    resume: "La pollution lumineuse, c'est la lumière artificielle qui éclaire là où elle ne sert à rien, trop fort ou au mauvais moment. Elle efface le ciel nocturne et modifie la vie de nombreux êtres vivants, nous compris.",
    sections: [
      ['Rythmes biologiques', "Notre horloge interne se règle sur l'alternance du jour et de la nuit. La lumière le soir et la nuit, surtout riche en bleu, perturbe ces rythmes circadiens et le sommeil (avis de l'ANSES, 2019)."],
      ['Oiseaux migrateurs', "Beaucoup d'oiseaux migrent la nuit. À New York, de puissants faisceaux lumineux attirent les migrateurs, qui tournent en rond et ralentissent ; ils se dispersent en quelques minutes quand on éteint (Van Doren et al., 2017)."],
      ['Insectes et pollinisation', "Les insectes nocturnes sont attirés et épuisés par les lampes. Dans des prairies éclairées la nuit, les visites de pollinisateurs nocturnes baissent fortement (Knop et al., 2017). La lumière artificielle fait partie des causes du déclin des insectes (Owens et al., 2020)."],
      ['Jeunes tortues marines', "À l'éclosion, les bébés tortues rejoignent la mer en se dirigeant vers l'horizon le plus clair. Des lumières sur la plage peuvent les attirer vers l'intérieur des terres, où elles se perdent (Witherington et Martin, FWC)."],
      ['Les étoiles', "Plus de 80 % de la population mondiale vit sous un ciel pollué par la lumière, et la Voie lactée est cachée à plus d'un tiers de l'humanité (Falchi et al., 2016). Selon des observations citoyennes, le ciel nocturne s'éclaircit d'environ 9,6 % par an entre 2011 et 2022 (Kyba et al., 2023)."],
      ["Gaspillage d'énergie", "Toute lumière envoyée vers le ciel, ou allumée dans un lieu vide, consomme de l'électricité sans rien éclairer d'utile."],
      ['Les solutions', "Éclairer seulement ce qui doit l'être (lampes tournées vers le sol, sans lumière vers le ciel) ; seulement quand il le faut (détecteurs de présence, extinction en milieu de nuit) ; pas plus fort que nécessaire (variateurs) ; avec une lumière chaude, moins riche en bleu ; et garder des corridors sombres pour les animaux."],
    ],
    nuance: "Les effets dépendent de l'espèce, de l'intensité, de la couleur et de la durée de l'éclairage : la recherche continue. Une bonne lumière nocturne reste nécessaire pour la sécurité.",
    question: 'Dans ta rue, quelle lumière pourrait être éteinte, baissée ou tournée vers le sol ?',
    sources: [
      'ANSES (2019), avis sur les effets sur la santé humaine et sur l’environnement des systèmes utilisant des LED : https://www.anses.fr/fr/article/led-lumiere-bleue',
      'Van Doren et al. (2017), High-intensity urban light installation dramatically alters nocturnal bird migration, PNAS : https://doi.org/10.1073/pnas.1708574114',
      'Knop et al. (2017), Artificial light at night as a new threat to pollination, Nature : https://doi.org/10.1038/nature23288',
      'Owens et al. (2020), Light pollution is a driver of insect declines, Biological Conservation : https://doi.org/10.1016/j.biocon.2019.108259',
      'Witherington, Martin et Trindell (2014), Understanding, assessing, and resolving light-pollution problems on sea turtle nesting beaches, FWRI (Floride) : https://myfwc.com/research/wildlife/sea-turtles/threats/artificial-lighting/',
      'Falchi et al. (2016), The new world atlas of artificial night sky brightness, Science Advances : https://doi.org/10.1126/sciadv.1600377',
      'Kyba et al. (2023), Citizen scientists report global rapid reductions in the visibility of stars, Science : https://doi.org/10.1126/science.abq7781',
    ],
  },
  {
    id: 'P02', date: '2038-01-01', annee: '2038', dateLongue: '2038',
    titre: "les limites de l'optimisation par l'IA (fiction)", nature: 'Projection fictionnelle', salle: null,
    resume: "Fiction : en 2038, la ville confie son éclairage à une intelligence artificielle. On lui demande de réduire les incidents et d'améliorer le confort des habitants. Elle y parvient : les rues ne sont plus jamais sombres. Mais personne ne lui a demandé de compter les étoiles, les insectes ou les oiseaux. Ce qui n'était pas mesuré a disparu sans que personne ne s'en aperçoive.",
    sections: [
      ['Ce que montre cette fiction', "Une IA optimise ce qu'on lui demande d'optimiser. Si un objectif est oublié, elle ne le protège pas. Les décisions restent celles des humains qui choisissent les objectifs, les mesures et les limites."],
      ['Leçon', "Avant d'automatiser une décision, il faut se demander ce qui compte vraiment, et vérifier régulièrement ce que le système produit dans le monde réel."],
    ],
    question: "Qui choisit les objectifs d'une IA, et qui vérifie ce qu'elle oublie ?",
    sources: [],
  },
  {
    id: 'P01', date: '2042-01-01', annee: '2042', dateLongue: '2042',
    titre: "la nuit qui n'existait plus (fiction)", nature: 'Projection fictionnelle', salle: null,
    resume: "Fiction : en 2042, la ville reste éclairée en permanence. Il fait jour à trois heures du matin, on ne voit plus les étoiles, les insectes nocturnes et les oiseaux migrateurs sont désorientés. Eli, une enfant, n'a jamais vu Cassiopée.",
    sections: [
      ['La mission', "Valchat confie à Delbot une mission dans le « Parc vivant » : rendre la nuit aux berges de la ville sans sacrifier la sécurité des passants, en économisant l'énergie et en laissant passer les animaux."],
      ['Les solutions du Parc vivant', "Lampadaires orientés vers le sol, détecteurs de présence, enseigne baissée, bureaux vides éteints, corridor sombre entre le bosquet, la rivière et les berges. Ce sont les mêmes solutions que celles qui existent déjà aujourd'hui."],
      ['Leçon', "La nuit ne revient pas en éteignant tout, mais en éclairant mieux : au bon endroit, au bon moment, avec la bonne intensité."],
    ],
    nuance: "Ce monde est inventé : il prolonge des tendances mesurées aujourd'hui (voir la fiche « Comprendre la pollution lumineuse »). Les indicateurs du mini-jeu sont des indicateurs pédagogiques simulés.",
    question: 'Éclairer, est-ce forcément illuminer ?',
    sources: [],
    resultats: 'parc-vivant', // la page affiche le bilan de la mission du joueur (carnet-ui.js)
  },
];

/** Objectifs de la mission « Parc vivant », dans l'ordre des bits de la variable objectifsNuit. */
export const OBJECTIFS_NUIT = [
  ['securite', 'Chemin sûr pour les passants'],
  ['biodiversite', 'Corridor écologique pour les animaux'],
  ['ciel', 'Ciel assez noir pour voir les étoiles'],
  ['energie', "Énergie économisée"],
];

/** Objectifs réussis (bilan du mini-jeu) → nombre de 0 à 15 (un bit par objectif). */
export const codeObjectifs = (b) => OBJECTIFS_NUIT.reduce((n, [k], i) => (b?.[k] ? n | (1 << i) : n), 0);

/** Lignes du bilan affiché dans la page P01 (`code` = -1 : mission pas encore jouée ou passée). */
export function resultatsNuit(code) {
  if (!Number.isInteger(code) || code < 0) return null;
  return OBJECTIFS_NUIT.map(([k, nom], i) => ({ k, nom, ok: Boolean(code & (1 << i)) }));
}
