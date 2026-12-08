// SVG des Gentrifizierungsmodells (schematisch nach D 198 M3), Zeitband (Ergänzung Cornelsen), Mietkurve
// und Rückmeldung zur In-Situ-Zeichnung. Reine Funktionen, getestet.
import { kurvenwert, miete } from './gentri.js';
import { GRUPPEN_FARBEN } from './gentri-farben.js';

const X0 = 70, X1 = 630, Y0 = 24, Y1 = 230, MAXW = 60;
const sx = t => X0 + (t / 5) * (X1 - X0);
const sy = v => Y1 - (v / MAXW) * (Y1 - Y0);
export const PUNKT_ZEITEN = [1, 2, 3, 4, 5];
const SPALTEN = [
  ['Invasionsphase I', 'der Pioniere'], ['Invasionsphase II', 'der Pioniere'],
  ['Invasionsphase III', 'der Pioniere', '= Invasionsph. I', 'der Gentrifier'], ['Invasionsphase II', 'der Gentrifier'], ['Invasionsphase III', 'der Gentrifier']
];
const ETIKETT = {
  untere: { t: 0.08, dy: -10, text: 'untere soziale Schichten', anker: 'start' },
  pioniere: { t: 2.75, dy: -10, text: 'Pioniere', anker: 'middle' },
  gentrifier: { t: 4.97, dy: -8, text: 'Gentrifier', anker: 'end' },
  andere: { t: 4.0, dy: 18, text: '„Andere“', anker: 'middle' }
};

const pfad = (f, von = 0, bis = 5) => Array.from({ length: 61 }, (_, i) => { const t = von + ((bis - von) * i) / 60; return `${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(f(t)).toFixed(1)}`; }).join('');

function raster(hoehe, unten) {
  const teile = [];
  for (let k = 0; k < 5; k++) {
    teile.push(`<rect data-spalte="${k}" x="${sx(k)}" y="${Y0}" width="${sx(1) - sx(0)}" height="${Y1 - Y0}" fill="${k % 2 ? '#f4f1ec' : '#fbfaf7'}"/>`);
    if (unten) SPALTEN[k].forEach((z, j) => teile.push(`<text x="${(sx(k) + sx(k + 1)) / 2}" y="${Y1 + 15 + j * 12}" text-anchor="middle" font-size="10">${z}</text>`));
  }
  return teile.join('');
}

export function kurvenSvg({ t = 0, insitu = false, zeichnung = null, zeigeInsitu = false, gewaehlterPunkt = null, hervor = null } = {}) {
  const teile = [raster(Y1, true)];
  teile.push(`<line x1="${X0}" y1="${Y0 - 6}" x2="${X0}" y2="${Y1}" stroke="#333"/><line x1="${X0}" y1="${Y1}" x2="${X1}" y2="${Y1}" stroke="#333"/>`);
  teile.push(`<text class="y-achse" x="18" y="${(Y0 + Y1) / 2}" font-size="11" transform="rotate(-90 18 ${(Y0 + Y1) / 2})" text-anchor="middle">Anteil an den Bewohnern →</text>`);
  for (const g of Object.keys(ETIKETT)) {
    const stil = hervor ? (hervor === g ? ' stroke-width="5"' : ' stroke-width="3" opacity="0.25"') : ' stroke-width="3"';
    teile.push(`<path data-kurve="${g}" d="${pfad(x => kurvenwert(g, x, { insitu }))}" fill="none" stroke="${GRUPPEN_FARBEN[g]}"${stil}/>`);
    const e = ETIKETT[g];
    teile.push(`<text x="${sx(e.t)}" y="${sy(kurvenwert(g, e.t, { insitu })) + e.dy}" text-anchor="${e.anker}" font-size="12.5" font-weight="600" fill="${GRUPPEN_FARBEN[g]}" stroke="#fff" stroke-width="3" paint-order="stroke">${e.text}</text>`);
  }
  if (zeigeInsitu) {
    teile.push(`<path data-insitu d="${pfad(x => kurvenwert('pioniere', x, { insitu: true }), 3, 5)}" fill="none" stroke="${GRUPPEN_FARBEN.pioniere}" stroke-width="3" stroke-dasharray="7 5"/>`);
    teile.push(`<path data-insitu d="${pfad(x => kurvenwert('gentrifier', x, { insitu: true }), 3, 5)}" fill="none" stroke="${GRUPPEN_FARBEN.gentrifier}" stroke-width="3" stroke-dasharray="7 5"/>`);
    teile.push(`<text x="${sx(4.3)}" y="${sy(kurvenwert('pioniere', 4.3, { insitu: true })) - 12}" text-anchor="middle" font-size="11.5" font-weight="600">In-Situ (M5)</text>`);
  }
  if (zeichnung) {
    const pkt = [[0, kurvenwert('pioniere', 0)], ...PUNKT_ZEITEN.map((x, i) => [x, zeichnung[i]])];
    teile.push(`<polyline points="${pkt.map(([x, v]) => `${sx(x)},${sy(v)}`).join(' ')}" fill="none" stroke="#5e3159" stroke-width="2.5" stroke-dasharray="3 4"/>`);
    PUNKT_ZEITEN.forEach((x, i) => teile.push(`<circle data-punkt="${i}" cx="${sx(x)}" cy="${sy(zeichnung[i])}" r="${gewaehlterPunkt === i ? 9 : 7}" fill="${gewaehlterPunkt === i ? '#5e3159' : '#fff'}" stroke="#5e3159" stroke-width="2.5" style="cursor:pointer"><title>Punkt am Ende der Phase ${i + 1}</title></circle>`));
  }
  teile.push(`<g data-cursor><line x1="${sx(t)}" y1="${Y0 - 6}" x2="${sx(t)}" y2="${Y1}" stroke="#222" stroke-width="1.5" stroke-dasharray="4 3"/></g>`);
  teile.push(`<text x="${X1}" y="12" text-anchor="end" font-size="10.5" fill="#555">schematisch nach D 198 M3 (ohne Werte)</text>`);
  return `<svg viewBox="0 0 640 ${Y1 + 62}" role="img" aria-label="Modell der Gentrifizierung: Anteile der vier Bewohnergruppen in den fünf Phasen">${teile.join('')}</svg>`;
}

