// Fadenflug – End-to-End-Tests. Läuft mit dem Platzhalter-final.js
// (Kartenwort „TEST“, Name „Testperson“).
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const KARTENWORT = 'TEST';
// 4×4-PNG; im Mock entscheidet nur der Dateiname
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAEklEQVR4nGPUjw34z4AEyBAAACUXB3EAF07BAAAAAElFTkSuQmCC', 'base64');
const foto = (name) => ({ name, mimeType: 'image/png', buffer: PNG });

/** Sammelt Konsolenfehler (Netzfehler werden ignoriert). */
function fehlerWaechter(page) {
  const fehler = [];
  page.on('pageerror', (e) => fehler.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/Failed to load resource|net::|ERR_|tile\.openstreetmap|NetworkError|Load failed/i.test(t)) return;
    fehler.push(t);
  });
  return fehler;
}

async function bild(page, testInfo, name) {
  const ordner = `screenshots/${testInfo.project.name}-${page.viewportSize().width}`;
  mkdirSync(ordner, { recursive: true });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${ordner}/${name}.png`, fullPage: true, scale: 'css' });
}

/** Setzt localStorage, bevor die App startet. */
async function vorbereiten(page, werte) {
  await page.goto('robots.txt');
  await page.evaluate((w) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(w)) localStorage.setItem('fadenflug.' + k, JSON.stringify(v));
  }, werte);
}

const GRUNDSTAND = {
  ohneInstallation: true,
  kartenwort: KARTENWORT,
  willkommen: { name: 'Testperson', gruss: '' },
};
const stand = (stufe, extra = {}) => ({
  ...GRUNDSTAND,
  spiel: { stufe, geloest: {}, tipps: {}, garn: { reihenfolge: null }, foto: { gefunden: {}, fehl: {} }, flug: { verloren: 0 }, ...extra },
});

async function loeseGarn(page) {
  for (let ziel = 0; ziel < 6; ziel++) {
    const farben = await page.locator('.rolle').evaluateAll((els) => els.map((e) => Number(e.dataset.farbe)));
    const j = farben.indexOf(ziel);
    if (j !== ziel) {
      await page.locator('.rolle').nth(ziel).click();
      await page.locator('.rolle').nth(j).click();
    }
  }
}

/** Zieht den Faden per Zeiger entlang der Lösung (Test-Hook nur mit ?mock=1). */
async function zieheFaden(page) {
  const punkte = await page.evaluate(() => window.__fadenflugLabyrinth.loesungPunkte());
  await page.mouse.move(punkte[0].x, punkte[0].y);
  await page.mouse.down();
  for (const p of punkte.slice(1)) await page.mouse.move(p.x, p.y, { steps: 3 });
  await page.mouse.up();
}

async function ribbleAuf(page) {
  const anfasser = page.locator('.ribbel-anfasser');
  for (let i = 0; i < 80 && (await anfasser.count()); i++) {
    await anfasser.click({ force: true, timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(40);
  }
}

test('kompletter Durchlauf mit Screenshots', async ({ page }, testInfo) => {
  test.slow(); // WebKit unter WSL braucht für den ganzen Durchlauf deutlich länger
  const fehler = fehlerWaechter(page);
  await page.goto('./?mock=1');

  // Installations-Bildschirm
  await expect(page.getByRole('heading', { name: 'Bevor die Reise beginnt' })).toBeVisible();
  await bild(page, testInfo, '01-installation');
  await page.getByRole('button', { name: 'Ohne Installation weiterspielen' }).click();

  // Siegel: erst falsch, dann richtig
  await expect(page.getByRole('heading', { name: 'Ein versiegelter Brief' })).toBeVisible();
  await expect(page.locator('#kartenwort')).toHaveAttribute('autocapitalize', 'off');
  await expect(page.locator('#kartenwort')).toHaveAttribute('placeholder', 'Die Wörter von deiner Karte');
  await expect(page.locator('#kartenwort-notiz')).toContainText('Der Reihe nach');
  await bild(page, testInfo, '02-siegel');
  await page.locator('#kartenwort').fill('Mantel Ziegel Wolke');
  await page.getByRole('button', { name: 'Siegel brechen' }).click();
  await expect(page.locator('#siegel-meldung')).toContainText('Das Siegel hält');
  await bild(page, testInfo, '03-siegel-falsch');
  await page.locator('#kartenwort').fill('test');
  await page.getByRole('button', { name: 'Siegel brechen' }).click();

  // Testwort: erst der Hinweis auf die Probereise, noch nichts gespeichert
  await expect(page.getByRole('heading', { name: 'Eine Probereise' })).toBeVisible();
  await expect(page.locator('#siegel-form')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('fadenflug.kartenwort'))).toBeNull();
  await page.waitForTimeout(500); // Einblenden abwarten, damit der Screenshot den Hinweis zeigt
  await bild(page, testInfo, '03b-probereise');
  await page.getByRole('button', { name: 'Probereise starten' }).click();

  // Begrüßung
  await expect(page.getByRole('heading', { name: /Testperson/ })).toBeVisible();
  await bild(page, testInfo, '04-begruessung');
  expect(await page.evaluate(() => localStorage.getItem('fadenflug.kartenwort'))).toContain('test');
  await page.getByRole('button', { name: 'Ich folge dem Faden' }).click();

  // Aufgabe 1: Garnrollen
  await expect(page.getByRole('heading', { name: 'Die Farbenlehre' })).toBeVisible();
  await page.getByRole('button', { name: 'Tipp anzeigen' }).click();
  await page.getByRole('button', { name: 'Noch ein Tipp' }).click();
  await expect(page.locator('.tipp')).toHaveCount(2);
  await expect(page.locator('.tipps-ende')).toHaveText('Mehr weiß selbst der Drache nicht.');
  await expect(page.getByRole('button', { name: 'Noch ein Tipp' })).toHaveCount(0);
  await bild(page, testInfo, '05-garn');
  await loeseGarn(page);
  await expect(page.locator('.etikett')).toHaveAttribute('aria-label', 'MASCHE');
  await bild(page, testInfo, '06-garn-geloest');
  await page.getByRole('button', { name: 'Weiter' }).click();

  // Aufgabe 2: Labyrinth – Faden mit dem Finger ziehen
  await expect(page.getByRole('heading', { name: 'Der Irrgarten' })).toBeVisible();
  await bild(page, testInfo, '07a-labyrinth');
  await zieheFaden(page);
  await expect(page.locator('.etikett')).toHaveAttribute('aria-label', 'NADELÖHR');
  await bild(page, testInfo, '07b-labyrinth-geloest');
  await page.getByRole('button', { name: 'Weiter' }).click();

  // Aufgabe 3: Fotojagd (Mock)
  await expect(page.getByRole('heading', { name: 'Die Fotojagd' })).toBeVisible();
  await expect(page.locator('#modell-status')).toContainText('Das Drachenauge ist wach.');
  const patch = (id) => page.locator(`.patch[data-motiv="${id}"]`);
  await patch('baum').locator('input[type=file]').setInputFiles(foto('nix.png'));
  await expect(patch('baum').locator('.meldung')).toContainText('einen Weihnachtsbaum erkennt es nicht');
  await bild(page, testInfo, '07-foto-nicht-erkannt');
  await patch('baum').locator('input[type=file]').setInputFiles(foto('baum.png'));
  await expect(patch('baum')).toHaveClass(/gefunden/);
  await patch('kirche').locator('input[type=file]').setInputFiles(foto('kirche.jpg'));
  await expect(patch('kirche')).toHaveClass(/gefunden/);
  await bild(page, testInfo, '08-foto-zwei');
  await patch('bogen').locator('input[type=file]').setInputFiles(foto('bogen.png'));
  await expect(page.locator('.etikett')).toHaveAttribute('aria-label', 'LICHTERGLANZ');
  await bild(page, testInfo, '09-foto-geloest');
  await page.getByRole('button', { name: 'Weiter' }).click();

  // Aufgabe 4: Flugspiel (Mock: Ziel nach 1 Knopf)
  await expect(page.getByRole('heading', { name: 'Der Fadenflug' })).toBeVisible();
  await expect(page.locator('.legende-gut svg')).toHaveCount(2);
  await expect(page.locator('.legende-schlecht svg')).toHaveCount(3);
  await bild(page, testInfo, '10-flug-start');
  await page.getByRole('button', { name: 'Abheben!' }).click();
  await expect(page.locator('.spielfeld')).toBeVisible();
  await expect(page.locator('.countdown')).toBeVisible();
  await page.waitForTimeout(2400);
  await expect(page.locator('.spiel-hud .leben svg')).toHaveCount(3);
  await page.screenshot({ path: `screenshots/${testInfo.project.name}-390/11-flug-spiel.png` });
  await expect(page.locator('.etikett')).toHaveAttribute('aria-label', 'DRACHENFLUG', { timeout: 30_000 });
  await expect(page.locator('.spielfeld')).toHaveCount(0);
  await bild(page, testInfo, '12-flug-geloest');
  await page.getByRole('button', { name: 'Weiter' }).click();

  // Finale
  await expect(page.getByRole('heading', { name: 'Der Moment ist gekommen …' })).toBeVisible();
  await bild(page, testInfo, '13-finale-intro');
  await page.getByRole('button', { name: 'Den Hort betreten' }).click();
  await expect(page.locator('.strick')).toBeVisible();
  await bild(page, testInfo, '14-finale-strick');
  await ribbleAuf(page);
  await expect(page.locator('.adresse')).toHaveText('Platzhalterweg 1, 00000 Musterstadt');
  await expect(page.locator('.stelle')).toHaveText('Hinter dem Platzhalter');
  await expect(page.locator('.leaflet-container')).toBeVisible();
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap-Mitwirkende');
  await expect(page.getByRole('link', { name: 'In Karten öffnen' })).toHaveAttribute('href', /maps\.apple\.com\/\?ll=51\.1657,10\.4515&q=Platzhalterweg/);
  await expect(page.locator('#extra-urkunde img')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#extra-wallpaper img')).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1500);
  await bild(page, testInfo, '15-finale-schatzkarte');

  // Urkunde als Ansicht zum Gedrückthalten (headless: kein Teilen-Dialog)
  await page.evaluate(() => {
    navigator.canShare = () => false;
  });
  await page.locator('#extra-urkunde').click();
  await expect(page.locator('.bildansicht img')).toBeVisible();
  await bild(page, testInfo, '16-urkunde');
  const groesse = await page.locator('.bildansicht img').evaluate((i) => [i.naturalWidth, i.naturalHeight]);
  expect(groesse).toEqual([1240, 1754]);
  await page.getByRole('button', { name: 'Schließen' }).click();
  await page.locator('#extra-wallpaper').click();
  const wp = await page.locator('.bildansicht img').evaluate(async (i) => {
    await i.decode();
    return [i.naturalWidth, i.naturalHeight];
  });
  expect(wp).toEqual([1290, 2796]);
  await page.getByRole('button', { name: 'Schließen' }).click();

  // Kopf: Stickrahmen voll
  await expect(page.locator('#stickrahmen')).toHaveAttribute('aria-label', /4 von 4/);
  expect(fehler).toEqual([]);
});

test('Finale: Kartenwort fehlt → Rückfrage', async ({ page }, testInfo) => {
  const fehler = fehlerWaechter(page);
  const s = stand('finale', { geloest: { garn: true, labyrinth: true, foto: true, flug: true } });
  delete s.kartenwort;
  await vorbereiten(page, s);
  await page.goto('./?mock=1');
  await page.getByRole('button', { name: 'Den Hort betreten' }).click();
  await expect(page.getByRole('heading', { name: 'Hast du deine Karte noch zur Hand?' })).toBeVisible();
  await bild(page, testInfo, '20-finale-rueckfrage');
  await page.locator('#kartenwort-finale').fill('falsch falsch');
  await page.locator('#karte-form button').click();
  await expect(page.locator('#hort-meldung')).toContainText('Das Tor bleibt verschlossen');
  await page.locator('#kartenwort-finale').fill('Te-st');
  await page.locator('#karte-form button').click();
  await expect(page.locator('.strick')).toBeVisible();
  await ribbleAuf(page);
  await expect(page.locator('.adresse')).toContainText('Platzhalterweg');
  expect(await page.evaluate(() => localStorage.getItem('fadenflug.kartenwort'))).toBe('"Te-st"');
  // Nach Neustart ist der Hort direkt offen
  await page.reload();
  await expect(page.locator('.adresse')).toContainText('Platzhalterweg');
  expect(fehler).toEqual([]);
});

test('Reise erneut antreten: ohne Siegel, Fortschritt zurückgesetzt', async ({ page }, testInfo) => {
  const fehler = fehlerWaechter(page);
  await vorbereiten(page, stand('finale', {
    geloest: { garn: true, labyrinth: true, foto: true, flug: true },
    tipps: { garn: 2 },
    garn: { reihenfolge: [0, 1, 2, 3, 4, 5] },
    foto: { gefunden: { baum: true, kirche: true, bogen: true }, fehl: {} },
    finale: { aufgeribbelt: true },
  }));
  await page.goto('./?mock=1');
  const knopf = page.getByRole('button', { name: 'Reise erneut antreten' });
  await expect(knopf).toBeVisible({ timeout: 20_000 });
  await knopf.click();
  await expect(page.getByRole('heading', { name: 'Noch einmal, Testperson? Wirklich?' })).toBeVisible();
  await expect(page.locator('.gruss')).toContainText('2. Reise');
  await page.waitForTimeout(2000);
  await bild(page, testInfo, '17-nochmal');
  // „Doch lieber zurück“ führt zurück in den offenen Hort
  await page.getByRole('button', { name: /Doch lieber zurück/ }).click();
  await expect(page.locator('.adresse')).toContainText('Platzhalterweg');
  await page.getByRole('button', { name: 'Reise erneut antreten' }).click();
  await page.getByRole('button', { name: "Los geht's!" }).click();
  // direkt zu den Garnrollen – kein Siegel, Fortschritt leer, neu gemischt
  await expect(page.getByRole('heading', { name: 'Die Farbenlehre' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tipp anzeigen' })).toBeVisible();
  await expect(page.locator('#stickrahmen')).toHaveAttribute('aria-label', /0 von 4/);
  const reihe = await page.locator('.rolle').evaluateAll((els) => els.map((e) => e.dataset.farbe).join(''));
  expect(reihe).not.toBe('012345');
  const gespeichert = await page.evaluate(() => ({
    kartenwort: localStorage.getItem('fadenflug.kartenwort'),
    willkommen: JSON.parse(localStorage.getItem('fadenflug.willkommen')),
    spiel: JSON.parse(localStorage.getItem('fadenflug.spiel')),
    reisen: localStorage.getItem('fadenflug.reisen'),
  }));
  expect(gespeichert.kartenwort).toBe(JSON.stringify(KARTENWORT));
  expect(gespeichert.willkommen.name).toBe('Testperson');
  expect(gespeichert.spiel.stufe).toBe('garn');
  expect(gespeichert.spiel.geloest).toEqual({});
  expect(gespeichert.spiel.finale).toBeUndefined();
  expect(gespeichert.reisen).toBe('2');
  // Neustart der App bleibt bei der neuen Reise
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Die Farbenlehre' })).toBeVisible();
  expect(fehler).toEqual([]);
});

test('Absturzschutz: Marke beim Start → Ehrenwort-Weg', async ({ page }, testInfo) => {
  const fehler = fehlerWaechter(page);
  await vorbereiten(page, { ...stand('foto', { geloest: { garn: true, labyrinth: true } }), absturz: 'laden' });
  await page.goto('./?mock=1');
  await expect(page.locator('#modell-status')).toContainText('eingeschlafen');
  await expect(page.getByRole('button', { name: 'Nochmal versuchen' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ehrenwort!' })).toHaveCount(3);
  await bild(page, testInfo, '21-absturzschutz');
  // Marke bleibt, bis jemand „Nochmal versuchen“ drückt
  expect(await page.evaluate(() => localStorage.getItem('fadenflug.absturz'))).toBe('"laden"');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Ehrenwort!' }).first().click();
  await expect(page.locator('.etikett')).toHaveAttribute('aria-label', 'LICHTERGLANZ');
  expect(fehler).toEqual([]);
});

test('Absturzschutz: „Nochmal versuchen“ lädt das Modell', async ({ page }) => {
  await vorbereiten(page, { ...stand('foto', { geloest: { garn: true, labyrinth: true } }), absturz: 'erkennen' });
  await page.goto('./?mock=1');
  await page.getByRole('button', { name: 'Nochmal versuchen' }).click();
  await expect(page.locator('#modell-status')).toContainText('Das Drachenauge ist wach.');
  await expect(page.locator('.patch input[type=file]')).toHaveCount(3);
  expect(await page.evaluate(() => localStorage.getItem('fadenflug.absturz'))).toBeNull();
});

test('Modell nicht verfügbar → Ehrenwort', async ({ page }, testInfo) => {
  await vorbereiten(page, stand('foto', { geloest: { garn: true, labyrinth: true } }));
  await page.goto('./?mock=kaputt');
  await expect(page.locator('#modell-status')).toContainText('nicht aufwachen');
  await expect(page.getByRole('button', { name: 'Ehrenwort!' })).toHaveCount(3);
  await bild(page, testInfo, '22-modell-fehlt');
});

test('Drei Fehlversuche → frecher Notknopf, Debug zeigt Top-5', async ({ page }, testInfo) => {
  await vorbereiten(page, { ...stand('foto', { geloest: { garn: true, labyrinth: true } }), debug: true });
  await page.goto('./?mock=1');
  const kirche = page.locator('.patch[data-motiv="kirche"]');
  await kirche.locator('input[type=file]').setInputFiles(foto('nix.png'));
  await expect(kirche.locator('.meldung')).toContainText('Kirche');
  await expect(kirche.locator('.debug-ausgabe')).toBeVisible();
  const zeilen = await kirche.locator('.debug-ausgabe').innerText();
  expect(zeilen.split('\n').filter((z) => z.includes('%  ')).length).toBe(5);
  await expect(kirche.getByRole('button', { name: /Natürlich ist das eine Kirche/ })).toHaveCount(0);
  const fehl = () => page.evaluate(() => JSON.parse(localStorage.getItem('fadenflug.spiel')).foto.fehl.kirche || 0);
  await expect.poll(fehl).toBe(1);
  await kirche.locator('input[type=file]').setInputFiles(foto('nix2.png'));
  await expect.poll(fehl).toBe(2);
  await expect(kirche.getByRole('button', { name: /Natürlich ist das eine Kirche/ })).toHaveCount(0);
  await kirche.locator('input[type=file]').setInputFiles(foto('nix3.png'));
  await expect(kirche.getByRole('button', { name: /Natürlich ist das eine Kirche/ })).toBeVisible();
  await expect(page.locator('.debug-marke')).toBeVisible();
  await bild(page, testInfo, '23-notknopf-debug');
  await kirche.getByRole('button', { name: /Natürlich ist das eine Kirche/ }).click();
  await expect(kirche).toHaveClass(/gefunden/);
});

test('Probereise: „Zurück zum Siegel“ speichert nichts und leert das Feld', async ({ page }) => {
  await vorbereiten(page, { ohneInstallation: true });
  await page.goto('./?mock=1');
  await page.locator('#kartenwort').fill('Test');
  await page.getByRole('button', { name: 'Siegel brechen' }).click();
  await expect(page.getByRole('heading', { name: 'Eine Probereise' })).toBeVisible();
  await page.getByRole('button', { name: 'Zurück zum Siegel' }).click();
  await expect(page.getByRole('heading', { name: 'Eine Probereise' })).toBeHidden();
  await expect(page.locator('#kartenwort')).toBeVisible();
  await expect(page.locator('#kartenwort')).toHaveValue('');
  await expect(page.locator('#kartenwort')).toBeFocused();
  await expect(page.getByRole('button', { name: 'Siegel brechen' })).toBeEnabled();
  expect(await page.evaluate(() => [localStorage.getItem('fadenflug.kartenwort'), localStorage.getItem('fadenflug.willkommen')])).toEqual([null, null]);
  // Danach geht es ganz normal weiter
  await page.locator('#kartenwort').fill('TEST');
  await page.getByRole('button', { name: 'Siegel brechen' }).click();
  await page.getByRole('button', { name: 'Probereise starten' }).click();
  await expect(page.getByRole('heading', { name: /Testperson/ })).toBeVisible();
});

test('Labyrinth: Wände halten, Faden zurückziehen, Fortschritt bleibt', async ({ page }) => {
  await vorbereiten(page, stand('labyrinth', { geloest: { garn: true } }));
  await page.goto('./?mock=1');
  await expect(page.getByRole('heading', { name: 'Der Irrgarten' })).toBeVisible();
  const L = () => page.evaluate(() => ({ pfad: window.__fadenflugLabyrinth.pfad, loesung: window.__fadenflugLabyrinth.loesung() }));
  const { sp, ziel } = await page.evaluate(() => ({ sp: window.__fadenflugLabyrinth.spalten, ziel: window.__fadenflugLabyrinth.ziel }));
  const richtung = (a, b) => (b === a + 1 ? 'o' : b === a - 1 ? 'w' : b === a + sp ? 's' : 'n');
  const taste = (a, b) => ({ o: 'ArrowRight', w: 'ArrowLeft', s: 'ArrowDown', n: 'ArrowUp' })[richtung(a, b)];
  // flach: breiter als hoch
  const box = await page.locator('.labyrinth').boundingBox();
  expect(box.height).toBeLessThan(box.width * 1.1);
  await expect(page.locator('.labyrinth')).toHaveCSS('touch-action', 'none');
  // Durch eine Wand geht es nicht: Start ist oben links, nach links/oben ist Rand
  await page.locator('.labyrinth').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  expect((await L()).pfad).toEqual([0]);
  // Antippen abseits des Fadenendes bewegt nichts
  const zielPunkt = await page.evaluate((z) => window.__fadenflugLabyrinth.punkt(z), ziel);
  await page.mouse.click(zielPunkt.x, zielPunkt.y);
  expect((await L()).pfad).toEqual([0]);
  await expect(page.locator('#labyrinth-hinweis')).toContainText('Ende');
  const { loesung } = await L();
  expect(loesung.length).toBeGreaterThan(20); // schwer genug
  const punkt = (i) => page.evaluate((i) => window.__fadenflugLabyrinth.punkt(i), i);
  // Vom Ende aus 6 Felder entlang der Lösung ziehen
  let p = await punkt(loesung[0]);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) {
    p = await punkt(loesung[i]);
    await page.mouse.move(p.x, p.y, { steps: 3 });
  }
  await page.mouse.up();
  expect((await L()).pfad).toEqual(loesung.slice(0, 7));
  // Eine frühere Stelle des Fadens berühren oder darüberwischen setzt NICHT zurück
  p = await punkt(loesung[1]);
  await page.mouse.click(p.x, p.y);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  const p2 = await punkt(loesung[2]);
  await page.mouse.move(p2.x, p2.y, { steps: 3 });
  await page.mouse.up();
  expect((await L()).pfad).toEqual(loesung.slice(0, 7));
  // Vom Ende aus zurückziehen wickelt den Faden auf
  p = await punkt(loesung[6]);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  for (let i = 5; i >= 3; i--) {
    p = await punkt(loesung[i]);
    await page.mouse.move(p.x, p.y, { steps: 3 });
  }
  await page.mouse.up();
  expect((await L()).pfad).toEqual(loesung.slice(0, 4));
  // Pfeiltasten: ein Schritt zurück
  await page.locator('.labyrinth').focus();
  await page.keyboard.press(taste(loesung[3], loesung[2]));
  expect((await L()).pfad).toEqual(loesung.slice(0, 3));
  // Nach Neustart: gleiches Labyrinth, gleicher Faden
  await page.reload();
  expect((await L()).pfad).toEqual(loesung.slice(0, 3));
  expect((await L()).loesung).toEqual(loesung);
  // Rest der Lösung → gelöst, danach wieder normal scrollbar
  await page.locator('.labyrinth').focus();
  for (let i = 3; i < loesung.length; i++) await page.keyboard.press(taste(loesung[i - 1], loesung[i]));
  await expect(page.locator('.etikett')).toHaveAttribute('aria-label', 'NADELÖHR');
  await expect(page.locator('#stickrahmen')).toHaveAttribute('aria-label', /2 von 4/);
  await expect(page.locator('.labyrinth')).toHaveCSS('touch-action', 'auto');
});

test('Fotojagd: Weihnachtsbaum zählt nicht als Schwibbogen', async ({ page }) => {
  await vorbereiten(page, { ...stand('foto', { geloest: { garn: true, labyrinth: true } }), debug: true });
  await page.goto('./?mock=1');
  const bogen = page.locator('.patch[data-motiv="bogen"]');
  await bogen.locator('input[type=file]').setInputFiles(foto('baum.png'));
  await expect(bogen.locator('.meldung')).toContainText('Schwibbogen');
  await expect(bogen).not.toHaveClass(/gefunden/);
  await expect(bogen.locator('.debug-ausgabe')).toContainText('Stärkstes anderes Motiv: Ein Weihnachtsbaum');
  await bogen.locator('input[type=file]').setInputFiles(foto('bogen.png'));
  await expect(bogen).toHaveClass(/gefunden/);
});

test('Garnrollen: genau andersherum → Hinweis; Start nie sortiert', async ({ page }) => {
  await vorbereiten(page, stand('garn', { garn: { reihenfolge: [5, 4, 3, 2, 0, 1] } }));
  await page.goto('./?mock=1');
  await page.locator('.rolle').nth(4).click();
  await page.locator('.rolle').nth(5).click();
  await expect(page.locator('#rollen-hinweis')).toHaveText('Fast! Genau andersherum 😉');
  // frische Mischung: nie sortiert, nie umgekehrt
  for (let i = 0; i < 5; i++) {
    await vorbereiten(page, stand('garn'));
    await page.goto('./?mock=1');
    const r = await page.locator('.rolle').evaluateAll((els) => els.map((e) => e.dataset.farbe).join(''));
    expect(r).not.toBe('012345');
    expect(r).not.toBe('543210');
  }
  // alle sechs Rollen in einer Reihe
  const ys = await page.locator('.rolle').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(ys).size).toBe(1);
});

test('Verstecktes Menü: 7× schnell tippen, Debug, Zurücksetzen', async ({ page }, testInfo) => {
  await vorbereiten(page, stand('garn'));
  await page.goto('./?mock=1');
  const rahmen = page.locator('#stickrahmen');
  // langsam tippen öffnet nichts
  for (let i = 0; i < 7; i++) {
    await rahmen.click();
    await page.waitForTimeout(550);
  }
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // schnell tippen
  for (let i = 0; i < 7; i++) await rahmen.click({ delay: 10 });
  await expect(page.getByRole('dialog', { name: 'Werkstatt des Drachen' })).toBeVisible();
  await bild(page, testInfo, '24-menue');
  await page.getByRole('button', { name: 'Debug einschalten' }).click();
  await page.waitForLoadState();
  await expect(page.locator('body')).toHaveClass(/debug/);
  for (let i = 0; i < 7; i++) await rahmen.click({ delay: 10 });
  await page.getByRole('button', { name: 'Alles zurücksetzen' }).click();
  await expect(page.getByRole('button', { name: 'Wirklich alles löschen?' })).toBeVisible();
  await page.getByRole('button', { name: 'Wirklich alles löschen?' }).click();
  await expect(page.getByRole('heading', { name: 'Bevor die Reise beginnt' })).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('fadenflug.')))).toEqual([]);
});

test('?reset löscht alles, ?debug schaltet Debug ein', async ({ page }) => {
  await vorbereiten(page, stand('foto', { geloest: { garn: true, labyrinth: true } }));
  await page.goto('./?debug&mock=1');
  await expect(page.locator('body')).toHaveClass(/debug/);
  await expect(page).toHaveURL(/\?mock=1$/);
  await page.goto('./?reset');
  await expect(page.getByRole('heading', { name: 'Bevor die Reise beginnt' })).toBeVisible();
  await expect(page).not.toHaveURL(/reset/);
  expect(await page.evaluate(() => localStorage.getItem('fadenflug.spiel'))).toBeNull();
});

test('Flugspiel: Leben verlieren, Spiel wird leichter', async ({ page }) => {
  await vorbereiten(page, stand('flug', { geloest: { garn: true, labyrinth: true, foto: true } }));
  await page.goto('./');
  await page.getByRole('button', { name: 'Abheben!' }).click();
  await expect(page.locator('.spielfeld')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__fadenflugSpiel.modus), { timeout: 10000 }).toBe('spiel');
  // Pause beim Verlassen
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await page.evaluate(() => window.__fadenflugSpiel.modus)).toBe('pause');
  await expect(page.locator('.spiel-mitte')).toContainText('Pause');
});

test('Flugspiel: volle Schwierigkeit ist schaffbar (Autopilot folgt der freien Gasse)', async ({ page }) => {
  test.slow();
  await vorbereiten(page, stand('flug', { geloest: { garn: true, labyrinth: true, foto: true } }));
  await page.goto('./?autopilot');
  await page.getByRole('button', { name: 'Abheben!' }).click();
  await expect(page.locator('.spielfeld')).toBeVisible();
  let stand_ = { modus: 'countdown', leben: 3, zeit: 0, knoepfe: 0 };
  const beginn = Date.now();
  while (Date.now() - beginn < 200_000) {
    stand_ = await page.evaluate(() => {
      const s = window.__fadenflugSpiel;
      return s ? { modus: s.modus, leben: s.leben, zeit: s.zeit, knoepfe: s.knoepfe } : { modus: 'fertig', leben: 3, zeit: 99, knoepfe: 99 };
    });
    expect(stand_.leben, `Treffer nach ${stand_.zeit?.toFixed(1)} s Spielzeit`).toBe(3);
    if (stand_.modus === 'gewonnen' || stand_.modus === 'fertig' || stand_.zeit > 25) break;
    await page.waitForTimeout(250);
  }
  // mindestens 25 s Spielzeit ohne einen einzigen Treffer – oder gewonnen
  expect(stand_.zeit > 25 || stand_.modus === 'gewonnen' || stand_.modus === 'fertig').toBe(true);
});

test('Flugspiel: ohne Lenken gibt es schnell Treffer (es ist schwer)', async ({ page }) => {
  test.slow();
  await vorbereiten(page, stand('flug', { geloest: { garn: true, labyrinth: true, foto: true } }));
  await page.goto('./');
  await page.getByRole('button', { name: 'Abheben!' }).click();
  await expect.poll(() => page.evaluate(() => window.__fadenflugSpiel?.leben ?? 3), { timeout: 150_000 }).toBeLessThan(3);
});

test('360 px: kein horizontales Überlaufen', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const faelle = [
    ['install', {}],
    ['siegel', { ohneInstallation: true }],
    ['begruessung', stand('begruessung')],
    ['garn', stand('garn')],
    ['labyrinth', stand('labyrinth', { geloest: { garn: true } })],
    ['flug', stand('flug', { geloest: { garn: true, labyrinth: true, foto: true } })],
    ['foto', stand('foto', { geloest: { garn: true, labyrinth: true }, foto: { gefunden: { baum: true }, fehl: { kirche: 2 } } })],
    ['finale', stand('finale', { geloest: { garn: true, labyrinth: true, foto: true, flug: true }, finale: { aufgeribbelt: true } })],
    ['nochmal', stand('nochmal', { geloest: { garn: true, labyrinth: true, foto: true, flug: true } })],
  ];
  for (const [name, werte] of faelle) {
    await vorbereiten(page, werte);
    await page.goto('./?mock=1');
    await page.waitForTimeout(700);
    if (name === 'finale') await expect(page.locator('#extra-urkunde img')).toBeVisible({ timeout: 20_000 });
    const breite = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(breite, name).toBeLessThanOrEqual(360);
    await bild(page, testInfo, `30-${name}`);
  }
});

test('PWA: Manifest, Icons, Service-Worker-Version', async ({ page, request }) => {
  await page.goto('./');
  const manifest = await (await request.get('manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBe('./');
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
  expect((await request.get('img/apple-touch-icon.png')).ok()).toBe(true);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  expect((await request.get('robots.txt')).ok()).toBe(true);
  execFileSync(process.execPath, ['tools/version.mjs', '--pruefen']);
});

test.describe('Service Worker', () => {
  test.use({ serviceWorkers: 'allow' });
  test('registriert sich und cacht die App-Shell', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'SW-Test nur in Chromium');
    await page.goto('./');
    await page.evaluate(() => navigator.serviceWorker.ready);
    const anzahl = await page.evaluate(async () => {
      const namen = await caches.keys();
      const c = await caches.open(namen.find((n) => n.startsWith('fadenflug-')));
      return (await c.keys()).length;
    });
    expect(anzahl).toBeGreaterThan(30);
  });
});
