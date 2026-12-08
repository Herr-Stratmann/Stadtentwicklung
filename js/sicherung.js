// Ergebnisse als reiner Text zum Kopieren oder Drucken (für das OneNote-Dossier).
import { bewerteKarte } from './ld.js';
import { bewerteM9, modelltest } from './wirklichkeit.js';
import { insituRueckmeldung } from './kurvensvg.js';
import { LD_REIHENFOLGE } from '../daten/ld-karten.js';
import { M9_REIHENFOLGE } from '../daten/gentri-wirklichkeit.js';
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

// Ergebnisse der Ansicht „Entwicklung“: Notizen je Halt, Leitbild-Vergleich, Zeitreise, Leitbild-Detektiv.
export function baueEntwicklungstext(entwicklung, detektiv, { HALTE, LEITBILDER, LEITBILD_MERKMALE, AUSSCHNITTE }) {
  const notizen = entwicklung?.notizen ?? {}, zeitreise = entwicklung?.zeitreise ?? {};
  const voll = t => typeof t === 'string' && t.trim().length > 0;
  const abschnitte = [];
  const halte = HALTE.filter(h => voll(notizen[h.id])).map(h => `${h.jahr < 1000 ? 'um ' + h.jahr : h.jahr}: ${h.titel}\n${notizen[h.id].trim()}`);
  if (halte.length) abschnitte.push(`Köln im Wandel – meine Notizen\n\n${halte.join('\n\n')}`);
  if (voll(notizen.leitbilder)) abschnitte.push(`Leitbilder im Vergleich\n\n${notizen.leitbilder.trim()}`);
  const zr = AUSSCHNITTE.filter(a => voll(zeitreise[a.id])).map(a => `${a.name}\n${zeitreise[a.id].trim()}`);
  if (zr.length) abschnitte.push(`Zeitreise\n\n${zr.join('\n\n')}`);
  if (detektiv) {
    const l = Object.fromEntries(LEITBILDER.map(x => [x.id, x.name]));
    const m = Object.fromEntries(LEITBILD_MERKMALE.map(x => [x.id, x.text]));
    const fall = Object.entries(detektiv.aufgaben).filter(([, a]) => a.ergebnis).map(([id, a]) => {
      const def = detektiv.definitionen[id], r = a.ergebnis;
      return [`${def.ort} (Stufe ${def.stufe})`,
        `Mein Leitbild: ${a.antwort.epochen.map(x => l[x] ?? x).join(', ')}`,
        `Meine Merkmale: ${a.antwort.merkmale.map(x => m[x] ?? x).join('; ') || '–'}`,
        `Leitbild: ${r.epochePunkt ? 'richtig' : 'noch nicht ganz'} · Merkmale: ${r.merkmalPunkt ? 'richtig' : 'noch nicht ganz'}`,
        `Begründung: ${r.begruendung}`].join('\n');
    });
    if (fall.length) abschnitte.push(`Leitbild-Detektiv\n\n${fall.join('\n\n')}`);
  }
  return abschnitte.length ? `Stadtentwicklung Köln – meine Ergebnisse\n\n${abschnitte.join('\n\n')}` : '';
}

// Gentrifizierung: Notiz Viertel, In-Situ-Zeichnung, Lebendiges Diagramm, M9, Modelltest, Stellungnahme.
const LD_TEXT = {
  gruppe: { untere: 'untere soziale Schichten', pioniere: 'Pioniere', gentrifier: 'Gentrifier', andere: '„Andere“', akteur: 'Akteur' },
  bewegung: { zu: '↑ zieht zu', bleibt: '→ bleibt', weg: '↓ zieht weg', keine: '– wohnt nicht im Viertel' },
  status: { richtig: 'richtig', teilweise: 'teilweise richtig', falsch: 'noch nicht richtig', unvollstaendig: 'unvollständig' }
};

export function baueGentritext(g, { LD_KARTEN, M9_KARTEN, BEOBACHTUNGEN }) {
  const teile = [];
  if (g.notizen?.viertel?.trim()) teile.push(`Prozess der Gentrifizierung (Aufg. 1):\n${g.notizen.viertel.trim()}`);
  if (g.insitu && (g.insitu.notiz.trim() || g.insitu.aufgedeckt)) {
    const verlauf = g.insitu.punkte.map((v, i) => i === 0 ? null : `Phase ${i}→${i + 1}: ${v > g.insitu.punkte[i - 1] + 1 ? 'steigt' : v < g.insitu.punkte[i - 1] - 1 ? 'fällt' : 'bleibt etwa gleich'}`).filter(Boolean).join(', ');
    const r = insituRueckmeldung(g.insitu.punkte);
    teile.push(`In-Situ-Gentrifizierung (Aufg. 3):\nMeine Pionierkurve: ${verlauf}.\nBegründung: ${g.insitu.notiz.trim() || '–'}${g.insitu.aufgedeckt ? `\nVergleich: ${r.ok ? 'passt zur In-Situ-Gentrifizierung.' : r.hinweise.join(' ')}` : ''}`);
  }
  const antworten = g.ld?.antworten ?? {};
  const ld = LD_REIHENFOLGE.map(id => LD_KARTEN.find(k => k.id === id)).filter(k => antworten[k.id]).map(k => {
    const a = antworten[k.id], s = g.ld.geprueft?.[k.id] ? ` · ${LD_TEXT.status[bewerteKarte(k, a).status]}` : '';
    return `- ${k.name}: ${LD_TEXT.gruppe[a.gruppe] ?? '?'} · Phase ${a.phase ?? '?'} · ${LD_TEXT.bewegung[a.bewegung] ?? '?'}${s}`;
  });
  if (ld.length) teile.push(`Lebendiges Diagramm:\n${ld.join('\n')}`);
  const z = g.m9?.zuordnung ?? {};
  if (Object.keys(z).length) {
    const r = bewerteM9(z);
    teile.push(`Kulturentwicklung (M9):${g.m9.geprueft ? ` ${r.richtig} von ${r.gesamt} richtig.` : ''}\n${M9_REIHENFOLGE.map(id => M9_KARTEN.find(k => k.id === id)).filter(k => z[k.id]).map(k => `- ${k.text} → Stufe ${z[k.id]}`).join('\n')}`);
  }
  if (g.modelltest?.length) teile.push(`Modelltest:\n${BEOBACHTUNGEN.filter(b => g.modelltest.includes(b.id)).map(b => `- ${b.text}`).join('\n')}\n${modelltest(g.modelltest).text}`);
  const st = g.notizen?.stellung ?? {};
  const stTeile = [['akteure', 'Akteure und Interessen'], ['argumente', 'Argumente und Kriterien'], ['urteil', 'Urteil']].filter(([id]) => st[id]?.trim()).map(([id, n]) => `${n}: ${st[id].trim()}`);
  if (stTeile.length) teile.push(`Stellungnahme „Wem gehört die Stadt?“ (Aufg. 4):\n${stTeile.join('\n')}`);
  return teile.length ? `Gentrifizierung – Wohnen im Kern der Stadt (Diercke S. 198 f.)\n\n${teile.join('\n\n')}` : '';
}
