// Inhalte „Gentrifizierung – Wohnen im Kern der Stadt“ nach Diercke Praxis S. 198 f. (M1–M10).
// Anteile: schematisch an M3 abgelesen (nur Verlauf, Maxima, Schnittpunkte); Mieten: Annahmen des Modells.

export const GRUPPEN = [
  { id: 'untere', name: 'untere soziale Schichten', farbe: '#d55e00', beschreibung: 'Haushalte mit geringem Einkommen, oft schon lange im Viertel. Nicht alle Alteingesessenen gehören dazu.' },
  { id: 'pioniere', name: 'Pioniere', farbe: '#cc79a7', beschreibung: 'Künstler, Randgruppen, Hausbesetzer, Studierende, Kreative (M9).' },
  { id: 'gentrifier', name: 'Gentrifier', farbe: '#009e73', beschreibung: 'Einkommensstarke Haushalte: Yuppies, Medienelite, Journalisten, Freiberufler, Kulturprofis (M9).' },
  { id: 'andere', name: '„Andere“', farbe: '#7a8ca3', beschreibung: 'Übrige Bewohner (in M3 „Andere“), z. B. Familien und Ältere mit mittlerem Einkommen. Ihr Anteil sinkt von Anfang an.' }
];

// Werte an den Phasengrenzen t = 0 … 5 (Diercke M3, abgelesen, gerundet, nur für den Verlauf)
export const STUETZPUNKTE = {
  untere: [50, 46, 30, 18, 9, 4],
  pioniere: [10, 20, 40, 50, 39, 30],
  gentrifier: [0, 0, 0, 5, 30, 55],
  andere: [40, 35, 30, 25, 20, 9]
};
// In-Situ-Variante (M5): Pioniere bleiben im Viertel; qualitative Annahme
export const STUETZPUNKTE_INSITU = {
  ...STUETZPUNKTE,
  pioniere: [10, 20, 40, 50, 48, 45],
  gentrifier: [0, 0, 0, 5, 22, 40]
};

export const M9_STUFEN = [
  { id: 'aneignung', name: 'Aneignung', akteure: 'Künstler, Randgruppen, Hausbesetzer, Studenten', kontext: 'Viertel in zentraler Lage, fehlendes wirtschaftliches Interesse', orte: 'besetzte Häuser, Nischen (ehem. Fabriken, Lager, Keller)' },
  { id: 'aufwertung', name: 'Aufwertung', akteure: 'Künstler, Kreative, Vereine', kontext: 'sanfte Renovierung, Legalisierung', orte: 'Undergroundclubs, Off-Theater, Ateliers, Cafés' },
  { id: 'gentrifizierung', name: 'Gentrifizierung', akteure: 'Bauunternehmer, Yuppies, Kulturprofis', kontext: 'Sanierung, steigende Grund- und Mietpreise', orte: 'Lofts, Restaurants, Galerien' },
  { id: 'sterilisierung', name: 'Sterilisierung', akteure: 'Yuppies, Medienelite, Journalisten, Freiberufler', kontext: 'Herausbildung neuer „In-Viertel“, hohe Mieten', orte: 'Bars, Spezialgeschäfte (Mode, Design)' }
];

export const PHASEN = [
  {
    id: 'p1', name: 'Invasionsphase I der Pioniere', kurz: 'I Pioniere', m9: 'aneignung',
    text: 'Das Altbauviertel liegt zentral, ist aber heruntergekommen; Investoren interessieren sich kaum dafür. Hier wohnen vor allem untere soziale Schichten und „Andere“. Erste Pioniere entdecken günstige, leer stehende Räume und eignen sie sich an (M9: Aneignung).',
    punkte: ['Untere soziale Schichten sind die größte Gruppe; ihr Anteil beginnt zu sinken.', 'Pioniere sind noch eine kleine Gruppe, ihr Anteil wächst.', '„Andere“: Ihr Anteil sinkt von Anfang an langsam.']
  },
  {
    id: 'p2', name: 'Invasionsphase II der Pioniere', kurz: 'II Pioniere', m9: 'aufwertung',
    text: 'Pioniere ziehen in großer Zahl zu. Kreative und Vereine nutzen Räume, Häuser werden sanft renoviert, Besetzungen legalisiert (M9: Aufwertung). In dieser Phase geht der Anteil der unteren sozialen Schichten am stärksten zurück: Pioniere übernehmen frei werdende Wohnungen – das ist der erste Invasions-Sukzessions-Zyklus. Ein Rückgang ist nicht automatisch Verdrängung: Auch Umzüge aus anderen Gründen und Todesfälle spielen eine Rolle.',
    punkte: ['Untere soziale Schichten: stärkster Rückgang; die Kurven von Pionieren und unteren Schichten kreuzen sich.', 'Pioniere: steiler Anstieg.', 'Gentrifier: noch keine.']
  },
  {
    id: 'p3', name: 'Invasionsphase III der Pioniere = Invasionsphase I der Gentrifier', kurz: 'III Pioniere / I Gentrifier', m9: 'gentrifizierung',
    text: 'Die Pioniere erreichen ihren höchsten Anteil, erste Gentrifier ziehen zu: Der zweite Invasions-Sukzessions-Zyklus beginnt. Investoren erkennen die Lücke zwischen der heutigen und der möglichen Miete (M10: Rent Gap). Häuser werden saniert, Grund- und Mietpreise steigen (M9: Gentrifizierung).',
    punkte: ['Pioniere: Höchststand am Ende dieser Phase.', 'Gentrifier: erste Zuzüge.', 'Untere soziale Schichten: weiter deutlich sinkend.']
  },
  {
    id: 'p4', name: 'Invasionsphase II der Gentrifier', kurz: 'II Gentrifier', m9: 'gentrifizierung',
    text: 'Gentrifier ziehen in großer Zahl zu. Jetzt sinkt vor allem der Anteil der Pioniere: Im zweiten Zyklus verdrängen die Gentrifier besonders die Pioniere. Auch untere Schichten und „Andere“ werden weiter weniger. Sanierungen, Dachausbau und die Umwandlung in Eigentumswohnungen (M8) treiben Mieten und Preise weiter nach oben.',
    punkte: ['Gentrifier: steiler Anstieg; die Kurven von Gentrifiern und Pionieren nähern sich.', 'Pioniere: Rückgang.', 'Untere soziale Schichten: nur noch kleine Gruppe.']
  },
  {
    id: 'p5', name: 'Invasionsphase III der Gentrifier', kurz: 'III Gentrifier', m9: 'sterilisierung',
    text: 'Gentrifier sind die größte Gruppe, untere soziale Schichten und „Andere“ sind nur noch wenige. Das Viertel ist ein neues „In-Viertel“ mit hohen Mieten, Bars und Spezialgeschäften (M9: Sterilisierung). Bleiben die Pioniere im Viertel, gründen Familien und werden selbst gesetzter, spricht man von In-Situ-Gentrifizierung (M5).',
    punkte: ['Gentrifier: größte Gruppe.', 'Pioniere: weiter sinkend, aber noch deutlich vertreten.', '„Andere“: starker Rückgang.']
  }
];
export const PHASE_BELEG = 'D 198 M3; Stufen nach D 199 M9 (Zuordnung der vier Stufen zu den fünf Phasen ist ein Vorschlag)';

