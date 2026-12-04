// Lit un dialogue écrit comme un script de théâtre et le transforme en répliques
// au format de story-data.js. Logique pure, sans DOM.
//
//   Nom : réplique                 une réplique (Delbot, Valchat, Narration ou un figurant)
//   Choix : question               un choix (bible §5), suivi de ses options :
//   A) texte [effets]              effets : nom+1, nom-1, nom=valeur, archive:id
//   [A] Nom : réplique             réplique affichée seulement si l'option A du dernier choix a été prise
//   [variable=valeur] Nom : …      réplique affichée seulement si la variable a cette valeur
//   Nom : réplique [effets]         effets appliqués quand la réplique s'affiche
//   Jeu course : consigne          lance un mini-jeu : course (Delbo), vol (Valentin) ou serpent (Margaret)
//   Jeu nuit : consigne            lance le mini-jeu « Rendre la nuit » (partie environnement, 2042)
//   Jeu manche : consigne          lance la traversée sous la Manche (défi Eurotunnel, js/eurotunnel.js)
//   Delbot (choque) : réplique     expression du personnage pour cette réplique (voir POSES dans staging.js)
//   Décor : 2018-ocean             image de fond (assets/decors/2018-ocean.jpg) à partir de la réplique suivante
//   Présents : Malala, Eli         personnages visibles dès le début de la scène, même s'ils ne parlent pas
// Une option écrite entre « » est ensuite dite par Delbot (si elle est choisie).

const SPEAKERS = { Delbot: 'delbo', Valchat: 'valchat', Narration: 'narration' };
const GAMES = ['course', 'vol', 'serpent']; // js/runner.js, js/flyer.js, js/snake.js
const POSITIONS = { 1: [78], 2: [20, 80], 3: [15, 50, 85] };

import { POSES } from './staging.js';

const slug = (name) => name.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-');

function spread(n) {
  return POSITIONS[n] ?? Array.from({ length: n }, (_, i) => Math.round(10 + (i * 80) / (n - 1)));
}

/** 'true' / 'false' → booléen, sinon le texte tel quel. */
const literal = (v) => ({ true: true, false: false }[v] ?? v);

/** Retire les guillemets « » qui entourent toute une réplique. */
const unquote = (t) => (/^« .* »$/.test(t) ? t.slice(2, -2) : t);

/** « nom+1 nom=valeur archive:id » → { add, set, unlock } (seulement les clés utilisées). */
function parseEffects(src, fail) {
  const effects = {};
  const put = (kind, key, value) => { effects[kind] = { ...effects[kind], [key]: value }; };
  for (const word of src.split(/[\s,]+/).filter(Boolean)) {
    let m;
    if ((m = word.match(/^archive:(.+)$/))) effects.unlock = [...(effects.unlock ?? []), m[1]];
    else if ((m = word.match(/^(\w+)([+-]\d+)$/))) put('add', m[1], Number(m[2]));
    else if ((m = word.match(/^(\w+)=(-?\d+)$/))) put('set', m[1], Number(m[2]));
    else if ((m = word.match(/^(\w+)=(\w+)$/))) put('set', m[1], literal(m[2]));
    else fail(`effet illisible « ${word} »`);
  }
  return effects;
}

/** Renvoie { steps, crowd } à partir du texte du script. `places` fixe la position (en %) de certains personnages. */
export function parseScript(script, { places = {} } = {}) {
  const names = new Map();
  const steps = [];
  let choice = null;
  let decor;
  let said = []; // répliques de Delbot à ajouter après les options entre « »
  const flushSaid = () => { steps.push(...said); said = []; };

  script.split('\n').forEach((raw, i) => {
    const fail = (why) => { throw new Error(`Script, ligne ${i + 1} : ${why}`); };
    let line = raw.trim();
    if (!line) return;

    const option = line.match(/^([A-Z])\) (.*?)(?: \[(.*)\])?$/);
    if (option) {
      if (!choice) fail('option sans « Choix : » avant');
      const [, key, label, effects = ''] = option;
      choice.options.push({ key, label, effects: parseEffects(effects, fail) });
      if (unquote(label) !== label) said.push({ who: 'delbo', text: unquote(label), only: { choice: choice.id, option: key } });
      return;
    }
    flushSaid();

    let only;
    const cond = line.match(/^\[([A-Z])\] (.*)$/);
    const varCond = line.match(/^\[(\w+)=(\w+)\] (.*)$/);
    if (cond) {
      if (!choice) fail(`[${cond[1]}] sans « Choix : » avant`);
      only = { choice: choice.id, option: cond[1] };
      line = cond[2];
    } else if (varCond) {
      only = { variable: varCond[1], value: literal(varCond[2]) };
      line = varCond[3];
    }

    const sep = line.indexOf(' : ');
    if (sep < 1) fail('« Nom : réplique » attendu');
    let name = line.slice(0, sep);
    let pose;
    const posed = name.match(/^(.*) \((\w+)\)$/);
    if (posed) {
      [, name, pose] = posed;
      if (!POSES.includes(pose)) fail(`pose inconnue « ${pose} »`);
    }
    if (name === 'Décor') { decor = line.slice(sep + 3); return; }
    if (name === 'Présents') {
      line.slice(sep + 3).split(',').map((n) => n.trim()).forEach((n) => { if (!names.has(n)) names.set(n, slug(n)); });
      return;
    }
    let text = line.slice(sep + 3);
    let effects;
    const withEffects = text.match(/^(.*) \[([^\]]*)\]$/);
    if (withEffects && name !== 'Choix') {
      text = withEffects[1];
      effects = parseEffects(withEffects[2], fail);
    }
    text = unquote(text);
    let step;
    if (name === 'Choix') {
      choice = { who: 'choice', id: `choix${steps.filter((s) => s.who === 'choice').length + 1}`, text, options: [] };
      step = choice;
    } else if (name === 'Jeu nuit') {
      step = { who: 'minigame', id: 'rendre-la-nuit', text };
    } else if (name === 'Jeu manche') {
      step = { who: 'minigame', id: 'traversee', text };
    } else if (name.startsWith('Jeu ')) {
      const game = name.slice(4);
      if (!GAMES.includes(game)) fail(`mini-jeu inconnu « ${game} »`);
      step = { who: 'game', game, text };
    } else if (SPEAKERS[name]) {
      step = { who: SPEAKERS[name], text };
    } else {
      if (!names.has(name)) names.set(name, slug(name));
      step = { who: 'crowd', crowd: names.get(name), text };
    }
    if (pose) step.pose = pose;
    if (decor) step.decor = decor;
    if (effects) step.effects = effects;
    steps.push(only ? { ...step, only } : step);
  });
  flushSaid();

  const xs = spread(names.size);
  const crowd = [...names].map(([name, id], i) => ({ id, name, x: places[name] ?? xs[i] }));
  return { steps, crowd };
}
