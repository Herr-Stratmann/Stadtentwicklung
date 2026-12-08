# Gentrifizierung (Bau 3, Stufe 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Dritter Reiter „Gentrifizierung“ mit 3D-Viertel (inkl. Haus-Aufriss), M3-Kurven mit In-Situ-Aufgabe, Lebendigem Diagramm, Modell und Wirklichkeit und Ergebnissicherung.

**Architecture:** Reine, getestete Logik in `js/gentri.js` (Zeit, Kurven, Anteile, Hauszustände, Miete, Schalter), `js/ld.js` (Lebendiges Diagramm), `js/wirklichkeit.js` (M9-Zuordnung, Modelltest); Inhalte in `daten/gentrifizierung.js`; UI-Module `ui-viertel.js`, `ui-kurven.js`, `ui-ld.js`, `ui-wirklichkeit.js`; 3D in `viertel3d.js` (three.js, nutzt `etiketten.js`). Gemeinsamer Zustand in `speicher.gentri`.

**Tech Stack:** three.js 0.160 (gebündelt), esbuild, node:test.

**Spec:** `docs/superpowers/specs/2026-12-08-gentrifizierung-design.md`

## Global Constraints
- Zeitachse t ∈ [0, 5]; Phase k (0–4) = Abschnitt [k, k+1). Phasennamen exakt nach D 198 M3.
- M3-Stützpunkte (Phasengrenzen 0, 1, 2, 3, 4, 5): untere 50,46,30,18,9,4 · pioniere 10,20,40,50,39,30 · gentrifier 0,0,0,5,30,55 · andere 40,35,30,25,20,9. Anzeige ohne Zahlen.
- Gruppen-IDs: `untere`, `pioniere`, `gentrifier`, `andere`; Farben farbfehlsichtig-tauglich: untere #d55e00, pioniere #cc79a7, gentrifier #009e73, andere #7a8ca3.
- Belege als „D 198 M3“ usw.; „Zusatz, nicht im Buch“ und „Ergänzung Cornelsen“ sichtbar kennzeichnen; Mieten = „Annahme“.
- Keine Lösungen/Lehrkraft-Hinweise auf der Seite außer nach „Prüfen“/„Aufdecken“.
- Keine globalen Tastenkürzel; `index.html` < 900 KB; Safari 15.

## Review Focus
1. Zeitleiste am Ende (t = 5) und am Anfang (t = 0): Phase 5 bzw. 1 angezeigt, kein Index-Überlauf.
2. Schalter während laufender Animation umschalten: Zustand bleibt konsistent, keine doppelten Figuren.
3. Lebendiges Diagramm: Karte mit Phasenbereich (z. B. 2–3) akzeptiert beide Phasen; unvollständige Antwort wird nicht als falsch gewertet, sondern als „unvollständig“.
4. Reiterwechsel mitten in der Animation: WebGL wird freigegeben, beim Zurückkehren gleicher Zeitpunkt.
5. Ohne WebGL: Kurven, Steckbrief und Lebendiges Diagramm bleiben nutzbar.

---

### Task 1: Reiter „Gentrifizierung“ und Gerüst
**Files:** `js/reiter.js`, `index.html`, `js/app.js`, `css/app.css`, `test/reiter.test.js`
**Interfaces:** Produces: `MODULE_JE_REITER.gentrifizierung = ['viertel','kurven','ld','wirklichkeit','ergebnisse']`; `routeAusHash('#gentrifizierung') → {reiter:'gentrifizierung', modul:'viertel'}`; Sections `#viertel`, `#kurven`, `#ld`, `#wirklichkeit`; body class `reiter-gentrifizierung` (`--tief:#4a2545; --tief2:#5e3159`).
- [ ] Test: routeAusHash für `#gentrifizierung`, `#kurven`, `#ergebnisse` im Reiter gentrifizierung. RED → implement → GREEN. Platzhalter-Module, die nur sichtbar werden. Commit.

