// Ergebnisse als reiner Text zum Kopieren oder Drucken (für das OneNote-Dossier).
const ANSICHT_NAMEN = { luftbild: 'Luftbild', karte: 'Karte', schwarzplan: 'Schwarzplan' };

export function baueSicherungstext(zustand, EPOCHEN, MERKMALE, STAEDTE) {
  const e = Object.fromEntries(EPOCHEN.map(x => [x.id, x.name]));
  const m = Object.fromEntries(MERKMALE.map(x => [x.id, x.text]));
  const s = Object.fromEntries(STAEDTE.map(x => [x.id, x.name]));
  const teile = Object.entries(zustand.aufgaben)
    .filter(([, a]) => a.ergebnis)
    .map(([id, a]) => {
      const def = zustand.definitionen[id];
      const r = a.ergebnis;
      return [
        `${s[def.stadtId] ?? def.stadtId} (Stufe ${def.stufe})`,
        `Meine Epoche(n): ${a.antwort.epochen.map(x => e[x] ?? x).join(', ')}`,
        `Meine Merkmale: ${a.antwort.merkmale.map(x => m[x] ?? x).join('; ') || '–'}`,
        `Genutzte Ansichten: ${a.antwort.hilfen.map(x => ANSICHT_NAMEN[x] ?? x).join(', ') || '–'}`,
        `Epoche: ${r.epochePunkt ? 'richtig' : 'noch nicht ganz'} · Merkmale: ${r.merkmalPunkt ? 'richtig' : 'noch nicht ganz'}`,
        `Begründung: ${r.begruendung}`
      ].join('\n');
    });
  return teile.length ? `Stadtentstehung in Europa – meine Ergebnisse\n\n${teile.join('\n\n')}` : 'Noch keine Aufgaben bearbeitet.';
}

// Lagetypen-Ergebnisse: {stadtId: {gewaehlt: string[], begruendung: string}}
export function baueLagetext(lage, STAEDTE, LAGEFAKTOREN) {
  const s = Object.fromEntries(STAEDTE.map(x => [x.id, x.name]));
  const f = Object.fromEntries(LAGEFAKTOREN.map(x => [x.id, x.text]));
  const zeilen = Object.entries(lage).map(([id, l]) =>
    `${s[id] ?? id}: ${l.gewaehlt.map(x => f[x] ?? x).join(', ') || '–'}${l.begruendung ? `\n  Begründung: ${l.begruendung}` : ''}`);
  return zeilen.length ? `Lagetypen\n\n${zeilen.join('\n')}` : '';
}
