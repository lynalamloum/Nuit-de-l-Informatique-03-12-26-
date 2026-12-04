// Pages du carnet de la partie « Environnement », prêtes au format de js/carnet.js
// (pas encore ajoutées au carnet : à brancher par l'équipe, voir INTEGRATION-ENVIRONNEMENT.md)
// (document de conception v3, §8.1). Sources vérifiées le 4 décembre 2026.
// IDs proposés : A05 (fait 2018) et P01 (projection 2042) — à valider par l'équipe.

export const PAGES_ENVIRONNEMENT = [
  {
    id: 'A05', date: '2018-08-13', annee: '2018', dateLongue: '13 août 2018',
    titre: 'les gardiens de la nuit', nature: 'Fait historique', salle: 'Environnement',
    resume: "Le 13 août 2018, l'International Dark-Sky Association attribue au Parc national des Cévennes le label Réserve internationale de ciel étoilé. C'est alors la plus grande réserve de ce type en Europe, et la deuxième en France après le Pic du Midi. Le 27 décembre 2018, un arrêté national encadre aussi les nuisances lumineuses (horaires d'extinction, lumière dirigée vers le ciel limitée).",
    pourquoi: "La réussite est collective : communes, habitants, scientifiques et astronomes ont mesuré la qualité du ciel pendant deux ans et se sont engagés à éclairer au bon endroit, au bon moment et avec la bonne intensité.",
    nuance: 'Protéger la nuit ne veut pas dire tout éteindre : la sécurité des habitants reste prise en compte.',
    question: 'Que perd-on quand on ne voit plus les étoiles ?',
    sources: [
      'Parc national des Cévennes, communiqué sur la pollution lumineuse : https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/documents/downloads/cp_pollution_lumineuse.pdf',
      "Parc national des Cévennes, rapport d'activités 2018 : https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/rapport_dactivites_2018_v6.pdf",
      'Ministère de la Transition écologique, arrêté du 27 décembre 2018 relatif aux nuisances lumineuses : https://www.ecologie.gouv.fr/politiques-publiques/arrete-du-27-decembre-2018-relatif-prevention-reduction-limitation-nuisances',
    ],
  },
  {
    id: 'P01', date: '2042-01-01', annee: '2042', dateLongue: '2042',
    titre: "la nuit qui n'existait plus", nature: 'Projection fictionnelle', salle: null,
    resume: "Projection fictive : en 2042, une ville éclairée en permanence ne voit plus les étoiles ; insectes nocturnes et oiseaux migrateurs sont désorientés. Cette page ne prédit pas l'avenir : elle prolonge des tendances mesurées aujourd'hui. En 2016, plus de 80 % de la population mondiale vit sous un ciel pollué par la lumière (Falchi et al.) ; en 2017, les visites nocturnes de pollinisateurs baissent de 62 % dans des prairies éclairées (Knop et al.) ; entre 2011 et 2022, le ciel s'éclaircit d'environ 9,6 % par an selon des observations citoyennes (Kyba et al.). Les indicateurs du mini-jeu sont des indicateurs pédagogiques simulés.",
    question: 'Éclairer, est-ce forcément illuminer ?',
    sources: [
      'Falchi et al. (2016), The new world atlas of artificial night sky brightness, Science Advances : https://doi.org/10.1126/sciadv.1600377',
      'Knop et al. (2017), Artificial light at night as a new threat to pollination, Nature : https://doi.org/10.1038/nature23288',
      'Kyba et al. (2023), Citizen scientists report global rapid reductions in the visibility of stars, Science : https://doi.org/10.1126/science.abq7781',
    ],
  },
];
