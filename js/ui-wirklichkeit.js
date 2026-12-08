// Modul „Modell und Wirklichkeit“: Berlin-Friedrichshain-Kreuzberg je Phase, M9-Zuordnung (Sicherung),
// Modelltest für ein eigenes Viertel, Grenzen des Modells, Aufgabe 4 (Stellung nehmen) mit Schreibstütze.
import { esc, $, mitFokus } from './dom.js';
import { phaseAus } from './gentri.js';
import { PHASEN } from '../daten/gentrifizierung.js';
import { BERLIN, BERLIN_HINWEIS, M9_KARTEN, M9_REIHENFOLGE, BEOBACHTUNG_REIHENFOLGE, M9_STUFEN_NAMEN, BEOBACHTUNGEN, KRITIK } from '../daten/gentri-wirklichkeit.js';
import { bewerteM9, modelltest } from './wirklichkeit.js';

const ART = { akteure: 'Akteure', kontext: 'Kontext', orte: 'Orte' };
const STELLUNG = [
  ['akteure', 'Akteure und ihre Interessen', 'Wer will was? Alteingesessene, Pioniere, Gentrifier, Investoren, Vermieter, Stadt (M1–M10).'],
  ['argumente', 'Argumente und Kriterien', 'z. B. Recht auf Wohnen, Eigentum und Investitionen, Erhalt der Bausubstanz, soziale Mischung, Lebensqualität, Wirtschaftskraft.'],
  ['urteil', 'Dein begründetes Urteil', 'Wem sollte die Stadt gehören – und was folgt daraus, z. B. für die Stadtpolitik?']
];

export function erstelleWirklichkeitsModul(speicher) {
  const g = () => speicher.gentri;
  const m9 = () => (g().m9.zuordnung ??= {}, g().m9);
  const stellung = () => (g().notizen.stellung ??= {});

  $('gw-inhalt').innerHTML = `
    <div class="zwei">
      <div>
        <article class="tafel">
          <h3>Raumbeispiel Berlin-Friedrichshain-Kreuzberg</h3>
          <p class="leise">Die Zeile der Phase, die gerade im Viertel-Modell eingestellt ist, ist hervorgehoben.</p>
          <table class="tabelle" id="gw-berlin"></table>
          <p class="leise">${esc(BERLIN_HINWEIS)}</p>
        </article>
        <article class="tafel" style="margin-top:16px">
          <h3>Sicherung: Kulturentwicklung durch Gentrifizierung (M9)</h3>
          <p>Ordne jede Karte einer der vier Stufen zu.</p>
          <div id="gw-m9"></div>
          <div class="zeile"><button class="primaer" id="gw-m9-pruefen">Prüfen</button><span id="gw-m9-stand" class="leise" aria-live="polite"></span></div>
        </article>
      </div>
      <div>
        <article class="tafel">
          <h3>Modelltest: Welche Phase passt zu einem Viertel, das du kennst?</h3>
          <p class="leise">Kreuze an, was du beobachtest (Exkursion, Street View, Fotos, Zeitungsartikel).</p>
          <div id="gw-beob"></div>
          <div class="rueckmeldung hinweis" id="gw-ergebnis" aria-live="polite"></div>
        </article>
        <article class="tafel" style="margin-top:16px">
          <h3>Grenzen des Modells</h3>
          ${KRITIK.map(k => `<details><summary>${esc(k.titel)}</summary><p>${esc(k.text)}</p></details>`).join('')}
        </article>
        <article class="tafel" style="margin-top:16px">
          <h3>Aufgabe 4: Nehmen Sie kritisch Stellung: Wem gehört die Stadt, den Bewohnern oder den Investoren? (M1–M10)</h3>
          ${STELLUNG.map(([id, titel, hilfe]) => `<label class="notiz" for="gw-${id}"><strong>${esc(titel)}</strong><br><span class="leise">${esc(hilfe)}</span></label><textarea id="gw-${id}" data-stellung="${id}" rows="3"></textarea>`).join('')}
          <p class="leise">Wird in „Ergebnisse“ übernommen.</p>
        </article>
      </div>
    </div>`;

  function zeichneBerlin() {
    const k = phaseAus(g().t) + 1;
    $('gw-berlin').innerHTML = `<thead><tr><th>Phase</th><th>Friedrichshain-Kreuzberg im Buch</th></tr></thead><tbody>${BERLIN.map(b =>
      `<tr class="${b.phase === k ? 'aktuell' : ''}"><td>${b.phase} · ${esc(PHASEN[b.phase - 1].kurz)}</td><td>${esc(b.text)} <span class="leise">(${esc(b.belege)})</span></td></tr>`).join('')}</tbody>`;
  }
  function zeichneM9() {
    const z = m9().zuordnung, r = m9().geprueft ? bewerteM9(z) : null;
    $('gw-m9').innerHTML = M9_REIHENFOLGE.map(id => M9_KARTEN.find(k => k.id === id)).map(k => `<div class="m9-karte${r ? (r.falsch.includes(k.id) ? ' nein' : z[k.id] ? ' ok' : '') : ''}">
      <span class="leise">${ART[k.art]}</span> <span>${esc(k.text)}</span>
      <div class="chips" role="group" aria-label="Stufe für: ${esc(k.text)}">${M9_STUFEN_NAMEN.map((n, i) => `<button class="chip" data-m9="${esc(k.id)}" data-stufe-m9="${i + 1}" aria-pressed="${+z[k.id] === i + 1}">${i + 1} ${esc(n)}</button>`).join('')}</div></div>`).join('');
    $('gw-m9-stand').textContent = r ? `${r.richtig} von ${r.gesamt} richtig${r.offen.length ? `, ${r.offen.length} offen` : ''}.` : '';
  }
  function zeichneBeobachtungen() {
    const ids = g().modelltest;
    $('gw-beob').innerHTML = BEOBACHTUNG_REIHENFOLGE.map(id => BEOBACHTUNGEN.find(b => b.id === id)).map(b => `<label class="schalter"><input type="checkbox" data-beob="${esc(b.id)}" ${ids.includes(b.id) ? 'checked' : ''}> <span>${esc(b.text)}</span></label>`).join('');
    $('gw-ergebnis').textContent = modelltest(ids).text;
  }

  $('gw-m9').addEventListener('click', ev => {
    const b = ev.target.closest('[data-m9]'); if (!b) return;
    m9().zuordnung[b.dataset.m9] = +b.dataset.stufeM9; m9().geprueft = false; mitFokus($('gw-m9'), zeichneM9);
  });
  $('gw-m9-pruefen').addEventListener('click', () => { m9().geprueft = true; zeichneM9(); });
  $('gw-beob').addEventListener('change', ev => {
    const c = ev.target.closest('[data-beob]'); if (!c) return;
    g().modelltest = c.checked ? [...new Set([...g().modelltest, c.dataset.beob])] : g().modelltest.filter(x => x !== c.dataset.beob);
    $('gw-ergebnis').textContent = modelltest(g().modelltest).text;
  });
  $('gw-inhalt').addEventListener('input', ev => { const f = ev.target.closest('[data-stellung]'); if (f) stellung()[f.dataset.stellung] = f.value; });

  return {
    zeige() {
      zeichneBerlin(); zeichneM9(); zeichneBeobachtungen();
      for (const [id] of STELLUNG) $(`gw-${id}`).value = stellung()[id] ?? '';
    },
    verberge() {}
  };
}
