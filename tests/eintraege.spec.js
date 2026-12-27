// final.js mit zwei Einträgen: „echt“ und „test“ (TEST).
// Hier nur mit Platzhalterdaten – „Probeperson“ spielt den echten Eintrag.
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { copyFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const TEST_FLAGS = ['--name', 'Testperson', '--adresse', 'Platzhalterweg 1, 00000 Musterstadt', '--stelle', 'Hinter dem Platzhalter',
  '--lat', '51.1657', '--lon', '10.4515', '--kartenwort', 'TEST'];
const PROBE_FLAGS = ['--art', 'echt', '--name', 'Probeperson', '--adresse', 'Probeweg 2, 00000 Musterstadt', '--stelle', 'Im Probeschrank',
  '--lat', '50.1', '--lon', '9.9', '--kartenwort', 'Probe Wort Anders'];
const skript = (datei, ...args) => execFileSync(process.execPath, ['tools/verschluesseln.mjs', '--datei', datei, ...args], { encoding: 'utf8' });
const lade = (datei) => import(pathToFileURL(datei).href + '?t=' + Math.random());

/** final.js mit echtem (Probe-)Eintrag und Testeintrag, einmal pro Lauf erzeugt. */
function beideEintraege(testInfo) {
  const datei = testInfo.outputPath('final-beide.js');
  copyFileSync('final.js', datei);
  skript(datei, ...PROBE_FLAGS);
  return datei;
}

test.describe('Skript', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Node-Test, ein Browser genügt');

  test('ersetzt nur den eigenen Eintrag, entfernt Test auf Wunsch', async ({}, testInfo) => {
    const { entschluesseleEines } = await import('../lib/schatz.js');
    const { CONFIG } = await import('../config.js');
    const cw = Object.values(CONFIG.codewoerter);
    const datei = testInfo.outputPath('final.js');
    copyFileSync('final.js', datei);

    // Repo-final.js enthält den Testeintrag
    expect((await lade(datei)).EINTRAEGE.map((e) => e.art)).toContain('test');

    // echten Eintrag hinzufügen → echt zuerst, Test bleibt
    skript(datei, ...PROBE_FLAGS);
    let m = await lade(datei);
    expect(m.EINTRAEGE.map((e) => e.art)).toEqual(['echt', 'test']);
    const echtVorher = JSON.stringify(m.EINTRAEGE[0]);
    expect((await entschluesseleEines(m.WILLKOMMEN, ['probe wort anders'])).name).toBe('Probeperson');
    expect((await entschluesseleEines(m.FINAL, [...cw, 'PROBE-WORT-ANDERS'])).adresse).toBe('Probeweg 2, 00000 Musterstadt');
    expect((await entschluesseleEines(m.WILLKOMMEN, ['test'])).name).toBe('Testperson');
    await expect(entschluesseleEines(m.WILLKOMMEN, ['Mantel Ziegel Wolke'])).rejects.toThrow();

    // Testeintrag neu erzeugen → echter Eintrag bleibt unverändert
    skript(datei, ...TEST_FLAGS);
    m = await lade(datei);
    expect(JSON.stringify(m.EINTRAEGE[0])).toBe(echtVorher);
    expect((await entschluesseleEines(m.FINAL, [...cw, 'test'])).adresse).toBe('Platzhalterweg 1, 00000 Musterstadt');

    // Test entfernen → nur noch echt; nächster echter Lauf bringt Test zurück
    skript(datei, '--test-entfernen');
    expect((await lade(datei)).EINTRAEGE.map((e) => e.art)).toEqual(['echt']);
    await expect(entschluesseleEines((await lade(datei)).WILLKOMMEN, ['test'])).rejects.toThrow();
    const ausgabe = skript(datei, ...PROBE_FLAGS);
    expect(ausgabe).toContain('Testeintrag (TEST) neu erzeugt');
    expect((await lade(datei)).EINTRAEGE.map((e) => e.art)).toEqual(['echt', 'test']);
  });

  test('Repo-final.js: Testeintrag passt zu den aktuellen Codewörtern', async () => {
    const { entschluesseleEines } = await import('../lib/schatz.js');
    const { CONFIG } = await import('../config.js');
    const m = await lade(process.cwd() + '/final.js');
    const f = await entschluesseleEines(m.FINAL, [...Object.values(CONFIG.codewoerter), 'TEST']);
    expect(f.adresse).toBe('Platzhalterweg 1, 00000 Musterstadt');
  });
});

test('App: echte Wörter und TEST öffnen jeweils ihren Eintrag, nur TEST mit Probe-Hinweis', async ({ page }, testInfo) => {
  const inhalt = readFileSync(beideEintraege(testInfo), 'utf8');
  await page.route('**/final.js', (r) => r.fulfill({ contentType: 'text/javascript', body: inhalt }));
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));

  for (const [wort, name] of [
    ['Probe Wort Anders', 'Probeperson'],
    ['test', 'Testperson'],
  ]) {
    await page.goto('robots.txt');
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('fadenflug.ohneInstallation', 'true');
    });
    await page.goto('./?mock=1');
    await page.locator('#kartenwort').fill('Falsche Wörter hier');
    await page.getByRole('button', { name: 'Siegel brechen' }).click();
    await expect(page.locator('#siegel-meldung')).toContainText('Das Siegel hält');
    await page.locator('#kartenwort').fill(wort);
    await page.getByRole('button', { name: 'Siegel brechen' }).click();
    if (name === 'Testperson') await page.getByRole('button', { name: 'Probereise starten' }).click();
    await expect(page.getByRole('heading', { name: new RegExp(name) })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Eine Probereise' })).toHaveCount(0);
  }

  // Finale mit echtem Eintrag (Rückfrage nach den Wörtern)
  await page.goto('robots.txt');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('fadenflug.ohneInstallation', 'true');
    localStorage.setItem('fadenflug.willkommen', JSON.stringify({ name: 'Probeperson', gruss: '' }));
    localStorage.setItem('fadenflug.spiel', JSON.stringify({ stufe: 'finale', geloest: { garn: true, labyrinth: true, foto: true, flug: true }, tipps: {}, garn: {}, foto: { gefunden: {}, fehl: {} }, flug: {}, finale: { aufgeribbelt: true } }));
  });
  await page.goto('./?mock=1');
  // aufgeribbelt + kein gespeichertes Kartenwort → Rückfrage erscheint direkt
  await page.locator('#kartenwort-finale').fill('probe-wort-anders');
  await page.locator('#karte-form button').click();
  await expect(page.locator('.adresse')).toHaveText('Probeweg 2, 00000 Musterstadt');
  expect(fehler).toEqual([]);
});
