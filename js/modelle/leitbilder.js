// Idealtypische 3D-Modelle der städtebaulichen Leitbilder (eigene, stark vereinfachte Darstellungen).
// Format wie die Epochenmodelle; Koordinaten x nach Osten, z nach Süden, Ausschnitt etwa ±125 × ±90.
import { zufallsquelle, abstandZuLinie } from './werkzeug.js';

const F = {
  gruen: '#a8c98f', feld: '#d6dcb8', wald: '#86a372', wasser: '#8fbbe0', platz: '#efe6d2', weg: '#efe7d6', strasse: '#cfc8b8',
  autobahn: '#bdb7aa', bahn: '#8d8f94', putz: '#f1e6d2', ziegel: '#a44a2c', beton: '#e4e1da', flach: '#b7b1a6', industrie: '#9a8f84',
  glas: '#8fa9bf', block: '#e6dac4', grau: '#7c7c7c', sport: '#c9a77a', gelb: '#e9c46a'
};
const r1 = v => Math.round(v * 10) / 10;
const E = (text, x, y, z, rot = false) => ({ text, x, y, z, rot });
const box = (x, y, z, b, h, t, farbe, winkel = 0) => ({ typ: 'box', x, y, z, b, h, t, farbe, winkel });
const haus = (x, z, breit, tief, hoch, winkel = 0, dach = 'giebel', wand = F.putz, dachfarbe = F.ziegel) =>
  ({ x: r1(x), z: r1(z), breit, tief, hoch, winkel: r1(winkel * 100) / 100, dach, wand, dachfarbe });
const kreisPunkte = (cx, cz, r, n = 40, von = 0, bis = 2 * Math.PI) => Array.from({ length: n + 1 }, (_, i) => {
  const a = von + ((bis - von) * i) / n; return [r1(cx + r * Math.cos(a)), r1(cz + r * Math.sin(a))];
});
const frei = (wege, x, z, rand = 0.5) => wege.every(w => abstandZuLinie(x, z, w.p) >= w.b / 2 + rand);
const leer = () => ({ grenze: null, flaechen: [], wege: [], haeuser: [], koerper: [], mauern: [], baeume: [], etiketten: [] });

// ---------- Gartenstadt (Howard 1898) ----------
function gartenstadt() {
  const m = leer(), zufall = zufallsquelle(101);
  const staedte = [[-82, -52], [82, -52], [-82, 52], [82, 52]];
  m.flaechen.push({ form: 'rect', x0: -125, x1: 125, z0: -90, z1: 90, farbe: F.feld });
  m.flaechen.push({ form: 'kreis', cx: 0, cz: 0, r: 52, farbe: F.wald, gruenguertel: true });
  m.flaechen.push({ form: 'kreis', cx: 0, cz: 0, r: 30, farbe: F.platz });
  // Kernstadt: dichte Bebauung zwischen Hauptstraßen
  const kern = [{ p: [[-30, 0], [30, 0]], b: 2.4 }, { p: [[0, -30], [0, 30]], b: 2.4 }];
  m.wege.push(...kern);
  for (let x = -27; x <= 27; x += 3.4) for (let z = -27; z <= 27; z += 3.4) {
    if (Math.hypot(x, z) > 27 || !frei(kern, x, z, 1.8)) continue;
    m.haeuser.push(haus(x, z, 2.8, 2.8, 3 + Math.round(zufall() * 4), 0, 'flach', F.block, F.grau));
  }
  // Gartenstädte: Kleinhäuser mit Gärten um einen Park, eigene Fabrik, Bahn zur Kernstadt und zu den Nachbarn
  for (const [cx, cz] of staedte) {
    m.flaechen.push({ form: 'kreis', cx, cz, r: 22, farbe: F.gruen });
    m.flaechen.push({ form: 'kreis', cx, cz, r: 5, farbe: '#8cc56e' });
    const ring = { p: kreisPunkte(cx, cz, 10, 36), b: 1.4 };
    m.wege.push(ring);
    for (const [r, n] of [[6.6, 10], [13.6, 20], [18, 24]]) for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI + r * 0.1, x = cx + r * Math.cos(a), z = cz + r * Math.sin(a);
      if (Math.abs(z) > 88 || Math.abs(x) > 123) continue;
      m.haeuser.push(haus(x, z, 2.4, 2.8, 2.6, -a + Math.PI / 2));
    }
    m.koerper.push({ typ: 'shed', x: cx + Math.sign(cx) * 30, y: 0, z: cz, b: 8, h: 3, t: 7, farbe: F.industrie });
    m.wege.push({ p: [[r1(cx * 0.72), r1(cz * 0.72)], [r1(cx * 0.4), r1(cz * 0.4)]], b: 1.2, farbe: F.bahn, bahn: true });
  }
  m.wege.push({ p: [[-58, -52], [58, -52]], b: 1.2, farbe: F.bahn, bahn: true }, { p: [[-58, 52], [58, 52]], b: 1.2, farbe: F.bahn, bahn: true },
    { p: [[-82, -28], [-82, 28]], b: 1.2, farbe: F.bahn, bahn: true }, { p: [[82, -28], [82, 28]], b: 1.2, farbe: F.bahn, bahn: true });
  m.etiketten.push(E('Kernstadt', 0, 10, -8), E('Grüngürtel', 0, 2, -42, true), E('Gartenstadt', -82, 4, -52, true), E('Kleinhäuser mit Gärten', 82, 4, 52),
    E('eigene Arbeitsplätze', 112, 5, -52), E('Bahnverbindung', 0, 2, 54, true));
  return m;
}

