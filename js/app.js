// Einstieg: Daten laden, Module verdrahten, zwischen Modulen umschalten.
import { EPOCHEN } from '../daten/epochen.js';
import { MERKMALE, LAGEFAKTOREN } from '../daten/merkmale.js';
import { STAEDTE } from '../daten/staedte.js';
import { AUFGABEN } from '../daten/aufgaben.js';
import { GLOSSAR } from '../daten/glossar.js';
import { filtereGlossar, ordneGlossar } from './glossar.js';
import { ESRI_KEY } from './config.js';
import { setzeEsriKey } from './karte.js';
import { neuerQuizZustand } from './quiz.js';
import { erstelleEpochenModul } from './ui-steckbriefe.js';
import { erstelleLageModul } from './ui-lage.js';
import { erstelleQuizModul } from './ui-quiz.js';
import { erstelleSicherungsModul } from './ui-sicherung.js';
import { esc, $ } from './dom.js';
import { routeAusHash, verborgeneAbschnitte, AUSGEBLENDET } from './reiter.js';
import { erstelleKoelnModul } from './ui-koeln.js';
import { erstelleZeitreiseModul } from './ui-zeitreise.js';
import { erstelleLeitbildModul } from './ui-leitbilder.js';
import { erstelleDetektivModul } from './ui-detektiv.js';
import { DETEKTIV_AUFGABEN } from '../daten/detektiv.js';
import { AUSSCHNITTE } from '../daten/zeitreise.js';
import { HALTE, LEITBILDER, LEITBILD_MERKMALE } from '../daten/entwicklung.js';
import { erstelleViertelModul } from './ui-viertel.js';
import { erstelleKurvenModul } from './ui-kurven.js';
import { erstelleLdModul } from './ui-ld.js';
import { erstelleWirklichkeitsModul } from './ui-wirklichkeit.js';
import { LD_KARTEN } from '../daten/ld-karten.js';
import { M9_KARTEN, BEOBACHTUNGEN } from '../daten/gentri-wirklichkeit.js';

const daten = { EPOCHEN, MERKMALE, LAGEFAKTOREN, STAEDTE, AUFGABEN };



