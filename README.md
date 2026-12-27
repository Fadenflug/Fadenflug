# Fadenflug

Eine kleine Rätsel-Web-App (PWA) als Geschenk. Der Patchwork-Drache Fadenflug hütet einen sagenumwobenen Schatz. Wer dem roten Faden folgt, löst vier Prüfungen, sammelt dabei vier Fäden (Codewörter) und erfährt am Ende, wo der Schatz versteckt ist.

**Live:** https://fadenflug.github.io/Fadenflug/

- Rein statisch: Vanilla JS mit ES-Modulen, HTML und CSS, ohne Build-Schritt. Node.js braucht es nur für Hilfsskripte und Tests.
- Alle Texte, Codewörter, Foto-Motive, Schwellenwerte, Spielparameter und Farben stehen in [`config.js`](config.js).
- Das Versteck liegt verschlüsselt in [`final.js`](final.js): PBKDF2 mit 600 000 Iterationen, dann AES-GCM. Neben dem echten Eintrag gibt es immer einen Testeintrag, der sich mit `TEST` öffnen lässt.

## Ablauf

1. **Installation:** eine bebilderte Anleitung für den Home-Bildschirm.
   - Auf dem iPhone deckt sie beide Varianten ab: Teilen-Symbol unten oder (ab iOS 26) „•••“ → „Teilen“.
   - In Chrome auf iOS erscheint ein eigener Hinweis, unter Android ein Installieren-Knopf.
   - Safari und die installierte App haben getrennte Speicher, deshalb kommt die Installation zuerst. „Ohne Installation weiterspielen“ ist immer möglich.
2. **Das Siegel:** Die Wörter von der Einladungskarte öffnen den Brief des Drachen. Danach folgt die persönliche Begrüßung mit dem entschlüsselten Namen. Ab hier lädt im Hintergrund die Bilderkennung.
   - Mit dem Testwort `TEST` erscheint vorher der Hinweis „Eine Probereise“. „Probereise starten“ führt zur Testperson, „Zurück zum Siegel“ leert das Feld, ohne etwas zu speichern.
3. **Erste Prüfung (Farbenlehre):** sechs Garnrollen per Antippen von dunkel nach hell sortieren. Codewort `MASCHE`.
4. **Zweite Prüfung (Irrgarten):** den roten Faden mit dem Finger von der Garnrolle durch ein gestepptes Labyrinth bis ins Nadelöhr ziehen. Codewort `NADELÖHR`.
   - Der Faden lässt sich nur an seinem Ende anfassen und nur den eigenen Weg zurückziehen.
   - Jede Reise bekommt ein neues, zufälliges Labyrinth. Innerhalb einer Reise bleibt es gleich, auch nach einem Neustart.
5. **Dritte Prüfung (Fotojagd):** Weihnachtsbaum, Kirche und Schwibbogen fotografieren, in beliebiger Reihenfolge. Codewort `LICHTERGLANZ`.
   - Die Bilderkennung (CLIP) läuft komplett auf dem Gerät.
   - Nach drei Fehlversuchen erscheint ein frecher „Doch, das ist …!“-Knopf.
   - Ist die Erkennung nicht verfügbar, gilt das „Ehrenwort!“.
6. **Vierte Prüfung (Fadenflug):** ein Flugspiel als Höhepunkt. Codewort `DRACHENFLUG`.
   - Man sammelt 15 Knöpfe und Garnrollen und weicht dem Steinschlag aus. Der Drache hat 3 Leben (Flammen).
   - Am Anfang ist das Spiel bewusst schwer und wird nach jeder Niederlage leichter.
7. **Drachenhort:** Das Geheimnis wird aufgeribbelt. Darunter liegen:
   - die Schatzkarte (OpenStreetMap, „In Karten öffnen“ für Apple Maps)
   - eine Urkunde und ein Handy-Hintergrundbild zum Behalten
   - ganz unten **„Reise erneut antreten“**: Eine eigene Seite von Fadenflug startet alles noch einmal, ohne Siegel. Name und Kartenwort bleiben dabei erhalten.

