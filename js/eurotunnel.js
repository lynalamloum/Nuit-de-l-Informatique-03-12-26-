// Traversée sous la Manche (défi Eurotunnel) : entre 2046 et Oslo 2014, la Roue Temporelle
// passe par le tunnel sous la Manche (annoncé par Valchat à la fin de la scène avec Margaret).
// 5 événements changent l'interface : secousse, mode sombre, anglais, retour au français,
// puis une pause en famille hors connexion (défi bilingue). Logique pure, testée.
import { normalize } from './enigmes.js';

// Un bloc par événement : « id emoji », puis titre FR, titre EN, texte FR, texte EN.
const TEXTES = `
remous 🌊
Remous sous la Manche
Rough waters under the Channel
Valchat : « Turbulences temporelles. Accrochez-vous, François, l’écran va trembler un peu. »
Valchat: “Temporal turbulence. Hold on, François, the screen is going to shake a little.”

tunnel 🌑
Passage dans le tunnel
Into the tunnel
Valchat : « Nous entrons dans le tunnel. Lumière réduite, connexion coupée : je passe en mode sombre. »
Valchat: “Entering the tunnel. Low light, no connection: switching to dark mode.”

controle 🇬🇧
Contrôle britannique
British border control
Un agent : « Passeport, s’il vous plaît. » L’interface passe en anglais.
Officer: “Passport, please. Where are you travelling to?” Delbot: “Oslo… in 2014.” The interface is now in English.

retour 🇫🇷
Retour côté français
Back on the French side
Valchat : « Sortie du tunnel. La lumière revient, et le français aussi. Bienvenue côté français, François. »
Valchat: “Out of the tunnel. The light is back, and so is French.”

pause 🎲
Pause en famille
Family break
Valchat est encore hors ligne. Delbot propose un défi bilingue, sans Internet, comme en famille dans le train : traduisez trois mots que Malala va défendre à Oslo.
Valchat is still offline. Delbot suggests a bilingual challenge, no Internet needed.
`;

export const EVENEMENTS = TEXTES.trim().split(/\n\s*\n/).map((bloc) => {
  const [tete, titreFr, titreEn, texteFr, texteEn] = bloc.split('\n');
  const [id, emoji] = tete.split(' ');
  return { id, emoji, titre: { fr: titreFr, en: titreEn }, texte: { fr: texteFr, en: texteEn } };
});

const EFFETS = {
  tunnel: (e) => ({ ...e, sombre: true }),
  controle: (e) => ({ ...e, langue: 'en' }),
  retour: (e) => ({ ...e, sombre: false, langue: 'fr' }),
};

// État de l'interface après l'événement n° i (0 à 4). La secousse ne dure que l'événement « remous ».
export function etatApres(i) {
  const etat = EVENEMENTS.slice(0, i + 1)
    .reduce((e, ev) => (EFFETS[ev.id] ? EFFETS[ev.id](e) : e), { sombre: false, langue: 'fr' });
  return { secousse: EVENEMENTS[i]?.id === 'remous', ...etat };
}

// Libellés de l'interface (attribut data-i18n dans index.html).
const UI = {
  fr: {
    next: 'Continuer ▸', back: '◂ Retour', travel: 'Tourner la roue', carnet: 'Carnet', mission: 'Cyber Escape',
    'tr-next': 'Suivant ▸', 'tr-end': 'Arriver à Oslo ▸', 'tr-check': 'Vérifier', 'tr-skip': 'Passer le défi',
    'tr-title': 'Traversée sous la Manche',
  },
  en: {
    next: 'Continue ▸', back: '◂ Back', travel: 'Spin the wheel', carnet: 'Notebook', mission: 'Cyber Escape',
    'tr-next': 'Next ▸', 'tr-end': 'Arrive in Oslo ▸', 'tr-check': 'Check', 'tr-skip': 'Skip the challenge',
    'tr-title': 'Crossing the Channel',
  },
};
export function texte(langue, cle) {
  return UI[langue]?.[cle] ?? UI.fr[cle] ?? cle;
}

// Pause en famille : défi bilingue hors connexion (3 mots liés à la scène d'Oslo).
export const PIECES_QUIZ = 1; // par bonne réponse, une seule fois
export const QUIZ = [
  { id: 'q1', question: 'Comment dit-on « école » en anglais ?', reponses: ['school', 'theschool'], solution: 'school' },
  { id: 'q2', question: 'Comment dit-on « livre » en anglais ?', reponses: ['book', 'abook', 'thebook'], solution: 'book' },
  { id: 'q3', question: 'Comment dit-on « liberté » en anglais ?', reponses: ['freedom', 'liberty'], solution: 'freedom ou liberty' },
];
export function verifierQuiz(question, reponse) {
  return question.reponses.includes(normalize(reponse));
}
