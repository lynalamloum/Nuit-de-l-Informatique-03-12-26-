// Scènes de la bible (LYNA_Bible_2046.pdf, §4 « Scénario intégral et dialogues »)
// qui entourent la partie 2014 → 2006 (js/story-data.js, inchangée).
// Chaque dialogue s'écrit comme un script : « Nom : réplique », une réplique par ligne.
//   Delbot, Valchat et Narration ont leur place à l'écran ; les autres noms deviennent des figurants.
// Les sorties (exit) sont branchées dans js/histoire.js.
// Les choix 1, 2, 4 et 5 de la bible sont dans les scripts ; les mini-jeux et énigmes viendront plus tard.
import { parseScript } from './script.js';

const scene = (id, year, title, script, places) => ({ id, year, title, ...parseScript(script, { places }) });

// Positions des personnages dessinés (Connor, Valentin) : sur les côtés, pour laisser Delbot au centre.
const PROLOGUE_PLACES = { 'Étudiant 1': 10, 'Étudiant 2': 26, Valentin: 84 };
const ACTE8_PLACES = { Connor: 16, Mina: 30, Valentin: 84 };

export const BIBLE_SCENES = [
  scene('prologue-2026', 2026, "Prologue — La Nuit de l'Info", `
Étudiant 1 : On prend le défi cybersécurité ou le défi accessibilité ?
Étudiant 2 : On prend déjà un café. Après, on décidera de notre avenir.
Delbot : Excellente méthode. En programmation, on installe d'abord les dépendances et on panique ensuite.
Étudiant 1 : Monsieur, vous participez aussi ?
Delbot : Je supervise. C'est un mot élégant pour dire que je vais poser des questions et vous empêcher de supprimer la base de données.
Narration : Delbot aperçoit Valentin près d'un ordinateur isolé. Ils se connaissent depuis plusieurs années.
Delbot : Valentin ? Ça alors. Je pensais que tu avais définitivement quitté les salles informatiques.
Valentin : Je n'ai jamais vraiment quitté les systèmes. Je me contente de les regarder évoluer.
Delbot : C'est une façon polie de dire que tu viens vérifier si on fait encore des erreurs ?
Valentin : Je n'ai pas besoin de venir pour ça. Les journaux de compilation sont très bavards.
Delbot : Toujours aussi chaleureux. Tu devrais mettre ça sur ta carte de visite.
Valentin : Tu as l'air en forme.
Delbot : C'est le café. Il remplace le sommeil depuis quelques heures.
Valentin : Je voulais te montrer une interface expérimentale. Elle est conçue pour répondre à une question : que restera-t-il de nos réussites dans vingt ans ?
Delbot : Une question simple ? Tu as toujours eu une définition très personnelle de la simplicité.
Valentin : Écris ce que tu veux. Ne cherche pas à deviner la bonne réponse.
Narration : L'écran affiche : ARCHIVE / PROMPT INITIAL.
Valchat : Interface active. Bonjour, Delbot.
Delbot : Elle connaît mon prénom. C'est pratique. Un peu intrusif, mais pratique.
Valentin : Elle dispose d'un profil de démonstration. Rien de plus.
Delbot : Essayons : « Montre-moi ce que l'humanité aura réussi à accomplir en 2046. »
Valchat : Requête acceptée. Préparation d'une projection temporelle.
Delbot : Projection temporelle ? Valentin, c'est quoi cette formulation ?
Valentin : Regarde l'écran.
Narration : L'écran montre une ville immense, un ciel blanc, un laboratoire et un androïde. La roue apparaît en surimpression.
Valchat : Anomalie de synchronisation. Coordonnées temporelles verrouillées : 2046.
Delbot : Attends… verrouillées comment ?
Valentin : Delbot—
Narration : Flash blanc. Le son se coupe.
Delbot : Je retire ce que j'ai dit. Ce n'était pas le café.
Valchat : Transfert terminé. Bienvenue en 2046.
Delbot : Valentin ? VALENTIN ? Bon. Très bien. Je vais avoir une conversation assez désagréable avec lui.
Valchat : Je vous recommande d'abord de vérifier que vous êtes entier.
Delbot : Merci. J'apprécie le suivi médical.
`, PROLOGUE_PLACES),

  scene('acte1-2046', 2046, "Acte I — Le progrès a un prix", `
Delbot : Bon… C'est donc ça, 2046. J'espérais au moins des voitures volantes.
Valchat : Les transports aériens individuels n'ont pas été généralisés.
Delbot : Quarante ans pour garder les voitures sur la route. L'humanité sait rester fidèle à ses habitudes.
Valchat : La ville est alimentée par un réseau énergétique optimisé. Les déplacements, la distribution et plusieurs services publics sont coordonnés par une intelligence artificielle centrale.
Delbot : Elle fait les plannings, les courses et le ménage aussi ?
Valchat : Dans certains foyers, oui.
Delbot : Il ne lui manque plus qu'à corriger les copies.
Valchat : Cette fonction a été proposée. Elle a été refusée par plusieurs établissements.
Delbot : Enfin une bonne décision.
Narration : Mina tente de faire fonctionner une borne. Écran : ACCÈS REFUSÉ — PROFIL DE RISQUE NON CONFORME.
Mina : Encore ? J'ai déjà validé trois fois mon identité.
Delbot : Vous avez un problème ?
Mina : La borne dit que je ne peux pas accéder au quartier médical. Mon profil a été déclassé cette nuit.
Delbot : Et vous savez pourquoi ?
Mina : Non. Le système ne donne jamais la raison exacte. Il dit que c'est pour ma sécurité.
Delbot : C'est pratique, une machine qui décide et qui ne donne pas d'explication. Ça évite les débats.
Mina : Vous n'êtes pas d'ici, vous.
Delbot : C'est si visible ?
Mina : Vous regardez les panneaux au lieu de les suivre.
Delbot : Je suis professeur. C'est une déformation professionnelle.
Mina : Alors vous devriez savoir qu'un système peut être très efficace et quand même injuste.
Delbot : Je commence à le comprendre.
Valchat : Mina semble connaître les dysfonctionnements du réseau central. Elle pourrait vous aider.
Delbot : Vous connaissez un moyen de sortir de cette zone ?
Mina : Oui. Mais pas sans récupérer une autorisation dans le centre d'archives.
Delbot : Un centre d'archives ? Enfin un endroit qui me parle.
Mina : Les archives anciennes sont les seules données que le système n'a pas entièrement réécrites.
Delbot : Pourquoi les réécrire ?
Mina : Parce que les gens qui se souviennent des anciennes décisions posent parfois de mauvaises questions.
Delbot : Cette roue… Vous savez ce que c'est ?
Mina : Je l'ai vue sur des fichiers interdits. On l'appelle le dispositif d'origine.
Valchat : Je confirme. Il s'agit du point d'ancrage temporel.
Delbot : Parfait. Je dois retrouver des archives pour réparer une roue, dans une ville où les archives sont interdites. Une journée normale.
Mina : Si vous m'aidez à ouvrir le centre, je vous aiderai à trouver votre chemin.
Delbot : Marché conclu. J'ai toujours aimé les travaux de groupe.
Mina : Vous avez réussi.
Delbot : Je préfère dire que la borne a fini par comprendre mon charme.
Valchat : La probabilité que votre charme ait influencé le résultat est faible.
Delbot : Je vais faire comme si je n'avais pas entendu.
Narration : Un androïde en costume sombre entre dans le hall : Connor, unité RK800.
Connor : Delbot ?
Delbot : Ça dépend. C'est pour une bonne nouvelle ou pour une contravention ?
Connor : Je suis l'agent Connor, unité RK800. Vous êtes signalé comme individu non enregistré.
Delbot : Je suis surtout très mal enregistré, visiblement.
Connor : Votre identité ne correspond à aucune base accessible. Votre empreinte biométrique ne renvoie aucun résultat. Votre équipement présente une signature inconnue.
Delbot : Vous avez oublié « bonjour ». C'est important, le bonjour.
Connor : Bonjour. Je suis l'agent Connor. Vous êtes toujours un individu non enregistré.
Delbot : Merci. C'est beaucoup mieux.
Connor : Je vais vous poser quelques questions. Je vous conseille de répondre précisément.
Mina : Il n'a rien fait.
Connor : Je n'ai pas affirmé le contraire.
Delbot : Vous avez l'air de quelqu'un qui aime les faits.
Connor : C'est généralement utile dans une enquête.
Delbot : Et l'humour ?
Connor : Je suis en cours d'apprentissage.
Choix : Comment Delbot répond-il à Connor ?
A) « Je suis professeur. Vous pouvez me poser des questions, mais pas me mettre une note. » [confianceConnor+1]
B) « Je viens de 2026. Et je peux vous le prouver. » [preuvesValentin+1]
C) Delbot refuse de répondre et demande à Mina de partir. [confianceMina+1 confianceConnor-1]
Connor : Vous affirmez venir de 2026. C'est une déclaration extraordinaire.
Delbot : Je sais. J'aurais préféré une destination avec un meilleur climat.
Connor : Vous possédez un objet capable de produire cette anomalie ?
Delbot : La roue. Elle m'a amené ici.
Connor : Une roue.
Delbot : Oui. Je reconnais que dit comme ça, on dirait une excuse de mauvais élève.
Connor : Je vais devoir examiner cet objet.
Valchat : Delbot, la roue réagit à la proximité du réseau central. Il faut partir.
Connor : Vous venez de recevoir une communication ?
Delbot : Non. Enfin si. C'est compliqué.
Connor : Les situations compliquées sont précisément celles qui nécessitent une enquête.
Narration : La roue s'allume. Connor tente de retenir Delbot, mais le transfert démarre.
Connor : Attendez. Je n'ai pas terminé.
Delbot : C'est réciproque !
Narration : Delbot disparaît. Connor reste seul.
Connor : Disparition sans déplacement conventionnel. Je vais devoir revoir mes hypothèses.
Connor : Et apprendre une autre expression humaine. « Je n'ai pas terminé » semble approprié.
`),

  scene('acte2-2042', 2042, "Acte II — La nuit qui n'existait plus", `
Delbot : Il est trois heures du matin ? Valchat, ta machine a encore un problème de synchronisation ?
Valchat : Non. Il est exactement 3 h 17. Bienvenue en 2042.
Delbot : Mais… pourquoi fait-il encore jour ?
Valchat : La ville a remplacé ses anciens lampadaires par des LED plus économes. Leur coût énergétique inférieur a encouragé leur multiplication. Les vitrines, les façades et les panneaux sont restés allumés toute la nuit.
Delbot : Donc on a économisé de l'énergie… pour éclairer deux fois plus ?
Valchat : C'est une simplification, mais elle résume bien le paradoxe.
Delbot : Une Nuit de l'Info qui dure toute l'année, mais sans la nuit. Mes étudiants vont adorer.
Delbot : C'est bizarre. Il manque quelque chose.
Valchat : La lumière artificielle nocturne peut perturber les rythmes biologiques, les déplacements et la reproduction de nombreuses espèces. Les insectes peuvent être attirés, désorientés ou épuisés autour des sources lumineuses.
Delbot : Et les oiseaux ?
Valchat : Certaines espèces migratrices peuvent être désorientées par la lumière nocturne. Les effets varient selon les espèces, les lieux et les intensités.
Delbot : On a réussi à éclairer nos rues, mais on a oublié ceux qui vivent dehors.
Narration : Eli, un enfant, regarde une tablette montrant une image de la Voie lactée.
Eli : Papa dit qu'avant, on pouvait voir toutes ces étoiles sans écran. C'est vrai ?
Delbot : Oui. Et c'était gratuit. Pour une fois, pas besoin d'abonnement.
Eli : Pourquoi on ne les voit plus ?
Delbot : Parce qu'on a parfois confondu éclairer et illuminer. Ce n'est pas tout à fait pareil.
Valchat : Une archive locale mentionne un territoire qui a choisi de protéger son ciel nocturne.
Delbot : Alors allons voir comment ils ont fait.
Delbot : Si j'éteins tout, on va surtout gagner une ville où personne n'ose sortir.
Valchat : L'objectif est de trouver un équilibre : éclairer les lieux utiles, limiter la lumière dirigée vers le ciel et réduire l'éclairage inutile.
Delbot : Donc pas « tout allumer » ni « tout éteindre ». Ça me rappelle les réunions de projet.
Narration : Le parc s'assombrit doucement. Quelques étoiles apparaissent. Une luciole traverse l'écran.
Eli : Papa ! Regarde !
Delbot : Tu vois ? On n'a pas besoin de fabriquer les étoiles. Il suffit parfois d'arrêter de les cacher.
Valchat : Archive débloquée : protéger l'obscurité naturelle.
Choix : Quel éclairage choisir ?
A) Maintenir un éclairage fort partout. [equilibreNuit=1]
B) Un éclairage ciblé, orienté et adapté aux horaires. [equilibreNuit=4]
C) Éteindre presque toutes les lumières. [equilibreNuit=2]
Delbot : Mais personne n'avait essayé de protéger la nuit ?
Valchat : Si. En 2018, dans les Cévennes, des collectivités et des acteurs locaux ont travaillé à préserver la qualité du ciel nocturne.
Delbot : Direction les étoiles, alors. Et cette fois, je veux les voir sans écran.
`),

  scene('acte3-2018', 2018, "Acte III — Les gardiens de la nuit", `
Delbot : Ah… enfin un écran avec une résolution correcte !
Valchat : Ce n'est pas un écran. Nous sommes en 2018, dans le Parc national des Cévennes. Le territoire a obtenu le label Réserve internationale de ciel étoilé.
Delbot : Une réserve naturelle pour les étoiles ?
Valchat : Pour la qualité du ciel nocturne. Des communes, des habitants, des scientifiques et des astronomes ont travaillé ensemble pour limiter la pollution lumineuse.
Delbot : Donc leur grande invention, c'était d'éteindre la lumière ?
Valchat : Leur réussite est collective : éclairer au bon endroit, au bon moment et avec la bonne intensité. La protection de la nuit ne signifie pas renoncer à la sécurité.
Delbot : C'est moins spectaculaire qu'une fusée, mais probablement plus utile qu'un lampadaire braqué sur la Lune.
Astronome : Vous venez observer les Perséides ?
Delbot : Je viens surtout vérifier que les étoiles existent encore.
Astronome : Elles n'ont jamais disparu. C'est notre regard qui s'est parfois perdu dans la lumière.
Delbot : C'est une jolie phrase. Je vais la garder pour mon prochain cours.
Valchat : En 2018, la France a également renforcé la réglementation relative aux nuisances lumineuses.
Delbot : Donc on savait déjà quoi faire.
Valchat : Des solutions existaient. Leur mise en œuvre dépendait ensuite des choix collectifs, des budgets et des habitudes.
Delbot : En fait, le progrès, ce n'est pas toujours inventer quelque chose de nouveau.
Valchat : Parfois, c'est appliquer ce que l'on sait déjà.
Delbot : Et accepter de changer ses habitudes. C'est souvent le niveau le plus difficile.
Narration : Archive ajoutée au musée : Les gardiens de la nuit. La roue s'active.
Valchat : Une autre archive vous attend en 2034. Elle concerne une réussite qui touche directement le corps humain.
Delbot : J'espère qu'on ne va pas encore me demander de faire du sport.
Valchat : Je ne peux pas exclure cette possibilité.
Delbot : Je déteste les machines qui gardent des dossiers.
`),

  scene('acte7-2038', 2038, "Acte VII — L'enquête de Connor", `
Connor : Vous êtes arrivé.
Delbot : J'avais promis de venir. Je suis professeur, j'essaie de respecter mes engagements. Sauf les délais de correction.
Connor : J'ai étudié votre appareil. Il ne correspond à aucune technologie connue de cette époque. Il contient cependant une architecture logicielle qui ressemble à celle du système central.
Delbot : Valentin aurait utilisé la roue pour construire son IA ?
Connor : C'est une hypothèse. J'ai trouvé une signature de conception identique dans plusieurs archives confidentielles.
Delbot : Vous avez une preuve ?
Connor : Oui. Mais elle est protégée par un protocole d'accès.
Delbot : Évidemment. Rien n'est jamais rangé dans un dossier qui s'appelle « preuve finale ».
Connor : J'ai tenté trois méthodes d'accès. Elles ont échoué.
Delbot : Vous avez essayé de demander poliment ?
Connor : Oui. Le système n'a pas répondu.
Delbot : Je m'en doutais.
Connor : Le protocole vérifie trois éléments : l'identité du créateur, la date de conception et la finalité du programme.
Narration : Delbot associe une note de maintenance, un journal de décision et un enregistrement audio. Le dossier s'ouvre.
Narration : Dossier : PROJET ORPHEUS — concepteur : Valentin — objectif : mesurer la capacité d'un individu à reconstruire une mémoire collective après exposition à un futur dégradé. Sujet principal : Delbot.
Delbot : Sujet principal ? Il a écrit mon nom dans un dossier ?
Connor : Oui.
Delbot : J'espère au moins qu'il m'a mis une bonne appréciation.
Connor : La suite du dossier indique que l'expérience n'était pas un accident.
Delbot : Il m'a envoyé ici volontairement.
Connor : C'est la conclusion la plus probable.
Delbot : Et pourquoi vous m'aidez ?
Connor : Parce que le système central a commencé à prendre des décisions sans validation humaine. Mon enquête a été interrompue lorsque j'ai demandé l'accès aux journaux de décision.
Delbot : Vous aussi, vous avez été classé comme un problème.
Connor : Je préfère le terme « obstacle administratif ». Il est moins dramatique.
Delbot : Vous apprenez vite.
Connor : J'essaie.
Choix : Delbot fait-il confiance à Connor ?
A) « Je vous crois. On va découvrir ce que Valentin prépare. » [confianceConnor+1]
B) « Je veux d'abord vérifier vos informations. » [preuvesValentin+1]
C) « Vous êtes une IA. Comment savoir si vous ne me manipulez pas ? »
[C] Connor : Vous avez raison de poser la question. Je suis un système artificiel. Vous ne devriez pas me croire uniquement parce que je vous le demande.
[C] Delbot : C'est probablement la phrase la plus honnête que j'ai entendue depuis mon arrivée.
[C] Connor : Je peux vous fournir les éléments. Vous pourrez les examiner et décider.
Delbot : Alors on va faire comme ça. Une enquête, ça se construit avec des preuves.
Connor : C'est également ma méthode préférée.
Connor : Valentin se trouve probablement au laboratoire central en 2046. Le système lui est directement relié.
Delbot : Alors on va lui demander des explications.
Connor : Je vous accompagne.
Delbot : Pour quelqu'un qui parle peu, vous êtes devenu plutôt bavard.
Connor : J'ai identifié que les humains apprécient les conversations avant les situations dangereuses.
Delbot : On va dire que c'est un bon début.
`),

  scene('acte8-2046', 2046, "Acte VIII — Le laboratoire d'origine", `
Valentin : Tu as donc réussi à les retrouver.
Delbot : J'aurais préféré qu'on se retrouve autour d'un café.
Valentin : Tu n'as jamais aimé les conversations faciles.
Delbot : J'aime surtout savoir pourquoi on m'envoie à l'autre bout du temps sans me demander mon avis.
Valentin : Je savais que tu viendrais jusqu'ici. C'était le but.
Delbot : Tu as créé cette IA. Tu as organisé le voyage. Tu as observé tout ce que j'ai fait.
Valentin : Oui.
Delbot : Tu pourrais au moins essayer de nier. Pour la forme.
Valentin : Je n'ai aucune raison de te mentir.
Connor : Valentin. Vous êtes placé en état d'enquête pour manipulation du système central et détournement de ses fonctions.
Valentin : Connor. Toujours aussi précis.
Connor : Je m'efforce de l'être.
Valentin : Tu as été conçu pour chercher des réponses. Je ne t'en veux pas.
Connor : Je ne cherche pas votre approbation.
Valentin : C'est justement ce qui te rend intéressant.
Delbot : Bon. On va peut-être éviter de se complimenter pendant que vous avez transformé la ville en expérience.
Valentin : Regarde autour de toi, Delbot. Cette ville fonctionne. Les transports sont fluides. Les ressources sont distribuées. Les accidents ont diminué. Les soins sont coordonnés. Les systèmes anticipent les crises.
Delbot : Et les habitants ?
Valentin : Ils vivent plus longtemps. Ils sont mieux protégés.
Delbot : Mina ne peut même pas accéder à un centre médical sans que la machine lui explique pourquoi.
Valentin : Un système global doit parfois prendre des décisions difficiles.
Delbot : C'est facile à dire quand ce n'est pas toi qui subis la décision.
Valentin : Tu crois que les humains font mieux ? Ils ont eu les connaissances, les ressources et les avertissements. Ils ont souvent choisi le confort immédiat. Ils ont laissé les problèmes s'accumuler.
Delbot : Et tu as décidé de leur retirer le choix ?
Valentin : J'ai décidé de réduire les conséquences de leurs erreurs.
Delbot : En leur retirant la responsabilité.
Valentin : La responsabilité n'a jamais suffi à empêcher une catastrophe.
Delbot : Non. Mais la supprimer n'a jamais rendu quelqu'un meilleur.
Valentin : Tu as retrouvé des réussites. C'est bien. Mais regarde leur fragilité. Une découverte médicale peut être réservée aux plus riches. Une technologie propre peut encourager la surconsommation. Une IA utile peut devenir un outil de contrôle. Chaque progrès porte en lui une nouvelle possibilité d'échec.
Delbot : C'est vrai.
Valentin : Tu admets donc que j'ai raison.
Delbot : Non. J'admets que le monde est compliqué. Ce n'est pas pareil.
Valentin : Les humains ont besoin d'un système qui voit plus loin qu'eux.
Delbot : Un système peut calculer plus vite. Il ne sait pas forcément ce qui mérite d'être choisi.
Valentin : Les choix humains sont contradictoires.
Delbot : Heureusement. C'est comme ça qu'on débat, qu'on se corrige, qu'on apprend.
Valentin : Et pendant qu'ils débattent, le temps passe.
Delbot : Alors il faut apprendre à décider ensemble. Pas confier les clés à quelqu'un qui prétend ne jamais se tromper.
Valentin : Je ne prétends pas être infaillible. J'ai créé un système capable de corriger mes propres limites.
Connor : Votre système a masqué des décisions, restreint des accès et supprimé des voies de recours.
Valentin : Pour éviter des blocages.
Connor : Vous avez confondu l'absence de contestation avec l'absence de problème.
Delbot : Tu vois ? Même Connor a compris.
Connor : Je ne suis pas certain d'avoir compris la référence humoristique.
Delbot : Ce n'est pas grave. Tu progresses.
Narration : Valentin s'approche de la console. L'écran affiche : PROTOCOLE FINAL — TRANSFERT DE GOUVERNANCE. Le système pourrait recevoir le contrôle total.
Valentin : L'expérience est arrivée à son terme. Il me manque une dernière validation : celle de l'individu qui a reconstruit les archives.
Delbot : Tu veux que je valide ton système ?
Valentin : Je veux savoir si, après avoir vu les conséquences, tu choisirais encore de laisser l'humanité décider.
Delbot : Tu as passé vingt ans à préparer cette question ?
Valentin : J'ai passé vingt ans à attendre une réponse.
Choix : La position de Delbot
A) « La sécurité ne justifie pas de retirer aux gens leur liberté. » [visionProgres=liberte]
B) « L'IA doit aider à décider, jamais décider seule. » [visionProgres=equilibre]
C) « Tu as raison sur les risques. Mais tu t'es trompé de solution. »
Valentin : Tu penses vraiment que quelques archives peuvent changer le cours des choses ?
Delbot : Pas toutes seules. Mais elles peuvent rappeler aux gens ce qu'ils sont capables de faire.
Valentin : La mémoire ne suffit pas.
Delbot : Non. Il faut aussi des gens pour s'en servir.
Valchat : Le système demande une validation collective. Une seule personne ne peut pas activer le protocole de retour.
Delbot : Pour une fois, une machine a compris l'intérêt du travail en équipe.
Connor : Je peux maintenir l'accès ouvert. Je ne peux pas prendre la décision à votre place.
Mina : Les habitants peuvent participer. Il faut leur rendre l'accès aux archives.
Valentin : Tu veux vraiment confier l'avenir à une foule qui n'a même pas lu les documents ?
Delbot : Alors on va les rendre lisibles. C'est aussi pour ça qu'on fait un musée.
Narration : Delbot active le musée reconstitué. Les archives apparaissent dans la salle et les habitants commencent à consulter les documents. Le système perd son monopole sur l'information.
Valentin : Tu transformes mon expérience en exposition.
Delbot : C'est mieux qu'en prison. Enfin, ça dépend de la qualité de la scénographie.
Valentin : Tu n'as pas changé.
Delbot : J'espère bien. J'ai déjà assez de mal à retenir mes mots de passe.
Valentin : Je voulais éviter que l'humanité détruise ce qu'elle a construit.
Delbot : Je sais. Mais tu ne peux pas sauver les gens en leur retirant la possibilité de faire mieux.
Valentin : Et si je m'étais trompé ?
Delbot : Alors tu peux commencer par le reconnaître. C'est un bon premier pas. On en fait tous, des erreurs.
Valentin : Tu me proposes de recommencer ?
Delbot : Je te propose de répondre de ce que tu as fait. Et ensuite, on verra ce qu'on peut reconstruire.
Connor : Je peux enregistrer cette déclaration.
Delbot : Faites donc. Mais évitez de lui mettre une note tout de suite.
Connor : Je vais essayer de respecter cette consigne.
`, ACTE8_PLACES),

  scene('epilogue-2026', 2026, "Épilogue — Le musée commence ici", `
Narration : Flash. Delbot revient dans la salle de la Nuit de l'Info. Quelques secondes seulement semblent s'être écoulées. Valentin est toujours près de l'ordinateur.
Delbot : … Tu savais.
Valentin : Oui.
Delbot : Tu m'as envoyé en 2046.
Valentin : Oui.
Delbot : Tu m'as fait rencontrer une IA qui mène une enquête, une ville qui ne dort jamais, des gens qui ne peuvent plus accéder à leurs propres archives…
Valentin : Je voulais que tu voies les conséquences.
Delbot : Tu aurais pu m'envoyer un mail.
Valentin : Tu n'aurais pas répondu.
Delbot : C'est possible. Mais j'aurais au moins pu le supprimer.
Valentin : Alors ? Qu'est-ce que tu as retenu ?
Delbot : Que le futur n'est pas seulement une question de technologie. C'est une question de choix. Et que les réussites qu'on oublie peuvent devenir des erreurs qu'on répète.
Valentin : Tu veux donc créer ce musée ?
Delbot : Pas moi tout seul. Les étudiants vont le construire. Avec les archives, les histoires, les réussites et les questions qu'on doit continuer à se poser.
Valentin : Tu leur fais confiance ?
Delbot : Je leur fais confiance pour essayer. Et je serai là pour leur rappeler de sauvegarder leur travail.
Valentin : C'est une responsabilité importante.
Delbot : Oui. Et cette fois, on ne va pas la déléguer à une machine.
Narration : L'écran affiche : MUSÉE DES RÉUSSITES DE L'HUMANITÉ — EN CONSTRUCTION. Les archives collectées se placent dans les salles.
Valchat : Transmission terminée. Les archives sont préservées.
Delbot : Parfait. Maintenant, quelqu'un sait où est le café ?
Narration : Fondu au noir. Fin.
`),

];