// ---------- Charta von Athen (1933): Funktionstrennung ----------
function charta_athen() {
  const m = leer(), zufall = zufallsquelle(102);
  const zonen = [
    { funktion: 'wohnen', x0: -120, x1: -10, z0: -85, z1: -10, farbe: '#d9e8cf' },
    { funktion: 'arbeiten', x0: 10, x1: 120, z0: -85, z1: -10, farbe: '#d8d2c8' },
    { funktion: 'freizeit', x0: -120, x1: -10, z0: 10, z1: 85, farbe: F.gruen },
    { funktion: 'verkehr', x0: -125, x1: 125, z0: -6, z1: 6, farbe: F.autobahn }
  ];
  m.flaechen.push(...zonen.map(({ funktion, x0, x1, z0, z1, farbe }) => ({ form: 'rect', x0, x1, z0, z1, farbe, funktion })));
  m.flaechen.push({ form: 'rect', x0: -4, x1: 4, z0: -90, z1: 90, farbe: F.autobahn, funktion: 'verkehr' });
  m.wege.push({ p: [[-125, 0], [125, 0]], b: 9, farbe: F.autobahn }, { p: [[0, -90], [0, 90]], b: 7, farbe: F.autobahn });
  // Wohnen: Zeilenbauten in Nord-Süd-Richtung
  for (let x = -110; x <= -22; x += 12) for (const z of [-70, -42]) m.haeuser.push(haus(x, z, 22, 4, 8, Math.PI / 2, 'flach', F.beton, F.flach));
  // Arbeiten: Hallen und Bürohäuser
  for (const [x, z] of [[30, -70], [55, -70], [80, -70], [105, -70]]) m.koerper.push({ typ: 'shed', x, y: 0, z, b: 18, h: 5, t: 16, farbe: F.industrie });
  for (const x of [25, 50, 75, 100]) m.haeuser.push(haus(x, -32, 14, 8, 10 + Math.round(zufall() * 6), 0, 'flach', F.glas, F.flach));
  // Freizeit: Sportplätze, Park
  m.flaechen.push({ form: 'rect', x0: -110, x1: -70, z0: 25, z1: 50, farbe: F.sport }, { form: 'rect', x0: -60, x1: -25, z0: 25, z1: 50, farbe: '#7fb069' });
  for (let i = 0; i < 18; i++) m.baeume.push([r1(-115 + zufall() * 95), r1(58 + zufall() * 25)]);
  // östlich unten: weitere Wohnzeilen jenseits der Autobahn
  for (let x = 22; x <= 110; x += 12) m.haeuser.push(haus(x, 40, 22, 4, 8, Math.PI / 2, 'flach', F.beton, F.flach));
  m.flaechen.push({ form: 'rect', x0: 10, x1: 120, z0: 10, z1: 85, farbe: '#d9e8cf', funktion: 'wohnen' });
  m.etiketten.push(E('Wohnen', -66, 12, -56, true), E('Arbeiten', 66, 12, -56, true), E('Freizeit', -66, 3, 66, true), E('Verkehr', 60, 2, 0, true),
    E('Wohnen', 66, 12, 40, true));
  return m;
}

