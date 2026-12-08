// Modul 2: Lagetypen. Stadt wählen, Lagefaktoren ankreuzen, begründen, Rückmeldung.
import { zeigeKarte } from './karte.js';
import { esc, $, ausschnittUm, beleg, statusText } from './dom.js';

export function erstelleLageModul({ STAEDTE, LAGEFAKTOREN }, speicher) {
  const staedte = STAEDTE.filter(s => s.lage.lagebedingt.length + s.lage.funktional.length > 0);
  let stadtId = staedte[0].id;
  let karte = null;
  let auswahl = new Set();
  let geprueft = false;
  let ansicht = 'karte';

  function zeichneAuswahl() {
    $('lage-staedte').innerHTML = staedte.map(s =>
      `<button class="chip" data-stadt="${esc(s.id)}" aria-pressed="${s.id === stadtId}">${esc(s.name)}</button>`).join('');
  }

  function faktorKnopf(f, s) {
    let klasse = 'chip';
    if (geprueft) {
      const soll = [...s.lage.lagebedingt, ...s.lage.funktional].includes(f.id);
      if (soll && auswahl.has(f.id)) klasse += ' richtig';
      else if (!soll && auswahl.has(f.id)) klasse += ' falsch';
      else if (soll) klasse += ' fehlt';
    }
    return `<button class="${klasse}" data-faktor="${esc(f.id)}" aria-pressed="${auswahl.has(f.id)}" ${geprueft ? 'disabled' : ''}>${esc(f.text)}</button>`;
  }

  function zeichneAufgabe() {
    const s = staedte.find(x => x.id === stadtId);
    const gruppe = art => LAGEFAKTOREN.filter(f => f.art === art).map(f => faktorKnopf(f, s)).join('');
    const bisher = speicher.lage[stadtId];
    $('lage-aufgabe').innerHTML = `
      <h3>${esc(s.name)}</h3>
      <p class="leise">${esc(s.datum)}</p>
      <div class="auftrag"><strong>Auftrag:</strong> Untersuche die Lage in der Karte (Flüsse, Wasserflächen, Straßen) und im Luftbild (Höhen, Wald, Burgberge). Welche Vorzüge könnten für die Gründung entscheidend gewesen sein? Achte auch auf Hinweise im Ortsnamen.</div>
      <p class="gruppe-titel">Lagebedingte Vorzüge</p><div class="chips">${gruppe('lagebedingt')}</div>
      <p class="gruppe-titel">Funktionale Vorzüge</p><div class="chips">${gruppe('funktional')}</div>
      <label for="lage-begruendung" class="gruppe-titel">Deine Begründung</label>
      <textarea id="lage-begruendung" rows="3" ${geprueft ? 'readonly' : ''}>${esc(bisher?.begruendung ?? '')}</textarea>
      <div class="zeile">
        ${geprueft ? '<button id="lage-nochmal">Nochmal</button>' : `<button class="primaer" id="lage-pruefen" ${auswahl.size ? '' : 'disabled'}>Prüfen</button>`}
      </div>
      ${geprueft ? `<div class="rueckmeldung" role="status">
        <p><strong>Lösung:</strong> ${esc(s.lageText)}</p>
        <p class="leise">Grün umrandet: richtig gewählt · gestrichelt rot: passt hier nicht · grün gepunktet: fehlt noch. Weitere Gründe sind möglich – entscheidend ist deine Begründung.</p>
        <p class="leise">Belege: ${s.belege.map(beleg).join(' · ')}</p></div>` : ''}`;
  }

  function zeigeKarteFuer() {
    karte?.zerstoere();
    const s = staedte.find(x => x.id === stadtId);
    karte = zeigeKarte($('lagekarte'), ausschnittUm(s.lonlat, { start: 12, min: 9, max: 15 }, 0.35, 0.22), ansicht,
      { land: s.land, onStatus: st => { $('lagekarte-status').textContent = statusText(st); } });
  }

  function waehleStadt(id) {
    stadtId = id;
    const bisher = speicher.lage[id];
    auswahl = new Set(bisher?.gewaehlt ?? []);
    geprueft = Boolean(bisher);
    zeichneAuswahl();
    zeichneAufgabe();
    zeigeKarteFuer();
  }

  $('lage-ansicht').addEventListener('click', ev => {
    const b = ev.target.closest('[data-ansicht]');
    if (!b || !karte) return;
    ansicht = b.dataset.ansicht;
    document.querySelectorAll('#lage-ansicht [data-ansicht]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.ansicht === ansicht)));
    karte.wechsleAnsicht(ansicht);
  });
  $('lage-staedte').addEventListener('click', ev => {
    const b = ev.target.closest('[data-stadt]');
    if (b) waehleStadt(b.dataset.stadt);
  });
  $('lage-aufgabe').addEventListener('click', ev => {
    const f = ev.target.closest('[data-faktor]');
    if (f && !geprueft) {
      auswahl.has(f.dataset.faktor) ? auswahl.delete(f.dataset.faktor) : auswahl.add(f.dataset.faktor);
      const text = $('lage-begruendung').value;
      zeichneAufgabe();
      $('lage-begruendung').value = text;
      return;
    }
    if (ev.target.id === 'lage-pruefen') {
      speicher.lage[stadtId] = { gewaehlt: [...auswahl], begruendung: $('lage-begruendung').value.trim() };
      geprueft = true;
      zeichneAufgabe();
    }
    if (ev.target.id === 'lage-nochmal') {
      delete speicher.lage[stadtId];
      auswahl = new Set();
      geprueft = false;
      zeichneAufgabe();
    }
  });

  zeichneAuswahl();
  zeichneAufgabe();

  return {
    zeige() { if (!karte) zeigeKarteFuer(); },
    verberge() { karte?.zerstoere(); karte = null; }
  };
}
