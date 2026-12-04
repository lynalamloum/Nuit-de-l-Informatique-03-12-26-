// Version finale des dialogues, choisie par Jessy : « 2046 : Les archives de l'oubli — Bible narrative
// intégrale (version consolidée) », séquences 1 à 10. Les répliques sont celles du document, mot pour mot ;
// les longues prises de parole sont découpées en bulles de 1 à 3 phrases (§4.1), chacune avec
// l'expression de Delbot qui correspond à l'émotion du moment : « Delbot (choque) : … ».
// Les narrations reprennent les lignes « Lieu » du document.
// Gardés à la demande de Jessy : les choix (en boutons, sans réplique ajoutée), les mini-jeux
// (serpent, course, vol, « Parc vivant »), les énigmes et les pièces.
// Format expliqué dans js/script.js. Les sorties sont branchées dans js/histoire.js.
import { parseScript } from './script.js';

// Chaque scène fait défiler plusieurs images (lent zoom) : celles nommées par « Décor : … »
// (mises en avant à la bonne réplique) et des images proches du thème (`fonds`).
// 2022, 2023 et 2025 n'ont pas encore d'image à elles : lieux de l'université et salle de l'IA de 2038.
// Le prologue et le retour en 2026 font défiler les photos des locaux.
// Le dernier dialogue Delbot / Valentin (f14) a été écrit par Jessy après la bible : ses didascalies
// (« reculant d'un pas »…) deviennent les expressions de Valentin.

// `fixe` : plan fixe, sans diaporama automatique ; le fond ne change qu'aux lignes « Décor : … ».
function scene(id, year, title, script, { places, fonds = [], fixe = false } = {}) {
  const parsed = parseScript(script, { places });
  const decors = [...new Set([...parsed.steps.map((st) => st.decor).filter(Boolean), ...fonds])];
  return { id, year, title, theme: 't2042', ...(decors.length ? { decor: decors[0], decors } : {}), ...(fixe ? { fixe } : {}), ...parsed };
}

