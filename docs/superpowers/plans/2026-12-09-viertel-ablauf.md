# Viertel im Wandel: Ablauf in drei Schritten – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Die Veränderungen im 3D-Viertel nachvollziehbar machen: jede Phase läuft als Ablauf in drei Schritten (Sanierung → Wegzug → Zuzug) mit Tempo-Regler, eine größere Figur je Haus mit ↓/↑-Markern und leeren Plätzen, Wanderungsbilanz (Zähler im 3D und Bilanzkarte).

**Architecture:** Die Logik steckt in einem reinen Modul `js/gentri-ablauf.js` (testbar ohne DOM): aus Start- und Zielbelegung entsteht ein Ablauf, `ablaufZustand(ablauf, p)` liefert für jeden Fortschritt p ∈ [0,1] Hauszeit, Plätze, Läufer, Zähler und Schritt. Die UI treibt p mit einer Uhr (Tempo-Faktor), die 3D-Ansicht zeichnet nur noch diesen Zustand (keine eigene Läufer-Interpolation mehr).

**Spec:** Freigabe im Chat (09.12.): „1–3 zusammen“ – (1) Phase als Ablauf in 3 Schritten mit Beschriftung und Tempo-Regler, ca. 15 s je Phase bei Normaltempo; (2) eine Figur pro Haushalt/Haus, Fortziehende mit ↓, Zuziehende mit ↑, Plätze bleiben leer bis zum Zuzug; (3) Zähler am Stadtrand und am Eingang des Viertels, Bilanzkarte am Ende jeder Phase.

## Global Constraints
- Safari 15 (iPad), ein HTML-Bundle, keine neuen Abhängigkeiten.
- Gruppenfarben aus `js/gentri-farben.js`; Gruppennamen aus `GRUPPEN`.
- Keine Karte/Overlay über dem 3D-Modell (Schrittzeile über, Bilanzkarte unter der Bühne).
- Normaltempo: 15 000 ms je Phase; Tempi 0,5 / 1 / 2.

## Review Focus
1. Pause mitten im Ablauf und Wechsel der Ebene/Gruppe: Zustand bleibt stehen, nichts springt.
2. Regler, Phasen-Chip oder Eingriff während/nach dem Ablauf: Ablauf verworfen, Ruhezustand ohne Marker/Läufer/Zähler.
3. Phase ohne Wanderung (z. B. Eingriffe stark): Texte „niemand zieht weg/zu“, keine Division durch 0.
4. Wieder ▶ nach Pause setzt fort statt neu zu starten; nach Ende startet die nächste Phase.
5. Verlassen des Reiters (verberge) während des Ablaufs: kein rAF mehr, keine Fehler.

### Task 1: Reine Ablauf-Logik
**Files:** Create `js/gentri-ablauf.js`, `test/ablauf.test.js`
**Produces:**
- `belegungAus(bewohner8: string[][]): string[]` – Mehrheitsgruppe je Haus (Gleichstand: zuerst vorkommende).
- `erstelleAblauf({t0, t1, alt, neu}): {t0, t1, alt, neu, weg: number[], zu: number[]}` – Häuser mit alt[i] !== neu[i], aufsteigend.
- `SCHRITTE = [0, 0.25, 0.625, 1]`; `phasenDauer(tempo) = 15000 / tempo`.
- `ablaufZustand(a, p): {schritt: 1|2|3|4, t, plaetze: [{gruppe, marker: 'weg'|'zu'|null, leer}], laeufer: [{i, gruppe, richtung, f}], amRand: [{i, gruppe}], zaehler: {weg: {g: n}, zu: {g: n}}}` – Schritt 4 = fertig (p ≥ 1).
- `ruheZustand(belegung)` – alle Plätze besetzt, keine Marker/Läufer/Zähler.
- `bilanzText(zaehler, GRUPPEN)` → „3 untere soziale Schichten, 1 „Andere““ bzw. „niemand“.
Tests: Mehrheit/Gleichstand; weg/zu-Listen; p=0 → t0, alle alt, keine Marker; p=0.2 → Schritt 1, t zwischen t0 und t1; Schritt 2 Anfang: Fortziehende markiert ↓, noch da; Mitte Schritt 2: erste Läufer unterwegs, Plätze leer, Zähler steigt nacheinander; p=1 → Plätze = neu, Zuziehende mit ↑, Zähler vollständig, amRand alle Fortgezogenen; leerer Ablauf ohne Fehler.

### Task 2: 3D-Ansicht zeichnet Ablauf-Zustand
**Files:** Modify `js/viertel3d.js`
Eine Kapsel-Figur je Haus (größer), Kegel-Marker ↓/↑ über der Figur, Platzhalter-Scheibe bei leerem Platz, Läufer-Pool mit Markern, Figuren am Stadtrand, zwei Zähler-Etiketten (Stadtrand, Eingang links). `setze(z)` erhält `z.figuren` (Ablauf- oder Ruhezustand) und `z.zaehlerText = {weg, zu} | null`. Alte `uebergang`-Logik entfällt. Prüfung: Build + Screenshot.

### Task 3: UI – Uhr, Tempo, Schrittzeile, Bilanzkarte
**Files:** Modify `js/ui-viertel.js`, `css/app.css`, `LIESMICH.md`
Tempo-Chips (Langsam/Normal/Schnell), `#gv-schritt` (über der Bühne, aria-live), `#gv-bilanz` (unter der Bühne). `spiele()` läuft den Ablauf über p; Pause hält p, ▶ setzt fort; manuelle Änderungen verwerfen den Ablauf. Legende neu. Prüfung: Tests grün, Build, Playwright-Screenshots in Schritt 1/2/3/Bilanz.
