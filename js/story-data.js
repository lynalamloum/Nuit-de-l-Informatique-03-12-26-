// Contenu de l'histoire (partie 2014 → 2034 → 2012 → 2006 → 2042).
//
// who :
//   'delbo'     → bulle de BD en haut (Delbo parle)
//   'thought'   → bulle-nuage en haut (Delbo pense)
//   'valchat'   → terminal en bas
//   'narration' → terminal en bas, en italique
//   'crowd'     → petite bulle au-dessus d'un figurant (crowd: id)
// pose : image de Delbo à afficher (assets/delbo/<pose>.png), optionnel.

export const START_SCENE = 'intro-2014';

// Points de branchement avec les parties des coéquipiers (voir js/parts.js et le README) :
//  - PART_ENTRY : la scène où l'on arrive depuis la partie précédente ;
//  - PART_EXIT  : la dernière scène de ma partie, à relier à la partie 2042.
export const PART_ENTRY = 'intro-2014';
export const PART_EXIT = 'monde-2042';

export const SCENES = [
  {
    id: 'intro-2014',
    year: 2014,
    title: 'Oslo — Prix Nobel de la paix',
    theme: 't2014',
    crowd: [],
    steps: [
      { who: 'narration', text: "La roue ralentit. Une dernière image : Malala Yousafzai, 17 ans, reçoit le prix Nobel de la paix pour avoir défendu le droit des filles à aller à l'école." },
      { who: 'valchat', text: "En 2014, une adolescente a montré qu'apprendre pouvait changer le monde. Voyons ce que le monde a fait de tout ce savoir… On avance de vingt ans." },
      { who: 'delbo', text: "Vingt ans ? Vas-y, je suis prêt !", pose: 'content' },
    ],
    exit: { to: 'hopital-2034', label: 'Tourner la roue → 2034' },
  },

  {
    id: 'hopital-2034',
    year: 2034,
    title: 'Centre de régénération cellulaire',
    theme: 't2034',
    crowd: [
      { id: 'patient', name: 'Patient', x: 18 },
      { id: 'mamie', name: 'Mamie Jeanne, 94 ans', x: 82 },
    ],
    steps: [
      { who: 'narration', text: "Un grand hall lumineux. Pas de salle d'attente, pas de blouses blanches : des cabines vitrées et des bras robotisés qui bougent sans bruit." },
      { who: 'crowd', crowd: 'patient', text: "Aïe… je me suis ouvert la main en bricolant." },
      { who: 'narration', text: "Un bras mécanique injecte quelques gouttes d'un liquide brillant. En quelques minutes, la plaie se referme, couche par couche, comme de l'argile qu'on remodèle." },
      { who: 'delbo', text: "Attends… c'est Clayface, ça ! Le film qui vient de sortir en 2026 ! Je pensais que c'était de la science-fiction !", pose: 'choque' },
      { who: 'valchat', text: "Des cellules régénératrices, fabriquées à partir des propres cellules du patient. Elles remplacent les tissus abîmés : peau, muscles, et même des organes entiers." },
      { who: 'delbo', text: "Et les médecins, ils sont où ?" },
      { who: 'valchat', text: "Il en reste peu, surtout des chercheurs et des superviseurs. L'IA s'occupe du diagnostic, les robots des soins." },
      { who: 'thought', text: "En 2026, tout le monde disait que l'IA allait remplacer les développeurs… Mais c'est la médecine qui a le plus changé. On s'est trompés de cible.", pose: 'reflechit' },
      { who: 'crowd', crowd: 'mamie', text: "94 ans et mon cœur a été refait l'an dernier. Je vais au marathon dimanche !" },
      { who: 'narration', text: "Dehors, les voitures roulent toujours sur la route. Pas une seule ne vole." },
      { who: 'delbo', text: "Pas de voitures volantes ? Sérieusement ?", pose: 'choque' },
      { who: 'valchat', text: "Moins de spectacle, plus de profondeur. On ne vole pas au-dessus des villes, mais on comprend le vivant comme jamais. On a même réussi à retarder la vieillesse." },
      { who: 'delbo', text: "Mais comment on a pu en arriver là ? Il a bien fallu que quelqu'un commence quelque part.", pose: 'reflechit' },
      { who: 'valchat', text: "Bien sûr. Tourne la roue, je vais te montrer." },
    ],
    exit: { to: 'labo-2012', label: 'Tourner la roue → 2012' },
  },

  {
    id: 'labo-2012',
    year: 2012,
    title: 'Deux laboratoires, une découverte',
    theme: 't2012',
    crowd: [
      { id: 'charpentier', name: 'Emmanuelle Charpentier', x: 20 },
      { id: 'doudna', name: 'Jennifer Doudna', x: 80 },
    ],
    steps: [
      { who: 'narration', text: "Deux laboratoires, deux pays, une même équation sur les tableaux." },
      { who: 'valchat', text: "Bienvenue en 2012. Emmanuelle Charpentier, chercheuse française, et Jennifer Doudna, chercheuse américaine, viennent de mettre au point CRISPR-Cas9 : des ciseaux génétiques." },
      { who: 'crowd', crowd: 'charpentier', text: "On peut programmer Cas9 pour couper l'ADN où l'on veut !" },
      { who: 'delbo', text: "Corriger l'ADN ? Comme on corrige un bug dans un programme ?" },
      { who: 'valchat', text: "Exactement. L'idée vient d'une bactérie qui découpe l'ADN des virus pour se défendre. Elles ont compris qu'on pouvait reprogrammer ce système pour viser n'importe quel ADN." },
      { who: 'crowd', crowd: 'doudna', text: "Ça ouvre la voie à la guérison des maladies génétiques." },
      { who: 'valchat', text: "Prix Nobel de chimie pour toutes les deux en 2020. Et en 2023, le premier traitement basé sur CRISPR sera autorisé, contre une maladie génétique du sang." },
      { who: 'thought', text: "L'ADN, c'est du code. Et elles ont inventé l'outil pour le déboguer.", pose: 'reflechit' },
      { who: 'delbo', text: "D'accord, on sait corriger le code. Mais les cellules qui reconstruisent la peau en 2034… elles viennent d'où ?" },
      { who: 'valchat', text: "Justement : cette année, un chercheur japonais, Shinya Yamanaka, reçoit le prix Nobel de médecine pour une découverte faite six ans plus tôt. C'est la vraie source. Tu veux la voir ?" },
      { who: 'delbo', text: "Évidemment !", pose: 'content' },
    ],
    exit: { to: 'kyoto-2006', label: 'Tourner la roue → 2006' },
  },

  {
    id: 'kyoto-2006',
    year: 2006,
    title: 'Kyoto — Laboratoire de Shinya Yamanaka',
    theme: 't2006',
    crowd: [
      { id: 'yamanaka', name: 'Shinya Yamanaka', x: 22 },
      { id: 'etudiant', name: 'Étudiant du labo', x: 78 },
    ],
    steps: [
      { who: 'narration', text: "Kyoto, Japon. Des boîtes de culture, des microscopes, des cahiers couverts de notes. Un chercheur se penche sur son microscope : le professeur Shinya Yamanaka." },
      { who: 'valchat', text: "Nous y voilà, la source. À cette époque, on pense qu'une cellule adulte, une cellule de peau par exemple, restera une cellule de peau pour toujours." },
      { who: 'delbo', text: "Et lui, il a prouvé le contraire ?" },
      { who: 'crowd', crowd: 'yamanaka', text: "Quatre gènes seulement… et la cellule redevient une cellule souche." },
      { who: 'valchat', text: "En 2006 chez la souris, puis en 2007 chez l'humain. Une cellule adulte reprogrammée devient capable de se transformer en cœur, foie, neurone, rétine… Ce sont les cellules iPS." },
      { who: 'delbo', text: "On fait remonter le temps à une cellule… un peu comme nous avec la roue !", pose: 'content' },
      { who: 'crowd', crowd: 'etudiant', text: "Professeur, les cellules se sont transformées. Ça a marché !" },
      { who: 'valchat', text: "Avant, ces cellules ne venaient que d'embryons, ce qui posait de gros problèmes éthiques. Là, on part des propres cellules du patient : pas de rejet, pas d'attente de donneur." },
      { who: 'valchat', text: "Dans 30 ans, on cultivera des organes sur mesure : cœur, foie, rétine, pancréas. Fini les pénuries de greffons et les traitements antirejet." },
      { who: 'delbo', text: "Je comprends. Les cellules de Yamanaka réparent le corps, les ciseaux de Charpentier et Doudna réparent le code. 2034, c'est la rencontre des deux.", pose: 'reflechit' },
      { who: 'delbo', text: "On a appris à réparer le corps humain… Mais est-ce qu'on a appris à réparer le reste ? La planète, par exemple ?" },
      { who: 'valchat', text: "Le corps humain se régénère. La Terre, elle, n'a pas de cellules miracles. Et vivre plus longtemps, c'est aussi consommer plus longtemps. Tu veux voir ce que ça donne ?" },
      { who: 'delbo', text: "Montre-moi.", pose: 'choque' },
    ],
    exit: { to: 'monde-2042', label: 'Tourner la roue → 2042' },
  },

  {
    id: 'monde-2042',
    year: 2042,
    title: '2042',
    theme: 't2042',
    crowd: [],
    steps: [
      { who: 'narration', text: "L'air est lourd et brûlant. À l'horizon, le paysage n'a plus du tout la même forme…" },
      { who: 'valchat', text: "[Suite : partie 2042 — à brancher avec le reste de l'équipe]" },
    ],
  },
];
