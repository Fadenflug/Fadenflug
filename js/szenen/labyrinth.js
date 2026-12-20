// Aufgabe 2 – Der Irrgarten: den roten Faden mit dem Finger von der Garnrolle
// durch ein gestepptes Labyrinth bis ins Nadelöhr ziehen.
import { CONFIG } from '../../config.js';
import { esc, fadenGefunden, h, ruhig, tipps, warte, $ } from '../ui.js';
import { MOCK, spiel, speichern } from '../zustand.js';

const T = CONFIG.labyrinth;
const WORT = CONFIG.codewoerter.labyrinth;
const SP = T.spalten;
const ZE = T.zeilen;
const Z = 40; // Zellgröße in SVG-Einheiten
const OBEN = 46; // Platz für die Garnrolle
const UNTEN = 52; // Platz für die Nadel
const RAND = 10;
const ZURUECK_MAX = 3; // so viele Felder darf ein schneller Wisch zurückwickeln
const BREITE = SP * Z + 2 * RAND;
const HOEHE = ZE * Z + OBEN + UNTEN;

const RICHTUNG = {
  n: { dx: 0, dy: -1, gegen: 's' },
  s: { dx: 0, dy: 1, gegen: 'n' },
  o: { dx: 1, dy: 0, gegen: 'w' },
  w: { dx: -1, dy: 0, gegen: 'o' },
};

// ---------- Labyrinth erzeugen (Backtracker mit fester Saat) ----------

