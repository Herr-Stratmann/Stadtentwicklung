// Glossar: nach Reitern ordnen (aktueller zuerst, innen alphabetisch) und durchsuchen. Reine Funktionen, getestet.
import { BEREICHE } from '../daten/glossar.js';

const klein = s => s.toLocaleLowerCase('de');

export function filtereGlossar(liste, suche) {
  const q = klein(suche.trim());
  return q ? liste.filter(e => klein(e.begriff).includes(q) || klein(e.text).includes(q)) : liste;
}

export function ordneGlossar(liste, aktuell) {
  const reihe = [...BEREICHE].sort((a, b) => (b.id === aktuell) - (a.id === aktuell));
  return reihe.map(b => [b, liste.filter(e => e.bereich === b.id).sort((x, y) => x.begriff.localeCompare(y.begriff, 'de'))]).filter(([, l]) => l.length);
}
