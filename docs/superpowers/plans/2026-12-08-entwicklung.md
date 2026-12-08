# Bau 2 „Entwicklung“ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Die Seite bekommt einen zweiten Reiter „Entwicklung“ mit Köln-3D im Wandel (Halte, Film), sieben Leitbild-Modellen, Zeitreise (historische Karte gegen heute) und Leitbild-Detektiv.

**Architecture:** Wie Bau 1: Daten in `daten/`, Logik ohne DOM in `js/` (getestet mit `node --test`), UI-Module `js/ui-*.js`, Build zu einer Einzeldatei. Das Köln-Modell ist eine Liste von Elementen mit Zeitspannen; ein Halt ist ein Jahr. Der 3D-Viewer aus Bau 1 wird um Übergänge, Kamerafahrt und Hervorhebung erweitert.

**Tech Stack:** ES-Module, three.js 0.160 (eingebunden), MapLibre 4.7.1 (CDN), esbuild, node:test, Playwright für Sichtprüfung.

**Spec:** `docs/superpowers/specs/2026-12-08-entwicklung-design.md` (freigegeben 08.12.)

## Global Constraints

- Begriffe nach Diercke S. 186–189 und Florians Leitbild-Übersicht. Jahre: Gartenstadt **1898**, Charta von Athen **1933** (Diercke 1941 im Text erwähnt), Römerzeit Köln **50 n. Chr.** (Diercke-Zeitleiste „50 v. Chr.“ als Hinweis).
- Köln 1850 heißt „preußische Festungsstadt“, nie „vaubansch“.
- Keine Diercke-Abbildungen; eigene Texte, Belege als „D 18x Mx“ oder https-Link.
- Keine Speicherung im Browser; Ergebnisse kopieren/drucken.
- iPad Safari ab 15; Touch, kein Hover; Einzeldatei < 750 KB.
- Halte (Jahr, Diercke-Abschnitt): 310 Römerzeit · 1180 Mittelalter · 1850 preußische Festungsstadt · 1914 Industrialisierung/Gründerzeit · 1950 Zerstörung und Wiederaufbau · 1975 autogerechte Stadt · 1985 behutsamer Stadtumbau/ökologische Stadterneuerung · 2025 nachhaltige Stadtentwicklung.
- Fachdaten Köln (belegt): Mauerabriss ab 11.06.1881; Ringe bis 1886; Neustadt 1881–ca. 1905; Dombrücke/Zentralbahnhof 1859; Hauptbahnhof-Neubau 1894; Hohenzollernbrücke 1911; Innerer Grüngürtel 1922–1924 auf dem inneren Festungsgürtel; Rheinauhafen 1898 eröffnet; Kranhäuser fertig 2010; Chorweiler ab 1957 geplant, Hochhäuser 1960er–1980er; Vogelsang 1932–1937 (Erwerbslosensiedlung); Dom 1248–1880.

## Review Focus

1. Wechsel zwischen Entstehung und Entwicklung zerstört alle Karten und WebGL-Kontexte des verlassenen Reiters (iPad-Speicher).
2. Film-Modus: Wechsel des Moduls oder Reiters während des Films beendet den Film ohne Fehler.
3. Zeitreise-Bilder laden nicht (Server aus, Schulfilter): sichtbarer Hinweis statt leerer Fläche.
4. Detektiv-Lösung verrät nicht vorab den Ort (Name, Quelle, Steckbrief-Link).
5. Element mit `bis` = Halt-Jahr: verschwindet genau zu diesem Halt (halboffenes Intervall `von <= jahr < bis`).

---

### Task 1: Zwei Reiter, Entwicklungs-Hülle

**Files:** Modify `index.html`, `css/app.css`, `js/app.js`; Create `js/reiter.js`; Test `test/reiter.test.js`

**Interfaces:**
- Produces: `routeAusHash(hash) -> {reiter:'entstehung'|'entwicklung', modul:string}` (unbekannt → Entstehung/epochen; `#entwicklung` → koeln); Module der Entwicklung: `koeln`, `leitbilder`, `zeitreise`, `detektiv`, `ergebnisse-entwicklung`. Jedes UI-Modul hat `{zeige(), verberge()}`.

- [ ] Test: `routeAusHash('#quiz')` → `{reiter:'entstehung', modul:'quiz'}`; `'#detektiv'` → Entwicklung; `''`/`'#xyz'` → Entstehung/epochen. Run `node --test test/reiter.test.js` → FAIL.
- [ ] `js/reiter.js` implementieren; `app.js`: Reiterleiste oben (Entstehung blau, Entwicklung petrol `--entw: #0f5c5a`), je Reiter eigene Modulleiste; Wechsel ruft `verberge()` des aktiven Moduls. Leere Platzhalter-Module für die vier Entwicklungs-Module.
- [ ] Tests grün; Build; Sichtprüfung beider Reiter; Commit `feat: Reiter Entstehung/Entwicklung`.

