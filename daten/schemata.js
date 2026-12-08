// Grundriss-Schemata der Entstehungsepochen: eigene, idealtypische Zeichnungen im Schwarzplan-Stil.
// Prinzip: Die Fläche innerhalb der Stadtgrenze ist schwarz (Bebauung); Straßen und Plätze werden weiß
// herausgeschnitten. Alles wird auf die Stadtgrenze zugeschnitten (clipPath), damit nichts übersteht.
// Jede Zeichnung bekommt eigene IDs, weil mehrere SVGs auf einer Seite stehen.

const W = 240, H = 170;
const BG = '#ffffff', BAU = '#1d1d1d', WEG = '#ffffff', MAUER = '#8a8a8a', AKZENT = '#c0392b', GRUEN = '#9cc58a', WASSER = '#9cc3e6';

const svg = (id, inhalt, titel) =>
  `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${titel}">` +
  `<rect width="${W}" height="${H}" fill="${BG}"/>${inhalt}</svg>`;
const txt = (x, y, t, farbe = '#444', groesse = 9, anker = 'middle') =>
  `<text x="${x}" y="${y}" font-size="${groesse}" font-family="system-ui,sans-serif" text-anchor="${anker}" fill="${farbe}" paint-order="stroke" stroke="#fff" stroke-width="3">${t}</text>`;
const linie = (punkte, breite, farbe = WEG) =>
  `<polyline points="${punkte.map(p => p.join(',')).join(' ')}" fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="square" stroke-linejoin="round"/>`;

// Bebauung innerhalb einer Form, Straßen herausgeschnitten
function stadt(id, form, wege, extra = '') {
  return `<defs><clipPath id="${id}-c">${form}</clipPath></defs>` +
    `<g clip-path="url(#${id}-c)"><rect width="${W}" height="${H}" fill="${BAU}"/>${wege}${extra}</g>`;
}

// ---------- Römerzeit: Rechteck, Schachbrett, cardo und decumanus, Forum ----------
function roemerzeit() {
  const id = 'sr';
  const x0 = 50, y0 = 22, x1 = 190, y1 = 142, cx = 120, cy = 82;
  const form = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`;
  let wege = '';
  for (let x = x0 + 17.5; x < x1; x += 17.5) wege += linie([[x, y0], [x, y1]], 3);
  for (let y = y0 + 15; y < y1; y += 15) wege += linie([[x0, y], [x1, y]], 3);
  wege += linie([[cx, y0 - 5], [cx, y1 + 5]], 8) + linie([[x0 - 5, cy], [x1 + 5, cy]], 8);
  wege += `<rect x="${cx + 4}" y="${cy - 28.5}" width="31.5" height="24.5" fill="${WEG}"/>`;
  const mauer = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="${MAUER}" stroke-width="3"/>`;
  return svg(id, stadt(id, form, wege) + mauer +
    txt(cx + 20, cy - 9, 'Forum', AKZENT) +
    txt(cx, 14, 'cardo') + txt(214, cy + 3, 'decu-') + txt(214, cy + 13, 'manus') +
    txt(W / 2, 162, 'Rechteckiger Umriss, Schachbrett, zwei Hauptachsen'), 'Schema Römerzeit');
}

