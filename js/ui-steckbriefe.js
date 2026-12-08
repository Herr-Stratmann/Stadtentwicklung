// Modul 1: Epochen-Filter, Europakarte mit Beispielstädten, Steckbrief und Vergleich Schwarzplan/Luftbild.
import { zeigeKarte } from './karte.js';
import { esc, $, ausschnittUm, beleg, statusText } from './dom.js';

const EUROPA = { zentrum: [10, 50], zoom: { start: 4, min: 3, max: 7 }, grenzen: [[-15, 33], [35, 63]] };

export function erstelleEpochenModul({ EPOCHEN, MERKMALE, STAEDTE }) {
  const merkmal = Object.fromEntries(MERKMALE.map(m => [m.id, m]));
  let epoche = EPOCHEN[0].id;
  let stadtId = null;
  let europa = null;
  let marker = [];
  let vergleich = [];

  const staedteDerEpoche = () => STAEDTE.filter(s => s.epochen.includes(epoche));

  function zeichneFilter() {
    $('epochen-filter').innerHTML = EPOCHEN.map(e =>
      `<button class="chip" data-epoche="${esc(e.id)}" aria-pressed="${e.id === epoche}">${esc(e.name)}</button>`).join('');
  }

  function zeichneSteckbrief() {
    const e = EPOCHEN.find(x => x.id === epoche);
    const staedte = staedteDerEpoche();
    $('steckbrief').innerHTML = `
      <h3>${esc(e.name)}</h3>
      <p class="leise">${esc(e.zeitraum)}</p>
      <p>${esc(e.kurz)}</p>
      <div class="schema" aria-label="Grundriss-Schema ${esc(e.name)} (eigene Zeichnung)">${e.schemaSvg}</div>
      <p class="leise">Schema: eigene, stark vereinfachte Zeichnung</p>
      <h3>Typische Merkmale im Grundriss</h3>
      <ul class="merkmalliste">${e.merkmale.map(id => `<li>${esc(merkmal[id].text)}${merkmal[id].ergaenzt ? '<span class="etikett">nicht aus Diercke</span>' : ''}</li>`).join('')}</ul>
      <p class="leise">Beleg: ${esc(e.quelle)}</p>
      <div class="auftrag"><strong>Auftrag:</strong> Wähle eine Stadt dieser Epoche (Karte oder Liste). Vergleiche Schwarzplan und Luftbild mit dem Schema. Notiere drei Merkmale, die du wiederfindest, und begründe damit die Zuordnung zur Epoche.</div>
      <div class="chips" role="group" aria-label="Städte dieser Epoche">${staedte.map(s =>
        `<button class="chip" data-stadt="${esc(s.id)}" aria-pressed="${s.id === stadtId}">${esc(s.name)}</button>`).join('')}</div>`;
  }

  function setzeMarker() {
    marker.forEach(m => m.remove());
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
    stadtId = null;
    zeichneFilter();
    zeichneSteckbrief();
    zeichneBeispiel();
    if (europa) setzeMarker();
  }

  function waehleStadt(id) {
    stadtId = id;
    zeichneSteckbrief();
    setzeMarker();
    zeichneBeispiel();
    $('beispiel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('epochen-filter').addEventListener('click', ev => {
    const b = ev.target.closest('[data-epoche]');
    if (b) waehleEpoche(b.dataset.epoche);
  });
  $('steckbrief').addEventListener('click', ev => {
    const b = ev.target.closest('[data-stadt]');
    if (b) waehleStadt(b.dataset.stadt);
  });
  $('europakarte').addEventListener('click', ev => {
    const b = ev.target.closest('[data-stadt]');
    if (b) waehleStadt(b.dataset.stadt);
  });

  zeichneFilter();
  zeichneSteckbrief();

  return {
    zeige() {
      if (europa) return;
      europa = zeigeKarte($('europakarte'), EUROPA, 'karte', { land: 'DE', onStatus: st => { $('europakarte-status').textContent = st.zustand === 'bereit' ? 'Tippe auf einen Punkt, um die Stadt zu öffnen.' : statusText(st); } });
      setzeMarker();
      zeichneBeispiel();
    },
    verberge() {
      marker.forEach(m => m.remove());
      marker = [];
      europa?.zerstoere();
      europa = null;
      vergleich.forEach(k => k.zerstoere());
      vergleich = [];
    }
  };
}
