// Idealtypische 3D-Modelle der Entstehungsepochen als reine Daten.
// Eigene, stark vereinfachte Modelle – keine realen Städte, keine Diercke-Vorlagen.
import { zufallsquelle, haeuserEntlang, innerhalb, umriss } from './werkzeug.js';

const F = {
  putz: '#f1e6d2', ziegel: '#a44a2c', schiefer: '#4b5563', stein: '#c9c2b5', mauer: '#a59d8f',
  holz: '#8a6a4a', reet: '#b59a62', backstein: '#c07a55', backdach: '#8c3a24', wiese: '#cbd8bb',
  garten: '#b9cb98', weg: '#efe7d6', platz: '#f3ead6', wasser: '#8fbbe0', erde: '#bba987',
  blockrand: '#e7dcc6', dachgrau: '#6f6f6f', fabrik: '#9a8f84', beton: '#e9e6df', gruen: '#9cc58a'
};
const E = (text, x, y, z, rot = false) => ({ text, x, y, z, rot });
const box = (x, y, z, b, h, t, farbe, winkel = 0) => ({ typ: 'box', x, y, z, b, h, t, farbe, winkel });

// ---------- Römerzeit ----------
function roemerzeit() {
  const zufall = zufallsquelle(11);
  const g = { form: 'rect', x0: -70, z0: -58, x1: 70, z1: 58 };
  const wege = [];
  wege.push({ p: [[0, -95], [0, 95]], b: 8 }, { p: [[-120, 0], [120, 0]], b: 8 });           // cardo, decumanus
  for (const x of [-52.5, -35, -17.5, 17.5, 35, 52.5]) wege.push({ p: [[x, -58], [x, 58]], b: 3 });
  for (const z of [-43.5, -29, -14.5, 14.5, 29, 43.5]) wege.push({ p: [[-70, z], [70, z]], b: 3 });
  const forum = { x0: 4, x1: 31, z0: -27, z1: -4 };
  const haeuser = [];
  // Insulae: je Block ein Ring aus Häusern um einen Innenhof (Atrium), flach geneigte Ziegeldächer
  const xs = [-70, -52.5, -35, -17.5, 0, 17.5, 35, 52.5, 70], zs = [-58, -43.5, -29, -14.5, 0, 14.5, 29, 43.5, 58];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const bx0 = xs[i] + (xs[i] === 0 ? 4 : 1.5) + 0.5, bx1 = xs[i + 1] - (xs[i + 1] === 0 ? 4 : 1.5) - 0.5;
    const bz0 = zs[j] + (zs[j] === 0 ? 4 : 1.5) + 0.5, bz1 = zs[j + 1] - (zs[j + 1] === 0 ? 4 : 1.5) - 0.5;
    const cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2;
    if (cx > forum.x0 && cx < forum.x1 && cz > forum.z0 && cz < forum.z1) continue;
    const w = bx1 - bx0, t = bz1 - bz0, hoch = 5 + Math.floor(zufall() * 2) * 2;
    // vier Flügel um den Hof
    haeuser.push({ x: cx, z: bz0 + 2.2, breit: w, tief: 4.4, hoch, winkel: 0, dach: 'traufe', wand: F.putz, dachfarbe: F.ziegel, innen: true });
    haeuser.push({ x: cx, z: bz1 - 2.2, breit: w, tief: 4.4, hoch, winkel: 0, dach: 'traufe', wand: F.putz, dachfarbe: F.ziegel, innen: true });
    haeuser.push({ x: bx0 + 2.2, z: cz, breit: t - 8.8, tief: 4.4, hoch, winkel: Math.PI / 2, dach: 'traufe', wand: F.putz, dachfarbe: F.ziegel, innen: true });
    haeuser.push({ x: bx1 - 2.2, z: cz, breit: t - 8.8, tief: 4.4, hoch, winkel: Math.PI / 2, dach: 'traufe', wand: F.putz, dachfarbe: F.ziegel, innen: true });
  }
  const koerper = [
    // Forum: Säulenhallen und Tempel
    box(17.5, 2.5, forum.z0 + 1.5, 27, 5, 3, F.stein), box(17.5, 2.5, forum.z1 - 1.5, 27, 5, 3, F.stein),
    box(forum.x0 + 1.5, 2.5, -15.5, 3, 5, 20, F.stein),
    box(26, 5, -15.5, 8, 10, 12, F.stein), { typ: 'prisma', x: 26, y: 10, z: -15.5, b: 9, h: 3, t: 13, farbe: F.ziegel, winkel: Math.PI / 2 }
  ];
  return {
    grenze: g, flaechen: [{ form: 'rect', x0: 90, z0: -90, x1: 125, z1: 90, farbe: F.wasser }, { ...g, farbe: '#ddd3c2' }, { form: 'rect', ...forum, farbe: F.platz }],
    wege, haeuser, koerper,
    mauern: [{ punkte: umriss(g), hoehe: 8, dicke: 2.5, tore: [[0, -58], [0, 58], [-70, 0], [70, 0]], tuerme: true }],
    etiketten: [E('Forum', 17.5, 14, -15.5, true), E('cardo', 0, 4, -50), E('decumanus', -45, 4, 0), E('Lagermauer (Rechteck)', -40, 12, 58), E('Fluss (Grenze)', 105, 2, -62), E('Insula mit Innenhöfen', 43, 10, 37)]
  };
}

// ---------- Frühmittelalter ----------
function fruehmittelalter() {
  const zufall = zufallsquelle(5);
  const g = { form: 'kreis', cx: -25, cz: 0, r: 36 };
  const strasse = { p: [[-125, 20], [-61, 4], [11, -2], [125, -8]], b: 6 };
  const wege = [strasse, { p: [[-25, 36], [-25, 90]], b: 4 }, { p: [[-25, -36], [-30, -90]], b: 4 }];
  const haeuser = [];
  // Marktsiedlung entlang der Fernstraße östlich vor der Domburg: niedrige Holzhäuser
  haeuserEntlang([{ p: [[14, -2], [110, -8]], b: 6 }], wege, haeuser, zufall,
    { breit: 4.6, schritt: 6.2, tief: [5, 7], hoch: [3.5, 4.5, 1], erlaubt: (x) => x > 16 && x < 112, wand: F.holz, dachfarbe: F.reet });
  // wenige Gebäude in der Domburg (Bischofshof, Stiftshäuser)
  for (const [x, z, w] of [[-45, -18, 0.3], [-46, 16, -0.2], [-12, -24, 0.1], [-6, 20, 0], [-38, 26, 0.5], [-18, -30, 0]])
    haeuser.push({ x, z, breit: 8, tief: 5, hoch: 5, winkel: w, dach: 'traufe', wand: F.stein, dachfarbe: F.ziegel, innen: true });
  // vereinzelte Höfe im Umland
  for (const [x, z] of [[-90, 50], [-100, -40], [60, 55], [80, -50], [-70, -70], [40, 70]])
    haeuser.push({ x, z, breit: 8, tief: 5, hoch: 4, winkel: zufall(), dach: 'giebel', wand: F.holz, dachfarbe: F.reet });
  const koerper = [
    // Dom: Langhaus, Querhaus, Apsis, Westtürme
    box(-25, 6, 0, 30, 12, 10, F.stein), { typ: 'prisma', x: -25, y: 12, z: 0, b: 10, h: 6, t: 30, farbe: F.schiefer, winkel: Math.PI / 2 },
    box(-16, 6, 0, 8, 12, 22, F.stein), { typ: 'prisma', x: -16, y: 12, z: 0, b: 8, h: 5, t: 22, farbe: F.schiefer, winkel: 0 },
    { typ: 'zylinder', x: -9, y: 5, z: 0, r: 5, h: 10, farbe: F.stein },
    box(-41, 11, -3.5, 5, 22, 5, F.stein), box(-41, 11, 3.5, 5, 22, 5, F.stein),
    { typ: 'kegel', x: -41, y: 25, z: -3.5, r: 3.6, h: 7, seiten: 4, farbe: F.schiefer }, { typ: 'kegel', x: -41, y: 25, z: 3.5, r: 3.6, h: 7, seiten: 4, farbe: F.schiefer }
  ];
  return {
    grenze: g, flaechen: [{ form: 'kreis', cx: -25, cz: 0, r: 36, farbe: '#d8cfbf' }, { form: 'rect', x0: -125, z0: 60, x1: 125, z1: 72, farbe: F.wasser }],
    wege, haeuser, koerper,
    mauern: [{ punkte: umriss(g, 72), hoehe: 6, dicke: 2.5, tore: [[11, -2], [-25, 36], [-25, -36]], tuerme: false, farbe: F.mauer }],
    etiketten: [E('Domburg', -25, 14, -36), E('Dom', -25, 26, 0, true), E('Marktsiedlung', 62, 8, -8, true), E('Fernstraße', 104, 3, 12), E('Fluss mit Furt', -60, 2, 66)]
  };
}

// ---------- Hochmittelalter ----------
function hochmittelalter() {
  const zufall = zufallsquelle(7);
  const g = { form: 'ellipse', cx: 0, cz: 0, rx: 98, rz: 62 };
  const haupt = [
    [[-98, 2], [-60, 0], [-25, -4], [-12, -6]], [[98, -4], [60, -6], [28, -4], [14, -4]],
    [[2, -62], [-2, -40], [-4, -18]], [[4, 62], [6, 38], [4, 12]]
  ].map(p => ({ p, b: 7 }));
  const gassen = [
    [[-80, -20], [-50, -24], [-20, -30], [20, -32], [55, -28], [80, -20]], [[-75, 24], [-40, 26], [-10, 28], [30, 30], [70, 22]],
    [[-50, -50], [-48, -25], [-50, 0], [-46, 30], [-40, 52]], [[50, -48], [46, -25], [48, 5], [42, 32], [38, 55]]
  ].map(p => ({ p, b: 3.5 }));
  const aussen = [{ p: [[-125, 6], [-98, 2]], b: 6 }, { p: [[98, -4], [125, -6]], b: 6 }, { p: [[2, -62], [-4, -90]], b: 6 }, { p: [[4, 62], [8, 90]], b: 6 }, { p: [[-44, -60], [-62, -66]], b: 3 }];
  const wege = [...haupt, ...gassen, ...aussen];
  const markt = { x0: -16, x1: 18, z0: -16, z1: 8 }, kirche = { x0: 6, x1: 40, z0: 12, z1: 30 };
  const frei = (x, z) => innerhalb(g, x, z, 6) && !(x > markt.x0 - 1 && x < markt.x1 + 1 && z > markt.z0 - 1 && z < markt.z1 + 1) && !(x > kirche.x0 && x < kirche.x1 && z > kirche.z0 && z < kirche.z1);
  const haeuser = [];
  haeuserEntlang([...haupt, ...gassen], wege, haeuser, zufall, { tief: [7, 10], hoch: [5, 8.6, 1.8], erlaubt: frei, wand: F.putz, dachfarbe: F.ziegel, innen: true });
  return {
    grenze: g, flaechen: [{ ...g, farbe: F.garten }, { form: 'rect', ...markt, farbe: F.platz }],
    wege, haeuser,
    koerper: [
      box(20, 5.5, 21, 24, 11, 9, F.stein), { typ: 'prisma', x: 20, y: 11, z: 21, b: 10, h: 6, t: 25, farbe: F.schiefer, winkel: Math.PI / 2 },
      box(35, 12, 21, 7, 24, 7, F.stein), { typ: 'kegel', x: 35, y: 24, z: 21, r: 5, h: 12, seiten: 4, farbe: F.schiefer },
      box(1, 4.5, -4, 12, 9, 7, '#d9b98c'), { typ: 'prisma', x: 1, y: 9, z: -4, b: 7, h: 4, t: 12, farbe: '#8b3a22', winkel: Math.PI / 2 },
      { typ: 'kegel', x: -80, y: 0, z: -72, r: 24, h: 22, seiten: 32, farbe: '#9fb38a' },
      { typ: 'zylinder', x: -80, y: 28, z: -72, r: 5, h: 14, farbe: F.mauer }, box(-72, 25, -72, 14, 7, 10, F.mauer)
    ],
    mauern: [{ punkte: umriss(g, 160), hoehe: 7, dicke: 2, tore: haupt.map(w => w.p[0]), tuerme: true }],
    etiketten: [E('Markt', -8, 3, 7, true), E('Kirche', 35, 34, 21), E('Rathaus', 1, 14, -11), E('Tor', -98, 15, 2, true), E('Stadtmauer (oval)', 60, 10, 48), E('Burg', -80, 38, -72), E('enge Gassen', -50, 9, 40)]
  };
}

