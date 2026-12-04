// Mise en scène (logique pure, sans DOM) : poses des personnages, images des décors.

/** Les 8 poses des planches (assets/<perso>/<pose>.png). */
export const POSES = ['default', 'content', 'reflechit', 'choque', 'sceptique', 'serieux', 'depite', 'fier'];

const SPRITES = new Set(['delbo', 'connor', 'valentin', 'margaret']);
const CALM = ['default', 'fier', 'serieux'];
const IDLE = ['default', 'reflechit', 'default', 'sceptique', 'default', 'fier'];

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Pose d'une réplique : celle écrite dans l'histoire, sinon devinée d'après la ponctuation. */
export function poseFor({ text, pose }) {
  if (pose) return pose;
  if (/\?!|!\?/.test(text)) return 'choque';
  if (/\?\s*$/.test(text)) return 'reflechit';
  if (/!\s*$/.test(text)) return 'content';
  if (/…|\.\.\./.test(text)) return 'sceptique';
  return CALM[hash(text) % CALM.length];
}

/** Pose « au repos » d'un personnage au temps `tick` (change toute seule, sans clic). */
export function idlePose(who, tick) {
  return IDLE[(tick + hash(who)) % IDLE.length];
}

/** Dossier des images d'un personnage, ou null s'il n'en a pas (silhouette dessinée). */
export function spriteDir(id) {
  return SPRITES.has(id) ? `assets/${id}` : null;
}

// Personnages dessinés par Jessy en une seule image (assets/personnages/*.png), sans poses.
const PORTRAITS = {
  malala: 'malala', 'geoffrey-hinton': 'hinton', 'sam-altman': 'altman', 'demis-hassabis': 'hassabis',
  'dario-amodei': 'amodei', 'yoshua-bengio': 'bengio', eli: 'eli', 'le-pere': 'pere',
  etudiant: 'etudiant', etudiante: 'etudiante',
};

/** Image d'un personnage dans une pose : planche de 8 poses, portrait unique, ou null (silhouette dessinée). */
export function spriteFor(id, pose) {
  if (SPRITES.has(id)) return `assets/${id}/${pose}.png`;
  return PORTRAITS[id] ? `assets/personnages/${PORTRAITS[id]}.png` : null;
}

const NUIT_INFO = ['hall', 'couloir', 'lounge', 'arcade'].map((v) => `assets/decors/nuit-info-${v}.jpg`);

const decorSrc = (name) => `assets/decors/${name}.jpg`;

/** Images de fond qui défilent dans une scène (lent zoom, fondu) : celles de la scène,
 * sinon les locaux de la Nuit de l'Info en 2026 (vide = décor dessiné en SVG). */
export function decorImages(scene) {
  if (scene.decors?.length) return scene.decors.map(decorSrc);
  return scene.year === 2026 ? NUIT_INFO : [];
}

/** Image mise en avant par une réplique (« Décor : … » dans le script), ou null. */
export function decorFocus(step) {
  return step?.decor ? decorSrc(step.decor) : null;
}
