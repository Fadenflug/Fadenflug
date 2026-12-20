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
  // besteht aus diesen drei Wörtern plus dem Kartenwort.
  codewoerter: {
    garn: 'MASCHE',
    foto: 'LICHTERGLANZ',
    flug: 'DRACHENFLUG',
  },

  allgemein: {
    hallo: 'Hallo du!',
    weiter: 'Weiter',
    tipp: 'Tipp anzeigen',
    nochEinTipp: 'Noch ein Tipp',
    fadenGefunden: 'Faden gefunden',
    keineTippsMehr: 'Mehr verrät der Drache nicht.',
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
    danach: 'Danach öffnest du Fadenflug über das neue Symbol, und das Abenteuer beginnt dort.',
    ohne: 'Ohne Installation weiterspielen',
  },

  siegel: {
    titel: 'Ein versiegelter Brief',
    text: 'Bevor der Drache dir sein Geheimnis anvertraut: Nenne das Wort, das auf deiner Karte steht.',
    platzhalter: 'Das Wort von deiner Karte',
    knopf: 'Siegel brechen',
    pruefen: 'Das Siegel wird geprüft …',
    falsch: 'Das Siegel hält … schau nochmal genau auf deine Karte.',
    leer: 'Ohne Wort bleibt das Siegel stumm.',
  },

  begruessung: {
    titel: 'Sei gegrüßt, {name}!',
    absaetze: [
      'Hoch über den Wolken, dort, wo der Wind nach Zimt und Abenteuer riecht, zieht seit Jahrhunderten ein Drache seine Kreise. Sein Name: Fadenflug. Genäht aus den Flicken vergessener Festgewänder, gesteppt mit Goldgarn, mit zwei Knopfaugen, bei deren Anblick schon Könige weinen mussten.',
      'In seinem Hort ruht ein Schatz, so sagenumwoben, dass die Barden nur im Flüsterton von ihm singen. Er ist das Kostbarste, was Fadenflug je gefunden hat. Gelehrte streiten seit Generationen über seinen Wert. Die einen nennen ihn unbezahlbar. Die anderen: unbeschreiblich.',
      'Und heute, {name}, hat der Drache entschieden: Dieser Schatz soll dir gehören. Doch nur, wer dem roten Faden folgt, findet den Weg in den Hort.',
      'Drei Prüfungen warten auf dich. Drei Fäden gilt es zu finden. Bist du bereit?',
    ],
    knopf: 'Ich folge dem Faden',
  },

  garn: {
    titel: 'Erste Prüfung',
    untertitel: 'Die Farbenlehre',
    text: 'Der Drache hat seine Garnrollen durcheinandergebracht, ein Skandal von historischem Ausmaß. Bring sie wieder in Ordnung: von der dunkelsten Nacht bis zum hellsten Morgen.',
    anleitung: 'Tippe eine Rolle an und dann eine zweite – schon tauschen sie die Plätze.',
    umgekehrt: 'Fast! Genau andersherum 😉',
    geloest: 'Vollkommen. Der Drache wischt sich eine Träne aus dem Knopfauge.',
    // dunkel → hell; Anzahl = Buchstaben des Codeworts
    rollen: ['#3a1d3c', '#6b1e30', '#a8322e', '#cf6a33', '#d9a43a', '#efdfb4'],
    rollenNamen: ['Aubergine', 'Bordeaux', 'Rot', 'Kupfer', 'Gold', 'Creme'],
    tipps: [
      'Dunkel gehört nach links, hell nach rechts. Wie ein Sonnenaufgang, nur aus Garn.',
      'Ganz links die Aubergine, fast schwarz. Ganz rechts die Creme, beinahe weiß. Dazwischen steigt es von Bordeaux über Rot und Kupfer zu Gold.',
    ],
  },

  foto: {
    titel: 'Zweite Prüfung',
    untertitel: 'Die Fotojagd',
    text: 'Das Drachenauge sieht weiter als jedes Fernrohr, aber es verlangt Beweise. Finde drei Dinge in der Welt da draußen und halte sie im Bild fest. Die Reihenfolge ist dir überlassen.',
    fotoKnopf: 'Foto machen',
    pruefen: 'Das Drachenauge blinzelt …',
    gefunden: 'Gefunden!',
    geloest: 'Alle drei Beweise sind erbracht. Das Drachenauge ist zutiefst beeindruckt.',
    laden: 'Das Drachenauge erwacht … {p} %',
    ladenStart: 'Das Drachenauge erwacht …',
    ladenHinweis: 'Beim ersten Mal lädt es einmalig ca. 150 MB – am besten im WLAN.',
    bereit: 'Das Drachenauge ist wach.',
    fehler: 'Das Drachenauge will heute nicht aufwachen. Vielleicht fehlt das Netz?',
    streik:
      'Beim letzten Mal ist das Drachenauge auf diesem Gerät eingeschlafen – hier ist es wohl zu eng für einen ausgewachsenen Drachen. Kein Problem: Dein Ehrenwort zählt genauso viel.',
    nochmal: 'Nochmal versuchen',
    ehrenwortText: 'Ohne Drachenauge gilt dein Ehrenwort:',
    ehrenwort: 'Ehrenwort!',
    fotoFehler: 'Das Foto ließ sich nicht lesen. Versuch es bitte nochmal.',
    // Schwellenwert für die summierte Wahrscheinlichkeit der Ziel-Labels
    schwelle: 0.35,
    fehlversucheBisNotknopf: 2,
    bildGroesse: 448,
    motive: [
      {
        id: 'baum',
        name: 'Ein Weihnachtsbaum',
        nichtErkannt: 'Hmm. Das Drachenauge sieht da keinen Weihnachtsbaum. Vielleicht etwas näher ran?',
        notknopf: 'Das IST ein Weihnachtsbaum. Brille putzen, Drache!',
        labels: ['a christmas tree', 'a decorated fir tree', 'a small christmas tree decoration'],
      },
      {
        id: 'kirche',
        name: 'Eine Kirche',
        nichtErkannt: 'Hmm. Eine Kirche erkennt das Drachenauge darin nicht. Vielleicht mit Turm drauf?',
        notknopf: 'Natürlich ist das eine Kirche. Mit Turm und allem!',
        labels: ['a church', 'a church building with a steeple', 'a church interior', 'a chapel'],
      },
      {
        id: 'bogen',
        name: 'Ein Schwibbogen',
        nichtErkannt: 'Hmm. Nach Schwibbogen sieht das für das Drachenauge nicht aus. Vielleicht mit Licht an?',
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
      'Die Kirche steht meistens draußen – zieh dir was Warmes an. Den Rest findest du vielleicht schon drinnen.',
      'Fotografiere das Motiv möglichst groß und hell. Ein Schwibbogen ist der Lichterbogen aus Holz mit Kerzen, gern im Fenster.',
    ],
  },

  flug: {
    titel: 'Dritte Prüfung',
    untertitel: 'Der Fadenflug',
    text: 'Steig auf den Rücken des Drachen! Sammle {ziel} goldene Knöpfe für seinen Hort und weiche Scheren, Nadeln und Wollknäueln aus. Die sind ihm nicht geheuer.',
    steuerung: 'Halte links oder rechts auf dem Bildschirm gedrückt, um zu lenken.',
    start: 'Abheben!',
    nochmal: 'Nochmal fliegen',
    verloren: 'Autsch! Der Drache hat sich verheddert. Aber er ist zäh – und der Wind wird gnädiger.',
    pause: 'Pause. Tippe, um weiterzufliegen.',
    geloest: 'Was für ein Flug! Der Drache hat seit Jahrhunderten nicht so gestrahlt.',
    tipps: [
      'Du musst nicht jeden Knopf erwischen. Ausweichen ist wichtiger als Sammeln.',
      'Kurz tippen statt lange halten macht kleine, genaue Bewegungen. Und mit jeder Runde wird der Wind ein bisschen gnädiger.',
    ],
    spiel: {
      ziel: 15, // Knöpfe bis zum Sieg
      leben: 3,
      tempo: 0.34, // Weltgeschwindigkeit in Bildschirmhöhen pro Sekunde
      tempoZuwachs: 0.004, // pro gesammeltem Knopf
      lenkTempo: 1.15, // Bildschirmbreiten pro Sekunde
      knopfAbstand: 1.25, // Sekunden zwischen zwei Knöpfen
      hindernisAbstand: 1.05, // Sekunden zwischen zwei Hindernissen
      erleichterung: 0.88, // Faktor nach jedem verlorenen Versuch
      untergrenze: 0.55, // so leicht wird es höchstens
      schonzeit: 1.6, // Sekunden Unverwundbarkeit nach einem Treffer
    },
  },

  finale: {
    titel: 'Der Drachenhort',
    intro: 'Der Moment ist gekommen …',
    text: 'Drei Fäden hast du gefunden. Fadenflug knüpft sie zu einem einzigen roten Faden, und tief im Inneren des Berges öffnet sich ein Tor, das seit Jahrhunderten keine Menschenseele durchschritten hat.',
    knopf: 'Den Hort betreten',
    oeffnen: 'Das Tor öffnet sich …',
    karteFrage: 'Hast du deine Karte noch zur Hand?',
    karteText: 'Das Tor verlangt noch einmal das Wort von deiner Karte.',
    karteFalsch: 'Das Tor bleibt verschlossen … schau nochmal genau auf deine Karte.',
    ribbeln: 'Das Geheimnis ist eingestrickt. Zieh am roten Faden, um es aufzuribbeln.',
    versteckTitel: 'Hier ruht der Schatz',
    stelleTitel: 'Genauer gesagt',
    karteKnopf: 'In Karten öffnen',
    markerText: 'X markiert den Ort',
    vorwarnung:
      'Ein Wort noch, bevor du aufbrichst: Der Drache hat einen … sehr eigenen Geschmack. Was für ihn das Kostbarste der Welt ist, mag für andere Augen – sagen wir – eigenwillig wirken. Nimm es mit Würde entgegen.',
    extrasTitel: 'Zum Behalten',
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

  menue: {
    titel: 'Werkstatt des Drachen',
    debugAn: 'Debug einschalten',
    debugAus: 'Debug ausschalten',
    reset: 'Alles zurücksetzen',
    resetSicher: 'Wirklich alles löschen?',
    schliessen: 'Schließen',
  },
};