export function zeitbandSvg() {
  const b = (x0, x1, y, farbe, text, gestrichelt = false) => `<rect x="${sx(x0)}" y="${y}" width="${sx(x1) - sx(x0)}" height="18" rx="9" fill="${gestrichelt ? 'none' : farbe}" stroke="${farbe}" stroke-width="2" ${gestrichelt ? 'stroke-dasharray="6 4"' : ''} opacity="${gestrichelt ? 1 : 0.85}"/><text x="${(sx(x0) + sx(x1)) / 2}" y="${y + 13}" text-anchor="middle" font-size="11" fill="${gestrichelt ? '#333' : '#fff'}" font-weight="600">${text}</text>`;
  const ausblick = X1 + 0;
  return `<svg viewBox="0 0 640 74" role="img" aria-label="Zeitband: Invasion der Pioniere und der Gentrifier überlappen">${b(0, 3, 6, GRUPPEN_FARBEN.pioniere, 'Invasion der Pioniere')}${b(2, 5, 28, GRUPPEN_FARBEN.gentrifier, 'Invasion der Gentrifier')}<rect x="${ausblick - 70}" y="50" width="70" height="18" rx="9" fill="none" stroke="#777" stroke-dasharray="6 4"/><text x="${ausblick - 35}" y="63" text-anchor="middle" font-size="10.5">Stagnation?</text><text x="${X0}" y="63" font-size="10.5" fill="#555">Ergänzung Cornelsen (S. 114 M4): Die Invasionen überlappen; danach ggf. Stagnation (Ausblick)</text></svg>`;
}

export function mieteSvg({ t = 0, schalter = {}, haeuser }) {
  const werte = Array.from({ length: 61 }, (_, i) => miete((5 * i) / 60, schalter, haeuser));
  const y = m => 64 - ((m - 5) / 11) * 54;
  const d = werte.map((m, i) => `${i ? 'L' : 'M'}${sx((5 * i) / 60).toFixed(1)},${y(m).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 640 84" role="img" aria-label="Mietentwicklung im Modell (Annahme)">${[0, 1, 2, 3, 4].map(k => `<rect x="${sx(k)}" y="8" width="${sx(1) - sx(0)}" height="58" fill="${k % 2 ? '#f4f1ec' : '#fbfaf7'}"/>`).join('')}<path d="${d}" fill="none" stroke="#b30000" stroke-width="2.5"/><line x1="${sx(t)}" y1="8" x2="${sx(t)}" y2="66" stroke="#222" stroke-dasharray="4 3"/><text x="${X0 - 6}" y="40" text-anchor="end" font-size="10.5">Miete</text><text x="${X0}" y="80" font-size="10.5" fill="#555">Mittlere Miete im Modell – Annahme, keine Messwerte</text></svg>`;
}

// Rückmeldung zur Zeichnung der In-Situ-Gentrifizierung (Werte der Pionierkurve am Ende der Phasen 1–5)
export function insituRueckmeldung(punkte) {
  const hinweise = [];
  const grund = PUNKT_ZEITEN.slice(0, 3).map(x => kurvenwert('pioniere', x));
  if (punkte.slice(0, 3).some((v, i) => Math.abs(v - grund[i]) > 8)) hinweise.push('Bis zum Ende der Phase III der Pioniere verläuft die In-Situ-Gentrifizierung wie das Grundmodell – erst danach ändert sich etwas.');
  if (punkte[4] < punkte[2] * 0.8) hinweise.push('Deine Pionierkurve fällt am Ende noch stark. Bei In-Situ-Gentrifizierung bleiben die Pioniere im Viertel, statt mit der „Gentrifizierungskarawane“ weiterzuziehen (M5).');
  return { ok: hinweise.length === 0, hinweise };
}
