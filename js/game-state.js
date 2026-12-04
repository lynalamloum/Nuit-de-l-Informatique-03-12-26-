// État de la partie : variables des choix, archives, scène courante (bible §5 et §9).
// Logique pure, sans DOM : la sauvegarde reçoit le stockage en paramètre.

/** Variables numériques et leurs bornes (bible §5). */
export const NUMBER_RANGES = {
  confianceConnor: [0, 3],
  confianceMina: [0, 2],
  equilibreNuit: [0, 4],
  preuvesValentin: [0, 3],
};

/** Valeurs possibles de visionProgres (bible §5). */
export const VISIONS = ['prudence', 'equilibre', 'liberte'];

/** Valeurs de départ (bible §9 « Variables minimales »). */
export const INITIAL_VARIABLES = {
  confianceConnor: 0,
  confianceMina: 0,
  visionProgres: 'equilibre',
  archives: [],
  equilibreNuit: 0,
  preuvesValentin: 0,
};

const OPERATORS = {
  '==': (a, b) => a === b,
  '!=': (a, b) => a !== b,
  '>': (a, b) => a > b,
  '>=': (a, b) => a >= b,
  '<': (a, b) => a < b,
  '<=': (a, b) => a <= b,
};

/** Clé de la sauvegarde dans le stockage local. Aucune donnée secrète n'y est mise. */
export const SAVE_KEY = 'lyna2046-sauvegarde';

const clamp = (n, [min, max]) => Math.min(max, Math.max(min, n));
const copyVars = (v) => ({ ...v, archives: [...v.archives] });

export function createGameState({ startScene = 'prologue_2026' } = {}) {
  let scene = startScene;
  const vars = copyVars(INITIAL_VARIABLES);

  function check(name) {
    if (!(name in vars)) throw new Error(`Variable inconnue : ${name}`);
    if (name === 'archives') throw new Error('archives : utiliser unlockArchive(id)');
  }

  const game = {
    currentScene: () => scene,
    variables: () => copyVars(vars),
    get(name) {
      if (!(name in vars)) throw new Error(`Variable inconnue : ${name}`);
      return name === 'archives' ? [...vars.archives] : vars[name];
    },

    setVariable(name, value) {
      check(name);
      if (name === 'visionProgres') {
        if (!VISIONS.includes(value)) throw new Error(`visionProgres invalide : ${value}`);
        vars.visionProgres = value;
      } else {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          throw new Error(`${name} doit être un nombre : ${value}`);
        }
        vars[name] = clamp(Math.round(value), NUMBER_RANGES[name]);
      }
      return vars[name];
    },

    addVariable(name, delta) {
      check(name);
      if (!(name in NUMBER_RANGES)) throw new Error(`${name} n’est pas un nombre`);
      return game.setVariable(name, vars[name] + delta);
    },

    /** Débloque une archive. Renvoie true si elle est nouvelle, false si déjà là. */
    unlockArchive(id) {
      if (typeof id !== 'string' || id === '') throw new Error('Identifiant d’archive vide');
      if (vars.archives.includes(id)) return false;
      vars.archives.push(id);
      return true;
    },

    hasArchive: (id) => vars.archives.includes(id),

    /**
     * Teste une variable. Ex. : condition('confianceConnor', '>=', 2).
     * Pour archives : un nombre compare le nombre d'archives,
     * et l'opérateur 'contient' teste une archive précise.
     */
    condition(name, operator, value) {
      if (!(name in vars)) throw new Error(`Variable inconnue : ${name}`);
      if (name === 'archives' && operator === 'contient') return vars.archives.includes(value);
      const compare = OPERATORS[operator];
      if (!compare) throw new Error(`Opérateur inconnu : ${operator}`);
      const current = name === 'archives' ? vars.archives.length : vars[name];
      return compare(current, value);
    },

    /** Passe à une autre scène. */
    nextScene(id) {
      if (typeof id !== 'string' || id === '') throw new Error('Identifiant de scène vide');
      scene = id;
      return scene;
    },

    /** Effets d'un choix : { set: {nom: valeur}, add: {nom: points}, unlock: [ids] }. */
    applyEffects({ set = {}, add = {}, unlock = [] } = {}) {
      for (const [name, value] of Object.entries(set)) game.setVariable(name, value);
      for (const [name, delta] of Object.entries(add)) game.addVariable(name, delta);
      for (const id of unlock) game.unlockArchive(id);
    },

    /** Copie de l'état (scène + variables), pour pouvoir revenir en arrière. */
    snapshot: () => ({ currentScene: scene, variables: copyVars(vars) }),

    /** Remet la partie dans l'état d'un snapshot. */
    restore(snap) {
      Object.assign(vars, copyVars(INITIAL_VARIABLES));
      applySaved(game, snap);
    },

    /** Enregistre la partie dans `storage` (ex. localStorage). Renvoie false si impossible. */
    save(storage) {
      try {
        storage.setItem(SAVE_KEY, JSON.stringify({ currentScene: scene, variables: vars }));
        return true;
      } catch {
        return false;
      }
    },
  };
  return game;
}

/** Recharge la partie sauvegardée, ou démarre une nouvelle partie si rien d'utilisable. */
export function loadGameState(storage, options = {}) {
  const game = createGameState(options);
  let saved;
  try {
    saved = JSON.parse(storage.getItem(SAVE_KEY));
  } catch {
    return game;
  }
  if (saved && typeof saved === 'object') applySaved(game, saved);
  return game;
}

/** Recopie une sauvegarde dans `game`, en ignorant ce qui est invalide. */
function applySaved(game, saved) {
  if (typeof saved.currentScene === 'string' && saved.currentScene) game.nextScene(saved.currentScene);
  const v = saved.variables && typeof saved.variables === 'object' ? saved.variables : {};
  const tryIt = (fn) => {
    try {
      fn();
    } catch {
      // valeur invalide : on garde la valeur de départ
    }
  };
  for (const name of Object.keys(INITIAL_VARIABLES)) {
    if (!(name in v)) continue;
    if (name === 'archives') {
      if (Array.isArray(v.archives)) v.archives.forEach((id) => tryIt(() => game.unlockArchive(id)));
    } else {
      tryIt(() => game.setVariable(name, v[name]));
    }
  }
}

export function hasSave(storage) {
  try {
    return storage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}

export function clearSave(storage) {
  try {
    storage.removeItem(SAVE_KEY);
  } catch {
    // stockage indisponible : rien à effacer
  }
}
