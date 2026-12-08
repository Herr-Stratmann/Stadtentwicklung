// Modul 3: Luftbild-Quiz mit Hilfestufen Luftbild → Karte → Schwarzplan.
import { zeigeKarte } from './karte.js';
import { naechsteHilfe, kannAuswerten, antworte, nochmal } from './quiz.js';
import { esc, $, ANSICHT_NAMEN, statusText } from './dom.js';

export function erstelleQuizModul({ EPOCHEN, MERKMALE, STAEDTE, AUFGABEN }, speicher) {
  const merkmal = Object.fromEntries(MERKMALE.map(m => [m.id, m]));
  const epocheName = Object.fromEntries(EPOCHEN.map(e => [e.id, e.name]));
  const stadt = Object.fromEntries(STAEDTE.map(s => [s.id, s]));
  const gruppenIds = id => EPOCHEN.find(e => e.id === id).merkmale.filter(m => !merkmal[m].ergaenzt);
  const GRUPPEN = [
    ['Mittelalter (D 185 M6)', gruppenIds('hochmittelalter')],
    ['Frühe Neuzeit (D 185 M6)', gruppenIds('fruehe_neuzeit')],
    ['Industrialisierung (D 185 M6, D 187 M5)', gruppenIds('industrialisierung')],
    ['Weitere Merkmale (nicht aus Diercke)', MERKMALE.filter(m => m.ergaenzt).map(m => m.id)]
  ];

  let stufe = 1;
  let index = 0;
  let karte = null;
  let antwort = { epochen: [], merkmale: [], hilfen: [] };

  const aufgabenDerStufe = () => AUFGABEN.filter(a => a.stufe === stufe);
  const aufgabe = () => aufgabenDerStufe()[index];
  const eintrag = () => speicher.quiz.aufgaben[aufgabe().id];

  function zeichneStufen() {
    $('stufen').innerHTML = [1, 2, 3].map(n => {
      const anzahl = AUFGABEN.filter(a => a.stufe === n).length;
      const titel = { 1: 'eindeutige Ausschnitte', 2: 'Überlagerung', 3: 'ganze Innenstadt' }[n];
      return `<button class="chip" data-stufe="${n}" aria-pressed="${n === stufe}">Stufe ${n}: ${titel} (${anzahl})</button>`;
    }).join('');
  }

  function hilfeKnopf() {
    const naechste = karte ? naechsteHilfe(karte.ansicht) : null;
    const k = $('knopf-hilfe');
    k.disabled = !naechste;
    k.textContent = naechste ? `Hilfe: ${ANSICHT_NAMEN[naechste]}` : 'Alle Hilfen genutzt';
    $('ansicht-anzeige').textContent = antwort.hilfen.length ? `Bisher genutzt: ${antwort.hilfen.map(h => ANSICHT_NAMEN[h]).join(', ')}` : '';
  }

  function chip(art, id, text, gewaehlt, klasse, gesperrt, etikett) {
    return `<button class="chip ${klasse}" data-${art}="${esc(id)}" aria-pressed="${gewaehlt}" ${gesperrt ? 'disabled' : ''}>${esc(text)}${etikett ? '<span class="etikett">nicht aus Diercke</span>' : ''}</button>`;
  }

  function zeichneTafel() {
    const a = aufgabe();
    const e = eintrag();
    const gesperrt = e.gesperrt;
    const ant = gesperrt ? e.antwort : antwort;
    const r = e.ergebnis;
    const zul = new Set(a.epochen.zulaessig);
    const passend = new Set([...a.merkmale.tragend, ...a.merkmale.zulaessig]);

    const epochenChips = EPOCHEN.map(ep => {
      let k = '';
      if (gesperrt) k = ant.epochen.includes(ep.id) ? (zul.has(ep.id) ? 'richtig' : 'falsch') : (zul.has(ep.id) ? 'fehlt' : '');
      return chip('epoche', ep.id, ep.name, ant.epochen.includes(ep.id), k, gesperrt);
    }).join('');

    const merkmalChips = GRUPPEN.map(([titel, ids]) => `<p class="gruppe-titel">${esc(titel)}</p><div class="chips">${ids.map(id => {
      let k = '';
      if (gesperrt) k = ant.merkmale.includes(id) ? (passend.has(id) ? 'richtig' : 'falsch') : (a.merkmale.tragend.includes(id) ? 'fehlt' : '');
      return chip('merkmal', id, merkmal[id].text, ant.merkmale.includes(id), k, gesperrt, false);
    }).join('')}</div>`).join('');

    const hinweis = a.stufe > 1 ? `<p class="leise">Hier überlagern sich mehrere Epochen. Wähle mindestens ${a.epochen.mindestens}.</p>` : '<p class="leise">Wähle eine Epoche.</p>';
    const s = stadt[a.stadtId];

    $('quiz-tafel').innerHTML = `
      <p class="leise">Stufe ${a.stufe} · Ausschnitt ${index + 1} von ${aufgabenDerStufe().length}</p>
      <h3>${gesperrt ? esc(s.name) : 'Welche Epoche(n) erkennst du?'}</h3>
      ${hinweis}
      <div class="chips" role="group" aria-label="Epochen">${epochenChips}</div>
      <h3>An welchen Merkmalen erkennst du das?</h3>
      ${merkmalChips}
      <div class="zeile">
        ${gesperrt
          ? `<button id="quiz-nochmal">Nochmal</button><button class="primaer" id="quiz-weiter">${index + 1 < aufgabenDerStufe().length ? 'Nächster Ausschnitt' : (stufe < 3 ? 'Zur nächsten Stufe' : 'Zu den Ergebnissen')}</button>`
          : `<button class="primaer" id="quiz-auswerten" ${kannAuswerten(ant) ? '' : 'disabled'}>Auswerten</button>`}
      </div>
      ${r ? `<div class="rueckmeldung" role="status">
        <p>Epoche: <span class="${r.epochePunkt ? 'ok' : 'nein'}">${r.epochePunkt ? 'richtig' : 'noch nicht ganz'}</span> · Merkmale: <span class="${r.merkmalPunkt ? 'ok' : 'nein'}">${r.merkmalPunkt ? 'richtig' : 'noch nicht ganz'}</span></p>
        <p><strong>Zulässig:</strong> ${a.epochen.zulaessig.map(x => esc(epocheName[x])).join(', ')}${a.stufe > 1 ? ` (mindestens ${a.epochen.mindestens})` : ''}</p>
        <p>${esc(r.begruendung)}</p>
        <p class="leise">${esc(s.datum)} · Genutzte Ansichten: ${r.hilfen.map(h => ANSICHT_NAMEN[h]).join(', ') || '–'} (Hilfen zählen nicht als Fehler)</p>
        <p class="leise">Grün umrandet: richtig gewählt · gestrichelt rot: passt nicht · grün gepunktet: hättest du noch wählen können.</p>
      </div>` : ''}`;
  }

  function neueKarte() {
    karte?.zerstoere();
    const a = aufgabe();
    const status = $('quizkarte-status');
    karte = zeigeKarte($('quizkarte'), a, 'luftbild', {
      land: stadt[a.stadtId].land,
      onStatus: st => {
        status.textContent = statusText(st);
        status.className = 'kartenstatus' + (st.zustand === 'ausgefallen' || st.luftbildAusgefallen ? ' warnung' : '');
        if (st.zustand === 'laedt' && !antwort.hilfen.includes(st.ansicht)) antwort.hilfen.push(st.ansicht);
        hilfeKnopf();
      }
    });
    hilfeKnopf();
  }

  function ladeAufgabe() {
    antwort = { epochen: [], merkmale: [], hilfen: [] };
    zeichneStufen();
    zeichneTafel();
    neueKarte();
  }

  $('stufen').addEventListener('click', ev => {
    const b = ev.target.closest('[data-stufe]');
    if (!b) return;
    stufe = Number(b.dataset.stufe);
    index = 0;
    ladeAufgabe();
  });

  $('knopf-hilfe').addEventListener('click', () => {
    const n = karte && naechsteHilfe(karte.ansicht);
    if (n) karte.wechsleAnsicht(n);
  });

  $('quiz-tafel').addEventListener('click', ev => {
    const ep = ev.target.closest('[data-epoche]');
    const me = ev.target.closest('[data-merkmal]');
    if ((ep || me) && !eintrag().gesperrt) {
      const liste = ep ? antwort.epochen : antwort.merkmale;
      const id = ep ? ep.dataset.epoche : me.dataset.merkmal;
      const i = liste.indexOf(id);
      i >= 0 ? liste.splice(i, 1) : liste.push(id);
      zeichneTafel();
      return;
    }
    if (ev.target.id === 'quiz-auswerten' && kannAuswerten(antwort)) {
      speicher.quiz = antworte(speicher.quiz, aufgabe().id, antwort);
      zeichneTafel();
    }
    if (ev.target.id === 'quiz-nochmal') {
      speicher.quiz = nochmal(speicher.quiz, aufgabe().id);
      ladeAufgabe();
    }
    if (ev.target.id === 'quiz-weiter') {
      if (index + 1 < aufgabenDerStufe().length) index++;
      else if (stufe < 3) { stufe++; index = 0; }
      else { speicher.zuModul('ergebnisse'); return; }
      ladeAufgabe();
      $('quiz').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  zeichneStufen();
  zeichneTafel();

  return {
    zeige() { if (!karte) { antwort.hilfen = []; neueKarte(); } },
    verberge() { karte?.zerstoere(); karte = null; }
  };
}