function start() {
  if (typeof maplibregl === 'undefined') {
    document.querySelector('main').insertAdjacentHTML('afterbegin',
      '<p class="tafel" style="border-color:#b3261e"><strong>Die Kartenbibliothek konnte nicht geladen werden.</strong> Bitte Internetverbindung prüfen und die Seite neu laden.</p>');
  }
  setzeEsriKey(ESRI_KEY);

  const speicher = { quiz: neuerQuizZustand(AUFGABEN), lage: {}, zuModul: name => zeigeModul(name) };
  const module = {
    epochen: erstelleEpochenModul(daten),
    lage: erstelleLageModul(daten, speicher),
    quiz: erstelleQuizModul(daten, speicher),
    ergebnisse: erstelleSicherungsModul({ ...daten, ENTWICKLUNG: { HALTE, LEITBILDER, LEITBILD_MERKMALE, AUSSCHNITTE }, GENTRI: { LD_KARTEN, M9_KARTEN, BEOBACHTUNGEN } }, speicher),
    viertel: erstelleViertelModul(speicher), kurven: erstelleKurvenModul(speicher), ld: erstelleLdModul(speicher), wirklichkeit: erstelleWirklichkeitsModul(speicher),
    koeln: erstelleKoelnModul({ HALTE, LEITBILDER }, speicher), leitbilder: erstelleLeitbildModul({ LEITBILDER, LEITBILD_MERKMALE }, speicher), zeitreise: erstelleZeitreiseModul({ AUSSCHNITTE }, speicher), detektiv: erstelleDetektivModul({ LEITBILDER, LEITBILD_MERKMALE, DETEKTIV_AUFGABEN }, speicher)
  };
  // Module, die auch ohne Kartenbibliothek laufen
  const ohneKarte = new Set(['ergebnisse', 'epochen', 'koeln', 'leitbilder', 'zeitreise', 'viertel', 'kurven', 'ld', 'wirklichkeit']);
  let aktiv = null;
  let reiter = 'entstehung';

  const KOPF = {
    entstehung: ['Städte in Europa – Entstehung', 'Verschiedene Städte entstanden zu verschiedenen Zeiten und aus verschiedenen Gründen. Wie sich <em>eine</em> Stadt im Lauf der Zeit verändert, zeigt der Reiter „Entwicklung“.'],
    entwicklung: ['Köln – Entwicklung einer Stadt', 'Wie hat sich <em>eine</em> Stadt über 2000 Jahre verändert? Phasen, Leitbilder und ihre Spuren im heutigen Köln (D 186–189).'],
    gentrifizierung: ['Gentrifizierung – Wohnen im Kern der Stadt', 'Wie verändert sich ein innerstädtisches Altbauviertel, wenn es „entdeckt“ wird? Wer kommt, wer geht – und warum (D 198 f.)?']
  };
  // Ausgeblendete Reiter: Knopf verbergen
  document.querySelectorAll('[data-reiter]').forEach(b => { if (AUSGEBLENDET.includes(b.dataset.reiter)) b.hidden = true; });
  function setzeReiter(neu) {
    reiter = neu;
    for (const r of Object.keys(KOPF)) document.body.classList.toggle('reiter-' + r, r === neu && r !== 'entstehung');
    document.querySelectorAll('[data-reiter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.reiter === neu)));
    document.querySelectorAll('.module [data-fuer]').forEach(b => { b.hidden = b.dataset.fuer !== neu; });
    $('titel').textContent = KOPF[neu][0];
    $('untertitel').innerHTML = KOPF[neu][1];
  }

  function zeigeModul(ziel) {
    const { reiter: neuerReiter, modul: name } = routeAusHash('#' + ziel, reiter);
    if (aktiv && aktiv !== name) module[aktiv].verberge();
    if (neuerReiter !== reiter || !aktiv) setzeReiter(neuerReiter);
    const verborgen = verborgeneAbschnitte([...document.querySelectorAll('main > section')].map(s => s.id), name);
    for (const [id, aus] of Object.entries(verborgen)) $(id).hidden = aus;
    document.querySelectorAll('.module [data-modul]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modul === name)));
    aktiv = name;
    try { module[name].vorbereite?.(); } catch (fehler) { console.error(fehler); }
    if (typeof maplibregl !== 'undefined' || ohneKarte.has(name)) {
      try { module[name].zeige(); } catch (fehler) { console.error(fehler); }
    }
    try { if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name); } catch { /* Vorschau-Fenster ohne Verlauf */ }
  }

  document.querySelector('.module').addEventListener('click', ev => {
    const b = ev.target.closest('[data-modul]');
    if (b) { zeigeModul(b.dataset.modul); window.scrollTo({ top: 0 }); }
  });
  window.addEventListener('hashchange', () => zeigeModul(location.hash.slice(1)));

  // Fachbegriffe: Abschnitt des aktuellen Reiters zuerst, Suche über Begriff und Erklärung
  const zeigeGlossar = () => {
    const teile = ordneGlossar(filtereGlossar(GLOSSAR, $('glossar-suche').value), reiter);
    $('glossar-liste').innerHTML = teile.length
      ? teile.map(([b, liste]) => `<h3 class="glossar-bereich">${esc(b.name)}</h3><dl>${liste.map(e => `<dt>${esc(e.begriff)}</dt><dd>${esc(e.text)}</dd>`).join('')}</dl>`).join('')
      : '<p class="leise">Kein Begriff gefunden.</p>';
  };
  $('glossar-suche').addEventListener('input', zeigeGlossar);
  $('knopf-glossar').addEventListener('click', () => { $('glossar-suche').value = ''; zeigeGlossar(); $('glossar').showModal(); });
  $('glossar-zu').addEventListener('click', () => $('glossar').close());
  document.querySelector('.reiter').addEventListener('click', ev => {
    const b = ev.target.closest('[data-reiter]');
    if (b && b.dataset.reiter !== reiter) { zeigeModul(b.dataset.reiter); window.scrollTo({ top: 0 }); }
  });

  zeigeModul(location.hash.slice(1) || 'epochen');
}

start();
