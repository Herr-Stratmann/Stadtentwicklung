// Köln-Modell der Innenstadt im Wandel: jedes Element hat eine Zeitspanne [von, bis).
// Stark vereinfacht und nicht maßstabsgenau. Lage aus realen Koordinaten (zuModell), Geometrie eigene Vereinfachung.
// Maßstab: 1 Einheit ≈ 22 m waagerecht; Höhen sind etwa vierfach überhöht.
import { zufallsquelle, abstandZuLinie, imPolygon } from './werkzeug.js';

const LON0 = 6.950, LAT0 = 50.9365, FX = 3186, FZ = 5055;
const r1 = v => Math.round(v * 10) / 10;
export function zuModell([lon, lat]) { return [r1((lon - LON0) * FX), r1(-(lat - LAT0) * FZ)]; }

const IMMER = 9999;
const F = {
  wasser: '#8fbbe0', sand: '#d9cba3', feld: '#d6dcb8', gruen: '#a8c98f', wald: '#86a372', platz: '#efe6d2', weg: '#f2ebdc',
  strasse: '#e6dfcf', ring: '#f5efe2', bahn: '#8d8f94', roem: '#c98b5c', roemdach: '#b2512f', putz: '#efe3cf', ziegel: '#a44a2c',
  schiefer: '#5b636e', stein: '#cfc6b5', mauer: '#a59d8f', block: '#e6dac4', blockdach: '#7c7c7c', beton: '#e4e1da', flachdach: '#b7b1a6',
  ruine: '#9a948a', industrie: '#9a8f84', geplant: '#d23b2a', kirche: '#d8cfbe', glas: '#9fb6c8', dom: '#8f8a80'
};

// ---------- Grundlinien (Modellkoordinaten) ----------
const UFER_W = [[46, -95], [44, -70], [41, -45], [42, -25], [45, -5], [50, 15], [58, 35], [66, 55], [74, 75], [84, 95]];
const UFER_O = UFER_W.map(([x, z]) => [x + 18, z]);
const RHEIN = [...UFER_W, ...[...UFER_O].reverse()];
export function uferX(z) {                                   // x des linken Rheinufers bei z
  for (let i = 0; i < UFER_W.length - 1; i++) {
    const [x0, z0] = UFER_W[i], [x1, z1] = UFER_W[i + 1];
    if (z >= z0 && z <= z1) return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0);
  }
  return z < UFER_W[0][1] ? UFER_W[0][0] : UFER_W[UFER_W.length - 1][0];
}
const imRhein = (x, z, rand = 0) => x > uferX(z) - rand && x < uferX(z) + 18 + rand;
const ROEM = { x0: -18, x1: 29, z0: -26, z1: 15 };
const ROEM_POLY = [[ROEM.x0, ROEM.z0], [ROEM.x1, ROEM.z0], [ROEM.x1, ROEM.z1], [ROEM.x0, ROEM.z1]];
const KERN = [[-18, -26], [29, -26], [40, -36], [41.5, -25], [44.5, -5], [48, 12], [29, 15], [-18, 15]];        // Römerstadt + Rheinvorstadt
const MAUER_LAND = [[42, -56], [25, -66], [5, -64], [-19, -50], [-35, -28], [-36, -4], [-30, 25], [-8, 55], [10, 70], [28, 77], [45, 72], [62, 60]];
const MAUER_RHEIN = [[62, 60], [62, 52], [56, 35], [48, 15], [43, -5], [40, -25], [39, -45], [42, -56]];
const STADT_1180 = [...MAUER_LAND, ...MAUER_RHEIN.slice(1, -1)];
const AUSSEN = [[-10, -94], [-40, -78], [-60, -50], [-68, -20], [-68, 10], [-58, 45], [-40, 72], [-15, 92]];     // Bahnring/Grenze der Neustadt
const NEUSTADT = [[44, -70], [46, -94], ...AUSSEN, [20, 94], [82, 94], [74, 75], [66, 55], ...[...MAUER_LAND].reverse()];
const GRUENGUERTEL = [[-10, -94], [-40, -78], [-60, -50], [-68, -20], [-68, 10], [-58, 45], [-74, 54], [-88, 14], [-88, -24], [-79, -58], [-58, -88], [-36, -95]];
const NSF = [[21, -71], [17, -58], [14, -20], [17, 15], [6, 40], [-3, 56]];                                     // Nord-Süd-Fahrt
const HBF = [[23, -42], [35, -42], [36, -33], [24, -32]];
const DEUTZ = [[64, -22], [78, -24], [84, -8], [82, 8], [67, 10]];
const DEUTZ_OST = [[86, -62], [126, -62], [126, 62], [88, 62], [86, 20]];
const MESSE = [[88, -58], [110, -58], [110, -34], [88, -34]];
const HAFEN_BECKEN = [[44, 15], [47.5, 14], [58.5, 50], [55, 52]];
const HAFEN_LAND = [[47.5, 14], [51, 12], [62.5, 48], [58.5, 50]];

// ---------- Hilfen ----------
const ringLinie = p => [...p, p[0]];
const inZeit = (e, j) => e.von <= j && j < e.bis;
const ueberlappt = (a, b) => a.von < b.bis && b.von < a.bis;

function randAbstand(poly, x, z) {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) best = Math.min(best, abstandZuLinie(x, z, [poly[i], poly[(i + 1) % poly.length]]));
  return best;
}

