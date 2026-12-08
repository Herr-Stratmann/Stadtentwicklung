// Kartenanzeige mit MapLibre (global maplibregl, per <script> geladen).
// Hält für die ganze Sitzung fest, welche Luftbildquellen ausgefallen sind.
import { baueStil } from './stil.js';
import { waehleLuftbildQuelle, anfangsAusfaelle, luftbildNachAusfall, bewerteLaden, LADE_TIMEOUT_MS } from './quellen.js';

const sitzung = { esriKey: '', ausgefallen: anfangsAusfaelle('') };

export function setzeEsriKey(key) {
  sitzung.esriKey = key || '';
  sitzung.ausgefallen = anfangsAusfaelle(sitzung.esriKey);
}

export const luftbildVerfuegbar = land => waehleLuftbildQuelle(land, sitzung.ausgefallen) !== null;

// ausschnitt: {zentrum:[lon,lat], zoom:{start,min,max}, grenzen:[[w,s],[o,n]]}
// opt: {land, onStatus({ansicht, quelle, zustand}), interaktiv, ersatzAnsicht (bei Luftbild-Ausfall, Standard 'karte')}
export function zeigeKarte(container, ausschnitt, ansicht, opt = {}) {
  const roh = opt.onStatus ?? (() => {});
  let luftbildAusgefallen = false;
  const melde = st => roh({ ...st, luftbildAusgefallen: luftbildAusgefallen && st.ansicht !== 'luftbild' });
  const hinweis = document.createElement('div');
  hinweis.className = 'karte-laedt';
  hinweis.textContent = 'Karte lädt …';
  container.classList.add('karte-rahmen');

  let map;
  try {
    map = new maplibregl.Map({
    container, style: { version: 8, sources: {}, layers: [] },
    center: ausschnitt.zentrum, zoom: ausschnitt.zoom.start,
    minZoom: ausschnitt.zoom.min, maxZoom: ausschnitt.zoom.max,
    maxBounds: ausschnitt.grenzen, pixelRatio: 1,
    dragRotate: false, pitchWithRotate: false, touchPitch: false,
    attributionControl: { compact: true }, interactive: opt.interaktiv !== false
    });
  } catch (fehler) {
    // z. B. kein WebGL oder eine Umgebung, die die Kartenbibliothek blockiert (Vorschau-Fenster)
    hinweis.textContent = 'Karte kann hier nicht angezeigt werden. Bitte die Seite direkt im Browser öffnen.';
    hinweis.className = 'karte-fehler';
    container.append(hinweis);
    roh({ ansicht, quelle: null, zustand: 'ausgefallen', fehler: true });
    return { map: null, ansicht, wechsleAnsicht() {}, zerstoere() { hinweis.remove(); } };
  }
  map.touchZoomRotate.disableRotation();
  // Nach dem ersten Layout und nach jedem Stilwechsel die Größe neu messen (iPad-Drehung, spät gesetzte Höhen).
  requestAnimationFrame(() => map.resize());
  map.once('load', () => map.resize());
  container.append(hinweis);

  let lauf = 0; // verhindert, dass alte Ladevorgänge neue überschreiben
  let aktuell = null;

  const zeige = (ziel) => {
    const nr = ++lauf;
    aktuell = ziel;
    hinweis.hidden = false;
    hinweis.textContent = 'Karte lädt …';
    if (ziel !== 'luftbild') {
      let kacheln = 0;
      const zaehle = e => { if (e.sourceId === 'omt' && e.tile) kacheln++; };
      map.on('data', zaehle);
      map.setStyle(baueStil(ziel), { diff: false });
      melde({ ansicht: ziel, quelle: 'openfreemap', zustand: 'laedt' });
      const langsam = setTimeout(() => { if (nr === lauf) { hinweis.textContent = 'Lädt langsam …'; melde({ ansicht: ziel, quelle: 'openfreemap', zustand: 'langsam' }); } }, LADE_TIMEOUT_MS);
      map.once('idle', () => {
        clearTimeout(langsam);
        map.off('data', zaehle);
        if (nr !== lauf) return;
        const ergebnis = bewerteLaden(kacheln, 'idle');
        hinweis.textContent = 'Karte nicht erreichbar';
        hinweis.hidden = ergebnis === 'bereit';
        melde({ ansicht: ziel, quelle: 'openfreemap', zustand: ergebnis === 'bereit' ? 'bereit' : 'ausgefallen' });
      });
      return;
    }
    const quelle = waehleLuftbildQuelle(opt.land, sitzung.ausgefallen);
    if (!quelle) {
      luftbildAusgefallen = true;
      melde({ ansicht: 'luftbild', quelle: null, zustand: 'ausgefallen' });
      zeige(opt.ersatzAnsicht ?? 'karte');
      return;
    }
    let geladen = 0;
    let erledigt = false;
    const ausfall = () => {
      if (erledigt || nr !== lauf) return;
      erledigt = true;
      sitzung.ausgefallen = luftbildNachAusfall(opt.land, sitzung.ausgefallen, quelle.id).ausgefallen;
      zeige('luftbild');
    };
    const beiDaten = e => { if (e.sourceId === 'luftbild' && e.tile) geladen++; };
    map.on('data', beiDaten);
    map.setStyle(baueStil('luftbild', { quelle, esriKey: sitzung.esriKey }), { diff: false });
    melde({ ansicht: 'luftbild', quelle: quelle.id, zustand: 'laedt' });
    const timer = setTimeout(() => {
      if (nr !== lauf || erledigt) return;
      if (bewerteLaden(geladen, 'timeout') === 'ausfall') { ausfall(); return; }
      hinweis.textContent = 'Lädt langsam …';
      melde({ ansicht: 'luftbild', quelle: quelle.id, zustand: 'langsam' });
    }, LADE_TIMEOUT_MS);
    map.once('idle', () => {
      clearTimeout(timer);
      map.off('data', beiDaten);
      if (nr !== lauf || erledigt) return;
      if (bewerteLaden(geladen, 'idle') === 'ausfall') { ausfall(); return; }
      erledigt = true;
      hinweis.hidden = true;
      melde({ ansicht: 'luftbild', quelle: quelle.id, zustand: 'bereit' });
    });
  };

  map.on('error', () => {}); // Kachelfehler nicht in die Konsole werfen; Ausfall erkennt idle/Timeout
  zeige(ansicht);

  return {
    map,
    get ansicht() { return aktuell; },
    wechsleAnsicht: zeige,
    zerstoere() { lauf++; map.remove(); hinweis.remove(); }
  };
}
