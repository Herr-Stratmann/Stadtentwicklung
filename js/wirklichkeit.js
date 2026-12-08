// Auswertung „Modell und Wirklichkeit“ (ohne DOM, getestet).
import { M9_KARTEN, BEOBACHTUNGEN } from '../daten/gentri-wirklichkeit.js';

export function bewerteM9(zuordnung) {
  const offen = M9_KARTEN.filter(k => !zuordnung[k.id]).map(k => k.id);
  const falsch = M9_KARTEN.filter(k => zuordnung[k.id] && +zuordnung[k.id] !== k.stufe).map(k => k.id);
  return { richtig: M9_KARTEN.length - offen.length - falsch.length, gesamt: M9_KARTEN.length, falsch, offen };
}

export function modelltest(ids) {
  const gewaehlt = BEOBACHTUNGEN.filter(b => ids.includes(b.id));
  if (gewaehlt.length < 2) return { phasen: [], text: 'Wähle mindestens zwei Beobachtungen aus.' };
  const punkte = [0, 0, 0, 0, 0, 0];
  for (const b of gewaehlt) for (const p of b.phasen) punkte[p] += 1 / b.phasen.length;
  const max = Math.max(...punkte);
  const phasen = [1, 2, 3, 4, 5].filter(p => Math.abs(punkte[p] - max) < 1e-9);
  const genannt = [...new Set(gewaehlt.flatMap(b => b.phasen))];
  const breit = Math.max(...genannt) - Math.min(...genannt) >= 3;
  const text = `Deine Beobachtungen passen am besten zu Phase ${phasen.join(' oder ')}.` +
    (breit ? ' Sie stammen aber aus weit auseinanderliegenden Phasen: Viertel liegen oft in mehreren Phasen gleichzeitig, oder der Verlauf weicht vom Modell ab.' : '');
  return { phasen, text };
}
