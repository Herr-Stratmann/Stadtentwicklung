// Farben der Gentrifizierungs-Ansichten (gemeinsam für 3D, Aufriss und Legenden).
export const STUFEN_FARBEN = ['#7d6e5d', '#a0785a', '#d9c7a0', '#efe6d2', '#fafaf7'];
export const GRUPPEN_FARBEN = { untere: '#d55e00', pioniere: '#cc79a7', gentrifier: '#009e73', andere: '#7a8ca3' };
// Miete (Annahme) 6 → 15 €/m² als helle → dunkle Rottöne
export function mieteFarbe(m) {
  const f = Math.max(0, Math.min(1, (m - 6) / 9));
  const a = [254, 240, 217], b = [179, 0, 0];
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * f).toString(16).padStart(2, '0')).join('');
}
