// Verschlüsselung des Verstecks: PBKDF2 (SHA-256) → AES-GCM.
// Läuft im Browser und in Node ≥ 18 (ohne Abhängigkeiten).

export const ITERATIONEN = 600000;

const webcrypto = globalThis.crypto?.subtle
  ? globalThis.crypto
  : (await import('node:crypto')).webcrypto;

/**
 * Normalisiert einen Teil des Schlüssels: trimmen, Großbuchstaben,
 * Umlaute ausschreiben, Leerzeichen und Bindestriche entfernen.
 * „zimt stern“, „Zimtstern“ und „ZIMT-STERN“ ergeben dasselbe.
 */
export function normalisiere(teil) {
  return String(teil ?? '')
    .normalize('NFC')
    .trim()
    .toUpperCase()
    .replace(/Ä/g, 'AE')
    .replace(/Ö/g, 'OE')
    .replace(/Ü/g, 'UE')
    .replace(/ẞ|ß/g, 'SS')
    .replace(/[\s\-‐‑‒–—_]+/g, '');
}

/** Verbindet alle Teile normalisiert mit „-“. */
export function schluesseltext(teile) {
  return teile.map(normalisiere).join('-');
}

const zuB64 = (bytes) => {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s);
};
const ausB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

async function leiteSchluesselAb(teile, salt, iterationen) {
  const roh = await webcrypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(schluesseltext(teile)),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return webcrypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iterationen },
    roh,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/** Verschlüsselt ein JSON-fähiges Objekt mit den angegebenen Teilen. */
export async function verschluessele(inhalt, teile, iterationen = ITERATIONEN) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const schluessel = await leiteSchluesselAb(teile, salt, iterationen);
  const daten = await webcrypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    schluessel,
    new TextEncoder().encode(JSON.stringify(inhalt)),
  );
  return { iterations: iterationen, salt: zuB64(salt), iv: zuB64(iv), data: zuB64(daten) };
}

/**
 * Entschlüsselt ein Paket. Wirft einen Fehler, wenn der Schlüssel falsch ist
 * (AES-GCM prüft die Echtheit, es gibt also keinen Vergleichswert).
 */
export async function entschluessele(paket, teile) {
  const schluessel = await leiteSchluesselAb(teile, ausB64(paket.salt), paket.iterations);
  const klar = await webcrypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ausB64(paket.iv) },
    schluessel,
    ausB64(paket.data),
  );
  return JSON.parse(new TextDecoder().decode(klar));
}

/**
 * Probiert mehrere Pakete der Reihe nach (z. B. echter Eintrag und Testeintrag)
 * und liefert den Inhalt des ersten, das sich mit diesen Teilen öffnen lässt.
 */
export async function entschluesseleEines(pakete, teile) {
  for (const paket of [].concat(pakete)) {
    try {
      return await entschluessele(paket, teile);
    } catch {
      /* nächstes Paket */
    }
  }
  throw new Error('Kein Eintrag passt zu diesem Schlüssel');
}