// ---------- Frühmittelalter: Domburg als Keimzelle, Marktsiedlung davor ----------
function fruehmittelalter() {
  const id = 'sf';
  const bx = 95, by = 78, r = 36;
  const domburg = `<circle cx="${bx}" cy="${by}" r="${r}"/>`;
  // innerhalb der Domburg: wenige Gebäude um den Dom, viel Freifläche
  const innen = `<g clip-path="url(#${id}-c)"><rect width="${W}" height="${H}" fill="#f2f2f2"/>` +
    // Dom: Langhaus, Querhaus, Chor
    `<rect x="${bx - 22}" y="${by - 6}" width="40" height="12" fill="${BAU}"/>` +
    `<rect x="${bx + 4}" y="${by - 15}" width="9" height="30" fill="${BAU}"/>` +
    `<circle cx="${bx + 18}" cy="${by}" r="6" fill="${BAU}"/>` +
    [[bx - 24, by - 26, 14, 8], [bx - 4, by - 30, 12, 8], [bx + 14, by - 24, 10, 8], [bx - 26, by + 16, 12, 8], [bx - 6, by + 20, 14, 8], [bx + 16, by + 16, 9, 9]]
      .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${BAU}"/>`).join('') +
    `</g>`;
  const ring = `<circle cx="${bx}" cy="${by}" r="${r}" fill="none" stroke="${MAUER}" stroke-width="4"/>`;
  // Fernstraße und Marktsiedlung östlich vor der Domburg
  const strasse = linie([[0, 120], [60, 112]], 6, '#d0d0d0') + linie([[131, 78], [235, 70]], 6, '#d0d0d0') + linie([[95, 114], [95, 170]], 6, '#d0d0d0');
  const markt = [[140, 58, 9, 8], [152, 56, 10, 9], [165, 55, 8, 9], [176, 54, 10, 8], [190, 53, 9, 8], [142, 84, 10, 8], [155, 83, 9, 9], [167, 82, 10, 8], [180, 81, 8, 9], [193, 80, 10, 8], [204, 52, 8, 8], [206, 79, 8, 8]]
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${BAU}"/>`).join('');
  return svg(id, `<defs><clipPath id="${id}-c">${domburg}</clipPath></defs>` + strasse + innen + ring + markt +
    txt(bx, by - r - 6, 'Domburg') + txt(bx - 2, by + r + 12, 'Dom im Zentrum', '#444', 8) +
    txt(178, 44, 'Marktsiedlung') + txt(200, 100, 'Fernstraße') +
    txt(W / 2, 162, 'Ummauerter Dombezirk, davor Händler und Handwerker'), 'Schema Frühmittelalter');
}

