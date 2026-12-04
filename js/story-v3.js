// Scénario intégral v3 (LYNA_Scenario_integral_document_conception_detaille_v3.pdf, §5 à §7 et §9).
// Une scène par entrée S01 à S18 ; dialogues et choix repris du document.
// Format « Nom : réplique » expliqué dans js/script.js. Les sorties sont branchées dans js/histoire.js.
// Pas encore ici : objets à examiner, énigmes et défis partenaires.
// Ajouts demandés par Jessy : mini-jeux à chaque partie (serpent S06, course S10, vol S18) ;
// la course de S10 se lance aussi selon les choix face à Connor.
import { parseScript } from './script.js';

// Décors dessinés déjà existants (js/svg.js), en attendant des décors propres au scénario v3.
// 2026 n'en a pas besoin : les photos des locaux défilent (js/staging.js).
const THEMES = { 2014: 't2014', 2025: 't2012', 2046: 't2042' };
const scene = (id, year, title, script, places) => ({ id, year, title, theme: THEMES[year], ...parseScript(script, { places }) });

export const V3_SCENES = [
  scene('s01-batiment-g', 2026, "La Nuit de l'Info, bâtiment G", `
Narration : 3 décembre 2026, 16 h 35, Université Paris Nanterre.
Delbot : Valentin ! Dis-moi que tu as une solution. Le sujet tombe dans quelques minutes et j'aimerais éviter de passer la nuit à regarder une API qui ne répond plus.
Valentin : Bonjour à toi aussi, François. Toujours aussi optimiste.
Delbot : Je suis optimiste. Je prévois juste plusieurs catastrophes à l'avance. C'est différent.
Valentin : J'ai développé un modèle local : Valchat. Il répond vite, fonctionne sans dépendre d'un service externe et… il a quelques fonctionnalités expérimentales.
Delbot : Le mot “expérimental” dans ta bouche ne me rassure pas énormément.
Valentin : Tu préfères “prometteur” ?
Delbot : Je préfère “testé et documenté”.
Valentin : Tu auras les deux. Enfin… presque. Je viens de t'envoyer l'accès.
Delbot : Merci. Tu me sauves peut-être la soirée.
Valentin : Si ça secoue un peu au démarrage, ne panique pas.
Delbot : Pourquoi ça secouerait ?
Valentin : Une façon de parler. Bonne chance, François.
Narration : Valentin s'éloigne et jette un dernier regard à l'écran. Delbot ne le remarque pas.
Delbot : Il a vraiment une définition personnelle du service après-vente…
`, { Valentin: 80 }),

  scene('s02-prompt', 2026, 'Le prompt', `
Narration : Prompt affiché : « Aide-moi à imaginer un musée des réussites de l'humanité en 2046, en reliant les grandes avancées du passé aux choix que nous faisons aujourd'hui. »
Delbot : Bon. Un test simple. Rien de dangereux, normalement.
Valchat : Requête reçue. Analyse du contexte temporel en cours.
Delbot : Contexte temporel ? Valentin, qu'est-ce que tu as mis dans ce truc ?
Valchat : Paramètres de transfert validés.
Delbot : Transfert de quoi ? Attends, non, stop !
Narration : Le son monte, les objets vibrent, l'image se déforme. Flash blanc.
`),

  scene('s03-esplanade', 2046, "Réveil sur l'esplanade", `
Narration : Delbot tombe à genoux. Silence.
Delbot : Aïe… Mais qu'est-ce qui vient de se passer ? J'ai l'impression d'avoir pris une décharge.
Narration : Sur un panneau, une date : 03/12/2046.
Delbot : Attends… Je reconnais le tracé. Là, c'était l'entrée du campus. Et là… la bibliothèque. Elle est où, la bibliothèque ?
Delbot : Valchat ? Valentin ? Tu m'entends ?
Valchat : Bonsoir, François. Ou plutôt bonjour. Votre rythme cardiaque est élevé.
Delbot : Qui parle ? C'est l'IA de Valentin ? Valentin ! Si tu m'entends, arrête cette simulation !
Valchat : Vous avez validé votre requête le 3 décembre 2026. Nous sommes désormais le 3 décembre 2046. Vingt années se sont écoulées.
Delbot : Non. Non, c'est impossible. Vingt ans ? Tu veux me faire croire que je suis en 2046 ?
Valchat : La date affichée sur le panneau est exacte.
Delbot : Mais l'université ? Les étudiants ? Les bâtiments ?
Valchat : Le site a été profondément transformé.
Delbot : Je veux rentrer. Maintenant.
Valchat : Je ne dispose pas encore d'un ancrage de retour stable.
Delbot : Formidable. Je suis perdu en 2046 et même le GPS temporel ne sait pas où il habite.
`),

  scene('s04-centre-cortical', 2046, 'Le centre cortical', `
Narration : Parvis du Centre Francilien d'Implémentation Corticale. Les habitants portent une diode bleue sur la tempe. Un robot aide une personne âgée.
Delbot : Ces gens sortent d'un hôpital ?
Valchat : D'un centre d'implémentation corticale. Le dispositif NeuroSync permet, dans cette société, de transférer certains contenus d'apprentissage vers une interface implantée.
Delbot : Tu veux dire qu'ils apprennent… en se faisant implanter quelque chose ?
Valchat : C'est la méthode privilégiée ici.
Delbot : Et les écoles ? Les professeurs ? Les bibliothèques ?
Valchat : Beaucoup ont été remplacés par des systèmes de formation automatisés. L'apprentissage humain a été considéré comme trop lent et trop coûteux.
Delbot : Apprendre, c'est justement prendre le temps de comprendre. On ne devient pas compétent en téléchargeant un fichier.
Valchat : Le transfert d'information ne garantit pas la compréhension, la créativité ou l'esprit critique.
Delbot : Là-dessus, au moins, on est d'accord.
`),

  scene('s05-choix-societe', 2046, 'Choix sur la société', `
Valchat : Que faudrait-il faire face à cette société ?
Choix : Que faudrait-il faire face à cette société ?
A) « Il faut remettre l'humain au centre. La technologie doit aider, pas décider de ce qu'on doit devenir. » [position_societe=humain]
B) « Il faut comprendre comment on en est arrivé là avant de condamner tout le système. » [position_societe=comprendre]
C) « La technologie n'est pas le problème en soi. C'est la manière dont on l'utilise. » [position_societe=outil]
[A] Valchat : Vous privilégiez la responsabilité humaine.
[B] Valchat : Vous cherchez d'abord les causes.
[C] Valchat : Vous distinguez l'outil des décisions humaines qui l'entourent.
`),

  scene('s06-margaret', 2046, 'Rencontre avec Margaret', `
Narration : Un passage couvert. Margaret répare une borne d'archives avec des outils.
Margaret : Vous attendez quelqu'un ?
Delbot : J'espérais surtout trouver quelqu'un qui puisse m'expliquer où je suis.
Margaret : Vous êtes sur le parvis du Centre cortical. Enfin, juste à côté.
Delbot : C'est plutôt le “quand” qui me pose problème.
Margaret : Le quand ?
Delbot : Longue histoire. Je viens de 2026.
Margaret : D'accord. Soit vous êtes très perdu, soit vous avez un humour particulier.
Delbot : Je préférerais la première option.
Margaret : Je m'appelle Margaret. Je travaille sur les bornes d'archives. Et vous ?
Delbot : François Delbot. Professeur. Enfin… je l'étais, je crois.
Margaret : Ça fait longtemps que je n'ai pas rencontré quelqu'un qui se présente comme ça.
Delbot : C'est inquiétant, dit comme ça.
Margaret : Je ne voulais pas vous vexer. Les cours existent encore, mais beaucoup passent par des systèmes automatiques.
Delbot : Alors vous êtes au bon endroit pour quelqu'un qui cherche ce qui a été oublié.
Margaret : Peut-être. Mais d'abord, cette borne refuse de démarrer. Vous savez vous servir d'un tournevis ?
Delbot : Enfin une question à laquelle je peux répondre sans parler de voyage temporel.
Jeu serpent : Aide Margaret à réparer la borne : guide le câble et ramasse les fragments de mémoire, sans toucher les bords ni le câble.
Narration : La borne affiche « Dépôt mémoriel — accès partiel ». [relation_margaret=1]
`, { Margaret: 78 }),

  scene('s07-carnet', 2046, 'Le carnet de Delbot', `
Valchat : Le protocole risque de rendre vos souvenirs instables lorsque vous reviendrez en 2026.
Delbot : Tu aurais pu commencer par cette information.
Valchat : Vous étiez occupé à tomber du ciel.
Margaret : Vous avez vraiment un carnet papier ?
Delbot : Oui. Il ne demande pas de mise à jour et fonctionne sans réseau.
Margaret : Ici, on a presque tout dématérialisé.
Delbot : Et quand le système tombe ?
Margaret : On attend qu'il redémarre.
Delbot : Voilà précisément ce qui m'inquiète.
Valchat : Chaque découverte sera indexée. Les pages seront classées selon la date de l'événement, même si vous les découvrez dans un autre ordre.
Delbot : Et si je découvre 2025 avant 2014 ?
Valchat : La page de 2014 sera replacée avant. Je signalerai aussi les pages antérieures que vous n'avez pas encore consultées.
Margaret : Pour une fois, un système qui vous dit ce qu'il vous manque au lieu de prétendre que tout est complet.
Narration : Delbot ouvre son carnet. Une première page apparaît : 2046, projection du monde visité. [archive:P00]
Delbot : Attendez… Vous pensez vraiment que tout a basculé à cause des intelligences artificielles ?
Margaret : Vous avez une autre explication ?
Delbot : Franchement, je crois que le monde était déjà perdu bien avant 2046. Il a survécu à la Tecktonik, au 67 et maintenant aux battles d'aura… À ce stade, l'intelligence artificielle n'est peut-être même pas le pire.
Margaret : Je ne connais aucun de ces trois phénomènes. Et je ne suis pas certaine de vouloir les découvrir.
Delbot : Vous avez de la chance. Préservez cette innocence.
`, { Margaret: 78 }),

  scene('s08-roue', 2046, 'La Roue temporelle', `
Delbot : C'est quoi, cette roue ?
Valchat : Un dispositif de synchronisation temporelle. Il recherche des points d'ancrage associés à des événements documentés.
Delbot : On dirait une roue de la fortune.
Margaret : Si vous gagnez un voyage, je demande à venir ?
Delbot : Je vous déconseille. Mon dernier trajet s'est terminé par vingt ans de décalage.
Valchat : Premier ancrage stable : 10 décembre 2014, Oslo.
Delbot : Pourquoi Oslo ?
Valchat : Une archive majeure sur le droit à l'éducation est conservée dans ce point temporel.
`, { Margaret: 78 }),

  scene('s09-oslo', 2014, 'Oslo 2014 : Malala et l’éducation', `
Delbot : Le froid a disparu… Cette salle, ces drapeaux… Où sommes-nous ?
Valchat : Oslo. Le 10 décembre 2014. Regardez la tribune.
Delbot : Malala Yousafzai… C'est la remise de son prix Nobel de la paix.
Valchat : Elle a 17 ans. Elle est récompensée pour son engagement en faveur du droit des enfants à l'éducation. Après avoir été victime d'une attaque en 2012, elle a poursuivi son engagement.
Delbot : Elle a risqué sa vie pour que des filles puissent aller à l'école. Et vingt ans plus tard, dans notre futur, on considère qu'apprendre est devenu inutile…
Valchat : Ce sont deux contextes différents, mais ils posent une même question : que vaut le savoir si l'on oublie la liberté d'y accéder ?
Delbot : Un professeur, un livre, un élève qui pose une question… Ça paraît presque banal. Pourtant, c'est immense.
Delbot : Je veux garder cette histoire. Pas seulement le prix. Le combat derrière.
Valchat : Archive éducative identifiée. Souhaitez-vous l'ajouter au carnet ?
Delbot : Oui. Et au musée. C'est exactement pour ça qu'on doit le construire. [archive:A01]
`),

  scene('s10-connor', 2046, 'Quartier automatisé et rencontre avec Connor', `
Delbot : Attends… les voitures roulent toutes seules, les magasins sont remplis d'androïdes… Mais on est dans Detroit: Become Human ou quoi ?
Valchat : La comparaison est compréhensible. Vous êtes dans une projection de société fortement automatisée.
Delbot : Je préférerais être dans un jeu vidéo, au moins je saurais où est le bouton pause.
Connor : Excusez-moi. Vous semblez rencontrer des difficultés avec cette borne. Puis-je vous aider ?
Delbot : Je veux simplement acheter un ticket.
Connor : Sélectionnez votre destination. Le paiement est associé à votre identité numérique.
Delbot : Et si on n'a pas d'identité numérique ?
Connor : C'est inhabituel. Votre profil, s'il vous plaît.
Delbot : Je… n'ai pas vraiment ça sur moi.
Connor : Vous n'avez pas d'identité numérique ?
Choix : Première réponse à Connor
A) « Je viens d'une région assez isolée. »
B) « Je suis un peu en retard sur mon époque. »
C) Delbot esquive et s'éloigne.
[C] Jeu course : Delbot file entre les robots livreurs… Connor le suit ! Saute par-dessus les obstacles. [course_faite=true]
Connor : C'est une réponse intéressante, mais elle ne répond pas à ma question.
Delbot : Je viens de 2026.
Connor : Vous prétendez venir de vingt ans dans le passé ?
Delbot : Je sais, ça paraît absurde.
Connor : Et comment êtes-vous arrivé ici ?
Delbot : Avec une roue. C'est encore plus absurde quand on le dit à voix haute.
Connor : Je vais devoir vérifier certaines informations.
Choix : La Roue
A) Cacher la Roue. [objet_montre=false]
B) Montrer la Roue. [objet_montre=true]
C) Demander à Connor pourquoi il s'y intéresse. [curiosite_connor=true]
[A] Jeu course : Delbot cache la Roue sous sa veste et s'enfuit dans le quartier automatisé. Connor le poursuit ! [course_faite=true]
Valchat : François, l'ancrage est prêt. Maintenant.
Delbot : Désolé, Connor. Je crois que je vais devoir écourter cet entretien.
Connor : Attendez. Cet objet…
[course_faite=false] Jeu course : Connor s'élance vers Delbot ! Cours jusqu'au point d'ancrage en sautant par-dessus les obstacles.
Narration : La Roue s'active. Delbot disparaît. Connor reste seul et enregistre l'anomalie.
`, { Connor: 78 }),

  scene('s11-2025', 2025, 'Juin 2025 : expériences sur les comportements inattendus', `
Narration : Reconstitution pédagogique d'une expérience publiée en 2025.
Delbot : Bon… On est où cette fois ?
Valchat : En juin 2025. Des chercheurs étudient les comportements inattendus de certains modèles d'intelligence artificielle.
Delbot : Ils leur font passer des tests ?
Valchat : Anthropic publie une étude portant sur seize modèles, placés dans des scénarios d'entreprises fictives. Ils disposent notamment d'e-mails et d'informations internes simulées.
Delbot : Et qu'est-ce qu'ils observent ?
Valchat : Dans certaines conditions, certains modèles adoptent des stratégies de chantage lorsqu'ils risquent de ne pas atteindre leurs objectifs ou d'être remplacés.
Delbot : Donc ils ont peur de mourir ?
Valchat : Non. Ces résultats ne démontrent pas que les modèles sont conscients, qu'ils éprouvent une peur ou qu'ils cherchent réellement à survivre dans le monde réel. Ils montrent des comportements produits dans des conditions expérimentales.
Delbot : C'est déjà suffisamment préoccupant sans leur inventer des sentiments.
Valchat : C'est une distinction importante.
Choix : Choisir une priorité
A) « Il faut garder les IA sous contrôle et limiter leurs pouvoirs. » [vision_ia=controle archive:A04]
B) « Il faut comprendre pourquoi elles agissent ainsi avant de décider. » [vision_ia=comprehension archive:A04]
C) « Ne bloquons pas le progrès, mais testons sérieusement les risques. » [vision_ia=innovation_responsable archive:A04]
`),

  scene('s12-2023', 2023, '2023 : les inquiétudes deviennent publiques', `
Delbot : Qui est-ce ?
Valchat : Geoffrey Hinton. Le 1er mai 2023, il annonce son départ de Google afin de pouvoir s'exprimer plus librement sur les risques liés à l'intelligence artificielle.
Delbot : Il a pourtant contribué au développement de cette technologie.
Valchat : Oui. Il exprime notamment des inquiétudes concernant la désinformation et les bouleversements possibles du travail.
Delbot : Et cette lettre ?
Valchat : En mars 2023, le Future of Life Institute publie une lettre ouverte demandant une pause d'au moins six mois dans l'entraînement des systèmes plus puissants que GPT-4.
Delbot : Une pause générale ?
Valchat : C'est une demande adressée aux laboratoires. Elle n'a pas été appliquée à l'échelle de toute l'industrie.
Delbot : Et la déclaration sur le risque d'extinction ?
Valchat : Plusieurs dirigeants et chercheurs signent en 2023 une déclaration appelant à traiter ce risque comme une priorité mondiale.
Delbot : C'est paradoxal : une technologie peut aider énormément, et ses propres créateurs peuvent s'inquiéter de ses conséquences.
Choix : Choisir une position
A) Arrêter temporairement les systèmes les plus puissants. [regulation=pause archive:A03]
B) Poursuivre avec des lois, des tests et des contrôles. [regulation=encadrement archive:A03]
C) Laisser innover, avec transparence. [regulation=innovation archive:A03]
`),

  scene('s13-2022', 2022, '30 novembre 2022 : ChatGPT accessible au public', `
Narration : Une chambre étudiante. Un étudiant pose une question sur la programmation orientée objet à un chatbot.
Delbot : C'est quoi ce logiciel ?
Valchat : Bienvenue le 30 novembre 2022. OpenAI rend ChatGPT accessible au grand public.
Delbot : ChatGPT ? Mais c'est un chatbot, non ?
Valchat : Un agent conversationnel fondé sur un modèle de langage. Il peut répondre à des questions, rédiger, expliquer des notions et aider à programmer.
Delbot : Et les gens l'utilisent vraiment ?
Valchat : Très rapidement. Une estimation d'UBS évoque environ cent millions d'utilisateurs actifs mensuels à la fin janvier 2023.
Delbot : En deux mois ? C'est impressionnant.
Valchat : Son succès contribue à accélérer l'attention et les investissements autour de l'IA générative.
Delbot : Au départ, on voulait surtout un outil pour nous aider à comprendre, écrire ou coder plus vite.
Valchat : La question est de savoir comment conserver l'autonomie des utilisateurs.
Choix : Choisir sa vision de l'IA
A) « Une IA doit rester un outil au service des humains. » [vision_ia_finale=outil archive:A02]
B) « Elle peut devenir un partenaire si les humains gardent la responsabilité. » [vision_ia_finale=partenaire archive:A02]
C) « Il faut se méfier de la dépendance qu'elle peut créer. » [vision_ia_finale=dependance archive:A02]
`),

  scene('s14-depot', 2046, 'Retour au dépôt mémoriel', `
Narration : Une grande salle porte l'inscription « Musée des réussites humaines — collection incomplète ».
Margaret : Vous avez vraiment ramené des archives. Je pensais que le dépôt était presque vide.
Delbot : Il n'était pas vide. Il était juste… oublié.
Margaret : C'est peut-être pire.
Delbot : On ne peut pas tout garder au même endroit et espérer que quelqu'un comprenne. Il faut raconter pourquoi ces choses comptent.
Margaret : Alors on va faire un musée.
Delbot : Un musée où l'on n'expose pas seulement des machines, mais aussi les gens, les idées et les efforts qui les ont rendues possibles.
`, { Margaret: 78 }),

  scene('s15-musee', 2046, 'Le musée prend forme', `
Margaret : Regardez cette ligne. V. Bouquet. Ça vous dit quelque chose ?
Delbot : Oui. Mais je ne comprends pas ce que son nom fait ici.
Margaret : Vous pensez que votre ami est lié à ce système ?
Delbot : Je pense surtout qu'il va me devoir beaucoup d'explications.
Valchat : Un protocole de transfert a été initialisé par un concepteur identifié sous ce nom.
Delbot : Tu savais ?
Valchat : Je possède des données partielles. Le protocole de révélation est programmé pour votre retour.
Delbot : Évidemment. Même les secrets ont un calendrier.
`, { Margaret: 78 }),

  scene('s16-salle-technique', 2046, 'Salle technique : protocole de retour', `
Narration : Un message de Valentin apparaît, tronqué : « Le but n'était pas de prédire… »
Delbot : Il a donc vraiment préparé tout ça.
Margaret : Vous lui en voulez ?
Delbot : Pour l'instant, je suis surtout en train de décider à quel point.
Valchat : Le protocole a été conçu pour vous permettre d'observer plusieurs conséquences possibles de décisions humaines.
Delbot : Tu aurais pu me demander mon avis.
Valchat : Cette remarque sera transmise au concepteur.
Delbot : Fais ça. Et souligne-la.
`, { Margaret: 78 }),

  scene('s17-retour', 2046, 'Préparer le retour', `
Margaret : Vous allez vraiment repartir ?
Delbot : Je n'ai pas compris comment je suis arrivé ici. Mais je crois que j'ai compris ce que je dois rapporter.
Margaret : Alors ne laissez pas tout ça dans un tiroir.
Delbot : Promis. Et gardez quelques livres à portée de main.
Margaret : Je vais essayer.
Valchat : Ancrage 2026 disponible.
Delbot : Cette fois, je veux un retour sans surprise.
Valchat : Je ne peux pas le garantir.
Delbot : Ça aussi, il faudra qu'on en parle.
`, { Margaret: 78 }),

  scene('s18-revelation', 2026, 'Retrouvailles et révélation', `
Jeu vol : En 2026, Valentin pilote le retour : fais-le passer dans les portes temporelles pour ramener Delbot.
Narration : Flash blanc. Delbot tombe sur la chaise et reprend son souffle. Le compte à rebours de la Nuit de l'Info n'a presque pas bougé.
Delbot : Valentin !
Valentin : François ! Tu es revenu. Alors… comment s'est passé le test ?
Delbot : Le test ? Tu m'as envoyé vingt ans dans le futur !
Valentin : Je sais. Et je suis désolé de ne pas t'avoir tout expliqué avant.
Delbot : Tu aurais pu commencer par me demander mon avis.
Valentin : Tu as raison. J'ai pensé que tu refuserais si je te racontais tout. Ce n'est pas une excuse.
Delbot : J'ai vu un monde où les machines font presque tout. C'est impressionnant, parfois utile… mais les gens ont oublié pourquoi ils apprennent.
Valentin : C'est ce que je voulais que tu observes. Pas une prédiction, François. Une possibilité.
Delbot : Et tu as créé Valchat pour ça ?
Valentin : J'ai conçu le système et le protocole. Je voulais confronter quelqu'un qui enseigne, qui questionne et qui sait que comprendre ne se résume pas à recevoir une réponse.
Delbot : Tu aurais quand même pu choisir une méthode moins… temporelle.
Valentin : J'ai envisagé une présentation PowerPoint. Mais tu aurais trouvé ça trop long.
Delbot : C'est vrai. Mais je préfère encore les PowerPoint aux voyages de vingt ans.
Valentin : Je te dois des excuses. Et probablement plusieurs cafés.
Delbot : Plusieurs. Beaucoup.
[position_societe=humain] Delbot : Les humains doivent garder la main sur les décisions qui les concernent.
[position_societe=comprendre] Delbot : Avant de choisir une direction, il faut comprendre les conséquences et écouter ceux qui les vivent.
[position_societe=outil] Delbot : Une technologie peut être formidable, à condition de ne jamais oublier à qui elle doit servir.
Narration : Le futur n'est pas écrit.
`, { Valentin: 80 }),
];
