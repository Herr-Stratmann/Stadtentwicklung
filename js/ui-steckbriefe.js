// Modul 1: Epochen-Filter, 3D-Modell (im Mittelpunkt), Steckbrief, Karte der Beispielstädte und Vergleich Schwarzplan/Luftbild.
import { zeigeKarte } from './karte.js';
import { esc, $, ausschnittUm, beleg, statusText } from './dom.js';
import { erstelleModellAnsicht, webglMoeglich } from './modell3d.js';
import { MODELLE, FORMMODELLE } from './modelle/epochen3d.js';

const EUROPA = { zentrum: [10, 50], zoom: { start: 4, min: 3, max: 7 }, grenzen: [[-15, 33], [35, 63]] };

export function erstelleEpochenModul({ EPOCHEN, MERKMALE, STAEDTE }) {
  const merkmal = Object.fromEntries(MERKMALE.map(m => [m.id, m]));
  let epoche = EPOCHEN[0].id;
  let form = null;   // gewählte Form innerhalb einer Epoche (z. B. Residenzstadt in der Frühen Neuzeit)
  const aktuelleEpoche = () => EPOCHEN.find(x => x.id === epoche);
  const aktuelleForm = () => aktuelleEpoche().formen?.find(f => f.id === form) ?? null;
  let stadtId = null;
  let europa = null;
  let marker = [];
  let vergleich = [];
  // 3D-Modell: ein dauerhaftes Fenster, das bei jedem Neuzeichnen des Steckbriefs wieder eingehängt wird.
  let modus = webglMoeglich() ? '3d' : 'schema';
  let ansicht3d = null;
  let sichtbar = false;
  const rahmen3d = document.createElement('div');
  rahmen3d.className = 'modellrahmen';
  rahmen3d.innerHTML = `
    <div class="buehne3d" aria-label="3D-Modell, mit Finger oder Maus drehbar"></div>
    <div class="modell-steuerung">
      <label>Draufsicht <input type="range" class="kippen" min="0" max="100" value="0" aria-label="Blickwinkel"> Schrägansicht</label>
      <button class="chip etiketten-knopf" aria-pressed="true">Beschriftung</button>
      <button class="chip zurueck-knopf">Ansicht zurücksetzen</button>
    </div>`;
  const kipper = rahmen3d.querySelector('.kippen');
  kipper.addEventListener('input', () => ansicht3d?.kippe(+kipper.value));
  rahmen3d.querySelector('.etiketten-knopf').addEventListener('click', ev => {
    const an = ev.currentTarget.getAttribute('aria-pressed') !== 'true';
    ev.currentTarget.setAttribute('aria-pressed', String(an));
    ansicht3d?.etiketten(an);
  });
  rahmen3d.querySelector('.zurueck-knopf').addEventListener('click', () => { kipper.value = 0; ansicht3d?.kippe(0); ansicht3d?.zuruecksetzen(); });

  function zeige3d() {
    const platz = $('modell-platz');
    if (!platz) return;
    if (modus !== '3d' || !sichtbar) return;
    platz.replaceChildren(rahmen3d);
    try {
      if (!ansicht3d) { ansicht3d = erstelleModellAnsicht(rahmen3d.querySelector('.buehne3d')); ansicht3d.kippe(+kipper.value); }
      ansicht3d.zeige(form ? FORMMODELLE[form]() : MODELLE[epoche]());
    } catch (fehler) {
      console.warn('3D-Modell nicht verfügbar', fehler);
      ansicht3d = null;
      modus = 'schema';
      zeichneSteckbrief();
    }
  }

  const staedteDerEpoche = () => STAEDTE.filter(s => s.epochen.includes(epoche) && (!form || !s.form || s.form === form));

  function zeichneFilter() {
    $('epochen-filter').innerHTML = EPOCHEN.map(e =>
      `<button class="chip" data-epoche="${esc(e.id)}" aria-pressed="${e.id === epoche}">${esc(e.name)}</button>`).join('');
  }

  function zeichneSteckbrief() {
    const e = aktuelleEpoche();
    const f = aktuelleForm();
    const staedte = staedteDerEpoche();
    const merkmalIds = f ? f.merkmale : e.merkmale;
    $('modell-kopf').innerHTML = `
      <h3 class="modell-titel">Typischer Grundriss: ${esc(e.name)}${f ? ` – ${esc(f.name)}` : ''}</h3>
      <div class="modell-kopf-zeile">
      ${e.formen ? `<div class="chips" role="group" aria-label="Formen der Stadtgründung in dieser Epoche">${e.formen.map(x =>
        `<button class="chip" data-form="${esc(x.id)}" aria-pressed="${x.id === form}">${esc(x.name)}</button>`).join('')}</div>` : ''}
      ${webglMoeglich() ? `<div class="chips" role="group" aria-label="Darstellung">
        <button class="chip" data-modus="3d" aria-pressed="${modus === '3d'}">3D-Modell</button>
        <button class="chip" data-modus="schema" aria-pressed="${modus === 'schema'}">Grundriss-Schema</button></div>` : ''}
      </div>`;
    if (modus === 'schema') $('modell-platz').innerHTML = `<div class="schema" aria-label="Grundriss-Schema ${esc(f ? f.name : e.name)} (eigene Zeichnung)">${f ? f.schemaSvg : e.schemaSvg}</div>`;
    $('modell-hinweis').textContent = modus === '3d' ? 'Modell: eigene, stark vereinfachte Rekonstruktion eines typischen Grundrisses, keine reale Stadt. Drehen mit einem Finger, verschieben mit zwei Fingern, zoomen mit Spreizen.' : 'Schema: eigene, stark vereinfachte Zeichnung';
    $('steckbrief').innerHTML = `
      <h3>${esc(e.name)}</h3>
      <p class="leise">${esc(e.zeitraum)}</p>
      <p>${esc(e.kurz)}</p>
      ${f ? `<div class="formwahl"><p><strong>${esc(f.name)}</strong> <span class="leise">· Beispiel: ${esc(f.beispiel)}</span><br>${esc(f.text)}</p></div>` : ''}
      <h3>Typische Merkmale im Grundriss${f ? ` – ${esc(f.name)}` : ''}</h3>
      <ul class="merkmalliste">${merkmalIds.map(id => `<li>${esc(merkmal[id].text)}${merkmal[id].ergaenzt ? '<span class="etikett">nicht aus Diercke</span>' : ''}</li>`).join('')}</ul>
      <p class="leise">Beleg: ${esc(e.quelle)}</p>
      <div class="auftrag auftrag-schritte">
        <strong>Auftrag</strong>
        <ol>
          <li><span class="schritt-titel">Wähle eine Beispielstadt ${f ? 'dieser Form' : 'dieser Epoche'}:</span> Tippe auf einen Namen (oder auf einen Punkt in der Karte unten).
            <div class="chips stadtwahl" role="group" aria-label="Beispielstädte">${staedte.map(s =>
              `<button class="chip stadt-knopf" data-stadt="${esc(s.id)}" aria-pressed="${s.id === stadtId}">${esc(s.name)} ›</button>`).join('')}</div></li>
          <li>${stadtId ? 'Weiter unten siehst du' : 'Weiter unten erscheinen dann'} Schwarzplan und Luftbild der Stadt. Vergleiche sie mit dem ${modus === '3d' ? '3D-Modell' : 'Schema'}.</li>
          <li>Notiere drei Merkmale, die du wiederfindest, und begründe damit die Zuordnung zur Epoche.</li>
          ${e.formen ? '<li>Sieh dir danach auch die anderen Formen an: Was haben sie gemeinsam, worin unterscheiden sie sich?</li>' : ''}
        </ol>
      </div>`;
    zeige3d();
  }

  function setzeMarker() {
    marker.forEach(m => m.remove());
    if (!europa) { marker = []; return; }
    marker = staedteDerEpoche().map(s => {
      const el = document.createElement('button');
      el.className = 'marker' + (s.id === stadtId ? ' gewaehlt' : '');
      el.setAttribute('aria-label', s.name);
      el.dataset.stadt = s.id;
      const name = document.createElement('span');
      name.className = 'marker-name';
      name.textContent = s.name;
      el.append(name);
      return new maplibregl.Marker({ element: el }).setLngLat(s.lonlat).addTo(europa.map);
    });
  }

  function zeichneBeispiel() {
    vergleich.forEach(k => k.zerstoere());
    vergleich = [];
    const box = $('beispiel');
    const s = STAEDTE.find(x => x.id === stadtId);
    if (!s) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = `
      <h3>${esc(s.name)}</h3>
      <p class="leise">${esc(s.datum)}${s.einordnung ? ` · ${esc(s.einordnung)}` : ''}</p>
      <div class="vergleich">
        <figure><div id="vergleich-schwarzplan" class="karte-mittel"></div><figcaption id="vs-status">Schwarzplan</figcaption></figure>
        <figure><div id="vergleich-luftbild" class="karte-mittel"></div><figcaption id="vl-status">Luftbild</figcaption></figure>
      </div>
      <details><summary>Selbstkontrolle: Was ist hier zu erkennen?</summary>
        <ul class="merkmalliste">${s.merkmale.map(id => `<li>${esc(merkmal[id].text)}${merkmal[id].ergaenzt ? '<span class="etikett">nicht aus Diercke</span>' : ''}</li>`).join('')}</ul>
        <p class="leise">Belege: ${s.belege.map(beleg).join(' · ')}</p>
      </details>`;
    const aus = ausschnittUm(s.lonlat, { start: 16, min: 14, max: 18 }, 0.03, 0.02);
    vergleich.push(zeigeKarte($('vergleich-schwarzplan'), aus, 'schwarzplan', { land: s.land, onStatus: st => { $('vs-status').textContent = statusText(st); } }));
    vergleich.push(zeigeKarte($('vergleich-luftbild'), aus, 'luftbild', { land: s.land, onStatus: st => { $('vl-status').textContent = statusText(st); } }));
  }

  function waehleEpoche(id) {
    epoche = id;
    form = aktuelleEpoche().formen?.[0].id ?? null;
    stadtId = null;
    zeichneFilter();
    zeichneSteckbrief();
    zeichneBeispiel();
    if (europa) setzeMarker();
  }

  function waehleStadt(id) {
    stadtId = id;
    const s = STAEDTE.find(x => x.id === id);
    if (form && s?.form) form = s.form;
    zeichneSteckbrief();
    setzeMarker();
    zeichneBeispiel();
    $('beispiel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('epochen-filter').addEventListener('click', ev => {
    const b = ev.target.closest('[data-epoche]');
    if (b) waehleEpoche(b.dataset.epoche);
  });
  function klickModellOderSteckbrief(ev) {
    const m = ev.target.closest('[data-modus]');
    if (m) { modus = m.dataset.modus; zeichneSteckbrief(); return; }
    const fo = ev.target.closest('[data-form]');
    if (fo) {
      form = fo.dataset.form;
      if (!staedteDerEpoche().some(x => x.id === stadtId)) stadtId = null;
      zeichneSteckbrief();
      setzeMarker();
      zeichneBeispiel();
      return;
    }
    const b = ev.target.closest('[data-stadt]');
    if (b) waehleStadt(b.dataset.stadt);
  }
  $('steckbrief').addEventListener('click', klickModellOderSteckbrief);
  $('modell-kopf').addEventListener('click', klickModellOderSteckbrief);
  $('europakarte').addEventListener('click', ev => {
    const b = ev.target.closest('[data-stadt]');
    if (b) waehleStadt(b.dataset.stadt);
  });

  zeichneFilter();
  zeichneSteckbrief();

  return {
    zeige() {
      sichtbar = true;
      zeige3d();
      if (europa || typeof maplibregl === 'undefined') return;
      europa = zeigeKarte($('europakarte'), EUROPA, 'karte', { land: 'DE', onStatus: st => { $('europakarte-status').textContent = st.zustand === 'bereit' ? 'Tippe auf einen Punkt, um die Stadt zu öffnen.' : statusText(st); } });
      setzeMarker();
      zeichneBeispiel();
    },
    verberge() {
      sichtbar = false;
      ansicht3d?.zerstoere();
      ansicht3d = null;
      marker.forEach(m => m.remove());
      marker = [];
      europa?.zerstoere();
      europa = null;
      vergleich.forEach(k => k.zerstoere());
      vergleich = [];
    }
  };
}
