// „Modell und Wirklichkeit“: Raumbeispiel Berlin-Friedrichshain-Kreuzberg (D 198 f.), M9-Zuordnung,
// Modelltest für ein eigenes Viertel, Grenzen des Modells.
export const BERLIN = [
  { phase: 1, text: 'Friedrichshain war ein Arbeiter-Stadtteil im Ostteil Berlins. Leere Räume wie Fabriken, Lager und Keller ziehen Künstler und Hausbesetzer an (allgemein nach M9); das Künstlerhaus Bethanien in Kreuzberg steht für Kunst und Kultur in alten Gebäuden.', belege: 'M1, M8, M9' },
  { phase: 2, text: 'Kreuzberg gilt als Ort bunter Kultur und alternativer Lebensmodelle; im südlichen Friedrichshain liegt die wohl höchste Clubdichte Berlins; Kreative und Start-ups prägen Hinterhöfe und Ateliers.', belege: 'M4' },
  { phase: 3, text: 'Investoren erkennen die Lücke zwischen heutiger und möglicher Miete und sanieren. Die Mieten in Berlin liegen deutlich über dem Bundesschnitt, obwohl die Kaufkraft darunter liegt.', belege: 'M2, M10' },
  { phase: 4, text: 'Immobilienagenturen werben mit Eigentumswohnungen „im Herzen Berlins“ als wertbeständige Kapitalanlage im jungen, kreativen Friedrichshain.', belege: 'M8' },
  { phase: 5, text: 'Laut Diercke ist der Bezirk inzwischen der teuerste der Stadt. Aus der Innenstadt ziehen per Saldo Menschen weg, an den Stadtrand ziehen Menschen zu – ein Hinweis auf Verdrängung, aber kein Beweis im Einzelfall. In Teilen bleiben Pioniere und gründen Familien (In-Situ).', belege: 'Einleitung D 198, M5, M6' }
];
export const BERLIN_HINWEIS = 'Die Zuordnung zu den Phasen ist ein Vorschlag. Ergänzung Cornelsen (S. 114 f.): Berlin-Prenzlauer Berg mit der Rosenthaler Vorstadt zeigt einen ähnlichen Verlauf (Miete und Kaufkraft 1992–2020).';

export const M9_KARTEN = [
  { id: 'a1', stufe: 1, art: 'akteure', text: 'Künstler, Randgruppen, Hausbesetzer, Studenten' },
  { id: 'k1', stufe: 1, art: 'kontext', text: 'Viertel in zentraler Lage, fehlendes wirtschaftliches Interesse' },
  { id: 'o1', stufe: 1, art: 'orte', text: 'besetzte Häuser, Nischen (ehem. Fabriken, Lager, Keller)' },
  { id: 'a2', stufe: 2, art: 'akteure', text: 'Künstler, Kreative, Vereine' },
  { id: 'k2', stufe: 2, art: 'kontext', text: 'sanfte Renovierung, Legalisierung' },
  { id: 'o2', stufe: 2, art: 'orte', text: 'Undergroundclubs, Off-Theater, Ateliers, Cafés' },
  { id: 'a3', stufe: 3, art: 'akteure', text: 'Bauunternehmer, Yuppies, Kulturprofis' },
  { id: 'k3', stufe: 3, art: 'kontext', text: 'Sanierung, steigende Grund- und Mietpreise' },
  { id: 'o3', stufe: 3, art: 'orte', text: 'Lofts, Restaurants, Galerien' },
  { id: 'a4', stufe: 4, art: 'akteure', text: 'Yuppies, Medienelite, Journalisten, Freiberufler' },
  { id: 'k4', stufe: 4, art: 'kontext', text: 'Herausbildung neuer „In-Viertel“, hohe Mieten' },
  { id: 'o4', stufe: 4, art: 'orte', text: 'Bars, Spezialgeschäfte (Mode, Design)' }
];
// Feste, gemischte Anzeigereihenfolge der M9-Karten (die Datenreihenfolge verriete die Lösung)
export const M9_REIHENFOLGE = ['a3', 'k1', 'o4', 'a1', 'k2', 'a4', 'o2', 'k4', 'o1', 'k3', 'a2', 'o3'];
export const M9_STUFEN_NAMEN = ['Aneignung', 'Aufwertung', 'Gentrifizierung', 'Sterilisierung'];

