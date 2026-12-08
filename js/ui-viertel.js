// Modul „Ein Viertel im Wandel“: Zeitleiste über die fünf Phasen (D 198 M3), 3D-Viertel, Steckbrief, Haus-Aufriss, Eingriffe.
import { esc, $ } from './dom.js';
import { webglMoeglich } from './modell3d.js';
import { erstelleViertelAnsicht } from './viertel3d.js';
import { HAEUSER, STADTRAND, PIONIERSTRASSE } from './modelle/viertel.js';
import { phaseAus, hausStufe, sanierungLaeuft, verteileBewohner, miete, bewegungZeigen, naechsterHalt } from './gentri.js';
import { hausAufrissSvg } from './aufriss.js';
import { heldenImViertel } from './ld.js';
import { LD_KARTEN } from '../daten/ld-karten.js';
import { STUFEN_FARBEN, GRUPPEN_FARBEN } from './gentri-farben.js';
import { GRUPPEN, PHASEN, M9_STUFEN, HAUSSTUFEN, M7, RENT_GAP, SCHALTER, SCHALTER_KENNZEICHNUNG, PHASE_BELEG } from '../daten/gentrifizierung.js';

export const neuerGentriZustand = () => ({ t: 0.5, schalter: {}, insituFrei: false, ld: {}, m9: {}, modelltest: [], notizen: {}, insitu: null });