// Füllt ein Polygon mit Häusern. Kandidaten liegen auf einem Raster mit Zufallsversatz;
// `anteil` wählt eine Teilmenge (so können mehrere Elemente dasselbe Raster ohne Überschneidung teilen).
function fuelle(poly, o) {
  const z0 = Math.min(...poly.map(p => p[1])), z1 = Math.max(...poly.map(p => p[1]));
  const x0 = Math.min(...poly.map(p => p[0])), x1 = Math.max(...poly.map(p => p[0]));
  const zufall = zufallsquelle(o.saat ?? 3);
  const raster = o.raster ?? 2.6;
  const [a0, a1] = o.anteil ?? [0, 1];
  const aus = [];
  for (let z = z0 + raster / 2; z < z1; z += raster) for (let x = x0 + raster / 2; x < x1; x += raster) {
    const r = zufall(), jx = (zufall() - 0.5) * (o.versatz ?? 0.6), jz = (zufall() - 0.5) * (o.versatz ?? 0.6);
    const breit = o.breit[0] + zufall() * (o.breit[1] - o.breit[0]);
    const tief = o.tief[0] + zufall() * (o.tief[1] - o.tief[0]);
    const hoch = o.hoch[0] + zufall() * (o.hoch[1] - o.hoch[0]);
    const winkel = (o.winkel ?? 0) + (zufall() - 0.5) * (o.drehung ?? 0);
    if (r < a0 || r >= a1) continue;
    const hx = x + jx, hz = z + jz, halb = Math.max(breit, tief) / 2;
    if (!imPolygon(poly, hx, hz) || randAbstand(poly, hx, hz) < halb + 0.2) continue;
    if ((o.ausser ?? []).some(p => imPolygon(p, hx, hz))) continue;
    if (imRhein(hx, hz, halb + 0.4)) continue;                                   // nicht im Rhein
    aus.push({ x: r1(hx), z: r1(hz), breit: r1(breit), tief: r1(tief), hoch: r1(hoch), winkel: r1(winkel * 100) / 100, dach: o.dach ?? 'giebel', wand: o.wand, dachfarbe: o.dachfarbe });
  }
  return aus;
}

// Blockrand: rechteckige Baublöcke mit Innenhof, jede Seite ein langer Baukörper.
function blockraster(poly, o) {
  const zufall = zufallsquelle(o.saat ?? 5);
  const B = o.block ?? [9, 7], S = o.strasse ?? 2.6;
  const z0 = Math.min(...poly.map(p => p[1])), z1 = Math.max(...poly.map(p => p[1]));
  const x0 = Math.min(...poly.map(p => p[0])), x1 = Math.max(...poly.map(p => p[0]));
  const bloecke = [];
  for (let z = z0 + S; z + B[1] < z1; z += B[1] + S) for (let x = x0 + S; x + B[0] < x1; x += B[0] + S) {
    const ecken = [[x, z], [x + B[0], z], [x + B[0], z + B[1]], [x, z + B[1]]];
    const cx = x + B[0] / 2, cz = z + B[1] / 2;
    if (!ecken.every(([ex, ez]) => imPolygon(poly, ex, ez))) continue;
    if ((o.ausser ?? []).some(p => ecken.some(([ex, ez]) => imPolygon(p, ex, ez)) || imPolygon(p, cx, cz))) continue;
    if (ecken.some(([ex, ez]) => imRhein(ex, ez, 1))) continue;
    bloecke.push({ x: cx, z: cz, b: B[0], t: B[1], r: zufall() });
  }
  return bloecke;
}
function blockrandHaeuser(bloecke, o) {
  const d = o.tiefe ?? 1.6, aus = [];
  for (const k of bloecke) {
    if (o.anteil && (k.r < o.anteil[0] || k.r >= o.anteil[1])) continue;
    const seiten = [
      { x: k.x, z: k.z - k.t / 2 + d / 2, breit: k.b, winkel: 0 }, { x: k.x, z: k.z + k.t / 2 - d / 2, breit: k.b, winkel: 0 },
      { x: k.x - k.b / 2 + d / 2, z: k.z, breit: k.t - 2 * d, winkel: Math.PI / 2 }, { x: k.x + k.b / 2 - d / 2, z: k.z, breit: k.t - 2 * d, winkel: Math.PI / 2 }
    ];
    seiten.forEach((s, i) => {
      if (o.luecken && ((k.r * 7 + i * 0.37) % 1) < o.luecken) return;
      aus.push({ x: r1(s.x), z: r1(s.z), breit: r1(s.breit), tief: d, hoch: o.hoch, winkel: r1(s.winkel * 100) / 100, dach: o.dach ?? 'traufe', wand: o.wand, dachfarbe: o.dachfarbe });
    });
  }
  return aus;
}

const box = (x, y, z, b, h, t, farbe, winkel = 0) => ({ typ: 'box', x, y, z, b, h, t, farbe, winkel });
const kirche = (x, z, w = 0, gross = 1) => [
  box(x, 1.6 * gross, z, 6 * gross, 3.2 * gross, 2.4 * gross, F.kirche, w),
  { typ: 'prisma', x, y: 3.2 * gross, z, b: 2.4 * gross, h: 1.6 * gross, t: 6 * gross, farbe: F.ziegel, winkel: Math.PI / 2 - w },
  box(x - 3 * gross * Math.cos(w), 3 * gross, z + 3 * gross * Math.sin(w), 1.6 * gross, 6 * gross, 1.6 * gross, F.kirche),
  { typ: 'kegel', x: x - 3 * gross * Math.cos(w), y: 6 * gross, z: z + 3 * gross * Math.sin(w), r: 1.2 * gross, h: 2.4 * gross, seiten: 4, farbe: F.schiefer }
];
const tor = (x, z) => [box(x, 2.6, z, 3, 5.2, 2.4, F.mauer), { typ: 'kegel', x: x - 1, y: 5.2, z, r: 0.9, h: 1.6, seiten: 8, farbe: F.schiefer }, { typ: 'kegel', x: x + 1, y: 5.2, z, r: 0.9, h: 1.6, seiten: 8, farbe: F.schiefer }];
const fort = (x, z) => [{ typ: 'zylinder', x, y: 0.9, z, r: 2.6, h: 1.8, farbe: F.mauer }, { typ: 'zylinder', x, y: 2.2, z, r: 1.2, h: 1.2, farbe: F.mauer }];
const linie = (p, b, farbe, extra = {}) => ({ p, b, farbe, ...extra });
const E = (text, x, y, z, rot = false, nur = null) => ({ text, x, y, z, rot, nur });

