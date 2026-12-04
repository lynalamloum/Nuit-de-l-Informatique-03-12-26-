// Tests de bout en bout : on ouvre vraiment la page dans Chromium (Playwright),
// en format ordi (paysage) et téléphone (portrait).
// Prérequis : npm i -D playwright && npx playwright install chromium
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { indexAtRotation, indexOfYear, WHEEL_YEARS } from '../../js/wheel.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

let server, browser, base;

before(async () => {
  server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const file = join(ROOT, path === '/' ? 'index.html' : path);
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  base = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch();
});

after(async () => { await browser?.close(); server?.close(); });

// reducedMotion : animations quasi instantanées → tests rapides et stables
// Par défaut on ouvre la partie de Jessy (2014 → 2042) ; passer '' pour démarrer en S01.
async function open(viewport, query = '?scene=intro-2014', { keepMenu = false } = {}) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + query);
  // l'écran d'accueil s'ouvre au lancement : on commence une nouvelle partie (sauf pour le tester lui-même)
  if (!keepMenu && await page.locator('#accueil').isVisible()) await page.click('#accueil [data-menu="nouvelle"]');
  return { page, errors, ctx };
}

const box = (page, sel) => page.locator(sel).boundingBox();

// Clique sur « Continuer » jusqu'à ce que `sel` soit visible (max `n` clics).
async function nextUntil(page, sel, n = 12) {
  const target = page.locator(sel);
  for (let i = 0; i < n && !(await target.isVisible()); i++) {
    // un choix bloque « Continuer » : on prend la première option (sauf si c'est le choix qu'on attend)
    await step(page);
  }
  return target.isVisible();
}

// Un pas dans l'histoire : gagne un mini-jeu, passe « Parc vivant » ou la traversée, prend le 1er choix, ou « Continuer ».
async function step(page) {
  if (await page.locator('#runner').isVisible()) await winRace(page);
  else if (await page.locator('#parc').isVisible()) await page.click('#parc-skip');
  else if (await page.locator('#traversee').isVisible()) await page.click('#tr-next');
  else if (await page.locator('#choices').isVisible()) await page.locator('#choices button').first().click();
  else await page.click('#next');
}

// Mini-jeu ouvert avec ?objectif=0 (ou un petit objectif) : on démarre et on attend la victoire.
async function winRace(page) {
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.querySelector('#runner').dataset.phase === 'won', null, { timeout: 8000 });
  await page.click('#runner-done');
}

async function goTo2034(page) {
  assert.ok(await nextUntil(page, '#travel'), 'bouton de voyage visible');
  await page.click('#travel');
  await page.waitForFunction(() => document.body.dataset.year === '2034');
}

test('ordi : la scène BD est au-dessus du terminal, en format panoramique', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 });
  const scene = await box(page, '#scene');
  const term = await box(page, '#terminal');
  assert.ok(scene.y + scene.height <= term.y + 1, 'scène au-dessus du terminal');
  assert.ok(scene.width / scene.height > 1.6, `panoramique (ratio ${scene.width / scene.height})`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('téléphone : scène puis terminal empilés, sans défilement horizontal', async () => {
  const { page, errors, ctx } = await open({ width: 390, height: 844 });
  const scene = await box(page, '#scene');
  const term = await box(page, '#terminal');
  assert.ok(scene.y + scene.height <= term.y + 1);
  assert.ok(scene.width <= 390 && term.width <= 390);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.equal(overflow, false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('la première réplique (narration 2014) s’affiche dans le terminal', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 });
  await page.locator('#terminal').getByText('Malala', { exact: false }).first().waitFor();
  await ctx.close();
});

test('« Continuer » fait avancer : la réplique de Delbo apparaît dans la bulle', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 });
  assert.equal(await page.locator('#bubble').isVisible(), false, 'pas de bulle pendant la narration');
  assert.ok(await nextUntil(page, '#bubble'));
  await page.locator('#bubble').getByText('Vingt ans', { exact: false }).waitFor();
  await ctx.close();
});