### Task 2: Daten und Logik
**Files:** `daten/gentrifizierung.js`, `js/gentri.js`, `js/daten.js` (`pruefeGentri`), `test/gentri.test.js`
**Interfaces:** Produces:
- `GRUPPEN` [{id,name,beschreibung,farbe}], `PHASEN` [5 × {id,name,kurz,m9,text,punkte[],beleg}], `M9_STUFEN` [4 × {id,name,akteure,kontext,orte}], `STUETZPUNKTE` {gruppe: number[6]}, `HAUSSTUFEN` [5 × {id,name,laden,mieteAnnahme}], `SCHALTER` [{id,name,text,kennzeichnung}].
- `phaseAus(t) → 0..4` (t=5 → 4); `kurvenwert(gruppe, t, {insitu}) → number` (monoton-kubisch, keine Überschwinger, ≥0); `anteile(t, opt) → {untere,pioniere,gentrifier,andere}` Summe 1; `hausStufe(haus, t, schalter) → 0..4` mit Diffusion über `haus.abstand` (0–1); `sanierungLaeuft(haus,t,schalter) → bool`; `miete(t, schalter) → €/m²` (Annahme); `viertel(t, schalter, haeuser)`.
- Schalter: `milieuschutz` (max. Stufe 3), `bremse` (Miete gedämpft, Verlauf verzögert um 0,3), `gemeinwohl` (Häuser mit `gemeinwohl:true` bleiben ≤ Stufe 2, Miete fix), `insitu` (Pioniere ab t=3 nicht unter 45 % ihres Maximums sinkend – qualitativ).
- [ ] Tests: Stützpunkte getroffen; Maxima (Pioniere bei t≈3, untere fällt am stärksten zwischen 1 und 3); Summe 1; Phase an Grenzen; Diffusion (näheres Haus nie später); Milieuschutz kappt; In-Situ hebt Pioniere bei t=5. RED → GREEN. `pruefeGentri` in Datentest. Commit.

### Task 3: 3D-Viertel und Modul „Viertel im Wandel“
**Files:** `js/viertel3d.js`, `js/modelle/viertel.js` (Häuser-Layout), `js/ui-viertel.js`, `index.html`, `css/app.css`, `test/viertel.test.js`
**Interfaces:** Consumes Task 2. Produces `erstelleViertelAnsicht(buehne) → {setze(zustand), ebene(name), waehleHaus(cb), zeigeHaus(nr|null), zerstoere()}`; `HAEUSER` (40, je {nr,x,z,stockwerke,abstand,gemeinwohl,block}); `speicher.gentri = {t, schalter:{}, insituFrei:false, ld:{}, m9:{}, modelltest:[], notizen:{}}`.
- [ ] Tests (Layout): 40 Häuser, 4 Blöcke, abstand ∈ [0,1], 10 Gemeinwohl-Häuser, keine Überlappung. RED → GREEN.
- [ ] UI: Zeitleiste (Phasenknöpfe + Regler 0–100, aria-valuetext), Abspielen mit Halt je Phase, Ebenen Zustand/Miete/Bewohner, Schalter (gekennzeichnet), Steckbrief (Phase, M9, M7, Rent Gap), Haus antippen → Aufriss mit Pfad. Sichtprüfung breit/schmal. Commit.

### Task 4: Kurven (M3) und In-Situ-Aufgabe
**Files:** `js/kurvensvg.js`, `js/ui-kurven.js`, `test/kurvensvg.test.js`
**Interfaces:** `kurvenSvg({t, insitu, zeichnung}) → string` (SVG, 5 Spalten, keine Zahlen an y); `insituRueckmeldung(punkte[5]) → {ok, hinweise[]}`; setzt `speicher.gentri.insituFrei = true` nach Aufdecken.
- [ ] Tests: SVG enthält 4 Kurven + Cursor, keine y-Zahlen; Rückmeldung erkennt „Pioniere fallen am Ende stark“ als nicht In-Situ. RED → GREEN. UI, Commit.

### Task 5: Lebendiges Diagramm
**Files:** `daten/ld-karten.js`, `js/ld.js`, `js/ui-ld.js`, `test/ld.test.js`
**Interfaces:** `LD_KARTEN` (16 × {id,name,text,gruppe|'akteur',phasen[],bewegung[],irritation?,erklaerung}); `bewerteKarte(karte, antwort) → {status:'richtig'|'teilweise'|'falsch'|'unvollstaendig', felder:{gruppe,phase,bewegung}}`; Druckansicht ohne Lösungen.
- [ ] Tests: Phasenbereich, Mehrfach-Bewegung, unvollständig. RED → GREEN. UI (Antippen), richtige Personen im Viertel, Druck. Commit.

### Task 6: Modell und Wirklichkeit
**Files:** `daten/gentri-wirklichkeit.js`, `js/wirklichkeit.js`, `js/ui-wirklichkeit.js`, `test/wirklichkeit.test.js`
**Interfaces:** `BERLIN` (5 Zeilen je Phase), `M9_KARTEN` (12 × {id,text,stufe,art}), `BEOBACHTUNGEN` ({id,text,phasen[]}), `bewerteM9(zuordnung)`, `modelltest(ids) → {phasen:[...], text}`.
- [ ] Tests RED → GREEN; UI mit Modellkritik und Stellungnahme-Stütze. Commit.

### Task 7: Ergebnisse
**Files:** `js/sicherung.js` (`baueGentritext`), `js/ui-sicherung.js`, `test/sicherung.test.js`
- [ ] Test RED → GREEN; aktueller Reiter zuerst. Commit.

### Task 8: Abschluss
- [ ] `tools/fachinhalte.mjs` um Gentrifizierung; Lehrkraft-Dokument; LIESMICH; Build < 900 KB; Sichtprüfung; Abschlussreview; Auslieferung (Ordner, GitHub main + gh-pages).
