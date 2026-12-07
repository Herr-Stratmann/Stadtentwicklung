# Umsetzungsplan: Artefakt „Stadtentstehung“ (Bau 1, Ansicht „Entstehung“)

Kopie des Projektdokuments `Materialien/Plan_Artefakt_Stadtentstehung_Bau1.md` (Stand 07.12.2026). Design: `Materialien/Design_Artefakt_Stadtentstehung_und_Stadtentwicklung.md` (Kopie in `docs/design.md`).

**Ziel:** Eine iPad-taugliche, selbst bedienbare Seite, auf der SuS Entstehungsepochen europäischer Städte erarbeiten (Steckbriefe, Lagetypen) und Live-Luftbild-Ausschnitte begründet einer Epoche zuordnen.

**Architektur:** Handgebautes HTML-Artefakt aus mehreren Dateien (index.html, css, ES-Module, Datenmodule). Reine Logik in testbaren Modulen ohne DOM; Darstellung und Karte (MapLibre GL) in eigenen Modulen. „Entwicklung“ nur als Reiter mit Hinweis „folgt“.

**Technik:** HTML/CSS/ES-Module, MapLibre GL JS (cdn.jsdelivr.net), `node --test`, Git, Veröffentlichung mit `mcp__claude-artifacts__`.

## Globale Vorgaben

- Sprache Deutsch; Fachbegriffe nach Diercke S. 184–189, Belege nur als Seitenangabe („D 185 M6“).
- Keine Diercke-Abbildungen; Schemata selbst gezeichnet (SVG).
- Ergänzte Merkmale tragen sichtbar „nicht aus Diercke“.
- Epochen-IDs: `roemerzeit`, `fruehmittelalter`, `hochmittelalter`, `spaetmittelalter`, `fruehe_neuzeit`, `industrialisierung`, `jh20`. Colonia: 50 n. Chr.
- „Lagetypen“ ist Arbeitsbegriff; Lagefaktoren `lagebedingt` (Furt, Bucht, Rohstoffe) und `funktional` (Handelswegkreuzung, Verteidigung).
- Ansichten: `luftbild`, `karte`, `schwarzplan`. Hilfereihenfolge `luftbild → karte → schwarzplan`; Hilfen angezeigt, nie abgezogen.
- Zoom je Aufgabe 15–18; `maxBounds`; MapLibre `pixelRatio: 1`; Raster 256 px JPEG.
- Luftbild: Esri World Imagery mit API-Schlüssel; Ersatz automatisch: Geobasis NRW (DE-NW), IGN PNOA (ES), IGN Géoplateforme (FR). Karte/Schwarzplan: OpenFreeMap. Quellenangaben sichtbar.
- Keine Google-/Bing-Kacheln, kein Login, kein Tracking, kein localStorage als Pflicht, kein Download.
- Touch: kein Hover, kein Drag-and-drop; Pinch nur in der Karte.
- Datierungen und Städtezuordnungen nur mit geprüfter Quelle (URL).

## Prüfschwerpunkte (Review Focus)

1. Esri-Schlüssel ungültig/Kontingent erschöpft/Dienst gesperrt → automatischer Wechsel auf amtlichen Ersatz bzw. Karte; Quiz bleibt lösbar (Task 3).
2. Langsames WLAN → Ladeanzeige; nach `LADE_TIMEOUT_MS` (Start 8000) nächste Quelle (Task 3).
3. Stadt ohne amtlichen Ersatz bei Esri-Ausfall → Hinweis „Luftbild gerade nicht verfügbar“, Start in `karte` (Task 3).
4. Auswerten ohne Auswahl / Ändern nach Lösung → „Auswerten“ erst ab einer Epoche aktiv; nach Auswertung gesperrt, „Nochmal“ setzt zurück (Task 4).
5. iPad-Drehung → `map.resize()`, Ausschnitt bleibt in `maxBounds` (Task 5).

---

### Task 0: Spike – Erreichbarkeit und Ladezeit der Kartendienste (Wegwerf-Code)

**Dateien:** `spike/index.html`

- [ ] Schritt 1: `mcp__claude-artifacts__guide` (pages) lesen; `list_types` (erwartet: kein passender Typ).
- [ ] Schritt 2: Kachel-URLs ermitteln: Geobasis NRW WMTS GetCapabilities auf EPSG:3857 prüfen, sonst WMS mit `{bbox-epsg-3857}`; PNOA (`https://www.ign.es/wmts/pnoa-ma`), IGN FR (`https://data.geopf.fr/wmts`, `ORTHOIMAGERY.ORTHOPHOTOS`), Esri `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=…`, OpenFreeMap `https://tiles.openfreemap.org/planet`.
- [ ] Schritt 3: Spike-Seite mit Kacheln nebeneinander (Köln Altstadt, Zoom 16) veröffentlichen; Zeit bis `idle` je Dienst anzeigen.
- [ ] Schritt 4 (Florian): Esri-API-Schlüssel anlegen (Referrer auf Artefakt-Adresse), übermitteln; Test auf Schul-iPad im Schul-WLAN, Screenshot.
- [ ] Schritt 5: Ergebnis ins Design eintragen (Dienste, URLs, Zeiten, `LADE_TIMEOUT_MS`).