### Task 2: Daten Entwicklung (Halte, Leitbilder, Merkmale)

**Files:** Create `daten/entwicklung.js`; Modify `js/daten.js`, `tools/fachinhalte.mjs`; Test `test/entwicklung-daten.test.js`

**Interfaces:**
- Produces: `HALTE: [{id, jahr, abschnitt, zeitraum, titel, text, spuren[], begriffe[], beleg, auftrag, selbstkontrolle, impuls, kamera:{x,z,kipp}, leitbilder[]}]` (8, Jahre wie Global Constraints); `LEITBILDER: [{id, name, zeit, anlass, idee, merkmale[], beispiel:{name, text}, kritik, beleg, modell}]` (ids: `gartenstadt, charta_athen, gegliedert_aufgelockert, autogerecht, urbanitaet_dichte, behutsam_oekologisch, nachhaltig`); `LEITBILD_MERKMALE: [{id, text, quelle}]`; `pruefeEntwicklung({HALTE, LEITBILDER, LEITBILD_MERKMALE}) -> string[]`.

- [ ] Tests: 8 Halte, Jahre streng steigend, jedes Feld gefüllt; Leitbild-Merkmale existieren; Gartenstadt-Zeit enthält „1898“, Charta „1933“; kein Text enthält „vaubansch“ bei Köln; echte Daten → `[]`. FAIL.
- [ ] Daten schreiben (eigene Texte, Belege D-Seiten + Fachdaten oben). Beispiel gegliedert-aufgelockert: Bielefeld-Sennestadt (ab 1956, H. B. Reichow) – vorher belegen; wenn nicht belegbar, Ruling.
- [ ] Fachinhalte-Generator um Halte und Leitbilder erweitern. Grün, Commit.

### Task 3: Köln-Modell als Elemente mit Zeitspannen

**Files:** Create `js/modelle/koeln.js`; Test `test/koeln.test.js`

**Interfaces:**
- Produces: `KOELN_ELEMENTE: [{id, art, von, bis, leitbild?, prozess?, geo}]` mit `art ∈ bebauung|mauer|strasse|bahn|gruen|wasser|wahrzeichen|ruine|geplant`; `zustand(jahr) -> {flaechen, wege, bloecke, koerper, mauern, etiketten, ids:Set}`; `zuModell(lonlat) -> [x,z]` (Mittelpunkt 6.952/50.938, 1 Einheit ≈ 18 m, x nach Osten, z nach Süden).
- Lage per `zuModell` aus realen Koordinaten (Dom 6.9583/50.9413, Eigelsteintor 6.9578/50.9496, Hahnentor 6.9392/50.9373, Severinstor 6.9588/50.9213, Bayenturm 6.9688/50.9244, Aachener Weiher 6.9265/50.9365, Deutz 6.9746/50.9405, Kranhäuser 6.9646/50.9295); Geometrie stark vereinfacht.

- [ ] Tests (Fachfakten): Mauer 1180 sichtbar 1180, 1850; nicht 1914. Ring ab 1881. Dom-Körper ab 1248, Türme vollendet erst ab 1880. Hohenzollernbrücke nur ≥1911, Dombrücke 1859–1911. Grüngürtel ab 1922. Ruinen nur 1945–1955. Stadtautobahn Aachener Weiher nur `art:'geplant'`, nie `strasse`. Kranhäuser ab 2010. Römische Mauer nur im Halt 310 als Mauer. Jeder Halt ≥ 40 Elemente; alles in ±125/±90; `zustand` deterministisch. FAIL.
- [ ] `koeln.js` implementieren. Grün, Commit.

### Task 4: Viewer-Erweiterung und Modul „Köln im Wandel“ mit Film

**Files:** Modify `js/modell3d.js`; Create `js/ui-koeln.js`, `js/film.js`; Test `test/film.test.js`

**Interfaces:**
- Consumes: `zustand(jahr)`, `HALTE`.
- Produces: Viewer `zeige(modell, {uebergang:true})` – Elemente per `id` verglichen: gleiche bleiben, neue wachsen (Skalierung y 0→1, 0,8 s), verschwundene sinken; `fliegeZu({x,z,kipp}, dauer)`; `hebeHervor(ids|null)`. `filmSchritt(zustand, ereignis) -> zustand` (reine Zustandsmaschine: `start, weiter, pause, ende`; Ereignisse `start|weiter|stop|modulwechsel`).
- [ ] Tests Film-Zustandsmaschine (inkl. `modulwechsel` → `ende`). FAIL → implementieren → grün.
- [ ] UI: Zeitleiste (8 Schaltflächen, Diercke-Abschnitte als Gruppen), Ebenen Bauten/Leitbild/Prozess, Film-Knopf; Steckbrief mit Auftrag, Selbstkontrolle (details), Notizfeld (`speicher.entwicklung.notizen[haltId]`), Impulsfrage-Karte im Film. Hinweis „vereinfachtes Modell, nicht maßstabsgenau“.
- [ ] Sichtprüfung aller 8 Halte (Playwright), Film einmal durchklicken, Commit.

