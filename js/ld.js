// Bewertung des Lebendigen Diagramms (ohne DOM, getestet).
import { phaseAus } from './gentri.js';

export function bewerteKarte(karte, antwort = {}) {
  const pruefe = (wert, ok) => (wert === undefined || wert === null || wert === '' ? null : ok(wert));
  const felder = {
    gruppe: pruefe(antwort.gruppe, w => karte.gruppen.includes(w)),
    phase: pruefe(antwort.phase, w => karte.phasen.includes(+w)),
    bewegung: pruefe(antwort.bewegung, w => karte.bewegung.includes(w))
  };
  const werte = Object.values(felder);
  const status = werte.includes(null) ? 'unvollstaendig' : werte.every(Boolean) ? 'richtig' : werte.some(Boolean) ? 'teilweise' : 'falsch';
  return { status, felder };
}

export function ldAuswertung(antworten, karten) {
  const z = { richtig: 0, teilweise: 0, falsch: 0, offen: 0 };
  for (const k of karten) {
    const s = bewerteKarte(k, antworten[k.id]).status;
    z[s === 'unvollstaendig' ? 'offen' : s]++;
  }
  return z;
}

// Richtig gelegte und geprüfte Bewohner erscheinen im 3D-Viertel, wenn die Zeit in ihrer gewählten Phase liegt.
export function heldenImViertel(antworten, karten, t, geprueft = {}) {
  const phase = phaseAus(t) + 1;
  return karten
    .map((k, i) => ({ k, i, a: antworten[k.id] }))
    .filter(({ k, a }) => a && geprueft[k.id] && a.gruppe !== 'akteur' && +a.phase === phase && bewerteKarte(k, a).status === 'richtig')
    .map(({ k, i, a }) => ({ id: k.id, name: k.name, gruppe: a.gruppe, bewegung: a.bewegung, haus: ((i * 7) % 40) + 1 }));
}
