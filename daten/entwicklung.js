// Ansicht „Entwicklung“: Halte der Kölner Stadtentwicklung (Gliederung nach der Zeitleiste Diercke S. 186–189)
// und städtebauliche Leitbilder (Namen und Jahre nach Florians Übersicht, Gartenstadt 1898).
// Texte sind eigene Formulierungen; Belege als Diercke-Verweis oder Quelle.

const D186 = 'Diercke Praxis S. 186', D187 = 'Diercke Praxis S. 187', D188 = 'Diercke Praxis S. 188', D189 = 'Diercke Praxis S. 189';

export const LEITBILD_MERKMALE = [
  { id: 'lb_gruenguertel', text: 'Grüngürtel trennt die Siedlung von der Kernstadt', quelle: `${D187} M7` },
  { id: 'lb_kleinhaeuser', text: 'Kleinhäuser (Einzel-, Doppel- oder Reihenhäuser) mit Gärten', quelle: `${D187} M7` },
  { id: 'lb_siedlung_rand', text: 'Eigenständige Siedlung am Stadtrand mit eigenem kleinen Zentrum', quelle: `${D187} M7` },
  { id: 'lb_funktionstrennung', text: 'Wohnen, Arbeiten, Freizeit und Verkehr räumlich getrennt', quelle: `${D187} (Charta von Athen)` },
  { id: 'lb_zeilenbau', text: 'Zeilenbauten mit großem Abstand und viel Grün dazwischen', quelle: `${D187} M10` },
  { id: 'lb_nachbarschaft', text: 'Gliederung in überschaubare Nachbarschaften mit eigener Versorgung', quelle: `${D187} M10` },
  { id: 'lb_geschwungene_strassen', text: 'Geschwungene Wohnstraßen und Sackgassen, Fuß- und Fahrwege getrennt', quelle: 'https://en.wikipedia.org/wiki/Sennestadt' },
  { id: 'lb_schneise', text: 'Breite Straßenschneise durch gewachsene Bebauung', quelle: `${D188} M1, M2` },
  { id: 'lb_kreuzungsbauwerk', text: 'Kreuzungsbauwerke, Tunnel und Unterführungen für den Autoverkehr', quelle: `${D188} M1, M3` },
  { id: 'lb_parkhaus', text: 'Große Park- und Verkehrsflächen, Parkhäuser', quelle: `${D188} M1` },
  { id: 'lb_hochhaus', text: 'Hochhäuser mit vielen Geschossen', quelle: `${D188} M1` },
  { id: 'lb_grosswohnsiedlung', text: 'Großwohnsiedlung am Stadtrand mit Versorgungszentrum', quelle: `${D188} M1` },
  { id: 'lb_blockrand_erhalten', text: 'Erhaltener und sanierter Altbaubestand (Blockrand)', quelle: `${D189} M7` },
  { id: 'lb_lueckenschluss', text: 'Baulücken kleinteilig geschlossen, Bestand ergänzt', quelle: `${D189} M7` },
  { id: 'lb_hofbegruenung', text: 'Begrünte Innenhöfe, Dächer und Straßen', quelle: `${D189} M7` },
  { id: 'lb_verkehrsberuhigung', text: 'Verkehrsberuhigte Straßen und Fußgängerzonen', quelle: `${D189} M7` },
  { id: 'lb_flaechenrecycling', text: 'Umnutzung alter Hafen-, Bahn- oder Industrieflächen (Flächenrecycling)', quelle: `${D189} M9` },
  { id: 'lb_nutzungsmischung', text: 'Wohnen, Arbeiten und Freizeit im selben Quartier (Nutzungsmischung)', quelle: `${D189} M9` },
  { id: 'lb_dichte_kompakt', text: 'Kompakte, dichte Bebauung statt Ausdehnung in die Fläche', quelle: `${D189} M9` },
  { id: 'lb_oepnv', text: 'Siedlungsschwerpunkte mit guter Anbindung an Bus und Bahn', quelle: `${D189} M9` }
];