// ---------- Elemente ----------
// art: wasser | gruen | bebauung | ruine | mauer | strasse | bahn | wahrzeichen | geplant | prozess
const ELEMENTE_ROH = [
  // Wasser und Grundflächen
  { id: 'rhein', art: 'wasser', von: -100, bis: IMMER, flaechen: [{ form: 'polygon', punkte: RHEIN, farbe: F.wasser }], etiketten: [E('Rhein', 56, 1, -80)] },
  { id: 'rheininsel', art: 'wasser', von: -100, bis: 950, flaechen: [{ form: 'polygon', punkte: [[29.5, -36], [33, -36], [33, 18], [29.5, 18]], farbe: F.wasser }, { form: 'polygon', punkte: [[33, -36], [40, -36], [44.5, -5], [47, 12], [33, 18]], farbe: F.sand }], etiketten: [E('Rheininsel mit Hafen', 38, 1, -14, false, [310])] },
  { id: 'umland', art: 'gruen', von: -100, bis: 1881, flaechen: [{ form: 'polygon', punkte: NEUSTADT, farbe: F.feld }] },
  { id: 'boden_roem', art: 'gruen', von: 50, bis: 450, flaechen: [{ form: 'polygon', punkte: ROEM_POLY, farbe: '#e4dccb' }] },
  { id: 'boden_altstadt', art: 'gruen', von: 950, bis: IMMER, flaechen: [{ form: 'polygon', punkte: STADT_1180, farbe: '#e4dccb' }] },
  { id: 'boden_neustadt', art: 'gruen', von: 1881, bis: IMMER, flaechen: [{ form: 'polygon', punkte: NEUSTADT, farbe: '#dcd6c6' }] },
  { id: 'rayon', art: 'gruen', von: 1815, bis: 1881, flaechen: [{ form: 'polygon', punkte: NEUSTADT, farbe: '#dfe3c4' }], etiketten: [E('freies Schussfeld (Rayon)', -48, 1, 30, true, [1850])] },

  // Römerzeit
  { id: 'roemermauer', art: 'mauer', von: 50, bis: 1106, mauern: [{ punkte: ROEM_POLY, hoehe: 2.2, dicke: 0.8, tore: [[23, -26], [23, 15], [-18, 0]], tuerme: true, turmGroesse: 1.3, torLuecke: 1.6 }], etiketten: [E('Römermauer', -18, 4, -26, false, [310])] },
  { id: 'roem_strassen', art: 'strasse', von: 50, bis: 450, wege: [
    linie([[23, -26], [23, 15]], 1.6, F.weg, { name: 'cardo' }), linie([[-18, 0], [29, 0]], 1.6, F.weg),
    ...[-10, -2, 6, 14].map(x => linie([[x, -26], [x, 15]], 0.9, F.weg)), ...[-18, -10, 8].map(z => linie([[-18, z], [29, z]], 0.9, F.weg))
  ], etiketten: [E('cardo (heute Hohe Straße)', 23, 2, 9, true, [310]), E('decumanus (heute Schildergasse)', -10, 2, 0, true, [310])] },
  { id: 'roem_haeuser', art: 'bebauung', von: 50, bis: 450, haeuser: () => fuelle(ROEM_POLY, { saat: 11, raster: 2.0, versatz: 0.2, breit: [1.3, 1.7], tief: [1.3, 1.7], hoch: [0.8, 1.4], wand: F.roem, dachfarbe: F.roemdach, dach: 'giebel', anteil: [0, 0.92], ausser: [[[5, -6], [17, -6], [17, 6], [5, 6]]] }) },
  { id: 'praetorium', art: 'wahrzeichen', von: 50, bis: 450, sperr: [[24, -12], [28.5, -12], [28.5, -4], [24, -4]], koerper: [box(26.2, 1.2, -8, 4, 2.4, 7, '#e2d2b6')], etiketten: [E('Praetorium (Statthalterpalast)', 26, 3, -14, false, [310])] },
  { id: 'forum', art: 'wahrzeichen', von: 50, bis: 450, flaechen: [{ form: 'rect', x0: 5, x1: 17, z0: -6, z1: 6, farbe: F.platz }], koerper: [box(11, 1.6, -3, 4, 3.2, 2.4, '#ece3d0')], etiketten: [E('Forum', 11, 3, 7, true, [310])] },
  { id: 'fernstrassen_roem', art: 'strasse', von: 50, bis: 950, wege: [linie([[23, -26], [21, -95]], 1.4, F.weg), linie([[23, 15], [28, 95]], 1.4, F.weg), linie([[-18, 0], [-126, 2]], 1.4, F.weg)], etiketten: [E('Fernstraße nach Bonn', 30, 1, 60, false, [310])] },

  // Mittelalter
  { id: 'ma_strassen', art: 'strasse', von: 950, bis: IMMER, wege: [
    linie([[23, -26], [23, 15]], 1.4, F.strasse), linie([[-18, 0], [29, 0]], 1.4, F.strasse),
    linie([[23, -26], [25, -66]], 1.4, F.strasse), linie([[23, 15], [28, 77]], 1.4, F.strasse), linie([[-18, 0], [-36, -4]], 1.4, F.strasse),
    linie([[-6, -26], [-19, -50]], 1.2, F.strasse), linie([[-12, 15], [-30, 25]], 1.2, F.strasse), linie([[2, 15], [-8, 55]], 1.2, F.strasse),
    linie([[29, -14], [42, -14]], 1.1, F.strasse), linie([[29, 4], [46, 4]], 1.1, F.strasse)
  ] },
  { id: 'ma_ausfallstrassen', art: 'strasse', von: 950, bis: IMMER, wege: [linie([[25, -66], [21, -95]], 1.6, F.strasse), linie([[28, 77], [32, 95]], 1.6, F.strasse), linie([[-36, -4], [-126, 2]], 1.6, F.strasse), linie([[-19, -50], [-60, -95]], 1.4, F.strasse), linie([[-30, 25], [-110, 70]], 1.4, F.strasse)] },
  { id: 'altstadt_kern', art: 'bebauung', von: 950, bis: 1945, haeuser: () => fuelle(KERN, { saat: 21, raster: 2.3, versatz: 0.7, breit: [1.3, 1.9], tief: [1.8, 2.6], hoch: [1.6, 2.8], drehung: 0.5, wand: F.putz, dachfarbe: F.ziegel, anteil: [0, 0.82] }), etiketten: [E('enge Gassen der Altstadt', -4, 4, 30, false, [1180])] },
  { id: 'ma_vorstaedte', art: 'bebauung', von: 1106, bis: 1945, haeuser: () => fuelle(STADT_1180, { saat: 23, raster: 2.6, versatz: 0.8, breit: [1.4, 2], tief: [1.8, 2.6], hoch: [1.4, 2.4], drehung: 0.6, wand: F.putz, dachfarbe: F.ziegel, anteil: [0, 0.3], ausser: [KERN] }) },
  { id: 'verdichtung_neuzeit', art: 'bebauung', von: 1500, bis: 1945, haeuser: () => fuelle(STADT_1180, { saat: 23, raster: 2.6, versatz: 0.8, breit: [1.4, 2], tief: [1.8, 2.6], hoch: [1.6, 2.8], drehung: 0.6, wand: F.putz, dachfarbe: F.ziegel, anteil: [0.3, 0.75], ausser: [KERN] }) },
  { id: 'mauer_1180', art: 'mauer', von: 1180, bis: 1881, mauern: [{ punkte: [...MAUER_LAND, ...MAUER_RHEIN.slice(1)], hoehe: 2, dicke: 0.9, tore: [], offen: true }], etiketten: [E('Stadtmauer von 1180', -32, 4, 12, true, [1180]), E('mittelalterliche Mauer', -32, 4, 12, false, [1850])] },
  { id: 'torburgen', art: 'wahrzeichen', von: 1180, bis: IMMER, koerper: [...tor(25, -66), ...tor(-36, -4), ...tor(28, 77), { typ: 'zylinder', x: 61, y: 3, z: 60, r: 1.8, h: 6, farbe: F.mauer }], etiketten: [E('Eigelsteintor', 25, 7, -66, false, [1180, 1914]), E('Hahnentor', -36, 7, -4, false, [1180, 1914, 2025]), E('Severinstor', 28, 7, 77, false, [1180, 1914])] },
  { id: 'kirchen_romanisch', art: 'wahrzeichen', von: 1000, bis: IMMER,
    sperr: [[-9.6, -38], [-27, 0], [-17.5, 45.5], [24, 65.7], [27, 10], [39.5, -10], [36, -50], [17.5, -48]].map(([x, z]) => [[x - 4, z - 2.5], [x + 4, z - 2.5], [x + 4, z + 2.5], [x - 4, z + 2.5]]),
    koerper: [[-9.6, -38], [-27, 0], [-17.5, 45.5], [24, 65.7], [27, 10], [39.5, -10], [36, -50], [17.5, -48]].flatMap(([x, z]) => kirche(x, z)),
    etiketten: [E('romanische Kirchen', -17.5, 8, 45.5, false, [1180]), E('St. Gereon', -9.6, 8, -38, false, [1180])] },
  { id: 'rathaus', art: 'wahrzeichen', von: 1150, bis: IMMER, sperr: [[24, -10], [30, -10], [30, -5], [24, -5]], koerper: [box(27, 1.6, -7.6, 5, 3.2, 3, '#e8dcc4'), box(25, 4, -7.6, 1.4, 8, 1.4, '#e8dcc4')], etiketten: [E('Rathaus (über dem Praetorium)', 27, 6, -7.6, false, [1180])] },
  { id: 'dom_chor', art: 'wahrzeichen', von: 1248, bis: IMMER, sperr: [[18, -28], [33, -28], [33, -21], [18, -21]], koerper: [box(29, 3.5, -24.3, 7, 7, 5, F.dom), { typ: 'prisma', x: 29, y: 7, z: -24.3, b: 5, h: 3, t: 7, farbe: F.schiefer, winkel: Math.PI / 2 }], etiketten: [E('Dom (unvollendet)', 26, 12, -24.3, true, [1850])] },
  { id: 'dom_baustelle', art: 'wahrzeichen', von: 1300, bis: 1880, koerper: [box(21, 2.5, -24.3, 3, 5, 3, F.dom), box(20, 7, -22, 0.4, 10, 0.4, '#6b5a44')] },
  { id: 'dom_vollendet', art: 'wahrzeichen', von: 1880, bis: IMMER, koerper: [box(24, 3.5, -24.3, 8, 7, 5, F.dom), { typ: 'prisma', x: 24, y: 7, z: -24.3, b: 5, h: 3, t: 8, farbe: F.schiefer, winkel: Math.PI / 2 },
    box(19.5, 8, -22.6, 2.4, 16, 2.4, F.dom), box(19.5, 8, -26, 2.4, 16, 2.4, F.dom), { typ: 'kegel', x: 19.5, y: 16, z: -22.6, r: 1.6, h: 6, seiten: 8, farbe: F.dom }, { typ: 'kegel', x: 19.5, y: 16, z: -26, r: 1.6, h: 6, seiten: 8, farbe: F.dom }],
    etiketten: [E('Dom (vollendet 1880)', 20, 24, -24.3, true, [1914]), E('Dom', 20, 24, -24.3, false, [1950, 1975, 1985, 2025])] },

  // Preußische Festung
  { id: 'forts', art: 'wahrzeichen', von: 1816, bis: IMMER, koerper: [[-22, -86], [-50, -66], [-74, -38], [-80, -6], [-76, 28], [-62, 56], [-42, 82], [-12, 93], [96, -44], [100, 14]].flatMap(([x, z]) => fort(x, z)), etiketten: [E('Fort (Festungsring)', -80, 4, -6, true, [1850]), E('Fort-Reste im Grüngürtel', -80, 4, -6, false, [1950])] },
  { id: 'deutz_festung', art: 'mauer', von: 1816, bis: 1910, mauern: [{ punkte: [[62, -24], [80, -27], [86, -8], [84, 10], [66, 12]], hoehe: 1.6, dicke: 0.8, tore: [], offen: true }], etiketten: [E('Deutz (befestigt)', 76, 4, -8, false, [1850])] },
  { id: 'deutz_kern', art: 'bebauung', von: 1230, bis: 1945, haeuser: () => fuelle(DEUTZ, { saat: 31, raster: 2.5, breit: [1.4, 2], tief: [1.8, 2.4], hoch: [1.4, 2.4], drehung: 0.5, wand: F.putz, dachfarbe: F.ziegel, anteil: [0, 0.7] }) },
  { id: 'schiffbruecke', art: 'strasse', von: 1822, bis: 1915, wege: [linie([[44, 0], [64, -2]], 1.2, '#8a6a4a', { ueberlagert: true })], etiketten: [E('Schiffbrücke', 54, 1, -1, false, [1850])] },
  { id: 'bahn_1850', art: 'bahn', von: 1841, bis: 1914, wege: [linie([[39, -58], [20, -78], [-20, -80], [-60, -66], [-126, -58]], 1.2, F.bahn), linie([[78, -20], [126, -46]], 1.2, F.bahn)], etiketten: [E('erste Eisenbahnen', -20, 1, -80, false, [1850])] },

  // Industrialisierung und Gründerzeit
  { id: 'ringe', art: 'strasse', von: 1881, bis: IMMER, wege: [linie(MAUER_LAND, 3.2, F.ring)], baeume: MAUER_LAND.slice(1, -1).flatMap(([x, z], i, a) => { const n = a[i + 1]; if (!n) return []; return [0.25, 0.5, 0.75].map(t => [r1(x + (n[0] - x) * t + 2.2), r1(z + (n[1] - z) * t + 1.2)]); }), etiketten: [E('Ringe (anstelle der Mauer, ab 1881)', -33, 4, 14, true, [1914]), E('Ringe', -33, 4, 14, false, [1950, 1975])] },
  { id: 'neustadt_gruenderzeit', art: 'bebauung', von: 1881, bis: 1945, haeuser: () => blockrandHaeuser(NEU_BLOECKE(), { hoch: 3.4, wand: F.block, dachfarbe: F.blockdach }), etiketten: [E('Neustadt: Blockrandbebauung', -46, 5, -40, true, [1914])] },
  { id: 'bahnring', art: 'bahn', von: 1890, bis: IMMER, wege: [linie(AUSSEN, 1.6, F.bahn)], etiketten: [E('Bahnring', -66, 1, -26, false, [1914])] },
  { id: 'dombruecke', art: 'bahn', von: 1859, bis: 1911, wege: [linie([[34, -36], [62, -26]], 1.4, '#6d6f73', { ueberlagert: true })] },
  { id: 'zentralbahnhof', art: 'wahrzeichen', von: 1859, bis: 1894, sperr: HBF, koerper: [box(29, 1.2, -37, 10, 2.4, 6, '#d9cdb8')] },
  { id: 'hauptbahnhof', art: 'wahrzeichen', von: 1894, bis: IMMER, sperr: HBF, koerper: [{ typ: 'halbzylinder', x: 29.5, y: 0, z: -37, r: 4, t: 12, farbe: '#7f8c99', winkel: Math.PI / 2 }, box(23, 1.6, -37, 2, 3.2, 8, '#d9cdb8')], etiketten: [E('Hauptbahnhof (1894)', 30, 6, -38, false, [1914])] },
  { id: 'bahn_innen', art: 'bahn', von: 1859, bis: IMMER, wege: [linie([[24, -38], [12, -58], [-10, -78], [-40, -78]], 1.6, F.bahn)] },
  { id: 'hohenzollernbruecke', art: 'bahn', von: 1911, bis: IMMER, wege: [linie([[36, -36], [64, -26]], 2.2, '#5d6066', { ueberlagert: true })], etiketten: [E('Hohenzollernbrücke (1911)', 50, 3, -31, false, [1914])] },
  { id: 'deutzer_bruecke', art: 'strasse', von: 1915, bis: IMMER, wege: [linie([[44, 0], [64, -2]], 1.8, '#9a9a9a', { ueberlagert: true })] },
  { id: 'gueterbahnhof', art: 'bahn', von: 1886, bis: 1988, sperr: [[-44, -84], [-18, -84], [-18, -70], [-44, -70]], flaechen: [{ form: 'polygon', punkte: [[-44, -84], [-18, -84], [-18, -70], [-44, -70]], farbe: '#b9b3a8' }], wege: [-82, -79, -76, -73].map(z => linie([[-44, z], [-18, z]], 0.6, F.bahn, { ueberlagert: true })), etiketten: [E('Güterbahnhof Gereon', -31, 2, -77, false, [1914])] },
  { id: 'industrie_ehrenfeld', art: 'bebauung', von: 1860, bis: 1990, koerper: [[-104, -70], [-104, -60], [-96, -70], [-96, -60], [-112, -78]].map(([x, z]) => ({ typ: 'shed', x, y: 0, z, b: 7, h: 2.4, t: 8, farbe: F.industrie })), etiketten: [E('Industrie in Ehrenfeld', -104, 4, -66, false, [1914])] },
  { id: 'rheinauhafen_becken', art: 'wasser', von: 1898, bis: IMMER, flaechen: [{ form: 'polygon', punkte: HAFEN_LAND, farbe: '#cfc8b6' }, { form: 'polygon', punkte: HAFEN_BECKEN, farbe: F.wasser }], etiketten: [E('Rheinauhafen (1898)', 54, 2, 30, false, [1914])] },
  { id: 'hafen_lager', art: 'bebauung', von: 1898, bis: 1998, koerper: [[50, 20], [52.5, 28], [55, 36], [57.5, 44]].map(([x, z]) => box(x + 1.2, 1.2, z, 2.2, 2.4, 6, F.industrie, -1.27)) },
  { id: 'deutz_ost', art: 'bebauung', von: 1880, bis: 1945, haeuser: () => blockrandHaeuser(DEUTZ_BLOECKE(), { hoch: 3, wand: F.block, dachfarbe: F.blockdach, anteil: [0, 0.75] }) },
  { id: 'deutzer_hafen', art: 'wasser', von: 1907, bis: IMMER, flaechen: [{ form: 'polygon', punkte: [[78, 24], [84, 24], [90, 54], [84, 54]], farbe: F.wasser }] },
  { id: 'messe', art: 'wahrzeichen', von: 1924, bis: IMMER, sperr: MESSE, koerper: [box(94, 1.6, -52, 10, 3.2, 8, '#cfc8bb'), box(104, 1.6, -40, 10, 3.2, 8, '#cfc8bb'), box(98, 4, -46, 1.6, 8, 1.6, '#b9805f')] },

  // Grüngürtel (auf dem früheren inneren Festungsgürtel)
  { id: 'gruenguertel', art: 'gruen', von: 1922, bis: IMMER, flaechen: [{ form: 'polygon', punkte: GRUENGUERTEL, farbe: F.gruen }, { form: 'ellipse', cx: -77, cz: 2, rx: 5, rz: 3, farbe: F.wasser }], baeume: [[-80, -40], [-72, -50], [-84, -20], [-76, 20], [-70, 40], [-62, -70], [-82, 10], [-74, -30]], etiketten: [E('Innerer Grüngürtel (1922–1924)', -80, 3, -30, true, [1950]), E('Aachener Weiher', -77, 2, 2, false, [1975, 2025])] },

  // Zerstörung und Wiederaufbau
  { id: 'ruinen_altstadt', art: 'ruine', von: 1945, bis: 1953, haeuser: () => fuelle(STADT_1180, { saat: 41, raster: 2.6, versatz: 0.8, breit: [1.4, 2.2], tief: [1.6, 2.4], hoch: [0.3, 1.2], drehung: 0.6, wand: F.ruine, dachfarbe: F.ruine, dach: 'flach', anteil: [0, 0.4] }), etiketten: [E('Trümmer: Innenstadt 1945 weitgehend zerstört', 0, 4, 30, true, [1950])] },
  { id: 'ruinen_neustadt', art: 'ruine', von: 1945, bis: 1953, haeuser: () => blockrandHaeuser(NEU_BLOECKE(), { hoch: 0.9, wand: F.ruine, dachfarbe: F.ruine, dach: 'flach', luecken: 0.5, anteil: [0.45, 1] }) },
  { id: 'wiederaufbau_altstadt', art: 'bebauung', von: 1949, bis: IMMER, leitbild: 'gegliedert_aufgelockert', haeuser: () => fuelle(STADT_1180, { saat: 41, raster: 3.4, versatz: 0.4, breit: [2.6, 4], tief: [1.4, 1.8], hoch: [1.8, 2.8], drehung: 0.1, wand: '#ece6da', dachfarbe: F.flachdach, dach: 'flach', anteil: [0.45, 0.85] }), etiketten: [E('Wiederaufbau: lockerer, mehr Licht und Grün', 6, 4, 40, true, [1950])] },
  { id: 'wiederaufbau_neustadt', art: 'bebauung', von: 1949, bis: IMMER, haeuser: () => blockrandHaeuser(NEU_BLOECKE(), { hoch: 3.2, wand: '#e8e0d0', dachfarbe: F.blockdach, luecken: 0.12, anteil: [0, 0.45] }) },
  { id: 'wiederaufbau_neustadt_2', art: 'bebauung', von: 1953, bis: IMMER, haeuser: () => blockrandHaeuser(NEU_BLOECKE(), { hoch: 3.2, wand: '#e8e0d0', dachfarbe: F.blockdach, luecken: 0.12, anteil: [0.45, 1] }) },
  { id: 'deutz_neu', art: 'bebauung', von: 1950, bis: IMMER, haeuser: () => fuelle(DEUTZ_OST, { saat: 51, raster: 4, breit: [3, 5], tief: [1.6, 2], hoch: [2, 3.2], wand: F.beton, dachfarbe: F.flachdach, dach: 'flach', anteil: [0, 0.6], ausser: [MESSE, [[76, 20], [94, 20], [94, 58], [76, 58]]] }) },
  { id: 'deutz_kern_neu', art: 'bebauung', von: 1950, bis: IMMER, haeuser: () => fuelle(DEUTZ, { saat: 52, raster: 3.2, breit: [2.4, 3.4], tief: [1.6, 2], hoch: [2, 2.8], wand: F.beton, dachfarbe: F.flachdach, dach: 'flach', anteil: [0, 0.6] }) },

  // Autogerechte Stadt
  { id: 'nord_sued_fahrt', art: 'strasse', von: 1960, bis: IMMER, leitbild: 'autogerecht', wege: [linie(NSF, 3, '#cfc6b2')], koerper: [box(15, 0.6, -20, 5, 1.2, 4, '#9b9488')], etiketten: [E('Nord-Süd-Fahrt (Tunnel Tunisstraße 1966)', 15, 3, -6, true, [1975]), E('Nord-Süd-Fahrt', 15, 3, -6, false, [1985, 2025])] },
  { id: 'severinsbruecke', art: 'strasse', von: 1959, bis: IMMER, leitbild: 'autogerecht', wege: [linie([[28, 40], [56, 38], [80, 33]], 2.2, '#a8a8a8', { ueberlagert: true })], etiketten: [E('Severinsbrücke (1959)', 66, 3, 36, false, [1975])] },
  { id: 'parkhaeuser', art: 'bebauung', von: 1960, bis: IMMER, leitbild: 'autogerecht', koerper: [box(10, 1.6, -10, 3, 3.2, 3, '#b8b2a6'), box(10, 1.6, 22, 3, 3.2, 3, '#b8b2a6'), box(-12, 1.6, -36, 3, 3.2, 3, '#b8b2a6')], etiketten: [E('Parkhäuser', 10, 4, 22, false, [1975])] },
  { id: 'stadtautobahn_geplant', art: 'geplant', von: 1965, bis: 1976, leitbild: 'autogerecht', wege: [linie([[-70, -60], [-82, -20], [-82, 20], [-72, 52]], 4, F.geplant, { ueberlagert: true, geplant: true })], etiketten: [E('geplante Stadtautobahn (nie gebaut)', -70, 3, 30, true, [1975])] },
  { id: 'suburbanisierung', art: 'prozess', von: 1960, bis: 1990, prozess: 'Suburbanisierung', pfeile: [[[-88, -50], [-120, -80]], [[-90, 40], [-122, 80]], [[100, 20], [124, 60]]], etiketten: [E('Suburbanisierung: Wegzug ins Umland', -78, 4, 74, true, [1975])] },

  // Behutsamer Stadtumbau / ökologische Stadterneuerung
  { id: 'hofbegruenung', art: 'gruen', von: 1980, bis: IMMER, leitbild: 'behutsam_oekologisch', flaechen: () => NEU_BLOECKE().filter(k => k.r < 0.7).map(k => ({ form: 'rect', x0: r1(k.x - k.b / 2 + 2), x1: r1(k.x + k.b / 2 - 2), z0: r1(k.z - k.t / 2 + 2), z1: r1(k.z + k.t / 2 - 2), farbe: '#8cc56e' })), etiketten: [E('begrünte Innenhöfe', -50, 4, 40, true, [1985])] },
  { id: 'verkehrsberuhigt', art: 'strasse', von: 1980, bis: IMMER, leitbild: 'behutsam_oekologisch', wege: [linie([[23, -24], [23, 13]], 1.6, '#e9c46a', { ueberlagert: true }), linie([[-16, 0], [22, 0]], 1.6, '#e9c46a', { ueberlagert: true })], etiketten: [E('Fußgängerzone, verkehrsberuhigte Straßen', 23, 3, 8, true, [1985])] },
  { id: 'altbau_saniert', art: 'prozess', von: 1975, bis: IMMER, leitbild: 'behutsam_oekologisch', etiketten: [E('Altbauten saniert statt abgerissen', -40, 5, 70, false, [1985])] },

  // Nachhaltige Stadtentwicklung
  { id: 'mediapark', art: 'bebauung', von: 1992, bis: IMMER, leitbild: 'nachhaltig', flaechen: [{ form: 'polygon', punkte: [[-44, -84], [-18, -84], [-18, -70], [-44, -70]], farbe: '#cfe0c0' }, { form: 'ellipse', cx: -31, cz: -77, rx: 3.5, rz: 2, farbe: F.wasser }], koerper: [box(-38, 3, -81, 4, 6, 3, F.glas), box(-24, 2, -81, 5, 4, 3, F.glas), box(-26, 6, -72.5, 2.4, 12, 2.4, F.glas)], etiketten: [E('Mediapark (früher Güterbahnhof)', -31, 8, -77, false, [2025])] },
  { id: 'hafen_umbau', art: 'bebauung', von: 2005, bis: IMMER, leitbild: 'nachhaltig', koerper: [[50, 20], [55, 36]].map(([x, z]) => box(x + 1.2, 2, z, 2.4, 4, 5, '#e7e1d6', -1.27)) },
  { id: 'kranhaeuser', art: 'wahrzeichen', von: 2010, bis: IMMER, leitbild: 'nachhaltig', koerper: [[52, 24], [54.5, 32], [57, 40]].flatMap(([x, z]) => [box(x + 1.5, 7, z, 2.2, 14, 2.2, '#7f9fb8'), box(x + 1.5, 14.8, z - 0.4, 2.6, 2, 8, '#7f9fb8', -1.27)]), etiketten: [E('Kranhäuser (2010) im Rheinauhafen', 56, 14, 30, true, [2025])] },
  { id: 'deutzer_hafen_neu', art: 'prozess', von: 2020, bis: IMMER, leitbild: 'nachhaltig', etiketten: [E('Deutzer Hafen: neues Quartier in Bau', 80, 3, 48, false, [2025])] }
];

// Blockraster der Neustadt und von Deutz (einmal berechnet; ausgenommen sind Bahn- und Sonderflächen)
let neuCache = null, deutzCache = null;
function NEU_BLOECKE() { return neuCache ??= blockraster(NEUSTADT, { saat: 61, block: [7, 5.4], strasse: 2.2, ausser: [[[-44, -86], [-16, -86], [-16, -68], [-44, -68]], HBF, HAFEN_BECKEN, HAFEN_LAND], meiden: true }).filter(k => frei(k)); }
function DEUTZ_BLOECKE() { return deutzCache ??= blockraster(DEUTZ_OST, { saat: 62, block: [7, 5.4], strasse: 2.4, ausser: [MESSE, [[76, 20], [94, 20], [94, 58], [76, 58]]] }).filter(k => frei(k)); }
// Block darf keine Bahn- oder Hauptstraßenlinie schneiden
function frei(k) {
  const linien = [[MAUER_LAND, 3.2], [AUSSEN, 1.6], [NSF, 3], [[[24, -38], [12, -58], [-10, -78], [-40, -78]], 1.6], [[[-19, -50], [-60, -95]], 1.4], [[[-30, 25], [-110, 70]], 1.4], [[[-36, -4], [-126, 2]], 1.6],
    [[[25, -66], [21, -95]], 1.6], [[[28, 77], [32, 95]], 1.6], [[[28, 40], [56, 38], [80, 33]], 2.2], [[[78, -20], [126, -46]], 1.2], [[[39, -58], [20, -78], [-20, -80], [-60, -66], [-126, -58]], 1.2]];
  const halb = Math.hypot(k.b, k.t) / 2;
  return linien.every(([l, b]) => abstandZuLinie(k.x, k.z, l) > halb + b / 2 + 0.3);
}

