// Mise en scène de la partie Environnement (DOM) : relie les repères de js/env-cues.js à l'écran.
//   - enter(scene) : place Eli et son père (2042) ou l'astronome (2018), dessinés en détail ;
//   - step(scene, step) : écrit l'état visuel dans #scene[data-env] (le CSS fait le reste)
//     et renvoie une pause de contemplation en ms (0 si aucune, ou si les animations sont réduites).
// Sans effet sur les scènes des autres parties.
import { SCENES_MISES_EN_SCENE, SCENE_FINALE_2042, cueAt } from './env-cues.js';
import { ETOILES_FOND, ETOILE_POS, W, H } from './parc-vivant-svg.js';
import { SCENE_2042 } from './environnement.js';
import { eliSVG, pereSVG, astronomeSVG } from './env-persos.js';

// Nuit sur l'illustration de 2042 (mêmes coordonnées que le mini-jeu) : obscurité, étoiles une à une,
// Cassiopée, et une luciole qui traverse l'écran. Le regard d'Eli monte vers le ciel (repère en %).
function nuitPhoto() {
  const etoiles = ETOILES_FOND.slice(0, 70).map((e, i) => `<circle class="epn-etoile" cx="${e.x}" cy="${e.y}" r="${e.r}" style="--d:${(1.2 + (i % 14) * 0.32).toFixed(2)}s" fill="#fff"/>`).join('');
  const ids = Object.keys(ETOILE_POS);
  const w = ids.map((id) => `${ETOILE_POS[id].x} ${ETOILE_POS[id].y}`).join(' L');
  return `<div class="env-photo-nuit" aria-hidden="true">
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="epn-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040f"/><stop offset=".6" stop-color="#06102a" stop-opacity=".8"/><stop offset="1" stop-color="#0a1736" stop-opacity="0"/></linearGradient></defs>
    <rect class="epn-nuit" width="${W}" height="${H}" fill="#040817"/>
    <rect class="epn-ciel" width="${W}" height="330" fill="url(#epn-ciel)"/>
    <g class="epn-etoiles">${etoiles}</g>
    <circle class="epn-luciole" r="5" fill="#e4ff8a"/>
  </svg>
  <svg class="epn-w" viewBox="830 10 260 100"><path class="epn-cassiopee" d="M${w}" fill="none" stroke="#bfeaff" stroke-width="2.5"/>
    ${ids.map((id) => `<circle class="epn-etoile epn-etoile--w" cx="${ETOILE_POS[id].x}" cy="${ETOILE_POS[id].y}" r="4" fill="#fff"/>`).join('')}</svg>
  <svg class="epn-regard" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M81 50 Q86 28 68 12" fill="none" stroke="#dff6ff" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
</div>`;
}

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
      sceneEl.querySelector('.env-photo-nuit')?.remove();
      if (!actif) {
        sceneEl.style.removeProperty('--px');
        sceneEl.style.removeProperty('--py');
        delete sceneEl.dataset.env;
        delete sceneEl.dataset.envScene;
        return;
      }
      sceneEl.dataset.envScene = scene.id;
      sceneEl.dataset.env = '';
      if (scene.id === SCENE_FINALE_2042) {
        // Version finale : on garde l'illustration et les personnages de Jessy, la nuit se pose par-dessus
        crowd.insertAdjacentHTML('beforebegin', nuitPhoto());
      } else if (scene.id === SCENE_2042) {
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
      // Illustrations de Jessy (version finale) : Eli lève les yeux puis suit les étoiles, son père la regarde
      const eliFig = crowd.querySelector('[data-crowd="eli"]');
      if (eliFig) eliFig.dataset.envPose = a('montre') ? 'montre' : a('cinematique') || a('cherche') ? 'cherche' : 'repos';
      const pereFig = crowd.querySelector('[data-crowd="le-pere"]');
      if (pereFig) pereFig.dataset.envPose = a('montre') || a('cinematique') ? 'regarde' : 'repos';
      const astro = crowd.querySelector('.perso--astronome');
      if (astro) astro.dataset.pose = a('astronome') || a('regard-ciel') ? 'observe' : 'repos';
      if (!c.debut || !c.pause || reduced || dejaVu.has(index)) return 0;
      dejaVu.add(index);
      return c.pause;
    },
  };
}
