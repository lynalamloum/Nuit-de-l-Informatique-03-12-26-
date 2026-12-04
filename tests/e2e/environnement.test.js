// Tests de bout en bout de la partie Environnement : 2042 (mission « Parc vivant », mise en scène) et 2018.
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

const sphere = (page, cible) => page.click(`.pv-sphere[data-cible="${cible}"]`);
const pollution = async (page) => Number(await page.locator('#parc').getAttribute('data-pollution'));
const env = (page) => page.locator('#scene').getAttribute('data-env');

/** Fait glisser la tête d'un lampadaire vers le sol, à la souris (ou au doigt). */
async function glisserVersLeSol(page, id) {
  const b = await page.locator(`.pv-lampe[data-lampe="${id}"] .pv-prise`).boundingBox();
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 2, y + 40, { steps: 5 });
  await page.mouse.move(x, y + 90, { steps: 5 });
  await page.mouse.up();
}

for (const [nom, viewport] of [['ordi', { width: 1366, height: 768 }], ['téléphone', { width: 390, height: 844 }]]) {
  test(`${nom} : mission « Parc vivant » en agissant sur le paysage, puis Eli montre le ciel et le voyage vers 2018`, async () => {
    const { page, errors, ctx } = await open(viewport, '?scene=environnement-2042');
    assert.ok(await nextUntil(page, '[data-crowd="eli"] .crowd-say'), 'Eli parle');
    assert.match(await env(page), /famille/);
    assert.ok(await nextUntil(page, '#parc'), 'Valchat confie la mission : le parc s\'ouvre');
    assert.match(await page.textContent('#log'), /Mission pour toi/);
    assert.equal(await page.locator('.pv-sphere').count(), 7);
    assert.ok(await pollution(page) > 80, 'ciel de 2042 saturé de lumière');
    assert.equal(await page.locator('.pv-etoile-fond.is-visible').count(), 0, 'aucune étoile');
    assert.ok(await page.locator('.pv-sphere[data-cible="ciel"]').isHidden(), 'constellation pas encore accessible');

    // 1. lampadaire 1 : on fait glisser sa tête vers le sol
    await sphere(page, 'l1');
    await glisserVersLeSol(page, 'l1');
    assert.match(await page.locator('.pv-lampe[data-lampe="l1"]').getAttribute('class'), /is-bon/);
    assert.match(await page.locator('.pv-sphere[data-cible="l1"]').getAttribute('class'), /is-fait/);
    // lampadaires 2 et 3 : au clavier
    for (const id of ['l2', 'l3']) {
      await page.locator(`.pv-sphere[data-cible="${id}"]`).focus();
      await page.keyboard.press('Enter');
      for (let i = 0; i < 11; i++) await page.keyboard.press('ArrowDown');
      assert.match(await page.locator(`.pv-lampe[data-lampe="${id}"]`).getAttribute('class'), /is-bon/, id);
    }
    assert.match(await page.locator('[data-objectif="securite"]').getAttribute('class'), /is-ok/, 'chemin éclairé');

    // 2. corridor : la lumière allumée en continu fait barrage
    await sphere(page, 'corridor');
    await page.click('.pv-zone[data-zone="A"]');
    await page.click('.pv-zone[data-zone="B"]');
    assert.match(await page.textContent('#parc-conseil'), /barrage/);
    assert.equal(await page.locator('.pv-lucioles.is-actif').count(), 0);

    // 3. interrupteurs : détecteur de présence
    for (const id of ['l1', 'l2', 'l3']) {
      await sphere(page, id);
      await page.click(`.pv-inter[data-lampe="${id}"]`);
      assert.equal(await page.locator(`.pv-lampe[data-lampe="${id}"]`).getAttribute('data-mode'), 'detecteur');
    }
    // 4. enseigne : variateur au clavier ; bureaux : on éteint les fenêtres
    await sphere(page, 'enseigne');
    await page.locator('.pv-variateur').focus();
    await page.keyboard.press('Home');
    assert.equal(await page.locator('.pv-variateur').getAttribute('aria-valuenow'), '0');
    await sphere(page, 'bureaux');
    for (let i = 1; i <= 6; i++) await page.click(`.pv-fenetre[data-fenetre="f${i}"]`);
    assert.equal(await page.locator('.pv-fenetre.is-allumee').count(), 0);
    assert.ok(await pollution(page) <= 30);
    assert.ok(await page.locator('.pv-etoile-fond.is-visible').count() > 80, 'les étoiles sont revenues');

    // 5. corridor ouvert : lucioles, hérisson
    await sphere(page, 'corridor');
    for (const [a, b] of [['A', 'B'], ['B', 'C']]) {
      await page.click(`.pv-zone[data-zone="${a}"]`);
      await page.click(`.pv-zone[data-zone="${b}"]`);
    }
    assert.equal(await page.locator('.pv-lucioles.is-actif').count(), 2);
    assert.match(await page.locator('#parc-vue > svg').getAttribute('class'), /has-herisson/);

    // 6. Cassiopée
    await sphere(page, 'ciel');
    for (const e of ['e1', 'e2', 'e3', 'e4', 'e5']) await page.click(`.pv-etoile[data-etoile="${e}"]`);
    assert.equal(await page.locator('.pv-trace.is-trace').count(), 4);
    await page.waitForSelector('#parc-fin:not([hidden])');
    assert.equal(await page.locator('#parc-fin .parc-objectif.is-ok').count(), 4);
    assert.equal(await page.locator('#parc-vue .perso--eli').getAttribute('data-pose'), 'montre');
    await page.click('#parc-done');
    assert.ok(await page.locator('#parc').isHidden());
    assert.equal(await page.locator('body').getAttribute('data-equilibre-nuit'), '4');

    // La séquence : le parc s'assombrit, Eli montre une étoile, son père regarde
    assert.match(await env(page), /nuit.*cinematique/);
    assert.ok(await nextUntil(page, '[data-crowd="eli"] .crowd-say', 5));
    assert.equal(await page.locator('#crowd .perso--eli').getAttribute('data-pose'), 'montre');
    assert.equal(await page.locator('#crowd .perso--pere').getAttribute('data-pose'), 'regarde');
    assert.ok(await nextUntil(page, '#travel'), 'voyage vers 2018 proposé');
    await page.click('#travel');
    await page.waitForFunction(() => document.body.dataset.year === '2018');
    assert.match(await env(page), /cevennes/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('le passant : un lampadaire à détecteur s\'allume à son passage ; éteint, il hésite dans le noir', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2042');
  assert.ok(await nextUntil(page, '#parc'));
  await sphere(page, 'l2');
  for (let i = 0; i < 11; i++) await page.keyboard.press('ArrowDown');
  await page.click('.pv-inter[data-lampe="l2"]'); // détecteur
  await page.waitForSelector('.pv-lampe[data-lampe="l2"].is-presence', { timeout: 16000 });
  await page.click('.pv-inter[data-lampe="l2"]'); // éteint
  assert.match(await page.textContent('#parc-conseil'), /Attention/);
  await page.waitForSelector('#pv-passant.is-doute', { timeout: 16000, state: 'attached' });
  assert.doesNotMatch(await page.locator('[data-objectif="securite"]').getAttribute('class'), /is-ok/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('corridor : cliquer Bosquet, Rivière ou Berges répond toujours (choix, voisines, barrage, distance)', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2042');
  assert.ok(await nextUntil(page, '#parc'));
  const conseil = () => page.textContent('#parc-conseil');
  await page.click('.pv-zone[data-zone="A"]'); // sans passer par la sphère du corridor
  assert.equal(await page.locator('#parc').getAttribute('data-cible'), 'corridor');
  assert.ok(await page.locator('.pv-zone[data-zone="A"].is-choisie').isVisible());
  assert.ok(await page.locator('.pv-zone[data-zone="B"].is-voisine').isVisible());
  assert.match(await conseil(), /Bosquet choisi/);
  await page.click('.pv-zone[data-zone="B"]');
  assert.match(await conseil(), /recule.*lampadaire 1/);
  await page.click('.pv-zone[data-zone="A"]');
  await page.click('.pv-zone[data-zone="C"]');
  assert.match(await conseil(), /trop éloignés/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('la mission peut être passée (bouton ou Échap) : equilibreNuit ne change pas', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2042');
  assert.ok(await nextUntil(page, '#parc'));
  await page.keyboard.press('Enter'); // n'avance pas l'histoire derrière le jeu
  assert.ok(await page.locator('#parc').isVisible());
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#parc').isHidden());
  await page.evaluate(() => { document.querySelector('#parc-skip').click(); document.querySelector('#parc-done').click(); }); // clics en trop : sans effet
  assert.equal(await page.locator('body').getAttribute('data-equilibre-nuit'), '0');
  assert.match(await page.textContent('#log'), /Mission passée/);
  assert.ok(await nextUntil(page, '#travel'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('mise en scène : les insectes apparaissent avec la réplique, et disparaissent avec « Retour »', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2042');
  assert.match(await env(page), /^jour/);
  for (let i = 0; i < 20 && !/insectes/.test(await env(page)); i++) await page.click('#next');
  assert.match(await env(page), /insectes/);
  await page.click('#back');
  assert.doesNotMatch(await env(page), /insectes/);
  assert.ok(await page.locator('.env-pere').count() === 1, 'le père d\'Eli est dans la scène');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('2018 : fin de la partie Environnement, sans erreur', async () => {
  const { page, errors, ctx } = await open({ width: 1366, height: 768 }, '?scene=environnement-2018');
  for (let i = 0; i < 40 && await page.locator('#next').isEnabled(); i++) await page.click('#next');
  assert.equal(await page.locator('#next').textContent(), 'À suivre…');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('2018 a son ciel étoilé, ses Perséides et son astronome', async () => {
  const { page, errors, ctx } = await open({ width: 390, height: 844 }, '?scene=environnement-2018');
  assert.match(await page.locator('#decor').innerHTML(), /cevennes-2018/);
  assert.ok(await nextUntil(page, '[data-crowd="astronome"] .crowd-say'));
  assert.match(await env(page), /perseides/);
  assert.equal(await page.locator('#crowd .perso--astronome').getAttribute('data-pose'), 'observe');
  assert.deepEqual(errors, []);
  await ctx.close();
});