// ---------- Gegliederte und aufgelockerte Stadt (nach dem Vorbild Sennestadt) ----------
function gegliedert_aufgelockert() {
  const m = leer(), zufall = zufallsquelle(103);
  m.flaechen.push({ form: 'rect', x0: -125, x1: 125, z0: -90, z1: 90, farbe: F.gruen });
  // Haupt-Verkehrsstraße am Rand, Wohnstraßen geschwungen mit Sackgassen
  const haupt = { p: [[-125, 70], [-60, 78], [0, 80], [60, 78], [125, 70]], b: 4, farbe: F.strasse };
  m.wege.push(haupt);
  const einheiten = [[-72, 0], [0, -8], [72, 0]];
  for (const [cx, cz] of einheiten) {
    const bogen = kreisPunkte(cx, cz + 30, 34, 14, Math.PI * 1.15, Math.PI * 1.85);
    const strasse = { p: bogen, b: 2.2, farbe: F.strasse };
    m.wege.push(strasse, { p: [bogen[7], [bogen[7][0], 74]], b: 2.2, farbe: F.strasse });
    // Sackgassen
    for (const i of [3, 11]) m.wege.push({ p: [bogen[i], [r1(bogen[i][0] + (bogen[i][0] - cx) * 0.25), r1(bogen[i][1] - 14)]], b: 1.6, farbe: F.strasse });
    // Zeilenbauten, leicht gedreht, mit viel Grün dazwischen
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * (1.2 + k * 0.075), r = 22 + (k % 2) * 6;
      const x = cx + r * Math.cos(a), z = cz + 30 + r * Math.sin(a);
      if (frei(m.wege, x, z, 3)) m.haeuser.push(haus(x, z, 10, 3.2, 5, -a + Math.PI / 2, 'traufe', F.beton, F.ziegel));
    }
    for (let k = 0; k < 8; k++) {
      const a = Math.PI * (1.18 + k * 0.09), r = 42;
      const x = cx + r * Math.cos(a), z = cz + 30 + r * Math.sin(a);
      if (Math.abs(z) < 88 && frei(m.wege, x, z, 2.5)) m.haeuser.push(haus(x, z, 4, 4, 3, -a, 'giebel'));
    }
    // Mitte der Nachbarschaft: Schule und Kirche
    m.koerper.push(box(cx, 1.5, cz + 18, 10, 3, 6, '#f2d27a'), box(cx + 9, 3, cz + 14, 3, 6, 3, '#d8cfbe'));
    m.flaechen.push({ form: 'kreis', cx, cz: cz + 30, r: 6, farbe: '#8cc56e' });
  }
  // Fußwege getrennt vom Autoverkehr (überlagert, nur Darstellung)
  m.wege.push({ p: [[-72, 30], [-36, 42], [0, 22], [36, 42], [72, 30]], b: 0.9, farbe: F.gelb, ueberlagert: true });
  for (let i = 0; i < 24; i++) m.baeume.push([r1(-120 + zufall() * 240), r1(48 + zufall() * 18)]);
  m.etiketten.push(E('Nachbarschaft mit Schule und Kirche', -72, 7, 18, true), E('Zeilenbauten im Grün', 0, 8, -22), E('geschwungene Wohnstraße, Sackgassen', 72, 3, -12),
    E('Hauptverkehrsstraße am Rand', 60, 2, 78), E('Fußwege getrennt', 36, 2, 40, true));
  return m;
}

