// Moteur d'histoire : enchaîne les répliques d'une scène, puis demande un voyage
// dans le temps quand la scène est finie. Aucun accès au DOM.

export function createStoryEngine(scenes, startId, { onChange = () => {} } = {}) {
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const get = (id) => {
    const s = byId.get(id);
    if (!s) throw new Error(`Scène inconnue : ${id}`);
    return s;
  };

  let scene = get(startId);
  let index = 0;
  let pendingTravel = null;

  const emit = (result) => { onChange(result); return result; };

  return {
    scene: () => scene,
    step: () => scene.steps[index],
    stepIndex: () => index,
    awaitingTravel: () => pendingTravel !== null,

    next() {
      if (pendingTravel) return pendingTravel;
      if (index < scene.steps.length - 1) {
        index += 1;
        return emit({ type: 'step', step: scene.steps[index] });
      }
      if (scene.exit) {
        const target = get(scene.exit.to);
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
    },

    travel() {
      if (!pendingTravel) throw new Error('Aucun voyage en attente');
      scene = get(pendingTravel.sceneId);
      index = 0;
      pendingTravel = null;
      return emit({ type: 'step', step: scene.steps[0] });
    },
  };
}