// Häuser von Elementen meiden Straßen und Bahnen, die zur selben Zeit bestehen, sowie Sperrflächen.
function baueElemente() {
  const roh = ELEMENTE_ROH;
  return roh.map(e => {
    const fertig = { ...e };
    if (typeof e.haeuser === 'function') {
      const linien = roh.filter(o => o !== e && o.wege && ueberlappt(o, e)).flatMap(o => (typeof o.wege === 'function' ? o.wege() : o.wege).filter(w => !w.ueberlagert));
      const sperren = roh.filter(o => o.sperr && ueberlappt(o, e)).flatMap(o => (Array.isArray(o.sperr[0][0]) ? o.sperr : [o.sperr]));
      fertig.haeuser = e.haeuser().filter(h => {
        const halb = Math.max(h.breit, h.tief) / 2;
        return linien.every(w => abstandZuLinie(h.x, h.z, w.p) >= w.b / 2 + Math.min(halb, h.tief / 2 + 0.3) + 0.1) && !sperren.some(p => imPolygon(p, h.x, h.z));
      });
    }
    if (typeof e.flaechen === 'function') fertig.flaechen = e.flaechen();
    return fertig;
  });
}
export const KOELN_ELEMENTE = baueElemente();

// Zustand eines Jahres im Format der Epochenmodelle; jedes Teil trägt `gruppe` = Element-ID.
export function zustand(jahr) {
  const aktiv = KOELN_ELEMENTE.filter(e => inZeit(e, jahr));
  const mit = (e, teile) => (teile ?? []).map(t => ({ ...t, gruppe: e.id, leitbild: e.leitbild ?? null }));
  const z = { grenze: null, flaechen: [], wege: [], haeuser: [], koerper: [], mauern: [], baeume: [], pfeile: [], etiketten: [], ids: new Set() };
  for (const e of aktiv) {
    z.ids.add(e.id);
    z.flaechen.push(...mit(e, e.flaechen));
    z.wege.push(...mit(e, e.wege));
    z.haeuser.push(...mit(e, e.haeuser));
    z.koerper.push(...mit(e, e.koerper));
    z.mauern.push(...mit(e, e.mauern));
    z.baeume.push(...(e.baeume ?? []).map(([x, zz]) => ({ x, z: zz, gruppe: e.id })));
    z.pfeile.push(...(e.pfeile ?? []).map(p => ({ p, gruppe: e.id })));
    z.etiketten.push(...(e.etiketten ?? []).filter(t => !t.nur || t.nur.includes(jahr)).map(t => ({ ...t, gruppe: e.id })));
  }
  return z;
}
