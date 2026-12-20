// Fadenflug – Einstieg und Ablaufsteuerung.
import { initKopf, aktualisiereKopf } from './kopf.js';
import { $, setzeName } from './ui.js';
import { ladeSpiel, lies, neueReise, schreib, speichern, spiel, urlSchalterAnwenden } from './zustand.js';
import { vorladen } from './erkennung.js';
import * as install from './szenen/install.js';
import * as siegel from './szenen/siegel.js';
import * as begruessung from './szenen/begruessung.js';
import * as garn from './szenen/garn.js';
import * as labyrinth from './szenen/labyrinth.js';
import * as foto from './szenen/foto.js';
import * as flug from './szenen/flug.js';
import * as finale from './szenen/finale.js';
import * as nochmal from './szenen/nochmal.js';

const SZENEN = { install, siegel, begruessung, garn, labyrinth, foto, flug, finale, nochmal };
const REIHENFOLGE = ['siegel', 'begruessung', 'garn', 'labyrinth', 'foto', 'flug', 'finale', 'nochmal'];

urlSchalterAnwenden();
ladeSpiel();

export const istInstalliert = () =>
  navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

let aufraeumen = null;

function zeige(name) {
  const buehne = $('#buehne');
  aufraeumen?.();
  aufraeumen = null;
  buehne.innerHTML = '';
  buehne.dataset.szene = name;
  document.body.dataset.szene = name;
  const szene = document.createElement('div');
  szene.className = 'szene';
  buehne.append(szene);
  aufraeumen = SZENEN[name].zeige(szene, app) || null;
  window.scrollTo(0, 0);
  aktualisiereKopf();
  // Das Modell lädt schon während Garnrollen und Labyrinth im Hintergrund.
  if (['begruessung', 'garn', 'labyrinth', 'foto'].includes(name) && !spiel.geloest.foto) vorladen();
}

const app = {
  /** Zur nächsten Stufe wechseln (und speichern). */
  weiter(stufe) {
    if (REIHENFOLGE.includes(stufe)) {
      spiel.stufe = stufe;
      speichern();
    }
    zeige(stufe);
  },
  /** Noch eine Reise: direkt zu den Garnrollen, ohne Siegel. */
  neueReise() {
    neueReise('garn');
    zeige('garn');
  },
  ohneInstallation() {
    schreib('ohneInstallation', true);
    starte();
  },
  aktualisiereKopf,
};

function starte() {
  const willkommen = lies('willkommen');
  if (!istInstalliert() && !lies('ohneInstallation')) return zeige('install');
  // Ohne entschlüsselte Begrüßung beginnt alles am Siegel. Fehlt nur das
  // Kartenwort (z. B. Speicher geleert), fragt das Finale erneut danach.
  if (!willkommen?.name) {
    spiel.stufe = 'siegel';
    return zeige('siegel');
  }
  setzeName(willkommen.name);
  const stufe = REIHENFOLGE.includes(spiel.stufe) && spiel.stufe !== 'siegel' ? spiel.stufe : 'begruessung';
  zeige(stufe);
}

initKopf();
starte();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}
