# Städte in Europa – Entstehung und Entwicklung (Webseite)

## Was liegt in diesem Ordner?

- **index.html** – die fertige Seite als **eine einzige Datei** (Text, Daten, Programm und Gestaltung sind enthalten; nur die Kartenbibliothek und die Karten selbst kommen live aus dem Internet). Diese Datei hochladen, sonst nichts.
- **kartentest.html** – die Testseite für die Kartendienste (nur zum Prüfen, nicht für die SuS).
- **quellcode/** – der Quellcode zum Weiterbearbeiten (Daten in `daten/`, Logik in `js/`, Tests in `test/`). Nicht hochladen.

## So kommt die Seite zu den SuS

**Adresse für die Klasse: https://herr-stratmann.github.io/Stadtentwicklung/**

Die Seite liegt auf GitHub Pages im Repository `Herr-Stratmann/Stadtentwicklung`:
- Zweig `main`: der Quellcode (ohne Schlüssel).
- Zweig `gh-pages`: nur die fertige `index.html` (mit Schlüssel) – das ist die Seite, die ausgeliefert wird.

Die Seite muss auf einem Webspace liegen (Adresse mit `https://…`). Direkt aus Teams, OneDrive oder der Dateien-App lässt sie sich auf dem iPad nicht ausführen. Statt GitHub Pages ginge auch der Schul- oder CJD-Webspace: `index.html` in einen eigenen Ordner hochladen (dann den Referrer des Schlüssels um diese Adresse ergänzen).

**Seite aktualisieren:** `node build.mjs` baut `dist/index.html` (Schlüssel aus `local/schluessel.js`). Diese Datei auf dem Zweig `gh-pages` ersetzen (auf github.com: Zweig `gh-pages` wählen → `index.html` → Stift → neue Datei hochladen, oder per git). Nach 1–2 Minuten ist die neue Fassung online.

## Esri-Schlüssel einschränken (wichtig)

Der Schlüssel steht im Seitentext und ist damit für jeden lesbar, der die Seite öffnet. Das ist bei Kartenschlüsseln üblich, aber er sollte eingeschränkt sein:
- In ArcGIS (Developer credentials → API key) unter **Referrer** nur die Adresse eures Webspace eintragen, z. B. `https://<name>.github.io/*`.
- Unter **Privileges** nur **Basemaps** erlauben.
- Der aktuelle Schlüssel (08.12.2026) ist bereits eingeschränkt. Einen neuen Schlüssel in `quellcode/local/schluessel.js` eintragen, neu bauen und `gh-pages` aktualisieren.

Wenn der Schlüssel nicht funktioniert, läuft die Seite trotzdem: In NRW, Spanien und Frankreich springt sie automatisch auf die amtlichen Luftbilder, sonst auf Karte und Schwarzplan.

## Kurztest auf dem Schul-iPad (5 Minuten)

1. Seite im Schul-WLAN öffnen → „1 Epochen“: Europakarte mit Punkten erscheint.
2. Epoche „Hochmittelalter“ → „Lübeck“ antippen: Schwarzplan und Luftbild erscheinen nebeneinander.
3. „3 Luftbild-Quiz“: Luftbild lädt; „Hilfe: Karte“ und „Hilfe: Schwarzplan“ antippen; eine Antwort auswerten.
4. „Ergebnisse“ → „Ergebnisse kopieren“ → in OneNote einfügen.
5. Reiter „Entwicklung“ → „1 Köln im Wandel“: Das 3D-Modell erscheint; „Film starten“ und zweimal „Weiter“ antippen.
6. „3 Zeitreise“: historische Karte und Luftbild erscheinen; den Griff im Bild hin und her ziehen.
7. „4 Leitbild-Detektiv“: Luftbild lädt; eine Antwort auswerten.
8. Unter den Karten steht, welche Quelle gerade geladen ist. Bleibt dort „lädt langsam“ stehen, blockiert vermutlich der Schulfilter einen der Dienste. Diese Adressen müssen erreichbar sein: `cdn.jsdelivr.net`, `ibasemaps-api.arcgis.com`, `tiles.openfreemap.org`, `www.wms.nrw.de`, `www.ign.es`, `data.geopf.fr`.

## Ansicht „Entwicklung“ (Bau 2)

- **Köln im Wandel:** eigenes, stark vereinfachtes 3D-Modell der Kölner Innenstadt mit acht Halten nach der Zeitleiste in Diercke S. 186–189. Film-Modus mit Impulsfragen, Ebenen „Leitbild hervorheben“, „Prozesse“, „Gebäude“.
- **Leitbilder:** sieben idealtypische 3D-Modelle (Gartenstadt 1898 bis nachhaltige Stadtentwicklung) mit Steckbrief und Sprung in den Detektiv.
- **Zeitreise:** feste Bildausschnitte aus den historischen Karten von Geobasis NRW (Tranchot 1801–1828, Uraufnahme 1836–1850, Neuaufnahme 1891–1912) gegen das heutige Luftbild (DOP NRW), Datenlizenz Deutschland – Zero – 2.0. Benötigt `www.wms.nrw.de`.
- **Leitbild-Detektiv:** Live-Luftbild wie das Quiz, Merkmale nach neutralen Themen (nicht nach Leitbildern) geordnet, sieben Fälle (Köln, Essen, Bielefeld-Sennestadt). Die Ausschnitte bitte vor dem Einsatz einmal durchklicken.
- Notizen aus allen Modulen landen unter „Ergebnisse“.

## Ansicht „Gentrifizierung“ (Bau 3, Stufe 1)

Nach Diercke S. 198 f. (Wohnen im Kern der Stadt), ersetzt die frühere Einzeldatei `Gentrifizierung_3D-Modell.html`.
- **Hinweis (09.12.2026):** Der Reiter „Gentrifizierung“ ist vorübergehend ausgeblendet (`AUSGEBLENDET` in `js/reiter.js`; zum Einblenden `[]` eintragen und neu bauen).
- **Viertel im Wandel:** eigenes 3D-Altbauviertel (40 Häuser) über die fünf Phasen aus M3, Hauszustände nach M9, Ebenen Zustand/Miete/Bewohner. „▶ Abspielen“ zeigt eine Phase als Ablauf in drei Schritten (1 Häuser/Miete, 2 Wegzug, 3 Zuzug, Tempo Langsam/Normal/Schnell, ca. 15 s je Phase, länger bei vielen Umzügen, damit die Figuren nacheinander gehen; ▶ spielt immer eine ganze Phase): eine Figur je Haus, ↓ über dem Dach = Bewohner ziehen aus dem Viertel weg (Platz bleibt als Ring leer; im Modell sammeln sich die Fortgezogenen am Stadtrand), ↑ = neu zugezogen; Zähler am Stadtrand und am Eingang, am Ende eine Bilanzkarte unter dem Modell. Anhalten und „▶ Weiter“ jederzeit möglich. Haus antippen (oder in der Liste wählen) → Aufriss mit Wohnungen und Laden. „Modell (M3) einblenden“ zeigt unter dem Viertel das Kurvendiagramm mit mitlaufendem Zeitstrich und den Trends der Phase; eine angetippte Gruppe bleibt im Viertel farbig und lässt sich so verfolgen. Eingriffe der Stadt (gekennzeichnet „Zusatz, nicht im Buch“).
- **Modell (M3):** schematisches Diagramm ohne Zahlen, gekoppelt an die Zeit des Viertels; Zeitband (Ergänzung Cornelsen), Mietkurve (Annahme); Aufgabe 3: In-Situ-Kurve zeichnen, begründen, dann aufdecken – erst danach ist der In-Situ-Schalter im Viertel frei.
- **Lebendiges Diagramm:** 16 Karten (Gruppe, Phase, Bewegung), Prüfen mit Erklärung; richtig gelegte Personen erscheinen im Viertel. „Karten drucken“ liefert Rollenkarten und Bodenplan ohne Lösungen.
- **Modell und Wirklichkeit:** Berlin-Friedrichshain-Kreuzberg je Phase, M9-Zuordnung, Modelltest für ein eigenes Viertel, Grenzen des Modells, Aufgabe 4 mit Schreibstütze.
- Lehrkraft-Hinweise und Lösungen stehen nicht auf der Seite, sondern im Projektdokument `Materialien/Lehrkraft_Gentrifizierung.md` bzw. im Fachinhalte-Dokument.
- Noch nicht enthalten (Stufe 2): Rundgang zu Fuß und „Wohnung innen“.

## Inhalte ändern

Alle Texte, Städte und Aufgaben stehen in `quellcode/daten/`. Nach Änderungen im Ordner `quellcode` ausführen: `npm install`, `npm test`, `node build.mjs` → neue Datei `dist/index.html`. Oder einfach mir die Änderung nennen.