// ---------- Spätmittelalter ----------
function spaetmittelalter() {
  const zufall = zufallsquelle(3);
  const g = { form: 'rect', x0: -82, z0: -60, x1: 82, z1: 60 };
  const xs = [-50, -22, 22, 50], zs = [-34, -14, 14, 34];
  const wege = [
    ...xs.map(x => ({ p: [[x, -60], [x, 60]], b: 5 })), ...zs.map(z => ({ p: [[-82, z], [82, z]], b: 5 })),
    { p: [[0, -60], [0, -14]], b: 4 }, { p: [[0, 14], [0, 60]], b: 4 },
    { p: [[-125, 0], [-82, 0]], b: 6 }, { p: [[82, 0], [125, 0]], b: 6 }, { p: [[0, -60], [0, -90]], b: 6 }, { p: [[0, 60], [0, 90]], b: 6 }
  ];
  // innerstädtische Wege zu den Toren
  wege.push({ p: [[-82, 0], [-22, 0]], b: 5 }, { p: [[22, 0], [82, 0]], b: 5 });
  const markt = { x0: -22, x1: 22, z0: -14, z1: 14 };
  const kirche = { x0: 26, x1: 47, z0: -31, z1: -17 };
  const frei = (x, z) => innerhalb(g, x, z, 5) && !(x > markt.x0 - 1 && x < markt.x1 + 1 && z > markt.z0 - 1 && z < markt.z1 + 1) && !(x > kirche.x0 - 2 && x < kirche.x1 + 2 && z > kirche.z0 - 2 && z < kirche.z1 + 2);
  const haeuser = [];
  haeuserEntlang(wege.slice(0, 10).concat(wege.slice(14)), wege, haeuser, zufall, { breit: 4.4, tief: [7, 9], hoch: [6, 9.6, 1.8], erlaubt: frei, wand: F.backstein, dachfarbe: F.backdach, innen: true });
  return {
    grenze: g, flaechen: [{ ...g, farbe: F.garten }, { form: 'rect', ...markt, farbe: F.platz }],
    wege, haeuser,
    koerper: [
      box(0, 5, 0, 16, 10, 9, F.backstein), { typ: 'prisma', x: 0, y: 10, z: 0, b: 9, h: 6, t: 16, farbe: F.backdach, winkel: Math.PI / 2 },
      box(36.5, 7, -24, 20, 14, 11, F.backstein), { typ: 'prisma', x: 36.5, y: 14, z: -24, b: 11, h: 7, t: 20, farbe: F.schiefer, winkel: Math.PI / 2 },
      box(24, 14, -24, 7, 28, 7, F.backstein), { typ: 'kegel', x: 24, y: 28, z: -24, r: 5, h: 14, seiten: 8, farbe: '#3e6b57' }
    ],
    mauern: [{ punkte: umriss(g), hoehe: 8, dicke: 2.5, tore: [[-82, 0], [82, 0], [0, -60], [0, 60]], tuerme: true }],
    etiketten: [E('großer Markt', -16, 3, 15, true), E('Rathaus', 0, 18, 0), E('Kirche', 24, 46, -24), E('Straßengitter', -64, 6, 24), E('Tor', 82, 16, 0, true)]
  };
}