// ---------- Hochmittelalter: ovale Mauer, Markt im Zentrum, gekrümmte Gassen ----------
function hochmittelalter() {
  const id = 'sh';
  const cx = 120, cy = 80, rx = 98, ry = 62;
  const form = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
  const haupt = [
    [[22, 82], [60, 80], [95, 76], [108, 74]],            // West-Tor zum Markt
    [[218, 76], [180, 74], [148, 76], [134, 76]],         // Ost-Tor zum Markt
    [[122, 18], [118, 40], [116, 62]],                     // Nord-Tor
    [[124, 142], [126, 118], [124, 92]]                    // Süd-Tor
  ].map(p => linie(p, 6)).join('');
  const gassen = [
    [[40, 60], [70, 56], [100, 50], [140, 48], [175, 52], [200, 60]],
    [[45, 104], [80, 106], [110, 108], [150, 110], [190, 102]],
    [[70, 30], [72, 55], [70, 80], [74, 110], [80, 132]],
    [[170, 32], [166, 55], [168, 85], [162, 112], [158, 135]],
    [[95, 28], [98, 50]], [[145, 30], [142, 50]], [[95, 108], [92, 136]], [[140, 110], [145, 138]],
    [[30, 70], [55, 66]], [[188, 92], [214, 94]]
  ].map(p => linie(p, 2.5)).join('');
  const markt = `<rect x="104" y="64" width="34" height="24" fill="${WEG}"/>`;
  const kirche = `<rect x="128" y="94" width="24" height="10" fill="#8c8c8c"/><rect x="146" y="91" width="9" height="16" fill="#8c8c8c"/>`;
  const mauer = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${MAUER}" stroke-width="4"/>`;
  const tore = [[22, 82], [218, 76], [122, 18], [124, 142]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${AKZENT}"/>`).join('');
  return svg(id, stadt(id, form, haupt + gassen + markt, kirche) + mauer + tore +
    txt(121, 80, 'Markt', AKZENT) + txt(176, 128, 'Kirche') + txt(22, 72, 'Tor', AKZENT) +
    txt(W / 2, 162, 'Ovale Mauer, Hauptstraßen von den Toren zum Markt'), 'Schema Hochmittelalter');
}

// ---------- Spätmittelalter: Gründungsstadt mit Gitter und großem Markt ----------
function spaetmittelalter() {
  const id = 'ss';
  const x0 = 40, y0 = 18, x1 = 200, y1 = 142;
  const form = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="34"/>`;
  let wege = '';
  for (const x of [72, 98, 142, 168]) wege += linie([[x, y0], [x, y1]], 4);
  for (const y of [44, 62, 98, 116]) wege += linie([[x0, y], [x1, y]], 4);
  wege += `<rect x="98" y="62" width="44" height="36" fill="${WEG}"/>`;            // großer Markt
  const rathaus = `<rect x="113" y="74" width="14" height="10" fill="#555"/>`;
  const kirche = `<rect x="148" y="66" width="18" height="8" fill="#8c8c8c"/><rect x="161" y="63" width="6" height="14" fill="#8c8c8c"/>`;
  const mauer = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="34" fill="none" stroke="${MAUER}" stroke-width="4"/>`;
  return svg(id, stadt(id, form, wege, rathaus + kirche) + mauer +
    txt(120, 94, 'Markt', AKZENT) + txt(120, 72, 'Rathaus', '#444', 7) +
    txt(W / 2, 162, 'Regelmäßiges Gitter um einen sehr großen Markt'), 'Schema Spätmittelalter');
}

// ---------- Frühe Neuzeit: Festungsstadt mit Bastionen, Gitter, Paradeplatz ----------
function fruehe_neuzeit() {
  const id = 'sn';
  const cx = 120, cy = 80, ri = 44, ra = 66, n = 8;
  const pkt = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    const b = a + Math.PI / n;
    pkt.push([cx + ra * Math.cos(a), cy + ra * Math.sin(a)]);   // Bastionsspitze
    pkt.push([cx + ri * Math.cos(b), cy + ri * Math.sin(b)]);   // Kurtine
  }
  const stern = pkt.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
  const innen = `<polygon points="${pkt.map(([x, y]) => [cx + (x - cx) * 0.78, cy + (y - cy) * 0.78].map(v => v.toFixed(1)).join(',')).join(' ')}"/>`;
  let wege = '';
  for (let x = cx - 40; x <= cx + 40; x += 16) wege += linie([[x, 0], [x, H]], x === cx ? 5 : 3);
  for (let y = cy - 40; y <= cy + 40; y += 16) wege += linie([[0, y], [W, y]], y === cy ? 5 : 3);
  wege += `<rect x="${cx - 13}" y="${cy - 13}" width="26" height="26" fill="${WEG}"/>`;
  const graben = `<polygon points="${stern}" fill="${WASSER}" stroke="${MAUER}" stroke-width="2"/>`;
  const wall = `<polygon points="${pkt.map(([x, y]) => [cx + (x - cx) * 0.86, cy + (y - cy) * 0.86].map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#d9d4c7" stroke="${MAUER}" stroke-width="1.5"/>`;
  return svg(id, graben + wall + `<defs><clipPath id="${id}-c">${innen}</clipPath></defs><g clip-path="url(#${id}-c)"><rect width="${W}" height="${H}" fill="${BAU}"/>${wege}</g>` +
    txt(cx, cy + 3, 'Platz', AKZENT, 8) + txt(cx, cy - ra - 1, 'Bastion') +
    txt(W / 2, 162, 'Sternförmige Festung, geometrisches Straßennetz'), 'Schema Frühe Neuzeit');
}