function zufall(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function erzeuge(saat) {
  const r = zufall(saat);
  const zellen = Array.from({ length: SP * ZE }, () => ({ n: true, s: true, o: true, w: true }));
  const besucht = new Set([0]);
  const stapel = [0];
  while (stapel.length) {
    const i = stapel[stapel.length - 1];
    const x = i % SP;
    const y = (i / SP) | 0;
    const nachbarn = Object.entries(RICHTUNG)
      .map(([k, d]) => ({ k, d, nx: x + d.dx, ny: y + d.dy }))
      .filter(({ nx, ny }) => nx >= 0 && ny >= 0 && nx < SP && ny < ZE && !besucht.has(ny * SP + nx));
    if (!nachbarn.length) {
      stapel.pop();
      continue;
    }
    const { k, d, nx, ny } = nachbarn[(r() * nachbarn.length) | 0];
    const j = ny * SP + nx;
    zellen[i][k] = false;
    zellen[j][d.gegen] = false;
    besucht.add(j);
    stapel.push(j);
  }
  return zellen;
}

const offen = (zellen, i, k) => !zellen[i][k];
function nachbar(i, k) {
  const x = (i % SP) + RICHTUNG[k].dx;
  const y = ((i / SP) | 0) + RICHTUNG[k].dy;
  return x < 0 || y < 0 || x >= SP || y >= ZE ? -1 : y * SP + x;
}
const mitte = (i) => ({ x: RAND + (i % SP) * Z + Z / 2, y: OBEN + ((i / SP) | 0) * Z + Z / 2 });

/** Aus mehreren Kandidaten das Labyrinth mit dem längsten Lösungsweg (deterministisch je Saat). */
function erzeugeSchwer(saat) {
  let bestes = null;
  let laenge = -1;
  for (let k = 0; k < (T.kandidaten || 1); k++) {
    const z = erzeuge((saat + k * 7919) >>> 0);
    const l = loesung(z, 0, SP * ZE - 1).length;
    if (l > laenge) {
      laenge = l;
      bestes = z;
    }
  }
  return bestes;
}

/** Kürzester Weg (für Auswahl und Test-Hook). */
function loesung(zellen, start, ziel) {
  const vor = new Map([[start, -1]]);
  const schlange = [start];
  while (schlange.length) {
    const i = schlange.shift();
    if (i === ziel) break;
    for (const k of Object.keys(RICHTUNG)) {
      const j = nachbar(i, k);
      if (j >= 0 && offen(zellen, i, k) && !vor.has(j)) {
        vor.set(j, i);
        schlange.push(j);
      }
    }
  }
  const weg = [];
  for (let i = ziel; i !== -1; i = vor.get(i)) weg.unshift(i);
  return weg;
}

// ---------- Zeichnen ----------

function waendePfad(zellen) {
  let d = '';
  for (let i = 0; i < zellen.length; i++) {
    const x = RAND + (i % SP) * Z;
    const y = OBEN + ((i / SP) | 0) * Z;
    const c = zellen[i];
    if (c.n && i !== 0) d += `M${x} ${y}h${Z}`;
    if (c.w) d += `M${x} ${y}v${Z}`;
    if (i % SP === SP - 1 && c.o) d += `M${x + Z} ${y}v${Z}`;
    if (((i / SP) | 0) === ZE - 1 && c.s && i !== zellen.length - 1) d += `M${x} ${y + Z}h${Z}`;
  }
  return d;
}

const GARNROLLE = `<g transform="translate(${RAND + Z / 2 - 15} 4)">
  <rect x="6" y="5" width="18" height="24" fill="#b3332f"/>
  <path d="M6 9h18M6 13h18M6 17h18M6 21h18M6 25h18" stroke="#7f211f" stroke-width="1" opacity=".45"/>
  <rect x="2" y="1" width="26" height="6" rx="2" fill="#d9b88b" stroke="#8a6a3e" stroke-width="1"/>
  <rect x="2" y="28" width="26" height="6" rx="2" fill="#d9b88b" stroke="#8a6a3e" stroke-width="1"/>
</g>`;

const NADEL = (x) => `<g class="nadel" transform="translate(${x} ${OBEN + ZE * Z + 6}) scale(.8)">
  <path d="M0 0 C 4 0 6 4 6 8 L 2.4 52 L 0 58 L -2.4 52 L -6 8 C -6 4 -4 0 0 0 Z" fill="#d6dae0" stroke="#5f646d" stroke-width="1.4" stroke-linejoin="round"/>
  <ellipse cx="0" cy="9" rx="2.2" ry="5" fill="#f4ead9" stroke="#5f646d" stroke-width="1.2"/>
  <path d="M1.4 4 L 1 40" stroke="#fff" stroke-width="1" opacity=".7" stroke-linecap="round"/>
</g>`;

// ---------- Szene ----------

export function zeige(szene, app) {
  const zustand = spiel.labyrinth || (spiel.labyrinth = { saat: null, pfad: null });
  if (!zustand.saat) {
    zustand.saat = (Math.random() * 2 ** 31) | 0;
    zustand.pfad = null;
    speichern();
  }
  const zellen = erzeugeSchwer(zustand.saat);
  const START = 0;
  const ZIEL = SP * ZE - 1;
  let pfad = Array.isArray(zustand.pfad) && zustand.pfad[0] === START ? zustand.pfad : [START];
  const zielMitte = mitte(ZIEL);

  const el = h(`<div>
    <section class="karte">
      <div class="aufgabe-kopf">
        <p class="ueberzeile">${esc(T.titel)}</p>
        <h1>${esc(T.untertitel)}</h1>
      </div>
      <p>${esc(T.text)}</p>
      <p class="leise-text">${esc(T.anleitung)}</p>
      <div class="labyrinth-huelle">
        <svg class="labyrinth" viewBox="0 0 ${BREITE} ${HOEHE}" role="application" tabindex="0"
          aria-label="Labyrinth. Mit den Pfeiltasten oder dem Finger den Faden ziehen.">
          <defs>
            <pattern id="lab-stoff" width="4" height="4" patternUnits="userSpaceOnUse">
              <rect width="4" height="4" fill="#f6eedf"/><rect width="4" height="1" fill="#ebe0cc"/><rect width="1" height="4" fill="#eee4d2"/>
            </pattern>
          </defs>
          <rect x="2" y="${OBEN - 8}" width="${BREITE - 4}" height="${ZE * Z + 16}" rx="12" fill="url(#lab-stoff)"/>
          <rect x="6" y="${OBEN - 4}" width="${BREITE - 12}" height="${ZE * Z + 8}" rx="9" fill="none" stroke="rgba(179,51,47,.4)" stroke-width="1.2" stroke-dasharray="4 3"/>
          <path class="waende" d="${waendePfad(zellen)}" fill="none" stroke="#2f5d50" stroke-width="5.5" stroke-linecap="round"/>
          <path d="${waendePfad(zellen)}" fill="none" stroke="#cfe0d8" stroke-width="1.3" stroke-dasharray="3 3.4" stroke-linecap="round"/>
          ${GARNROLLE}
          ${NADEL(zielMitte.x)}
          <path class="faden-pfad" d="" fill="none" stroke="#b3332f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="faden-glanz" d="" fill="none" stroke="#e8857c" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
          <circle class="faden-ende" r="9" fill="#b3332f"/>
          <circle class="faden-ende-ring" r="15" fill="none" stroke="#b3332f" stroke-width="2" opacity=".35"/>
        </svg>
      </div>
      <p class="notiz zentriert" style="margin-top:8px">${esc(T.notiz)}</p>
      <p class="rollen-hinweis" id="labyrinth-hinweis" role="status"></p>
      <div id="labyrinth-unten"></div>
    </section>
  </div>`);
  szene.append(el);

  const svg = $('.labyrinth', el);
  const fadenPfad = $('.faden-pfad', svg);
  const fadenGlanz = $('.faden-glanz', svg);
  const ende = $('.faden-ende', svg);
  const ring = $('.faden-ende-ring', svg);
  const unten = $('#labyrinth-unten', el);
  const hinweis = $('#labyrinth-hinweis', el);
  let fertig = !!spiel.geloest.labyrinth;

  function zeichne() {
    const start = { x: RAND + Z / 2, y: 30 };
    const punkte = [start, ...pfad.map(mitte)];
    if (fertig) punkte.push({ x: zielMitte.x, y: OBEN + ZE * Z + 13 });
    const d = punkte.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join('');
    fadenPfad.setAttribute('d', d);
    fadenGlanz.setAttribute('d', d);
    const letzter = punkte[punkte.length - 1];
    for (const c of [ende, ring]) {
      c.setAttribute('cx', letzter.x);
      c.setAttribute('cy', letzter.y);
      c.style.display = fertig ? 'none' : '';
    }
  }

  function sichern() {
    zustand.pfad = pfad;
    speichern();
  }

  function pruefeZiel() {
    if (fertig || pfad[pfad.length - 1] !== ZIEL) return;
    fertig = true;
    spiel.geloest.labyrinth = true;
    sichern();
    app.aktualisiereKopf();
    zeichne();
    svg.classList.add('geloest');
    zeigeGeloest(false);
  }

  /** Einen Schritt in Richtung k gehen (zurück, wenn es der vorige Platz ist). */
  function schritt(k, { zurueck = true } = {}) {
    const letzter = pfad[pfad.length - 1];
    const j = nachbar(letzter, k);
    if (j < 0 || !offen(zellen, letzter, k)) return false;
    const idx = pfad.indexOf(j);
    if (idx < 0) {
      pfad = [...pfad, j];
      return true;
    }
    // Zurück nur auf den direkt vorigen Platz – über den eigenen Faden geht es nicht
    if (zurueck && idx === pfad.length - 2) {
      pfad = pfad.slice(0, -1);
      return true;
    }
    return false;
  }

  /** Den Faden zur Zelle ziel ziehen – Schritt für Schritt, Wände halten auf. */
  function geheZu(ziel) {
    const idx = pfad.indexOf(ziel);
    if (idx >= 0) {
      // Zurückwickeln nur, wenn das Ende den eigenen Weg zurückgezogen wird
      // (auch bei schnellem Wischen ein paar Felder) – nie durch Berühren alter Stellen.
      if (idx < pfad.length - 1 && idx >= pfad.length - 1 - ZURUECK_MAX) pfad = pfad.slice(0, idx + 1);
      return;
    }
    for (let n = 0; n < SP + ZE; n++) {
      const letzter = pfad[pfad.length - 1];
      if (letzter === ziel) break;
      const dx = (ziel % SP) - (letzter % SP);
      const dy = ((ziel / SP) | 0) - ((letzter / SP) | 0);
      const wahl = [];
      if (dx) wahl.push(dx > 0 ? 'o' : 'w');
      if (dy) wahl.push(dy > 0 ? 's' : 'n');
      if (Math.abs(dy) > Math.abs(dx)) wahl.reverse();
      if (!wahl.some((k) => schritt(k, { zurueck: false }))) break;
    }
  }

  function svgPunkt(e) {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * BREITE, y: ((e.clientY - r.top) / r.height) * HOEHE };
  }

  /** Nur das äußerste Ende des Fadens lässt sich anfassen (mit etwas Spielraum). */
  function amEnde(e) {
    const p = svgPunkt(e);
    const m = mitte(pfad[pfad.length - 1]);
    if (Math.hypot(p.x - m.x, p.y - m.y) <= Z * 0.95) return true;
    return pfad.length === 1 && p.y < OBEN && p.x < RAND + Z; // an der Garnrolle
  }

  function zelleBei(e) {
    const { x, y } = svgPunkt(e);
    const cx = Math.floor((x - RAND) / Z);
    const cy = Math.floor((y - OBEN) / Z);
    if (cy < 0 && x < RAND + Z) return START; // an der Garnrolle anfassen
    if (cx < 0 || cy < 0 || cx >= SP || cy >= ZE) return -1;
    return cy * SP + cx;
  }

  let zieht = false;
  svg.addEventListener('pointerdown', (e) => {
    if (fertig) return;
    const c = zelleBei(e);
    if (c < 0) return;
    if (!amEnde(e)) {
      hinweis.textContent = T.amEnde;
      return;
    }
    zieht = true;
    hinweis.textContent = '';
    svg.setPointerCapture?.(e.pointerId);
    geheZu(c);
    zeichne();
    pruefeZiel();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!zieht || fertig) return;
    const c = zelleBei(e);
    if (c < 0 || c === pfad[pfad.length - 1]) return;
    geheZu(c);
    zeichne();
    pruefeZiel();
  });
  const loslassen = () => {
    if (!zieht) return;
    zieht = false;
    if (!fertig) sichern();
  };
  svg.addEventListener('pointerup', loslassen);
  svg.addEventListener('pointercancel', loslassen);

  const TASTEN = { ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'o' };
  svg.addEventListener('keydown', (e) => {
    const k = TASTEN[e.key];
    if (!k || fertig) return;
    e.preventDefault();
    if (schritt(k)) {
      zeichne();
      sichern();
      pruefeZiel();
    }
  });

  function zeigeGeloest(sofort) {
    hinweis.textContent = T.geloest;
    const fund = () => {
      unten.replaceChildren(fadenGefunden(WORT, () => app.weiter('foto')));
    };
    if (sofort) fund();
    else warte(ruhig() ? 0 : 1100).then(fund);
  }

  zeichne();
  if (fertig) {
    svg.classList.add('geloest');
    zeigeGeloest(true);
  } else {
    unten.append(tipps('labyrinth', T.tipps));
  }

  if (MOCK) {
    // Test-Hook: Bildschirmpunkte entlang der Lösung
    window.__fadenflugLabyrinth = {
      loesungPunkte() {
        const r = svg.getBoundingClientRect();
        return loesung(zellen, START, ZIEL).map((i) => {
          const m = mitte(i);
          return { x: r.left + (m.x / BREITE) * r.width, y: r.top + (m.y / HOEHE) * r.height };
        });
      },
      punkt(i) {
        const r = svg.getBoundingClientRect();
        const m = mitte(i);
        return { x: r.left + (m.x / BREITE) * r.width, y: r.top + (m.y / HOEHE) * r.height };
      },
      get pfad() {
        return [...pfad];
      },
      loesung: () => loesung(zellen, START, ZIEL),
      spalten: SP,
      ziel: ZIEL,
      offen: (i, k) => offen(zellen, i, k),
    };
  }
}