export const LEITBILDER = [
  {
    id: 'gartenstadt', name: 'Gartenstadt', zeit: '1898',
    anlass: 'Wohnungsnot und schlechte hygienische Verhältnisse in den schnell wachsenden Industriestädten.',
    idee: 'Ebenezer Howard schlug vor, in einigem Abstand um eine Großstadt kleinere, weitgehend selbstständige Gartenstädte zu bauen. Ein Grüngürtel trennt sie von der Kernstadt, Bahnlinien verbinden sie. Jede Gartenstadt hat eigene Arbeitsplätze und Versorgung. In Deutschland wurden davon meist nur aufgelockerte Siedlungen mit Kleinhäusern und Gärten am Stadtrand verwirklicht.',
    merkmale: ['lb_gruenguertel', 'lb_kleinhaeuser', 'lb_siedlung_rand'],
    beispiel: { name: 'Köln-Vogelsang, Essen-Margarethenhöhe', text: 'Vogelsang entstand 1932–1937 als Stadtrandsiedlung für Erwerbslose: Kleinhäuser mit großen Gärten zur Selbstversorgung um einen kleinen Markt. Vergleiche sie mit Howards Idee (D 186 Aufg. 6).' },
    kritik: 'Selbstständige Städte mit eigenen Arbeitsplätzen entstanden kaum; die Kleinhaus-Siedlungen verbrauchen viel Fläche.',
    hinweis: 'Diercke (D 187 M7) nennt 1889. Howards Buch „To-morrow“ erschien 1898.',
    beleg: `${D187} M7; https://www.kuladig.de/Objektansicht/Drucken/KLD-281174`
  },
  {
    id: 'charta_athen', name: 'Charta von Athen', zeit: '1933',
    anlass: 'Die dichte Industriestadt, in der Fabriken, Wohnungen und Verkehr eng gemischt waren, galt als ungesund.',
    idee: 'Auf dem Kongress moderner Architekten (CIAM) 1933 wurde gefordert, die vier Funktionen Wohnen, Arbeiten, Freizeit und Verkehr räumlich voneinander zu trennen. Le Corbusier veröffentlichte die Ergebnisse 1943 als „Charta von Athen“ (Diercke nennt 1941). Die Idee wurde als Funktionalismus bekannt.',
    merkmale: ['lb_funktionstrennung'],
    beispiel: { name: 'kein reines Beispiel', text: 'In Reinform wurde die Charta kaum gebaut. Ihre Funktionstrennung prägt aber die Leitbilder der Nachkriegszeit, etwa die gegliederte und aufgelockerte Stadt und die Großwohnsiedlungen.' },
    kritik: 'Getrennte Funktionen erzeugen lange Wege und viel Verkehr; reine Wohngebiete sind tagsüber leer, Bürogebiete abends.',
    hinweis: 'Diercke (D 187) nennt für die Veröffentlichung 1941; erschienen ist sie 1943. Der Kongress fand 1933 statt.',
    beleg: `${D187} (Kasten „Charta von Athen“)`
  },
  {
    id: 'gegliedert_aufgelockert', name: 'Gegliederte und aufgelockerte Stadt', zeit: '1945 bis 1950er-Jahre',
    anlass: 'Nach der Zerstörung im Zweiten Weltkrieg fehlten Millionen Wohnungen; man wollte nicht die dichte Stadt des 19. Jahrhunderts wieder aufbauen.',
    idee: 'Die Stadt wird in überschaubare Nachbarschaften mit eigener Schule und Versorgung gegliedert. Die Bebauung wird aufgelockert: Zeilenbauten oder Einzelhäuser mit viel Licht, Luft und Grün. Wohnen und Arbeiten werden getrennt, Haupt- und Wohnstraßen klar unterschieden.',
    merkmale: ['lb_zeilenbau', 'lb_nachbarschaft', 'lb_funktionstrennung', 'lb_geschwungene_strassen'],
    beispiel: { name: 'Bielefeld-Sennestadt', text: 'Ab 1956 nach Plänen von Hans Bernhard Reichow als „neue Stadt“ für Flüchtlinge und Vertriebene gebaut, mit geschwungenen Straßen und viel Grün („organische Stadtbaukunst“).' },
    kritik: 'Geringe Dichte verbraucht viel Fläche und macht vom Auto abhängig; manche Siedlungen wirken eintönig.',
    beleg: `${D187} M10; https://en.wikipedia.org/wiki/Sennestadt`
  },
  {
    id: 'autogerecht', name: 'Autogerechte Stadt', zeit: '1960er-Jahre',
    anlass: 'Die Zahl der Autos stieg sehr schnell; die alten Straßen waren dafür zu eng.',
    idee: 'Alle Planungen ordnen sich dem ungehinderten Verkehrsfluss des Autos unter. Breite Schneisen, Kreuzungsbauwerke, Tunnel und Parkhäuser sollen den Verkehr bis in die Innenstadt leiten.',
    merkmale: ['lb_schneise', 'lb_kreuzungsbauwerk', 'lb_parkhaus'],
    beispiel: { name: 'Nord-Süd-Fahrt Köln', text: 'Die Nord-Süd-Fahrt schneidet durch die Altstadt; der Tunnel Tunisstraße wurde 1966 eröffnet. Eine Stadtautobahn durch den Inneren Grüngürtel am Aachener Weiher war geplant, wurde aber nie gebaut (D 188 M3, M4).' },
    kritik: 'Lärm und Abgase, gewachsene Viertel werden zerschnitten, Straßenräume verlieren ihre Aufenthaltsqualität („Bausünde“, D 188 M2).',
    beleg: `${D188} M1–M4; https://www.stadt-koeln.de/politik-und-verwaltung/presse/mitteilungen/27489/index.html`
  },
  {
    id: 'urbanitaet_dichte', name: 'Urbanität durch Dichte', zeit: '1960er-Jahre',
    anlass: 'Die aufgelockerten Siedlungen galten als langweilig; Wohnungen fehlten weiter, und mit Betonfertigteilen ließ sich schnell und billig bauen.',
    idee: 'Dichte, hohe Bebauung soll wieder städtisches Leben schaffen. Am Stadtrand entstehen Großwohnsiedlungen mit Hochhäusern, ergänzt durch Einkaufszentren, Schulen und Freizeitanlagen.',
    merkmale: ['lb_hochhaus', 'lb_grosswohnsiedlung'],
    beispiel: { name: 'Köln-Chorweiler', text: 'Ab 1957 als „Neue Stadt“ geplant; im Zentrum entstanden von Ende der 1960er- bis in die 1980er-Jahre Wohnblocks mit bis zu 24 Geschossen.' },
    kritik: 'Viele Großwohnsiedlungen entsprachen nicht den Wünschen der Bewohner; schon in den 1980er-Jahren kamen Leerstand und soziale Probleme, aufwendige Sanierungen folgten (D 188 M1).',
    beleg: `${D188} M1; https://www.stadt-koeln.de/artikel/06730/index.html`
  },
  {
    id: 'behutsam_oekologisch', name: 'Behutsamer Stadtumbau und ökologische Stadterneuerung', zeit: '1970er- und 1980er-Jahre',
    anlass: 'Kritik an Flächensanierung, Großwohnsiedlungen, Autoverkehr und Stadtflucht (D 189 M7).',
    idee: 'Erst behutsamer Stadtumbau: alte Häuser erhalten und modernisieren statt abreißen, Lücken kleinteilig schließen. Dann ökologische Stadterneuerung: Wohnumfeld verbessern, Verkehr beruhigen, Höfe, Dächer und Straßen begrünen.',
    merkmale: ['lb_blockrand_erhalten', 'lb_lueckenschluss', 'lb_hofbegruenung', 'lb_verkehrsberuhigung'],
    beispiel: { name: 'Gründerzeitviertel der Kölner Neustadt', text: 'Die Blockränder der Neustadt blieben erhalten, wurden saniert und im Inneren begrünt.' },
    kritik: 'Sanierte Altbauviertel werden beliebt und teurer; Verdrängung bisheriger Bewohner ist möglich (Gentrifizierung).',
    beleg: `${D189} M7`
  },
  {
    id: 'nachhaltig', name: 'Nachhaltige Stadtentwicklung', zeit: '1990er-Jahre bis heute',
    anlass: 'Konferenz der Vereinten Nationen für Umwelt und Entwicklung 1992 in Rio de Janeiro (D 189 M9).',
    idee: 'Drei Ordnungsprinzipien: Dichte (kompakt bauen, die Stadt nach innen entwickeln), Nutzungsmischung (Stadt der kurzen Wege) und dezentrale Konzentration (Siedlungsschwerpunkte an Bahnlinien). Dazu kommen Flächenrecycling und die Beteiligung der Bürgerinnen und Bürger.',
    merkmale: ['lb_flaechenrecycling', 'lb_nutzungsmischung', 'lb_dichte_kompakt', 'lb_oepnv'],
    beispiel: { name: 'Rheinauhafen Köln', text: 'Der 1898 eröffnete Hafen wurde zu einem Quartier mit Büros, Wohnungen, Museen und Gastronomie umgebaut; die Kranhäuser wurden 2010 fertig. Mit dem Deutzer Hafen folgt ein weiteres Hafenquartier.' },
    kritik: 'Wohnungen und Büros in solchen Lagen sind oft sehr teuer; bezahlbarer Wohnraum entsteht nur, wenn die Stadt ihn vorschreibt.',
    beleg: `${D189} M8, M9; https://www.kuladig.de/Objektansicht/Drucken/O-71106-20130805-3`
  }
];

