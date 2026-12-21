// Aufgabe 4 – Fadenflug: Canvas-Flugspiel. Knöpfe und Garnrollen sammeln,
// dem Steinschlag ausweichen. Unbegrenzte Versuche, nach jeder Niederlage leichter.
import { CONFIG } from '../../config.js';
import { flugFluegel, flugKoerper } from '../drache.js';
import { esc, fadenGefunden, h, ruhig, t, tipps, warte, $ } from '../ui.js';
import { istDebug, MOCK, spiel, speichern } from '../zustand.js';

const T = CONFIG.flug;
const P = T.spiel;
const WORT = CONFIG.codewoerter.flug;
const ZIEL = MOCK ? 1 : P.ziel;
// Nur für Tests: der Drache folgt selbst der freien Gasse (mit derselben Lenk-Physik).
const AUTOPILOT = new URLSearchParams(location.search).has('autopilot');

const GUT = ['knopf', 'garn'];
const STEINE = ['stein1', 'stein2', 'stein3'];
const istGut = (art) => GUT.includes(art);

// ---------- Sprites (gleicher Stoff- und Stickstil) ----------

const NAHT = (farbe = '#f7ecd4', breite = 2.4) =>
  `fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-dasharray="6 4.5" stroke-linecap="round"`;
const svg = (inhalt, b = 100, hh = 100) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${hh}" width="${b * 2}" height="${hh * 2}">${inhalt}</svg>`;
const innen = (s) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

const KNOPF = svg(`
  <circle cx="50" cy="50" r="44" fill="#b8891f"/>
  <circle cx="50" cy="48" r="42" fill="#d9ab3a"/>
  <circle cx="50" cy="48" r="30" fill="#c99a2e" stroke="#a87e1e" stroke-width="3"/>
  <g fill="#7a5a14"><circle cx="41" cy="39" r="5"/><circle cx="59" cy="39" r="5"/><circle cx="41" cy="57" r="5"/><circle cx="59" cy="57" r="5"/></g>
  <path d="M41 39 L59 57 M59 39 L41 57" stroke="#b3332f" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M20 34 A 32 32 0 0 1 42 14" fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round" opacity=".7"/>`);

const GARN = svg(`
  <defs><linearGradient id="g-zyl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".3" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
  <linearGradient id="g-holz" x1="0" x2="1"><stop offset="0" stop-color="#a8824f"/><stop offset=".35" stop-color="#e0c194"/><stop offset="1" stop-color="#a07a48"/></linearGradient></defs>
  <rect x="24" y="20" width="52" height="60" fill="#b3332f"/>
  <path d="M24 28 H76 M24 35 H76 M24 42 H76 M24 49 H76 M24 56 H76 M24 63 H76 M24 70 H76" stroke="#7f211f" stroke-width="2.2" opacity=".45"/>
  <rect x="24" y="20" width="52" height="60" fill="url(#g-zyl)"/>
  <path d="M76 38 C92 44 92 62 82 72 C76 78 80 88 90 90" fill="none" stroke="#b3332f" stroke-width="3.4" stroke-linecap="round"/>
  <rect x="12" y="8" width="76" height="15" rx="4" fill="url(#g-holz)" stroke="#8a6a3e" stroke-width="2"/>
  <rect x="12" y="77" width="76" height="15" rx="4" fill="url(#g-holz)" stroke="#8a6a3e" stroke-width="2"/>`);

const STEIN1 = svg(`
  <path d="M18 54 C14 32 34 14 56 16 C80 18 92 38 88 60 C84 82 62 90 44 88 C26 86 20 72 18 54 Z" fill="#8c8882" stroke="#5a5753" stroke-width="3"/>
  <g fill="#77736e"><ellipse cx="40" cy="40" rx="7" ry="5"/><ellipse cx="64" cy="62" rx="9" ry="6"/><ellipse cx="38" cy="68" rx="5" ry="4"/></g>
  <path d="M30 30 C38 22 48 20 56 21" fill="none" stroke="#c9c4bc" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <path d="M18 54 C14 32 34 14 56 16 C80 18 92 38 88 60 C84 82 62 90 44 88 C26 86 20 72 18 54 Z" transform="translate(53 52) scale(.84) translate(-53 -52)" ${NAHT('#c4bfb6', 2)}/>`);

const STEIN2 = svg(`
  <path d="M12 70 L24 28 L52 12 L82 24 L92 58 L72 88 L30 90 Z" fill="#7b7771" stroke="#4f4c48" stroke-width="3" stroke-linejoin="round"/>
  <path d="M24 28 L48 46 L52 12 M48 46 L92 58 M48 46 L30 90 M48 46 L12 70" fill="none" stroke="#5f5c57" stroke-width="2" opacity=".55"/>
  <path d="M28 32 L50 18" stroke="#bdb8af" stroke-width="4" stroke-linecap="round" opacity=".6"/>
  <path d="M12 70 L24 28 L52 12 L82 24 L92 58 L72 88 L30 90 Z" transform="translate(52 52) scale(.82) translate(-52 -52)" ${NAHT('#b9b4ab', 2)}/>`);

const STEIN3 = svg(`
  <ellipse cx="50" cy="56" rx="42" ry="30" fill="#9f9a91" stroke="#5f5b55" stroke-width="3"/>
  <path d="M30 44 L44 56 L40 70 M44 56 L62 58 L70 48" fill="none" stroke="#625e58" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 46 C30 36 44 32 56 32" fill="none" stroke="#d3cec5" stroke-width="4" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="50" cy="56" rx="35" ry="24" ${NAHT('#cdc8bf', 2)}/>`);

const WOLKE = svg(`
  <path d="M30 70 C10 70 8 50 24 46 C22 30 42 24 52 34 C58 18 84 18 88 38 C104 36 112 52 102 62 C110 72 98 82 86 76 C78 86 58 84 52 76 C44 84 30 80 30 70 Z" fill="#fbf7ef" opacity=".92"/>
  <path d="M30 70 C10 70 8 50 24 46 C22 30 42 24 52 34 C58 18 84 18 88 38 C104 36 112 52 102 62 C110 72 98 82 86 76 C78 86 58 84 52 76 C44 84 30 80 30 70 Z" transform="translate(60 52) scale(.9) translate(-60 -52)" fill="none" stroke="#d6c7ae" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>`, 120, 100);

/** Ein Leben = eine Drachenflamme (gestickt). */
const FLAMME = (voll) => `<svg viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1.5 C14 8 20.5 11 20.5 19 C20.5 25 16.5 28.8 12 28.8 C7.5 28.8 3.5 25 3.5 19 C3.5 14 7.5 12 8.6 6.5 C10 9.5 11 11 12 12 C12.4 8 11 5 12 1.5 Z" fill="${voll ? '#d9622b' : 'rgba(42,39,48,.1)'}" stroke="${voll ? '#9a3a16' : 'rgba(42,39,48,.3)'}" stroke-width="1.3" stroke-linejoin="round"/>
  ${voll ? '<path d="M12 14 C14.2 17 16 19 16 22 C16 25 14.2 26.8 12 26.8 C9.8 26.8 8 25 8 22 C8 19.4 10 17.6 12 14 Z" fill="#f2c14e"/>' : ''}
  <path d="M12 4.5 C13.6 9.5 18.4 12.4 18.4 19 C18.4 23.8 15.4 26.8 12 26.8 C8.6 26.8 5.6 23.8 5.6 19 C5.6 15.2 8.4 13.2 9.4 10" fill="none" stroke="${voll ? '#fbe7c2' : 'rgba(42,39,48,.25)'}" stroke-width="1" stroke-dasharray="2 1.6" stroke-linecap="round"/>
</svg>`;

const ICON = (s, gr = 34) => `<svg viewBox="0 0 100 100" width="${gr}" height="${gr}" aria-hidden="true">${innen(s)}</svg>`;

async function rastere(svgText, breite, hoehe) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  await img.decode();
  const c = document.createElement('canvas');
  c.width = breite;
  c.height = hoehe;
  c.getContext('2d').drawImage(img, 0, 0, breite, hoehe);
  return c;
}

let spritesVersprechen = null;
function ladeSprites() {
  spritesVersprechen ??= Promise.all([
    rastere(flugKoerper('sp-k').replace('width="200" height="200"', 'width="400" height="400"'), 320, 320),
    rastere(flugFluegel('sp-f').replace('width="200" height="200"', 'width="400" height="400"'), 320, 320),
    rastere(KNOPF, 128, 128),
    rastere(GARN, 128, 128),
    rastere(STEIN1, 160, 160),
    rastere(STEIN2, 160, 160),
    rastere(STEIN3, 160, 160),
    rastere(WOLKE, 240, 200),
  ]).then(([koerper, fluegel, knopf, garn, stein1, stein2, stein3, wolke]) => ({ koerper, fluegel, knopf, garn, stein1, stein2, stein3, wolke }));
  return spritesVersprechen;
}

// ---------- Szene ----------

export function zeige(szene, app) {
  const el = h(`<div>
    <section class="karte">
      <div class="aufgabe-kopf">
        <p class="ueberzeile">${esc(T.titel)}</p>
        <h1>${esc(T.untertitel)}</h1>
      </div>
      <div class="flug-vorschau schwebt">${flugKoerper('vs-k').replace('</svg>', flugFluegel('vs-f').replace(/^<svg[^>]*>/, ''))}</div>
      <p>${t(T.text, { ziel: ZIEL })}</p>
      <div class="legende">
        <div class="legende-gut"><span>${esc(T.sammeln)}</span><div>${ICON(KNOPF)}${ICON(GARN)}</div></div>
        <div class="legende-schlecht"><span>${esc(T.ausweichen)}</span><div>${ICON(STEIN1)}${ICON(STEIN2)}${ICON(STEIN3)}</div></div>
      </div>
      <p class="leise-text">${esc(T.steuerung)}</p>
      <div id="flug-unten"></div>
    </section>
  </div>`);
  szene.append(el);
  const vorschau = $('.flug-vorschau svg', el);
  vorschau.setAttribute('width', '130');
  vorschau.setAttribute('height', '130');
  const unten = $('#flug-unten', el);

  let spielEnde = null;

  function zeigeStart() {
    unten.innerHTML = `<div class="knopfreihe"><button type="button" class="knopf breit" id="abheben">${esc(T.start)}</button></div>`;
    unten.append(tipps('flug', T.tipps));
    $('#abheben', unten).addEventListener('click', async () => {
      ladeSprites().catch(() => {});
      spielEnde = await starteSpiel(() => {
        spielEnde = null;
        spiel.geloest.flug = true;
        speichern();
        app.aktualisiereKopf();
        zeigeGeloest();
      });
    });
  }

  function zeigeGeloest() {
    unten.innerHTML = `<p class="rollen-hinweis" style="margin-top:12px">${esc(T.geloest)}</p>`;
    unten.append(fadenGefunden(WORT, () => app.weiter('finale')));
  }

  if (spiel.geloest.flug) zeigeGeloest();
  else zeigeStart();

  return () => spielEnde?.();
}

// ---------- Das Spiel ----------

async function starteSpiel(gewonnen) {
  const sprites = await ladeSprites();
  const feld = h(`<div class="spielfeld" role="application" aria-label="Flugspiel">
    <canvas></canvas>
    <div class="spiel-hud"><div class="leben" aria-label="Leben"></div><div class="zaehler" aria-live="polite">${ICON(KNOPF, 22)}${ICON(GARN, 22)}<span>0 / ${ZIEL}</span></div></div>
    <div class="spiel-mitte"></div>
    <div class="steuer-hinweis" aria-hidden="true"><span>‹ links halten</span><span>rechts halten ›</span></div>
  </div>`);
  document.body.append(feld);
  document.body.style.overflow = 'hidden';
  const canvas = $('canvas', feld);
  const ctx = canvas.getContext('2d');
  const lebenAnzeige = $('.leben', feld);
  const zaehler = $('.zaehler span', feld);
  const mitte = $('.spiel-mitte', feld);
  const steuerHinweis = $('.steuer-hinweis', feld);

  let W = 0;
  let H = 0;
  let dpr = 1;
  function groesse() {
    dpr = Math.min(3, devicePixelRatio || 1);
    W = feld.clientWidth;
    H = feld.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  groesse();
  addEventListener('resize', groesse);

  // ---- Zustand einer Runde ----
  const leichter = Math.max(P.untergrenze, Math.pow(P.erleichterung, spiel.flug.verloren || 0));
  let modus = 'countdown';
  let knoepfe;
  let leben;
  let dinge;
  let wolken;
  let spur;
  let x;
  let vx;
  let schonBis;
  let zeit;
  let tKnopf;
  let tHindernis;
  let wackeln;
  let gewinnZeit;
  let gasse;
  let gassenSpur;

  const S = () => Math.min(W * 0.32, 140); // Drachengröße
  const drachenY = () => H * 0.72;
  const tempo = () => (P.tempo + P.tempoZuwachs * knoepfe) * H * leichter;

  function neueRunde() {
    knoepfe = 0;
    leben = P.leben;
    dinge = [];
    spur = [];
    x = W / 2;
    vx = 0;
    schonBis = 0;
    zeit = 0;
    tKnopf = 0.6;
    tHindernis = MOCK ? 1e9 : 1.4 / leichter;
    wackeln = 0;
    gewinnZeit = 0;
    gasse = { x: W / 2, ziel: W / 2, wechsel: 1.2 };
    gassenSpur = [];
    wolken = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W, y: (i / 6) * H, s: 0.6 + Math.random() * 0.7, v: 0.3 + Math.random() * 0.25 }));
    hud();
  }

  function hud() {
    lebenAnzeige.innerHTML = Array.from({ length: P.leben }, (_, i) => FLAMME(i < leben)).join('');
    zaehler.textContent = `${Math.min(knoepfe, ZIEL)} / ${ZIEL}`;
  }

  // ---- Steuerung ----
  const zeiger = new Map();
  const tasten = { links: false, rechts: false };
  const richtung = () => {
    if (AUTOPILOT) {
      const ziel = gasseBei(drachenY() - 12);
      return ziel - x > 4 ? 1 : ziel - x < -4 ? -1 : 0;
    }
    if (tasten.links !== tasten.rechts) return tasten.links ? -1 : 1;
    let letzter = null;
    for (const v of zeiger.values()) letzter = v;
    return letzter ?? 0;
  };
  const runter = (e) => {
    e.preventDefault();
    if (modus === 'pause') return weiterNachPause();
    zeiger.delete(e.pointerId);
    zeiger.set(e.pointerId, e.clientX < W / 2 ? -1 : 1);
    steuerHinweis.classList.add('weg');
  };
  const hoch = (e) => zeiger.delete(e.pointerId);
  const taste = (an) => (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') tasten.links = an;
    else if (e.key === 'ArrowRight' || e.key === 'd') tasten.rechts = an;
    else if (an && modus === 'pause' && (e.key === ' ' || e.key === 'Enter')) weiterNachPause();
    else return;
    e.preventDefault();
    steuerHinweis.classList.add('weg');
  };
  const tasteRunter = taste(true);
  const tasteHoch = taste(false);
  const verhindern = (e) => e.preventDefault();
  feld.addEventListener('pointerdown', runter);
  feld.addEventListener('pointerup', hoch);
  feld.addEventListener('pointercancel', hoch);
  feld.addEventListener('pointerleave', hoch);
  feld.addEventListener('touchmove', verhindern, { passive: false });
  feld.addEventListener('contextmenu', verhindern);
  addEventListener('keydown', tasteRunter);
  addEventListener('keyup', tasteHoch);

  // ---- Pause im Hintergrund ----
  const sichtbarkeit = () => {
    if (document.visibilityState === 'hidden' && (modus === 'spiel' || modus === 'countdown')) {
      modus = 'pause';
      zeiger.clear();
      mitte.innerHTML = `<div class="karte"><p style="margin:0">${esc(T.pause)}</p></div>`;
    }
  };
  document.addEventListener('visibilitychange', sichtbarkeit);
  addEventListener('pagehide', sichtbarkeit);
  function weiterNachPause() {
    mitte.innerHTML = '';
    countdown();
  }

  // ---- Countdown ----
  let countdownLauf = 0;
  async function countdown() {
    modus = 'countdown';
    const lauf = ++countdownLauf;
    for (const z of ['3', '2', '1']) {
      mitte.innerHTML = `<div class="countdown">${z}</div>`;
      await warte(700);
      if (lauf !== countdownLauf || modus !== 'countdown') return;
    }
    mitte.innerHTML = '';
    modus = 'spiel';
  }

  // ---- Spawnen ----
  function spawne(art, festX = null) {
    const gr = (istGut(art) ? Math.max(40, W * 0.125) : Math.max(52, W * 0.16)) * (istGut(art) ? 1 : 0.85 + Math.random() * 0.3);
    let px = festX ?? gr / 2 + Math.random() * (W - gr);
    if (MOCK && istGut(art)) px = x;
    for (let versuch = 0; versuch < 6 && festX === null; versuch++) {
      const stoert = dinge.some((d) => d.y < gr * 1.6 && Math.abs(d.x - px) < (d.gr + gr) * 0.6);
      if (!stoert) break;
      px = gr / 2 + Math.random() * (W - gr);
    }
    dinge.push({
      art,
      x: px,
      y: -gr,
      gr,
      dreh: Math.random() * Math.PI * 2,
      drehV: istGut(art) ? 0 : (Math.random() - 0.5) * 1.6,
      drift: istGut(art) ? 0 : (Math.random() - 0.5) * 30,
      phase: Math.random() * 6,
      vFaktor: istGut(art) ? 0.92 : 0.95 + Math.random() * 0.25,
      weg: false,
    });
  }

  // ---- Freie Gasse ----
  // Ein Korridor, in den nie ein Stein gesetzt wird. Er wandert langsamer zur Seite,
  // als der Drache lenken kann – damit gibt es immer einen Weg durch die Steine.
  const gasseTempo = () => P.gasseTempo * P.lenkTempo * W * leichter;
  const gasseHalb = (gr) => {
    const s = S();
    const spiel = (P.gasseSpiel / leichter) * s;
    // während der Drache einen Stein passiert, wandert die Gasse ein Stück weiter
    const versatz = (gasseTempo() * (s * 0.27 + gr * 0.33)) / tempo();
    return s * 0.27 + spiel + versatz + gr * 0.33;
  };
  function gasseBei(y) {
    if (!gassenSpur.length) return gasse.x;
    let best = gassenSpur[0];
    for (const p of gassenSpur) if (Math.abs(p.y - y) < Math.abs(best.y - y)) best = p;
    return best.x;
  }

  function steinReihe() {
    const maxSteine = Math.max(1, Math.round(P.steineProReihe * leichter));
    const mindestens = Math.ceil(maxSteine / 2);
    const anzahl = mindestens + Math.floor(Math.random() * (maxSteine - mindestens + 1));
    const reihe = [];
    for (let n = 0; n < anzahl; n++) {
      const gr = Math.max(52, W * 0.16) * (0.85 + Math.random() * 0.3);
      for (let versuch = 0; versuch < 12; versuch++) {
        const px = gr * 0.4 + Math.random() * (W - gr * 0.8);
        if (Math.abs(px - gasse.x) < gasseHalb(gr)) continue; // nie in die Gasse
        if (reihe.some((d) => Math.abs(d.x - px) < (d.gr + gr) * 0.55)) continue;
        reihe.push({
          art: STEINE[(Math.random() * STEINE.length) | 0],
          x: px,
          y: -gr,
          gr,
          dreh: Math.random() * Math.PI * 2,
          drehV: (Math.random() - 0.5) * 1.6,
          drift: 0,
          phase: Math.random() * 6,
          vFaktor: 1, // alle Steine gleich schnell, sonst könnten sie die Gasse zuschieben
          weg: false,
        });
        break;
      }
    }
    dinge.push(...reihe);
  }

  // ---- Logik ----
  function update(dt) {
    zeit += dt;
    const v = tempo();
    const s = S();
    // Lenken
    const ziel = richtung() * P.lenkTempo * W;
    vx += (ziel - vx) * Math.min(1, dt * 11);
    x = Math.max(s * 0.42, Math.min(W - s * 0.42, x + vx * dt));
    // Spur des roten Fadens
    for (const p of spur) p.y += v * dt;
    spur.push({ x, y: drachenY() + s * 0.42 });
    while (spur.length && spur[0].y > H + 20) spur.shift();
    if (spur.length > 240) spur.shift();
    // Wolken
    for (const w of wolken) {
      w.y += v * w.v * dt;
      if (w.y > H + 80) {
        w.y = -80;
        w.x = Math.random() * W;
      }
    }
    if (modus === 'gewonnen') {
      gewinnZeit += dt;
      return;
    }
    // Gasse wandern lassen und ihren Verlauf mitschreiben (für Autopilot und Debug)
    gasse.wechsel -= dt;
    if (gasse.wechsel <= 0) {
      const rand = gasseHalb(0) * 0.6 + s * 0.2;
      gasse.ziel = rand + Math.random() * (W - 2 * rand);
      gasse.wechsel = 0.8 + Math.random() * 1.4;
    }
    const schritt = gasseTempo() * dt;
    gasse.x += Math.max(-schritt, Math.min(schritt, gasse.ziel - gasse.x));
    for (const p of gassenSpur) p.y += v * dt;
    gassenSpur.push({ x: gasse.x, y: -Math.max(52, W * 0.16) });
    while (gassenSpur.length && gassenSpur[0].y > H + 40) gassenSpur.shift();
    // Spawnen
    tKnopf -= dt;
    tHindernis -= dt;
    if (tKnopf <= 0 && knoepfe + dinge.filter((d) => istGut(d.art)).length < ZIEL + 6) {
      // ein Teil der Sammelstücke liegt sicher in der freien Gasse, die anderen sind ein Wagnis
      spawne(MOCK || Math.random() < 0.6 ? 'knopf' : 'garn', !MOCK && Math.random() < (P.sammelInGasse ?? 0.5) ? gasse.x : null);
      tKnopf = MOCK ? 1e9 : P.knopfAbstand * (0.75 + Math.random() * 0.5);
    }
    if (tHindernis <= 0) {
      steinReihe();
      tHindernis = (P.hindernisAbstand / leichter) * (0.8 + Math.random() * 0.4);
    }
    // Bewegen & Kollision
    const dy = drachenY();
    for (const d of dinge) {
      d.y += v * d.vFaktor * dt;
      d.dreh += d.drehV * dt;
      d.x += d.drift * dt;
      const abstand = Math.hypot(d.x - x, d.y - dy);
      if (istGut(d.art)) {
        if (abstand < s * 0.42 + d.gr * 0.45) {
          d.weg = true;
          knoepfe++;
          funkeln(d.x, d.y);
          hud();
          if (knoepfe >= ZIEL) return gewinnen();
        }
      } else if (zeit > schonBis && abstand < s * 0.27 + d.gr * 0.33) {
        d.weg = true;
        leben--;
        schonBis = zeit + P.schonzeit;
        wackeln = 0.35;
        hud();
        if (leben <= 0) return verlieren();
      }
      if (d.y > H + d.gr) d.weg = true;
    }
    dinge = dinge.filter((d) => !d.weg);
    funken = funken.filter((f) => (f.t += dt) < 0.6);
    wackeln = Math.max(0, wackeln - dt);
  }

  let funken = [];
  function funkeln(fx, fy) {
    for (let i = 0; i < 8; i++) funken.push({ x: fx, y: fy, a: (i / 8) * Math.PI * 2, t: 0 });
  }

  // ---- Zeichnen ----
  const gewebeKachel = document.createElement('canvas');
  gewebeKachel.width = gewebeKachel.height = 4;
  const gk = gewebeKachel.getContext('2d');
  gk.fillStyle = 'rgba(110, 90, 60, 0.06)';
  gk.fillRect(0, 0, 4, 1);
  gk.fillStyle = 'rgba(110, 90, 60, 0.045)';
  gk.fillRect(0, 0, 1, 4);
  const gewebe = ctx.createPattern(gewebeKachel, 'repeat');

  function zeichne(jetzt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#d7e4e8');
    g.addColorStop(1, '#f2ebdf');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = gewebe;
    ctx.fillRect(0, 0, W, H);

    for (const w of wolken) {
      const b = 150 * w.s;
      ctx.globalAlpha = 0.85;
      ctx.drawImage(sprites.wolke, w.x - b / 2, w.y - b * 0.42, b, b * 0.83);
    }
    ctx.globalAlpha = 1;

    const s = S();
    const dy = drachenY() - (modus === 'gewonnen' ? gewinnZeit * gewinnZeit * H * 0.9 : 0);

    // Debug: freie Gasse sichtbar machen
    if (istDebug() && gassenSpur.length > 2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(47, 93, 80, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      gassenSpur.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
    }

    // roter Faden hinter dem Drachen
    if (spur.length > 2) {
      ctx.strokeStyle = '#b3332f';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(spur[0].x, spur[0].y);
      for (let i = 1; i < spur.length; i++) ctx.lineTo(spur[i].x + Math.sin(spur[i].y / 26) * 3, spur[i].y);
      ctx.stroke();
    }

    for (const d of dinge) {
      ctx.save();
      ctx.translate(d.x, d.y);
      if (istGut(d.art)) {
        // goldener Schimmer: Das darf eingesammelt werden
        const puls = 0.85 + 0.15 * Math.sin(jetzt * 4 + d.phase);
        const glanz = ctx.createRadialGradient(0, 0, d.gr * 0.2, 0, 0, d.gr * 0.95 * puls);
        glanz.addColorStop(0, 'rgba(255, 222, 130, 0.55)');
        glanz.addColorStop(1, 'rgba(255, 222, 130, 0)');
        ctx.fillStyle = glanz;
        ctx.beginPath();
        ctx.arc(0, 0, d.gr, 0, Math.PI * 2);
        ctx.fill();
        if (d.art === 'knopf') ctx.scale(0.75 + 0.25 * Math.abs(Math.cos(jetzt * 2.4 + d.phase)), 1);
        else ctx.rotate(Math.sin(jetzt * 2 + d.phase) * 0.25);
        ctx.drawImage(sprites[d.art], -d.gr / 2, -d.gr / 2, d.gr, d.gr);
      } else {
        ctx.rotate(d.dreh);
        ctx.fillStyle = 'rgba(40, 30, 20, 0.12)';
        ctx.beginPath();
        ctx.ellipse(4, 6, d.gr * 0.42, d.gr * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(sprites[d.art], -d.gr / 2, -d.gr / 2, d.gr, d.gr);
      }
      ctx.restore();
    }

    for (const f of funken) {
      const r = 10 + f.t * 70;
      ctx.globalAlpha = 1 - f.t / 0.6;
      ctx.strokeStyle = '#c99a2e';
      ctx.lineWidth = 2.4;
      const fx = f.x + Math.cos(f.a) * r;
      const fy = f.y + Math.sin(f.a) * r;
      ctx.beginPath();
      ctx.moveTo(fx - 3, fy - 3);
      ctx.lineTo(fx + 3, fy + 3);
      ctx.moveTo(fx + 3, fy - 3);
      ctx.lineTo(fx - 3, fy + 3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Drache
    const blink = zeit < schonBis && Math.floor(jetzt * 10) % 2 === 0;
    ctx.save();
    ctx.globalAlpha = blink ? 0.35 : 1;
    const ruck = wackeln > 0 ? Math.sin(jetzt * 70) * 6 * (wackeln / 0.35) : 0;
    ctx.translate(x + ruck, dy);
    ctx.rotate(Math.max(-0.35, Math.min(0.35, vx / (W * 3))));
    const schlag = ruhig() ? 1 : 0.78 + 0.22 * Math.sin(jetzt * (modus === 'spiel' ? 13 : 7));
    ctx.save();
    ctx.scale(schlag, 1);
    ctx.drawImage(sprites.fluegel, -s / 2, -s / 2, s, s);
    ctx.restore();
    ctx.drawImage(sprites.koerper, -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  // ---- Ende einer Runde ----
  function verlieren() {
    modus = 'verloren';
    spiel.flug.verloren = (spiel.flug.verloren || 0) + 1;
    speichern();
    zeiger.clear();
    mitte.innerHTML = `<div class="karte zentriert">
      <p>${esc(T.verloren)}</p>
      <p class="leise-text">${Math.min(knoepfe, ZIEL)} / ${ZIEL}</p>
      <button type="button" class="knopf" id="nochmal">${esc(T.nochmal)}</button>
    </div>`;
    $('#nochmal', mitte).addEventListener('click', (e) => {
      e.stopPropagation();
      ende();
      starteSpiel(gewonnen).then((f) => (aktuellesEnde = f));
    });
  }

  async function gewinnen() {
    modus = 'gewonnen';
    zeiger.clear();
    await warte(ruhig() ? 200 : 1300);
    ende();
    gewonnen();
  }

  // ---- Schleife ----
  let raf = 0;
  let letzte = performance.now();
  function schleife(jetzt) {
    raf = requestAnimationFrame(schleife);
    const dt = Math.min(0.05, (jetzt - letzte) / 1000);
    letzte = jetzt;
    if (modus === 'spiel' || modus === 'gewonnen') update(dt);
    zeichne(jetzt / 1000);
  }

  let beendet = false;
  function ende() {
    if (beendet) return;
    beendet = true;
    cancelAnimationFrame(raf);
    removeEventListener('resize', groesse);
    removeEventListener('keydown', tasteRunter);
    removeEventListener('keyup', tasteHoch);
    document.removeEventListener('visibilitychange', sichtbarkeit);
    removeEventListener('pagehide', sichtbarkeit);
    feld.remove();
    document.body.style.overflow = '';
  }

  neueRunde();
  raf = requestAnimationFrame(schleife);
  countdown();
  let aktuellesEnde = ende;
  window.__fadenflugSpiel = { get modus() { return modus; }, get knoepfe() { return knoepfe; }, get leben() { return leben; }, get zeit() { return zeit; } };
  return () => aktuellesEnde();
}
