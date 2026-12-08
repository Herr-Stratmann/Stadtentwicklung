// Leitbild-Detektiv: Live-Luftbild-Ausschnitte mit Spuren städtebaulicher Leitbilder.
// Ausschnitte (Zentrum, Grenzen, Zoom) sind vor dem Einsatz im Luftbild zu prüfen.
const um = (lon, lat, dx = 0.012, dy = 0.008) => ({ zentrum: [lon, lat], grenzen: [[lon - dx, lat - dy], [lon + dx, lat + dy]] });

export const DETEKTIV_AUFGABEN = [
  { id: 'vogelsang', stufe: 1, ort: 'Köln-Vogelsang', land: 'DE-NW', datum: 'Stadtrandsiedlung 1932–1937', ...um(6.871, 50.957), zoom: { start: 16, min: 15, max: 18 },
    leitbilder: { zulaessig: ['gartenstadt'], mindestens: 1 }, merkmale: { tragend: ['lb_kleinhaeuser', 'lb_siedlung_rand'], zulaessig: ['lb_gruenguertel'] },
    begruendung: 'Kleine Häuser mit langen Gärten reihen sich an ruhigen Wohnstraßen um einen kleinen Markt mit Kirche. Die Siedlung liegt am Stadtrand und ist von Grün umgeben. Das erinnert an die Gartenstadt; selbstständige Arbeitsplätze wie bei Howard fehlen aber (vgl. D 186 Aufg. 6).' },
  { id: 'margarethenhoehe', stufe: 1, ort: 'Essen-Margarethenhöhe', land: 'DE-NW', datum: 'Gartenvorstadt, Anfang des 20. Jahrhunderts', ...um(6.985, 51.437), zoom: { start: 16, min: 15, max: 18 },
    leitbilder: { zulaessig: ['gartenstadt'], mindestens: 1 }, merkmale: { tragend: ['lb_kleinhaeuser', 'lb_siedlung_rand'], zulaessig: ['lb_gruenguertel'] },
    begruendung: 'Eine geschlossene Siedlung mit Kleinhäusern und Gärten, getrennt von der Stadt durch ein grünes Tal, mit eigenem kleinen Markt in der Mitte – eine Gartenvorstadt nach dem Vorbild der Gartenstadt.' },
  { id: 'sennestadt', stufe: 1, ort: 'Bielefeld-Sennestadt', land: 'DE-NW', datum: 'ab 1956, Plan Hans Bernhard Reichow', ...um(8.585, 51.948, 0.016, 0.01), zoom: { start: 15, min: 14, max: 18 },
    leitbilder: { zulaessig: ['gegliedert_aufgelockert'], mindestens: 1 }, merkmale: { tragend: ['lb_geschwungene_strassen', 'lb_zeilenbau'], zulaessig: ['lb_nachbarschaft', 'lb_funktionstrennung', 'lb_kleinhaeuser'] },
    begruendung: 'Geschwungene Wohnstraßen mit Sackgassen, Zeilenbauten und Einzelhäuser locker im Grün, gegliedert in Nachbarschaften um Schulen und Kirchen. So sah die gegliederte und aufgelockerte Stadt der 1950er-Jahre aus.' },
  { id: 'chorweiler', stufe: 1, ort: 'Köln-Chorweiler', land: 'DE-NW', datum: 'ab 1957 geplant, Hochhäuser bis in die 1980er-Jahre', ...um(6.897, 51.020), zoom: { start: 16, min: 15, max: 18 },
    leitbilder: { zulaessig: ['urbanitaet_dichte', 'charta_athen'], mindestens: 1 }, merkmale: { tragend: ['lb_hochhaus', 'lb_grosswohnsiedlung'], zulaessig: ['lb_funktionstrennung', 'lb_parkhaus', 'lb_oepnv'] },
    begruendung: 'Wohnhochhäuser mit bis zu 24 Geschossen um ein Zentrum mit Einkaufsmöglichkeiten und S-Bahn, große Park- und Grünflächen dazwischen: eine Großwohnsiedlung nach dem Leitbild „Urbanität durch Dichte“. Die Trennung von Wohnen und Arbeiten zeigt den Einfluss der Charta von Athen.' },
  { id: 'nordsuedfahrt', stufe: 2, ort: 'Köln-Altstadt, Nord-Süd-Fahrt', land: 'DE-NW', datum: 'Durchbruch vor dem Krieg begonnen, Tunnel Tunisstraße 1966', ...um(6.9535, 50.9395, 0.008, 0.006), zoom: { start: 16, min: 15, max: 18 },
    leitbilder: { zulaessig: ['autogerecht', 'gegliedert_aufgelockert'], mindestens: 2 }, merkmale: { tragend: ['lb_schneise', 'lb_kreuzungsbauwerk'], zulaessig: ['lb_parkhaus', 'lb_zeilenbau'] },
    begruendung: 'Eine breite Straße mit Tunneln und Unterführungen schneidet durch die Altstadt: Spur der autogerechten Stadt (D 188 M2). Die schlichten, lockeren Nachkriegsbauten daneben stammen aus dem Wiederaufbau nach dem Leitbild der gegliederten und aufgelockerten Stadt.' },
  { id: 'neustadt_sued', stufe: 1, ort: 'Köln-Neustadt-Süd', land: 'DE-NW', datum: 'Gründerzeit ab 1881, Erneuerung seit den 1970er-Jahren', ...um(6.942, 50.927, 0.008, 0.006), zoom: { start: 17, min: 15, max: 18 },
    leitbilder: { zulaessig: ['behutsam_oekologisch'], mindestens: 1 }, merkmale: { tragend: ['lb_blockrand_erhalten', 'lb_hofbegruenung'], zulaessig: ['lb_verkehrsberuhigung', 'lb_lueckenschluss', 'lb_dichte_kompakt'] },
    begruendung: 'Geschlossene Blockränder aus der Gründerzeit sind erhalten; in den Innenhöfen stehen viele Bäume, manche Straßen sind verkehrsberuhigt. Statt Abriss wurde der Bestand saniert und begrünt – behutsamer Stadtumbau und ökologische Stadterneuerung.' },
  { id: 'rheinauhafen', stufe: 1, ort: 'Köln-Rheinauhafen', land: 'DE-NW', datum: 'Hafen 1898, Umbau zum Quartier, Kranhäuser 2010', ...um(6.9646, 50.9295, 0.008, 0.006), zoom: { start: 16, min: 15, max: 18 },
    leitbilder: { zulaessig: ['nachhaltig'], mindestens: 1 }, merkmale: { tragend: ['lb_flaechenrecycling', 'lb_nutzungsmischung'], zulaessig: ['lb_dichte_kompakt', 'lb_oepnv'] },
    begruendung: 'Am alten Hafenbecken stehen umgebaute Speicher und neue, dichte Gebäude (Kranhäuser) mit Büros, Wohnungen und Gastronomie: eine alte Hafenfläche wurde neu genutzt (Flächenrecycling, Nutzungsmischung) – nachhaltige Stadtentwicklung (D 189 M8, M9).' }
];

// Für die vorhandene Quiz-Logik: Leitbilder stehen dort, wo im Luftbild-Quiz die Epochen stehen.
export const alsQuizAufgaben = liste => liste.map(a => ({ ...a, epochen: a.leitbilder }));
