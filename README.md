# Fadenflug

Eine kleine Rätsel-Web-App (PWA) als Geschenk. Der Patchwork-Drache Fadenflug hütet einen sagenumwobenen Schatz. Wer dem roten Faden folgt, löst vier Prüfungen, sammelt vier Fäden (Codewörter) und erfährt am Ende, wo der Schatz versteckt ist.

**Live:** https://fadenflug.github.io/Fadenflug/

- Rein statisch: Vanilla JS mit ES-Modulen, HTML, CSS, ohne Build-Schritt
- Alle Texte, Codewörter, Foto-Motive, Schwellenwerte, Spielparameter und Farben stehen in [`config.js`](config.js)
- Das Versteck liegt verschlüsselt in [`final.js`](final.js) (PBKDF2 mit 600 000 Iterationen, dann AES-GCM)

## Ablauf

1. **Installation:** Anleitung für den Home-Bildschirm. Safari und die installierte App haben auf dem iPhone getrennte Speicher, deshalb kommt die Installation zuerst.
2. **Das Siegel:** Die Wörter von der Einladungskarte öffnen den Brief des Drachen und die persönliche Begrüßung.
3. **Farbenlehre:** sechs Garnrollen von dunkel nach hell sortieren
4. **Irrgarten:** den roten Faden mit dem Finger von der Garnrolle durch ein gestepptes Labyrinth bis ins Nadelöhr ziehen. Jede Reise bekommt ein neues, zufälliges Labyrinth. Währenddessen lädt im Hintergrund schon die Bilderkennung.
5. **Fotojagd:** Weihnachtsbaum, Kirche und Schwibbogen fotografieren. Die Bilderkennung (CLIP) läuft komplett auf dem Gerät.
6. **Fadenflug:** ein Flugspiel als Höhepunkt, in dem man 15 Knöpfe und Garnrollen sammelt und dem Steinschlag ausweicht.
7. **Drachenhort:** Das Geheimnis wird aufgeribbelt, darunter liegen die Schatzkarte, eine Urkunde und ein Hintergrundbild zum Behalten.

## Versteck eintragen

Das Skript fragt alles im Terminal ab. So landen die echten Daten weder in der Shell-History noch in sichtbaren Befehlen.

```bash
npm install                      # einmalig
node tools/verschluesseln.mjs
```

1. **Daten eingeben:** Name, optionaler persönlicher Gruß, Adresse, genaue Stelle im Haus und optionaler Zusatztext.
2. **Koordinaten:** Auf Wunsch ermittelt das Skript sie einmalig über OpenStreetMap (Nominatim) und zeigt den gefundenen Ort samt Kontroll-Link an. **Prüf den Ort**, bevor du bestätigst. Alternativ gibst du `lat`/`lon` von Hand ein.
3. **Kartenwort wählen:** Am besten lässt du dir **drei zufällige Wörter** vorschlagen. Das Kartenwort trägt die ganze Sicherheit, denn die Codewörter stehen öffentlich in `config.js`. Weihnachtliche Wörter oder nur zwei Wörter lassen sich in Stunden bis Sekunden erraten. Drei zufällige Wörter aus der Liste halten auf einer starken Grafikkarte Jahre.
4. **Kartenwort eingeben:** zweimal, die Eingabe bleibt unsichtbar. Groß-/Kleinschreibung, Leerzeichen, Bindestriche und Umlaute spielen keine Rolle: „Mantel Ziegel Wolke“, „mantelziegelwolke“ und „MANTEL-ZIEGEL-WOLKE“ sind gleich. **Die Reihenfolge der Wörter zählt.** Die App bittet deshalb um die Wörter „in der Reihenfolge von der Karte, mit Leerzeichen dazwischen“.
5. **Ergebnis:** Das Skript schreibt `final.js` und prüft es per Probe-Entschlüsselung.
6. **Kartenwort auf die Karte schreiben:** gut leserlich, danach `final.js` committen und pushen.

> ⚠️ Jedes jemals committete `final.js` bleibt dauerhaft in der Git-Historie. Ins Repo kommen deshalb nur das Platzhalter-`final.js` (zum Testen) und das **echte, mit dem Kartenwort erzeugte**. Niemals eine Zwischenversion mit schwachem Kartenwort.

Das Platzhalter-`final.js` im Repo wurde so erzeugt (Kartenwort `TESTWORT PLATZHALTER`):

```bash
node tools/verschluesseln.mjs --name "Testperson" --adresse "Platzhalterweg 1, 00000 Musterstadt" \
  --stelle "Hinter dem Platzhalter" --lat 51.1657 --lon 10.4515 --kartenwort "TESTWORT PLATZHALTER"
```

**Codewörter ändern:** Sie stehen in `config.js` unter `codewoerter`, in der Reihenfolge der Aufgaben (Garnrollen, Irrgarten, Fotojagd, Flugspiel); diese Reihenfolge ist auch die im Schlüssel. Die Garnrollen-Aufgabe braucht genau sechs Buchstaben ohne Umlaute, die anderen sind frei. Nach jeder Änderung musst du **`final.js` neu erzeugen**, sonst lässt sich das Versteck nicht mehr öffnen.

## Einladungskarte

Auf die Karte gehören zwei Dinge:

- ein **QR-Code** zur App: `https://fadenflug.github.io/Fadenflug/`
- das **handgeschriebene Kartenwort**

Den QR-Code erzeugst du am besten offline, zum Beispiel mit `qrencode -s 12 -o qr.png "https://fadenflug.github.io/Fadenflug/"` (Paket `qrencode`) oder mit `npx qrcode -o qr.png "https://fadenflug.github.io/Fadenflug/"`. Danach den Code einmal mit dem Handy testen.