export const BEOBACHTUNGEN = [
  { id: 'leerstand', text: 'Viele leere Läden und Wohnungen, unsanierte Fassaden', phasen: [1] },
  { id: 'ateliers', text: 'Ateliers, Off-Theater oder Clubs in alten Fabriken und Hinterhöfen', phasen: [1, 2] },
  { id: 'cafes', text: 'Szene-Cafés und Kneipen, die von Kreativen betrieben werden', phasen: [2] },
  { id: 'geruest', text: 'Baugerüste an vielen Häusern, Ankündigungen von Modernisierungen', phasen: [3, 4] },
  { id: 'galerien', text: 'Galerien, Restaurants und Lofts', phasen: [3, 4] },
  { id: 'eigentum', text: 'Werbung für Eigentumswohnungen als Kapitalanlage', phasen: [4] },
  { id: 'dachausbau', text: 'Dachgeschossausbauten und luxussanierte Altbauten', phasen: [4, 5] },
  { id: 'laeden', text: 'Alteingesessene Läden (Bäcker, Schreibwaren) schließen', phasen: [4, 5] },
  { id: 'spezial', text: 'Bars und Spezialgeschäfte für Mode und Design', phasen: [5] },
  { id: 'mieten', text: 'Kaum noch günstige Wohnungen, sehr hohe Mieten', phasen: [5] }
];

// Feste, gemischte Anzeigereihenfolge der Beobachtungen (nicht nach Phase sortiert)
export const BEOBACHTUNG_REIHENFOLGE = ['galerien', 'leerstand', 'mieten', 'cafes', 'laeden', 'geruest', 'ateliers', 'spezial', 'eigentum', 'dachausbau'];

export const KRITIK = [
  { titel: 'Keine feste Abfolge', text: 'Reale Viertel durchlaufen die Phasen nicht zwingend vollständig oder in dieser Reihenfolge; ein Viertel kann in einer Phase stehen bleiben, Teile eines Stadtteils können in verschiedenen Phasen sein.' },
  { titel: 'Forschungsstand', text: 'Schütz/Diller (2024, Erdkunde 78) prüfen das Phasenmodell des doppelten Invasions-Sukzessions-Zyklus: empirisch höchstens teilweise bestätigt, für die Schule aber als Denkmodell wertvoll. Kritik: genaue Anteile auf der y-Achse, starre Gruppen, fehlende Angebotsseite.' },
  { titel: 'Köln als Gegenbeispiel', text: 'Eine Kölner Langzeitstudie in Deutz und Mülheim (Blasius/Friedrichs) fand keine erste Pionierwelle; zudem altern die Bewohner und wechseln die Gruppe.' },
  { titel: 'Gruppen sind nicht starr', text: 'Pioniere werden selbst zu Gentrifiern (In-Situ, M5). Nicht alle Alteingesessenen gehören zu den unteren Schichten, und ein Rückgang einer Gruppe ist nicht automatisch Verdrängung.' },
  { titel: 'Angebotsseite', text: 'Das Modell beschreibt vor allem die Nachfrage (wer zieht zu). Investoren, Zinsen, Eigentumsverhältnisse und Planungsrecht steuern den Verlauf mit – die Rent-Gap-Theorie (M10) ergänzt diese Sicht.' },
  { titel: 'Weitere Formen', text: 'Nicht im Modell: Super-Gentrifizierung (Reiche verdrängen Wohlhabende), Neubau-Gentrifizierung und touristische Gentrifizierung durch Ferienwohnungen, etwa in Kreuzberg.' }
];
