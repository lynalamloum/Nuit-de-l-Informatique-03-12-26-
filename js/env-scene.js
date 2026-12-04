// Mise en scène de la partie Environnement (DOM) : relie les repères de js/env-cues.js à l'écran.
//   - enter(scene) : place Eli et son père (2042) ou l'astronome (2018), dessinés en détail ;
//   - step(scene, step) : écrit l'état visuel dans #scene[data-env] (le CSS fait le reste)
//     et renvoie une pause de contemplation en ms (0 si aucune, ou si les animations sont réduites).
// Sans effet sur les scènes des autres parties.
import { SCENES_MISES_EN_SCENE, cueAt } from './env-cues.js';
import { SCENE_2042 } from './environnement.js';
import { eliSVG, pereSVG, astronomeSVG } from './env-persos.js';

const POSES_ELI = [['montre', 'montre'], ['cherche', 'cherche'], ['cinematique', 'cherche'], ['tablette', 'tablette']];

export function createEnvStage({ scene: sceneEl, crowd, reduced = false }) {
  let actif = false;
  let dejaVu = new Set(); // une pause de contemplation ne se joue qu'une fois

  // Parallaxe : les plans du décor suivent un peu la souris (désactivée si les animations sont réduites)
  if (!reduced) {
    sceneEl.addEventListener('pointermove', (e) => {
      if (!actif || e.pointerType !== 'mouse') return;
      const r = sceneEl.getBoundingClientRect();
      sceneEl.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      sceneEl.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
  }

  function habiller(id, svg, ...classes) {
    const fig = crowd.querySelector(`[data-crowd="${id}"]`);
    if (!fig) return;
    fig.style.transition = 'none'; // pas de fondu visible avant son entrée en scène
    fig.classList.add('env-perso', ...classes);
    requestAnimationFrame(() => requestAnimationFrame(() => { fig.style.transition = ''; }));
    fig.querySelector('svg')?.remove();
    fig.insertAdjacentHTML('afterbegin', svg);
  }

  return {
    enter(scene) {
      actif = SCENES_MISES_EN_SCENE.includes(scene.id);
      dejaVu = new Set();
      if (!actif) {
        sceneEl.style.removeProperty('--px');
        sceneEl.style.removeProperty('--py');
        delete sceneEl.dataset.env;
        delete sceneEl.dataset.envScene;
        return;
      }
      sceneEl.dataset.envScene = scene.id;
      sceneEl.dataset.env = '';
      if (scene.id === SCENE_2042) {
        habiller('eli', eliSVG(), 'env-eli', 'env-famille');
        crowd.insertAdjacentHTML('beforeend', `<div class="figurant env-perso env-pere env-famille" data-perso="pere" style="left:85%" aria-hidden="true">${pereSVG()}</div>`);
      } else {
        habiller('astronome', astronomeSVG(), 'env-astronome');
      }
    },

    step(scene, step) {
      if (!actif) return 0;
      const index = scene.steps.indexOf(step);
      const c = cueAt(scene, index);
      sceneEl.dataset.env = c.jetons.join(' ');
      const a = (j) => c.jetons.includes(j);
      const eli = crowd.querySelector('.perso--eli');
      if (eli) eli.dataset.pose = POSES_ELI.find(([j]) => a(j))?.[1] ?? 'repos';
      const pere = crowd.querySelector('.perso--pere');
      if (pere) pere.dataset.pose = a('montre') || a('cinematique') ? 'regarde' : 'repos';
      const astro = crowd.querySelector('.perso--astronome');
      if (astro) astro.dataset.pose = a('astronome') || a('regard-ciel') ? 'observe' : 'repos';
      if (!c.debut || !c.pause || reduced || dejaVu.has(index)) return 0;
      dejaVu.add(index);
      return c.pause;
    },
  };
}
