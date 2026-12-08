# Städte in Europa – Entstehung und Entwicklung (Webseite)

## Was liegt in diesem Ordner?

- **index.html** – die fertige Seite als **eine einzige Datei** (Text, Daten, Programm und Gestaltung sind enthalten; nur die Kartenbibliothek und die Karten selbst kommen live aus dem Internet). Diese Datei hochladen, sonst nichts.
- **kartentest.html** – die Testseite für die Kartendienste (nur zum Prüfen, nicht für die SuS).
- **quellcode/** – der Quellcode zum Weiterbearbeiten (Daten in `daten/`, Logik in `js/`, Tests in `test/`). Nicht hochladen.

## So kommt die Seite zu den SuS

Die Seite muss auf einem Webspace liegen (Adresse mit `https://…`). Direkt aus Teams, OneDrive oder der Dateien-App lässt sie sich auf dem iPad nicht ausführen.

Möglichkeiten (eine reicht):
1. **Schul- oder CJD-Webspace:** `index.html` in einen eigenen Ordner hochladen, z. B. `…/stadtentstehung/index.html`.
2. **GitHub Pages (kostenlos):** neues öffentliches Repository anlegen, `index.html` hochladen, unter *Settings → Pages* „Deploy from branch“ wählen. Adresse: `https://<name>.github.io/<repository>/`.
3. **Netlify Drop:** Ordner mit `index.html` auf app.netlify.com/drop ziehen.

Den Link dann in Teams oder OneNote an die Lerngruppe geben.

## Esri-Schlüssel einschränken (wichtig)

Der Schlüssel steht im Seitentext und ist damit für jeden lesbar, der die Seite öffnet. Das ist bei Kartenschlüsseln üblich, aber er sollte eingeschränkt sein:
- In ArcGIS (Developer credentials → API key) unter **Referrer** nur die Adresse eures Webspace eintragen, z. B. `https://<name>.github.io/*`.
- Unter **Privileges** nur **Basemaps** erlauben.
- Da der Schlüssel im Chat stand: bei Gelegenheit einen neuen erzeugen und mir geben (oder in `quellcode/local/schluessel.js` eintragen und neu bauen).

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
- **Leitbild-Detektiv:** Live-Luftbild wie das Quiz, sieben Fälle (Köln, Essen, Bielefeld-Sennestadt). Die Ausschnitte bitte vor dem Einsatz einmal durchklicken.
- Notizen aus allen Modulen landen unter „Ergebnisse“.

## Inhalte ändern

Alle Texte, Städte und Aufgaben stehen in `quellcode/daten/`. Nach Änderungen im Ordner `quellcode` ausführen: `npm install`, `npm test`, `node build.mjs` → neue Datei `dist/index.html`. Oder einfach mir die Änderung nennen.