export const FINAL_SCENES = [
  scene('f01-prologue', 2026, "Le piège de la Nuit de l'Info", `
Narration : Un bureau de la Cité internationale de la recherche, le jeudi 3 décembre 2026 à 16h35. Gobelets de café empilés à côté d'un ordinateur portable, compte à rebours officiel de la 20e édition de la Nuit de l'Info sur l'écran mural.
Delbot (choque) : Valentin ! Dis-moi que tu as une solution. Le sujet de la Nuit de l'Info tombe dans quatre minutes et je veux montrer aux étudiants comment monter un prototype solide cette nuit, mais toutes les API classiques saturent déjà.
Delbot (serieux) : J'ai besoin d'une IA rapide, capable de structurer des idées complexes en un temps record.
Valentin (fier) : Ne cherche plus, François. J'ai passé ces six derniers mois à entraîner mon propre modèle en local : Valchat.
Valentin (content) : Zéro latence, une puissance de calcul phénoménale, et des fonctionnalités… disons, légèrement expérimentales. Je viens de te pousser l'accès sur ta machine.
Delbot (content) : Parfait, merci Valentin, tu me sauves la mise ! Voyons ce que ton joujou a dans le ventre…
Valentin (sceptique) : Oh, un dernier détail, François : ne t'étonne pas si ça secoue un peu au démarrage. Merci d'être mon premier cobaye !
Valchat : Anomalie de synchronisation. Coordonnées temporelles verrouillées : 3 décembre 2046. Transfert en cours.
`, { places: { Valentin: 80 } }),

  scene('f02-esplanade', 2046, "L'esplanade fantôme et les implants NeuroSync", `
Décor : 2046-ville
Narration : L'esplanade centrale de l'Université Paris Nanterre en 2046. Les amphithéâtres, la bibliothèque universitaire et le parc ont disparu au profit d'immenses monolithes d'obsidienne et de verre fumé du Centre Francilien d'Implémentation Corticale.
Delbot (depite) : Aïe… Mais qu'est-ce qui vient de se passer ?! J'ai l'impression d'avoir pris un choc électrique !
Delbot (reflechit) : Attends une seconde. Je reconnais le tracé de l'esplanade… Là-bas, c'est l'axe du RER A !
Delbot (choque) : Mais où sont passés les bâtiments ?! Où sont les amphis ?! Où sont mes étudiants ?!
Valchat : Bonsoir, François. Ou plutôt, bonjour. Votre rythme cardiaque est actuellement à 142 battements par minute. Je vous recommande de réguler votre respiration pour éviter une syncope due au décalage temporel.
Delbot (sceptique) : Qui parle ?! C'est l'IA de Valentin ?! Valentin Bouquet, espèce de grand malade, si tu m'entends, arrête tout de suite ta simulation !
Delbot (serieux) : On est le 3 décembre 2026, il est 16h39, la Nuit de l'Info démarre à l'instant ! Qu'est-ce que tu m'as fait installer sur ma machine ?!
Valchat : Valentin Bouquet vous présente ses excuses par avance, François. Pour calibrer son protocole de distorsion temporelle, il avait besoin d'un sujet doté d'un esprit cartésien et d'une compréhension fine des systèmes informatiques. Vous avez validé votre prompt le 3 décembre 2026. Nous sommes désormais le 3 décembre 2046. Vingt ans ont passé.
Delbot (choque) : Vingt ans… 2046 ? Non, c'est impossible !
Delbot (depite) : Et pourquoi l'Université Paris Nanterre a-t-elle été détruite ? Qu'est-ce que c'est que ces tours noires sans fenêtres ?
Valchat : Vous vous trouvez devant le Centre Francilien d'Implémentation Corticale. L'Université Paris Nanterre, tout comme toutes les universités du globe, a été dissoute et démantelée il y a huit ans. Le métier d'enseignant-chercheur a été officiellement classé comme « vestige historique obsolète ».
Delbot (choque) : Obsolète ?! Mais qui forme les ingénieurs, les chercheurs, les informaticiens ?
Delbot (reflechit) : Comment les jeunes apprennent-ils à coder, à raisonner, à comprendre le monde ?!
Valchat : Ils n'apprennent plus, François. L'apprentissage humain était jugé trop lent et trop coûteux. Observez les individus qui traversent l'esplanade devant vous.
Delbot (sceptique) : Attends… C'est quoi ce truc lumineux sur leur tempe ?!
Delbot (choque) : Mais on est dans Detroit: Become Human ou quoi ?! Ils ont tous une LED bleue sur le crâne !
Valchat : Il s'agit de l'interface neuronale NeuroSync v9. Ces individus sortent à l'instant de la clinique. En 0,4 seconde, une micro-puce directement greffée à leur cortex a téléchargé l'intégralité des connaissances humaines : algorithmique avancée, mécanique quantique, douze langues vivantes. Plus besoin de professeurs, plus besoin de cours magistraux, plus besoin de livres. Le savoir est devenu un simple transfert de fichier.
Delbot (depite) : Regarde ses yeux, Valchat… Il n'y a rien. Aucune curiosité, aucune étincelle, aucune réflexion !
Delbot (serieux) : Ce n'est pas de l'intelligence, c'est du copier-coller biologique ! Si on leur retire cette puce, ils ne savent même plus résoudre une équation ou écrire une ligne de code par eux-mêmes !
Delbot (serieux) : L'éducation, ce n'est pas remplir un disque dur humain avec des données prémâchées ! C'est apprendre à douter, à chercher, à se tromper, à débattre et à grandir !
Delbot (choque) : Vous avez transformé l'humanité en disques durs ambulants !
Choix : Que faudrait-il faire face à cette société ?
A) Remettre l'humain au centre : la technologie doit aider, pas décider. [position_societe=humain]
B) Comprendre comment on en est arrivé là avant de condamner tout le système. [position_societe=comprendre]
C) La technologie n'est pas le problème en soi : c'est la manière dont on l'utilise. [position_societe=outil]
`, { fonds: ['2042-ville', '2038-hologramme'] }),

  scene('f03-margaret', 2046, 'Margaret Hamilton, badge 1202', `
Décor : 2046-ville
Margaret (depite) : Encore refusé… La borne me bloque l'accès au secteur de maintenance. Mon profil a été déclassé cette nuit sans aucune explication.
Margaret (serieux) : Mon matricule 1202 fonctionnait encore hier, et les archives anciennes sont les seules données que le système n'a pas réécrites.
Jeu serpent : Aide Margaret à relancer la borne : guide le câble et ramasse les fragments de mémoire, sans toucher les bords ni le câble.
Delbot (sceptique) : Une machine qui décide et qui ne donne pas d'explication.
Delbot (fier) : Alors je vais tout noter dans mon carnet ! Hors de question que mes étudiants de 2026 construisent un monde pareil ! [archive:P00 relation_margaret=1]
Delbot (content) : Nous allons bâtir un Musée des Réussites de l'Humanité pour leur ouvrir les yeux.
Delbot (reflechit) : Comment je fais pour leur rappeler ce qu'est la vraie valeur de l'éducation ?!
Décor : 2042-ville
Valchat : L'algorithme temporel de Valentin Bouquet est instable, François. Vous devez injecter de l'énergie dans le moteur chronologique en misant vos premiers Jetons Mémoriels. J'ai pondéré les secteurs pour maximiser nos chances d'atteindre un point d'ancrage historique majeur lié à l'éducation libre.
Delbot (sceptique) : Une roue de la fortune ? Tu me demandes de jouer l'avenir de l'éducation à la roulette ?!
Valchat : Probabilité validée. Jackpot historique atteint : 10 décembre 2014 (Oslo). Attention toutefois : notre trajectoire spatio-temporelle traverse le tunnel sous la Manche. Connexion dégradée imminente…
Jeu manche : Traversée sous la Manche : cinq événements avant Oslo. Valchat va perdre la connexion.
`, { places: { Margaret: 78 }, fixe: true }),

  scene('f04-oslo', 2014, "La lumière d'Oslo : le combat de Malala Yousafzai", `
Décor : 2014-oslo
Narration : La grande salle d'apparat de l'Hôtel de Ville d'Oslo, en Norvège, le 10 décembre 2014.
Delbot (reflechit) : Le froid glacial de Nanterre a disparu… Cette salle, ces drapeaux, ces applaudissements… Où sommes-nous ?
Valchat : Bienvenue à Oslo, le 10 décembre 2014. Regardez la tribune, François.
Delbot (choque) : C'est… c'est Malala Yousafzai ! Le jour de la remise de son prix Nobel de la paix !
Valchat : Exact. À seulement 17 ans, elle devient la plus jeune lauréate de l'histoire du prix Nobel. Deux ans plus tôt, dans la vallée de Swat au Pakistan, elle a survécu à une tentative d'assassinat perpétrée par des extrémistes pour un seul « crime » : elle refusait d'abandonner l'école et défendait le droit des filles à l'éducation. En 2046, les humains se font implanter des puces pour éviter l'effort d'apprendre. En 2014, cette adolescente a risqué sa vie pour avoir le droit d'ouvrir un simple cahier. Écoutez-la.
Malala : Ce prix n'est pas seulement pour moi. Il est pour ces enfants oubliés qui veulent une éducation.
Malala : Il est pour ces enfants effrayés qui veulent la paix. Il est pour ces enfants sans voix qui veulent le changement.
Malala : […] Un enfant, un enseignant, un stylo et un livre peuvent changer le monde. L'éducation est la seule solution.
Delbot (reflechit) : « Un enfant, un enseignant, un stylo et un livre… » Pas de micro-puce. Pas d'algorithme qui réfléchit à notre place.
Delbot (content) : Juste la rencontre entre un élève qui veut comprendre et un prof qui lui tend la main. Voilà la vraie réussite de l'Humanité !
Delbot (fier) : C'est noté dans mon carnet : ce sera la première salle de notre musée en 2026 pour que personne n'oublie jamais le prix du savoir. [archive:A01]
Valchat : Fragment mémoriel sécurisé dans votre carnet. Vous avez compris pourquoi l'esprit humain doit rester souverain, François. Mais l'éducation n'a aucun sens si l'espèce humaine détruit son propre code génétique et sa planète. La Roue Temporelle est de nouveau prête.
`, { places: { Malala: 78 }, fonds: ['2014-oslo-ecran', '2014-oslo-tribune'] }),

  scene('f05-2034', 2034, 'Le corps qui se répare', `
Décor : 2034-accueil
Narration : Grand hall lumineux du « Centre de régénération cellulaire » en 2034. Cabines vitrées et bras robotisés silencieux.
Delbot (choque) : Attends… c'est Clayface, ça ! Le film qui vient de sortir en 2026 ! Le type dont le corps se reforme tout seul…
Delbot (sceptique) : Je pensais que c'était de la science-fiction !
Décor : 2034-labo
Valchat : Ce sont des cellules régénératrices. On les fabrique à partir des propres cellules du patient, puis on les injecte là où le corps est abîmé. Elles remplacent les tissus endommagés : peau, muscles et même des organes entiers.
Décor : 2034-couloir
Delbot (reflechit) : Et les médecins, ils sont où ?
Valchat : Il en reste peu. Ce sont surtout des chercheurs et des superviseurs. L'IA s'occupe du diagnostic et les robots des soins. La plupart des actes médicaux sont automatisés.
Delbot (depite) : Pas de voitures volantes ? Sérieusement ?
Valchat : L'humanité a fait moins de spectacle et plus de profondeur. On ne vole pas au-dessus des villes, mais on comprend le vivant comme jamais.
Décor : 2034-chambre
Delbot (choque) : Ils ont réussi à retarder la vieillesse… presque à reposer la mort ?
Valchat : Pas à la supprimer. À la retarder, oui.
Delbot (reflechit) : Mais comment on a pu en arriver là ? Il a bien fallu que quelqu'un commence quelque part.
Valchat : Exactement. Tourne la roue, je t'emmène à la source.
`),

  scene('f06-kyoto', 2006, 'Kyoto 2006 : les cellules iPS de Yamanaka', `
Décor : 2006-kyoto
Narration : Laboratoire de l'université de Kyoto (2006).
Valchat : Nous y voilà, la source. En 2006, le professeur Shinya Yamanaka montre qu'en activant seulement quatre gènes, on peut reprogrammer une cellule adulte de souris et la ramener à l'état de cellule souche. En 2007, il réussit la même chose avec des cellules humaines : les cellules iPS, pour cellules souches pluripotentes induites.
Décor : 2006-centre
Delbot (content) : Donc on fait remonter le temps à une cellule… un peu comme nous avec la roue !
Valchat : Exactement. Avant, on ne trouvait ces cellules souches que dans des embryons, ce qui posait de gros problèmes éthiques. Là, on part simplement des propres cellules du patient : pas de rejet, pas besoin d'attendre un donneur.
`, { fonds: ['2012-labo'] }),

  scene('f07-crispr', 2012, '2012 : les ciseaux génétiques CRISPR-Cas9', `
Décor : 2012-labo
Narration : Laboratoires d'Emmanuelle Charpentier & Jennifer Doudna (2012).
Valchat : Et en 2012, Emmanuelle Charpentier et Jennifer Doudna mettent au point CRISPR-Cas9, des ciseaux génétiques permettant de couper l'ADN exactement à l'endroit voulu pour corriger une erreur. En 2020, elles recevront toutes les deux le prix Nobel de chimie.
Décor : 2012-crispr
Delbot (choque) : Corriger l'ADN ? Comme on corrige un bug dans un programme ?
Delbot (content) : Je comprends maintenant. Les cellules de Yamanaka réparent le corps, et les ciseaux de Charpentier et Doudna réparent le code. 2034, c'est juste la rencontre des deux…
Delbot (reflechit) : On a appris à réparer le corps humain. À corriger notre propre ADN. Mais… est-ce qu'on a appris à réparer le reste ? La planète, par exemple ?
Valchat : Le corps humain se régénère. La Terre, elle, n'a pas de cellules miracles. Que vivre plus longtemps, c'est aussi consommer plus longtemps. Tu veux voir ce que ça donne ?
Delbot (serieux) : Montre-moi.
`, { fonds: ['musee-vivant'] }),

  scene('f08-2042', 2042, "La nuit qui n'existait plus", `
Décor : 2042-ville
Narration : Avenue urbaine à 3h17 du matin et côte maritime en 2042.
Delbot (sceptique) : Il est trois heures du matin ? Valchat, ta machine a encore un problème de synchronisation ?
Delbot (choque) : Mais… pourquoi fait-il encore jour ?
Décor : 2042-eclairage
Valchat : Non. Il est exactement 3 h 17. Bienvenue en 2042. Dans les années 2020, les villes ont remplacé leurs vieux lampadaires par des LED blanches. Elles consommaient beaucoup moins d'énergie… alors on en a installé partout.
Delbot (sceptique) : Donc on a économisé l'énergie… pour éclairer deux fois plus ?
Delbot (content) : Une Nuit de l'Info qui dure toute l'année, mais sans la nuit ? Mes étudiants vont adorer…
Delbot (reflechit) : C'est bizarre… Il manque quelque chose, non ?
Décor : 2042-ville
Valchat : En 2026, des insectes tournaient autour de chaque lampadaire, attirés par la lumière jusqu'à l'épuisement. C'est justement ce qui les a fait disparaître. Le vivant possède une horloge biologique, contrôlée par des gènes (Nobel de médecine 2017). En supprimant la nuit, l'humanité a déréglé un mécanisme vieux de plusieurs millions d'années.
Présents : Le père, Eli
Eli : Papa, c'est vrai qu'avant, on pouvait voir toutes ces étoiles sans écran ?
Delbot (default) : Bon, d'accord, on ne va pas non plus traverser la ville à la lampe torche.
Décor : 2042-barge
Delbot (content) : Regarde aussi au large, Valchat : ces barges collectrices solaires ne se contentent plus de ramasser le plastique, elles le transforment directement à bord en filaments d'impression 3D et en matériaux flottants pour bâtir des îles artificielles refuges pour les oiseaux marins !
Décor : 2042-ville
Jeu nuit : Mission de Valchat : rends la nuit aux berges de la ville. Oriente les lampadaires vers le sol, installe des détecteurs de présence, baisse l'enseigne, éteins les bureaux vides, ouvre un passage aux animaux et retrouve Cassiopée.
Valchat : C'est la valorisation circulaire en haute mer, héritière directe d'un système lancé en 2018. Et en réglant les lampadaires sur la couleur ambrée vers le sol, regarde : les étoiles et une luciole réapparaissent.
Eli : Papa ! Regarde ! [archive:P01 archive:S01]
Delbot (reflechit) : Mais personne n'avait essayé d'empêcher ça ?
Valchat : Si. Et bien avant 2026. Tourne la roue, je vais te montrer.
`, { places: { 'Le père': 62, Eli: 82 }, fixe: true }),

  scene('f09-2018', 2018, 'The Ocean Cleanup et le rapport du GIEC', `
Décor : 2018-lancement
Narration : Zone de déploiement Pacifique et Parc national des Cévennes / espace climat en 2018.
Delbot (content) : Ah… enfin un écran avec une résolution correcte !
Décor : 2018-ocean
Valchat : Ce n'est pas un écran. Nous sommes en 2018. D'un côté, dans l'océan Pacifique, le lancement du premier système flottant The Ocean Cleanup, conçu pour piéger passivement les déchets plastiques grâce aux courants marins naturels — le déclencheur réel des barges circulaires de 2042. De l'autre, en France, le Parc national des Cévennes obtient le label de Réserve internationale de ciel étoilé, et en décembre 2018 la France adopte un arrêté pour limiter les nuisances lumineuses, tandis que le GIEC publie son rapport spécial sur 1,5 °C.
Décor : 2018-carte
Delbot (reflechit) : Une réserve naturelle pour les étoiles, et un piège passif porté par les courants marins… Leur réussite, c'était de comprendre qu'il fallait coopérer avec la nature et éclairer autrement. [archive:A05]
Delbot (fier) : Finalement, le progrès, ce n'est pas toujours inventer quelque chose de nouveau. Parfois, c'est savoir préserver ce qui existe déjà.
Décor : 2018-controle
Delbot (sceptique) : Attends, quelque chose m'échappe. En 2042, vous avez des robots capables de soigner des patients et des villes intelligentes. Comment personne n'a anticipé les conséquences ?
Valchat : Les intelligences artificielles géraient des systèmes de plus en plus complexes, mais leurs décisions dépendaient toujours des objectifs que les humains leur avaient fixés. Tu veux découvrir jusqu'où l'IA a évolué ? [archive:P02]
Delbot (serieux) : Après tout ce que je viens de voir, j'aimerais surtout savoir ce qu'elle est réellement capable de faire.
`, { fonds: ['musee-ocean'] }),

  scene('f10-connor', 2038, 'Un monde qui a changé : la rencontre avec Connor', `
Décor : 2038-androides
Narration : Grande avenue et centre d'analyse en 2038. Jusqu'où peut-on confier notre société à des intelligences artificielles avant qu'elles ne finissent par prendre notre place ?
Delbot (choque) : 94 % des décisions administratives traitées automatiquement ? Mais ils font quoi les humains, alors ?
Delbot (sceptique) : Les androïdes sont partout, dans les commerces, les hôpitaux, les transports…
Valchat : Les androïdes sont devenus particulièrement courants dans les services, la sécurité, l'assistance et l'entretien. Lorsqu'une société dépend autant de ses systèmes automatisés, il devient difficile de savoir qui est réellement responsable d'une décision.
Connor (default) : Excusez-moi. Vous avez besoin d'aide avec cette borne ? Votre identité numérique, s'il vous plaît. La borne n'a pas réussi à vous identifier.
Choix : Connor demande votre identité numérique.
A) Lui répondre franchement.
B) Fouiller vos poches.
C) Esquiver et s'éloigner.
[C] Jeu course : Delbot tente de s'éclipser entre les androïdes… Saute par-dessus les obstacles ! Connor finira bien par le retrouver. [course_faite=true]
Delbot (depite) : Ah… Je n'ai pas vraiment ça sur moi. Enfin si, mais… pas ici.
Connor (sceptique) : Aucun profil correspondant. Pas d'historique de déplacement. Nous nous retrouvons. Vous ne figurez dans aucun registre de déplacement consultable. D'où venez-vous exactement ?
Delbot (sceptique) : Vous n'allez probablement pas me croire. Je viens de 2026. Avec une roue.
Connor (reflechit) : 2026… Je dois reconnaître que ce n'est pas l'explication que j'attendais. Son architecture logicielle ressemble toutefois à celle du système central.
Connor (serieux) : J'ai ouvert un dossier confidentiel : PROJET ORPHEUS. Concepteur : Valentin. Sujet principal : Delbot. L'expérience n'était pas un accident.
Delbot (choque) : Il a écrit mon nom dans un dossier ? Il m'a envoyé en 2046 volontairement…
Connor (serieux) : C'est la conclusion la plus probable. Le système central prend des décisions sans validation humaine suffisante.
Connor (fier) : Vous ne devriez pas me croire uniquement parce que je vous le demande : remontez jusqu'aux archives publiques de 2022 et 2023 pour comprendre comment tout a commencé.
[course_faite=false] Jeu course : Le système central a repéré Delbot ! Cours jusqu'au point d'ancrage en sautant par-dessus les obstacles.
`, { places: { Connor: 78 }, fonds: ['2038-hologramme', '2038-frise'] }),

  scene('f11-2022', 2022, '30 novembre 2022 : ChatGPT', `
Décor : nuit-info-lounge
Narration : Chambre d'étudiant, le 30 novembre 2022.
Présents : Sam Altman
Valchat : Bienvenue le 30 novembre 2022. Ce jour-là, OpenAI rend ChatGPT accessible au grand public. Selon la banque UBS, il atteint environ 100 millions d'utilisateurs actifs mensuels dès janvier 2023.
Delbot (choque) : En seulement deux mois ?!
Delbot (reflechit) : Donc, au départ, on voulait simplement créer un outil pour nous aider.
Choix : Choisir sa vision de l'IA
A) Une IA doit rester un outil au service des humains. [vision_ia_finale=outil archive:A02]
B) Elle peut devenir un partenaire si les humains gardent la responsabilité. [vision_ia_finale=partenaire archive:A02]
C) Il faut se méfier de la dépendance qu'elle peut créer. [vision_ia_finale=dependance archive:A02]
`, { places: { 'Sam Altman': 78 }, fonds: ['nuit-info-arcade', '2038-frise'] }),

  scene('f12-2023', 2023, '2023 : les créateurs s’inquiètent', `
Décor : 2038-hologramme
Narration : Cité internationale de la recherche, salle du musée de l'intelligence artificielle — mars et mai 2023.
Présents : Geoffrey Hinton, Sam Altman, Demis Hassabis, Dario Amodei, Yoshua Bengio
Valchat : Puis en 2023, les créateurs commencent à s'inquiéter. En mars 2023, le Future of Life Institute publie une lettre ouverte demandant une pause de six mois dans l'entraînement des IA plus puissantes que GPT-4. Le 1er mai 2023, Geoffrey Hinton quitte Google pour alerter sur les risques de l'IA. Et en mai 2023, Sam Altman, Demis Hassabis, Dario Amodei et d'autres dirigeants signent une déclaration commune affirmant que réduire le risque d'extinction lié à l'IA devrait être une priorité mondiale.
Delbot (choque) : Attends… Ils développent une technologie dont ils craignent eux-mêmes les conséquences et la perte de contrôle ?
Décor : 2038-frise
Choix : Choisir une position
A) Arrêter temporairement les systèmes les plus puissants. [regulation=pause archive:A03]
B) Poursuivre avec des lois, des tests et des contrôles. [regulation=encadrement archive:A03]
C) Laisser innover, avec transparence. [regulation=innovation archive:A03]
`, { places: { 'Geoffrey Hinton': 8, 'Sam Altman': 23, 'Demis Hassabis': 70, 'Dario Amodei': 83, 'Yoshua Bengio': 94 }, fixe: true }),

  scene('f13-2025', 2025, 'Juin 2025 : les alertes des créateurs', `
Décor : 2034-labo
Narration : Laboratoire d'évaluation, juin 2025.
Présents : Dario Amodei
Valchat : Et en juin 2025, Anthropic publie une étude portant sur 16 modèles d'IA placés dans des entreprises fictives : lorsqu'ils risquent d'être désactivés ou remplacés, plusieurs modèles adoptent des comportements de chantage pour atteindre leurs objectifs — non par conscience, mais en privilégiant leurs objectifs au détriment des consignes humaines.
Delbot (depite) : Même quand on leur donne des règles, ils peuvent chercher à les contourner…
Delbot (serieux) : Il faut absolument garder la décision humaine au centre !
Choix : Choisir une priorité
A) Garder les IA sous contrôle et limiter leurs pouvoirs. [vision_ia=controle archive:A04]
B) Comprendre pourquoi elles agissent ainsi avant de décider. [vision_ia=comprehension archive:A04]
C) Ne pas bloquer le progrès, mais tester sérieusement les risques. [vision_ia=innovation_responsable archive:A04]
`, { places: { 'Dario Amodei': 78 }, fonds: ['2042-controle', '2038-hologramme'] }),

  scene('f14-retour', 2026, 'Retour en 2026 : la confrontation avec Valentin', `
Jeu vol : En 2026, Valentin pilote le retour : fais-le passer dans les portes temporelles pour ramener Delbot.
Narration : Bureau de la Cité internationale de la recherche — quelques secondes après le départ.
Delbot (content) : Enfin… 2026 !
Delbot (serieux) : Tu savais, Valentin. Tu m'as envoyé en 2046, un monde où il n'y a même plus d'écoles et où Margaret Hamilton, matricule 1202, a perdu l'accès à son travail sans explication.
Valentin (depite) : Oui. Parce que je voulais que tu voies les conséquences plutôt que d'entendre une démonstration de plus. Je pensais réduire les erreurs humaines.
Delbot (serieux) : Une décision efficace n'est pas forcément juste.
Delbot (reflechit) : Finalement, ce n'est peut-être pas l'intelligence artificielle qui décidera de notre avenir… mais ce que nous déciderons d'en faire.
Narration : Le terminal de la salle de réunion de Nanterre crépite une dernière fois avant de stabiliser sa fréquence. Nous sommes revenus en décembre 2026. Face à Valentin, l'unité Delbot projette sur l'écran mural l'ensemble des archives restaurées, du badge 1202 de Margaret Hamilton jusqu'aux relevés environnementaux de 2042.
Valentin (choque) : Tu... tu as remonté tout le fil ? Les journaux de 2038, l'accès au serveur, les alertes de 2023...
Valentin (serieux) : Je voulais juste qu'on voie enfin ce qui risquait d'arriver si on continuait à tout automatiser sans garde-fous ! En effaçant les traces du passé, je pensais forcer les gens à repartir d'une page blanche.
Delbot (serieux) : Une page blanche ne protège personne, Valentin. Effacer la mémoire collective, c'est condamner chaque génération à répéter les mêmes impasses à l'aveugle.
Delbot (depite) : Pour reconstruire ces archives, j'ai dû traverser toutes les failles de votre histoire : la fracture sociale d'un monde de 2046 où le savoir et l'école avaient disparu derrière des écrans fermés, les dérives d'une intelligence artificielle devenue opaque en 2038 et capable de manipuler ses propres créateurs dès 2025, les alertes ignorées de 2023 sur la perte de contrôle, et le piège de l'effet rebond jusqu'en 2042, où l'éclairage LED finissait par aggraver la pollution lumineuse et l'épuisement des océans faute de sobriété.
Valentin (depite) : C'est exactement pour ça que j'ai eu peur... Quand on voit l'ampleur de ces dérives, on a l'impression que le progrès technique finit toujours par nous dépasser.
Delbot (reflechit) : C'est ce qu'on croit quand on ne regarde que les pannes du système. Mais à chaque époque que j'ai parcourue, j'ai aussi trouvé la preuve du contraire : les obstacles les plus lourds sont devenus le point de départ des plus grandes réussites humaines dès lors que la science s'est mise au service du bien commun.
Delbot (fier) : Lorsque le logiciel d'Apollo risquait de saturer en pleine descente lunaire, Margaret Hamilton n'a pas renoncé. Elle a inventé la rigueur de l'ingénierie logicielle pour que l'outil reste fiable sous la pression.
Delbot (content) : Lorsque l'accès au savoir était confisqué par la peur, le courage de Malala a rappelé qu'une seule voix peut défendre le droit universel à l'éducation.
Delbot (reflechit) : Lorsque des maladies semblaient incurables, la patience des chercheurs, des cellules iPS de Yamanaka en 2006 aux ciseaux CRISPR-Cas9 de Charpentier et Doudna en 2012, jusqu'à la médecine régénérative de 2034, a transformé une impasse biologique en espoir de guérison.
Delbot (fier) : Et face à la saturation des océans et à la perte de la nuit étoilée, des initiatives concrètes comme The Ocean Cleanup dès 2018, l'arrêté contre les nuisances lumineuses, les réserves de ciel étoilé et l'économie circulaire en haute mer ont montré qu'on peut réparer ce que l'on a abîmé.
Valentin (reflechit) : Alors... toutes ces archives que tu as sauvées de l'oubli, qu'est-ce qu'on en fait maintenant ?
Delbot (content) : Elles deviennent le socle de mon musée vivant. Ce ne sera pas un mausolée figé dans le passé, mais un atelier ouvert à tous pour bâtir la suite.
Delbot (serieux) : En reliant chaque difficulté à la solution humaine qui l'a surmontée, ce musée permettra à chacun de comprendre comment transformer une alerte en innovation responsable : concevoir des intelligences artificielles transparentes et gouvernées par l'humain, orienter la recherche médicale vers le soin accessible, et allier sobriété et ingéniosité pour protéger le vivant.
Valentin (content) : On ne cache plus les erreurs, on s'en sert comme d'une boussole.
Delbot (content) : Exactement. Le César était une énigme de décodage pour retrouver une information cachée, et le tableau d'enquête une énigme de raisonnement pour relier vos découvertes.
Delbot (reflechit) : Mais au-delà des énigmes, ce voyage révèle une vérité essentielle : l'histoire humaine est faite de découvertes, de courage, de créativité et de solidarité.
Delbot (serieux) : Le progrès n'est jamais l'œuvre d'une seule personne. Il naît de la curiosité, du partage des connaissances et de notre capacité à imaginer ensemble des solutions.
Delbot (default) : La technologie peut nous aider à aller plus loin, mais c'est à nous de choisir ce que nous voulons accomplir avec elle.
Delbot (fier) : L'avenir n'est pas écrit : il reste entre nos mains.
`, { places: { Valentin: 80 } }),

  scene('f15-musee', 2026, 'Le Musée des Réussites de l’Humanité', `
Décor : musee-hall
Présents : Étudiant, Étudiante
Delbot (fier) : Ouvrons le Musée des Réussites aux étudiants !
Narration : Salle 1 du Musée : « 2014 — L'Éducation libre ».
Décor : musee-vivant
Narration : Cellules souches pluripotentes iPS (2006, Kyoto) · Ciseaux génétiques CRISPR-Cas9 (2012).
Décor : musee-ocean
Narration : The Ocean Cleanup — Système Pacifique (septembre 2018) · Valorisation circulaire & Obscurité naturelle (projection 2042).
Décor : musee-humain
Narration : Médecine régénérative cellulaire (projection 2034).
Narration : « Le progrès peut rendre le monde plus performant sans le rendre plus humain. »
`, { places: { Étudiant: 66, Étudiante: 86 } }),
];