// Hauszustände im 3D-Modell (benannt nach M9); Mieten sind Annahmen
export const HAUSSTUFEN = [
  { id: 'unsaniert', name: 'unsaniert', laden: 'Kiosk, Imbiss, Leerstand', mieteAnnahme: 6 },
  { id: 'aneignung', name: 'angeeignet (Zwischennutzung)', laden: 'Atelier in leerem Laden', mieteAnnahme: 6.5 },
  { id: 'aufwertung', name: 'sanft renoviert', laden: 'Off-Theater, Club, Café', mieteAnnahme: 7.5 },
  { id: 'gentrifizierung', name: 'saniert', laden: 'Restaurant, Galerie', mieteAnnahme: 10.5 },
  { id: 'sterilisierung', name: 'luxusmodernisiert, Dachausbau', laden: 'Bar, Spezialgeschäft (Mode, Design)', mieteAnnahme: 15 }
];

export const M7 = [
  { id: 'baulich', name: 'Bauliche Aufwertung', text: 'Erneuerung von Gebäuden und Wohnungen durch private Investoren und öffentliche Förderung, Sanierung und Neubau, Wohnumfeld- und Infrastrukturmaßnahmen.' },
  { id: 'sozial', name: 'Soziale Aufwertung', text: 'Austausch von Bewohnern, veränderte Sozialstruktur, Zuzug von quartiersfremden sozialen Gruppen (bildungs- und einkommensstärker), Ziel von Städtetouristen.' },
  { id: 'funktional', name: 'Funktionale Aufwertung', text: 'Neue Nutzungen, kulturelle Einrichtungen, hochwertige Dienstleistungen, Gastronomie und Einzelhandel, „Leuchtturm-Projekte“.' },
  { id: 'symbolisch', name: 'Symbolische Aufwertung (übergeordnet)', text: 'Das Image des Viertels ändert sich – durch Politik, Verwaltung, Medien, Wirtschaft, Kultur, Besucher und Bewohner. Sie wirkt über alle drei Dimensionen.' }
];

export const RENT_GAP = 'Rent Gap (M10): Investoren sehen eine Lücke zwischen den heutigen Mieteinnahmen eines heruntergekommenen Hauses und den Einnahmen, die nach einer Sanierung möglich wären. Je größer die Lücke, desto lohnender ist die Sanierung – und desto stärker steigen danach die Mieten.';

export const SCHALTER = [
  { id: 'milieuschutz', name: 'Soziale Erhaltungssatzung (Milieuschutz)', text: 'Luxusmodernisierung wird untersagt, Umwandlungen in Eigentum erschwert. Im Modell: Die Häuser erreichen die höchste Stufe nicht, untere Schichten bleiben eher.' },
  { id: 'bremse', name: 'Mietpreisbremse', text: 'Dämpft Mietsprünge bei Neuvermietung. Im Modell: Mieten steigen langsamer, die Aufwertung kommt etwas später. Die Wirkung in der Wirklichkeit ist umstritten und regional verschieden.' },
  { id: 'gemeinwohl', name: 'Gemeinwohl-Wohnungen', text: 'Genossenschaften, kommunale Wohnungen, Sozialbindung: 10 der 40 Häuser (grüne Fahne) bleiben bezahlbar und werden nur sanft renoviert.' }
];
export const SCHALTER_KENNZEICHNUNG = 'Zusatz, nicht im Buch – vereinfachte Annahmen des Modells';
