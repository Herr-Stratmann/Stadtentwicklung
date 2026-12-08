# Design: Ansicht „Gentrifizierung“ (Bau 3, v3 des 3D-Modells)

Stand 08.12.2026. Grundlage: Diercke Praxis S. 198 f. (M1–M10), Review „Gentrifizierung 3D-Modell“ vom 07.12.2026 mit den Entscheidungen von Florian, bestehende v2 (`Gentrifizierung_3D-Modell.html`, eigene Einzeldatei).

## 1. Absicht

Die SuS erarbeiten selbstständig am iPad den Prozess der Gentrifizierung nach dem Phasenmodell (doppelter Invasions-Sukzessions-Zyklus, D 198 M3), verknüpfen ihn mit den Stufen der Kulturentwicklung (M9), den Dimensionen (M7) und der Rent-Gap-Theorie (M10), prüfen ihn am Raumbeispiel Berlin-Friedrichshain-Kreuzberg und beurteilen seine Grenzen. Der Baustein ersetzt die v2 und wird Teil der Kurs-Webseite (ein Link für alles).

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Prozess erklären (Aufg. 1), In-Situ-Modell zeichnen (Aufg. 3), Stellung nehmen „Wem gehört die Stadt?“ (Aufg. 4), Prozess erörtern (Aufg. 5).
- Kurvenverlauf von M3 qualitativ korrekt: Verlauf, Maxima, Schnittpunkte; keine Prozentzahlen.
- Alle Korrekturen aus dem Review (A K1–K6, W1–W7; B kritisch 1–9 soweit die Ansicht gebaut wird; C).

**Nicht-Ziele**
- Keine Messwerte: Mieten und Anteile sind schematisch und als Annahmen gekennzeichnet.
- Keine Lehrkraft-Hinweise und Lösungen sichtbar auf der Schülerseite (siehe 6).
- Keine Speicherung, kein Login (wie bisher).

**Anti-Ziele**
- Der Eindruck, jedes Viertel durchlaufe zwingend alle Phasen (Teleologie).
- Rückgang einer Gruppe wird mit Verdrängung gleichgesetzt (W3).
- Exakte Zahlen auf der y-Achse (C, Schütz/Diller 2024).

## 3. Approaches

1. **v2-Code in die Seite übernehmen:** schnell sichtbar, aber die v2 hat eine eigene 3D-Szene und Steuerung; die kritischen Bedienfehler (B1–B9) stecken im Kern. Verworfen.
2. **Neu bauen als Module der Webseite, Inhalte aus v2 übernehmen (gewählt):** gleiche Technik wie Köln und Leitbilder (three.js, Etiketten-Ausweichen, Animationen, Ergebnisse, GitHub Pages), testbare reine Logik, Bedienung per Antippen und Tastatur.
3. **v2 als eigene Seite verlinken:** am billigsten, aber keine Korrekturen. Verworfen (Florian: „integriere das mit der v3“).

## 4. Aufbau: dritter Reiter „Gentrifizierung“

Reiterleiste: Entstehung | Entwicklung | **Gentrifizierung** (eigene Akzentfarbe, Aubergine). Untertitel „Wohnen im Kern der Stadt (Diercke S. 198 f.)“. Module:

