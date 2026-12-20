// Extras zum Behalten: Urkunde und Handy-Hintergrundbild, beide als PNG aus dem Canvas.
import { CONFIG } from '../config.js';
import { drache } from './drache.js';
import { esc, ebene, h, schriftenBereit, $ } from './ui.js';

const F = CONFIG.farben;

async function drachenBild(groesse) {
  const img = new Image();
  const svg = drache({ id: 'ex' + groesse, breite: groesse, hoehe: groesse });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  return img;
}

// kleiner, deterministischer Zufall (gleiches Bild bei jedem Erzeugen)
function zufall(start) {
  let s = start;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function leinen(ctx, b, hh) {
  ctx.fillStyle = F.leinen;
  ctx.fillRect(0, 0, b, hh);
  ctx.fillStyle = 'rgba(120, 92, 56, 0.05)';
  for (let y = 0; y < hh; y += 4) ctx.fillRect(0, y, b, 1.3);
  ctx.fillStyle = 'rgba(120, 92, 56, 0.04)';
  for (let x = 0; x < b; x += 4) ctx.fillRect(x, 0, 1.3, hh);
  const z = zufall(7);
  for (let i = 0; i < (b * hh) / 300; i++) {
    ctx.fillStyle = z() < 0.5 ? 'rgba(90, 70, 40, 0.06)' : 'rgba(255, 250, 240, 0.18)';
    ctx.fillRect(z() * b, z() * hh, 1 + z() * 3, 1);
  }
}

function kreuz(ctx, x, y, r, farbe, breite = 3) {
  ctx.strokeStyle = farbe;
  ctx.lineWidth = breite;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
}

function gestrichelt(ctx, x, y, b, hh, r, farbe, breite, strich) {
  ctx.save();
  ctx.strokeStyle = farbe;
  ctx.lineWidth = breite;
  ctx.setLineDash(strich);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, b, hh, r) : ctx.rect(x, y, b, hh);
  ctx.stroke();
  ctx.restore();
}

function text(ctx, inhalt, x, y, { schrift, farbe = F.tinte, max = Infinity, groesse }) {
  let g = groesse;
  ctx.font = schrift.replace('{g}', g);
  while (ctx.measureText(inhalt).width > max && g > 12) {
    g -= 2;
    ctx.font = schrift.replace('{g}', g);
  }
  ctx.fillStyle = farbe;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(inhalt, x, y);
}

