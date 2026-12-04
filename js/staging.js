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

const NUIT_INFO = ['hall', 'couloir', 'lounge', 'arcade'].map((v) => `assets/decors/nuit-info-${v}.jpg`);

/** Photos de décor qui défilent dans une scène (vide = décor dessiné en SVG). */
export function decorImages(scene) {
  return scene.year === 2026 ? NUIT_INFO : [];
}
