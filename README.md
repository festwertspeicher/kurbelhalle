# Kurbelhalle

Spielhalle für bis zu vier Handräder (Drehgeber + Knopf) an einem oder zwei Arduino Micros. Zehn spielbare Spiele, jedes als eigene HTML-Seite. Fünf davon gehen mit bis zu vier Spielern: Drift-Flitzer, Gipfelretter, Sternendrift, Kutterkrieg und Flammenhölle.

## Game Design Dokument

Die Regeln, Ideen und der Stand der Umsetzung jedes Spiels stehen im Game Design Dokument „Handrad-Arcade – Spielkonzepte“: https://claude.ai/artifact/CG3Q3bC1f6GXyQ7VtdXVHm (Link oben in der Lobby und auf jeder Spielseite).

## Starten

1. `index.html` in **Chrome oder Edge** öffnen (Doppelklick reicht). Firefox und Safari können kein Web Serial.
2. **Handrad verbinden** klicken und den Arduino wählen.
3. Rad 1 wählt ein Spiel, Knopf 1 startet es. Zurück zur Spielwahl: zwei Knöpfe 2 Sekunden halten, Esc, oder „← Spielwahl“.

Ohne Handrad geht alles mit der Tastatur: Q/A, W/S, E/D, R/F = Rad 1–4 drehen, 1/2/3/4 = Knöpfe.

## Zwei Micros (Spieler 3 und 4)

Beide Micros bekommen **dieselbe Firmware** (`arduino/handrad_micro`). Die Board-ID vergibt die Webseite beim Verbinden:

1. **Handrad verbinden** → ersten Micro wählen. Er wird **Micro 1** und liefert Rad 1–2.
2. **+ Handrad** → den anderen COM-Port wählen. Er wird **Micro 2** und liefert Rad 3–4 (mit nur einem angeschlossenen Rad: Rad 3).
3. Sitzen die Räder andersherum am Automaten, **Tauschen** klicken.

Die Spiele merken davon nichts, sie sehen ein Gerät mit vier Rädern. Ein Klick auf den grünen Verbinden-Knopf trennt beide Micros. Beim automatischen Wiederverbinden (siehe unten) bekommen die Micros ihre Nummer in der Reihenfolge, in der Chrome sie liefert; passt sie nicht, einmal **Tauschen**. Spiele für drei Spieler nutzen Rad 1–3, das vierte Rad ist dort ohne Funktion. Die Testseite `werkzeuge/handrad_test.html` prüft immer einen Micro.

Optional als kleiner Webserver (dann merkt sich Chrome die Freigabe zuverlässiger, siehe unten):

```
python -m http.server 8000
```

und `http://localhost:8000` öffnen.

## Wie die Verbindung beim Spielwechsel bestehen bleibt

Eine Web-Serial-Verbindung gehört immer zu genau einer geöffneten Seite. Wechselt das Browserfenster auf eine andere Seite, schließt der Browser den Port.

Deshalb ist `index.html` die **Hülle**:

- Die Lobby öffnet den Port einmal und behält ihn.
- Jedes Spiel ist eine eigene Seite (`spiele/*.html`), die die Lobby in einem **iframe** lädt.
- Jede Zeile vom Handrad (`E,…` Drehung, `B,…` Knopf) rechnet die Lobby in Spielnummern um (Micro 2 → Rad 3–4) und reicht sie per `postMessage` an das Spiel weiter. Ton an/aus und der Verbindungsstatus laufen genauso.
- Das Spiel erkennt am Fensternamen `kurbelhalle-lobby`, dass es eingebettet ist, und blendet seine eigene Leiste aus.
- Die Adresse merkt sich das laufende Spiel (`index.html#flammenhoelle`): Neu laden öffnet es wieder, die Zurück-Taste des Browsers führt zur Spielwahl.
- Spielübersicht und Game Design Dokument öffnen sich in einem **neuen Tab**, damit die Lobby mit ihrer Verbindung offen bleibt.

Jede Spielseite funktioniert auch **allein** (zum Entwickeln): Sie hat dann eine eigene Leiste mit „Handrad verbinden“. Hat Chrome den Arduino für diese Adresse schon einmal freigegeben, verbindet sich die Seite beim Laden von selbst (`navigator.serial.getPorts()`). Bei `http://localhost` klappt das zuverlässig, bei per Doppelklick geöffneten Dateien je nach Chrome-Version nicht immer – dann einmal auf „Handrad verbinden“ klicken.

## Aufbau