function wachssiegel(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#a22c29';
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rr = r * (1 + (i % 2 ? 0.06 : -0.02));
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.fill();
  ctx.fillStyle = F.rot;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7f211f';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  ctx.fillStyle = '#7f211f';
  ctx.font = `italic 600 ${r * 0.95}px Fraunces, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('F', 0, r * 0.06);
  ctx.restore();
}

function alsBlob(canvas) {
  return new Promise((r) => canvas.toBlob(r, 'image/png'));
}

/** Urkunde „Offiziell ernannte Drachenflüsterin“ (1240×1754, A4-Format). */
export async function urkunde(name, datum = new Date()) {
  await schriftenBereit();
  const U = CONFIG.finale.urkunde;
  const b = 1240;
  const hh = 1754;
  const c = document.createElement('canvas');
  c.width = b;
  c.height = hh;
  const ctx = c.getContext('2d');
  leinen(ctx, b, hh);

  ctx.fillStyle = F.papier;
  ctx.shadowColor = 'rgba(60, 40, 20, 0.25)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 10;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(70, 70, b - 140, hh - 140, 30) : ctx.rect(70, 70, b - 140, hh - 140);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  gestrichelt(ctx, 100, 100, b - 200, hh - 200, 20, F.rot, 5, [22, 14]);
  gestrichelt(ctx, 124, 124, b - 248, hh - 248, 12, F.gruen, 3, [10, 10]);
  for (const [x, y] of [[150, 150], [b - 150, 150], [150, hh - 150], [b - 150, hh - 150]]) {
    kreuz(ctx, x, y, 14, F.gold, 6);
    kreuz(ctx, x + (x < b / 2 ? 34 : -34), y, 9, F.rot, 4);
    kreuz(ctx, x, y + (y < hh / 2 ? 34 : -34), 9, F.rot, 4);
  }

  const m = b / 2;
  text(ctx, U.titel, m, 300, { schrift: 'italic 600 {g}px Fraunces, Georgia, serif', farbe: F.rot, groesse: 130 });
  const dr = await drachenBild(380);
  ctx.drawImage(dr, m - 190, 340, 380, 380);
  text(ctx, U.zeile1, m, 800, { schrift: '400 {g}px "DM Sans", sans-serif', farbe: '#5b5560', groesse: 38, max: 920 });
  text(ctx, name, m, 935, { schrift: 'italic 600 {g}px Fraunces, Georgia, serif', groesse: 120, max: 900 });
  ctx.strokeStyle = F.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(m - 330, 975);
  ctx.lineTo(m + 330, 975);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, U.zeile2, m, 1050, { schrift: '400 {g}px "DM Sans", sans-serif', farbe: '#5b5560', groesse: 38, max: 920 });
  text(ctx, 'und wird hiermit ernannt zur', m, 1150, { schrift: '400 {g}px "DM Sans", sans-serif', farbe: '#5b5560', groesse: 34, max: 920 });

  // Banderole mit der Ernennung
  const bandY = 1200;
  ctx.fillStyle = F.rot;
  ctx.beginPath();
  ctx.moveTo(150, bandY);
  ctx.lineTo(b - 150, bandY);
  ctx.lineTo(b - 190, bandY + 70);
  ctx.lineTo(b - 150, bandY + 140);
  ctx.lineTo(150, bandY + 140);
  ctx.lineTo(190, bandY + 70);
  ctx.closePath();
  ctx.fill();
  gestrichelt(ctx, 200, bandY + 14, b - 400, 112, 6, 'rgba(255,240,220,0.7)', 3, [12, 9]);
  text(ctx, U.ernennung, m, bandY + 90, { schrift: 'italic 600 {g}px Fraunces, Georgia, serif', farbe: '#fff8ee', groesse: 64, max: 760 });

  const datumText = datum.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  text(ctx, `Im Drachenhort, am ${datumText}`, m, 1430, { schrift: '400 {g}px "DM Sans", sans-serif', farbe: F.tinte, groesse: 34, max: 900 });
  ctx.strokeStyle = F.tinte;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 1570);
  ctx.lineTo(660, 1570);
  ctx.stroke();
  // Unterschrift in Schreibschrift
  text(ctx, 'Fadenflug', 430, 1552, { schrift: '400 {g}px "Great Vibes", "Snell Roundhand", cursive', farbe: F.gruen, groesse: 96, max: 440 });
  text(ctx, U.unterschrift, 430, 1610, { schrift: '400 {g}px "DM Sans", sans-serif', farbe: '#5b5560', groesse: 28, max: 460 });
  wachssiegel(ctx, 920, 1565, 82);
  return alsBlob(c);
}

/** Hintergrundbild fürs Handy (1290×2796) – der Drache auf Leinen. */
export async function hintergrundbild() {
  await schriftenBereit();
  const b = 1290;
  const hh = 2796;
  const c = document.createElement('canvas');
  c.width = b;
  c.height = hh;
  const ctx = c.getContext('2d');
  leinen(ctx, b, hh);
  const licht = ctx.createRadialGradient(b / 2, hh * 0.62, 50, b / 2, hh * 0.62, b * 0.9);
  licht.addColorStop(0, 'rgba(255, 249, 236, 0.85)');
  licht.addColorStop(1, 'rgba(255, 249, 236, 0)');
  ctx.fillStyle = licht;
  ctx.fillRect(0, 0, b, hh);

  // verstreute Kreuzstiche, oben frei für die Uhr
  const z = zufall(42);
  const farben = [F.rot, F.gold, F.gruen];
  for (let i = 0; i < 70; i++) {
    const x = 60 + z() * (b - 120);
    const y = 1000 + z() * (hh - 1200);
    const nahDrache = Math.hypot(x - b / 2, y - hh * 0.62) < 560;
    if (nahDrache) continue;
    ctx.globalAlpha = 0.35 + z() * 0.4;
    kreuz(ctx, x, y, 8 + z() * 10, farben[i % 3], 5);
  }
  ctx.globalAlpha = 1;

  // der rote Faden schlängelt sich zum Drachen
  ctx.strokeStyle = F.rot;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // vom linken Rand in einer Schlaufe bis in die linke Pfote des Drachen
  ctx.moveTo(-20, 1240);
  ctx.bezierCurveTo(250, 1140, 330, 1470, 210, 1600);
  ctx.bezierCurveTo(110, 1720, 300, 1930, 536, 1885);
  ctx.stroke();

  const dr = await drachenBild(900);
  ctx.drawImage(dr, b / 2 - 450, hh * 0.62 - 470, 900, 900);
  text(ctx, 'Fadenflug', b / 2, hh * 0.62 + 560, { schrift: 'italic 600 {g}px Fraunces, Georgia, serif', farbe: 'rgba(138, 37, 34, 0.75)', groesse: 96 });
  return alsBlob(c);
}

/** Bild teilen (iPhone: „Bild sichern“) oder zum Gedrückthalten anzeigen. */
export async function teilen(blob, dateiname) {
  const datei = new File([blob], dateiname, { type: 'image/png' });
  if (navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei] });
      return;
    } catch (e) {
      if (e?.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const el = h(`<div class="bildansicht">
    <img src="${url}" alt="${esc(dateiname)}">
    <p>${esc(CONFIG.finale.sichernHinweis)}</p>
    <button type="button" class="knopf">${esc(CONFIG.finale.schliessen)}</button>
  </div>`);
  const zu = ebene(el, { onClose: () => URL.revokeObjectURL(url) });
  $('button', el).addEventListener('click', zu);
}
