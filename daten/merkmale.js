// Merkmale der Grundrisse. quelle = Diercke-Seite oder URL; ergaenzt = nicht aus Diercke (wird sichtbar gekennzeichnet).
const D = 'D 185 M6';
export const MERKMALE = [
  // Mittelalter nach Diercke S. 185 M6
  { id: 'marktplatz', text: 'Marktplatz (oft mit Rathaus) im Zentrum', ergaenzt: false, quelle: D },
  { id: 'kirche_zentrum', text: 'Kirche oder Kloster als Mittelpunkt', ergaenzt: false, quelle: D },
  { id: 'burg', text: 'Burg am Rand oder oberhalb der Stadt', ergaenzt: false, quelle: D },
  { id: 'dichte_bebauung', text: 'Dichte, kleinteilige Bebauung', ergaenzt: false, quelle: D },
  { id: 'enge_gassen', text: 'Enge, verwinkelte Straßen und Gassen', ergaenzt: false, quelle: D },
  { id: 'radial_zum_zentrum', text: 'Hauptstraßen laufen auf zentrale Punkte zu', ergaenzt: false, quelle: D },
  { id: 'ovale_mauer', text: 'Meist ovaler Umriss der früheren Ummauerung (heute oft als Straßen-, Grün- oder Wasserring erkennbar)', ergaenzt: false, quelle: D },
  { id: 'stadttore', text: 'Ehemalige Stadttore als Engstellen der Ausfallstraßen', ergaenzt: false, quelle: D },
  // Frühe Neuzeit nach Diercke S. 185 M6
  { id: 'geometrische_achsen', text: 'Straßen in geometrischer Form (planmäßige Anlage)', ergaenzt: false, quelle: D },
  { id: 'achsen_auf_schloss', text: 'Hauptachsen laufen auf Residenz oder Schloss zu', ergaenzt: false, quelle: D },
  { id: 'schloss_residenz', text: 'Schlossanlage bzw. Residenz', ergaenzt: false, quelle: D },
  { id: 'geometrische_parks', text: 'Park- und Gartenanlagen in geometrischer Form', ergaenzt: false, quelle: D },
  { id: 'vaubansche_festung', text: 'Sternförmige (Vaubansche) Festungswerke', ergaenzt: false, quelle: D },
  // Industrialisierung nach Diercke S. 185 M6 und S. 187 M5
  { id: 'bahnhof_gleise', text: 'Bahnhof und Gleisanlagen', ergaenzt: false, quelle: D },
  { id: 'industrieflaechen', text: 'Großflächige Industrieanlagen', ergaenzt: false, quelle: D },
  { id: 'raster', text: 'Rasterförmiges Straßennetz', ergaenzt: false, quelle: D },
  { id: 'blockrand_hinterhoefe', text: 'Geschlossene Blockrandbebauung (Mietshäuser) mit Innen- und Hinterhöfen', ergaenzt: false, quelle: D },
  { id: 'werkssiedlung', text: 'Werkssiedlung', ergaenzt: false, quelle: D },
  { id: 'villengebiet', text: 'Villengebiet', ergaenzt: false, quelle: D },
  { id: 'ringstrasse', text: 'Ringstraße anstelle der früheren Befestigung', ergaenzt: false, quelle: 'D 187 M5' },
  // Ergänzungen (nicht aus Diercke)
  { id: 'roemisches_raster', text: 'Rechtwinkliges Straßennetz mit zwei kreuzenden Hauptachsen (cardo und decumanus)', ergaenzt: true, quelle: 'https://arxiv.org/pdf/1206.6062' },
  { id: 'rechteckiger_umriss', text: 'Rechteckiger oder quadratischer Umriss des Kerns (früheres Lager oder römische Mauer)', ergaenzt: true, quelle: 'https://arxiv.org/pdf/1206.6062' },
  { id: 'domburg', text: 'Ringförmig umschlossener Dom- oder Klosterbezirk (Domburg)', ergaenzt: true, quelle: 'https://www.stadt-muenster.de/strassen/a-bis-z?seite=domplatz' },
  { id: 'strassenkreuz_markt', text: 'Breite Marktstraße als Achse eines Straßenkreuzes', ergaenzt: true, quelle: 'https://www.schule-bw.de/faecher-und-schularten/gesellschaftswissenschaftliche-und-philosophische-faecher/landeskunde-landesgeschichte/module/bp_2016/europa_im_mittelalter/stadt-buerger/freiburg/AB1b-E-Ergebnissicherung-Stadtgruendung.pdf' },
  { id: 'parallele_gassen', text: 'Parallele Querstraßen von einer Längsachse zum Ufer (Rippenstruktur)', ergaenzt: true, quelle: 'https://journals.ub.uni-heidelberg.de/index.php/mitt-dgamn/article/view/18554/12372' },
  { id: 'grosser_markt_gitter', text: 'Sehr großer, quadratischer Markt in einem regelmäßigen Straßengitter', ergaenzt: true, quelle: 'https://de.wikivoyage.org/wiki/Krakau/Altstadt' },
  { id: 'wallgruen', text: 'Grün- oder Promenadenring anstelle der früheren Befestigung', ergaenzt: true, quelle: 'Ergänzung, zur Prüfung' },
  { id: 'zwei_kerne', text: 'Zwei Stadtkerne mit je eigener Kirche (Alt- und Neustadt)', ergaenzt: true, quelle: 'https://www.uni-bielefeld.de/fakultaeten/geschichtswissenschaft/forschung/geschichtskultur-region/unterrichtsreihen/uebergreifend/stadtgeschichte-bielefeld/Q3_Die-Alt-und-Neustadt.pdf' },
  { id: 'abgeschraegte_ecken', text: 'Quadratische Baublöcke mit abgeschrägten Ecken', ergaenzt: true, quelle: 'https://barcelonabusturistic.cat/en/eixample' },
  { id: 'wohnkomplexe', text: 'Wohnkomplexe: große Wohnblöcke um begrünte Innenhöfe', ergaenzt: true, quelle: 'https://www.dhm.de/archiv/ausstellungen/aufbau_west_ost/asstlg06.htm' },
  { id: 'magistrale', text: 'Breite Hauptachse (Magistrale) zu einem zentralen Platz', ergaenzt: true, quelle: 'https://www.dhm.de/archiv/ausstellungen/aufbau_west_ost/katlg10.htm' }
];