Jede Prüfung hat zwei gestaffelte Tipps. Nach dem letzten verschwindet der Tipp-Knopf, und darunter steht „Mehr weiß selbst der Drache nicht.“ Im Stickrahmen oben links wächst mit jeder gelösten Prüfung eine Kreuzstich-Schneeflocke, und der rote Faden darunter zeigt den Fortschritt.

## Vor der Übergabe

- [ ] Alle Aufgaben und Codewörter stehen fest. Jede spätere Änderung an den Codewörtern macht `final.js` ungültig.
- [ ] Die App einmal komplett auf dem iPhone durchgespielt (siehe [Auf dem iPhone testen](#auf-dem-iphone-testen)).
- [ ] Die Bilderkennung mit echten Fotos geprüft, bei Bedarf Schwellenwerte angepasst (siehe [Anpassen](#anpassen)).
- [ ] Den echten Eintrag in `final.js` erzeugt, lokal getestet, committet und gepusht (siehe nächster Abschnitt).
- [ ] Das Kartenwort gut leserlich auf die Einladungskarte geschrieben und den QR-Code aufgeklebt bzw. gedruckt.
- [ ] Mit Karte und frischem Spielstand einmal getestet, ob das Siegel aufgeht.
- [ ] Optional: den Testeintrag entfernen (`node tools/verschluesseln.mjs --test-entfernen`), falls `TEST` auf der Live-Seite nichts mehr öffnen soll. Nötig ist das nicht, denn wer `TEST` eintippt, sieht zuerst den Hinweis auf die Probereise. Die automatischen Tests brauchen den Testeintrag allerdings.

## Versteck eintragen

`final.js` enthält zwei unabhängig verschlüsselte Einträge, jeder mit eigenem Salt:

| Eintrag | Öffnet sich mit | Inhalt |
| --- | --- | --- |
| `echt` | den echten Kartenwörtern | Name, Gruß, Adresse, Stelle, Koordinaten |
| `test` | `TEST` | Testperson, Platzhalterweg 1, 00000 Musterstadt |

Die App probiert beim Siegel und im Finale die Einträge der Reihe nach, und es öffnet sich der, zu dem die Wörter passen. Der echte Eintrag steht vorn und öffnet sich deshalb sofort. Falsche Wörter und das Testwort brauchen etwa doppelt so lange zur Prüfung, rund eine Sekunde. Der Testeintrag verrät nichts über den echten. Öffnet sich beim Siegel der Testeintrag, zeigt die App zuerst den Hinweis „Eine Probereise“ mit „Probereise starten“ und „Zurück zum Siegel“. Wer `TEST` nur aus Neugier eintippt, landet so nicht unbemerkt in der Probereise. So lassen sich die Live-Seite und die automatischen Tests jederzeit mit `TEST` durchspielen.

**Den echten Eintrag erzeugst du interaktiv**, am besten in einem eigenen Terminal. So landen die echten Daten weder in der Shell-History noch in sichtbaren Befehlen.

```bash
cd ~/code/Fadenflug
mamba activate fadenflug
npm install                      # einmalig
node tools/verschluesseln.mjs
```

1. **Daten eingeben:** Vorname, optionaler persönlicher Gruß, Adresse, genaue Stelle im Haus und optionaler Zusatztext für das Finale.
2. **Koordinaten:**
   - Auf Wunsch ermittelt das Skript sie einmalig über OpenStreetMap (Nominatim) und zeigt den gefundenen Ort samt Kontroll-Link an. **Prüf den Ort**, bevor du bestätigst.
   - Alternativ gibst du `lat` und `lon` von Hand ein, zum Beispiel aus einer Karten-App.
3. **Kartenwort wählen:** Am besten lässt du dir **drei zufällige Wörter** vorschlagen. „Einen anderen Vorschlag?“ würfelt neu.
   - Das Kartenwort trägt die ganze Sicherheit, denn die Codewörter stehen öffentlich in `config.js`.
   - Weihnachtliche Wörter oder nur zwei Wörter lassen sich in Stunden bis Sekunden erraten. Drei zufällige Wörter aus der Liste (6 613 Wörter, rund 38 Bit) halten auf einer starken Grafikkarte Jahre.
   - Notier die Wörter **auf Papier oder gleich auf der Karte**, nicht in einer Datei.
4. **Kartenwort eingeben:** zweimal, die Eingabe bleibt unsichtbar.
   - Groß- und Kleinschreibung, Leerzeichen, Bindestriche und Umlaute spielen keine Rolle: „Mantel Ziegel Wolke“, „mantelziegelwolke“ und „MANTEL-ZIEGEL-WOLKE“ sind gleich.
   - **Die Reihenfolge der Wörter zählt.**
   - Das Testwort wird als echtes Kartenwort abgelehnt.
5. **Ergebnis:** Das Skript ersetzt nur den echten Eintrag. Der Testeintrag bleibt stehen. Fehlt er oder passt er nicht mehr zu den Codewörtern, erzeugt das Skript ihn neu. Danach prüft es alles per Probe-Entschlüsselung.
6. **Lokal testen**, bevor etwas ins Netz geht:
   - `python3 -m http.server 8080` starten und unter Windows `http://localhost:8080/?reset&mock=1` öffnen.
   - Die echten Wörter eingeben. Die Begrüßung muss den richtigen Namen zeigen.
   - Mit dem Mock geht es schnell bis zum Finale: Adresse, Stelle und Kartenpunkt prüfen.
   - Zum Schluss `http://localhost:8080/?reset` aufrufen, damit die Wörter nicht im Browser gespeichert bleiben.
7. **`final.js` committen und pushen.** Live öffnen dann die echten Wörter den echten Eintrag und `TEST` weiterhin den Testeintrag.

> ⚠️ Jedes jemals committete `final.js` bleibt dauerhaft in der Git-Historie. Der echte Eintrag darf deshalb nur mit starken Kartenwörtern hinein, niemals als Zwischenversion mit schwachem Wort. Ein erneutes Erzeugen mit denselben starken Wörtern (z. B. nach geänderten Codewörtern) ist unproblematisch.

**Testeintrag neu erzeugen**, zum Beispiel nach geänderten Codewörtern, wenn noch kein echter Eintrag existiert. Ein echter Eintrag bleibt dabei unangetastet:

```bash
node tools/verschluesseln.mjs --name "Testperson" --adresse "Platzhalterweg 1, 00000 Musterstadt" \
  --stelle "Hinter dem Platzhalter" --lat 51.1657 --lon 10.4515 --kartenwort "TEST"
```

**Testeintrag entfernen:** `node tools/verschluesseln.mjs --test-entfernen` (geht nur, wenn ein echter Eintrag existiert).

**Codewörter ändern:** Sie stehen in `config.js` unter `codewoerter`, in der Reihenfolge der Aufgaben: Garnrollen, Irrgarten, Fotojagd, Flugspiel. In dieser Reihenfolge gehen sie auch in den Schlüssel ein. Das Garnrollen-Wort braucht genau sechs Buchstaben ohne Umlaute, die anderen sind frei. Nach jeder Änderung musst du **den echten Eintrag neu erzeugen**, mit denselben Kartenwörtern. Sonst lässt sich das Versteck nicht mehr öffnen.

## Einladungskarte

Auf die Karte gehören zwei Dinge:

- ein **QR-Code** zur App: `https://fadenflug.github.io/Fadenflug/`
- das **handgeschriebene Kartenwort**, also die Wörter in der richtigen Reihenfolge

Den QR-Code erzeugst du am besten offline, zum Beispiel so:

- mit `qrencode -s 12 -o qr.png "https://fadenflug.github.io/Fadenflug/"` (Paket `qrencode`)
- oder mit `npx qrcode -o qr.png "https://fadenflug.github.io/Fadenflug/"`

Danach den Code einmal mit dem Handy testen.

## Auf dem iPhone testen

1. **Installieren:** Die Seite in Safari öffnen und über Teilen → „Zum Home-Bildschirm“ installieren.
2. **Siegel öffnen:** `TEST` öffnet nach dem Hinweis auf die Probereise immer den Testeintrag (Testperson), die echten Kartenwörter öffnen den echten Eintrag.
3. **Verstecktes Menü:** In der installierten App gibt es keine Adresszeile. Dort öffnet **siebenmaliges schnelles Tippen auf den Stickrahmen** oben links die „Werkstatt des Drachen“ mit „Debug an/aus“ und „Alles zurücksetzen“.
4. **Updates:** Nach einem Update lädt die installierte App die neue Fassung beim nächsten Öffnen. Zeigt sie noch die alte, schließ die App einmal ganz und öffne sie neu. Wenn sich Aufgaben oder deren Reihenfolge geändert haben, setz den Spielstand über das versteckte Menü zurück.
5. **Getrennte Speicher:** Safari und die installierte App speichern unabhängig voneinander. `?reset` in Safari setzt die App also nicht zurück, das geht nur über das versteckte Menü.

## Anpassen

Alles Folgende steht in [`config.js`](config.js). Nach Änderungen bitte `npm run version` ausführen (siehe [Entwicklung](#entwicklung)).

### Bilderkennung (`foto`)

- **`schwelle`** (Start 0.35): Ein Foto gilt als erkannt, wenn ein Ziel-Label auf Platz 1 liegt **oder** die Ziel-Labels zusammen mindestens diesen Wert erreichen. Zusätzlich muss das gesuchte Motiv vor jedem anderen Motiv liegen (siehe unten).
- **`motive[].labels`**: englische Beschreibungen pro Motiv, jeweils mit dem Muster `a photo of {}.`
- **`ablenker`**: Vergleichslabels. Keins davon sollte einem Zielmotiv zu ähnlich sein.
- **`fehlversucheBisNotknopf`** (3): Nach so vielen Fehlversuchen pro Motiv erscheint der „Doch, das ist …!“-Knopf.
- **Die anderen Motive zählen als Gegenkandidaten:** Sonst würde ein beleuchteter Weihnachtsbaum auch als Schwibbogen durchgehen.
  - Getestet mit 16 freien Fotos von Wikimedia Commons (6 Bäume, 6 Kirchen, 4 Schwibbögen): 0 Fehlentscheidungen bei 48 Prüfungen.
  - Die alte Logik ohne Gegenkandidaten hatte alle 6 Bäume als Schwibbogen akzeptiert.

Mit `?debug` (oder über das versteckte Menü) zeigt die App nach jedem Foto die Top 5, die Summe der Ziel-Labels und das stärkste andere Motiv. So lassen sich die Werte mit echten Fotos einstellen.

Das Modell (`Xenova/clip-vit-base-patch32`, quantisiert, ca. 150 MB):

- **Laden:** Es lädt beim ersten Mal aus dem Netz, ab der Begrüßung im Hintergrund, und bleibt danach im Browser-Cache.
- **Absturz:** Stürzt die App beim Laden oder Erkennen ab (Speichermangel auf älteren iPhones), merkt sie sich das. Beim nächsten Start bietet sie dann „Ehrenwort!“ und „Nochmal versuchen“ an, statt es erneut automatisch zu laden.

### Irrgarten (`labyrinth`)

- **`spalten`** und **`zeilen`** (9 × 7): die Größe. Bei mehr Feldern werden die Felder kleiner und schwerer mit dem Finger zu treffen.
- **`kandidaten`** (25): Aus so vielen zufälligen Labyrinthen wird das mit dem längsten Lösungsweg genommen. Mehr ergibt schwerere Labyrinthe, `1` reinen Zufall.

### Flugspiel (`flug.spiel`)

Das Spiel ist am Anfang bewusst schwer und wird nach jeder Niederlage leichter. **Es bleibt immer schaffbar:** Eine unsichtbare freie Gasse schlängelt sich über den Bildschirm. Dort wird nie ein Stein gesetzt, und sie wandert langsamer zur Seite, als der Drache lenken kann. Keine Steinreihe blockiert also die ganze Breite. Ein automatischer Test lässt einen Autopiloten mit derselben Lenk-Physik bei voller Schwierigkeit durch die Gasse fliegen und verlangt dabei null Treffer. Mit `?debug` ist die Gasse gestrichelt sichtbar.

| Wert | Start | Bedeutung |
| --- | --- | --- |
| `ziel` | 15 | Knöpfe und Garnrollen bis zum Sieg |
| `leben` | 3 | Treffer, bis die Runde verloren ist |
| `tempo` | 0.6 | Geschwindigkeit in Bildschirmhöhen pro Sekunde |
| `tempoZuwachs` | 0.009 | zusätzliches Tempo pro gesammeltem Teil |
| `hindernisAbstand` | 0.28 | Sekunden zwischen zwei Steinreihen |
| `steineProReihe` | 5 | höchstens so viele Steine pro Reihe (mindestens die Hälfte davon) |
| `gasseSpiel` | 0.12 | Spielraum der freien Gasse in Drachengrößen. Je kleiner, desto genauer muss man lenken. |
| `gasseTempo` | 0.55 | wie schnell die Gasse zur Seite wandert, als Anteil des Lenktempos (muss unter 1 bleiben) |
| `sammelInGasse` | 0.25 | Anteil der Sammelstücke, die sicher in der Gasse liegen. Für die anderen muss man etwas riskieren. |
| `schonzeit` | 0.7 | Sekunden Unverwundbarkeit nach einem Treffer |
| `erleichterung` | 0.82 | Nach jeder Niederlage werden Tempo, Steindichte und Steine pro Reihe mit diesem Faktor multipliziert. Der Spielraum der Gasse wächst entsprechend, und sie wandert ruhiger. |
| `untergrenze` | 0.4 | Leichter wird es nicht |

### Texte

Alle Texte stehen in `config.js`, sortiert nach Bildschirmen: `install`, `siegel`, `begruessung`, `garn`, `labyrinth`, `foto`, `flug`, `finale`, `nochmal` und `menue`. `{name}` wird durch den entschlüsselten Namen ersetzt. Vor dem Siegel spricht die App neutral („Hallo du!“).

Zum Tonfall, falls du Texte ergänzt:

- **Der Drache ist der Tollpatsch, nie die Spielerin.** Tipps und Fehlermeldungen erzählen, wie Fadenflug es macht oder was das Drachenauge braucht („Das Drachenauge ist nicht mehr das jüngste …“), statt Anweisungen zu geben.
- **Keine Gedankenstriche.** Lieber Punkt oder Komma.
- Reine Bedienschritte (Installation, Steuerung, Bild sichern) bleiben schlicht und klar.

## Entwicklung

**Node.js** braucht es nur für Hilfsskripte und Tests. Unter WSL zum Beispiel per `mamba create -n fadenflug nodejs` und dann `mamba activate fadenflug`.

**Lokal starten:**

```bash
python3 -m http.server 8080
# → http://localhost:8080/?mock=1
```

| URL-Schalter | Wirkung |
| --- | --- |
| `?mock=1` | Mock statt Bilderkennung: Ein Foto mit „baum“, „kirche“ oder „bogen“ im Dateinamen gilt als dieses Motiv, alles andere als nichts. Das Flugspiel endet nach 1 Sammelstück (ohne Steine). Das Labyrinth bietet einen Test-Hook (`window.__fadenflugLabyrinth`). |
| `?autopilot` | Nur für Tests: Der Drache fliegt selbst durch die freie Gasse. |
| `?mock=kaputt` | Das Modell gilt als nicht verfügbar, es bleibt der Ehrenwort-Weg. |
| `?debug` | Debug an: Die Fotojagd zeigt die Top-5-Labels mit Prozentwerten. `?debug=0` schaltet es aus. |
| `?reset` | Setzt den gesamten Spielstand zurück. |

**Automatische Tests** (Playwright, Chromium und WebKit, 390 × 844 mit Touch):

```bash
npx playwright install chromium webkit   # einmalig; fehlen Systembibliotheken: sudo npx playwright install-deps
npm test
```

- **Abgedeckt** sind der ganze Durchlauf mit Screenshots von jedem Bildschirm, der Hinweis auf die Probereise beim Testwort, die Rückfrage nach dem Kartenwort im Finale, die Tipps samt Abschlusstext, „Reise erneut antreten“, der Absturzschutz, das versteckte Menü, die Labyrinth-Regeln, die Fotojagd und das Layout bei 360 px.
- **Einträge:** Ein eigener Test prüft, dass das Skript echten und Testeintrag getrennt verwaltet und dass die App mit beiden Einträgen richtig öffnet. Dafür spielt „Probeperson“ den echten Eintrag, echte Daten kommen nicht vor.
- Die Tests funktionieren unabhängig davon, ob ein echter Eintrag existiert, solange der Testeintrag vorhanden ist.
- **Screenshots** landen in `screenshots/`. Dieser Ordner wird nie committet.

**Nach Änderungen an App-Dateien** führst du `npm run version` aus. Das aktualisiert die Cache-Version im Service Worker, damit installierte Apps die neue Fassung laden. Die Tests prüfen das.

**Weitere Hilfsskripte:**

- `npm run icons` rendert die App-Icons aus dem Drachen-SVG (`js/drache.js`).
- `npm run vendor` kopiert Schriften und Leaflet aus `node_modules` ins Repo.

**Projektaufbau:**

```
index.html, manifest.webmanifest, sw.js, robots.txt
config.js            Texte, Codewörter, Parameter
final.js             verschlüsseltes Versteck: Einträge „echt“ und „test“ (erzeugt)
lib/schatz.js        PBKDF2 + AES-GCM (Browser und Node)
js/main.js           Ablaufsteuerung
js/kopf.js           Stickrahmen, roter Faden, verstecktes Menü
js/erkennung.js      Bilderkennung mit Absturzschutz und Mock
js/extras.js         Urkunde und Hintergrundbild
js/drache.js         der Patchwork-Drache als SVG
js/szenen/           ein Modul pro Bildschirm
tools/               verschluesseln.mjs, icons.mjs, vendor.mjs, version.mjs, Wortliste
tests/               Playwright-Tests
```

**GitHub Pages:** Settings → Pages → Source „Deploy from a branch“ → Branch `main`, Ordner `/`. Jeder Push auf `main` ist nach etwa einer Minute live.

## Datenschutz

- **Versteck:** Es ist nur mit den Codewörtern **und** dem Kartenwort lesbar. Das Kartenwort existiert nur auf der Karte und steht nirgends im Repo.
- **Name:** Der Name der beschenkten Person steht nur verschlüsselt im echten Eintrag von `final.js` (Teil `willkommen`, Schlüssel ist allein das Kartenwort).
- **Was auf dem Gerät bleibt:** Nach dem Siegel speichert die App Kartenwort, Name und Spielstand nur lokal (`localStorage`). So lässt sich das Finale nach einem Neustart wieder öffnen, und „Reise erneut antreten“ kommt ohne Siegel aus. Nichts davon wird gesendet.
- **Fotos:** Sie verlassen das Gerät nicht, sondern werden lokal verkleinert und ausgewertet.
- **Karte:** Sie lädt Kacheln von OpenStreetMap, und zwar erst nach der Entschlüsselung im Finale.
- **Suchmaschinen:** `robots.txt` und `noindex` halten sie fern.

## Lizenzen

- Code: [AGPL-3.0](LICENSE)
- Schriften Fraunces, DM Sans und Great Vibes (Unterschrift auf der Urkunde): SIL Open Font License 1.1 (`fonts/`)
- [Leaflet](https://leafletjs.com) 1.9.4: BSD-2-Clause (`vendor/leaflet/`)
- Wortliste `tools/wortliste.txt`: gefiltert aus [de-7776-v1 von dys2p](https://github.com/dys2p/wordlists-de), CC0 1.0 (siehe `tools/wortliste-LIZENZ.txt`)
- [transformers.js](https://github.com/huggingface/transformers.js): Apache-2.0, wird zur Laufzeit von jsDelivr geladen
- CLIP-Modell: [Xenova/clip-vit-base-patch32](https://huggingface.co/Xenova/clip-vit-base-patch32) (OpenAI CLIP, MIT)
- Kartendaten: © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL
