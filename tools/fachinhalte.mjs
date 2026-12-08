// Erzeugt das Prüfdokument „Fachinhalte“ aus den Datenmodulen (Ausgabe auf stdout).
import { EPOCHEN } from '../daten/epochen.js';
import { MERKMALE, LAGEFAKTOREN } from '../daten/merkmale.js';
import { STAEDTE } from '../daten/staedte.js';
import { AUFGABEN } from '../daten/aufgaben.js';
import { HALTE, LEITBILDER, LEITBILD_MERKMALE } from '../daten/entwicklung.js';
import { AUSSCHNITTE } from '../daten/zeitreise.js';
import { DETEKTIV_AUFGABEN } from '../daten/detektiv.js';
import { PHASEN, M9_STUFEN, HAUSSTUFEN, SCHALTER, STUETZPUNKTE, M7, RENT_GAP, PHASE_BELEG } from '../daten/gentrifizierung.js';
import { LD_KARTEN, LD_GRUPPEN, LD_BEWEGUNG } from '../daten/ld-karten.js';
import { BERLIN, BERLIN_HINWEIS, BEOBACHTUNGEN, KRITIK } from '../daten/gentri-wirklichkeit.js';

const stand = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const m = Object.fromEntries(MERKMALE.map(x => [x.id, x]));
const ep = Object.fromEntries(EPOCHEN.map(x => [x.id, x]));
const lf = Object.fromEntries(LAGEFAKTOREN.map(x => [x.id, x]));
const zelle = t => String(t ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const mt = ids => ids.map(id => m[id].text + (m[id].ergaenzt ? ' *' : '')).join('; ') || '–';
const links = bs => bs.map((b, i) => `[${i + 1}](${b})`).join(' ');
const zeile = zellen => `| ${zellen.map(zelle).join(' | ')} |`;

const aus = [];
aus.push('# Fachinhalte „Stadtentstehung in Europa“ – zur Prüfung', '',
  `Stand ${stand}. Diese Inhalte stehen so in der Webseite (Bau 1); das Dokument wird aus den Daten der Seite erzeugt. Bitte prüfen und Korrekturen direkt hier oder im Chat nennen. Mit * markierte Merkmale stammen nicht aus Diercke und sind auf der Seite als „nicht aus Diercke“ gekennzeichnet.`, '',
  '**Bitte besonders prüfen:**',
  '- Epochengrenzen (Hochmittelalter bis ca. 1250, Spätmittelalter ab ca. 1250) und die Aussage zum Gründungsmaximum nach D 184 M4.',
  '- Die Diercke-Verweise: M4 und M5 stehen auf S. 184, M6 auf S. 185.',
  '- Das Merkmal „Grün- oder Promenadenring“ hat noch keinen Beleg.',
  '- Neu: die drei Formen der Frühen Neuzeit (Festungs-, Residenz-, Planstadt) und Freudenstadt als Beispiel der Planstadt.',
  '- Die Kartenausschnitte (Zentrum/Zoom) konnte ich nicht im Luftbild prüfen, weil meine Umgebung keine Kartendienste erreicht. Bitte beim Test kurz durchklicken.',
  '- Neu (Gentrifizierung): korrigierte Phasentexte (Verdrängungszeitpunkt, doppelter Invasions-Sukzessions-Zyklus), Zuordnung M9 → Phasen, Lösungen des Lebendigen Diagramms, Berlin-Texte je Phase, Modelltest-Zuordnungen.', '',
  '## Epochen', '', '| Epoche | Zeitraum | Kurztext | Merkmale | Beleg |', '|---|---|---|---|---|');
for (const e of EPOCHEN) aus.push(zeile([e.name, e.zeitraum, e.kurz, mt(e.merkmale), e.quelle]));

for (const e of EPOCHEN.filter(x => x.formen)) {
  aus.push('', `## Formen: ${e.name}`, '', '| Form | Beispiel | Text | Merkmale | Beispielstädte auf der Seite |', '|---|---|---|---|---|');
  for (const f of e.formen) aus.push(zeile([f.name, f.beispiel, f.text, mt(f.merkmale), STAEDTE.filter(s => s.form === f.id).map(s => s.name).join(', ')]));
}

aus.push('', '## Städte', '', '| Stadt | Epoche | Form | Datum | Lage (Lagetypen-Aufgabe) | Einordnung | Belege |', '|---|---|---|---|---|---|---|');
for (const s of STAEDTE) {
  const faktoren = [...s.lage.lagebedingt, ...s.lage.funktional].map(id => lf[id].text).join(', ');
  const form = s.form ? EPOCHEN.flatMap(e => e.formen ?? []).find(f => f.id === s.form).name : '';
  aus.push(zeile([s.name, s.epochen.map(id => ep[id].name).join(', '), form, s.datum, faktoren ? `${faktoren}: ${s.lageText}` : '–', s.einordnung ?? '', links(s.belege)]));
}

aus.push('', '## Quiz-Aufgaben mit Lösung', '', '| Stufe | Aufgabe | Zulässige Epochen (mind.) | Tragende Merkmale | Ebenfalls zulässig | Begründung |', '|---|---|---|---|---|---|');
for (const a of AUFGABEN) {
  const stadt = STAEDTE.find(s => s.id === a.stadtId);
  aus.push(zeile([a.stufe, `${stadt.name} (${a.id})`, `${a.epochen.zulaessig.map(id => ep[id].name).join(', ')} (${a.epochen.mindestens})`, mt(a.merkmale.tragend), mt(a.merkmale.zulaessig), a.begruendung]));
}
aus.push('', '**Wertung (Quiz):** Epochenpunkt, wenn alle gewählten Epochen zulässig sind und mindestens die genannte Anzahl gewählt wurde. Merkmalspunkt, wenn keine unpassenden Merkmale gewählt wurden und mindestens zwei tragende (bei nur einem tragenden: dieses). Hilfen (Karte, Schwarzplan) werden angezeigt, aber nicht abgezogen.', '');
const lm = Object.fromEntries(LEITBILD_MERKMALE.map(x => [x.id, x]));
aus.push('', '## Entwicklung: Halte „Köln im Wandel“', '', '| Halt | Diercke-Abschnitt | Text | Spuren heute | Selbstkontrolle | Beleg |', '|---|---|---|---|---|---|');
for (const h of HALTE) aus.push(zeile([`${h.jahr}: ${h.titel}`, h.abschnitt, h.text + (h.hinweis ? ` (Hinweis: ${h.hinweis})` : ''), h.spuren.join('; '), h.selbstkontrolle, h.beleg]));
aus.push('', '## Entwicklung: Leitbilder', '', '| Leitbild | Zeit | Anlass und Idee | Merkmale | Beispiel | Kritik | Beleg |', '|---|---|---|---|---|---|---|');
for (const l of LEITBILDER) aus.push(zeile([l.name, l.zeit + (l.hinweis ? ` (${l.hinweis})` : ''), `${l.anlass} ${l.idee}`, l.merkmale.map(id => lm[id].text).join('; '), `${l.beispiel.name}: ${l.beispiel.text}`, l.kritik, l.beleg]));
aus.push('', '## Entwicklung: Zeitreise', '', '| Ausschnitt | Thema | Auftrag | Selbstkontrolle | Beleg |', '|---|---|---|---|---|');
for (const a of AUSSCHNITTE) aus.push(zeile([a.name, a.thema, a.auftrag, a.selbstkontrolle, a.beleg]));
const lbn = Object.fromEntries(LEITBILDER.map(x => [x.id, x.name]));
aus.push('', '## Entwicklung: Leitbild-Detektiv', '', '| Stufe | Ort | Zulässige Leitbilder (mind.) | Tragende Merkmale | Ebenfalls zulässig | Begründung |', '|---|---|---|---|---|---|');
for (const a of DETEKTIV_AUFGABEN) aus.push(zeile([a.stufe, `${a.ort} (${a.datum})`, `${a.leitbilder.zulaessig.map(x => lbn[x]).join(', ')} (${a.leitbilder.mindestens})`, a.merkmale.tragend.map(id => lm[id].text).join('; '), a.merkmale.zulaessig.map(id => lm[id].text).join('; ') || '–', a.begruendung]));

const lg = Object.fromEntries(LD_GRUPPEN), lb = Object.fromEntries(LD_BEWEGUNG);
aus.push('', '## Gentrifizierung: Phasen (D 198 M3)', '', `Beleg: ${PHASE_BELEG}. Stützpunkte (nur für den Kurvenverlauf, auf der Seite ohne Zahlen): ${Object.entries(STUETZPUNKTE).map(([k, v]) => `${k} ${v.join('/')}`).join(' · ')}.`, '', '| Phase | M9-Stufe | Text | Punkte |', '|---|---|---|---|');
for (const p of PHASEN) aus.push(zeile([p.name, M9_STUFEN.find(s => s.id === p.m9).name, p.text, p.punkte.join(' ')]));
aus.push('', '## Gentrifizierung: M9, M7, Rent Gap', '', '| Stufe | Akteure | Kontext | Orte |', '|---|---|---|---|');
for (const s of M9_STUFEN) aus.push(zeile([s.name, s.akteure, s.kontext, s.orte]));
aus.push('', ...M7.map(d => `- **${d.name}:** ${d.text}`), '', `- **Rent Gap:** ${RENT_GAP}`);
aus.push('', '## Gentrifizierung: Modellannahmen', '', '| Hausstufe | Laden | Miete (Annahme) |', '|---|---|---|');
for (const h of HAUSSTUFEN) aus.push(zeile([h.name, h.laden, `${String(h.mieteAnnahme).replace('.', ',')} €/m²`]));
aus.push('', ...SCHALTER.map(x => `- **${x.name}** (Zusatz, nicht im Buch): ${x.text}`));
aus.push('', '## Gentrifizierung: Lebendiges Diagramm (Lösungen)', '', '| Karte | Text | Gruppe | Phase | Bewegung | Erklärung |', '|---|---|---|---|---|---|');
for (const k of LD_KARTEN) aus.push(zeile([k.name + (k.irritation ? ' (Irritation)' : ''), k.text, k.gruppen.map(x => lg[x]).join(' oder '), k.phasen.join(' oder '), k.bewegung.map(x => lb[x]).join(' oder '), k.erklaerung]));
aus.push('', '## Gentrifizierung: Modell und Wirklichkeit', '', '| Phase | Berlin-Friedrichshain-Kreuzberg | Belege |', '|---|---|---|');
for (const b of BERLIN) aus.push(zeile([b.phase, b.text, b.belege]));
aus.push('', BERLIN_HINWEIS, '', '| Beobachtung (Modelltest) | passt zu Phase |', '|---|---|');
for (const b of BEOBACHTUNGEN) aus.push(zeile([b.text, b.phasen.join(', ')]));
aus.push('', '**Grenzen des Modells:**', ...KRITIK.map(k => `- **${k.titel}:** ${k.text}`));
aus.push('');
process.stdout.write(aus.join('\n'));