---

### Task 1: Gerüst, Datenmodell und Datenprüfung

**Dateien:** Erstellen `daten/epochen.js`, `daten/merkmale.js`, `daten/staedte.js`, `daten/aufgaben.js`, `js/daten.js`, `package.json` (`"type": "module"`, `test: node --test test/`). Test: `test/daten.test.js`

**Schnittstellen (Produziert):**
- `EPOCHEN: {id, name, zeitraum, kurz, merkmale: string[], schemaSvg: string, quelle: string, ergaenzt: boolean}[]`
- `MERKMALE: {id, text, ergaenzt: boolean, quelle: string}[]`
- `STAEDTE: {id, name, land, lonlat: [number, number], epochen: string[], lage: {lagebedingt: string[], funktional: string[]}, einordnung?: string, belege: string[]}[]`
- `AUFGABEN: {id, stadtId, stufe: 1|2|3, zentrum: [number, number], zoom: {start, min, max}, grenzen: [[w,s],[e,n]], epochen: {zulaessig: string[], mindestens: number}, merkmale: {tragend: string[], zulaessig: string[]}, begruendung: string}[]`
- `pruefeDaten(d: {EPOCHEN, MERKMALE, STAEDTE, AUFGABEN}): string[]` – leer = gültig.

- [ ] Schritt 1: Failing Tests: genau sieben Epochen mit festen IDs; Aufgabe mit unbekannter Stadt/Epoche/Merkmal (Meldung nennt Aufgaben-ID); Stufe 2/3 mindestens 2 zulässige Epochen und `mindestens >= 2`; `zoom.min >= 15, zoom.max <= 18, min <= start <= max`; Zentrum in Grenzen; jede Stadt ≥ 1 Beleg mit `https://`; `pruefeDaten(echte Daten)` → `[]`.
- [ ] Schritt 2: `npm test` → FAIL.
- [ ] Schritt 3: `pruefeDaten` umsetzen; Datenmodule mit je einem Platzhalter (Köln, Stufe 1).
- [ ] Schritt 4: `npm test` → PASS.
- [ ] Schritt 5: Commit `feat: Datenmodell und Datenprüfung`.

---

### Task 2: Fachinhalte recherchieren, belegen, prüfen lassen

**Dateien:** Ändern `daten/*.js`. Projekt: `Materialien/Fachinhalte_Stadtentstehung_zur_Pruefung.md`

- [ ] Schritt 1: Epochen (Zeitraum, Kurztext, Merkmale; D 185 M6 vs. `ergaenzt: true`); Grenze Hoch-/Spätmittelalter prüfen.
- [ ] Schritt 2: Städte mit Web-Quellen verifizieren; je Epoche mind. eine Stadt; Salzgitter/Wolfsburg/Eisenhüttenstadt mit `einordnung`.
- [ ] Schritt 3: Aufgaben: ≥ 6 × Stufe 1, 4 × Stufe 2, 2 × Stufe 3; Ausschnitte im Luftbild prüfen; Begründung 2–4 Sätze.
- [ ] Schritt 4: Grundriss-Schemata als eigene SVGs.
- [ ] Schritt 5: `npm test` → PASS.
- [ ] Schritt 6: Prüfdokument ins Projekt; Florian prüft.
- [ ] Schritt 7: Commit `content: Epochen, Städte und Aufgaben mit Belegen`.

---

### Task 3: Kartenquellen, Stile und Ausfallsicherung

**Dateien:** Erstellen `js/quellen.js`, `js/stil.js`, `js/karte.js`. Test: `test/quellen.test.js`, `test/stil.test.js`

**Schnittstellen (Produziert):**
- `LUFTBILD_QUELLEN: {id: 'esri'|'nrw'|'pnoa'|'ignfr', laender: string[]|'alle', kachelUrl: string, attribution: string}[]`
- `waehleLuftbildQuelle(land: string, ausgefallen: Set<string>): Quelle | null`
- `baueStil(ansicht, opt: {quelle?, esriKey?}): StyleSpecification`
- `zeigeKarte(container, aufgabe, ansicht, opt): {wechsleAnsicht(ansicht), zerstoere()}`, `onStatus({ansicht, quelle, zustand: 'laedt'|'bereit'|'ausgefallen'})`
- `LADE_TIMEOUT_MS: number`