## Lokal testen

```bash
python3 -m http.server 8080
# → http://localhost:8080/?mock=1
```

| URL-Schalter | Wirkung |
| --- | --- |
| `?mock=1` | Bilderkennung als Mock: Ein Foto mit „baum“, „kirche“ oder „bogen“ im Dateinamen wird erkannt, alles andere nicht. Das Flugspiel endet nach 1 Knopf. |
| `?mock=kaputt` | Das Modell gilt als nicht verfügbar, es bleibt der Ehrenwort-Weg. |
| `?debug` | Debug an: Die Fotojagd zeigt die Top-5-Labels mit Prozentwerten. `?debug=0` schaltet es aus. |
| `?reset` | Setzt den gesamten Spielstand zurück. |

**Automatische Tests** (Playwright, Chromium und WebKit, 390 × 844 mit Touch):

```bash
npx playwright install chromium webkit   # einmalig, ggf. mit „install-deps“
npm test
```

Die Tests spielen das ganze Spiel durch und speichern Screenshots von jedem Bildschirm unter `screenshots/`. Dieser Ordner wird nie committet.

**Nach Änderungen an App-Dateien** führst du `npm run version` aus. Das aktualisiert die Cache-Version im Service Worker, damit installierte Apps die neue Fassung laden. Die Tests prüfen das.

## GitHub Pages

Settings → Pages → Source „Deploy from a branch“ → Branch `main`, Ordner `/`. Nach etwa einer Minute ist die App unter https://fadenflug.github.io/Fadenflug/ erreichbar.

## Auf dem iPhone testen

1. Die Seite in Safari öffnen, ruhig mit `?debug`, und über Teilen → „Zum Home-Bildschirm“ installieren.
2. In der installierten App gibt es keine Adresszeile. Dort öffnet **siebenmaliges schnelles Tippen auf den Stickrahmen** oben links die „Werkstatt des Drachen“ mit „Debug an/aus“ und „Alles zurücksetzen“.
3. Safari und die installierte App haben getrennte Speicher. `?reset` in Safari setzt die App also nicht zurück, das geht nur über das versteckte Menü.

## Schwellenwerte anpassen

In `config.js` unter `foto`:

- **`schwelle`** (Start 0.35): Ein Foto gilt als erkannt, wenn ein Ziel-Label auf Platz 1 liegt **oder** die Ziel-Labels zusammen mindestens diesen Wert erreichen.
- **`motive[].labels`**: englische Beschreibungen pro Motiv, jeweils mit dem Muster `a photo of {}.`
- **`ablenker`**: Vergleichslabels. Keins davon sollte einem Zielmotiv zu ähnlich sein.
- **Die anderen Motive zählen als Gegenkandidaten:** Ein Foto gilt nur, wenn das gesuchte Motiv klar vor jedem anderen Motiv liegt. Sonst würde ein beleuchteter Weihnachtsbaum auch als Schwibbogen durchgehen. Mit 16 freien Fotos von Wikimedia Commons (6 Bäume, 6 Kirchen, 4 Schwibbögen) ergab das 0 Fehlentscheidungen bei 48 Prüfungen. Die alte Logik ohne Gegenkandidaten hatte alle 6 Bäume als Schwibbogen akzeptiert.

Mit `?debug` (oder über das versteckte Menü) zeigt die App nach jedem Foto die Top 5, die Summe der Ziel-Labels und das stärkste andere Motiv. So lassen sich die Werte mit echten Fotos einstellen.

Das Modell (`Xenova/clip-vit-base-patch32`, quantisiert, ca. 150 MB) lädt beim ersten Mal aus dem Netz und bleibt dann im Browser-Cache. Stürzt die App beim Laden oder Erkennen ab (Speichermangel auf älteren iPhones), merkt sie sich das. Beim nächsten Start bietet sie dann „Ehrenwort!“ an, statt es erneut zu versuchen.

## Datenschutz

- Das Versteck ist nur mit den Codewörtern **und** dem Kartenwort lesbar. Das Kartenwort existiert nur auf der Karte und steht nirgends im Repo.
- Der Name der beschenkten Person steht nur verschlüsselt in `final.js` (Inhalt `WILLKOMMEN`, Schlüssel ist allein das Kartenwort).
- Nach dem Siegel speichert die App das Kartenwort nur lokal auf dem Gerät (`localStorage`), damit sich das Finale nach einem Neustart wieder öffnen lässt. Es wird nie gesendet.
- Fotos verlassen das Gerät nicht. Sie werden lokal verkleinert und ausgewertet.
- Die Karte lädt Kacheln von OpenStreetMap, und zwar erst nach der Entschlüsselung im Finale.
- `robots.txt` und `noindex` halten Suchmaschinen fern.

## Lizenzen

- Code: [AGPL-3.0](LICENSE)
- Schriften Fraunces, DM Sans und Great Vibes (Unterschrift auf der Urkunde): SIL Open Font License 1.1 (`fonts/`)
- [Leaflet](https://leafletjs.com) 1.9.4: BSD-2-Clause (`vendor/leaflet/`)
- Wortliste `tools/wortliste.txt`: gefiltert aus [de-7776-v1 von dys2p](https://github.com/dys2p/wordlists-de), CC0 1.0 (siehe `tools/wortliste-LIZENZ.txt`)
- [transformers.js](https://github.com/huggingface/transformers.js): Apache-2.0, wird zur Laufzeit von jsDelivr geladen
- CLIP-Modell: [Xenova/clip-vit-base-patch32](https://huggingface.co/Xenova/clip-vit-base-patch32) (OpenAI CLIP, MIT)
- Kartendaten: © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL
