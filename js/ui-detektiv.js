// Modul „Leitbild-Detektiv“: wie das Luftbild-Quiz, aber Leitbilder statt Epochen (Quiz-Logik wiederverwendet).
import { zeigeKarte } from './karte.js';
import { naechsteHilfe, kannAuswerten, antworte, nochmal, neuerQuizZustand } from './quiz.js';
import { alsQuizAufgaben } from '../daten/detektiv.js';
import { esc, $, ANSICHT_NAMEN, statusText } from './dom.js';

export function erstelleDetektivModul({ LEITBILDER, LEITBILD_MERKMALE, DETEKTIV_AUFGABEN }, speicher) {
  const EPOCHEN = LEITBILDER;
  const AUFGABEN = alsQuizAufgaben(DETEKTIV_AUFGABEN);
  speicher.detektiv ??= neuerQuizZustand(AUFGABEN);
  const merkmal = Object.fromEntries(LEITBILD_MERKMALE.map(m => [m.id, m]));
  const epocheName = Object.fromEntries(EPOCHEN.map(e => [e.id, e.name]));
  const vergeben = new Set();
  const GRUPPEN = LEITBILDER.map(l => [l.name, l.merkmale.filter(m => !vergeben.has(m) && vergeben.add(m))]).filter(([, ids]) => ids.length);

  let stufe = 1;
  let index = 0;
  let karte = null;
  let antwort = { epochen: [], merkmale: [], hilfen: [] };

  const aufgabenDerStufe = () => AUFGABEN.filter(a => a.stufe === stufe);
  const aufgabe = () => aufgabenDerStufe()[index];
  const eintrag = () => speicher.detektiv.aufgaben[aufgabe().id];

  function zeichneStufen() {
    $('dt-stufen').innerHTML = [1, 2].map(n => {
      const anzahl = AUFGABEN.filter(a => a.stufe === n).length;
      const titel = { 1: 'ein Leitbild', 2: 'Überlagerung' }[n];
      return `<button class="chip" data-stufe="${n}" aria-pressed="${n === stufe}">Stufe ${n}: ${titel} (${anzahl})</button>`;
    }).join('');
  }

  function hilfeKnopf() {
    const naechste = karte ? naechsteHilfe(karte.ansicht) : null;
    const k = $('dt-hilfe');
    k.disabled = !naechste;
    k.textContent = naechste ? `Hilfe: ${ANSICHT_NAMEN[naechste]}` : 'Alle Hilfen genutzt';
    $('dt-ansicht').textContent = antwort.hilfen.length ? `Bisher genutzt: ${antwort.hilfen.map(h => ANSICHT_NAMEN[h]).join(', ')}` : '';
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

    const hinweis = a.stufe > 1 ? `<p class="leise">Hier überlagern sich mehrere Leitbilder. Wähle mindestens ${a.epochen.mindestens}.</p>` : '<p class="leise">Wähle das Leitbild (bei Bedarf auch mehrere).</p>';
    const s = { name: a.ort, datum: a.datum };

    $('dt-tafel').innerHTML = `
      <p class="leise">Stufe ${a.stufe} · Ausschnitt ${index + 1} von ${aufgabenDerStufe().length}</p>
      <h3>${gesperrt ? esc(s.name) : 'Welches Leitbild erkennst du?'}</h3>
      ${hinweis}
      <div class="chips" role="group" aria-label="Leitbilder">${epochenChips}</div>
      <h3>An welchen Merkmalen erkennst du das?</h3>
      ${merkmalChips}
      <div class="zeile">
        ${gesperrt
          ? `<button id="dt-nochmal">Nochmal</button><button class="primaer" id="dt-weiter">${index + 1 < aufgabenDerStufe().length ? 'Nächster Ausschnitt' : (stufe < 2 ? 'Zur nächsten Stufe' : 'Zu den Ergebnissen')}</button>`
          : `<button class="primaer" id="dt-auswerten" ${kannAuswerten(ant) ? '' : 'disabled'}>Auswerten</button>`}
      </div>
      ${r ? `<div class="rueckmeldung" role="status">
        <p>Leitbild: <span class="${r.epochePunkt ? 'ok' : 'nein'}">${r.epochePunkt ? 'richtig' : 'noch nicht ganz'}</span> · Merkmale: <span class="${r.merkmalPunkt ? 'ok' : 'nein'}">${r.merkmalPunkt ? 'richtig' : 'noch nicht ganz'}</span></p>
        <p><strong>Zulässig:</strong> ${a.epochen.zulaessig.map(x => esc(epocheName[x])).join(', ')}${a.stufe > 1 ? ` (mindestens ${a.epochen.mindestens})` : ''}</p>
        <p>${esc(r.begruendung)}</p>
        <p class="leise">${esc(s.datum)} · Genutzte Ansichten: ${r.hilfen.map(h => ANSICHT_NAMEN[h]).join(', ') || '–'} (Hilfen zählen nicht als Fehler)</p>
        <p class="leise">Grün umrandet: richtig gewählt · gestrichelt rot: passt nicht · grün gepunktet: hättest du noch wählen können.</p>
      </div>` : ''}`;
  }

  function neueKarte() {
    karte?.zerstoere();
    const a = aufgabe();
    const status = $('dt-status');
    karte = zeigeKarte($('dt-karte'), a, 'luftbild', {
      land: a.land,
      onStatus: st => {
        status.textContent = statusText(st, { quelleVerbergen: true });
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

  $('dt-stufen').addEventListener('click', ev => {
    const b = ev.target.closest('[data-stufe]');
    if (!b) return;
    stufe = Number(b.dataset.stufe);
    index = 0;
    ladeAufgabe();
  });

  $('dt-hilfe').addEventListener('click', () => {
    const n = karte && naechsteHilfe(karte.ansicht);
    if (n) karte.wechsleAnsicht(n);
  });

  $('dt-tafel').addEventListener('click', ev => {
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
    if (ev.target.id === 'dt-auswerten' && kannAuswerten(antwort)) {
      speicher.detektiv = antworte(speicher.detektiv, aufgabe().id, antwort);
      zeichneTafel();
    }
    if (ev.target.id === 'dt-nochmal') {
      speicher.detektiv = nochmal(speicher.detektiv, aufgabe().id);
      ladeAufgabe();
    }
    if (ev.target.id === 'dt-weiter') {
      if (index + 1 < aufgabenDerStufe().length) index++;
      else if (stufe < 2) { stufe++; index = 0; }
      else { speicher.zuModul('ergebnisse'); return; }
      ladeAufgabe();
      $('detektiv').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  zeichneStufen();
  zeichneTafel();

  return {
    vorbereite() {
      if (speicher.detektivWahl) {
        const ziel = AUFGABEN.find(a => a.epochen.zulaessig.includes(speicher.detektivWahl));
        speicher.detektivWahl = null;
        if (ziel) { stufe = ziel.stufe; index = aufgabenDerStufe().indexOf(ziel); karte?.zerstoere(); karte = null; antwort = { epochen: [], merkmale: [], hilfen: [] }; zeichneStufen(); zeichneTafel(); }
      }
    },
    zeige() { if (!karte) { antwort.hilfen = []; neueKarte(); } },
    verberge() { karte?.zerstoere(); karte = null; }
  };
}
