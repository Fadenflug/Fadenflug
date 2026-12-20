// Aufgabe 3 – Fadenflug: Canvas-Flugspiel. Knöpfe sammeln, Scheren, Nadeln und
// Wollknäueln ausweichen. Unbegrenzte Versuche, nach jeder Niederlage leichter.
import { CONFIG } from '../../config.js';
import { flugFluegel, flugKoerper } from '../drache.js';
import { esc, fadenGefunden, h, ruhig, t, tipps, warte, $ } from '../ui.js';
import { MOCK, spiel, speichern } from '../zustand.js';

const T = CONFIG.flug;
const P = T.spiel;
const WORT = CONFIG.codewoerter.flug;
const ZIEL = MOCK ? 1 : P.ziel;

// ---------- Sprites (gleicher Stoff- und Stickstil) ----------

const NAHT = (breite = 2.4) => `fill="none" stroke="#f7ecd4" stroke-width="${breite}" stroke-dasharray="6 4.5" stroke-linecap="round"`;
const svg = (inhalt, b = 100, hh = 100) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${hh}" width="${b * 2}" height="${hh * 2}">${inhalt}</svg>`;

const KNOPF = svg(`
  <circle cx="50" cy="50" r="44" fill="#b8891f"/>
  <circle cx="50" cy="48" r="42" fill="#d9ab3a"/>
  <circle cx="50" cy="48" r="30" fill="#c99a2e" stroke="#a87e1e" stroke-width="3"/>
  <g fill="#7a5a14"><circle cx="41" cy="39" r="5"/><circle cx="59" cy="39" r="5"/><circle cx="41" cy="57" r="5"/><circle cx="59" cy="57" r="5"/></g>
  <path d="M41 39 L59 57 M59 39 L41 57" stroke="#b3332f" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M20 34 A 32 32 0 0 1 42 14" fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round" opacity=".7"/>`);

const SCHERE = svg(`
  <path d="M52 52 L86 8 L92 14 Z" fill="#c9ced6" stroke="#6b7079" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M48 52 L14 8 L8 14 Z" fill="#dde1e7" stroke="#6b7079" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="50" cy="52" r="4.5" fill="#8b9099" stroke="#4d525b" stroke-width="2"/>
  <ellipse cx="33" cy="74" rx="14" ry="17" transform="rotate(25 33 74)" fill="none" stroke="#b3332f" stroke-width="9"/>
  <ellipse cx="67" cy="74" rx="14" ry="17" transform="rotate(-25 67 74)" fill="none" stroke="#b3332f" stroke-width="9"/>
  <ellipse cx="33" cy="74" rx="14" ry="17" transform="rotate(25 33 74)" ${NAHT(1.6)}/>
  <ellipse cx="67" cy="74" rx="14" ry="17" transform="rotate(-25 67 74)" ${NAHT(1.6)}/>
  <path d="M45 56 L38 60 M55 56 L62 60" stroke="#b3332f" stroke-width="8" stroke-linecap="round"/>`);

const NADEL = svg(`
  <path d="M22 84 C8 70 30 62 18 46 C10 36 22 26 28 22" fill="none" stroke="#b3332f" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M80 12 L30 80 L26 78 L74 8 C77 6 81 8 80 12 Z" fill="#d6dae0" stroke="#5f646d" stroke-width="2.4" stroke-linejoin="round"/>
  <ellipse cx="74" cy="13" rx="2" ry="5" transform="rotate(37 74 13)" fill="#eef0f3" stroke="#5f646d" stroke-width="1.6"/>
  <path d="M72 14 C60 18 40 20 28 22" fill="none" stroke="#b3332f" stroke-width="3" stroke-linecap="round"/>
  <path d="M76 12 L36 66" stroke="#fff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>`);

const WOLLE = svg(`
  <path d="M76 70 C88 80 84 92 94 96" fill="none" stroke="#2f5d50" stroke-width="5" stroke-linecap="round"/>
  <circle cx="48" cy="48" r="38" fill="#2f5d50"/>
  <g fill="none" stroke="#4f8a77" stroke-width="4" stroke-linecap="round">
    <path d="M16 40 C30 30 58 26 82 38"/><path d="M14 54 C34 44 62 42 84 54"/><path d="M22 70 C38 60 62 60 78 68"/>
    <path d="M36 12 C26 34 28 62 40 84"/><path d="M56 11 C66 34 66 60 58 85"/></g>
  <circle cx="48" cy="48" r="38" fill="none" stroke="#1f4036" stroke-width="3"/>
  <path d="M26 24 C32 18 40 15 48 14" fill="none" stroke="#a8d0c0" stroke-width="4" stroke-linecap="round" opacity=".6"/>`);

const WOLKE = svg(`
  <path d="M30 70 C10 70 8 50 24 46 C22 30 42 24 52 34 C58 18 84 18 88 38 C104 36 112 52 102 62 C110 72 98 82 86 76 C78 86 58 84 52 76 C44 84 30 80 30 70 Z" fill="#fbf7ef" opacity=".92"/>
  <path d="M30 70 C10 70 8 50 24 46 C22 30 42 24 52 34 C58 18 84 18 88 38 C104 36 112 52 102 62 C110 72 98 82 86 76 C78 86 58 84 52 76 C44 84 30 80 30 70 Z" transform="translate(60 52) scale(.9) translate(-60 -52)" fill="none" stroke="#d6c7ae" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>`, 120, 100);

