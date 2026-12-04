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
async function open(viewport, query = '?scene=intro-2014') {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + query);
  return { page, errors, ctx };
}

const box = (page, sel) => page.locator(sel).boundingBox();

// Clique sur « Continuer » jusqu'à ce que `sel` soit visible (max `n` clics).
async function nextUntil(page, sel, n = 12) {
  const target = page.locator(sel);
  for (let i = 0; i < n && !(await target.isVisible()); i++) {
    // un choix bloque « Continuer » : on prend la première option (sauf si c'est le choix qu'on attend)
    if (await page.locator('#runner').isVisible()) await winRace(page);
    else if (await page.locator('#choices').isVisible()) await page.locator('#choices button').first().click();
    else await page.click('#next');
  }
  return target.isVisible();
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

test('sans ?scene, le jeu commence en S01 : Delbot et Valentin au bâtiment G', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '');
  await page.waitForFunction(() => document.body.dataset.year === '2026');
  await page.locator('#terminal').getByText('16 h 35', { exact: false }).first().waitFor();
  assert.ok(await nextUntil(page, '#bubble'));
  assert.match(await page.locator('#bubble-text').textContent(), /^Valentin ! Dis-moi que tu as une solution/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('histoire complète du scénario v3, de S01 à « Le futur n’est pas écrit. »', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?objectif=0');
  for (const year of [2046, 2014, 2046, 2025, 2023, 2022, 2046, 2026]) {
    assert.ok(await nextUntil(page, '#travel', 200), `voyage vers ${year} proposé`);
    await page.click('#travel');
    await page.waitForFunction((y) => document.body.dataset.year === String(y), year);
    const rotation = Number(await page.locator('#wheel-disc').getAttribute('data-rotation'));
    assert.equal(indexAtRotation(rotation, WHEEL_YEARS.length), indexOfYear(year));
  }
  for (let i = 0; i < 60 && await page.locator('#next').isEnabled(); i++) {
    if (await page.locator('#runner').isVisible()) await winRace(page);
    else if (await page.locator('#choices').isVisible()) await page.locator('#choices button').first().click();
    else await page.click('#next');
  }
  await page.locator('#terminal').getByText('Vol réussi', { exact: false }).first().waitFor();
  await page.locator('#terminal').getByText('Le futur n\'est pas écrit.', { exact: false }).first().waitFor();
  // option A au premier choix → conclusion « humain » de Delbot
  await page.locator('#terminal').getByText('Retrouvailles et révélation', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('en 2046, on passe au lieu suivant sans la roue (S03 → S04)', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s03-esplanade');
  for (let i = 0; i < 30 && (await page.locator('#scene-title').textContent()) !== 'Le centre cortical'; i++) await page.click('#next');
  assert.equal(await page.locator('#scene-title').textContent(), 'Le centre cortical');
  assert.equal(await page.locator('#travel').isVisible(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ---------- Choix, retour en arrière, mise en scène ----------

test('S05 : trois boutons, un clic choisit et Valchat répond selon l’option', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s05-choix-societe');
  await page.click('#next');
  assert.ok(await page.locator('#choices').isVisible(), 'les choix apparaissent');
  assert.equal(await page.locator('#choices button').count(), 3);
  assert.equal(await page.locator('#next').isVisible(), false, 'pas de « Continuer » pendant un choix');
  await page.locator('#choices button').nth(1).click();
  assert.equal(await page.locator('#choices').isVisible(), false);
  await page.locator('#bubble-text').getByText('Il faut comprendre comment on en est arrivé là', { exact: false }).waitFor();
  await page.click('#next');
  await page.locator('#terminal').getByText('Vous cherchez d\'abord les causes.', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('« Retour » revient à la réplique précédente, et annule un choix', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s05-choix-societe');
  assert.equal(await page.locator('#back').isDisabled(), true, 'rien avant la première réplique');
  await page.click('#next');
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
    if (await page.locator('#choices').isVisible()) await page.locator('#choices button').first().click();
    else if (await page.locator('#travel').isVisible()) await page.click('#travel');
    else await page.click('#next');
  }
  return target.count();
}

test('carnet : la page 2046 arrive avec une notification, le badge, puis la lecture', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s07-carnet');
  assert.equal(await page.locator('#carnet-badge').isVisible(), false);
  assert.ok(await nextUntilText(page, '#toasts', 'NOUVELLE DÉCOUVERTE — 2046'));
  assert.equal(await page.locator('#carnet-badge').textContent(), '1');
  await page.click('#carnet-btn');
  assert.ok(await page.locator('#carnet').isVisible());
  // les pages historiques pas encore trouvées restent visibles, dans l'ordre des dates
  assert.equal(await page.locator('#carnet .page--inconnue').count(), 4);
  await page.locator('#carnet [data-page="P00"]').click();
  await page.locator('#carnet').getByText('À quel moment un outil utile', { exact: false }).waitFor();
  assert.equal(await page.locator('#carnet-badge').isVisible(), false, 'page lue : plus de badge');
  await page.click('#carnet-close');
  assert.equal(await page.locator('#carnet').isVisible(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('carnet : découvrir 2023 après 2025 annonce une page antérieure, et la frise reste datée', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s11-2025');
  assert.ok(await nextUntilText(page, '#toasts', 'NOUVELLE DÉCOUVERTE — 2025'));
  assert.ok(await nextUntilText(page, '#toasts', 'PAGE ANTÉRIEURE RETROUVÉE', 60));
  await page.click('#carnet-btn');
  const years = await page.locator('#carnet .frise [data-page]').evaluateAll((els) => els.map((e) => e.dataset.annee));
  assert.deepEqual(years, ['2014', '2022', '2023', '2025']);
  // musée : les archives trouvées sont dans la salle « IA et société »
  await page.locator('#carnet .salle').getByText('IA et société').waitFor();
  assert.equal(await page.locator('#carnet .salle[data-salle="IA et société"] li').count(), 2);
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
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s10-connor&objectif=15');
  await connorChoice(page, 2);
  for (let i = 0; i < 5 && !(await page.locator('#runner').isVisible()); i++) await page.click('#next');
  assert.ok(await page.locator('#runner').isVisible(), 'la course s’ouvre');
  await page.locator('#runner').getByText('Connor le suit', { exact: false }).waitFor();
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
  const { page, ctx } = await open({ width: 1280, height: 720 }, '?scene=s10-connor');
  await connorChoice(page, 0);
  for (let i = 0; i < 6; i++) await page.click('#next');
  assert.equal(await page.locator('#runner').isVisible(), false);
  await ctx.close();
});

test('téléphone : toucher l’écran de la course démarre et fait sauter', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${base}?scene=s10-connor&objectif=1000`);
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
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s06-margaret');
  await openGame(page);
  assert.equal(await page.locator('#runner').getAttribute('data-game'), 'serpent');
  await page.locator('#runner').getByText('Aide Margaret à réparer la borne', { exact: false }).waitFor();
  assert.equal(await page.locator('#runner-canvas').getAttribute('width'), '480');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#runner').getAttribute('data-phase'), 'running');
  await page.waitForFunction(() => document.querySelector('#runner').dataset.phase === 'over', null, { timeout: 5000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('S06 : objectif atteint, la borne redémarre et l’histoire reprend', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s06-margaret&objectif=0');
  await openGame(page);
  await winRace(page);
  await page.locator('#terminal').getByText('Réparation réussie', { exact: false }).first().waitFor();
  assert.ok(await nextUntil(page, '#terminal >> text=Dépôt mémoriel', 3));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('téléphone : flèches à l’écran pour le serpent', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${base}?scene=s06-margaret`);
  await openGame(page);
  assert.ok(await page.locator('#runner-pad').isVisible(), 'les flèches sont visibles');
  await page.tap('#runner-pad [data-dir="down"]');
  assert.equal(await page.locator('#runner').getAttribute('data-phase'), 'running');
  const pad = await box(page, '#runner-pad');
  assert.ok(pad.y + pad.height <= 844, 'les flèches tiennent dans l’écran');
  await ctx.close();
});

test('S18 : le vol de Valentin ; sans coup d’aile il tombe, puis on gagne et l’histoire reprend', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s18-revelation');
  assert.equal(await page.locator('#runner').isVisible(), true, 'le vol ouvre la scène');
  assert.equal(await page.locator('#runner').getAttribute('data-game'), 'vol');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.querySelector('#runner').dataset.phase === 'over', null, { timeout: 5000 });
  await ctx.close();

  const won = await open({ width: 1280, height: 720 }, '?scene=s18-revelation&objectif=0');
  await winRace(won.page);
  await won.page.locator('#terminal').getByText('Vol réussi', { exact: false }).first().waitFor();
  await won.page.locator('#terminal').getByText('Flash blanc', { exact: false }).first().waitFor();
  assert.deepEqual(won.errors, []);
  await won.ctx.close();
});

// ---------- Mission de Valchat (énigmes) et secousse du voyage ----------

test('mission : rien au début, puis l’énigme du panneau rapporte 4 pièces', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s01-batiment-g');
  assert.equal(await page.locator('#pieces').textContent(), '0');
  await page.click('#mission-btn');
  assert.equal(await page.locator('#mission .enigme--ouverte').count(), 0, 'aucune énigme avant 2046');
  await page.click('#mission-close');
  await ctx.close();

  const { page: p2, ctx: c2 } = await open({ width: 1280, height: 720 }, '?scene=s03-esplanade');
  await p2.click('#mission-btn');
  const e1 = p2.locator('#mission [data-enigme="E1"]');
  await e1.locator('input').fill('01/01/2000');
  await e1.locator('button[type="submit"]').click();
  await e1.getByText('Pas tout à fait', { exact: false }).waitFor();
  await e1.locator('input').fill('03/12/2046');
  await e1.locator('button[type="submit"]').click();
  await e1.getByText('Résolue', { exact: false }).waitFor();
  assert.equal(await p2.locator('#pieces').textContent(), '4');
  assert.deepEqual(errors, []);
  await c2.close();
});

test('mission : remettre les archives dans l’ordre (E2) en cliquant', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=s14-depot');
  await page.click('#mission-btn');
  const e2 = page.locator('#mission [data-enigme="E2"]');
  for (const id of ['A01', 'A02', 'A03', 'A04']) await e2.locator(`[data-item="${id}"]`).click();
  await e2.getByText('Résolue', { exact: false }).waitFor();
  assert.equal(await page.locator('#pieces').textContent(), '4');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('voyage : l’écran tremble légèrement à chaque changement d’époque', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 }, '?scene=s08-roue');
  assert.equal(await page.locator('body').getAttribute('data-secousses'), null);
  assert.ok(await nextUntil(page, '#travel', 20));
  await page.click('#travel');
  await page.waitForFunction(() => document.body.dataset.year === '2014');
  assert.equal(await page.locator('body').getAttribute('data-secousses'), '1');
  await ctx.close();
});
