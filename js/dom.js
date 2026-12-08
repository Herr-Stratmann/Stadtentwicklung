// Kleine DOM-Helfer. Alle Texte aus Daten werden escaped, bevor sie in HTML-Strings landen.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = id => document.getElementById(id);

// Ausschnitt rund um einen Punkt (für Steckbrief- und Lagekarten).
export function ausschnittUm(lonlat, zoom, dlon, dlat) {
  const [x, y] = lonlat;
  return { zentrum: lonlat, zoom, grenzen: [[x - dlon, y - dlat], [x + dlon, y + dlat]] };
}

// Beleg als Link (https) oder Text (Diercke-Seite).
export const beleg = b => b.startsWith('https://')
  ? `<a href="${esc(b)}" target="_blank" rel="noopener">${esc(new URL(b).hostname.replace(/^www\./, ''))}</a>`
  : esc(b);

export const ANSICHT_NAMEN = { luftbild: 'Luftbild', karte: 'Karte', schwarzplan: 'Schwarzplan' };

export function statusText(st, opt = {}) {
  const ausfall = st.luftbildAusgefallen ? ' – Luftbild gerade nicht verfügbar' : '';
  if (st.zustand === 'laedt') return `${ANSICHT_NAMEN[st.ansicht]} lädt …${ausfall}`;
  if (st.zustand === 'langsam') return `${ANSICHT_NAMEN[st.ansicht]} lädt langsam. Bitte Internetverbindung prüfen.${ausfall}`;
  if (st.fehler) return 'Karten können in dieser Umgebung nicht angezeigt werden. Bitte die Seite direkt im Browser öffnen.';
  if (st.zustand === 'ausgefallen') return st.ansicht === 'luftbild' ? 'Luftbild gerade nicht verfügbar – es wird die Karte gezeigt.' : `${ANSICHT_NAMEN[st.ansicht]} gerade nicht verfügbar. Bitte später neu laden.`;
  const q = opt.quelleVerbergen ? '' : { esri: 'Esri', nrw: 'Land NRW', pnoa: 'IGN España', ignfr: 'IGN France', openfreemap: 'OpenStreetMap' }[st.quelle] ?? '';
  return `${ANSICHT_NAMEN[st.ansicht]}${q ? ` (Quelle: ${q})` : ''}${ausfall}`;
}

// Neu zeichnen, ohne dass der Tastaturfokus an den Seitenanfang springt: Das fokussierte Element wird
// über seine data-Attribute (oder id) wiedergefunden.
const FOKUS_MERKMALE = ['id', 'data-karte', 'data-art', 'data-wert', 'data-waehle', 'data-schiebe', 'data-m9', 'data-stufe-m9', 'data-phase', 'data-epoche', 'data-merkmal'];
export function mitFokus(behaelter, zeichne) {
  const a = document.activeElement;
  const sel = a && behaelter.contains(a) ? FOKUS_MERKMALE.filter(x => a.hasAttribute(x)).map(x => `[${x}="${CSS.escape(a.getAttribute(x))}"]`).join('') : '';
  zeichne();
  if (sel) behaelter.querySelector(sel)?.focus();
}
