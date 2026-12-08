// Entstehungsepochen. Grundriss-Schemata in schemata.js (eigene Zeichnungen, keine Diercke-Vorlagen).
import { SCHEMATA as SCHEMA, FORM_SCHEMATA } from './schemata.js';

export const EPOCHEN = [
  {
    id: 'roemerzeit', name: 'Römerzeit', zeitraum: 'ca. 50 v. Chr. bis 5. Jh. (nördlich der Alpen)',
    kurz: 'Die Römer gründeten Kolonien, Lager und Verwaltungsorte an Fernstraßen und Grenzflüssen wie Rhein und Donau. Der Grundriss folgt einem Schachbrett mit zwei rechtwinklig kreuzenden Hauptstraßen. Nördlich und östlich der Reichsgrenze gibt es keine Römerstädte.',
    merkmale: ['roemisches_raster', 'rechteckiger_umriss'], schemaSvg: SCHEMA.roemerzeit, quelle: 'D 186 M1, M2 (Köln); Merkmale ergänzt', ergaenzt: true
  },
  {
    id: 'fruehmittelalter', name: 'Frühmittelalter', zeitraum: 'ca. 500 bis 1050',
    kurz: 'Nach dem Ende des Römischen Reiches schrumpften viele Städte. Keimzellen neuer Städte waren Königshöfe an Heer- und Handelsstraßen sowie Dom- und Klosterburgen (D 184 M5). Um sie herum siedelten sich Händler und Handwerker an.',
    merkmale: ['domburg', 'kirche_zentrum', 'burg'], schemaSvg: SCHEMA.fruehmittelalter, quelle: 'D 184 M5; Merkmale teilweise ergänzt', ergaenzt: true
  },
  {
    id: 'hochmittelalter', name: 'Hochmittelalter', zeitraum: 'ca. 1050 bis 1250',
    kurz: 'Landesherren gründeten planmäßig Marktstädte, oft unterhalb einer Burg und an Kreuzungen von Handelswegen. Typisch sind ein zentraler Markt, die Kirche, enge Gassen und eine meist ovale Ummauerung.',
    merkmale: ['marktplatz', 'kirche_zentrum', 'burg', 'enge_gassen', 'dichte_bebauung', 'radial_zum_zentrum', 'ovale_mauer', 'stadttore', 'strassenkreuz_markt', 'parallele_gassen'],
    schemaSvg: SCHEMA.hochmittelalter, quelle: 'D 185 M6 (Mittelalter)', ergaenzt: false
  },
  {
    id: 'spaetmittelalter', name: 'Spätmittelalter', zeitraum: 'ca. 1250 bis 1500',
    kurz: 'Nach D 184 M4 erreichen die Stadtgründungen um 1250 bis 1300 ihren Höhepunkt; die Gründungswelle reicht also vom Hoch- ins Spätmittelalter. In der Ostsiedlung entstehen Städte mit regelmäßigem Gitter und großem Markt. Ab der Mitte des 14. Jahrhunderts enden die Gründungen fast ganz.',
    merkmale: ['grosser_markt_gitter', 'marktplatz', 'kirche_zentrum', 'ovale_mauer', 'zwei_kerne', 'enge_gassen'],
    schemaSvg: SCHEMA.spaetmittelalter, quelle: 'D 184 M4, D 185 M6 (Mittelalter)', ergaenzt: false
  },
  {
    id: 'fruehe_neuzeit', name: 'Frühe Neuzeit', zeitraum: 'ca. 1500 bis 1800 (Planstädte v. a. 17./18. Jh.)',
    kurz: 'Landesherren legten Städte nach einem Plan an. Drei Formen lassen sich unterscheiden: Festungsstädte mit sternförmigen Festungswerken, Residenzstädte, deren Straßen auf das Schloss zulaufen, und Planstädte mit gleichförmigen Häusern in geometrischer Ordnung, oft für Bergleute oder Glaubensflüchtlinge.',
    merkmale: ['geometrische_achsen', 'achsen_auf_schloss', 'schloss_residenz', 'geometrische_parks', 'vaubansche_festung'],
    schemaSvg: SCHEMA.fruehe_neuzeit, quelle: 'D 185 M6 (Frühe Neuzeit)', ergaenzt: false,
    formen: [
      { id: 'festungsstadt', name: 'Festungsstadt', beispiel: 'Neuf-Brisach (1698–1703)',
        text: 'Zum Schutz der Landesgrenzen entstanden Festungsstädte. Ein sternförmiger Ring aus Wällen, Bastionen und Gräben umschließt ein regelmäßiges Straßengitter mit einem zentralen Platz für Paraden und Truppen.',
        merkmale: ['vaubansche_festung', 'geometrische_achsen', 'marktplatz'], schemaSvg: SCHEMA.fruehe_neuzeit },
      { id: 'residenzstadt', name: 'Residenzstadt', beispiel: 'Karlsruhe (1715)',
        text: 'Das Schloss des Fürsten ist der Mittelpunkt der Stadt. Die Hauptstraßen laufen als Achsen oder Strahlen auf das Schloss zu; in Karlsruhe gehen 32 Strahlen vom Schlossturm aus, nur der Fächer im Süden ist bebaut. Zum Schloss gehören geometrisch angelegte Gärten und Parks.',
        merkmale: ['achsen_auf_schloss', 'schloss_residenz', 'geometrische_parks', 'geometrische_achsen'], schemaSvg: FORM_SCHEMATA.residenzstadt },
      { id: 'planstadt', name: 'Planstadt', beispiel: 'Freudenstadt (1599), Mannheim (1606)',
        text: 'Landesherren gründeten Städte für Bergleute, Handwerker oder Glaubensflüchtlinge (Exulanten). Gleich große Parzellen und gleichartige Häuser stehen in geometrischer Ordnung: in Freudenstadt in Häuserzeilen wie auf einem Mühlespielbrett um einen sehr großen Marktplatz, in Mannheim in einem Gitter aus Quadraten.',
        merkmale: ['geometrische_achsen', 'marktplatz'], schemaSvg: FORM_SCHEMATA.planstadt }
    ]
  },
  {
    id: 'industrialisierung', name: 'Industrialisierung', zeitraum: 'ca. 1830 bis 1914',
    kurz: 'Mit Eisenbahn und Fabriken wuchsen die Städte rasch über ihre Mauern hinaus. An die Stelle der Befestigung traten Ringstraßen, davor entstanden Stadterweiterungen mit Rasternetz, Mietshäusern in Blockrandbebauung, Werkssiedlungen und Villenvierteln. Ganz neue Städte waren selten.',
    merkmale: ['bahnhof_gleise', 'industrieflaechen', 'raster', 'blockrand_hinterhoefe', 'werkssiedlung', 'villengebiet', 'ringstrasse', 'abgeschraegte_ecken'],
    schemaSvg: SCHEMA.industrialisierung, quelle: 'D 185 M6 (Industrialisierung), D 187 M5', ergaenzt: false
  },
  {
    id: 'jh20', name: '20. Jahrhundert', zeitraum: '1914 bis 2000',
    kurz: 'Neugründungen entstanden für Industrie und Ideologie, etwa Wolfsburg (1938, NS-Gründung für das Volkswagenwerk) oder Eisenhüttenstadt (1950, DDR-Planstadt). Typisch sind Wohnkomplexe um Grünflächen und breite Magistralen. Diercke behandelt das 20. Jahrhundert vor allem als Entwicklung (Leitbilder, D 187–189).',
    merkmale: ['wohnkomplexe', 'magistrale', 'industrieflaechen', 'werkssiedlung'],
    schemaSvg: SCHEMA.jh20, quelle: 'Ergänzt; vgl. D 187–189 (Leitbilder)', ergaenzt: true
  }
];
