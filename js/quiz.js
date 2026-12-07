// Quizlogik: reine Funktionen, Zustand wird nie verändert, sondern neu erzeugt.
export const HILFE_REIHENFOLGE = ['luftbild', 'karte', 'schwarzplan'];

export function naechsteHilfe(aktuell) {
  const i = HILFE_REIHENFOLGE.indexOf(aktuell);
  return i >= 0 && i < HILFE_REIHENFOLGE.length - 1 ? HILFE_REIHENFOLGE[i + 1] : null;
}

export const kannAuswerten = antwort => (antwort?.epochen?.length ?? 0) > 0;

export function bewerte(aufgabe, { epochen, merkmale, hilfen }) {
  const { zulaessig, mindestens } = aufgabe.epochen;
  const epochePunkt = epochen.length > 0 && epochen.every(e => zulaessig.includes(e)) && epochen.length >= mindestens;
  const { tragend, zulaessig: zusatz } = aufgabe.merkmale;
  const falscheMerkmale = merkmale.filter(m => !tragend.includes(m) && !zusatz.includes(m));
  const fehlendeMerkmale = tragend.filter(m => !merkmale.includes(m));
  const trefferTragend = tragend.length - fehlendeMerkmale.length;
  const merkmalPunkt = falscheMerkmale.length === 0 && trefferTragend >= Math.min(2, tragend.length);
  return { epochePunkt, merkmalPunkt, hilfen: [...hilfen], fehlendeMerkmale, falscheMerkmale, begruendung: aufgabe.begruendung };
}

const leer = () => ({ antwort: { epochen: [], merkmale: [], hilfen: [] }, ergebnis: null, gesperrt: false });

export function neuerQuizZustand(aufgaben) {
  return { definitionen: Object.fromEntries(aufgaben.map(a => [a.id, a])), aufgaben: Object.fromEntries(aufgaben.map(a => [a.id, leer()])) };
}

export function antworte(zustand, aufgabeId, antwort) {
  if (zustand.aufgaben[aufgabeId].gesperrt) return zustand;
  const ergebnis = bewerte(zustand.definitionen[aufgabeId], antwort);
  return { ...zustand, aufgaben: { ...zustand.aufgaben, [aufgabeId]: { antwort: structuredClone(antwort), ergebnis, gesperrt: true } } };
}

export function nochmal(zustand, aufgabeId) {
  return { ...zustand, aufgaben: { ...zustand.aufgaben, [aufgabeId]: leer() } };
}