- [ ] Schritt 1: Failing Tests: `waehleLuftbildQuelle('DE-NW', ∅)` → esri; `{esri}` → nrw; `('ES',{esri})` → pnoa; `('FR',{esri})` → ignfr; `('DE',{esri})` → null; `('DE-NW',{esri,nrw})` → null. `baueStil('schwarzplan')`: nur background, building, Wasser, keine symbol. `baueStil('karte')`: symbol mit `transportation_name`. `baueStil('luftbild',{quelle: esri, esriKey:'K'})`: raster, tileSize 256, `token=K`, maxzoom ≤ 18, attribution.
- [ ] Schritt 2: `npm test` → FAIL.
- [ ] Schritt 3: `quellen.js`, `stil.js` umsetzen.
- [ ] Schritt 4: `npm test` → PASS.
- [ ] Schritt 5: `karte.js`: pixelRatio 1, maxBounds, min/maxZoom, Ladeanzeige bis idle; Fehler/Timeout → Quelle in `ausgefallen`, neu wählen; bei null → `ausgefallen` melden und auf `karte`.
- [ ] Schritt 6: Emulator: falscher Esri-Schlüssel → Köln NRW-Luftbild, Lübeck Karte mit Hinweis.
- [ ] Schritt 7: Commit `feat: Kartenquellen, Stile und Ausfallsicherung`.

---

### Task 4: Quizlogik

**Dateien:** `js/quiz.js`. Test: `test/quiz.test.js`

**Schnittstellen (Produziert):**
- `HILFE_REIHENFOLGE = ['luftbild', 'karte', 'schwarzplan']`
- `naechsteHilfe(aktuell): 'karte'|'schwarzplan'|null`
- `kannAuswerten(antwort: {epochen}): boolean`
- `bewerte(aufgabe, antwort: {epochen, merkmale, hilfen}): {epochePunkt, merkmalPunkt, hilfen, fehlendeMerkmale, falscheMerkmale, begruendung}`
- `neuerQuizZustand(aufgaben)`, `antworte(zustand, antwort)` (sperrt), `nochmal(zustand)`

Wertung: `epochePunkt` = nicht leer, alle ∈ zulaessig, Anzahl ≥ mindestens. `merkmalPunkt` = alle ∈ tragend ∪ zulaessig und ≥ min(2, tragend.length) aus tragend. Hilfen ändern keinen Punkt.

- [ ] Schritt 1: Failing Tests (Testaufgabe zulaessig ['hochmittelalter','industrialisierung'], mindestens 2, tragend ['ovale_mauer','marktplatz','raster'], zulaessig ['kirche']): beide Epochen true; eine false; falsche dabei false. Merkmale ['ovale_mauer','marktplatz'] true; ['ovale_mauer'] false; +'bahnhof' false mit falscheMerkmale ['bahnhof']. Hilfen unverändert, Punkte gleich. naechsteHilfe-Kette. kannAuswerten leer false. antworte sperrt; zweites antworte ändert nichts; nochmal setzt zurück.
- [ ] Schritt 2: `npm test` → FAIL.
- [ ] Schritt 3: `quiz.js` umsetzen.
- [ ] Schritt 4: `npm test` → PASS.
- [ ] Schritt 5: Commit `feat: Quizlogik mit Hilfestufen`.

---

### Task 5: Oberfläche „Entstehung“

**Dateien:** `index.html`, `css/app.css`, `js/app.js`, `js/ui-steckbriefe.js`, `js/ui-lage.js`, `js/ui-quiz.js`, `js/ui-sicherung.js`. Test: `test/sicherung.test.js`

**Schnittstellen (Produziert):** `baueSicherungstext(zustand, EPOCHEN, MERKMALE): string`

- [ ] Schritt 1: Failing Test `baueSicherungstext`: je bearbeiteter Aufgabe Stadt, Epochen-Namen, Merkmale, Hilfen, Begründung; leer → „Noch keine Aufgaben bearbeitet.“
- [ ] Schritt 2: FAIL → umsetzen → PASS.
- [ ] Schritt 3: Seite bauen (Reiter, 1a Filter + Steckbrief + Schwarzplan/Luftbild, 1b Lagetypen, 1c Quiz mit Hilfen, Sicherung kopieren/drucken, Glossar, Tippziele ≥ 44 px, resize).
- [ ] Schritt 4: Emulator (iPad hoch/quer), keine Konsolenfehler, Quiz einmal durch.
- [ ] Schritt 5: Commit `feat: Oberfläche Entstehung`.

---

### Task 6: Veröffentlichen, Abnahme und Ablage

- [ ] Schritt 1: `npm test` → alle PASS.
- [ ] Schritt 2: `publish_files` (Titel „Stadtentstehung in Europa“, Icon `map`), privat.
- [ ] Schritt 3: Esri-Referrer prüfen (Florian).
- [ ] Schritt 4 (Florian): iPad-Test, Rückmeldungen einarbeiten.
- [ ] Schritt 5: Quellcode in Florians Ordner kopieren; Design-Status; Commit `release: Bau 1 Entstehung`.
- [ ] Schritt 6: Florian gibt den Link frei.