```
index.html                  Lobby / Spielwahl (hält die Handrad-Verbindung)
uebersicht.html             Spielübersicht: alle 17 Spielideen mit laufenden Vorschauen (die zehn spielbaren sind grün markiert)
spiele/                     eine HTML-Seite pro Spiel
  driftflitzer.html  rausschrubben.html  aufsendung.html  baustellenballett.html  gipfelretter.html
  schleusenwaerter.html  sternendrift.html  flammenhoelle.html  kutterkrieg.html  trockenefuesse.html
css/
  spiel.css                 gemeinsames Layout der Spielseiten (Akzentfarbe je Spiel im <body style="--accent:…">)
  lobby.css  uebersicht.css  handrad_test.css
js/
  gemeinsam/helfer.js       Zeichen-Helfer, Text, Zufall, Avatare, Spielerfarben
  gemeinsam/eingabe.js      Handrad (Web Serial, Handshake, Wiederverbinden), Tastatur, Touch, Einbettung
  gemeinsam/kit.js          Start- und Endbildschirme (einsteigen, Figur bestätigen, Countdown, Ergebnis)
  gemeinsam/sprites.js      gemeinsame Pixel-Sprites
  sound/chip.js             Chiptune-Klangmaschine: Synthesizer, Schlagzeug, Komponist, Abspielen
  sound/<spiel>.js          Soundtrack und Effekte eines Spiels (auch für die Spiele, die es bisher nur im GDD gibt)
  sound/spielwahl.js        Musik und Klicks der Lobby
  spiele/<spiel>.js         die Spiellogik, eine Datei pro Spiel (+ Strecke/Kulisse/Figuren, wo nötig)
  lobby.js                  Spielwahl, Weiterleitung an das Spiel, Spielliste GLIST
  uebersicht.js             Vorschau-Szenen der Spielübersicht
  werkzeuge/handrad_test.js
bilder/vorschau/            Vorschaubilder der Spielwahl (Screenshots aus den Spielen)
bilder/uebersicht/          Screenshots für die Spielübersicht (Spielwahl, Spielerauswahl, zehn Spiele)
werkzeuge/handrad_test.html Testseite: Rohdaten, Drehrichtung und Knöpfe prüfen
arduino/                    Sketche für den Arduino Micro (Handrad, Pin-Test, Taster-Test)
```

Es gibt keinen Build-Schritt: Datei ändern, Seite neu laden.

## Bearbeiten

- **Spiel ändern:** `js/spiele/<spiel>.js`. Ganz oben stehen die Stellschrauben als Konstanten (z. B. in Flammenhölle `SNAP` = Rasten pro Fangpunkt, `WAITFIX` = Wartezeit im Fenster, Flugzeiten der Tiere; in Kutterkrieg `RUD`, `TANG`, `FREE`; in Gipfelretter `BAND`, `HOVER`).
- **Musik und Effekte:** `js/sound/<spiel>.js`. Jede Datei meldet sich mit `Chip.add('kürzel', {track, sfx, kits})` an:
  - `track`: Tempo (`bpm`), Tonart (`root`, `mode`), Akkordfolge (`prog`), Bass, Schlagzeug (`drums`), Melodie `mel` als Notenliste (`'F#5:4'` = Note F#5, vier Sechzehntel lang, `r:4` = Pause).
  - `sfx`: Effekte nach Namen, im Spiel abgespielt mit `Snd.fx('Name')`. Bausteine wie `arp`, `nz` (Rauschen), `blip`, `ding` stehen über `Chip.lib` bereit.
  - `kits`: eigene Schlagzeug-Muster des Spiels (k = Kick, s = Snare, h = Hi-Hat, c = Rimshot, u/x = Dampfstöße, w = Pfiff).
  Die Klangmaschine selbst (`js/sound/chip.js`) muss man dafür nicht anfassen.
- **Aussehen der Leiste:** `css/spiel.css` bzw. `css/lobby.css`.
- **Spielwahl-Texte:** `GLIST` in `js/lobby.js`.

## Ein neues Spiel einhängen

1. Eine vorhandene Seite in `spiele/` kopieren, Titel, Akzentfarbe und die eingebundenen Skripte anpassen.
2. Spiellogik nach `js/spiele/<neu>.js`. Eingabe holt man sich mit `const inp=new Input(cv,Tastenrate);setupBar(inp,cv);` und in jedem Frame `inp.frame(dt)` (liefert `d[0..3]` Drehschritte und `press[0..3]`). Für die Figurenwahl `kitJoin(inn,dt,startGame,4)` – die 4 erlaubt vier Spieler, ohne sie sind es drei.
3. In `js/lobby.js` einen Eintrag in `GLIST` ergänzen (`id`, `f` = Dateiname ohne `.html`, Texte) und ein Bild `bilder/vorschau/<datei>.png` (1000 × 562) ablegen.

## Protokoll des Arduino

Der Sketch sendet 115200 Baud, eine Zeile pro Ereignis:

- `HANDRAD,2,1` – beim Start und als Antwort auf `?` (beide Micros antworten gleich; die Board-ID kommt von der Webseite) (die Seite fragt alle 2,5 s nach, Handshake)
- `E,<rad1>,<rad2>` – Drehschritte seit der letzten Zeile (100 Schritte pro Umdrehung, im Uhrzeigersinn positiv; ein drittes Rad käme als weiterer Wert dazu)
- `B,<rad>,<0|1>` – Knopf losgelassen / gedrückt (Rad ab 0 gezählt)