// ---------- Industrialisierung: Altstadt, Ring, Blockrand, Bahn, Fabrik ----------
function industrialisierung() {
  const id = 'si';
  const ax = 52, ay = 70, arx = 34, ary = 26;
  const alt = stadt(id, `<ellipse cx="${ax}" cy="${ay}" rx="${arx}" ry="${ary}"/>`,
    [[[20, 72], [50, 68], [86, 70]], [[52, 44], [50, 70], [54, 96]], [[30, 56], [48, 60], [70, 52]], [[32, 86], [55, 84], [74, 90]]].map(p => linie(p, 2.5)).join(''));
  const ring = `<ellipse cx="${ax}" cy="${ay}" rx="${arx + 5}" ry="${ary + 5}" fill="none" stroke="#bdbdbd" stroke-width="6"/>`;
  let bloecke = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const x = 104 + i * 30, y = 14 + j * 30;
    bloecke += `<rect x="${x}" y="${y}" width="24" height="24" fill="${BAU}"/><rect x="${x + 5}" y="${y + 5}" width="14" height="14" fill="${BG}"/>` +
      `<rect x="${x + 11}" y="${y + 5}" width="3" height="10" fill="${BAU}"/>`;       // Hinterhaus
  }
  const bahn = `<line x1="0" y1="118" x2="${W}" y2="118" stroke="#555" stroke-width="3"/><line x1="0" y1="118" x2="${W}" y2="118" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 5"/>` +
    `<rect x="98" y="106" width="34" height="8" fill="#555"/>`;
  const fabrik = [0, 1, 2, 3].map(k => `<rect x="${150 + k * 20}" y="${126}" width="18" height="20" fill="#6b6b6b"/>`).join('') +
    `<rect x="${158}" y="${124}" width="4" height="0" fill="#6b6b6b"/><rect x="226" y="120" width="5" height="26" fill="#6b6b6b"/>`;
  return svg(id, ring + alt + bloecke + bahn + fabrik +
    txt(ax, 112, 'Altstadt') + txt(ax, 34, 'Ring (frühere Mauer)') +
    txt(164, 108, 'Blockrand mit Höfen') + txt(115, 134, 'Bahnhof') + txt(190, 160, 'Fabrik'), 'Schema Industrialisierung');
}

// ---------- 20. Jahrhundert: Planstadt mit Magistrale und Wohnkomplexen ----------
function jh20() {
  const id = 'sz';
  const magistrale = `<rect x="110" y="20" width="20" height="150" fill="#d9d9d9"/><rect x="96" y="6" width="48" height="20" fill="#d9d9d9"/>`;
  const komplex = (x, y) =>
    `<rect x="${x}" y="${y}" width="80" height="50" fill="${GRUEN}"/>` +
    `<rect x="${x}" y="${y}" width="80" height="8" fill="${BAU}"/><rect x="${x}" y="${y + 42}" width="80" height="8" fill="${BAU}"/>` +
    `<rect x="${x}" y="${y + 12}" width="8" height="26" fill="${BAU}"/><rect x="${x + 72}" y="${y + 12}" width="8" height="26" fill="${BAU}"/>` +
    `<rect x="${x + 30}" y="${y + 19}" width="20" height="12" fill="#555"/>`;
  return svg(id, magistrale + komplex(18, 34) + komplex(142, 34) + komplex(18, 96) + komplex(142, 96) +
    txt(120, 18, 'zentraler Platz') + txt(120, 160, 'Magistrale') + txt(58, 30, 'Wohnkomplex') + txt(58, 92, 'Grünhof', '#2f5d22', 8) + txt(182, 92, 'Schule/Kita', '#444', 8),
    'Schema 20. Jahrhundert');
}

export const SCHEMATA = {
  roemerzeit: roemerzeit(),
  fruehmittelalter: fruehmittelalter(),
  hochmittelalter: hochmittelalter(),
  spaetmittelalter: spaetmittelalter(),
  fruehe_neuzeit: fruehe_neuzeit(),
  industrialisierung: industrialisierung(),
  jh20: jh20()
};

