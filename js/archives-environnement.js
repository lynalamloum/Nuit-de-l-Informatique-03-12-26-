// Archives de la partie « Environnement » (données seules : l'affichage du carnet
// et du musée est fait par un autre membre de l'équipe).
// Modèle : document de conception LYNA v3, §8.1 « Champs obligatoires »
// (ID stable, date, ordre de découverte, titre / thème, résumé / détails,
// statut, nature, sources, salle du musée).
// Les ID A05 et P01 sont des propositions : à valider par l'équipe (voir INTEGRATION-ENVIRONNEMENT.md).
// Sources vérifiées le 4 décembre 2026.

const archive = (a) => Object.freeze({
  ordreDecouverte: null, // attribué au premier déblocage, puis conservé (§8.1)
  statut: 'inconnue', // inconnue | decouverte | consultee
  ...a,
  sources: Object.freeze(a.sources.map((s) => Object.freeze(s))),
});

export const ARCHIVES_ENVIRONNEMENT = Object.freeze([
  archive({
    id: 'A05',
    date: '2018-08-13',
    titre: 'Les gardiens de la nuit',
    theme: 'Environnement — pollution lumineuse',
    nature: 'fait',
    salle: 'Environnement',
    resume: "Le 13 août 2018, l'International Dark-Sky Association attribue au Parc national des Cévennes le label "
      + "Réserve internationale de ciel étoilé (RICE). C'est alors la plus grande réserve de ce type en Europe, "
      + "et la deuxième en France après le Pic du Midi.",
    details: "Pourquoi cela compte : la réussite est collective. Communes, habitants, scientifiques et astronomes ont mesuré "
      + "la qualité du ciel pendant deux ans et se sont engagés à éclairer au bon endroit, au bon moment et avec la bonne "
      + "intensité. Le 27 décembre 2018, un arrêté national encadre aussi les nuisances lumineuses en France (horaires "
      + "d'extinction, lumière dirigée vers le ciel limitée). "
      + "Nuance : protéger la nuit ne veut pas dire tout éteindre ; la sécurité des habitants reste prise en compte. "
      + "Question : que perd-on quand on ne voit plus les étoiles ?",
    sources: [
      { titre: 'Parc national des Cévennes — communiqué « pollution lumineuse »', url: 'https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/documents/downloads/cp_pollution_lumineuse.pdf' },
      { titre: "Parc national des Cévennes — rapport d'activités 2018", url: 'https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/rapport_dactivites_2018_v6.pdf' },
      { titre: 'Ministère de la Transition écologique — arrêté du 27 décembre 2018 sur les nuisances lumineuses', url: 'https://www.ecologie.gouv.fr/politiques-publiques/arrete-du-27-decembre-2018-relatif-prevention-reduction-limitation-nuisances' },
    ],
  }),
  archive({
    id: 'P01',
    date: '2042',
    titre: "La nuit qui n'existait plus",
    theme: 'Environnement — pollution lumineuse',
    nature: 'projection',
    salle: 'Environnement',
    resume: "Projection fictive : en 2042, une ville éclairée en permanence ne voit plus les étoiles ; les insectes "
      + "nocturnes et les oiseaux migrateurs sont désorientés. Delbot doit trouver un éclairage qui protège à la fois "
      + "les habitants et la nuit.",
    details: "Cette page est une projection, pas une prédiction : elle prolonge des tendances mesurées aujourd'hui. "
      + "En 2016, l'atlas mondial de la luminosité du ciel estime que plus de 80 % de la population mondiale vit sous un "
      + "ciel pollué par la lumière (Falchi et al., Science Advances). En 2017, une étude montre que les visites nocturnes "
      + "des pollinisateurs baissent de 62 % dans des prairies éclairées (Knop et al., Nature). En 2023, des observations "
      + "citoyennes indiquent un ciel qui s'éclaircit d'environ 9,6 % par an entre 2011 et 2022 (Kyba et al., Science). "
      + "Les indicateurs du mini-jeu sont des indicateurs pédagogiques simulés, pas des mesures. "
      + "Question : éclairer, est-ce forcément illuminer ?",
    sources: [
      { titre: 'Falchi et al. (2016), The new world atlas of artificial night sky brightness, Science Advances', url: 'https://doi.org/10.1126/sciadv.1600377' },
      { titre: 'Knop et al. (2017), Artificial light at night as a new threat to pollination, Nature', url: 'https://doi.org/10.1038/nature23288' },
      { titre: 'Kyba et al. (2023), Citizen scientists report global rapid reductions in the visibility of stars, Science', url: 'https://doi.org/10.1126/science.abq7781' },
    ],
  }),
]);

/** Renvoie l'archive Environnement de cet ID, ou undefined. */
export const archiveEnvironnement = (id) => ARCHIVES_ENVIRONNEMENT.find((a) => a.id === id);