// ---------- Autogerechte Stadt ----------
function autogerecht() {
  const m = leer(), zufall = zufallsquelle(104);
  m.flaechen.push({ form: 'rect', x0: -125, x1: 125, z0: -90, z1: 90, farbe: '#e4dccb' });
  const schneise = { p: [[6, -90], [6, 90]], b: 14, farbe: F.autobahn };
  const quer = { p: [[-125, 30], [125, 30]], b: 10, farbe: F.autobahn };
  m.wege.push(schneise, quer);
  // Kreuzungsbauwerk: Rampen als Bögen (überlagert)
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) m.wege.push({ p: kreisPunkte(6 + sx * 16, 30 + sz * 16, 12, 10, sz > 0 ? (sx > 0 ? Math.PI : 1.5 * Math.PI) : (sx > 0 ? 0.5 * Math.PI : 0), sz > 0 ? (sx > 0 ? 1.5 * Math.PI : 2 * Math.PI) : (sx > 0 ? Math.PI : 0.5 * Math.PI)), b: 3, farbe: F.autobahn, ueberlagert: true });
  m.koerper.push(box(6, 0.8, -40, 18, 1.6, 6, '#9b9488'));                                  // Tunnelportal
  // alte, kleinteilige Bebauung beidseits der Schneise (angeschnitten)
  const gassen = [{ p: [[-125, -50], [-14, -50]], b: 2 }, { p: [[26, -50], [125, -50]], b: 2 }, { p: [[-60, -90], [-60, 18]], b: 2 }, { p: [[70, -90], [70, 18]], b: 2 }];
  m.wege.push(...gassen.map(w => ({ ...w, farbe: F.weg })));
  for (let x = -120; x <= 120; x += 4.2) for (let z = -86; z <= 86; z += 4.6) {
    if (!frei(m.wege, x, z, 2.2) || Math.abs(z - 30) < 32 && Math.abs(x - 6) < 32) continue;
    if (zufall() < 0.78) m.haeuser.push(haus(x, z, 3.6, 4, 3 + Math.round(zufall() * 3), 0, 'giebel', '#ece3d2'));
  }
  // Parkhäuser
  for (const [x, z] of [[-30, -20], [44, -20], [-40, 60]]) {
    m.koerper.push(box(x, 0.1, z, 14, 0.2, 10, '#555'));
    for (let s = 0; s < 4; s++) m.koerper.push(box(x, 1.2 + s * 2, z, 14, 0.5, 10, '#b8b2a6'));
  }
  m.etiketten.push(E('breite Schneise durch die Altstadt', 6, 3, -70, true), E('Kreuzungsbauwerk', 30, 4, 48, true), E('Parkhaus', -30, 10, -20),
    E('Tunnel', 6, 3, -40), E('alte Bebauung angeschnitten', -90, 6, -70));
  return m;
}

// ---------- Urbanität durch Dichte: Großwohnsiedlung ----------
function urbanitaet_dichte() {
  const m = leer(), zufall = zufallsquelle(105);
  m.flaechen.push({ form: 'rect', x0: -125, x1: 125, z0: -90, z1: 90, farbe: F.gruen });
  m.flaechen.push({ form: 'rect', x0: -20, x1: 20, z0: -12, z1: 12, farbe: F.platz });
  m.wege.push({ p: [[-125, 60], [125, 60]], b: 5, farbe: F.strasse }, { p: [[-125, -66], [125, -66]], b: 2, farbe: F.bahn, bahn: true },
    { p: [[-100, 60], [-100, -40], [100, -40], [100, 60]], b: 3, farbe: F.strasse });
  // Zentrum: Einkaufszentrum mit S-Bahn-Haltestelle
  m.koerper.push(box(0, 2.5, 0, 34, 5, 18, '#d9cdb8'), box(0, 0.8, -66, 20, 1.6, 6, '#8d8f94'));
  // Hochhäuser (bis 24 Geschosse ≈ 36 Einheiten) und Scheibenhochhäuser, Höhe nimmt zur Mitte zu
  for (const [x, z, h] of [[-40, -22, 36], [40, -22, 34], [-40, 26, 30], [40, 26, 36], [0, -30, 28], [0, 32, 26], [-55, 0, 24], [55, 0, 24], [-20, -30, 20], [20, -30, 22], [-20, 30, 20], [20, 30, 22]]) m.haeuser.push(haus(x, z, 9, 9, h, 0, 'flach', F.beton, F.flach));
  for (const [x, z] of [[-75, -20], [75, -20], [-75, 25], [75, 25]]) m.haeuser.push(haus(x, z, 30, 6, 18 + Math.round(zufall() * 6), Math.PI / 2, 'flach', F.beton, F.flach));
  for (const x of [-60, -20, 20, 60]) m.haeuser.push(haus(x, 48, 24, 5, 12, 0, 'flach', F.beton, F.flach));
  // Parkplätze
  for (const [x, z] of [[-60, -52], [60, -52]]) m.flaechen.push({ form: 'rect', x0: x - 14, x1: x + 14, z0: z - 6, z1: z + 6, farbe: '#a9a59c' });
  m.wege.push({ p: [[-30, 12], [-30, 40], [30, 40], [30, 12]], b: 1, farbe: F.gelb, ueberlagert: true });
  for (let i = 0; i < 20; i++) m.baeume.push([r1(-115 + zufall() * 230), r1(-85 + zufall() * 15)]);
  m.etiketten.push(E('Hochhäuser bis 24 Geschosse', -40, 40, -22, true), E('Einkaufszentrum', 0, 7, 0, true), E('S-Bahn-Haltestelle', 0, 3, -66),
    E('Scheibenhochhaus', 75, 26, 25), E('Parkplätze', 60, 2, -52), E('getrennte Fußwege', 0, 2, 40));
  return m;
}