// Lagefaktoren nach Diercke S. 184 M5
export const LAGEFAKTOREN = [
  { id: 'furt', text: 'Furt (Flussübergang)', art: 'lagebedingt' },
  { id: 'bucht', text: 'Bucht (geschützter Hafen)', art: 'lagebedingt' },
  { id: 'rohstoffe', text: 'Rohstoffe', art: 'lagebedingt' },
  { id: 'handelswege', text: 'Kreuzung von Handelswegen', art: 'funktional' },
  { id: 'verteidigung', text: 'Leichte Verteidigung', art: 'funktional' }
];

// Neutrale Themen für die Auswahl im Luftbild-Quiz (nicht nach Epochen – das verriete die Lösung).
export const MERKMAL_THEMEN = [
  ['Straßennetz und Grundriss', ['raster', 'enge_gassen', 'achsen_auf_schloss', 'parallele_gassen', 'roemisches_raster', 'radial_zum_zentrum', 'abgeschraegte_ecken', 'geometrische_achsen', 'strassenkreuz_markt', 'magistrale']],
  ['Plätze und Gebäude', ['dichte_bebauung', 'schloss_residenz', 'marktplatz', 'wohnkomplexe', 'kirche_zentrum', 'blockrand_hinterhoefe', 'grosser_markt_gitter', 'villengebiet', 'domburg', 'werkssiedlung', 'zwei_kerne']],
  ['Befestigung und Stadtrand', ['ringstrasse', 'burg', 'vaubansche_festung', 'ovale_mauer', 'wallgruen', 'stadttore', 'rechteckiger_umriss']],
  ['Grün, Verkehr und Industrie', ['geometrische_parks', 'bahnhof_gleise', 'industrieflaechen']]
];