### 4.1 Viertel im Wandel (3D)
- Modell: 40 Gründerzeithäuser in vier Blöcken, eine „Pionier-Straße“, von der sich die Aufwertung als Welle ausbreitet (räumliche Diffusion); graue Blöcke am Rand als preiswerte Quartiere.
- **Zeit:** fünf gleich breite Abschnitte = fünf Phasen aus M3 (I, II, III der Pioniere; III der Pioniere = I der Gentrifier; II, III der Gentrifier). Zeitleiste als Phasenknöpfe plus Regler mit ganzzahligen Schritten (0–100) und `aria-valuetext` (Phasenname). Abspielen mit Halt am Ende jeder Phase.
- **Hauszustände nach M9:** unsaniert → Aneignung (bunt, Zwischennutzung) → Aufwertung (sanft renoviert) → Gentrifizierung (saniert, Gerüst/Kran während der Sanierung) → Sterilisierung (luxusmodernisiert, Dachausbau). Läden im Erdgeschoss nach M9-Orten.
- **Ebenen:** Zustand · Miete (Dächer thematisch eingefärbt, Legende „Annahme“) · Bewohner (Figuren in farbfehlsichtig-tauglicher Palette; „Andere“ neutral grau-blau).
- **Figuren:** Zuzug und Fortzug. Fortziehende Figuren gehen zum Stadtrand; Beschriftung „zieht weg“, nicht automatisch „verdrängt“ (W3).
- **Drilldown mit Pfad:** Haus antippen → „Viertel › Haus 12“: Aufriss mit Stockwerken, je Wohnung Gruppe und Miete (Annahme), Laden im Erdgeschoss. Treffer über unsichtbare Fassaden wird ausgeschlossen (B7). „Wohnung innen“ als weitere Ebene in Stufe 2 (siehe 8).
- **Steckbrief rechts:** Phase (korrigierte Texte, K1, K3: stärkster Rückgang der unteren Schichten in Phase II–III der Pioniere; Gentrifier verdrängen danach v. a. Pioniere und „Andere“; Begriff „doppelter Invasions-Sukzessions-Zyklus“), M9-Stufe mit Akteuren, Kontext, Orten; M7-Dimensionen, symbolische Aufwertung als übergeordnete Dimension (W4); Rent Gap (M10) ab Phase III/I mit kurzer Erklärung (W7).
- **Eingriffe der Stadt:** Schalter Milieuschutz, Mietpreisbremse, Gemeinwohl-Wohnungen, gekennzeichnet „Zusatz, nicht im Buch – vereinfachte Annahme“ (W6).

### 4.2 Kurven (M3)
- SVG-Diagramm, qualitativ an den M3-Stützpunkten (Review-Tabelle), y-Achse ohne Zahlen, Kurven direkt beschriftet, Zeitcursor gekoppelt an die Zeitleiste des Viertels. Kennzeichnung „schematisch, nach D 198 M3“.
- Darunter Zeitband nach Cornelsen: zwei überlappende Balken „Invasion der Pioniere“ und „Invasion der Gentrifier“, Stagnationsphase gestrichelt als „Ausblick“ (gekennzeichnet „Ergänzung Cornelsen“).
- Darunter Mietkurve auf derselben Phasenachse (Annahme, K5).
- **Aufgabe 3 „Zeichne ein Modell der In-Situ-Gentrifizierung“ (W5):** Die SuS verschieben fünf Punkte der Pionierkurve (Antippen + Pfeile, auch Tastatur), begründen in einem Notizfeld, erst dann „Aufdecken“: Vergleichskurve und Erklärung (M5: Pioniere bleiben, werden selbst zu Gentrifiern). Danach ist im Viertel der Schalter „In-Situ-Variante“ verfügbar.

### 4.3 Lebendiges Diagramm
- 16 Karten aus dem Review (C), Akteurszone inklusive. Jede Karte: Gruppe (oder Akteurszone), Phase (1–5), Bewegung (↑ zieht zu, → bleibt, ↓ zieht weg) per Antippen wählen (kein Ziehen nötig → B4–B6). Prüfen mit Rückmeldung je Merkmal; Irritationskarten erklären Modellgrenzen.
- Richtig gelegte Personen erscheinen im Viertel zur gewählten Phase (Schalter).
- „Karten drucken“: A4-Druckvorlage mit Rollenkarten und Bodenplan, ohne Lösungen (W2).

