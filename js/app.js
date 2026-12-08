// Einstieg: Daten laden, Module verdrahten, zwischen Modulen umschalten.
import { EPOCHEN } from '../daten/epochen.js';
import { MERKMALE, LAGEFAKTOREN } from '../daten/merkmale.js';
import { STAEDTE } from '../daten/staedte.js';
import { AUFGABEN } from '../daten/aufgaben.js';
import { GLOSSAR } from '../daten/glossar.js';
import { ESRI_KEY } from './config.js';
import { setzeEsriKey } from './karte.js';
import { neuerQuizZustand } from './quiz.js';
import { erstelleEpochenModul } from './ui-steckbriefe.js';
import { erstelleLageModul } from './ui-lage.js';
import { erstelleQuizModul } from './ui-quiz.js';
import { erstelleSicherungsModul } from './ui-sicherung.js';
import { esc, $ } from './dom.js';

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
    ergebnisse: erstelleSicherungsModul(daten, speicher)
  };
  let aktiv = null;

  function zeigeModul(name) {
    if (!module[name]) name = 'epochen';
    if (aktiv && aktiv !== name) { module[aktiv].verberge(); $(aktiv).hidden = true; }
    $(name).hidden = false;
    document.querySelectorAll('[data-modul]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modul === name)));
    aktiv = name;
    if (typeof maplibregl !== 'undefined' || name === 'ergebnisse' || name === 'epochen') {
      try { module[name].zeige(); } catch (fehler) { console.error(fehler); }
    }
    try { if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name); } catch { /* Vorschau-Fenster ohne Verlauf */ }
  }

  document.querySelector('.module').addEventListener('click', ev => {
    const b = ev.target.closest('[data-modul]');
    if (b) { zeigeModul(b.dataset.modul); window.scrollTo({ top: 0 }); }
  });
  window.addEventListener('hashchange', () => zeigeModul(location.hash.slice(1)));

  $('glossar-liste').innerHTML = GLOSSAR.map(([b, d]) => `<dt>${esc(b)}</dt><dd>${esc(d)}</dd>`).join('');
  $('knopf-glossar').addEventListener('click', () => $('glossar').showModal());
  $('glossar-zu').addEventListener('click', () => $('glossar').close());
  $('knopf-entwicklung').addEventListener('click', () => $('entwicklung-hinweis').showModal());
  $('entwicklung-zu').addEventListener('click', () => $('entwicklung-hinweis').close());

  zeigeModul(location.hash.slice(1) || 'epochen');
}

start();
