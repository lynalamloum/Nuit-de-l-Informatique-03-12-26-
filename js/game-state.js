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

/** Variables à liste de valeurs (null = pas encore choisi). Scénario v3, §9.1. */
export const ENUMS = {
  visionProgres: VISIONS,
  position_societe: ['humain', 'comprendre', 'outil'],
  vision_ia: ['controle', 'comprehension', 'innovation_responsable'],
  regulation: ['pause', 'encadrement', 'innovation'],
  vision_ia_finale: ['outil', 'partenaire', 'dependance'],
};

/** Variables vrai/faux (scénario v3, §9.1). */
export const BOOLEANS = ['objet_montre', 'curiosite_connor', 'course_faite'];

NUMBER_RANGES.relation_margaret = [0, 2];
NUMBER_RANGES.pieces = [0, 999]; // pièces gagnées avec la mission de Valchat (énigmes)
NUMBER_RANGES.objectifsNuit = [-1, 15]; // objectifs réussis du « Parc vivant » (un bit chacun), -1 = pas joué

/** Listes d'identifiants (pas de doublon) : archives, pages lues, cartes mémoire, énigmes résolues. */
const LISTS = ['archives', 'pagesLues', 'cartes', 'enigmes'];

/** Valeurs de départ (bible §9 « Variables minimales » + scénario v3 §9.1). */
export const INITIAL_VARIABLES = {
  confianceConnor: 0,
  confianceMina: 0,
  visionProgres: 'equilibre',
  archives: [],
  equilibreNuit: 0,
  preuvesValentin: 0,
  position_societe: null,
  vision_ia: null,
  regulation: null,
  vision_ia_finale: null,
  objet_montre: false,
  curiosite_connor: false,
  course_faite: false, // la course de Delbo a-t-elle déjà eu lieu en S10 ?
  relation_margaret: 0,
  pagesLues: [],
  pieces: 0,
  cartes: [],
  enigmes: [],
  objectifsNuit: -1,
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
const copyVars = (v) => ({ ...v, ...Object.fromEntries(LISTS.map((l) => [l, [...v[l]]])) });

export function createGameState({ startScene = 'prologue_2026' } = {}) {
  let scene = startScene;
  const vars = copyVars(INITIAL_VARIABLES);

  function check(name) {
    if (!(name in vars)) throw new Error(`Variable inconnue : ${name}`);
    if (name === 'archives') throw new Error('archives : utiliser unlockArchive(id)');
    if (LISTS.includes(name)) throw new Error(`${name} : utiliser addTo('${name}', id)`);
  }

  const game = {
    currentScene: () => scene,
    variables: () => copyVars(vars),
    get(name) {
      if (!(name in vars)) throw new Error(`Variable inconnue : ${name}`);
      return LISTS.includes(name) ? [...vars[name]] : vars[name];
    },

    setVariable(name, value) {
      check(name);
      if (name in ENUMS) {
        if (!ENUMS[name].includes(value)) throw new Error(`${name} invalide : ${value}`);
        vars[name] = value;
      } else if (BOOLEANS.includes(name)) {
        if (typeof value !== 'boolean') throw new Error(`${name} doit être vrai ou faux : ${value}`);
        vars[name] = value;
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

    /** Ajoute un identifiant à une liste (cartes, enigmes…). Renvoie true s'il est nouveau. */
    addTo(list, id) {
      if (!LISTS.includes(list)) throw new Error(`${list} n’est pas une liste`);
      if (typeof id !== 'string' || id === '') throw new Error(`${list} : identifiant vide`);
      if (vars[list].includes(id)) return false;
      vars[list].push(id);
      return true;
    },

    /** Marque une page du carnet comme lue. Renvoie true si elle ne l'était pas encore. */
    markRead(id) {
      if (vars.pagesLues.includes(id)) return false;
      vars.pagesLues.push(id);
      return true;
    },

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
    if (LISTS.includes(name)) {
      if (Array.isArray(v[name])) v[name].forEach((id) => tryIt(() => game.addTo(name, id)));
    } else if (v[name] === null && name in ENUMS) {
      // pas encore choisi : on garde null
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