// ---------- Frühe Neuzeit: Festungsstadt ----------
function festungsstadt() {
  const zufall = zufallsquelle(9);
  const stern = (ri, ra, n = 8) => Array.from({ length: n * 2 }, (_, k) => {
    const a = (k / (n * 2)) * 2 * Math.PI - Math.PI / 2, r = k % 2 === 0 ? ra : ri;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const graben = stern(62, 86), wall = stern(54, 74), g = { form: 'polygon', punkte: stern(46, 62) };
  const wege = [];
  for (const v of [-40, -24, -8, 8, 24, 40]) wege.push({ p: [[v, -56], [v, 56]], b: v === -8 || v === 8 ? 3.5 : 3.5 }, { p: [[-56, v], [56, v]], b: 3.5 });
  wege.push({ p: [[0, -60], [0, -12]], b: 6 }, { p: [[0, 12], [0, 60]], b: 6 }, { p: [[-60, 0], [-12, 0]], b: 6 }, { p: [[12, 0], [60, 0]], b: 6 });
  wege.push({ p: [[0, -60], [0, -90]], b: 5 }, { p: [[0, 60], [0, 90]], b: 5 });
  const platz = { x0: -12, x1: 12, z0: -12, z1: 12 };
  const frei = (x, z) => innerhalb(g, x, z, 4) && !(x > platz.x0 - 1 && x < platz.x1 + 1 && z > platz.z0 - 1 && z < platz.z1 + 1);
  const haeuser = [];
  // gleich hohe, traufständige Häuser: Zeichen der Planung
  haeuserEntlang(wege.slice(0, 16), wege, haeuser, zufall, { breit: 5, schritt: 5.2, tief: [6, 6], hoch: [7, 7, 1], erlaubt: frei, dach: 'traufe', wand: '#efe3cf', dachfarbe: F.schiefer, innen: true, abstand: 3.4 });
  return {
    grenze: g,
    flaechen: [{ form: 'polygon', punkte: graben, farbe: F.wasser }, { form: 'polygon', punkte: g.punkte, farbe: F.garten }, { form: 'rect', ...platz, farbe: F.platz }],
    wege, haeuser,
    koerper: [
      { typ: 'wall', punkte: wall, innen: g.punkte, hoehe: 5, farbe: F.erde },
      box(0, 6, -6.5, 14, 12, 6, F.stein), { typ: 'prisma', x: 0, y: 12, z: -6.5, b: 6, h: 4, t: 14, farbe: F.schiefer, winkel: Math.PI / 2 },
      box(-7, 10, -6.5, 4, 20, 4, F.stein), { typ: 'kegel', x: -7, y: 20, z: -6.5, r: 3, h: 6, seiten: 4, farbe: F.schiefer }
    ],
    mauern: [],
    etiketten: [E('Paradeplatz', 0, 3, 5, true), E('Bastion', 0, 8, -74, true), E('Wassergraben', 86, 2, 0), E('Straßengitter', -36, 9, 32), E('gleich hohe Häuser', 30, 9, -32)]
  };
}

// ---------- Frühe Neuzeit: Residenzstadt (Fächer auf das Schloss, nach dem Vorbild Karlsruhe) ----------
function residenzstadt() {
  const zufall = zufallsquelle(21);
  const T = { x: 0, z: -34 }, grad = Math.PI / 180, r0 = 40, r1 = 120, sektor = 50 * grad;
  const pol = (r, a) => [T.x + r * Math.sin(a), T.z + r * Math.cos(a)];
  const bogen = (r, von, bis, n = 20) => Array.from({ length: n + 1 }, (_, k) => pol(r, von + ((bis - von) * k) / n));
  const g = { form: 'polygon', punkte: [...bogen(r1 + 2, -sektor, sektor), ...bogen(r0 - 2, sektor, -sektor)] };
  // Länge eines Strahls bis zum Bildrand
  const bisRand = a => Math.min(132, 124 / Math.max(Math.abs(Math.sin(a)), 1e-6), Math.cos(a) > 0 ? (88 - T.z) / Math.cos(a) : (-90 - T.z) / Math.cos(a));
  const strassen = [], alleen = [];
  for (let k = 0; k < 32; k++) {
    const a = (k - 16) * 11.25 * grad;
    if (Math.abs(k - 16) <= 4) strassen.push({ p: [pol(r0, a), pol(Math.min(r1 + 6, bisRand(a)), a)], b: k === 16 ? 6 : 4 });
    else alleen.push({ p: [pol(8, a), pol(bisRand(a), a)], b: 2.2, farbe: '#d8cfb4' });
  }
  const platzwege = [-4, -3, -2, -1, 1, 2, 3, 4].map(k => ({ p: [pol(9, k * 11.25 * grad), pol(r0 - 3, k * 11.25 * grad)], b: 1.4, farbe: '#e8e0c8' }));
  const zirkel = { p: bogen(r0, -55 * grad, 55 * grad), b: 5 };
  const lange = { p: [[-124, T.z + 74], [124, T.z + 74]], b: 5 };
  const wege = [...strassen, zirkel, lange, ...alleen, ...platzwege, { p: [pol(9, 0), pol(r0 - 3, 0)], b: 4, farbe: '#e8e0c8' }];
  const frei = (x, z) => innerhalb(g, x, z, 2) && Math.hypot(x - T.x, z - T.z) > r0 + 3;
  const haeuser = [];
  // gleich hohe, traufständige Häuser entlang der Strahlen: Zeichen der Planung
  haeuserEntlang([...strassen, zirkel, lange], wege, haeuser, zufall, { breit: 5, schritt: 5.4, tief: [7, 7], hoch: [7, 7, 1], erlaubt: frei, dach: 'traufe', wand: '#efe3cf', dachfarbe: F.ziegel, innen: true, abstand: 3.6 });
  const fluegel = s => {
    const dx = s * Math.SQRT1_2, dz = Math.SQRT1_2, mx = s * 15 + dx * 13, mz = -28 + dz * 13;
    return [box(mx, 5, mz, 26, 10, 7, '#efe7d6', Math.atan2(dz, dx)), { typ: 'prisma', x: mx, y: 10, z: mz, b: 7, h: 4, t: 26, farbe: F.schiefer, winkel: Math.atan2(dx, dz) }];
  };
  return {
    grenze: g,
    flaechen: [
      { form: 'rect', x0: -130, x1: 130, z0: -95, z1: 95, farbe: '#86a372' },                         // Wald (Hardtwald)
      { form: 'polygon', punkte: g.punkte, farbe: '#d8d2c0' },                                         // Fächer: bebaute Stadt
      { form: 'polygon', punkte: [pol(4, 0), ...bogen(r0 - 2.5, -sektor, sektor)], farbe: '#b9cf9c' }, // Schlossplatz
      { form: 'rect', x0: -42, x1: 42, z0: -90, z1: -40, farbe: '#a9c98f' },                             // Schlossgarten
      ...[[-36, -8], [8, 36]].flatMap(([a, b]) => [[-84, -64], [-60, -44]].map(([c, d]) => ({ form: 'rect', x0: a, x1: b, z0: c, z1: d, farbe: '#8fb878' })))
    ],
    wege, haeuser,
    koerper: [
      { typ: 'zylinder', x: T.x, y: 14, z: T.z, r: 3.6, h: 28, farbe: F.stein, turm: true },
      { typ: 'kegel', x: T.x, y: 28, z: T.z, r: 4.2, h: 6, seiten: 12, farbe: '#6f8f7a' },
      box(0, 6, -28, 30, 12, 9, '#efe7d6'), { typ: 'prisma', x: 0, y: 12, z: -28, b: 9, h: 5, t: 30, farbe: F.schiefer, winkel: Math.PI / 2 },
      ...fluegel(1), ...fluegel(-1)
    ],
    mauern: [],
    etiketten: [E('Schloss mit Turm', 26, 14, -20, true), E('Straßen laufen auf das Schloss zu', 40, 9, 58, true), E('Schlossgarten', -26, 3, -70),
      E('Wald mit Alleen', 92, 3, -70), E('Schlossplatz', -16, 3, -6), E('gleich hohe Häuser', -64, 9, 30)]
  };
}

// ---------- Frühe Neuzeit: Planstadt um einen großen Platz (nach dem Vorbild Freudenstadt) ----------
function planstadt() {
  const zufall = zufallsquelle(23);
  const P = 42, ringe = [44, 62, 80];
  const ring = d => ({ p: [[-d, -d], [d, -d], [d, d], [-d, d], [-d, -d]], b: 4 });
  const wege = ringe.map(ring);
  wege.push({ p: [[0, -P], [0, -92]], b: 6 }, { p: [[0, P], [0, 92]], b: 6 }, { p: [[-P, 0], [-127, 0]], b: 6 }, { p: [[P, 0], [127, 0]], b: 6 });
  const g = { form: 'rect', x0: -82, z0: -82, x1: 82, z1: 82 };
  const cheb = (x, z) => Math.max(Math.abs(x), Math.abs(z));
  const frei = (x, z) => cheb(x, z) > P + 3 && cheb(x, z) < 79;
  const haeuser = [];
  // gleich große Parzellen, giebelständige Häuser in Zeilen parallel zum Platz (Mühlebrett)
  haeuserEntlang(wege.slice(0, 3), wege, haeuser, zufall, { breit: 5, schritt: 5.4, tief: [6, 6], hoch: [8, 8, 1], erlaubt: frei, dach: 'giebel', wand: '#f1e6d2', dachfarbe: F.ziegel, innen: true, abstand: 3.6 });
  const turm = (x, z) => [box(x, 12, z, 6, 24, 6, F.stein), { typ: 'kegel', x, y: 24, z, r: 4.2, h: 8, seiten: 4, farbe: F.schiefer }];
  return {
    grenze: g,
    flaechen: [
      { form: 'rect', x0: -84, x1: 84, z0: -84, z1: 84, farbe: F.garten },
      { form: 'rect', x0: -P, x1: P, z0: -P, z1: P, farbe: F.platz, platz: true },
      { form: 'rect', x0: -12, x1: 12, z0: -12, z1: 12, farbe: '#e2d6bb' }                           // geplantes Schloss
    ],
    wege, haeuser,
    koerper: [
      // Kirche als Winkelbau an einer Ecke des Platzes
      box(-37, 6, 27, 8, 12, 24, '#e8dfcc'), { typ: 'prisma', x: -37, y: 12, z: 27, b: 8, h: 5, t: 24, farbe: F.ziegel, winkel: 0 },
      box(-27, 6, 37, 24, 12, 8, '#e8dfcc'), { typ: 'prisma', x: -27, y: 12, z: 37, b: 8, h: 5, t: 24, farbe: F.ziegel, winkel: Math.PI / 2 },
      ...turm(-37, 13), ...turm(-13, 37),
      box(36, 6, -36, 12, 12, 10, '#efe7d6'), { typ: 'prisma', x: 36, y: 12, z: -36, b: 10, h: 5, t: 12, farbe: F.ziegel, winkel: Math.PI / 2 }
    ],
    mauern: [],
    etiketten: [E('sehr großer Marktplatz', -16, 3, -24, true), E('Schloss geplant, nie gebaut', 4, 3, 6), E('Kirche (Winkelbau)', -40, 14, 46),
      E('Rathaus', 36, 18, -36), E('Häuserzeilen wie ein Mühlebrett', -60, 10, -72, true), E('Achsenkreuz', 104, 3, -4)]
  };
}

// ---------- Industrialisierung ----------
function industrialisierung() {
  const zufall = zufallsquelle(13);
  const alt = { form: 'ellipse', cx: -75, cz: -10, rx: 30, rz: 24 };
  const altWege = [{ p: [[-105, -8], [-80, -12], [-46, -8]], b: 3.5 }, { p: [[-76, -34], [-78, -10], [-72, 14]], b: 3.5 }, { p: [[-98, -22], [-60, -26]], b: 2.5 }, { p: [[-96, 6], [-58, 4]], b: 2.5 }];
  const ring = { p: umriss({ form: 'ellipse', cx: -75, cz: -10, rx: 35, rz: 29 }, 48).concat([umriss({ form: 'ellipse', cx: -75, cz: -10, rx: 35, rz: 29 }, 48)[0]]), b: 7 };
  const raster = [];
  const xs = [-28, -4, 20, 44, 68, 92], zs = [-80, -56, -32, -8, 16];
  for (const x of xs) raster.push({ p: [[x, -85], [x, 30]], b: 4 });
  for (const z of zs) raster.push({ p: [[-36, z], [100, z]], b: 4 });
  const bahn = { p: [[-125, 44], [125, 44]], b: 6, farbe: '#8c8c8c' };
  const wege = [...altWege, ring, ...raster, bahn, { p: [[-40, -8], [-28, -8]], b: 4 }];
  const haeuser = [];
  haeuserEntlang(altWege, wege, haeuser, zufall, { tief: [6, 8], hoch: [5, 8.6, 1.8], erlaubt: (x, z) => innerhalb(alt, x, z, 4), wand: F.putz, dachfarbe: F.ziegel, innen: true });
  // Blockrand: geschlossene Ränder, 4–5 Geschosse, Innenhof, Hinterhaus
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const x0 = xs[i] + 2.5, x1 = xs[i + 1] - 2.5, z0 = zs[j] + 2.5, z1 = zs[j + 1] - 2.5;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, t = z1 - z0, h = 12 + Math.floor(zufall() * 2) * 2.5;
    haeuser.push({ x: cx, z: z0 + 3, breit: w, tief: 6, hoch: h, winkel: 0, dach: 'traufe', wand: F.blockrand, dachfarbe: F.dachgrau });
    haeuser.push({ x: cx, z: z1 - 3, breit: w, tief: 6, hoch: h, winkel: 0, dach: 'traufe', wand: F.blockrand, dachfarbe: F.dachgrau });
    haeuser.push({ x: x0 + 3, z: cz, breit: t - 12, tief: 6, hoch: h, winkel: Math.PI / 2, dach: 'traufe', wand: F.blockrand, dachfarbe: F.dachgrau });
    haeuser.push({ x: x1 - 3, z: cz, breit: t - 12, tief: 6, hoch: h, winkel: Math.PI / 2, dach: 'traufe', wand: F.blockrand, dachfarbe: F.dachgrau });
  }
  // Werkssiedlung südlich der Bahn
  for (let k = 0; k < 8; k++) haeuser.push({ x: -100 + k * 9, z: 66, breit: 7, tief: 6, hoch: 5, winkel: 0, dach: 'giebel', wand: '#b8775a', dachfarbe: F.backdach });
  for (let k = 0; k < 8; k++) haeuser.push({ x: -100 + k * 9, z: 80, breit: 7, tief: 6, hoch: 5, winkel: 0, dach: 'giebel', wand: '#b8775a', dachfarbe: F.backdach });
  const koerper = [
    // Bahnhof mit Halle
    box(-4, 6, 37, 26, 12, 6, F.stein), { typ: 'halbzylinder', x: -4, y: 0, z: 50, r: 7, t: 30, farbe: '#7f8c99', winkel: 0 },
    // Fabrik mit Sheddächern und Schornsteinen
    ...[0, 1, 2, 3, 4].map(k => ({ typ: 'shed', x: 30 + k * 12, y: 0, z: 70, b: 12, h: 8, t: 26, farbe: F.fabrik })),
    { typ: 'zylinder', x: 90, y: 13, z: 62, r: 2.4, h: 26, farbe: '#7a4a3a' }, { typ: 'zylinder', x: 90, y: 13, z: 78, r: 2.4, h: 26, farbe: '#7a4a3a' },
    // Kirche in der Altstadt
    box(-75, 5, -16, 16, 10, 7, F.stein), box(-84, 11, -16, 5, 22, 5, F.stein), { typ: 'kegel', x: -84, y: 22, z: -16, r: 3.6, h: 9, seiten: 4, farbe: F.schiefer }
  ];
  return {
    grenze: alt, flaechen: [{ ...alt, farbe: F.garten }, { form: 'rect', x0: -36, z0: -85, x1: 100, z1: 30, farbe: '#d7d0c3' }],
    wege, haeuser, koerper, mauern: [], baeume: umriss({ form: 'ellipse', cx: -75, cz: -10, rx: 35, rz: 29 }, 40).map(([x, z]) => [x, z]),
    etiketten: [E('Altstadt', -75, 14, -10), E('Ring (frühere Mauer)', -75, 6, 22, true), E('Blockrand mit Hinterhöfen', 32, 18, -44), E('Bahnhof', -4, 16, 40), E('Fabrik', 60, 14, 70), E('Werkssiedlung', -70, 8, 74)]
  };
}

// ---------- 20. Jahrhundert ----------
function jh20() {
  const zufall = zufallsquelle(17);
  const wege = [{ p: [[0, -50], [0, 90]], b: 14 }, { p: [[-125, -50], [125, -50]], b: 6 }, { p: [[-110, 20], [110, 20]], b: 6 }];
  const haeuser = [];
  const komplex = (x0, z0) => {
    const w = 80, t = 50;
    haeuser.push({ x: x0 + w / 2, z: z0 + 3, breit: w, tief: 6, hoch: 11, winkel: 0, dach: 'flach', wand: F.beton, dachfarbe: '#b9b2a6' });
    haeuser.push({ x: x0 + w / 2, z: z0 + t - 3, breit: w, tief: 6, hoch: 11, winkel: 0, dach: 'flach', wand: F.beton, dachfarbe: '#b9b2a6' });
    haeuser.push({ x: x0 + 3, z: z0 + t / 2, breit: t - 16, tief: 6, hoch: 11, winkel: Math.PI / 2, dach: 'flach', wand: F.beton, dachfarbe: '#b9b2a6' });
    haeuser.push({ x: x0 + w - 3, z: z0 + t / 2, breit: t - 16, tief: 6, hoch: 11, winkel: Math.PI / 2, dach: 'flach', wand: F.beton, dachfarbe: '#b9b2a6' });
    haeuser.push({ x: x0 + w / 2, z: z0 + t / 2, breit: 18, tief: 10, hoch: 4, winkel: 0, dach: 'flach', wand: '#f2d27a', dachfarbe: '#b9b2a6' });   // Kita/Schule
  };
  komplex(-100, -40); komplex(16, -40); komplex(-100, 28); komplex(16, 28);
  // Ergänzung, damit die Prüfung „genug Häuser“ einen Sinn hat: Reihen von Wohnzeilen am Rand
  for (let k = 0; k < 6; k++) haeuser.push({ x: -100 + k * 16, z: 84, breit: 12, tief: 5, hoch: 8, winkel: 0, dach: 'flach', wand: F.beton, dachfarbe: '#b9b2a6' });
  for (let k = 0; k < 6; k++) haeuser.push({ x: 20 + k * 16, z: 84, breit: 12, tief: 5, hoch: 8, winkel: 0, dach: 'flach', wand: F.beton, dachfarbe: '#b9b2a6' });
  const koerper = [
    box(0, 7, -64, 40, 14, 12, '#e8e0d0'), box(0, 16, -64, 10, 4, 6, '#e8e0d0'),
    // Hüttenwerk im Norden
    { typ: 'zylinder', x: -70, y: 14, z: -76, r: 5, h: 28, farbe: '#6f6f6f' }, { typ: 'zylinder', x: -52, y: 14, z: -76, r: 5, h: 28, farbe: '#6f6f6f' },
    box(70, 6, -74, 60, 12, 16, F.fabrik)
  ];
  return {
    grenze: { form: 'rect', x0: -125, z0: -90, x1: 125, z1: 90 },
    flaechen: [{ form: 'rect', x0: -100, z0: -40, x1: -20, z1: 10, farbe: F.gruen }, { form: 'rect', x0: 16, z0: -40, x1: 96, z1: 10, farbe: F.gruen }, { form: 'rect', x0: -100, z0: 28, x1: -20, z1: 78, farbe: F.gruen }, { form: 'rect', x0: 16, z0: 28, x1: 96, z1: 78, farbe: F.gruen }, { form: 'rect', x0: -24, z0: -58, x1: 24, z1: -44, farbe: F.platz }],
    wege, haeuser: haeuser.map(h => ({ ...h, x: h.x, z: h.z })), koerper, mauern: [],
    baeume: Array.from({ length: 14 }, (_, k) => [[-9, -40 + k * 9], [9, -40 + k * 9]]).flat(),
    etiketten: [E('Magistrale', 0, 4, 60, true), E('zentraler Platz', 0, 20, -64), E('Wohnkomplex', -60, 16, -40), E('begrünter Innenhof', -60, 3, -15), E('Schule/Kita', 56, 8, -15), E('Hüttenwerk', -60, 32, -76)]
  };
}

export const FORMMODELLE = { festungsstadt, residenzstadt, planstadt };
export const MODELLE = { roemerzeit, fruehmittelalter, hochmittelalter, spaetmittelalter, fruehe_neuzeit: festungsstadt, industrialisierung, jh20 };