// ---------- Behutsamer Stadtumbau (Stufe 1) und ökologische Stadterneuerung (Stufe 2) ----------
function behutsam_oekologisch(stufe = 1) {
  const m = leer(), zufall = zufallsquelle(106);
  m.flaechen.push({ form: 'rect', x0: -125, x1: 125, z0: -90, z1: 90, farbe: F.strasse });
  const bloecke = [[-62, -42], [0, -42], [62, -42], [-62, 42], [0, 42], [62, 42]];
  const farben = ['#efe0c9', '#e8d3b8', '#f1e8d8', '#e2c9a6', '#eadbd0', '#f3ecd9'];
  for (const [cx, cz] of bloecke) {
    m.flaechen.push({ form: 'rect', x0: cx - 26, x1: cx + 26, z0: cz - 32, z1: cz + 32, farbe: '#d9d1bf' });
    // Hof: Stufe 1 gepflastert mit Hinterhaus/Garagen, Stufe 2 begrünt
    if (stufe === 1) m.koerper.push(box(cx, 1, cz, 12, 2, 8, '#bdb4a3'));
    else { m.flaechen.push({ form: 'rect', x0: cx - 18, x1: cx + 18, z0: cz - 24, z1: cz + 24, farbe: '#8cc56e', gruen: true }); for (let i = 0; i < 4; i++) m.baeume.push([r1(cx - 12 + i * 8), r1(cz + (i % 2 ? 8 : -8))]); }
    // Blockrand aus einzelnen Häusern (Parzellen), saniert; Baulücken in Stufe 1 neu geschlossen (helle Farbe)
    const seiten = [[cx, cz - 29, 0], [cx, cz + 29, 0], [cx - 23, cz, Math.PI / 2], [cx + 23, cz, Math.PI / 2]];
    seiten.forEach(([sx, sz, w], si) => {
      const laenge = w ? 50 : 52, n = Math.floor(laenge / 6.5);
      for (let i = 0; i < n; i++) {
        const t = -laenge / 2 + 3.25 + i * 6.5, x = w ? sx : sx + t, z = w ? sz + t : sz;
        const luecke = (i + si * 3 + cx) % 9 === 0;
        const farbe = luecke ? '#ffffff' : farben[(i + si) % farben.length];
        const gruendach = stufe === 2 && (i + si) % 4 === 0;
        m.haeuser.push(haus(x, z, 6.2, 6, 10 + ((i * 7 + si) % 3) * 1.5, w, gruendach ? 'flach' : 'traufe', farbe, gruendach ? '#7fb069' : '#8a5a44'));
      }
    });
  }
  // Straßen zwischen den Blöcken
  m.wege.push({ p: [[-125, 0], [125, 0]], b: 14, farbe: stufe === 2 ? '#e9dcc0' : F.strasse }, { p: [[-31, -90], [-31, 90]], b: 6, farbe: F.strasse }, { p: [[31, -90], [31, 90]], b: 6, farbe: F.strasse });
  if (stufe === 2) {
    for (let x = -115; x <= 115; x += 12) m.baeume.push([x, -4], [x + 6, 4]);
    m.flaechen.push({ form: 'rect', x0: -125, x1: 125, z0: -2, z1: 2, farbe: '#a8c98f', gruen: true });
  } else {
    for (let x = -110; x <= 110; x += 9) m.koerper.push(box(x, 0.6, -4.5 + (zufall() < 0.5 ? 0 : 9), 4, 1.2, 2, ['#b3413b', '#3b5b8a', '#d0d0d0', '#2f2f2f'][Math.floor(zufall() * 4)]));
  }
  m.etiketten.push(...(stufe === 1
    ? [E('Altbauten saniert statt abgerissen', -62, 14, -71, true), E('Baulücke geschlossen', 62, 14, -71), E('Hof noch gepflastert', 0, 4, -42), E('Straße für Autos', 80, 2, 0)]
    : [E('begrünter Innenhof', 0, 4, -42, true), E('Dachbegrünung', -62, 14, -71), E('verkehrsberuhigte Straße mit Bäumen', 70, 4, 0, true), E('Spielfläche statt Parkplatz', -70, 3, 0)]));
  return m;
}

