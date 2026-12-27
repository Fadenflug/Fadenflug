// Fadenflug – zentrale Konfiguration.
// Alle Texte, Codewörter, Foto-Motive, Spielparameter und Farben stehen hier.
// {name} wird nach dem Siegel durch den entschlüsselten Namen ersetzt.
//
// ACHTUNG: Werden die Codewörter geändert, muss final.js neu erzeugt werden
// (node tools/verschluesseln.mjs), sonst lässt sich das Versteck nicht öffnen.

export const CONFIG = {
  name: 'Fadenflug', // Name von App und Drache

  farben: {
    leinen: '#efe7d9',
    papier: '#fbf7ef',
    tinte: '#2a2730',
    rot: '#b3332f',
    gruen: '#2f5d50',
    gold: '#c99a2e',
    holz: '#c8a57a',
  },

  // Reihenfolge = Reihenfolge der Aufgaben. Der Schlüssel des Verstecks
  // besteht aus diesen Wörtern plus dem Kartenwort.
  codewoerter: {
    garn: 'MASCHE',
    labyrinth: 'NADELÖHR',
    foto: 'LICHTERGLANZ',
    flug: 'DRACHENFLUG',
  },

  allgemein: {
    hallo: 'Hallo du!',
    weiter: 'Weiter',
    tipp: 'Tipp anzeigen',
    nochEinTipp: 'Noch ein Tipp',
    fadenGefunden: 'Faden gefunden',
    keineTippsMehr: 'Mehr weiß selbst der Drache nicht.',
  },

  install: {
    titel: 'Bevor die Reise beginnt',
    intro:
      'Fadenflug wohnt am liebsten auf deinem Home-Bildschirm. Dort ist er sicher vor Wind, Wetter und versehentlich geschlossenen Tabs. Hol ihn in drei kleinen Schritten zu dir:',
    ios: [
      { titel: 'Teilen', text: 'Tippe unten auf das Teilen-Symbol.' },
      { titel: 'Zum Home-Bildschirm', text: 'Scrolle im Menü nach unten und wähle „Zum Home-Bildschirm“.' },
      { titel: 'Hinzufügen', text: 'Tippe oben rechts auf „Hinzufügen“ und öffne die App dann über das Drachen-Symbol.' },
    ],
    iosNeu: { titel: 'Teilen', text: 'Tippe auf ••• neben der Adresse und dann auf „Teilen“.' },
    umschalter: 'Ich sehe das Symbol nicht',
    umschalterZurueck: 'Doch, ich sehe es',
    crios:
      'Du bist in Chrome unterwegs. Tippe oben rechts in der Adressleiste auf das Teilen-Symbol und dann auf „Zum Home-Bildschirm“.',
    androidKnopf: 'Als App installieren',
    androidText: 'Ein Tipp genügt, und Fadenflug zieht auf deinen Startbildschirm.',
    sonstige:
      'Öffne das Browser-Menü und wähle „Zum Startbildschirm hinzufügen“ oder „App installieren“.',
    danach: 'Danach geht es über das neue Drachen-Symbol weiter.',
    ohne: 'Ohne Installation weiterspielen',
  },

  siegel: {
    titel: 'Ein versiegelter Brief',
    text: 'Bevor der Drache dir sein Geheimnis anvertraut: Nenne die Wörter, die auf deiner Karte stehen.',
    notiz: 'Der Reihe nach wie auf der Karte, mit Leerzeichen dazwischen. Ob groß oder klein, ist dem Siegel egal.',
    platzhalter: 'Die Wörter von deiner Karte',
    knopf: 'Siegel brechen',
    pruefen: 'Das Siegel wird geprüft …',
    falsch: 'Das Siegel hält. Siegel sind pingelig und achten auch auf die Reihenfolge der Wörter.',
    leer: 'Ohne Wörter bricht kein Siegel.',
    // Erscheint, wenn sich mit dem Testwort der Testeintrag geöffnet hat
    probeTitel: 'Eine Probereise',
    probeText:
      'Mit diesem Wort öffnet sich nicht der echte Brief, sondern ein Probebrief. Die Reise funktioniert genauso, führt am Ende aber nur zu einem ausgedachten Versteck.',
    probeStart: 'Probereise starten',
    probeZurueck: 'Zurück zum Siegel',
  },

  begruessung: {
    titel: 'Sei gegrüßt, {name}!',
    absaetze: [
      'Hoch über den Wolken zieht ein Drache seine Kreise: Fadenflug, genäht aus den Flicken vergessener Festgewänder, mit zwei Knopfaugen, bei deren Anblick schon Könige weinen mussten.',
      'In seinem Hort ruht ein sagenumwobener Schatz. Gelehrte nennen ihn unbezahlbar, andere: unbeschreiblich. Und heute, {name}, soll er dir gehören.',
      'Folge dem roten Faden: vier Prüfungen, vier Fäden. Bist du bereit?',
    ],
    knopf: 'Ich folge dem Faden',
  },

  garn: {
    titel: 'Erste Prüfung',
    untertitel: 'Die Farbenlehre',
    text: 'Der Drache hat seine Garnrollen durcheinandergebracht, ein Skandal von historischem Ausmaß. Bring sie wieder in Ordnung: von der dunkelsten Nacht bis zum hellsten Morgen.',
    anleitung: 'Tippe eine Rolle an und dann eine zweite. Schon tauschen sie die Plätze.',
    umgekehrt: 'Fast! Genau andersherum 😉',
    geloest: 'Vollkommen. Der Drache wischt sich eine Träne aus dem Knopfauge.',
    // dunkel → hell; Anzahl = Buchstaben des Codeworts
    rollen: ['#3a1d3c', '#6b1e30', '#a8322e', '#cf6a33', '#d9a43a', '#efdfb4'],
    rollenNamen: ['Aubergine', 'Bordeaux', 'Rot', 'Kupfer', 'Gold', 'Creme'],
    tipps: [
      'Fadenflug fängt immer links mit der dunkelsten Rolle an und arbeitet sich dann Rolle für Rolle zum Hellen vor.',
      'Ganz links die Aubergine, fast schwarz. Ganz rechts die Creme, beinahe weiß. Dazwischen steigt es von Bordeaux über Rot und Kupfer zu Gold.',
    ],
  },

  labyrinth: {
    titel: 'Zweite Prüfung',
    untertitel: 'Der Irrgarten',
    text: 'Fadenflug muss einen Flicken annähen, aber zwischen Garnrolle und Nadel liegt ein gesteppter Irrgarten, in dem sich schon ganze Ritterheere verlaufen haben.',
    anleitung: 'Zieh den roten Faden mit dem Finger von der Garnrolle bis ins Nadelöhr.',
    notiz: 'Sackgasse? Fass das Fadenende an und zieh es den Weg zurück.',
    amEnde: 'Fass den Faden an seinem Ende an, beim roten Punkt.',
    geloest: 'Eingefädelt! Der Drache näht vor lauter Begeisterung gleich drei Flicken auf einmal an.',
    spalten: 9,
    zeilen: 7,
    // Aus so vielen zufälligen Labyrinthen wird das mit dem längsten Lösungsweg genommen
    kandidaten: 25,
    tipps: [
      'Fadenflug schummelt hier gern ein bisschen und sucht den Weg vom Nadelöhr aus rückwärts.',
      'Auch Fadenflug verläuft sich hier regelmäßig. Ihm hilft es, erst mit den Augen einen Weg zu suchen und dann den Faden zu ziehen.',
    ],
  },

  foto: {
    titel: 'Dritte Prüfung',
    untertitel: 'Die Fotojagd',
    text: 'Das Drachenauge sieht weiter als jedes Fernrohr, aber es verlangt Beweise. Finde drei Dinge in der Welt da draußen und halte sie im Bild fest. Die Reihenfolge ist dir überlassen.',
    fotoKnopf: 'Foto machen',
    pruefen: 'Das Drachenauge blinzelt …',
    gefunden: 'Gefunden!',
    geloest: 'Alle drei Beweise sind erbracht. Das Drachenauge ist zutiefst beeindruckt.',
    laden: 'Das Drachenauge erwacht … {p} %',
    ladenStart: 'Das Drachenauge erwacht …',
    ladenHinweis: 'Beim ersten Mal lädt es einmalig ca. 150 MB, am besten im WLAN.',
    bereit: 'Das Drachenauge ist wach.',
    fehler: 'Das Drachenauge will heute nicht aufwachen. Vielleicht fehlt das Netz?',
    streik:
      'Beim letzten Mal ist das Drachenauge auf diesem Gerät eingeschlafen. Hier ist es wohl zu eng für einen ausgewachsenen Drachen. Kein Problem: Dein Ehrenwort zählt genauso viel.',
    nochmal: 'Nochmal versuchen',
    ehrenwortText: 'Ohne Drachenauge gilt dein Ehrenwort:',
    ehrenwort: 'Ehrenwort!',
    fotoFehler: 'Mit diesem Foto kommt das Drachenauge nicht zurecht. Magst du ein neues machen?',
    // Schwellenwert für die summierte Wahrscheinlichkeit der Ziel-Labels
    schwelle: 0.35,
    fehlversucheBisNotknopf: 3,
    bildGroesse: 448,
    motive: [
      {
        id: 'baum',
        name: 'Ein Weihnachtsbaum',
        nichtErkannt: 'Das Drachenauge kneift die Augen zusammen, aber einen Weihnachtsbaum erkennt es nicht. Vielleicht etwas näher?',
        notknopf: 'Das IST ein Weihnachtsbaum. Brille putzen, Drache!',
        labels: ['a christmas tree', 'a decorated fir tree', 'a small christmas tree decoration'],
      },
      {
        id: 'kirche',
        name: 'Eine Kirche',
        nichtErkannt: 'Das Drachenauge sieht vieles, nur keine Kirche. Passt der Turm vielleicht noch mit aufs Bild?',
        notknopf: 'Natürlich ist das eine Kirche. Mit Turm und allem!',
        labels: ['a church', 'a church building with a steeple', 'a church interior', 'a chapel'],
      },
      {
        id: 'bogen',
        name: 'Ein Schwibbogen',
        nichtErkannt: 'Das Drachenauge ist sich nicht sicher. Mit brennenden Lichtern erkennt es einen Schwibbogen leichter.',
        notknopf: 'Doch, das ist ein Schwibbogen! Erzgebirge, hallo?!',
        labels: [
          'a wooden candle arch with electric candles',
          'a christmas candle arch in a window',
          'an illuminated arch-shaped christmas decoration',
        ],
      },
    ],
    ablenker: [
      'a room', 'a person', 'a face', 'a wall', 'a table', 'a houseplant', 'a lamp', 'a house',
      'a screen', 'a book', 'a cup', 'a bottle', 'a toy', 'food', 'a street', 'a car',
      'a blurry photo', 'a dark photo',
    ],
    tipps: [
      'Das Drachenauge ist nicht mehr das jüngste. Je größer und heller das Motiv im Bild ist, desto eher glaubt es dir.',
      'Am liebsten hat es nur ein Motiv im Bild. Beim Schwibbogen hilft es, wenn die Lichter brennen, bei der Kirche, wenn der Turm mit drauf ist.',
    ],
  },

  flug: {
    titel: 'Vierte Prüfung',
    untertitel: 'Der Fadenflug',
    text: 'Steig auf den Rücken des Drachen! Sammle {ziel} Knöpfe und Garnrollen für seinen Hort und weich dem Steinschlag aus.',
    sammeln: 'Sammeln',
    ausweichen: 'Ausweichen',
    steuerung: 'Halte links oder rechts auf dem Bildschirm gedrückt, um zu lenken.',
    start: 'Abheben!',
    nochmal: 'Nochmal fliegen',
    verloren: 'Autsch! Der Drache hat sich verheddert. Aber er ist zäh, und der Wind wird gnädiger.',
    pause: 'Pause. Tippe, um weiterzufliegen.',
    geloest: 'Was für ein Flug! Der Drache hat seit Jahrhunderten nicht so gestrahlt.',
    tipps: [
      'Fadenflug lässt lieber eine Garnrolle liegen, als einen Stein mitzunehmen.',
      'Mit kurzem Tippen lenkt er ganz behutsam. Und mit jeder Runde wird der Wind ein bisschen gnädiger.',
    ],
    spiel: {
      ziel: 15, // Knöpfe und Garnrollen bis zum Sieg
      leben: 3,
      // Am Anfang bewusst schwer; jede Niederlage macht es leichter (bis zur Untergrenze).
      // Eine unsichtbare freie Gasse garantiert, dass es immer einen Weg durch die Steine gibt.
      tempo: 0.6, // Weltgeschwindigkeit in Bildschirmhöhen pro Sekunde
      tempoZuwachs: 0.009, // pro gesammeltem Teil
      lenkTempo: 1.15, // Bildschirmbreiten pro Sekunde
      knopfAbstand: 1.2, // Sekunden zwischen zwei Sammelstücken
      hindernisAbstand: 0.28, // Sekunden zwischen zwei Steinreihen
      steineProReihe: 5, // höchstens so viele Steine pro Reihe
      gasseSpiel: 0.12, // Spielraum der freien Gasse (in Drachengrößen) – wächst mit jeder Niederlage
      gasseTempo: 0.55, // wie schnell die Gasse seitlich wandert (Anteil des Lenktempos)
      sammelInGasse: 0.25, // Anteil der Sammelstücke, die sicher in der Gasse liegen
      erleichterung: 0.82, // Faktor nach jedem verlorenen Versuch
      untergrenze: 0.4, // so leicht wird es höchstens
      schonzeit: 0.7, // Sekunden Unverwundbarkeit nach einem Treffer
    },
  },

  finale: {
    titel: 'Der Drachenhort',
    intro: 'Der Moment ist gekommen …',
    text: 'Vier Fäden hast du gefunden. Fadenflug knüpft sie zu einem einzigen roten Faden, und tief im Inneren des Berges öffnet sich ein Tor, das seit Jahrhunderten keine Menschenseele durchschritten hat.',
    knopf: 'Den Hort betreten',
    oeffnen: 'Das Tor öffnet sich …',
    karteFrage: 'Hast du deine Karte noch zur Hand?',
    karteText: 'Das Tor verlangt noch einmal die Wörter von deiner Karte, in derselben Reihenfolge.',
    karteFalsch: 'Das Tor bleibt verschlossen. Es ist genauso pingelig wie das Siegel und achtet ebenfalls auf die Reihenfolge.',
    ribbeln: 'Das Geheimnis ist eingestrickt. Zieh am roten Faden, um es aufzuribbeln.',
    versteckTitel: 'Hier ruht der Schatz',
    stelleTitel: 'Genauer gesagt',
    karteKnopf: 'In Karten öffnen',
    markerText: 'X markiert den Ort',
    vorwarnung:
      'Ein Wort noch, bevor du aufbrichst: Der Drache hat einen … sehr eigenen Geschmack. Was für ihn das Kostbarste der Welt ist, mag für andere Augen, sagen wir, eigenwillig wirken. Nimm es mit Würde entgegen.',
    extrasTitel: 'Zum Behalten',
    nochmalText: 'Die Reise war zu schön, um schon vorbei zu sein?',
    nochmalKnopf: 'Reise erneut antreten',
    urkundeKnopf: 'Urkunde',
    wallpaperKnopf: 'Hintergrundbild',
    sichernHinweis: 'Halte das Bild gedrückt und wähle „Zu Fotos hinzufügen“.',
    schliessen: 'Schließen',
    urkunde: {
      titel: 'Urkunde',
      zeile1: 'Hiermit wird feierlich bestätigt, dass',
      zeile2: 'dem roten Faden bis in den Drachenhort gefolgt ist',
      ernennung: 'Offiziell ernannte Drachenflüsterin',
      unterschrift: 'Fadenflug, Hüter des Horts',
    },
  },

  // Seite vor einer zweiten (dritten, …) Reise – ohne Siegel und Kartenwort
  nochmal: {
    ueberzeile: 'Ein weiterer Brief von Fadenflug',
    titel: 'Noch einmal, {name}? Wirklich?',
    absaetze: [
      'Fadenflug ist so aus dem Häuschen, dass er vor Freude drei Loopings hintereinander geflogen ist. Und einen vierten, aus Versehen.',
      'Seit Jahrhunderten wollte niemand zweimal mit ihm reisen. Die Garnrollen hat er natürlich schon wieder durcheinandergebracht. Rein zufällig, versteht sich.',
    ],
    zaehler: 'Das wird deine {n}. Reise mit dem Drachen.',
    knopf: "Los geht's!",
    zurueck: 'Doch lieber zurück zum Hort',
  },

  menue: {
    titel: 'Werkstatt des Drachen',
    debugAn: 'Debug einschalten',
    debugAus: 'Debug ausschalten',
    reset: 'Alles zurücksetzen',
    resetSicher: 'Wirklich alles löschen?',
    schliessen: 'Schließen',
  },
};