const HERZ = (voll) => `<svg viewBox="0 0 28 26" aria-hidden="true"><path d="M14 24 C4 16 1 11 1 7 C1 3 4 1 7.5 1 C10.5 1 12.5 3 14 5.5 C15.5 3 17.5 1 20.5 1 C24 1 27 3 27 7 C27 11 24 16 14 24 Z" fill="${voll ? '#b3332f' : 'rgba(42,39,48,.12)'}" stroke="${voll ? '#7f211f' : 'rgba(42,39,48,.3)'}" stroke-width="1.4"/><path d="M14 20.5 C6.5 14.5 4 10.6 4 7.5 C4 5 5.7 3.8 7.6 3.8 C10 3.8 11.6 5.6 14 9 C16.4 5.6 18 3.8 20.4 3.8 C22.3 3.8 24 5 24 7.5 C24 10.6 21.5 14.5 14 20.5 Z" fill="none" stroke="${voll ? '#f7ecd4' : 'rgba(42,39,48,.25)'}" stroke-width="1.1" stroke-dasharray="2.2 1.8"/></svg>`;
const KNOPF_KLEIN = `<svg viewBox="0 0 100 100" aria-hidden="true">${KNOPF.replace(/^<svg[^>]*>/, '').replace('</svg>', '')}</svg>`;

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
    rastere(SCHERE, 160, 160),
    rastere(NADEL, 160, 160),
    rastere(WOLLE, 160, 160),
    rastere(WOLKE, 240, 200),
  ]).then(([koerper, fluegel, knopf, schere, nadel, wolle, wolke]) => ({ koerper, fluegel, knopf, schere, nadel, wolle, wolke }));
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
    <div class="spiel-hud"><div class="herzen" aria-label="Leben"></div><div class="zaehler" aria-live="polite">${KNOPF_KLEIN}<span>0 / ${ZIEL}</span></div></div>
    <div class="spiel-mitte"></div>
    <div class="steuer-hinweis" aria-hidden="true"><span>‹ links halten</span><span>rechts halten ›</span></div>
  </div>`);
  document.body.append(feld);
  document.body.style.overflow = 'hidden';
  const canvas = $('canvas', feld);
  const ctx = canvas.getContext('2d');
  const herzen = $('.herzen', feld);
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
    wolken = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W, y: (i / 6) * H, s: 0.6 + Math.random() * 0.7, v: 0.3 + Math.random() * 0.25 }));
    hud();
  }

  function hud() {
    herzen.innerHTML = Array.from({ length: P.leben }, (_, i) => HERZ(i < leben)).join('');
    zaehler.textContent = `${Math.min(knoepfe, ZIEL)} / ${ZIEL}`;
  }

  // ---- Steuerung ----
  const zeiger = new Map();
  const tasten = { links: false, rechts: false };
  const richtung = () => {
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
  function spawne(art) {
    const gr = art === 'knopf' ? Math.max(38, W * 0.12) : Math.max(52, W * 0.16);
    let px = gr / 2 + Math.random() * (W - gr);
    if (MOCK && art === 'knopf') px = x;
    for (let versuch = 0; versuch < 6; versuch++) {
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
      drehV: art === 'schere' ? 1.6 : art === 'wolle' ? 0.8 : 0,
      phase: Math.random() * 6,
      vFaktor: art === 'nadel' ? 1.22 : art === 'knopf' ? 0.92 : 1,
      weg: false,
    });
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
    // Spawnen
    tKnopf -= dt;
    tHindernis -= dt;
    if (tKnopf <= 0 && knoepfe + dinge.filter((d) => d.art === 'knopf').length < ZIEL + 6) {
      spawne('knopf');
      tKnopf = MOCK ? 1e9 : P.knopfAbstand * (0.75 + Math.random() * 0.5);
    }
    if (tHindernis <= 0) {
      spawne(['schere', 'nadel', 'wolle'][(Math.random() * 3) | 0]);
      tHindernis = (P.hindernisAbstand / leichter) * (0.7 + Math.random() * 0.6);
    }
    // Bewegen & Kollision
    const dy = drachenY();
    for (const d of dinge) {
      d.y += v * d.vFaktor * dt;
      d.dreh += d.drehV * dt;
      if (d.art === 'wolle') d.x += Math.sin(zeit * 2.2 + d.phase) * 30 * dt;
      if (d.art === 'nadel') d.x += Math.sin(d.phase) * 18 * dt;
      const abstand = Math.hypot(d.x - x, d.y - dy);
      if (d.art === 'knopf') {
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
      if (d.art === 'knopf') {
        ctx.scale(0.75 + 0.25 * Math.abs(Math.cos(jetzt * 2.4 + d.phase)), 1);
        ctx.drawImage(sprites.knopf, -d.gr / 2, -d.gr / 2, d.gr, d.gr);
      } else {
        ctx.rotate(d.art === 'nadel' ? 0.6 + Math.sin(d.phase) * 0.3 : d.dreh);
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
  window.__fadenflugSpiel = { get modus() { return modus; }, get knoepfe() { return knoepfe; } };
  return () => aktuellesEnde();
}
