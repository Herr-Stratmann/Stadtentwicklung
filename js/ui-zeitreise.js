// Modul „Zeitreise“: historische Karte und heutiges Luftbild als feste Bilder mit Wischregler.
import { esc, $ } from './dom.js';
import { getMapUrl, bboxUm, pixelGroesse, DIENSTE, ladeHinweis } from './zeitreise.js';

export function erstelleZeitreiseModul({ AUSSCHNITTE }, speicher) {
  speicher.entwicklung ??= { notizen: {}, zeitreise: {}, detektiv: null };
  let ausschnitt = AUSSCHNITTE[0];
  let karte = ausschnitt.karten[0];
  let zoom = 1;
  let sichtbar = false;
  let ladeNr = 0, wecker = null;
  const WARTEZEIT = 15000;

  function zeichneWahl() {
    $('zr-ausschnitte').innerHTML = AUSSCHNITTE.map(a => `<button class="chip" data-ausschnitt="${esc(a.id)}" aria-pressed="${a.id === ausschnitt.id}">${esc(a.name)}</button>`).join('');
    $('zr-karten').innerHTML = '<span class="leise" style="align-self:center">Karte damals:</span>' + ausschnitt.karten.map(k =>
      `<button class="chip" data-karte="${k}" aria-pressed="${k === karte}">${esc(DIENSTE[k].name)}</button>`).join('');
  }

  function zeichneTafel() {
    const a = ausschnitt;
    $('zr-tafel').innerHTML = `
      <p class="leise">Thema: ${esc(a.thema)}</p>
      <h3>${esc(a.name)}</h3>
      <div class="auftrag"><strong>Auftrag:</strong> ${esc(a.auftrag)}
        <label class="notiz" for="zr-notiz"><span class="leise">Deine Notiz (wird in „Ergebnisse“ übernommen):</span></label>
        <textarea id="zr-notiz" rows="4">${esc(speicher.entwicklung.zeitreise[a.id] ?? '')}</textarea>
      </div>
      <details><summary>Selbstkontrolle</summary><p>${esc(a.selbstkontrolle)}</p></details>
      <p class="leise">Beleg: ${esc(a.beleg)}. Karten: Geobasis NRW, ${esc(DIENSTE[karte].name)}${DIENSTE[karte].hinweis ? ` (${esc(DIENSTE[karte].hinweis)})` : ''}; ${esc(DIENSTE.dop.name)}; Datenlizenz Deutschland – Zero – 2.0.</p>`;
    $('zr-notiz').addEventListener('input', ev => { speicher.entwicklung.zeitreise[a.id] = ev.target.value; });
  }

  function ladeBilder() {
    if (!sichtbar) return;
    const breiteCss = $('zr-rahmen').clientWidth || 800;
    const [w, h] = pixelGroesse(ausschnitt, Math.round(breiteCss * Math.min(window.devicePixelRatio || 1, 1.5) * zoom));
    const bbox = bboxUm(ausschnitt.lonlat, ausschnitt.breite, ausschnitt.hoehe);
    $('zr-inhalt').style.width = `${zoom * 100}%`;
    $('zr-inhalt').style.aspectRatio = `${ausschnitt.breite} / ${ausschnitt.hoehe}`;
    $('zr-marke-damals').textContent = `damals (${DIENSTE[karte].kurz})`;
    const nr = ++ladeNr;
    const st = { offen: 2, fehler: [], langsam: false };
    const melde = () => {
      if (nr !== ladeNr) return;
      const h = ladeHinweis(st);
      $('zr-status').textContent = h.text;
      $('zr-status').className = 'kartenstatus' + (h.warnung ? ' warnung' : '');
      $('zr-hinweis').textContent = h.warnung ? h.text : '';
      $('zr-hinweis').hidden = !h.warnung;
    };
    clearTimeout(wecker);
    wecker = setTimeout(() => { st.langsam = true; melde(); }, WARTEZEIT);
    melde();
    for (const [id, dienst] of [['zr-damals', karte], ['zr-heute', 'dop']]) {
      const img = $(id);
      img.onload = () => { st.offen--; melde(); };
      img.onerror = () => { st.offen--; st.fehler.push(DIENSTE[dienst].name); melde(); };
      img.src = getMapUrl(dienst, bbox, w, h);
    }
  }

  function setzeAnteil(prozent) {
    const p = Math.max(0, Math.min(100, prozent));
    $('zr-damals').style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    $('zr-griff').style.left = `${p}%`;
    $('zr-regler').value = p;
  }

  $('zr-ausschnitte').addEventListener('click', ev => {
    const b = ev.target.closest('[data-ausschnitt]');
    if (!b) return;
    ausschnitt = AUSSCHNITTE.find(a => a.id === b.dataset.ausschnitt);
    if (!ausschnitt.karten.includes(karte)) karte = ausschnitt.karten[0];
    zeichneWahl(); zeichneTafel(); ladeBilder();
  });
  $('zr-karten').addEventListener('click', ev => {
    const b = ev.target.closest('[data-karte]');
    if (!b) return;
    karte = b.dataset.karte;
    zeichneWahl(); zeichneTafel(); ladeBilder();
  });
  $('zr-regler').addEventListener('input', ev => setzeAnteil(+ev.target.value));
  document.querySelector('.zr-steuerung').addEventListener('click', ev => {
    const b = ev.target.closest('[data-zoom]');
    if (!b) return;
    zoom = +b.dataset.zoom;
    document.querySelectorAll('.zr-steuerung [data-zoom]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    ladeBilder();
  });
  // Griff ziehen (Finger oder Maus)
  const griff = $('zr-griff');
  griff.addEventListener('pointerdown', ev => {
    griff.setPointerCapture(ev.pointerId);
    const bewegen = e => { const r = $('zr-inhalt').getBoundingClientRect(); setzeAnteil(((e.clientX - r.left) / r.width) * 100); };
    const ende = () => { griff.removeEventListener('pointermove', bewegen); griff.removeEventListener('pointerup', ende); griff.removeEventListener('pointercancel', ende); };
    griff.addEventListener('pointermove', bewegen); griff.addEventListener('pointerup', ende); griff.addEventListener('pointercancel', ende);
  });

  zeichneWahl();
  zeichneTafel();
  setzeAnteil(50);

  return {
    zeige() { sichtbar = true; ladeBilder(); },
    verberge() { sichtbar = false; clearTimeout(wecker); ladeNr++; }
  };
}