// ---------- Frühe Neuzeit, Residenzstadt: Strahlen auf das Schloss (Fächer) ----------
function residenzstadt() {
  const id = 'sr2';
  const cx = 120, cy = 34, r0 = 30, r1 = 112, grad = Math.PI / 180;
  const pol = (r, a) => [cx + r * Math.sin(a), cy + r * Math.cos(a)];
  const bogen = (r, von, bis, n = 24) => Array.from({ length: n + 1 }, (_, k) => pol(r, (von + ((bis - von) * k) / n) * grad));
  const faecher = [...bogen(r1, -50, 50), ...bogen(r0, 50, -50)];
  const form = `<polygon points="${faecher.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"/>`;
  let wege = '';
  for (let k = -4; k <= 4; k++) wege += linie([pol(r0 - 4, k * 11.25 * grad), pol(r1 + 4, k * 11.25 * grad)], k === 0 ? 5 : 3);
  wege += linie(bogen(r0 + 1, -55, 55), 4) + linie([[0, cy + 66], [W, cy + 66]], 4);
  let wald = `<rect width="${W}" height="${H}" fill="#cfdcc3"/>`;
  for (let k = 0; k < 32; k++) if (Math.abs(k - 16) > 4) wald += linie([[cx, cy], pol(260, (k - 16) * 11.25 * grad)], 1.4, '#ffffff');
  const garten = `<rect x="${cx - 30}" y="0" width="60" height="${cy - 8}" fill="${GRUEN}"/>` +
    linie([[cx - 30, 13], [cx + 30, 13]], 1.4, '#ffffff') + linie([[cx, 0], [cx, cy - 8]], 1.4, '#ffffff');
  const platz = `<polygon points="${[[cx, cy], ...bogen(r0 - 1, -50, 50)].map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#e9f0e0"/>`;
  const schloss = `<rect x="${cx - 18}" y="${cy - 6}" width="36" height="7" fill="${BAU}"/>` +
    linie([[cx + 16, cy - 2], pol(26, 45 * grad)], 5, BAU) + linie([[cx - 16, cy - 2], pol(26, -45 * grad)], 5, BAU) +
    `<circle cx="${cx}" cy="${cy - 3}" r="4" fill="${AKZENT}"/>`;
  return svg(id, wald + garten + platz + stadt(id, form, wege) + schloss +
    txt(cx + 26, cy + 4, 'Schloss', AKZENT, 9, 'start') + txt(cx, 10, 'Garten', '#2f5a2a', 8) + txt(30, 20, 'Wald mit Alleen', '#2f5a2a', 8, 'start') +
    txt(W / 2, 162, 'Straßen laufen strahlenförmig auf das Schloss zu'), 'Schema Residenzstadt');
}

// ---------- Frühe Neuzeit, Planstadt: Häuserzeilen um einen sehr großen Platz (Mühlebrett) ----------
function planstadt() {
  const id = 'sp';
  const cx = 120, cy = 80, a = 66, p = 33;
  const form = `<rect x="${cx - a}" y="${cy - a}" width="${2 * a}" height="${2 * a}"/>`;
  const ring = d => linie([[cx - d, cy - d], [cx + d, cy - d], [cx + d, cy + d], [cx - d, cy + d], [cx - d, cy - d]], 3);
  let wege = `<rect x="${cx - p}" y="${cy - p}" width="${2 * p}" height="${2 * p}" fill="${WEG}"/>` + ring(p + 2) + ring(50) + ring(a);
  wege += linie([[cx, 0], [cx, H]], 5) + linie([[0, cy], [W, cy]], 5);
  // Rückseiten der Häuserzeilen (Hofstreifen) als feine Linien
  wege += [p + 10, 58].map(d => linie([[cx - d, cy - d], [cx + d, cy - d], [cx + d, cy + d], [cx - d, cy + d], [cx - d, cy - d]], 0.8, '#777')).join('');
  const kirche = `<rect x="${cx - p + 3}" y="${cy + p - 24}" width="6" height="21" fill="${BAU}"/><rect x="${cx - p + 3}" y="${cy + p - 9}" width="21" height="6" fill="${BAU}"/>`;
  return svg(id, stadt(id, form, wege) + kirche +
    txt(cx + 8, cy - 10, 'Marktplatz', AKZENT) + txt(cx - p + 22, cy + p - 13, 'Kirche', '#444', 8, 'start') +
    txt(W / 2, 162, 'Häuserzeilen um einen sehr großen Platz (Mühlebrett)'), 'Schema Planstadt');
}

export const FORM_SCHEMATA = { residenzstadt: residenzstadt(), planstadt: planstadt() };