export function erstelleViertelModul(speicher) {
  speicher.gentri ??= neuerGentriZustand();
  const g = () => speicher.gentri;
  let ansicht = null, ebene = 'zustand', gewaehlt = null, laeuft = null, letztePhase = -1, heldenSchluessel = null, angesagtePhase = -1, vorher = null;

  $('gv-inhalt').innerHTML = `
    <div class="gv-zeit">
      <div class="chips" id="gv-phasen" role="group" aria-label="Phase wählen">${PHASEN.map((p, k) => `<button class="chip" data-phase="${k}">${k + 1} · ${esc(p.kurz)}</button>`).join('')}</div>
      <div class="zeile">
        <button class="primaer" id="gv-abspielen">▶ Abspielen</button>
        <label class="leise gv-regler">Zeit <input type="range" id="gv-zeitregler" min="0" max="100" step="1" aria-label="Zeit im Modell"></label>
        <span id="gv-phase-anzeige" class="leise" aria-live="polite"></span>
      </div>
    </div>
    <div class="zwei koeln-zwei">
      <div class="klebt">
        <nav class="pfad" id="gv-pfad" aria-label="Ebene"></nav>
        <div class="buehne3d buehne-viertel" id="gv-buehne" aria-label="3D-Modell des Viertels, mit Finger oder Maus drehbar; Haus antippen für den Aufriss"></div>
        <div class="zeile">
          <div class="chips" id="gv-ebenen" role="group" aria-label="Darstellung">${[['zustand', 'Zustand der Häuser'], ['miete', 'Miete'], ['bewohner', 'Bewohner']].map(([id, n]) => `<button class="chip" data-ebene="${id}">${n}</button>`).join('')}</div>
          <div class="chips" id="gv-kamera" role="group" aria-label="Blick">${[['schraeg', 'Schräg'], ['oben', 'Von oben']].map(([id, n]) => `<button class="chip" data-kamera="${id}" aria-pressed="${id === 'schraeg'}">${n}</button>`).join('')}</div>
        </div>
        <div class="legende" id="gv-legende"></div>
      </div>
      <div>
        <article class="tafel" id="gv-tafel"></article>
        <div class="tafel" id="gv-schalter" style="margin-top:16px"></div>
      </div>
    </div>`;

  function rechne() {
    const { t, schalter } = g();
    const stufen = HAEUSER.map(h => hausStufe(h, t, schalter));
    const faktor = m => schalter.bremse ? 6 + (m - 6) * 0.8 : m;
    const bewohner8 = verteileBewohner(t, schalter, HAEUSER, 8);
    return {
      stufen, sanierung: HAEUSER.map(h => sanierungLaeuft(h, t, schalter)),
      mieten: stufen.map(s => faktor(HAUSSTUFEN[s].mieteAnnahme)), bewohner8,
      bewohner: bewohner8.map(w => [w[0], w[3], w[6]]), mitte: miete(t, schalter, HAEUSER)
    };
  }

  function steckbrief(k, r) {
    const p = PHASEN[k], m9 = M9_STUFEN.find(s => s.id === p.m9);
    const anzahl = HAUSSTUFEN.map((_, s) => r.stufen.filter(x => x === s).length);
    return `
      <p class="leise">Phase ${k + 1} von 5 · Kulturentwicklung (M9): ${esc(m9.name)}</p>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.text)}</p>
      <ul class="merkmalliste">${p.punkte.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="m9-kasten"><strong>M9 · ${esc(m9.name)}</strong>
        <dl><dt>Akteure</dt><dd>${esc(m9.akteure)}</dd><dt>Kontext</dt><dd>${esc(m9.kontext)}</dd><dt>Orte</dt><dd>${esc(m9.orte)}</dd></dl></div>
      <p id="gv-kennzahlen" class="leise">${kennzahlen(anzahl, r.mitte)}</p>
      ${k >= 2 ? `<details open><summary>Warum jetzt saniert wird: Rent Gap (M10)</summary><p>${esc(RENT_GAP)}</p></details>` : ''}
      <details><summary>Dimensionen der Gentrifizierung (M7)</summary><ul class="merkmalliste">${M7.map(d => `<li><strong>${esc(d.name)}:</strong> ${esc(d.text)}</li>`).join('')}</ul></details>
      <div class="auftrag"><strong>Auftrag (Aufg. 1):</strong> Spiele das Modell Phase für Phase ab. Beschreibe, wer zuzieht, wer wegzieht und wie sich Häuser, Läden und Mieten verändern. Erkläre den doppelten Invasions-Sukzessions-Zyklus.
        <label class="notiz" for="gv-notiz"><span class="leise">Deine Notiz (wird in „Ergebnisse“ übernommen):</span></label>
        <textarea id="gv-notiz" rows="4">${esc(g().notizen.viertel ?? '')}</textarea></div>
      <p class="leise">Beleg: ${esc(PHASE_BELEG)}. Modell: eigenes, stark vereinfachtes Viertel.</p>`;
  }
  const kennzahlen = (anzahl, m) => `Im Modell: Miete im Mittel ca. ${m.toFixed(1).replace('.', ',')} €/m² (Annahme) · Häuser: ${HAUSSTUFEN.map((h, s) => anzahl[s] ? `${anzahl[s]} ${h.name}` : '').filter(Boolean).join(', ')}`;

  function aufriss(r) {
    const i = gewaehlt - 1, h = HAEUSER[i], s = r.stufen[i];
    const z = Object.fromEntries(GRUPPEN.map(x => [x.id, r.bewohner8[i].filter(y => y === x.id).length]));
    const wohnungen = r.bewohner8[i].slice(0, h.stockwerke * 2);
    while (wohnungen.length < h.stockwerke * 2) wohnungen.push(r.bewohner8[i][wohnungen.length % 8]);
    return `
      <p class="leise">Haus ${h.nr} · Stufe: ${esc(HAUSSTUFEN[s].name)}${r.sanierung[i] ? ' · Sanierung läuft' : ''}${g().schalter.gemeinwohl && h.gemeinwohl ? ' · Gemeinwohl-Haus' : ''}</p>
      <div class="aufriss">${hausAufrissSvg({ haus: h, stufe: s, sanierung: r.sanierung[i], wohnungen, miete: r.mieten[i], laden: HAUSSTUFEN[s].laden })}</div>
      <p>Bewohner: ${GRUPPEN.filter(x => z[x.id]).map(x => `<span class="legende-punkt" style="background:${GRUPPEN_FARBEN[x.id]}"></span>${esc(x.name)}`).join(' · ')}</p>
      <p class="leise">Schiebe die Zeit weiter und beobachte, wie sich dasselbe Haus verändert. Die Verteilung auf die Wohnungen ist schematisch.</p>
      <button id="gv-zurueck">‹ Zurück zum Viertel</button>`;
  }

  function legende() {
    const punkt = (f, t) => `<span class="legende-eintrag"><span class="legende-punkt" style="background:${f}"></span>${esc(t)}</span>`;
    const teile = ebene === 'zustand' ? HAUSSTUFEN.map((h, s) => punkt(STUFEN_FARBEN[s], h.name)).concat(punkt('#e0a800', 'Gerüst: Sanierung läuft'))
      : ebene === 'miete' ? [`<span class="legende-eintrag">Dachfarbe = Miete (Annahme): <span class="mietskala"></span> 6 → 15 €/m²</span>`]
        : [];
    return teile.join('') + `<div class="leise">Figuren = Bewohner: ${GRUPPEN.map(x => punkt(GRUPPEN_FARBEN[x.id], x.name)).join('')} Figuren, die von links ins Viertel laufen, ziehen zu; Figuren, die zum Stadtrand laufen, ziehen weg – nicht jeder Wegzug ist Verdrängung.</div>`;
  }

  function schalterTafel() {
    const s = g().schalter;
    return `<h3>Was wäre, wenn …? Eingriffe der Stadt <span class="etikett">${esc(SCHALTER_KENNZEICHNUNG)}</span></h3>
      ${SCHALTER.map(x => `<label class="schalter"><input type="checkbox" data-schalter="${x.id}" ${s[x.id] ? 'checked' : ''}> <span><strong>${esc(x.name)}</strong><br><span class="leise">${esc(x.text)}</span></span></label>`).join('')}
      ${g().insituFrei
        ? `<label class="schalter"><input type="checkbox" data-schalter="insitu" ${s.insitu ? 'checked' : ''}> <span><strong>In-Situ-Gentrifizierung (M5)</strong><br><span class="leise">Pioniere bleiben im Viertel und werden selbst gesetzter. Vergleiche mit deiner Zeichnung aus Modul 2.</span></span></label>`
        : '<p class="leise">Die In-Situ-Variante (M5) wird freigeschaltet, wenn du in Modul 2 („Kurven“) Aufgabe 3 gezeichnet und aufgedeckt hast.</p>'}`;
  }

  function zeichne() {
    const { t } = g(), k = phaseAus(t), r = rechne();
    const jetzt = { t, schalter: { ...g().schalter } };
    const uebergang = !!vorher && bewegungZeigen(vorher, jetzt);
    vorher = jetzt;
    $('gv-zeitregler').value = Math.round(t * 20);
    $('gv-zeitregler').setAttribute('aria-valuetext', `Phase ${k + 1}: ${PHASEN[k].name}`);
    document.querySelectorAll('#gv-phasen [data-phase]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.phase === k)));
    document.querySelectorAll('#gv-ebenen [data-ebene]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ebene === ebene)));
    if (k !== angesagtePhase) { angesagtePhase = k; $('gv-phase-anzeige').textContent = `Phase ${k + 1} von 5: ${PHASEN[k].name}`; }
    $('gv-pfad').innerHTML = gewaehlt ? `<button class="pfad-knopf" data-pfad="viertel">Viertel</button> › <span>Haus ${gewaehlt}</span>` : '<span>Viertel</span>';
    if (gewaehlt) $('gv-tafel').innerHTML = aufriss(r);
    else if (k !== letztePhase || !$('gv-kennzahlen')) $('gv-tafel').innerHTML = steckbrief(k, r);
    else $('gv-kennzahlen').textContent = kennzahlen(HAUSSTUFEN.map((_, s) => r.stufen.filter(x => x === s).length), r.mitte);
    letztePhase = gewaehlt ? -1 : k;
    $('gv-legende').innerHTML = legende();
    ansicht?.setze({ ...r, ebene, gemeinwohl: !!g().schalter.gemeinwohl, gewaehlt }, { uebergang });
    const h = g().ldImViertel === false ? [] : heldenImViertel(g().ld.antworten ?? {}, LD_KARTEN, t, g().ld.geprueft ?? {});
    const schluessel = h.map(x => `${x.id}:${x.gruppe}:${x.bewegung}`).join();
    if (ansicht && schluessel !== heldenSchluessel) { heldenSchluessel = schluessel; ansicht.helden(h); }
  }

  function setzeZeit(t) { g().t = Math.max(0, Math.min(5, t)); zeichne(); }
  function stoppe() { if (laeuft) cancelAnimationFrame(laeuft.id); laeuft = null; $('gv-abspielen').textContent = '▶ Abspielen'; }
  function spiele() {
    if (g().t >= 5) { g().t = 0; vorher = null; }
    const ziel = naechsterHalt(g().t);
    let zuletzt = performance.now();
    $('gv-abspielen').textContent = '⏸ Anhalten';
    const schritt = jetzt => {
      const neu = Math.min(ziel, g().t + (Math.max(0, jetzt - zuletzt) / 1000) * 0.3);
      zuletzt = Math.max(zuletzt, jetzt);
      if (neu >= ziel) {
        // Halt kurz vor der Grenze: Anzeige und gespeicherte Zeit bleiben in derselben Phase
        setzeZeit(ziel < 5 ? ziel - 0.001 : 5);
        stoppe();
        if (ziel < 5) $('gv-phase-anzeige').textContent += ' – Halt: Weiter mit ▶';
        return;
      }
      setzeZeit(neu);
      laeuft.id = requestAnimationFrame(schritt);
    };
    laeuft = { id: requestAnimationFrame(schritt) };
  }

  $('gv-phasen').addEventListener('click', ev => { const b = ev.target.closest('[data-phase]'); if (b) { stoppe(); setzeZeit(+b.dataset.phase + 0.6); } });
  $('gv-zeitregler').addEventListener('input', ev => { stoppe(); setzeZeit(+ev.target.value / 20); });
  $('gv-abspielen').addEventListener('click', () => (laeuft ? stoppe() : spiele()));
  $('gv-ebenen').addEventListener('click', ev => { const b = ev.target.closest('[data-ebene]'); if (b) { ebene = b.dataset.ebene; zeichne(); } });
  $('gv-kamera').addEventListener('click', ev => {
    const b = ev.target.closest('[data-kamera]'); if (!b) return;
    document.querySelectorAll('#gv-kamera [data-kamera]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    ansicht?.kamera(b.dataset.kamera);
  });
  $('gv-pfad').addEventListener('click', ev => { if (ev.target.closest('[data-pfad]')) { gewaehlt = null; zeichne(); } });
  $('gv-tafel').addEventListener('click', ev => { if (ev.target.closest('#gv-zurueck')) { gewaehlt = null; zeichne(); } });
  $('gv-tafel').addEventListener('input', ev => { if (ev.target.id === 'gv-notiz') g().notizen.viertel = ev.target.value; });
  $('gv-schalter').addEventListener('change', ev => {
    const c = ev.target.closest('[data-schalter]'); if (!c) return;
    g().schalter[c.dataset.schalter] = c.checked; letztePhase = -1; zeichne();
  });

  return {
    zeige() {
      $('gv-schalter').innerHTML = schalterTafel();
      if (!ansicht && webglMoeglich()) {
        try {
          ansicht = erstelleViertelAnsicht($('gv-buehne'), { HAEUSER, STADTRAND, PIONIERSTRASSE });
          ansicht.waehleHaus(nr => { gewaehlt = nr; zeichne(); });
        } catch (fehler) { console.warn('3D nicht verfügbar', fehler); ansicht = null; }
      }
      if (!ansicht) $('gv-buehne').innerHTML = '<p class="leise" style="padding:16px">Dieses Gerät kann kein 3D darstellen. Zeitleiste, Steckbrief und die anderen Module funktionieren trotzdem.</p>';
      letztePhase = -1;
      zeichne();
    },
    verberge() { stoppe(); ansicht?.zerstoere(); ansicht = null; heldenSchluessel = null; vorher = null; }
  };
}
