// Modul „Modell“ (M3): Diagramm mit Zeitcursor (gekoppelt an das Viertel), Zeitband, Mietkurve,
// Lesehilfe mit Selbstkontrolle und Aufgabe 3 (In-Situ-Gentrifizierung zeichnen, dann aufdecken).
import { esc, $, mitFokus } from './dom.js';
import { kurvenSvg, zeitbandSvg, mieteSvg, insituRueckmeldung, PUNKT_ZEITEN } from './kurvensvg.js';
import { kurvenwert, phaseAus } from './gentri.js';
import { HAEUSER } from './modelle/viertel.js';
import { PHASEN } from '../daten/gentrifizierung.js';

const LESEN = [
  ['In welcher Phase sinkt der Anteil der unteren sozialen Schichten am stärksten?', 'In der Invasionsphase II der Pioniere: Pioniere übernehmen frei werdende Wohnungen (erster Invasions-Sukzessions-Zyklus).'],
  ['Wann erreichen die Pioniere ihren höchsten Anteil?', 'Am Ende der Invasionsphase III der Pioniere, die zugleich Invasionsphase I der Gentrifier ist.'],
  ['Wo kreuzen sich die Kurven? Was bedeutet das?', 'Pioniere und untere Schichten kreuzen sich in der Phase II der Pioniere, Gentrifier und Pioniere in der Phase III der Gentrifier. Ab dort ist die jeweils neue Gruppe größer als die alte.'],
  ['Wie verläuft die Kurve der „Anderen“?', 'Sie sinkt von Anfang an, am Ende besonders stark.'],
  ['Warum spricht man vom doppelten Invasions-Sukzessions-Zyklus?', 'Zweimal dringt eine neue Gruppe ein (Invasion) und ersetzt die bisherige (Sukzession): erst Pioniere die unteren Schichten, dann Gentrifier vor allem die Pioniere.']
];

