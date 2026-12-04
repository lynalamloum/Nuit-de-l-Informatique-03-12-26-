// Moteur d'histoire : enchaîne les répliques d'une scène, puis demande un voyage
// dans le temps quand la scène est finie. Gère aussi les choix (bible §5) et le
// retour en arrière. Aucun accès au DOM.
//
// Réplique de choix : { who: 'choice', id, text, options: [{ key, label, effects }] }
// Réplique conditionnelle : { ..., only: { choice, option } } (affichée seulement si
// cette option a été choisie dans la scène).

export function createStoryEngine(scenes, startId, { onChange = () => {}, game = null } = {}) {
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const get = (id) => {
    const s = byId.get(id);
    if (!s) throw new Error(`Scène inconnue : ${id}`);
    return s;
  };

  let scene = get(startId);
  let pendingTravel = null;
  let answers = new Map(); // « sceneId/choiceId » → option choisie
  const history = [];

  const answerOf = (sceneId, choiceId) => answers.get(`${sceneId}/${choiceId}`);
  const visible = (s, step) => {
    if (!step.only) return true;
    if ('variable' in step.only) return game?.get(step.only.variable) === step.only.value;
    return answerOf(s.id, step.only.choice) === step.only.option;
  };
  const firstVisibleFrom = (s, from) => {
    for (let i = from; i < s.steps.length; i++) if (visible(s, s.steps[i])) return i;
    return -1;
  };

  let index = firstVisibleFrom(scene, 0);
  const current = () => scene.steps[index];
  /** Applique les effets de la réplique qui vient de s'afficher (ex. débloquer une archive). */
  const enter = () => { if (current().effects) game?.applyEffects(current().effects); };
  enter();
  const awaitingChoice = () => current().who === 'choice' && answerOf(scene.id, current().id) === undefined;

  const emit = (result) => { onChange(result); return result; };
  const emitStep = (extra = {}) => emit({ type: awaitingChoice() ? 'choice' : 'step', step: current(), ...extra });
  const remember = () => history.push({
    sceneId: scene.id, index, answers: new Map(answers), game: game?.snapshot(),
  });

  function moveTo(target) {
    scene = target;
    index = firstVisibleFrom(scene, 0);
    game?.nextScene(scene.id);
    enter();
  }

  /** Passe à la réplique visible suivante, ou propose le voyage / la fin. */
  function advance() {
    const nextIndex = firstVisibleFrom(scene, index + 1);
    if (nextIndex !== -1) {
      index = nextIndex;
      enter();
      return emitStep();
    }
    if (scene.exit) {
      const target = get(scene.exit.to);
      if (target.year === scene.year) { // même année : on change de lieu sans la roue
        moveTo(target);
        return emitStep({ sceneChanged: true });
      }
      pendingTravel = {
        type: 'travel',
        from: scene.year,
        to: target.year,
        sceneId: target.id,
        label: scene.exit.label,
      };
      return emit(pendingTravel);
    }
    return emit({ type: 'end' });
  }

  return {
    scene: () => scene,
    step: current,
    stepIndex: () => index,
    awaitingTravel: () => pendingTravel !== null,
    awaitingChoice,
    answer: answerOf,
    canGoBack: () => history.length > 0,

    next() {
      if (pendingTravel) return pendingTravel;
      if (awaitingChoice()) return emit({ type: 'choice', step: current() });
      const before = { scene, index };
      remember();
      const r = advance();
      if (before.scene === scene && before.index === index) history.pop(); // rien n'a bougé
      return r;
    },

    /** Choisit une option (par sa lettre) du choix en cours, puis avance. */
    choose(key) {
      if (!awaitingChoice()) throw new Error('Aucun choix en attente');
      const option = current().options.find((o) => o.key === key);
      if (!option) throw new Error(`Option inconnue : ${key}`);
      remember();
      answers.set(`${scene.id}/${current().id}`, key);
      game?.applyEffects(option.effects);
      return advance();
    },

    travel() {
      if (!pendingTravel) throw new Error('Aucun voyage en attente');
      remember();
      const target = get(pendingTravel.sceneId);
      pendingTravel = null;
      moveTo(target);
      return emitStep();
    },

    /** Revient à la réplique précédente (annule un choix ou un voyage). null s'il n'y a rien avant. */
    back() {
      pendingTravel = null;
      const prev = history.pop();
      if (!prev) return null;
      const sceneChanged = prev.sceneId !== scene.id;
      scene = get(prev.sceneId);
      index = prev.index;
      answers = prev.answers;
      if (prev.game) game.restore(prev.game);
      return emitStep({ sceneChanged });
    },
  };
}
