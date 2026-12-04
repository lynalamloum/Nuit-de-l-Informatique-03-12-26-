// Tests de bout en bout de la partie Environnement : actes II (2042) et III (2018), mini-jeu « Rendre la nuit ».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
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

async function open(viewport, query) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + query);
  return { page, errors, ctx };
}

async function nextUntil(page, sel, n = 40) {
  const target = page.locator(sel);
  for (let i = 0; i < n && !(await target.isVisible()); i++) {
    // un choix de la bible bloque « Continuer » : on prend la première option
    if (await page.locator('#choices').isVisible()) await page.locator('#choices button').first().click();
    else await page.click('#next');
  }
  return target.isVisible();
}

for (const [nom, viewport] of [['ordi', { width: 1366, height: 768 }], ['téléphone', { width: 390, height: 844 }]]) {
  test(`${nom} : 2042, le mini-jeu s'ouvre, se gagne, puis on part en 2018`, async () => {
    const { page, errors, ctx } = await open(viewport, '?scene=environnement-2042');
    assert.equal(await page.locator('body').getAttribute('data-year'), '2042');
    assert.ok(await nextUntil(page, '#minigame'), 'le mini-jeu s\'ouvre');

    // Au départ : la ville de 2042, pas de luciole ; le choix A/B/C de la bible est remplacé
    assert.equal(await page.locator('#mg-view .luciole').count(), 0);
    assert.match(await page.textContent('#mg-done'), /Valider/);
    assert.equal(await page.locator('#choices').isVisible(), false);
    assert.equal(await page.locator('body').getAttribute('data-equilibre-nuit'), '0');

    // Tout éteindre : la sécurité s'effondre
    for (const z of ['commerces', 'residentiel', 'parcs']) await page.uncheck(`#mg-form [name="${z}"]`);
    await page.check('#mg-form [name="coupureNuit"]');
    assert.match(await page.textContent('#mg-hint'), /lampe torche/);

    // Éclairage réfléchi : la nuit revient
    await page.check('#mg-form [name="commerces"]');
    await page.check('#mg-form [name="residentiel"]');
    await page.check('#mg-form [name="orientation"][value="sol"]');
    await page.check('#mg-form [name="couleur"][value="ambre"]');
    assert.equal(await page.locator('#mg-view .luciole').count(), 1);
    assert.match(await page.textContent('#mg-done'), /Continuer/);
    await page.click('#mg-done');
    assert.ok(await page.locator('#minigame').isHidden());
    assert.equal(await page.locator('body').getAttribute('data-equilibre-nuit'), '4', 'equilibreNuit = 4 indicateurs au vert');

    // Le parc s'assombrit, Eli réagit, puis la roue mène à 2018
    assert.ok(await nextUntil(page, '[data-crowd="eli"] .crowd-say', 5), 'Eli réagit');
    assert.ok(await nextUntil(page, '#travel'), 'voyage vers 2018 proposé');
    await page.click('#travel');
    await page.waitForFunction(() => document.body.dataset.year === '2018');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('le mini-jeu peut être passé (accessibilité)', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2042');
  assert.ok(await nextUntil(page, '#minigame'));
  await page.click('#mg-skip');
  assert.ok(await page.locator('#minigame').isHidden());
  assert.equal(await page.locator('body').getAttribute('data-equilibre-nuit'), '0', 'passer ne change pas equilibreNuit');
  assert.ok(await nextUntil(page, '#travel'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('S10 (Connor, 2046) mène à la ville de 2042, avec son décor', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=s10-connor');
  assert.ok(await nextUntil(page, '#travel', 80));
  await page.click('#travel');
  await page.waitForFunction(() => document.body.dataset.year === '2042' && document.getElementById('decor').innerHTML.includes('ville-2042'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('2018 a son ciel étoilé', async () => {
  const { page, errors, ctx } = await open({ width: 390, height: 844 }, '?scene=environnement-2018');
  assert.match(await page.locator('#decor').innerHTML(), /cevennes-2018/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('valider sans réussir : equilibreNuit compte les indicateurs au vert (ville de 2042 → 1)', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2042');
  assert.ok(await nextUntil(page, '#minigame'));
  await page.click('#mg-done');
  assert.equal(await page.locator('body').getAttribute('data-equilibre-nuit'), '1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('clavier : Échap passe le mini-jeu, Retour revient avant, sans erreur', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2042');
  assert.ok(await nextUntil(page, '#minigame'));
  await page.keyboard.press('Enter'); // bloqué : le mini-jeu garde la main
  assert.ok(await page.locator('#minigame').isVisible());
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#minigame').isHidden());
  assert.match(await page.textContent('#log'), /Le parc s'assombrit/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