// ---------- Nachhaltige Stadtentwicklung: Hafenquartier ----------
function nachhaltig() {
  const m = leer(), zufall = zufallsquelle(107);
  m.flaechen.push({ form: 'rect', x0: -125, x1: 125, z0: -90, z1: 90, farbe: '#e4dccb' });
  m.flaechen.push({ form: 'rect', x0: 70, x1: 125, z0: -90, z1: 90, farbe: F.wasser });                 // Fluss
  m.flaechen.push({ form: 'rect', x0: 20, x1: 44, z0: -70, z1: 70, farbe: F.wasser });                  // altes Hafenbecken
  m.flaechen.push({ form: 'rect', x0: -60, x1: -30, z0: 40, z1: 80, farbe: F.gruen });                   // Park
  m.wege.push({ p: [[-125, -80], [125, -80]], b: 3, farbe: F.bahn, bahn: true }, { p: [[0, -90], [0, 90]], b: 4, farbe: F.strasse },
    { p: [[47, -70], [47, 70]], b: 2, farbe: F.weg }, { p: [[67, -90], [67, 90]], b: 3, farbe: '#d9cbb0' });
  // umgenutzte Speicher am Becken (Flächenrecycling)
  for (const z of [-50, -20, 10, 40]) m.haeuser.push(haus(54, z, 8, 18, 9, Math.PI / 2, 'traufe', '#b5704a', '#7a3e2a'));
  // Kranhaus-artige Bauten
  for (const z of [-60, 0, 60]) m.koerper.push(box(62, 7, z, 3, 14, 3, F.glas), box(62, 14.6, z, 3.4, 2, 14, F.glas));
  // gemischte, dichte Blöcke: Läden im Erdgeschoss, darüber Wohnen und Büros
  for (const x of [-100, -76, -52, -28]) for (const z of [-55, -25, 5, 35]) {
    if (x >= -60 && x <= -30 && z >= 35) continue;
    m.haeuser.push(haus(x + 2, z, 18, 22, 12 + Math.round(zufall() * 4), 0, 'flach', ['#e7d6c3', '#d9e0e6', '#e8e1cf'][Math.floor(zufall() * 3)], '#8cc56e'));
    m.koerper.push(box(x + 2, 1, z, 18.4, 2, 22.4, '#e9c46a'));
  }
  m.koerper.push(box(0, 1, -80, 10, 2, 5, '#8d8f94'));
  for (let i = 0; i < 14; i++) m.baeume.push([r1(-58 + zufall() * 26), r1(42 + zufall() * 36)]);
  m.etiketten.push(E('alter Hafen: Flächenrecycling', 32, 3, 0, true), E('umgenutzter Speicher', 54, 11, -50), E('Läden unten, Wohnen und Arbeiten oben', -64, 18, -25, true),
    E('kompakt und dicht', -76, 18, 5), E('Bahn-Haltestelle', 0, 4, -80, true), E('Park', -45, 3, 60), E('Uferpromenade', 67, 2, 80));
  return m;
}

export const LEITBILD_MODELLE = { gartenstadt, charta_athen, gegliedert_aufgelockert, autogerecht, urbanitaet_dichte, behutsam_oekologisch, nachhaltig };