export function erstelleKurvenModul(speicher) {
  const g = () => speicher.gentri;
  const insitu = () => (g().insitu ??= { punkte: PUNKT_ZEITEN.map(x => Math.round(kurvenwert('pioniere', x))), notiz: '', aufgedeckt: false, gewaehlt: 3 });

  $('gk-inhalt').innerHTML = `
    <div class="zwei koeln-zwei">
      <div class="klebt">
        <div class="tafel kurventafel">
          <div id="gk-diagramm"></div>
          <div id="gk-zeitband"></div>
          <div id="gk-miete"></div>
          <div class="zeile"><label class="leise gv-regler">Zeit <input type="range" id="gk-zeit" min="0" max="100" step="1" aria-label="Zeit im Modell"></label><span id="gk-phase" class="leise"></span></div>
          <p class="leise">Die Zeit ist mit dem Modul „Viertel im Wandel“ gekoppelt.</p>
        </div>
      </div>
      <div>
        <article class="tafel">
          <h3>Das Diagramm lesen</h3>
          <p>Die x-Achse zeigt die fünf Phasen, die y-Achse den Anteil einer Gruppe an den Bewohnern des Viertels – ohne genaue Werte, denn das Modell beschreibt einen typischen Verlauf, keine Messung.</p>
          ${LESEN.map(([f, a]) => `<details><summary>${esc(f)}</summary><p>${esc(a)}</p></details>`).join('')}
        </article>
        <article class="tafel" id="gk-insitu" style="margin-top:16px"></article>
      </div>
    </div>`;

  function zeichneDiagramm() {
    const i = insitu(), t = g().t;
    $('gk-diagramm').innerHTML = kurvenSvg({ t, zeichnung: i.punkte, zeigeInsitu: i.aufgedeckt, gewaehlterPunkt: i.aufgedeckt ? null : i.gewaehlt });
    $('gk-miete').innerHTML = mieteSvg({ t, schalter: g().schalter, haeuser: HAEUSER });
    $('gk-zeit').value = Math.round(t * 20);
    const k = phaseAus(t);
    $('gk-zeit').setAttribute('aria-valuetext', `Phase ${k + 1}: ${PHASEN[k].name}`);
    $('gk-phase').textContent = `Phase ${k + 1}: ${PHASEN[k].name}`;
  }

  function zeichneAufgabe() {
    const i = insitu();
    const r = insituRueckmeldung(i.punkte);
    $('gk-insitu').innerHTML = `
      <h3>Aufgabe 3: Zeichne ein Modell der In-Situ-Gentrifizierung (M3, M5)</h3>
      <p>Lies M5: Viele Pioniere bleiben im Viertel, gründen Familien und richten sich ein. Verändere die <strong>gestrichelte Pionierkurve</strong> im Diagramm so, wie sie dann verlaufen würde. Tippe einen Punkt an (oder wähle ihn unten) und verschiebe ihn mit ▲ ▼.</p>
      <div class="zeile punktwahl" role="group" aria-label="Punkt wählen">${PUNKT_ZEITEN.map((_, n) => `<button class="chip" data-waehle="${n}" aria-pressed="${n === i.gewaehlt}" ${i.aufgedeckt ? 'disabled' : ''}>Ende Phase ${n + 1}</button>`).join('')}</div>
      <div class="zeile"><button data-schiebe="1" ${i.aufgedeckt ? 'disabled' : ''} aria-label="Punkt nach oben">▲ höher</button><button data-schiebe="-1" ${i.aufgedeckt ? 'disabled' : ''} aria-label="Punkt nach unten">▼ tiefer</button><button data-zuruecksetzen ${i.aufgedeckt ? 'disabled' : ''}>Kurve zurücksetzen</button></div>
      <label class="notiz" for="gk-notiz"><span class="leise">Begründe deinen Kurvenverlauf (mindestens ein Satz):</span></label>
      <textarea id="gk-notiz" rows="3" ${i.aufgedeckt ? 'readonly' : ''}>${esc(i.notiz)}</textarea>
      ${i.aufgedeckt
        ? `<div class="rueckmeldung ${r.ok ? 'gut' : 'hinweis'}"><strong>${r.ok ? 'Deine Kurve passt zur In-Situ-Gentrifizierung.' : 'Vergleiche deine Kurve mit der gestrichelten In-Situ-Kurve:'}</strong>${r.hinweise.map(h => `<p>${esc(h)}</p>`).join('')}
            <p>Bei In-Situ-Gentrifizierung bleiben die Pioniere im Viertel und werden selbst gesetzter – ihr Anteil sinkt am Ende kaum, die Gentrifier werden weniger stark. Der zyklische Verlauf aus M3 bricht ab (M5).</p>
            <p class="leise">Die gestrichelte Vergleichskurve ist eine qualitative Annahme, keine Messung. Im Modul „Viertel im Wandel“ ist jetzt der Schalter „In-Situ-Gentrifizierung“ freigeschaltet.</p></div>`
        : `<button class="primaer" id="gk-aufdecken" ${i.notiz.trim().length < 15 ? 'disabled' : ''}>Aufdecken und vergleichen</button><p class="leise" id="gk-aufdecken-hinweis">${i.notiz.trim().length < 15 ? 'Erst begründen, dann aufdecken.' : ''}</p>`}`;
  }

  function verschiebe(d) {
    const i = insitu();
    i.punkte[i.gewaehlt] = Math.max(0, Math.min(60, i.punkte[i.gewaehlt] + 3 * d));
    zeichneDiagramm();
  }

  $('gk-zeit').addEventListener('input', ev => { g().t = +ev.target.value / 20; zeichneDiagramm(); });
  $('gk-diagramm').addEventListener('click', ev => {
    const p = ev.target.closest('[data-punkt]');
    if (p && !insitu().aufgedeckt) { insitu().gewaehlt = +p.dataset.punkt; zeichneDiagramm(); zeichneAufgabe(); }
  });
  $('gk-insitu').addEventListener('click', ev => {
    const w = ev.target.closest('[data-waehle]'), s = ev.target.closest('[data-schiebe]');
    if (w) { insitu().gewaehlt = +w.dataset.waehle; zeichneDiagramm(); mitFokus($('gk-insitu'), zeichneAufgabe); }
    else if (s) verschiebe(+s.dataset.schiebe);
    else if (ev.target.closest('[data-zuruecksetzen]')) { insitu().punkte = PUNKT_ZEITEN.map(x => Math.round(kurvenwert('pioniere', x))); zeichneDiagramm(); }
    else if (ev.target.closest('#gk-aufdecken')) { insitu().aufgedeckt = true; g().insituFrei = true; zeichneDiagramm(); zeichneAufgabe(); }
  });
  $('gk-insitu').addEventListener('input', ev => {
    if (ev.target.id !== 'gk-notiz') return;
    insitu().notiz = ev.target.value;
    const kurz = ev.target.value.trim().length < 15;
    $('gk-aufdecken').disabled = kurz;
    $('gk-aufdecken-hinweis').textContent = kurz ? 'Erst begründen, dann aufdecken.' : '';
  });

  $('gk-zeitband').innerHTML = zeitbandSvg();
  return {
    zeige() { zeichneDiagramm(); zeichneAufgabe(); },
    verberge() {}
  };
}
