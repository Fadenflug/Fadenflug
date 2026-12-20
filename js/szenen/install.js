// Installations-Bildschirm: zuerst auf den Home-Bildschirm, dann spielen.
// (Safari und die installierte Web-App haben auf iOS getrennte Speicher.)
import { CONFIG } from '../../config.js';
import { drache } from '../drache.js';
import { esc, h, $ } from '../ui.js';

const T = CONFIG.install;
const ROT = '#b3332f';

let installAufforderung = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installAufforderung = e;
  document.dispatchEvent(new Event('fadenflug:installierbar'));
});

const ua = navigator.userAgent;
const istIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const istCriOS = /CriOS/.test(ua);
const istAndererIOSBrowser = istIOS && /FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);

// ---------- kleine Illustrationen (112×112) ----------

const rahmen = (inhalt) => `<svg viewBox="0 0 112 112" aria-hidden="true" font-family="DM Sans, sans-serif">
  <rect x="14" y="-10" width="84" height="132" rx="14" fill="#fff" stroke="#cbbfa9" stroke-width="2"/>
  ${inhalt}</svg>`;

const teilenSymbol = (x, y, farbe = '#2f6fd6') => `<g transform="translate(${x} ${y})" fill="none" stroke="${farbe}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M-5 -1 H-6.5 V8.5 H6.5 V-1 H5"/><path d="M0 4 V-8 M-3.5 -4.5 L0 -8 L3.5 -4.5"/></g>`;

const pfeil = (x, y) => `<g class="pfeil-puls"><path d="M${x} ${y - 20} V${y - 6} M${x - 5} ${y - 11} L${x} ${y - 5} L${x + 5} ${y - 11}" fill="none" stroke="${ROT}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const BILD_TEILEN = rahmen(`
  <rect x="22" y="12" width="68" height="8" rx="4" fill="#efe9de"/>
  <rect x="22" y="26" width="52" height="5" rx="2.5" fill="#efe9de"/>
  <rect x="22" y="36" width="60" height="5" rx="2.5" fill="#efe9de"/>
  <rect x="15" y="76" width="82" height="36" fill="#f6f3ee"/>
  <path d="M15 76 H97" stroke="#ddd3c3"/>
  <path d="M26 90 l-4 4 l4 4 M38 90 l4 4 l-4 4" fill="none" stroke="#b9b1a4" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="56" cy="94" r="10" fill="none" stroke="${ROT}" stroke-width="2.4"/>
  ${teilenSymbol(56, 95)}
  <path d="M70 89 h8 v10 h-8 z M84 89 h6 v6 h-6z M86 93 h6 v6 h-6z" fill="none" stroke="#b9b1a4" stroke-width="1.6"/>
  ${pfeil(56, 82)}`);

const BILD_PUNKTE = rahmen(`
  <rect x="22" y="12" width="68" height="8" rx="4" fill="#efe9de"/>
  <rect x="22" y="26" width="52" height="5" rx="2.5" fill="#efe9de"/>
  <rect x="38" y="44" width="52" height="34" rx="6" fill="#fff" stroke="#ddd3c3"/>
  <text x="44" y="56" font-size="7" fill="#444">Kopieren</text>
  <rect x="40" y="61" width="48" height="13" rx="4" fill="#fbe9e7"/>
  <text x="44" y="70" font-size="7.5" font-weight="700" fill="${ROT}">Teilen …</text>
  <rect x="20" y="88" width="72" height="16" rx="8" fill="#f1ede6" stroke="#ddd3c3"/>
  <text x="27" y="99" font-size="7" fill="#999">fadenflug…</text>
  <circle cx="80" cy="96" r="7.5" fill="none" stroke="${ROT}" stroke-width="2.2"/>
  <text x="80" y="98.5" font-size="9" font-weight="700" text-anchor="middle" fill="#2f6fd6">•••</text>
  <g class="pfeil-puls"><path d="M80 84 V79" stroke="${ROT}" stroke-width="2.6" stroke-linecap="round"/></g>`);

const BILD_HOME = rahmen(`
  <rect x="15" y="30" width="82" height="92" fill="#f6f3ee"/>
  <rect x="22" y="38" width="68" height="14" rx="4" fill="#fff"/>
  <text x="28" y="48" font-size="7" fill="#444">Kopieren</text>
  <rect x="22" y="55" width="68" height="14" rx="4" fill="#fff"/>
  <text x="28" y="65" font-size="7" fill="#444">Zur Leseliste</text>
  <rect x="20" y="72" width="72" height="17" rx="5" fill="#fbe9e7" stroke="${ROT}" stroke-width="2"/>
  <text x="26" y="83.5" font-size="7.2" font-weight="700" fill="${ROT}">Zum Home-Bildschirm</text>
  <rect x="78" y="76" width="9" height="9" rx="2" fill="none" stroke="${ROT}" stroke-width="1.4"/>
  <path d="M82.5 78.3 v4.4 M80.3 80.5 h4.4" stroke="${ROT}" stroke-width="1.3" stroke-linecap="round"/>
  <rect x="22" y="92" width="68" height="14" rx="4" fill="#fff"/>
  <g class="pfeil-puls"><path d="M56 20 V30 M51 25 L56 30 L61 25" fill="none" stroke="${ROT}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`);

