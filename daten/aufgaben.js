// Quiz-Aufgaben. Ausschnitte (Zentrum, Grenzen, Zoom) sind vor dem Einsatz im Luftbild zu prüfen.
export const AUFGABEN = [
 {
  "id": "turin-quadrilatero",
  "stadtId": "turin",
  "stufe": 1,
  "zentrum": [
   7.682,
   45.0725
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    7.652,
    45.0525
   ],
   [
    7.712,
    45.0925
   ]
  ],
  "epochen": {
   "zulaessig": [
    "roemerzeit"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "roemisches_raster",
    "rechteckiger_umriss"
   ],
   "zulaessig": [
    "dichte_bebauung",
    "kirche_zentrum"
   ]
  },
  "begruendung": "Das streng rechtwinklige Straßennetz mit gleich großen Blöcken im Westen der Altstadt (Quadrilatero Romano) geht auf die römische Kolonie zurück. Die Hauptachsen kreuzen sich im rechten Winkel, der Kern hat einen fast quadratischen Umriss."
 },
 {
  "id": "muenster-domburg",
  "stadtId": "muenster",
  "stufe": 1,
  "zentrum": [
   7.6255,
   51.9625
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    7.5955,
    51.9425
   ],
   [
    7.6555,
    51.9825
   ]
  ],
  "epochen": {
   "zulaessig": [
    "fruehmittelalter"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "domburg",
    "kirche_zentrum"
   ],
   "zulaessig": [
    "radial_zum_zentrum",
    "marktplatz",
    "enge_gassen",
    "dichte_bebauung"
   ]
  },
  "begruendung": "Der große, fast kreisförmige Domplatz mit dem Dom ist die frühere Domburg (793 Klostergründung Liudgers). Die Straßen legen sich ringförmig um sie herum oder laufen auf sie zu; der Markt (Prinzipalmarkt) entstand später östlich davor."
 },
 {
  "id": "freiburg-altstadt",
  "stadtId": "freiburg",
  "stufe": 1,
  "zentrum": [
   7.8497,
   47.9946
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    7.8197,
    47.9746
   ],
   [
    7.8797,
    48.0146
   ]
  ],
  "epochen": {
   "zulaessig": [
    "hochmittelalter"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "strassenkreuz_markt",
    "enge_gassen"
   ],
   "zulaessig": [
    "kirche_zentrum",
    "dichte_bebauung",
    "stadttore",
    "marktplatz"
   ]
  },
  "begruendung": "Zwei breite Hauptstraßen kreuzen sich am Bertoldsbrunnen; sie waren Marktstraßen der 1120 gegründeten Zähringerstadt. Dazwischen liegen kleinteilige Blöcke und enge Gassen, das Münster liegt etwas abseits der Kreuzung."
 },
 {
  "id": "luebeck-insel",
  "stadtId": "luebeck",
  "stufe": 1,
  "zentrum": [
   10.6866,
   53.867
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    10.6566,
    53.847
   ],
   [
    10.7166,
    53.887
   ]
  ],
  "epochen": {
   "zulaessig": [
    "hochmittelalter"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "ovale_mauer",
    "parallele_gassen"
   ],
   "zulaessig": [
    "kirche_zentrum",
    "dichte_bebauung",
    "marktplatz",
    "enge_gassen"
   ]
  },
  "begruendung": "Die Altstadt liegt auf einer ovalen, von Wasser umgebenen Insel, die zugleich Schutz bot. Von einer Längsachse führen parallele Querstraßen zu den Ufern (Rippenstruktur), typisch für die Gründungsstadt des 12. Jahrhunderts."
 },
 {
  "id": "krakau-rynek",
  "stadtId": "krakau",
  "stufe": 1,
  "zentrum": [
   19.9373,
   50.0617
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    19.9073,
    50.0417
   ],
   [
    19.9673,
    50.0817
   ]
  ],
  "epochen": {
   "zulaessig": [
    "spaetmittelalter"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "grosser_markt_gitter"
   ],
   "zulaessig": [
    "kirche_zentrum",
    "dichte_bebauung",
    "marktplatz",
    "wallgruen"
   ]
  },
  "begruendung": "Mitten in einem regelmäßigen Straßengitter liegt ein sehr großer quadratischer Markt. Diese Anlage entstand 1257 bei der Lokation nach Magdeburger Recht; ein Grünring markiert die frühere Befestigung."
 },
 {
  "id": "neuf-brisach",
  "stadtId": "neuf-brisach",
  "stufe": 1,
  "zentrum": [
   7.5283,
   48.0177
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    7.4983,
    47.9977
   ],
   [
    7.5583,
    48.0377
   ]
  ],
  "epochen": {
   "zulaessig": [
    "fruehe_neuzeit"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "vaubansche_festung",
    "geometrische_achsen"
   ],
   "zulaessig": [
    "marktplatz",
    "raster"
   ]
  },
  "begruendung": "Ein achteckiger, sternförmiger Festungsring umschließt ein schachbrettartiges Straßennetz mit einem zentralen Platz (früher Exerzierplatz). Die Stadt wurde 1698–1703 nach Plänen Vaubans als Grenzfestung angelegt."
 },
 {
  "id": "karlsruhe-faecher",
  "stadtId": "karlsruhe",
  "stufe": 1,
  "zentrum": [
   8.404,
   49.0105
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    8.374,
    48.9905
   ],
   [
    8.434,
    49.0305
   ]
  ],
  "epochen": {
   "zulaessig": [
    "fruehe_neuzeit"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "achsen_auf_schloss",
    "schloss_residenz"
   ],
   "zulaessig": [
    "geometrische_achsen",
    "geometrische_parks"
   ]
  },
  "begruendung": "Die Straßen laufen wie Strahlen auf das Schloss zu (Fächerstadt). Die Residenz bildet den Mittelpunkt der 1715 gegründeten Planstadt, nördlich schließen geometrische Park- und Waldanlagen an."
 },
 {
  "id": "barcelona-eixample",
  "stadtId": "barcelona-eixample",
  "stufe": 1,
  "zentrum": [
   2.162,
   41.392
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    2.132,
    41.372
   ],
   [
    2.192,
    41.412
   ]
  ],
  "epochen": {
   "zulaessig": [
    "industrialisierung"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "raster",
    "abgeschraegte_ecken",
    "blockrand_hinterhoefe"
   ],
   "zulaessig": []
  },
  "begruendung": "Ein riesiges, gleichmäßiges Raster aus quadratischen Blöcken mit abgeschrägten Ecken und geschlossenen Blockrändern um Innenhöfe: die Stadterweiterung nach dem Plan Cerdà (genehmigt 1859)."
 },
 {
  "id": "eisenhuettenstadt-wk",
  "stadtId": "eisenhuettenstadt",
  "stufe": 1,
  "zentrum": [
   14.645,
   52.146
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    14.615,
    52.126
   ],
   [
    14.675,
    52.166
   ]
  ],
  "epochen": {
   "zulaessig": [
    "jh20"
   ],
   "mindestens": 1
  },
  "merkmale": {
   "tragend": [
    "wohnkomplexe",
    "magistrale"
   ],
   "zulaessig": [
    "industrieflaechen",
    "geometrische_achsen"
   ]
  },
  "begruendung": "Große Wohnblöcke umschließen begrünte Innenhöfe und sind zu Wohnkomplexen gruppiert; eine breite Magistrale führt auf einen zentralen Platz. So wurde die 1950 gegründete DDR-Planstadt angelegt."
 },
 {
  "id": "koeln-ring",
  "stadtId": "koeln",
  "stufe": 2,
  "zentrum": [
   6.938,
   50.936
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    6.908,
    50.916
   ],
   [
    6.968,
    50.956
   ]
  ],
  "epochen": {
   "zulaessig": [
    "hochmittelalter",
    "spaetmittelalter",
    "industrialisierung"
   ],
   "mindestens": 2
  },
  "merkmale": {
   "tragend": [
    "ringstrasse",
    "enge_gassen",
    "blockrand_hinterhoefe"
   ],
   "zulaessig": [
    "dichte_bebauung",
    "kirche_zentrum",
    "radial_zum_zentrum"
   ]
  },
  "begruendung": "Die breite Ringstraße folgt dem Verlauf der mittelalterlichen Stadtmauer (ab 1180, 1881 abgerissen). Innen liegt die kleinteilige, unregelmäßige Altstadt, außen die Neustadt der Industrialisierung mit Blockrandbebauung und regelmäßigeren Straßen."
 },
 {
  "id": "koeln-altstadt",
  "stadtId": "koeln",
  "stufe": 2,
  "zentrum": [
   6.955,
   50.937
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    6.925,
    50.917
   ],
   [
    6.985,
    50.957
   ]
  ],
  "epochen": {
   "zulaessig": [
    "roemerzeit",
    "hochmittelalter"
   ],
   "mindestens": 2
  },
  "merkmale": {
   "tragend": [
    "roemisches_raster",
    "enge_gassen"
   ],
   "zulaessig": [
    "kirche_zentrum",
    "dichte_bebauung",
    "marktplatz"
   ]
  },
  "begruendung": "Einige gerade, rechtwinklig verlaufende Straßen (z. B. Hohe Straße und Schildergasse) gehen auf das römische Straßennetz zurück. Dazwischen und zum Rhein hin liegen enge, verwinkelte Gassen der mittelalterlichen Stadt."
 },
 {
  "id": "bielefeld-alt-neu",
  "stadtId": "bielefeld",
  "stufe": 2,
  "zentrum": [
   8.535,
   52.021
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    8.505,
    52.001
   ],
   [
    8.565,
    52.041
   ]
  ],
  "epochen": {
   "zulaessig": [
    "hochmittelalter",
    "spaetmittelalter"
   ],
   "mindestens": 2
  },
  "merkmale": {
   "tragend": [
    "zwei_kerne",
    "enge_gassen"
   ],
   "zulaessig": [
    "kirche_zentrum",
    "marktplatz",
    "dichte_bebauung",
    "burg"
   ]
  },
  "begruendung": "Zwei Kerne mit je eigener Kirche liegen nebeneinander: die Altstadt (1214 erwähnt) mit der Nicolaikirche und die Neustadt (13./14. Jh.) mit der Marienkirche zwischen Altstadt und Sparrenburg."
 },
 {
  "id": "barcelona-grenze",
  "stadtId": "barcelona-eixample",
  "stufe": 2,
  "zentrum": [
   2.17,
   41.388
  ],
  "zoom": {
   "start": 16,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    2.14,
    41.368
   ],
   [
    2.2,
    41.408
   ]
  ],
  "epochen": {
   "zulaessig": [
    "roemerzeit",
    "hochmittelalter",
    "spaetmittelalter",
    "industrialisierung"
   ],
   "mindestens": 2
  },
  "merkmale": {
   "tragend": [
    "enge_gassen",
    "raster",
    "abgeschraegte_ecken"
   ],
   "zulaessig": [
    "dichte_bebauung",
    "blockrand_hinterhoefe",
    "kirche_zentrum"
   ]
  },
  "begruendung": "Südlich der Plaça de Catalunya liegt die dichte, verwinkelte Altstadt mit römischem und mittelalterlichem Kern; nördlich beginnt das regelmäßige Raster des Eixample mit abgeschrägten Blockecken aus der Industrialisierung."
 },
 {
  "id": "koeln-innenstadt",
  "stadtId": "koeln",
  "stufe": 3,
  "zentrum": [
   6.95,
   50.937
  ],
  "zoom": {
   "start": 15,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    6.905,
    50.907
   ],
   [
    6.995,
    50.967
   ]
  ],
  "epochen": {
   "zulaessig": [
    "roemerzeit",
    "hochmittelalter",
    "spaetmittelalter",
    "industrialisierung",
    "jh20"
   ],
   "mindestens": 3
  },
  "merkmale": {
   "tragend": [
    "ringstrasse",
    "enge_gassen",
    "bahnhof_gleise",
    "blockrand_hinterhoefe"
   ],
   "zulaessig": [
    "roemisches_raster",
    "kirche_zentrum",
    "dichte_bebauung",
    "industrieflaechen",
    "radial_zum_zentrum"
   ]
  },
  "begruendung": "Im Kern liegen die römische und mittelalterliche Altstadt, umschlossen von der Ringstraße auf dem Verlauf der Mauer. Davor folgt die Neustadt der Industrialisierung mit Blockrand und Bahnanlagen; breite Schneisen wie die Nord-Süd-Fahrt stammen aus dem 20. Jahrhundert."
 },
 {
  "id": "muenster-innenstadt",
  "stadtId": "muenster",
  "stufe": 3,
  "zentrum": [
   7.6255,
   51.9615
  ],
  "zoom": {
   "start": 15,
   "min": 15,
   "max": 18
  },
  "grenzen": [
   [
    7.5805,
    51.9315
   ],
   [
    7.6705,
    51.9915
   ]
  ],
  "epochen": {
   "zulaessig": [
    "fruehmittelalter",
    "hochmittelalter",
    "spaetmittelalter",
    "fruehe_neuzeit",
    "industrialisierung"
   ],
   "mindestens": 3
  },
  "merkmale": {
   "tragend": [
    "domburg",
    "wallgruen",
    "radial_zum_zentrum"
   ],
   "zulaessig": [
    "kirche_zentrum",
    "enge_gassen",
    "marktplatz",
    "bahnhof_gleise",
    "blockrand_hinterhoefe",
    "dichte_bebauung",
    "ovale_mauer"
   ]
  },
  "begruendung": "Im Zentrum liegt die Domburg (Frühmittelalter), um sie die mittelalterliche Altstadt mit dem Markt. Der Grünring der Promenade folgt der früheren Befestigung; außerhalb liegen Viertel der Industrialisierung und der Bahnhof."
 }
];
