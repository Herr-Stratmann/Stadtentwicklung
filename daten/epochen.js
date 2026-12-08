// Entstehungsepochen. Grundriss-Schemata sind eigene, stark vereinfachte Zeichnungen (Schwarzplan-Stil),
// keine Nachzeichnungen von Diercke-Abbildungen.
const svg = inhalt => `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" role="img"><rect width="200" height="140" fill="#fff"/>${inhalt}</svg>`;
const block = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#111"/>`;
const raster = (x0, y0, nx, ny, w, h, gap) => {
  let s = '';
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += block(x0 + i * (w + gap), y0 + j * (h + gap), w, h);
  return s;
};

const SCHEMA = {
  roemerzeit: svg(
    `<rect x="40" y="20" width="120" height="100" fill="none" stroke="#999" stroke-width="3" stroke-dasharray="6 3"/>` +
    raster(48, 28, 5, 4, 18, 18, 5).replace(/<rect x="94"[^>]*>/g, '') +
    `<rect x="95" y="24" width="10" height="92" fill="#fff"/><rect x="44" y="65" width="112" height="9" fill="#fff"/>` +
    `<text x="100" y="135" font-size="9" text-anchor="middle" fill="#555">Rechteck, Schachbrett, Straßenkreuz</text>`),
  fruehmittelalter: svg(
    `<circle cx="100" cy="62" r="32" fill="none" stroke="#999" stroke-width="3" stroke-dasharray="6 3"/>` +
    `<rect x="88" y="52" width="26" height="12" fill="#111"/><rect x="96" y="45" width="8" height="26" fill="#111"/>` +
    block(78, 76, 8, 6) + block(112, 74, 9, 7) + block(80, 40, 7, 6) +
    `<path d="M100 94 L100 135 M68 62 L10 62 M132 62 L190 50" stroke="#bbb" stroke-width="4"/>` +
    block(40, 55, 6, 5) + block(150, 47, 6, 5) + block(104, 110, 6, 6) +
    `<text x="100" y="12" font-size="9" text-anchor="middle" fill="#555">Domburg als Keimzelle</text>`),
  hochmittelalter: svg(
    `<ellipse cx="100" cy="70" rx="80" ry="55" fill="none" stroke="#999" stroke-width="3" stroke-dasharray="6 3"/>` +
    `<path d="M30 60 L48 54 L56 62 L44 72 L32 70Z M60 40 L84 36 L86 52 L64 56Z M114 34 L140 38 L136 54 L112 50Z M146 56 L168 62 L162 80 L144 74Z M58 84 L82 80 L86 100 L64 104Z M114 86 L140 82 L144 100 L118 106Z M96 104 L108 104 L110 118 L94 118Z" fill="#111"/>` +
    `<rect x="88" y="60" width="22" height="16" fill="none" stroke="#c33" stroke-width="2"/>` +
    `<text x="99" y="88" font-size="8" text-anchor="middle" fill="#c33">Markt</text>` +
    `<path d="M20 70 L88 68 M110 68 L180 66 M100 15 L99 60 M98 76 L100 125" stroke="#bbb" stroke-width="3" fill="none"/>`),
  spaetmittelalter: svg(
    `<rect x="30" y="16" width="140" height="108" rx="30" fill="none" stroke="#999" stroke-width="3" stroke-dasharray="6 3"/>` +
    raster(42, 26, 6, 4, 16, 16, 7).replace(/<rect x="(88|111)" y="(49|72)"[^>]*>/g, '') +
    `<rect x="86" y="48" width="44" height="42" fill="none" stroke="#c33" stroke-width="2"/>` +
    `<text x="108" y="72" font-size="8" text-anchor="middle" fill="#c33">großer Markt</text>`),
  fruehe_neuzeit: svg(
    `<polygon points="100,6 124,28 156,24 152,56 178,70 152,84 156,116 124,112 100,134 76,112 44,116 48,84 22,70 48,56 44,24 76,28" fill="none" stroke="#999" stroke-width="3"/>` +
    raster(62, 34, 5, 5, 11, 11, 5).replace(/<rect x="94" y="66"[^>]*>/g, '') +
    `<rect x="92" y="64" width="16" height="16" fill="none" stroke="#c33" stroke-width="2"/>`),
  industrialisierung: svg(
    `<path d="M10 40 L40 34 L52 52 L36 66 L14 60Z" fill="#111"/>` +
    `<path d="M62 8 Q72 70 62 132" stroke="#999" stroke-width="5" fill="none"/>` +
    [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => `<rect x="${76 + i * 30}" y="${10 + j * 30}" width="24" height="24" fill="#111"/><rect x="${82 + i * 30}" y="${16 + j * 30}" width="12" height="12" fill="#fff"/>`).join('')).join('') +
    `<path d="M70 136 L196 120" stroke="#555" stroke-width="2" stroke-dasharray="8 3"/>` +
    `<text x="36" y="84" font-size="8" text-anchor="middle" fill="#555">Altstadt</text><text x="36" y="96" font-size="8" text-anchor="middle" fill="#555">Ring</text>`),
  jh20: svg(
    `<rect x="94" y="0" width="12" height="140" fill="#eee"/>` +
    [[20, 14], [20, 78], [124, 14], [124, 78]].map(([x, y]) =>
      `<rect x="${x}" y="${y}" width="56" height="8" fill="#111"/><rect x="${x}" y="${y + 40}" width="56" height="8" fill="#111"/><rect x="${x}" y="${y}" width="8" height="48" fill="#111"/><rect x="${x + 48}" y="${y}" width="8" height="48" fill="#111"/><rect x="${x + 14}" y="${y + 16}" width="28" height="16" fill="#cfe3c4"/>`).join('') +
    `<text x="100" y="136" font-size="8" text-anchor="middle" fill="#555">Magistrale</text>`)
};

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
    kurz: 'Fürsten legten Residenz- und Festungsstädte nach Plan an: geometrische Straßennetze, Achsen auf das Schloss und sternförmige Festungswerke.',
    merkmale: ['geometrische_achsen', 'achsen_auf_schloss', 'schloss_residenz', 'geometrische_parks', 'vaubansche_festung'],
    schemaSvg: SCHEMA.fruehe_neuzeit, quelle: 'D 185 M6 (Frühe Neuzeit)', ergaenzt: false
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