### Task 5: Leitbild-Modelle und Modul „Leitbilder“

**Files:** Create `js/modelle/leitbilder.js`, `js/ui-leitbilder.js`; Test `test/leitbilder.test.js`

**Interfaces:** Produces `LEITBILD_MODELLE[id]()` im Format der Epochenmodelle (Bau 1); `behutsam_oekologisch(stufe:1|2)`.
- [ ] Tests: je Leitbild ein Modell, deterministisch, Häuser nicht auf Straßen, im Ausschnitt; Gartenstadt hat Grüngürtel-Fläche (`gruenguertel:true`) um Kernstadt; Charta hat ≥ 4 Zonen mit `funktion ∈ wohnen|arbeiten|freizeit|verkehr`; Urbanität durch Dichte hat Gebäude ≥ 40 hoch; autogerecht hat Weg `b ≥ 10`; Stufe 2 des behutsamen Modells hat mehr Grünflächen als Stufe 1. FAIL → implementieren → grün.
- [ ] UI: Auswahl der Leitbilder in Zeitfolge, Modell, Steckbrief, Beispiel mit Knopf „im Detektiv suchen“, Vergleichsauftrag. Sichtprüfung, Commit.

### Task 6: Zeitreise

**Files:** Create `js/zeitreise.js`, `daten/zeitreise.js`, `js/ui-zeitreise.js`; Test `test/zeitreise.test.js`

**Interfaces:** `getMapUrl(dienst, bbox3857, breite, hoehe) -> string` (WMS 1.3.0, `CRS=EPSG:3857`, `FORMAT=image/jpeg`, Dienste: `tranchot` → `wms_nw_tranchot`/`nw_tranchot`, `uraufnahme` → `wms_nw_uraufnahme`/`nw_uraufnahme_rw`, `neuaufnahme` → `wms_nw_neuaufnahme`/Layer vorher per GetCapabilities prüfen, `dop` → `wms_nw_dop`/`nw_dop_rgb`); `bboxUm(lonlat, breiteM, hoeheM)`; `AUSSCHNITTE` (4, wie Spec) mit erlaubten Karten (Tranchot nur linksrheinisch).
- [ ] Tests: URL enthält Layer, CRS, BBOX in Meter-Reihenfolge, Größe ≤ 1600 px; Rheinauhafen ohne Tranchot falls rechts; FAIL → implementieren → grün.
- [ ] UI: zwei `<img>` übereinander, Wischregler (input range + Ziehen), Auswahl links „damals“ / rechts „heute“, Ladefehler-Hinweis, Pinch-Zoom des Containers, Auftrag/Selbstkontrolle/Notiz. Sichtprüfung mit Platzhalterbildern, Commit.

### Task 7: Leitbild-Detektiv

**Files:** Create `daten/detektiv.js`, `js/ui-detektiv.js`; Modify `js/quiz.js` (nur falls nötig generalisieren); Test `test/detektiv.test.js`

**Interfaces:** `DETEKTIV_AUFGABEN` im Format von `AUFGABEN`, aber `leitbilder:{zulaessig, mindestens}` statt `epochen`; Merkmale aus `LEITBILD_MERKMALE`. Bewertung mit vorhandener `bewerte()` (Leitbild-IDs statt Epochen-IDs).
- [ ] Tests: alle Verweise gültig, Zoom 15–18, Zentrum in Grenzen, Stufe 2 ≥ 2 Leitbilder; `bewerte` funktioniert mit Leitbild-IDs. FAIL → implementieren → grün.
- [ ] Fälle mit belegten Koordinaten: Vogelsang, Margarethenhöhe, Chorweiler, Nord-Süd-Fahrt, Aachener Weiher, Rheinauhafen, Neustadt-Süd, Sennestadt. UI aus Quiz wiederverwendet. Commit.

### Task 8: Ergebnisse Entwicklung

**Files:** Modify `js/sicherung.js`, `js/ui-sicherung.js`; Test `test/sicherung.test.js`
- [ ] Test `baueEntwicklungstext(speicher, HALTE, LEITBILDER, AUSSCHNITTE)` enthält Notizen je Halt/Ausschnitt und Detektiv-Ergebnisse; leere Notizen fehlen. FAIL → implementieren → grün; UI-Abschnitt; Commit.

### Task 9: Abschluss

- [ ] LIESMICH (neuer Host `wms.nrw.de`-Dienste, Bedienung Entwicklung), Fachinhalte-Dokument erzeugen und ins Projekt, Build < 750 KB, Sichtprüfung iPad-Breite, Abschlussreview (frischer Reviewer), Auslieferung in Florians Ordner.
