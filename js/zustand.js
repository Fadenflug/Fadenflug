// Spielstand in localStorage (alle Zugriffe abgesichert) und URL-Schalter.

const PREFIX = 'fadenflug.';

export function lies(schluessel, standard = null) {
  try {
    const roh = localStorage.getItem(PREFIX + schluessel);
    return roh === null ? standard : JSON.parse(roh);
  } catch {
    return standard;
  }
}

export function schreib(schluessel, wert) {
  try {
    localStorage.setItem(PREFIX + schluessel, JSON.stringify(wert));
  } catch {
    /* Speicher voll oder gesperrt: Spiel läuft trotzdem weiter */
  }
}

export function loesche(schluessel) {
  try {
    localStorage.removeItem(PREFIX + schluessel);
  } catch {
    /* egal */
  }
}

export function allesLoeschen() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIX)) localStorage.removeItem(k);
  } catch {
    /* egal */
  }
}

const params = new URLSearchParams(location.search);

/** ?mock=1 ersetzt Bilderkennung (Dateiname entscheidet) und verkürzt das Flugspiel. ?mock=kaputt: Modell nicht verfügbar. */
export const MOCK = params.get('mock');

/** URL-Schalter einmalig anwenden und aus der Adresse entfernen. */
export function urlSchalterAnwenden() {
  let geaendert = false;
  if (params.has('reset')) {
    allesLoeschen();
    params.delete('reset');
    geaendert = true;
  }
  if (params.has('debug')) {
    schreib('debug', params.get('debug') !== '0');
    params.delete('debug');
    geaendert = true;
  }
  if (geaendert) {
    const rest = params.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  }
}

export const istDebug = () => lies('debug', false) === true;

const LEER = () => ({
  stufe: 'siegel',
  geloest: {},
  tipps: {},
  garn: { reihenfolge: null },
  foto: { gefunden: {}, fehl: {} },
  flug: { verloren: 0 },
  labyrinth: { saat: null, pfad: null },
});

/** Der eigentliche Spielstand als ein Objekt (nach urlSchalterAnwenden laden). */
export let spiel = LEER();

/** Neue Reise: Fortschritt zurücksetzen, Kartenwort und Name bleiben erhalten. */
export function neueReise(stufe = 'garn') {
  for (const k of Object.keys(spiel)) delete spiel[k];
  Object.assign(spiel, LEER(), { stufe });
  speichern();
  schreib('reisen', (lies('reisen', 1) || 1) + 1);
}

export function ladeSpiel() {
  spiel = Object.assign(LEER(), lies('spiel', {}));
  return spiel;
}

export function speichern() {
  schreib('spiel', spiel);
}