const BILD_HINZU = (iconSvg) => rahmen(`
  <rect x="15" y="0" width="82" height="22" fill="#f6f3ee"/>
  <text x="20" y="14" font-size="6.5" fill="#2f6fd6">Abbrechen</text>
  <circle cx="84" cy="11" r="11" fill="none" stroke="${ROT}" stroke-width="2"/>
  <text x="84" y="13.5" font-size="6.2" font-weight="700" text-anchor="middle" fill="#2f6fd6">Hinzu…</text>
  <g transform="translate(36 38)"><rect width="40" height="40" rx="9" fill="#efe7d9"/>${iconSvg}</g>
  <text x="56" y="92" font-size="8" text-anchor="middle" fill="#444">Fadenflug</text>`);

function schritt(bild, titel, text, klasse = '') {
  return `<li class="schritt ${klasse}"><div class="schritt-bild">${bild}</div><div><h3>${esc(titel)}</h3><p>${esc(text)}</p></div></li>`;
}

export function zeige(szene, app) {
  const kleinerDrache = `<g transform="scale(${40 / 240})">${drache({ id: 'inst-ic' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</g>`;

  let anleitung = '';
  if (istIOS && istCriOS) {
    anleitung = `<p>${esc(T.crios)}</p><ol class="schritte">${schritt(BILD_HOME, T.ios[1].titel, T.ios[1].text)}${schritt(BILD_HINZU(kleinerDrache), T.ios[2].titel, T.ios[2].text)}</ol>`;
  } else if (istIOS && !istAndererIOSBrowser) {
    anleitung = `<ol class="schritte" id="ios-schritte">
      ${schritt(BILD_TEILEN, T.ios[0].titel, T.ios[0].text, 'variante-klassisch')}
      ${schritt(BILD_HOME, T.ios[1].titel, T.ios[1].text)}
      ${schritt(BILD_HINZU(kleinerDrache), T.ios[2].titel, T.ios[2].text)}
    </ol>
    <div class="zentriert"><button type="button" class="textlink" id="umschalter">${esc(T.umschalter)}</button></div>`;
  } else {
    anleitung = `<div id="android">
      <p class="leise-text">${esc(T.sonstige)}</p>
    </div>`;
  }

  const el = h(`<div>
    <section class="karte">
      ${drache({ id: 'inst', klasse: 'install-drache schwebt', breite: 150, hoehe: 150 })}
      <p class="ueberzeile zentriert">${esc(CONFIG.allgemein.hallo)}</p>
      <h1 class="zentriert">${esc(T.titel)}</h1>
      <p>${esc(T.intro)}</p>
      ${anleitung}
      <p class="leise-text" style="margin-top:18px">${esc(T.danach)}</p>
    </section>
    <div class="install-ohne"><button type="button" class="textlink" id="ohne">${esc(T.ohne)}</button></div>
  </div>`);
  szene.append(el);

  $('#ohne', el).addEventListener('click', () => app.ohneInstallation());

  const umschalter = $('#umschalter', el);
  if (umschalter) {
    let neu = false;
    umschalter.addEventListener('click', () => {
      neu = !neu;
      const erster = $('#ios-schritte .schritt', el);
      erster.outerHTML = neu
        ? schritt(BILD_PUNKTE, T.iosNeu.titel, T.iosNeu.text, 'variante')
        : schritt(BILD_TEILEN, T.ios[0].titel, T.ios[0].text, 'variante');
      umschalter.textContent = neu ? T.umschalterZurueck : T.umschalter;
    });
  }

  const android = $('#android', el);
  const zeigeKnopf = () => {
    if (!android || !installAufforderung || $('#installieren', android)) return;
    android.innerHTML = `<p>${esc(T.androidText)}</p>
      <div class="knopfreihe"><button type="button" class="knopf gruen" id="installieren">${esc(T.androidKnopf)}</button></div>`;
    $('#installieren', android).addEventListener('click', async () => {
      const a = installAufforderung;
      installAufforderung = null;
      a.prompt();
      try {
        await a.userChoice;
      } catch {
        /* egal */
      }
    });
  };
  zeigeKnopf();
  document.addEventListener('fadenflug:installierbar', zeigeKnopf);
  const installiert = () => {
    if (android) android.innerHTML = `<p><b>✓</b> ${esc(T.danach)}</p>`;
  };
  addEventListener('appinstalled', installiert);
  return () => {
    document.removeEventListener('fadenflug:installierbar', zeigeKnopf);
    removeEventListener('appinstalled', installiert);
  };
}
