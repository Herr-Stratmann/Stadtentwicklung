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
  return { ...zustand, aufgaben: { ...zustand.aufgaben, [aufgabeId]: { antwort: { epochen: [...antwort.epochen], merkmale: [...antwort.merkmale], hilfen: [...antwort.hilfen] }, ergebnis, gesperrt: true } } };
}

export function nochmal(zustand, aufgabeId) {
  return { ...zustand, aufgaben: { ...zustand.aufgaben, [aufgabeId]: leer() } };
}

// Auswahlgruppen für die Merkmals-Chips: Diercke-Merkmale nach Epochen (D 185 M6), dann Ergänzungen. Jedes Merkmal genau einmal.
export function merkmalGruppen(EPOCHEN, MERKMALE) {
  const ergaenzt = new Set(MERKMALE.filter(m => m.ergaenzt).map(m => m.id));
  const vergeben = new Set();
  const aus = id => EPOCHEN.find(e => e.id === id).merkmale.filter(m => !ergaenzt.has(m) && !vergeben.has(m) && vergeben.add(m));
  const gruppen = [
    ['Mittelalter (D 185 M6)', aus('hochmittelalter')],
    ['Frühe Neuzeit (D 185 M6)', aus('fruehe_neuzeit')],
    ['Industrialisierung (D 185 M6, D 187 M5)', aus('industrialisierung')]
  ];
  const rest = MERKMALE.filter(m => !ergaenzt.has(m.id) && !vergeben.has(m.id)).map(m => m.id);
  if (rest.length) gruppen[0][1].push(...rest);
  gruppen.push(['Weitere Merkmale (nicht aus Diercke)', [...ergaenzt]]);
  return gruppen;
}