test('fin de scène → bouton de roue → la roue s’arrête sur 2034 et la scène change', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 });
  await goTo2034(page);
  const rotation = Number(await page.locator('#wheel-disc').getAttribute('data-rotation'));
  assert.equal(indexAtRotation(rotation, WHEEL_YEARS.length), indexOfYear(2034));
  assert.match(await page.locator('#year').innerText(), /2034/);
  await page.locator('#terminal').getByText('grand hall', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('un figurant parle : sa petite bulle s’affiche au-dessus de lui', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 });
  await goTo2034(page);
  const say = page.locator('[data-crowd="patient"] .crowd-say');
  assert.ok(await nextUntil(page, '[data-crowd="patient"] .crowd-say'));
  await say.getByText('Aïe', { exact: false }).waitFor();
  await ctx.close();
});

test('téléphone : la bulle de chaque figurant reste dans la scène', async () => {
  const { page, errors, ctx } = await open({ width: 390, height: 844 });
  await goTo2034(page);
  for (const id of ['patient', 'mamie']) {
    const sel = `[data-crowd="${id}"] .crowd-say`;
    assert.ok(await nextUntil(page, sel, 20), `bulle de ${id} visible`);
    // on attend la fin de l'animation « pop » (scale) avant de mesurer
    await page.locator(sel).evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
    const scene = await box(page, '#scene');
    const say = await box(page, sel);
    assert.ok(say.x >= scene.x - 0.5, `${id} : dépasse à gauche (${say.x} < ${scene.x})`);
    assert.ok(say.x + say.width <= scene.x + scene.width + 0.5,
      `${id} : dépasse à droite (${say.x + say.width} > ${scene.x + scene.width})`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('téléphone : la bulle du figurant passe devant Delbo', async () => {
  const { page, ctx } = await open({ width: 390, height: 844 });
  await goTo2034(page);
  const sel = '[data-crowd="patient"] .crowd-say';
  assert.ok(await nextUntil(page, sel));
  await page.locator(sel).evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  const b = await box(page, sel);
  // la couche des figurants ignore la souris : on la rend « touchable » le temps de sonder
  await page.addStyleTag({ content: '.crowd, .crowd * { pointer-events: auto !important; }' });
  for (const fx of [0.25, 0.5, 0.75, 0.95]) {
    const onTop = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.crowd-say'),
      [b.x + b.width * fx, b.y + b.height / 2]);
    assert.ok(onTop, `bulle cachée à ${fx * 100} % de sa largeur`);
  }
  await ctx.close();
});

test('parcours complet : 2014 → 2034 → 2012 → 2006 → 2042, roue juste à chaque arrêt', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 });
  for (const year of [2034, 2012, 2006, 2042]) {
    assert.ok(await nextUntil(page, '#travel', 30), `voyage vers ${year} proposé`);
    const before = Number(await page.locator('#wheel-disc').getAttribute('data-rotation'));
    await page.click('#travel');
    await page.waitForFunction((y) => document.body.dataset.year === String(y), year);
    const after = Number(await page.locator('#wheel-disc').getAttribute('data-rotation'));
    assert.equal(indexAtRotation(after, WHEEL_YEARS.length), indexOfYear(year));
    const goingBack = year === 2012 || year === 2006;
    assert.ok(goingBack ? after < before : after > before, `sens de rotation vers ${year}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('?scene=kyoto-2006 démarre directement sur la scène 2006 (pour brancher/tester)', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=kyoto-2006');
  await page.waitForFunction(() => document.body.dataset.year === '2006');
  const rotation = Number(await page.locator('#wheel-disc').getAttribute('data-rotation'));
  assert.equal(indexAtRotation(rotation, WHEEL_YEARS.length), indexOfYear(2006));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('la touche Entrée fait aussi avancer le dialogue', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 });
  await page.keyboard.press('Enter'); // termine la frappe
  await page.keyboard.press('Enter'); // réplique suivante
  await page.locator('#terminal').getByText('une adolescente', { exact: false }).first().waitFor();
  await ctx.close();
});

test('sans ?scene, le jeu commence au prologue : Delbot et Valentin à la Cité internationale de la recherche', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '');
  await page.waitForFunction(() => document.body.dataset.year === '2026');
  await page.locator('#terminal').getByText('16h35', { exact: false }).first().waitFor();
  assert.ok(await nextUntil(page, '#bubble'));
  assert.match(await page.locator('#bubble-text').textContent(), /^Valentin ! Dis-moi que tu as une solution/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('histoire complète de la version finale, du prologue à l’ouverture du musée', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?objectif=0');
  for (const year of [2046, 2014, 2034, 2006, 2012, 2042, 2018, 2038, 2022, 2023, 2025, 2026]) {
    assert.ok(await nextUntil(page, '#travel', 200), `voyage vers ${year} proposé`);
    await page.click('#travel');
    await page.waitForFunction((y) => document.body.dataset.year === String(y), year);
    const rotation = Number(await page.locator('#wheel-disc').getAttribute('data-rotation'));
    assert.equal(indexAtRotation(rotation, WHEEL_YEARS.length), indexOfYear(year));
  }
  for (let i = 0; i < 60 && await page.locator('#next').isEnabled(); i++) await step(page);
  await page.locator('#terminal').getByText('Vol réussi', { exact: false }).first().waitFor();
  await page.locator('#terminal').getByText('Le Musée des Réussites de l’Humanité', { exact: false }).first().waitFor();
  await page.locator('#terminal').getByText('Le progrès peut rendre le monde plus performant', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('en 2046, on passe de l’esplanade à Margaret sans la roue', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f02-esplanade');
  for (let i = 0; i < 40 && (await page.locator('#scene-title').textContent()) !== 'Margaret Hamilton, badge 1202'; i++) {
    if (await page.locator('#travel').isVisible()) await page.click('#travel'); else await step(page);
  }
  assert.equal(await page.locator('#scene-title').textContent(), 'Margaret Hamilton, badge 1202');
  assert.equal(await page.locator('#travel').isVisible(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ---------- Choix, retour en arrière, mise en scène ----------

test('choix sur la société (2046) : trois boutons, un clic choisit, sans réplique ajoutée', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f02-esplanade');
  for (let i = 0; i < 40 && !(await page.locator('#choices').isVisible()); i++) await page.click('#next');
  assert.ok(await page.locator('#choices').isVisible(), 'les choix apparaissent');
  assert.equal(await page.locator('#choices button').count(), 3);
  assert.equal(await page.locator('#next').isVisible(), false, 'pas de « Continuer » pendant un choix');
  await page.locator('#choices button').nth(1).click();
  assert.equal(await page.locator('#choices').isVisible(), false);
  await page.locator('#terminal').getByText('Comprendre comment on en est arrivé là', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('« Retour » revient à la réplique précédente, et annule un choix', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f02-esplanade');
  assert.equal(await page.locator('#back').isDisabled(), true, 'rien avant la première réplique');
  for (let i = 0; i < 40 && !(await page.locator('#choices').isVisible()); i++) await page.click('#next');
  await page.locator('#choices button').first().click();
  await page.click('#back');
  assert.ok(await page.locator('#choices').isVisible(), 'le choix revient');
  await page.click('#back');
  assert.equal(await page.locator('#choices').isVisible(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ---------- Carnet de découverte ----------

async function nextUntilText(page, sel, text, n = 40) {
  const target = page.locator(sel).getByText(text, { exact: false });
  for (let i = 0; i < n && !(await target.count()); i++) {
    if (await page.locator('#travel').isVisible()) await page.click('#travel');
    else await step(page);
  }
  return target.count();
}

test('carnet : la page 2046 arrive avec une notification, le badge, puis la lecture', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f03-margaret&objectif=0');
  assert.equal(await page.locator('#carnet-badge').isVisible(), false);
  assert.ok(await nextUntilText(page, '#toasts', 'NOUVELLE DÉCOUVERTE — 2046'));
  assert.equal(await page.locator('#carnet-badge').textContent(), '1');
  await page.click('#carnet-btn');
  assert.ok(await page.locator('#carnet').isVisible());
  // les pages historiques pas encore trouvées restent visibles, dans l'ordre des dates
  assert.equal(await page.locator('#carnet .page--inconnue').count(), 5, 'A01 à A05 pas encore retrouvées');
  await page.locator('#carnet [data-page="P00"]').click();
  await page.locator('#carnet').getByText('À quel moment un outil utile', { exact: false }).waitFor();
  assert.equal(await page.locator('#carnet-badge').isVisible(), false, 'page lue : plus de badge');
  await page.click('#carnet-close');
  assert.equal(await page.locator('#carnet').isVisible(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('carnet : 2022, 2023 puis 2025 rejoignent la frise datée et la salle « IA et société »', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f11-2022');
  assert.ok(await nextUntilText(page, '#toasts', 'NOUVELLE DÉCOUVERTE — 2022'));
  assert.ok(await nextUntilText(page, '#toasts', 'NOUVELLE DÉCOUVERTE — 2025', 60));
  await page.click('#carnet-btn');
  const years = await page.locator('#carnet .frise [data-page]').evaluateAll((els) => els.map((e) => e.dataset.annee));
  assert.deepEqual(years, ['2014', '2018', '2022', '2023', '2025'], 'la page 2018 (Environnement) a sa place dans la frise');
  // musée : les archives trouvées sont dans la salle « IA et société »
  await page.locator('#carnet .salle').getByText('IA et société').waitFor();
  assert.equal(await page.locator('#carnet .salle[data-salle="IA et société"] li').count(), 3);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('« Retour » au début d’une époque ramène à l’époque d’avant', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 });
  await goTo2034(page);
  await page.click('#back');
  await page.waitForFunction(() => document.body.dataset.year === '2014');
  await ctx.close();
});

test('S01 : les photos des locaux défilent toutes seules, sans cliquer', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '');
  const shown = () => page.locator('#decor img.is-shown').getAttribute('src');
  const first = await shown();
  assert.match(first, /assets\/decors\/nuit-info-/);
  await page.waitForFunction((src) => document.querySelector('#decor img.is-shown')?.getAttribute('src') !== src, first, { timeout: 12000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Valentin a son image ; Delbo passe derrière quand un autre parle', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 }, '');
  assert.match(await page.locator('[data-crowd="valentin"] img').getAttribute('src'), /assets\/valentin\//);
  // la narration ouvre la scène : Delbo est en retrait
  assert.equal(await page.locator('#delbo').evaluate((d) => d.classList.contains('is-back')), true);
  assert.ok(await nextUntil(page, '#bubble'));
  assert.equal(await page.locator('#delbo').evaluate((d) => d.classList.contains('is-back')), false, 'Delbo devant quand il parle');
  await ctx.close();
});

// ---------- Mini-jeu de course (S10, selon les choix face à Connor) ----------

// Avance jusqu'au premier choix de S10 et prend l'option `n` (0, 1 ou 2).
async function connorChoice(page, n) {
  assert.ok(await nextUntil(page, '#choices', 30));
  await page.locator('#choices button').nth(n).click();
}

test('S10 : esquiver Connor lance la course ; Espace démarre, objectif atteint, l’histoire reprend', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f10-connor&objectif=15');
  await connorChoice(page, 2);
  for (let i = 0; i < 5 && !(await page.locator('#runner').isVisible()); i++) await page.click('#next');
  assert.ok(await page.locator('#runner').isVisible(), 'la course s’ouvre');
  await page.locator('#runner').getByText('Connor finira bien', { exact: false }).waitFor();
  assert.equal(await page.locator('#runner').getAttribute('data-phase'), 'ready');
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#runner').getAttribute('data-phase'), 'running');
  await page.waitForFunction(() => document.querySelector('#runner').dataset.phase === 'won', null, { timeout: 8000 });
  assert.match(await page.locator('#runner-score').textContent(), /\d+/);
  await page.click('#runner-done');
  assert.equal(await page.locator('#runner').isVisible(), false);
  await page.locator('#terminal').getByText('Course réussie', { exact: false }).first().waitFor();
  assert.ok(await nextUntil(page, '[data-crowd="connor"] .crowd-say', 5), 'l’histoire continue avec Connor');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('S10 : répondre normalement à Connor ne lance pas de course', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 }, '?scene=f10-connor');
  await connorChoice(page, 0);
  for (let i = 0; i < 6; i++) await page.click('#next');
  assert.equal(await page.locator('#runner').isVisible(), false);
  await ctx.close();
});

test('téléphone : toucher l’écran de la course démarre et fait sauter', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${base}?scene=f10-connor&objectif=1000`);
  await connorChoice(page, 2);
  for (let i = 0; i < 5 && !(await page.locator('#runner').isVisible()); i++) await page.click('#next');
  const canvas = await box(page, '#runner-canvas');
  assert.ok(canvas.width <= 390 && canvas.width > 300, `canvas à la largeur du téléphone (${canvas.width})`);
  await page.tap('#runner-canvas');
  assert.equal(await page.locator('#runner').getAttribute('data-phase'), 'running');
  await page.tap('#runner-canvas');
  await page.waitForFunction(() => Number(document.querySelector('#runner').dataset.jumpY) > 0, null, { timeout: 2000 });
  await ctx.close();
});

// ---------- Serpent de Margaret (S06) et vol de Valentin (S18) ----------

async function openGame(page) {
  for (let i = 0; i < 30 && !(await page.locator('#runner').isVisible()); i++) await page.click('#next');
  assert.ok(await page.locator('#runner').isVisible(), 'le mini-jeu s’ouvre');
}

test('S06 : le serpent de Margaret avance tout seul après une flèche, et s’arrête au bord', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f03-margaret');
  await openGame(page);
  assert.equal(await page.locator('#runner').getAttribute('data-game'), 'serpent');
  await page.locator('#runner').getByText('Aide Margaret à relancer la borne', { exact: false }).waitFor();
  assert.equal(await page.locator('#runner-canvas').getAttribute('width'), '480');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#runner').getAttribute('data-phase'), 'running');
  await page.waitForFunction(() => document.querySelector('#runner').dataset.phase === 'over', null, { timeout: 5000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('S06 : objectif atteint, la borne redémarre et l’histoire reprend', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f03-margaret&objectif=0');
  await openGame(page);
  await winRace(page);
  await page.locator('#terminal').getByText('Réparation réussie', { exact: false }).first().waitFor();
  assert.ok(await nextUntil(page, '#bubble >> text=Une machine qui décide', 3));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('téléphone : flèches à l’écran pour le serpent', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${base}?scene=f03-margaret`);
  await openGame(page);
  assert.ok(await page.locator('#runner-pad').isVisible(), 'les flèches sont visibles');
  await page.tap('#runner-pad [data-dir="down"]');
  assert.equal(await page.locator('#runner').getAttribute('data-phase'), 'running');
  const pad = await box(page, '#runner-pad');
  assert.ok(pad.y + pad.height <= 844, 'les flèches tiennent dans l’écran');
  await ctx.close();
});

test('S18 : le vol de Valentin ; sans coup d’aile il tombe, puis on gagne et l’histoire reprend', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f14-retour');
  assert.equal(await page.locator('#runner').isVisible(), true, 'le vol ouvre la scène');
  assert.equal(await page.locator('#runner').getAttribute('data-game'), 'vol');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.querySelector('#runner').dataset.phase === 'over', null, { timeout: 5000 });
  await ctx.close();

  const won = await open({ width: 1280, height: 720 }, '?scene=f14-retour&objectif=0');
  await winRace(won.page);
  await won.page.locator('#terminal').getByText('Vol réussi', { exact: false }).first().waitFor();
  await won.page.locator('#terminal').getByText('quelques secondes après le départ', { exact: false }).first().waitFor();
  assert.deepEqual(won.errors, []);
  await won.ctx.close();
});

// ---------- Cyber Escape Challenge (énigmes) et secousse du voyage ----------

test('Cyber Escape : rien au début, puis la borne 1202 rapporte 4 pièces ; indice après 2 erreurs, solution après 3', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f01-prologue');
  assert.equal(await page.locator('#pieces').textContent(), '0');
  await page.click('#mission-btn');
  assert.equal(await page.locator('#mission .enigme--ouverte').count(), 0, 'aucune énigme avant 2046');
  await page.click('#mission-close');
  await ctx.close();

  const { page: p2, ctx: c2 } = await open({ width: 1280, height: 720 }, '?scene=f03-margaret');
  await p2.click('#mission-btn');
  await p2.locator('#mission-titre').getByText('Cyber Escape Challenge').waitFor();
  const e1 = p2.locator('#mission [data-enigme="E1"]');
  for (let i = 1; i <= 3; i++) {
    await e1.locator('input').fill('01/01/2000');
    await e1.locator('button[type="submit"]').click();
    await e1.getByText('Pas tout à fait', { exact: false }).waitFor();
    assert.equal(await e1.locator('details[open]').count(), i >= 2 ? 1 : 0, `indice ouvert après ${i} erreur(s)`);
    assert.equal(await e1.locator('.enigme-solution').count(), i >= 3 ? 1 : 0, `solution après ${i} erreur(s)`);
  }
  await e1.locator('input').fill('03/12/2046');
  await e1.locator('button[type="submit"]').click();
  await e1.getByText('Résolue', { exact: false }).waitFor();
  assert.equal(await p2.locator('#pieces').textContent(), '4');
  assert.deepEqual(errors, []);
  await c2.close();
});

test('Cyber Escape : César (ORPHEUS) et tableau d’enquête (relier chaque difficulté à sa solution)', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f13-2025');
  await page.click('#mission-btn');
  const e2 = page.locator('#mission [data-enigme="E2"]');
  await e2.locator('input').fill('orphéus');
  await e2.locator('button[type="submit"]').click();
  await e2.getByText('Résolue', { exact: false }).waitFor();
  const e3 = page.locator('#mission [data-enigme="E3"]');
  const pairs = { apollo: 'hamilton', savoir: 'malala', maladies: 'ips', oceans: 'cleanup' };
  for (const [k, v] of Object.entries(pairs)) await e3.locator(`select[name="${k}"]`).selectOption(v === 'malala' ? 'ips' : v);
  await e3.locator('button[type="submit"]').click();
  await e3.getByText('Pas tout à fait', { exact: false }).waitFor();
  for (const [k, v] of Object.entries(pairs)) await e3.locator(`select[name="${k}"]`).selectOption(v);
  await e3.locator('button[type="submit"]').click();
  await e3.getByText('Résolue', { exact: false }).waitFor();
  assert.equal(await page.locator('#pieces').textContent(), '8');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('voyage : l’écran tremble légèrement à chaque changement d’époque', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 }, '?scene=f03-margaret&objectif=0');
  assert.equal(await page.locator('body').getAttribute('data-secousses'), null);
  assert.ok(await nextUntil(page, '#travel', 30));
  // 1re secousse : les remous de la traversée sous la Manche (avant Oslo)
  assert.equal(await page.locator('body').getAttribute('data-secousses'), '1');
  await page.click('#travel');
  await page.waitForFunction(() => document.body.dataset.year === '2014');
  assert.equal(await page.locator('body').getAttribute('data-secousses'), '2', 'puis à l’arrivée à Oslo');
  await ctx.close();
});

// ---------- Version finale : images de Jessy et expressions de Delbot ----------

test('Oslo : la salle du Nobel en fond et Malala avec son portrait', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f04-oslo');
  assert.equal(await page.locator('#decor img.is-shown').getAttribute('src'), 'assets/decors/2014-oslo.jpg');
  assert.equal(await page.locator('[data-crowd="malala"] img').getAttribute('src'), 'assets/personnages/malala.png');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('2018 : le décor change au bon moment, et l’expression de Delbot change avec ses répliques', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f09-2018');
  assert.equal(await page.locator('#decor').getAttribute('data-decor'), 'assets/decors/2018-lancement.jpg');
  const poses = new Set();
  for (let i = 0; i < 8; i++) {
    await page.click('#next');
    if (await page.locator('#bubble').isVisible()) poses.add(await page.locator('#delbo').getAttribute('data-pose'));
  }
  assert.notEqual(await page.locator('#decor').getAttribute('data-decor'), 'assets/decors/2018-lancement.jpg');
  assert.ok(poses.size >= 3, `expressions vues : ${[...poses]}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('traversée sous la Manche : remous, tunnel sombre, contrôle en anglais, retour en français, défi bilingue', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f03-margaret&objectif=0');
  for (let i = 0; i < 40 && !(await page.locator('#traversee').isVisible()); i++) await step(page);
  const tr = page.locator('#traversee');
  assert.ok(await tr.isVisible(), 'la traversée s’ouvre avant Oslo');
  const html = page.locator('html');
  // 🌊 remous : l'écran tremble
  assert.equal(await tr.getAttribute('data-evenement'), 'remous');
  assert.ok(await page.locator('.app.is-shaking').count());
  // 🌑 tunnel : mode sombre
  await page.click('#tr-next');
  assert.equal(await tr.getAttribute('data-evenement'), 'tunnel');
  assert.equal(await html.getAttribute('data-tunnel'), '');
  // 🇬🇧 contrôle britannique : l'interface passe en anglais
  await page.click('#tr-next');
  assert.equal(await html.getAttribute('lang'), 'en');
  assert.equal(await page.locator('#next').textContent(), 'Continue ▸');
  assert.equal(await page.locator('#carnet-btn [data-i18n]').textContent(), 'Notebook');
  assert.equal(await page.locator('#tr-title').textContent(), '🚄 Crossing the Channel');
  // 🇫🇷 retour côté français : français et lumière reviennent
  await page.click('#tr-next');
  assert.equal(await html.getAttribute('lang'), 'fr');
  assert.equal(await html.getAttribute('data-tunnel'), null);
  assert.equal(await page.locator('#next').textContent(), 'Continuer ▸');
  // 🎲 pause en famille : défi bilingue hors connexion, une pièce par bonne réponse
  await page.click('#tr-next');
  const quiz = page.locator('#tr-quiz');
  await quiz.locator('input[name="q1"]').fill('School');
  await quiz.locator('input[name="q2"]').fill('livre');
  await quiz.locator('input[name="q3"]').fill('freedom');
  await quiz.locator('button[type="submit"]').click();
  await quiz.getByText('2 / 3', { exact: false }).waitFor();
  assert.equal(await page.locator('#pieces').textContent(), '2');
  await quiz.locator('button[type="submit"]').click(); // pas de pièces en double
  assert.equal(await page.locator('#pieces').textContent(), '2');
  await page.click('#tr-next'); // « Arriver à Oslo »
  assert.ok(await tr.isHidden(), 'la traversée se ferme');
  assert.ok(await nextUntil(page, '#travel', 4), 'la roue vers Oslo est proposée');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('2042 : la mission « Parc vivant » se joue dans le décor de la ville, puis l’histoire reprend avec Eli', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f08-2042');
  for (let i = 0; i < 20 && !(await page.locator('#parc').isVisible()); i++) await page.click('#next');
  assert.ok(await page.locator('#parc .pv-photo').isVisible(), 'la mission se joue sur l’illustration de la ville');
  assert.equal(await page.locator('#decor').getAttribute('data-decor'), 'assets/decors/2042-ville.jpg');
  assert.equal(await page.locator('#parc .pv-sphere').count(), 7);
  await page.click('#parc-skip');
  assert.ok(await nextUntil(page, '[data-crowd="eli"] .crowd-say', 4));
  assert.equal(await page.locator('[data-crowd="eli"] img').getAttribute('src'), 'assets/personnages/eli.png');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('pas de fond gris : chaque scène de l’histoire fait défiler plusieurs images', async () => {
  const { FINAL_SCENES } = await import('../../js/story-final.js');
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '');
  for (const s of FINAL_SCENES) {
    await page.goto(`${base}?scene=${s.id}`);
    const n = await page.locator('#decor img.photo').count();
    assert.ok(n >= 2, `${s.id} : ${n} image(s)`);
    assert.equal(await page.locator('#decor svg').count(), 0, `${s.id} : décor dessiné`);
    const loaded = await page.locator('#decor img.photo').evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode().then(() => i.naturalWidth > 0, () => false))));
    assert.ok(loaded.every(Boolean), `${s.id} : image introuvable`);
  }
  // le diaporama avance tout seul
  await page.goto(`${base}?scene=f04-oslo`);
  const first = await page.locator('#decor').getAttribute('data-decor');
  await page.waitForFunction((src) => document.querySelector('#decor').dataset.decor !== src, first, { timeout: 12000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ---------- Écran d'accueil ----------

test('accueil : titre, ville de 2046 et six boutons ; « Nouvelle partie » lance le prologue', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '', { keepMenu: true });
  assert.ok(await page.locator('#accueil').isVisible());
  await page.locator('#accueil-titre').getByText('2046').waitFor();
  await page.locator('#accueil-titre').getByText('archives de l\'oubli', { exact: false }).waitFor();
  assert.equal(await page.locator('#accueil-menu button').count(), 6);
  assert.equal(await page.locator('[data-menu="charger"]').isDisabled(), true, 'pas encore de sauvegarde');
  assert.equal(await page.locator('#terminal .line').count(), 0, 'le jeu attend');
  // clavier : le premier bouton a le focus, flèche bas puis haut, Entrée lance
  assert.equal(await page.evaluate(() => document.activeElement.dataset.menu), 'nouvelle');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.menu), 'parametres', '« Charger » grisé est sauté');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#accueil').isVisible(), false);
  await page.locator('#terminal').getByText('16h35', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('accueil : « Charger une partie » reprend à la scène sauvegardée', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=f04-oslo');
  await page.goto(base);
  assert.equal(await page.locator('[data-menu="charger"]').isDisabled(), false);
  await page.click('[data-menu="charger"]');
  await page.waitForURL(/charger=1/);
  await page.locator('#scene-title').getByText('La lumière d\'Oslo', { exact: false }).waitFor();
  assert.equal(await page.locator('#accueil').isVisible(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('accueil : Paramètres (réduire les animations), Archives, Crédits ; téléphone sans débordement', async () => {
  const { page, errors, ctx } = await open({ width: 390, height: 844 }, '', { keepMenu: true });
  await page.click('[data-menu="parametres"]');
  // le navigateur des tests demande déjà moins d'animations : la case est cochée d'office
  assert.equal(await page.isChecked('#opt-reduce'), true);
  await page.uncheck('#opt-reduce');
  assert.equal(await page.evaluate(() => 'reduce' in document.documentElement.dataset), false);
  await page.check('#opt-reduce');
  assert.equal(await page.evaluate(() => 'reduce' in document.documentElement.dataset), true);
  await page.click('[data-menu="archives"]');
  assert.ok(await page.locator('#carnet').isVisible(), 'le carnet / musée s’ouvre');
  await page.click('#carnet-close');
  await page.click('[data-menu="credits"]');
  await page.locator('#accueil-panneau').getByText('Nuit de l\'Info 2026', { exact: false }).waitFor();
  const last = await box(page, '[data-menu="quitter"]');
  assert.ok(last.y + last.height <= 844, 'tous les boutons tiennent dans l’écran');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});
