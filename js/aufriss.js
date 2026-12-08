// Aufriss eines Hauses (Drilldown aus dem Viertel): Laden im Erdgeschoss, je Stockwerk zwei Wohnungen.
import { esc } from './dom.js';
import { STUFEN_FARBEN, GRUPPEN_FARBEN } from './gentri-farben.js';
import { GRUPPEN } from '../daten/gentrifizierung.js';

const NAME = Object.fromEntries(GRUPPEN.map(g => [g.id, g.name]));

export function hausAufrissSvg({ haus, stufe, sanierung, wohnungen, miete, laden }) {
  const og = haus.stockwerke, dach = stufe === 4, H = 36, EG = 44, x0 = 60, B = 200;
  const hoehe = 30 + (dach ? H : 0) + og * H + EG + 40;
  const y = i => 30 + (dach ? H : 0) + (og - 1 - i) * H;          // Oberkante Stockwerk i (0 = 1. OG)
  const teile = [];
  teile.push(`<rect x="${x0}" y="${30 + (dach ? H : 0)}" width="${B}" height="${og * H + EG}" fill="${STUFEN_FARBEN[stufe]}" stroke="#555"/>`);
  for (let i = 0; i < og; i++) for (let j = 0; j < 2; j++) {
    const g = wohnungen[i * 2 + j] ?? 'andere';
    teile.push(`<rect data-gruppe="${esc(g)}" x="${x0 + 14 + j * 94}" y="${y(i) + 7}" width="78" height="${H - 14}" rx="3" fill="${GRUPPEN_FARBEN[g] ?? '#999'}" stroke="#333" stroke-width="0.6"><title>${i + 1}. OG, Wohnung ${j + 1}: ${esc(NAME[g] ?? g)}</title></rect>`);
  }
  const yEG = 30 + (dach ? H : 0) + og * H;
  teile.push(`<rect x="${x0 + 8}" y="${yEG + 8}" width="${B - 16}" height="${EG - 14}" fill="#fff8" stroke="#333" stroke-width="0.6"/>`);
  teile.push(`<text x="${x0 + B / 2}" y="${yEG + EG / 2 + 4}" text-anchor="middle" font-size="12">Laden: ${esc(laden)}</text>`);
  if (dach) {
    teile.push(`<rect x="${x0 + 20}" y="34" width="${B - 40}" height="${H - 4}" fill="#cfe3ee" stroke="#555"/>`);
    teile.push(`<text x="${x0 + B / 2}" y="56" text-anchor="middle" font-size="11">Dachgeschoss (ausgebaut)</text>`);
  } else {
    teile.push(`<polygon points="${x0 - 6},30 ${x0 + B + 6},30 ${x0 + B / 2},6" fill="#8b4a3c" stroke="#555"/>`);
  }
  if (sanierung) teile.push(`<g data-geruest stroke="#e0a800" stroke-width="2" fill="none">${Array.from({ length: og + 1 }, (_, i) => `<line x1="${x0 - 10}" x2="${x0 + B + 10}" y1="${yEG + EG - i * H}" y2="${yEG + EG - i * H}"/>`).join('')}<line x1="${x0 - 10}" x2="${x0 - 10}" y1="20" y2="${yEG + EG}"/><line x1="${x0 + B + 10}" x2="${x0 + B + 10}" y1="20" y2="${yEG + EG}"/></g>`);
  teile.push(`<text x="${x0 + B / 2}" y="${hoehe - 14}" text-anchor="middle" font-size="12">Haus ${haus.nr} · Miete ca. ${miete.toFixed(1).replace('.', ',')} €/m² (Annahme)</text>`);
  return `<svg viewBox="0 0 320 ${hoehe}" role="img" aria-label="Aufriss von Haus ${haus.nr}">${teile.join('')}</svg>`;
}
