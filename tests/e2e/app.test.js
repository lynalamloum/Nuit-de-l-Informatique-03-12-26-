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
// Par défaut on ouvre la partie 2014 → 2006 ; passer '' pour démarrer au prologue.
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
    if (await page.locator('#choices').isVisible()) await page.locator('#choices button').first().click();
    // Le mini-jeu « Rendre la nuit » (2042) s'ouvre par-dessus : on le passe.
    else if (await page.locator('#minigame').isVisible()) await page.click('#mg-skip');
    else await page.click('#next');
  }
  return target.isVisible();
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

test('parcours complet : 2014 → 2034 → 2012 → 2006 → 2038, roue juste à chaque arrêt', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 });
  for (const year of [2034, 2012, 2006, 2038]) {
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

test('sans ?scene, le jeu commence au prologue 2026 de la Nuit de l’Info', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '');
  await page.waitForFunction(() => document.body.dataset.year === '2026');
  await page.locator('[data-crowd="etudiant-1"] .crowd-say').getByText('défi cybersécurité', { exact: false }).waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('histoire complète dans l’ordre du PDF, du prologue à l’épilogue', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '');
  for (const year of [2046, 2042, 2018, 2014, 2034, 2012, 2006, 2038, 2046, 2026]) {
    assert.ok(await nextUntil(page, '#travel', 120), `voyage vers ${year} proposé`);
    await page.click('#travel');
    await page.waitForFunction((y) => document.body.dataset.year === String(y), year);
    const rotation = Number(await page.locator('#wheel-disc').getAttribute('data-rotation'));
    assert.equal(indexAtRotation(rotation, WHEEL_YEARS.length), indexOfYear(year));
  }
  for (let i = 0; i < 60 && await page.locator('#next').isEnabled(); i++) {
    if (await page.locator('#choices').isVisible()) await page.locator('#choices button').first().click();
    else await page.click('#next');
  }
  await page.locator('#terminal').getByText('Fondu au noir', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ---------- Choix, retour en arrière, mise en scène ----------

test('choix 1 : trois boutons, un clic choisit et l’histoire continue', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=acte1-2046');
  assert.ok(await nextUntil(page, '#choices', 80), 'les choix apparaissent');
  assert.equal(await page.locator('#choices button').count(), 3);
  assert.equal(await page.locator('#next').isVisible(), false, 'pas de « Continuer » pendant un choix');
  await page.locator('#choices').getByText('Comment Delbot répond-il à Connor', { exact: false }).waitFor();
  await page.locator('#choices button').first().click();
  assert.equal(await page.locator('#choices').isVisible(), false);
  assert.equal(await page.locator('body').getAttribute('data-confiance-connor'), '1');
  await page.locator('[data-crowd="connor"] .crowd-say').getByText('déclaration extraordinaire', { exact: false }).waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('choix 4, option C : la réplique spéciale de Connor s’affiche', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 }, '?scene=acte7-2038');
  assert.ok(await nextUntil(page, '#choices', 80));
  await page.locator('#choices button').nth(2).click();
  await page.locator('[data-crowd="connor"] .crowd-say').getByText('Vous avez raison de poser la question', { exact: false }).waitFor();
  await ctx.close();
});

test('« Retour » revient à la réplique précédente, et annule un choix', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '?scene=acte1-2046');
  assert.equal(await page.locator('#back').isDisabled(), true, 'rien avant la première réplique');
  assert.ok(await nextUntil(page, '#choices', 80));
  await page.locator('#choices button').first().click();
  await page.click('#back');
  assert.ok(await page.locator('#choices').isVisible(), 'le choix revient');
  assert.equal(await page.locator('body').getAttribute('data-confiance-connor'), '0');
  await page.click('#back');
  assert.equal(await page.locator('#choices').isVisible(), false);
  await page.locator('[data-crowd="connor"] .crowd-say').getByText('apprentissage', { exact: false }).waitFor();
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

test('prologue : les photos des locaux défilent toutes seules, sans cliquer', async () => {
  const { page, errors, ctx } = await open({ width: 1280, height: 720 }, '');
  const shown = () => page.locator('#decor img.is-shown').getAttribute('src');
  const first = await shown();
  assert.match(first, /assets\/decors\/nuit-info-/);
  await page.waitForFunction((src) => document.querySelector('#decor img.is-shown')?.getAttribute('src') !== src, first, { timeout: 12000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Connor et Valentin ont leurs images ; Delbo passe derrière quand un autre parle', async () => {
  const { page, ctx } = await open({ width: 1280, height: 720 }, '');
  assert.match(await page.locator('[data-crowd="valentin"] img').getAttribute('src'), /assets\/valentin\//);
  // l'étudiant parle en premier : Delbo est en retrait
  assert.equal(await page.locator('#delbo').evaluate((d) => d.classList.contains('is-back')), true);
  assert.ok(await nextUntil(page, '#bubble'));
  assert.equal(await page.locator('#delbo').evaluate((d) => d.classList.contains('is-back')), false, 'Delbo devant quand il parle');
  await ctx.close();
});