### 4.4 Modell und Wirklichkeit
- Tabelle Berlin-Friedrichshain-Kreuzberg (M1–M10) je Phase, aktuelle Phase hervorgehoben; Zuordnung als Vorschlag gekennzeichnet.
- M9-Sicherung (Board B): Akteure, Kontext und Orte den vier Stufen zuordnen.
- Modelltest „Welche Phase passt zu deinem Viertel?“ mit getrennten Beobachtungen (K4).
- Modellkritik: Schütz/Diller 2024, Kölner Panelstudie Deutz/Mülheim (keine erste Pionierwelle, Alterung), Gruppenwechsel, Angebotsseite, Super-, Neubau-, touristische Gentrifizierung. Prenzlauer-Berg-Material als „Ergänzung Cornelsen“ (K6). Berliner Mietvergleich +129 % entfällt.
- Aufgabe 4 „Stellung nehmen: Wem gehört die Stadt?“ mit Stütze (Akteure, Interessen, Kriterien, Urteil) als Notizfelder (W7).

### 4.5 Ergebnisse
Die gemeinsame Ergebnisseite bekommt einen Abschnitt Gentrifizierung (In-Situ-Zeichnung als Beschreibung, Lebendiges Diagramm, M9-Zuordnung, Modelltest, Stellungnahme).

## 5. Inhalte und Belege
- Fachliche Texte aus der v2 übernommen und nach Review korrigiert; Belege nur mit Seitenangabe (z. B. „D 198 M3“), Grafiken neu gezeichnet.
- Musterlösungen offener formuliert (W1); Hinweis: „Andere“ sinkt von Anfang an.
- Das Fachinhalte-Dokument im Projekt bekommt den Abschnitt „Gentrifizierung“ zur Prüfung.

## 6. Lehrkraft-Hinweise
Nicht auf der Schülerseite (verriete Lösungen). Stattdessen Projektdokument `Materialien/Lehrkraft_Gentrifizierung.md`: entschlackter 90-Minuten-Plan mit Sicherung, Lebendiges Diagramm im Raum (Bodenplan 6 × 3 m, Ablauf), Lösungen der Karten, Modellannahmen, Transfer Dresden-Äußere Neustadt und Cornelsen Aufg. 3.

## 7. Technik
- Gleiche Basis wie Bau 2: esbuild-Einzeldatei, three.js eingebunden, Module unter `js/`, Daten unter `daten/`, Tests mit `node --test`.
- Reine, getestete Logik: Kurven (monotone Interpolation durch die M3-Stützpunkte), Hauszustand je Zeit und Haus (Diffusionswelle), Anteile, Miete und Schalterwirkung, Bewertung Lebendiges Diagramm, M9-Zuordnung, Modelltest.
- Eigene Ansicht `viertel3d.js` (Häuser als Instanzen, Rendern bei Änderung statt Dauerschleife wo möglich, statische Schatten), nutzt Etiketten-Ausweichen und Animationsliste.
- Keine globalen Tastenkürzel (B2); `aria-live` nur bei Phasenwechsel (B8); ohne WebGL Hinweis und Kurven/Steckbrief bleiben nutzbar (B9).
- Ziel: `index.html` unter 900 KB.

## 8. Umfang und Stufen
- **Stufe 1 (dieser Bau):** 4.1 (Stadt + Haus-Drilldown), 4.2, 4.3, 4.4, 4.5, Lehrkraft-Dokument, Fachinhalte.
- **Stufe 2 (danach):** Rundgang zu Fuß (Augenhöhe, Figuren im Maßstab, Minikarte, Steuerkreuz) und „Wohnung innen“ als Unterebene des Hauses. Begründung: größter Aufwand, für die Kernaufgaben 1, 3, 4, 5 nicht nötig; so ist der Baustein früher einsatzbereit.

## 9. Vom Bauenden zu entscheiden
Genaue Geometrie, Farben (im Rahmen farbfehlsichtig-tauglich), Anordnung der Bedienelemente, Formulierungen im Rahmen der Diercke-Inhalte.