export const HALTE = [
  {
    id: 'roemer', jahr: 310, abschnitt: 'Römerzeit', zeitraum: '50 n. Chr. bis 5. Jh. (Zustand frühes 4. Jh.)',
    titel: 'Römerstadt Colonia Claudia Ara Agrippinensium',
    text: 'Auf einer hochwassersicheren Terrasse am Rhein siedelten die Ubier. 50 n. Chr. erhob Kaiser Claudius den Ort zur Colonia. Die Stadt wurde Sitz des Statthalters der Provinz Niedergermanien. Eine Mauer umschloss ein fast rechteckiges Gebiet mit rechtwinkligem Straßennetz; vor der Stadt lag eine Rheininsel mit dem Hafen.',
    hinweis: 'Die Zeitleiste im Diercke nennt „50 v. Chr.“; die Erhebung zur Colonia war 50 n. Chr.',
    spuren: ['Hohe Straße und Schildergasse folgen den römischen Hauptstraßen', 'Reste der Römermauer, z. B. der Römerturm', 'Praetorium unter dem heutigen Rathaus'],
    begriffe: ['Colonia', 'cardo und decumanus', 'Statthalter, Provinz'],
    beleg: `${D186} M1, M2`, leitbilder: [],
    auftrag: 'Beschreibe die Ortslagewahl für die römische Colonia und ihre Funktion (D 186 Aufg. 1).',
    selbstkontrolle: 'Hochwassersichere Terrasse am Rhein, Fernstraße entlang des Rheins, Fluss als Grenze und Verkehrsweg mit Hafen. Funktion: Verwaltungssitz der Provinz, Handels- und Militärstützpunkt.',
    impuls: 'Warum gründeten die Römer ihre Stadt genau an dieser Stelle?',
    kamera: { lonlat: [6.954, 50.9385], zoom: 1.8, kipp: 40 }
  },
  {
    id: 'mittelalter', jahr: 1180, abschnitt: 'Mittelalter und frühe Neuzeit', zeitraum: 'ca. 1100 bis ca. 1850 (Zustand um 1200)',
    titel: 'Mittelalterliche Stadt: Erweiterungen bis zur Mauer von 1180',
    text: 'Köln wuchs über die Römermauer hinaus: Vor 965 wurde die Rheinvorstadt mit Markt und Hafen einbezogen, 1106 folgten weitere Vorstädte. Ab 1180 umschloss eine neue Mauer in weitem Halbkreis auch die Stifte und Klöster vor der Stadt. Sie blieb bis ins 19. Jahrhundert die Grenze der Stadt. 1248 begann der Bau des gotischen Doms.',
    spuren: ['Die Ringe folgen dem Verlauf der Mauer von 1180', 'Torburgen: Eigelsteintor, Hahnentor, Severinstor', 'Romanische Kirchen in der Altstadt', 'Enge, krumme Gassen'],
    begriffe: ['Stadterweiterung', 'Torburg', 'romanische Kirche', 'Stift'],
    beleg: `${D186} M2`, leitbilder: [],
    auftrag: 'Beschreibe die Entwicklung Kölns bis zum Beginn der Industrialisierung (D 186 Aufg. 2). Wo lagen die Erweiterungen, und warum dort?',
    selbstkontrolle: 'Zuerst wuchs die Stadt zum Rhein (Rheinvorstadt mit Markt und Hafen), dann um die Stifte und Klöster vor der Römermauer. Die Mauer von 1180 umschloss eine Fläche, die bis 1881 ausreichte.',
    impuls: 'Welche Spur dieser Mauer siehst du im heutigen Stadtplan?',
    kamera: { lonlat: [6.952, 50.938], zoom: 1.25, kipp: 45 }
  },
  {
    id: 'festung', jahr: 1850, abschnitt: 'Mittelalter und frühe Neuzeit', zeitraum: '1815 bis 1881 (Zustand 1850)',
    titel: 'Preußische Festungsstadt 1850',
    text: '1815 kam Köln zu Preußen und wurde zur Festung ausgebaut. Vor der mittelalterlichen Mauer entstand ein Ring aus Forts, auch Deutz wurde befestigt. Das Vorfeld musste als Schussfeld frei bleiben. Die Bevölkerung wuchs, aber die Stadt durfte nicht über die Mauer hinaus: Es wurde immer enger. Die ersten Eisenbahnen erreichten Köln, über den Rhein führte nur eine Schiffbrücke. Seit 1842 wurde am Dom weitergebaut.',
    spuren: ['Forts im Inneren Grüngürtel, z. B. Fort IV (D 186 M4)', 'Der Innere Grüngürtel liegt auf dem früheren Festungsgelände'],
    begriffe: ['Festung', 'Fort', 'Rayon (freies Schussfeld)', 'Schiffbrücke'],
    beleg: `${D186} M3, M4`, leitbilder: [],
    auftrag: 'Erkläre, warum die Festung die Entwicklung der Stadt bremste.',
    selbstkontrolle: 'Im Schussfeld (Rayon) durfte nicht gebaut werden. Die Stadt konnte nicht nach außen wachsen und wurde innerhalb der Mauer immer dichter. Fabriken entstanden in den Vororten außerhalb, z. B. in Ehrenfeld.',
    impuls: 'Was passiert mit einer wachsenden Stadt, die nicht über ihre Mauer hinaus darf?',
    kamera: { lonlat: [6.952, 50.938], zoom: 1.0, kipp: 45 }
  },
  {
    id: 'gruenderzeit', jahr: 1914, abschnitt: 'Industrialisierung, Gründerzeit', zeitraum: 'ca. 1800 bis 1941 (Zustand um 1914)',
    titel: 'Industrialisierung und Gründerzeit: Ringe und Neustadt',
    text: '1881 kaufte die Stadt das Festungsgelände und begann die Mauer abzureißen. Nach dem Plan von Hermann Josef Stübben entstanden die Ringe als Prachtstraße und davor die Neustadt mit regelmäßigem Straßennetz und Mietshäusern in Blockrandbebauung. 1880 wurde der Dom vollendet, 1894 der Hauptbahnhof neu gebaut, 1911 die Hohenzollernbrücke eröffnet. Fabriken lagen meist am Stadtrand, etwa in Ehrenfeld; Güterbahnhöfe und Gleise prägten das Stadtbild.',
    spuren: ['Die Ringe mit ihren Plätzen (Ebertplatz, Rudolfplatz, Chlodwigplatz)', 'Blockrandbebauung der Neustadt (D 187 M8)', 'Hauptbahnhof und Hohenzollernbrücke neben dem Dom', 'Bahnring um die Neustadt'],
    begriffe: ['Gründerzeit', 'Ringstraße', 'Blockrandbebauung', 'Mietshaus', 'Wohnungsnot'],
    beleg: `${D187} M5, M6, M8`, leitbilder: ['gartenstadt', 'charta_athen'],
    auftrag: 'Lokalisiere und erkläre die städtebaulichen Veränderungen während der Industrialisierung im Nordwesten Kölns (D 186 Aufg. 3).',
    selbstkontrolle: 'Statt der Mauer: Ringstraße. Statt des Schussfelds: Neustadt mit Blockrand. Gleisanlagen und Güterbahnhof trennen Neustadt und Ehrenfeld, Industrie am Stadtrand. Ursachen: Zuwanderung in die Industriestadt und das Ende der inneren Festung.',
    impuls: 'Warum wurden so viele Mietshäuser so dicht gebaut?',
    kamera: { lonlat: [6.945, 50.940], zoom: 1.0, kipp: 45 }
  },
  {
    id: 'nachkrieg', jahr: 1950, abschnitt: '1945 bis 1950er-Jahre', zeitraum: '1945 bis 1950er-Jahre (Zustand um 1950)',
    titel: 'Zerstörung 1945 und Wiederaufbau',
    text: 'Im Zweiten Weltkrieg wurde die Innenstadt zum größten Teil zerstört (D 187 M9); der Dom blieb stehen. Beim Wiederaufbau stritt man, ob die alte Stadt wiederhergestellt oder eine neue gebaut werden sollte. Leitbild wurde die gegliederte und aufgelockerte Stadt: weniger dicht, mehr Licht, Luft und Grün, Funktionen getrennt. Der Innere Grüngürtel (1922–1924 auf dem früheren Festungsgelände angelegt) blieb erhalten.',
    spuren: ['Viele schlichte Nachkriegsbauten neben wenigen erhaltenen Altbauten', 'Wiederaufgebaute romanische Kirchen', 'Innerer Grüngürtel mit Aachener Weiher'],
    begriffe: ['Wiederaufbau', 'gegliederte und aufgelockerte Stadt', 'Funktionstrennung'],
    beleg: `${D187} M9, M10`, leitbilder: ['gegliedert_aufgelockert'],
    auftrag: 'Erläutere das Leitbild der gegliederten und aufgelockerten Stadt mithilfe von D 187 M10.',
    selbstkontrolle: 'Ziel: geringere Dichte, viel Grün, Trennung der Funktionen, Gliederung in überschaubare Einheiten. Es war eine Antwort auf die dichte Stadt des 19. Jahrhunderts; die Zerstörung wurde als Chance für einen Neuanfang gesehen.',
    impuls: 'Neubau oder Wiederaufbau – wie hättest du entschieden?',
    kamera: { lonlat: [6.952, 50.938], zoom: 1.1, kipp: 50 }
  },
  {
    id: 'autogerecht', jahr: 1975, abschnitt: '1960er-Jahre', zeitraum: '1960er-Jahre (Zustand um 1975)',
    titel: 'Autogerechte Stadt und Urbanität durch Dichte',
    text: 'In den 1960er-Jahren richtete sich die Planung vor allem nach dem Auto. Die Nord-Süd-Fahrt schneidet als breite Straße mit Tunneln durch die Altstadt (D 188 M2); ihr Durchbruch war schon vor dem Krieg begonnen worden, der Tunnel Tunisstraße wurde 1966 eröffnet. Eine Stadtautobahn durch den Inneren Grüngürtel am Aachener Weiher war geplant, wurde aber nie gebaut (D 188 M3, M4). Am Stadtrand entstanden Großwohnsiedlungen wie Chorweiler, viele Menschen und Betriebe zogen ins Umland (Suburbanisierung, D 189 M5).',
    spuren: ['Nord-Süd-Fahrt mit Tunneln und Unterführungen', 'Aachener Weiher: Der Grüngürtel blieb erhalten', 'Parkhäuser in der Innenstadt', 'Hochhäuser in Chorweiler (Modul Leitbilder)'],
    begriffe: ['autogerechte Stadt', 'Urbanität durch Dichte', 'Großwohnsiedlung', 'Suburbanisierung'],
    beleg: `${D188} M1–M4, ${D189} M5`, leitbilder: ['autogerecht', 'urbanitaet_dichte'],
    auftrag: 'Bewerte die geänderten Planungen am Aachener Weiher (D 188 Aufg. 2).',
    selbstkontrolle: 'Die geplante Autobahn hätte den Grüngürtel zerschnitten; der Verzicht erhielt ein Naherholungsgebiet mitten in der Stadt. Kriterien: Verkehrsfluss gegen Lärm, Erholung, Stadtbild und Lebensqualität.',
    impuls: 'Lebensader oder Bausünde? Wie beurteilst du die Nord-Süd-Fahrt?',
    kamera: { lonlat: [6.948, 50.938], zoom: 1.1, kipp: 45 }
  },
  {
    id: 'erneuerung', jahr: 1985, abschnitt: '1970er- und 1980er-Jahre', zeitraum: '1970er- und 1980er-Jahre (Zustand um 1985)',
    titel: 'Behutsamer Stadtumbau und ökologische Stadterneuerung',
    text: 'Seit den 1970er-Jahren wuchs die Kritik an Flächensanierung, Großwohnsiedlungen und Autoverkehr. Der behutsame Stadtumbau setzte auf das Erhalten und Sanieren alter Häuser; Altbauviertel und Gründerzeithäuser gewannen wieder an Wert. In den 1980er-Jahren kamen ökologische Ziele hinzu: Verkehr beruhigen, Höfe und Straßen begrünen, das Wohnumfeld verbessern (D 189 M7).',
    spuren: ['Sanierte Gründerzeithäuser in der Neustadt', 'Verkehrsberuhigte Straßen und Fußgängerzonen', 'Begrünte Innenhöfe'],
    begriffe: ['behutsamer Stadtumbau', 'ökologische Stadterneuerung', 'Flächensanierung', 'Verkehrsberuhigung'],
    beleg: `${D189} M7`, leitbilder: ['behutsam_oekologisch'],
    auftrag: 'Nenne Gründe für den Wechsel vom Abriss und Neubau zum Erhalt der alten Stadt.',
    selbstkontrolle: 'Kritik an monotonen Großwohnsiedlungen und am Verlust alter Bausubstanz, Abwanderung ins Umland, Umweltbelastung. Erhalt stärkt die Identität der Viertel und die Lebensqualität in der Innenstadt.',
    impuls: 'Abreißen und neu bauen oder erhalten – was spricht wofür?',
    kamera: { lonlat: [6.938, 50.932], zoom: 1.5, kipp: 50 }
  },
  {
    id: 'nachhaltig', jahr: 2025, abschnitt: '1990er-Jahre bis zur Gegenwart', zeitraum: 'seit den 1990er-Jahren (Zustand heute)',
    titel: 'Nachhaltige Stadtentwicklung',
    text: 'Seit der Konferenz der Vereinten Nationen 1992 in Rio de Janeiro gilt die nachhaltige Stadtentwicklung als Leitbild (D 189 M9). Statt neue Flächen am Stadtrand zu bebauen, werden alte Flächen in der Stadt umgenutzt. Der Rheinauhafen, 1898 eröffnet, verlor seine Hafenfunktion und wurde zu einem Quartier mit Büros, Wohnungen, Museen und Gastronomie; die Kranhäuser wurden 2010 fertig (D 189 M8). Mit dem Deutzer Hafen folgt ein weiteres Hafenquartier.',
    spuren: ['Kranhäuser und umgebaute Speicher am Rheinauhafen', 'Deutzer Hafen in Planung und Bau'],
    begriffe: ['nachhaltige Stadtentwicklung', 'Revitalisierung', 'Flächenrecycling', 'Nutzungsmischung', 'dezentrale Konzentration'],
    beleg: `${D189} M8, M9`, leitbilder: ['nachhaltig'],
    auftrag: 'Erörtere, in welcher Form das Leitbild der nachhaltigen Stadt bei der Revitalisierung des Rheinauhafens umgesetzt wurde (D 188 Aufg. 4).',
    selbstkontrolle: 'Flächenrecycling statt neuer Flächen, Nutzungsmischung, hohe Dichte, Nähe zur Innenstadt und zu Bus und Bahn. Kritisch: teure Wohnungen und Büros, wenig bezahlbarer Wohnraum.',
    impuls: 'Woran erkennst du, dass ein Quartier nachhaltig geplant ist?',
    kamera: { lonlat: [6.962, 50.930], zoom: 1.8, kipp: 50 }
  }
];

// Neutrale Themen für die Auswahl im Leitbild-Detektiv (nicht nach Leitbildern – das verriete die Lösung).
export const LEITBILD_MERKMAL_THEMEN = [
  ['Bebauung', ['lb_zeilenbau', 'lb_blockrand_erhalten', 'lb_kleinhaeuser', 'lb_dichte_kompakt', 'lb_hochhaus', 'lb_lueckenschluss']],
  ['Straßen und Verkehr', ['lb_verkehrsberuhigung', 'lb_schneise', 'lb_oepnv', 'lb_geschwungene_strassen', 'lb_parkhaus', 'lb_kreuzungsbauwerk']],
  ['Lage und Gliederung', ['lb_nachbarschaft', 'lb_grosswohnsiedlung', 'lb_gruenguertel', 'lb_funktionstrennung', 'lb_siedlung_rand']],
  ['Grün und Nutzung', ['lb_nutzungsmischung', 'lb_hofbegruenung', 'lb_flaechenrecycling']]
];
