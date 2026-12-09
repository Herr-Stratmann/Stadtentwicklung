// Modul „Ein Viertel im Wandel“: Zeitleiste über die fünf Phasen (D 198 M3), 3D-Viertel, Steckbrief, Haus-Aufriss, Eingriffe.
import { esc, $, mitFokus } from './dom.js';
import { webglMoeglich } from './modell3d.js';
import { erstelleViertelAnsicht } from './viertel3d.js';
import { HAEUSER, STADTRAND, PIONIERSTRASSE } from './modelle/viertel.js';
import { phaseAus, hausStufe, sanierungLaeuft, verteileBewohner, miete, naechsterHalt, trendsInPhase } from './gentri.js';
import { stabileBelegung, umverteilen, erstelleAblauf, ablaufZustand, ruheZustand, phasenDauer, bilanzText, startDerPhase, wohnungenFuer } from './gentri-ablauf.js';
import { kurvenSvg } from './kurvensvg.js';
import { hausAufrissSvg } from './aufriss.js';
import { heldenImViertel } from './ld.js';
import { LD_KARTEN } from '../daten/ld-karten.js';
import { STUFEN_FARBEN, GRUPPEN_FARBEN } from './gentri-farben.js';
import { GRUPPEN, PHASEN, M9_STUFEN, HAUSSTUFEN, M7, RENT_GAP, SCHALTER, SCHALTER_KENNZEICHNUNG, PHASE_BELEG } from '../daten/gentrifizierung.js';

export const neuerGentriZustand = () => ({ t: 0.5, schalter: {}, insituFrei: false, ld: {}, m9: {}, modelltest: [], notizen: {}, insitu: null });

export function erstelleViertelModul(speicher) {
  speicher.gentri ??= neuerGentriZustand();
  const g = () => speicher.gentri;
  let ansicht = null, ebene = 'zustand', gewaehlt = null, laeuft = null, letztePhase = -1, heldenSchluessel = null, angesagtePhase = -1, ablauf = null, tempo = 1, angesagterSchritt = null, aufrissSchluessel = null, modellAn = false, hervor = null, modellSchluessel = null;

  $('gv-inhalt').innerHTML = `
    <div class="gv-zeit">
      <div class="chips" id="gv-phasen" role="group" aria-label="Phase wählen">${PHASEN.map((p, k) => `<button class="chip" data-phase="${k}">${k + 1} · ${esc(p.kurz)}</button>`).join('')}</div>
      <div class="zeile">
        <button class="primaer" id="gv-abspielen">▶ Abspielen</button>
        <label class="leise gv-regler">Zeit <input type="range" id="gv-zeitregler" min="0" max="100" step="1" aria-label="Zeit im Modell"></label>
        <div class="chips" id="gv-tempo" role="group" aria-label="Tempo">${[['0.5', 'Langsam'], ['1', 'Normal'], ['2', 'Schnell']].map(([v, n]) => `<button class="chip" data-tempo="${v}" aria-pressed="${v === '1'}">${n}</button>`).join('')}</div>
        <span id="gv-phase-anzeige" class="leise" aria-live="polite"></span>
      </div>
    </div>
    <div class="zwei koeln-zwei">
      <div class="klebt">
        <nav class="pfad" id="gv-pfad" aria-label="Ebene"></nav>
        <p class="gv-schritt" id="gv-schritt" aria-live="polite"></p>
        <div class="buehne3d buehne-viertel" id="gv-buehne" role="application" aria-label="3D-Modell des Viertels, mit Finger oder Maus drehbar; Haus antippen für den Aufriss"></div>
        <div class="zeile">
          <div class="chips" id="gv-ebenen" role="group" aria-label="Darstellung">${[['zustand', 'Zustand der Häuser'], ['miete', 'Miete'], ['bewohner', 'Bewohner']].map(([id, n]) => `<button class="chip" data-ebene="${id}">${n}</button>`).join('')}</div>
          <button class="chip" id="gv-modell-knopf" aria-pressed="false" aria-controls="gv-modell">Modell (M3) einblenden</button>
          <div class="chips" id="gv-kamera" role="group" aria-label="Blick">${[['schraeg', 'Schräg'], ['oben', 'Von oben']].map(([id, n]) => `<button class="chip" data-kamera="${id}" aria-pressed="${id === 'schraeg'}">${n}</button>`).join('')}</div>
        </div>
        <div class="gv-bilanz" id="gv-bilanz" hidden></div>
        <div class="gv-modell" id="gv-modell" hidden>
          <div id="gv-modell-svg"></div>
          <div class="chips" id="gv-gruppen" role="group" aria-label="Gruppe im Viertel verfolgen"></div>
          <p class="leise" id="gv-trends" aria-live="off"></p>
        </div>
        <label class="leise gv-hauswahl">Haus im Aufriss ansehen: <select id="gv-haus"><option value="">– keins –</option>${HAEUSER.map(h => `<option value="${h.nr}">Haus ${h.nr}</option>`).join('')}</select></label>
        <div class="legende" id="gv-legende"></div>
      </div>
      <div>
        <article class="tafel" id="gv-tafel"></article>
        <div class="tafel" id="gv-schalter" style="margin-top:16px"></div>
      </div>
    </div>`;

  function rechne(t = g().t) {
    const { schalter } = g();
    const stufen = HAEUSER.map(h => hausStufe(h, t, schalter));
    const faktor = m => schalter.bremse ? 6 + (m - 6) * 0.8 : m;
    const bewohner8 = verteileBewohner(t, schalter, HAEUSER, 8);
    return {
      stufen, sanierung: HAEUSER.map(h => sanierungLaeuft(h, t, schalter)),
      mieten: stufen.map(s => faktor(HAUSSTUFEN[s].mieteAnnahme)), bewohner8,
      bewohner: bewohner8.map(w => [w[0], w[3], w[6]]), mitte: miete(t, schalter, HAEUSER)
    };
  }

  // Ablauf einer Phase: Start- und Zielzustand werden einmal berechnet, die Uhr treibt nur den Fortschritt p
  // Eine Figur je Haus; die Belegung wird schrittweise fortgeschrieben, damit nur echte Zu- und Wegzüge sichtbar werden
  // Nach einem Ablauf merkt sich der Anker dessen Endbelegung, damit die nächste Phase genau dort weitermacht.
  const belegungsSpeicher = new Map();
  let anker = null;
  const roh = t => verteileBewohner(t, g().schalter, HAEUSER, 1).map(w => w[0]);
  function belegung(t) {
    const schluessel = JSON.stringify(g().schalter);
    if (anker && anker.t === t && anker.schluessel === schluessel) return anker.b;
    if (!belegungsSpeicher.has(schluessel)) belegungsSpeicher.set(schluessel, new Map());
    return stabileBelegung(t, roh, belegungsSpeicher.get(schluessel));
  }
  function neuerAblauf(t0, t1) {
    const r0 = rechne(t0), r1 = rechne(t1);
    const neueStufe = HAUSSTUFEN.map((_, s) => r1.stufen.filter((x, i) => x === s && x > r0.stufen[i]).length);
    return {
      a: erstelleAblauf({ t0, t1, alt: belegung(t0), neu: umverteilen(belegung(t0), roh(t1)) }), p: 0, k: phaseAus(t1),
      mieteVon: r0.mitte, mieteBis: r1.mitte,
      haeuser: HAUSSTUFEN.map((h, s) => (neueStufe[s] ? `${neueStufe[s]} × ${h.name}` : '')).filter(Boolean).join(', ')
    };
  }
  const euro = m => m.toFixed(1).replace('.', ',');
  const figuren = n => (n === 1 ? '1 Figur' : `${n} Figuren`);
  function schrittText(z, ab) {
    const { a } = ab;
    if (z.schritt === 1) return `Schritt 1 von 3 · Häuser verändern sich: ${ab.haeuser || 'kaum Veränderung'}. Miete im Mittel ${euro(ab.mieteVon)} → ${euro(ab.mieteBis)} €/m² (Annahme).`;
    if (z.schritt === 2) return a.weg.length ? `Schritt 2 von 3 · Wegzug: ${figuren(a.weg.length)} mit ↓ ziehen nacheinander aus dem Viertel weg (im Modell sammeln sie sich am Stadtrand). Ihre Plätze bleiben leer (Ring).` : 'Schritt 2 von 3 · Wegzug: In dieser Phase zieht niemand weg.';
    if (z.schritt === 3) return a.zu.length ? `Schritt 3 von 3 · Zuzug: ${figuren(a.zu.length)} mit ↑ kommen über die Hauptstraße und ziehen in die leeren Wohnungen.` : 'Schritt 3 von 3 · Zuzug: In dieser Phase zieht niemand zu.';
    return `Phase ${ab.k + 1} abgeschlossen – die Bilanz steht unter dem Modell.${ab.k < 4 ? ' Weiter mit ▶.' : ''}`;
  }
  function bilanzKarte(z, ab) {
    return `<strong>Bilanz Phase ${ab.k + 1}: ${esc(PHASEN[ab.k].name)}</strong>
      <dl><dt>↓ weggezogen</dt><dd>${esc(bilanzText(z.zaehler.weg, GRUPPEN))}</dd>
        <dt>↑ zugezogen</dt><dd>${esc(bilanzText(z.zaehler.zu, GRUPPEN))}</dd>
        <dt>Häuser</dt><dd>${esc(ab.haeuser || 'kaum verändert')}</dd>
        <dt>Miete (Annahme)</dt><dd>${euro(ab.mieteVon)} → ${euro(ab.mieteBis)} €/m²</dd></dl>
      <p class="leise">Eine Figur steht vereinfacht für die Bewohner eines Hauses. Nicht jeder Wegzug ist Verdrängung.</p>`;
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
  const kennzahlen = (anzahl, m) => `Im Modell: Miete im Mittel ca. ${m.toFixed(1).replace('.', ',')} €/m² (Annahme) · Häuser: ${HAUSSTUFEN.map((h, s) => anzahl[s] ? `${anzahl[s]} ${esc(h.name)}` : '').filter(Boolean).join(', ')}`;

  // Wohnungen passend zur Figur vor dem Haus (sie stellt die Mehrheit), Rest aus der Mischung des Modells
  function aufriss(r, figur) {
    const i = gewaehlt - 1, h = HAEUSER[i], s = r.stufen[i], acht = wohnungenFuer(figur, r.bewohner8[i]);
    const z = Object.fromEntries(GRUPPEN.map(x => [x.id, acht.filter(y => y === x.id).length]));
    const wohnungen = acht.slice(0, h.stockwerke * 2);
    while (wohnungen.length < h.stockwerke * 2) wohnungen.push(acht[wohnungen.length % 8]);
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
    return teile.join('') + `<div class="leise">Jede Figur steht vereinfacht für die Bewohner eines Hauses: ${GRUPPEN.map(x => punkt(GRUPPEN_FARBEN[x.id], x.name)).join('')} ↓ über dem Dach = Bewohner ziehen aus dem Viertel weg (im Modell: Sammelpunkt am Stadtrand; untere Schichten oft an den Stadtrand, Pioniere eher in ein günstigeres Viertel) · ↑ = neu zugezogen (von links über die Hauptstraße) · Ring = Wohnungen gerade leer. Nicht jeder Wegzug ist Verdrängung.</div>`;
  }

  function schalterTafel() {
    const s = g().schalter;
    return `<h3>Was wäre, wenn …? Eingriffe der Stadt <span class="etikett">${esc(SCHALTER_KENNZEICHNUNG)}</span></h3>
      ${SCHALTER.map(x => `<label class="schalter"><input type="checkbox" data-schalter="${x.id}" ${s[x.id] ? 'checked' : ''}> <span><strong>${esc(x.name)}</strong><br><span class="leise">${esc(x.text)}</span></span></label>`).join('')}
      ${g().insituFrei
        ? `<label class="schalter"><input type="checkbox" data-schalter="insitu" ${s.insitu ? 'checked' : ''}> <span><strong>In-Situ-Gentrifizierung (M5)</strong><br><span class="leise">Pioniere bleiben im Viertel und werden selbst gesetzter. Vergleiche mit deiner Zeichnung aus Modul 2.</span></span></label>`
        : '<p class="leise">Die In-Situ-Variante (M5) wird freigeschaltet, wenn du in Modul 2 („Modell“) Aufgabe 3 gezeichnet und aufgedeckt hast.</p>'}`;
  }

  function zeichne() {
    const lage = ablauf ? ablaufZustand(ablauf.a, ablauf.p) : null;
    if (lage) g().t = lage.t;
    const { t } = g(), k = phaseAus(t), r = rechne();
    const figurenLage = lage ?? ruheZustand(belegung(t));
    const schritt = lage ? schrittText(lage, ablauf) : '';
    if (schritt !== angesagterSchritt) { angesagterSchritt = schritt; $('gv-schritt').textContent = schritt; $('gv-schritt').hidden = !schritt; }
    $('gv-bilanz').hidden = !(lage && lage.schritt === 4);
    if (lage && lage.schritt === 4 && !$('gv-bilanz').dataset.fertig) { $('gv-bilanz').innerHTML = bilanzKarte(lage, ablauf); $('gv-bilanz').dataset.fertig = '1'; }
    if (!(lage && lage.schritt === 4)) delete $('gv-bilanz').dataset.fertig;
    const zeilen = zahlen => (Object.keys(zahlen).length ? bilanzText(zahlen, GRUPPEN).split(', ').join('\n') : '–');
    const zaehlerText = lage && lage.schritt >= 2 ? {
      weg: `↓ weggezogen:\n${zeilen(lage.zaehler.weg)}`,
      zu: lage.schritt >= 3 ? `↑ zugezogen:\n${zeilen(lage.zaehler.zu)}` : null
    } : null;
    $('gv-zeitregler').value = Math.round(t * 20);
    $('gv-zeitregler').setAttribute('aria-valuetext', `Phase ${k + 1}: ${PHASEN[k].name}`);
    document.querySelectorAll('#gv-phasen [data-phase]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.phase === k)));
    document.querySelectorAll('#gv-ebenen [data-ebene]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ebene === ebene)));
    if (k !== angesagtePhase) { angesagtePhase = k; $('gv-phase-anzeige').textContent = `Phase ${k + 1} von 5: ${PHASEN[k].name}`; }
    $('gv-pfad').innerHTML = gewaehlt ? `<button class="pfad-knopf" data-pfad="viertel">Viertel</button> › <span>Haus ${gewaehlt}</span>` : '<span>Viertel</span>';
    $('gv-haus').value = gewaehlt ?? '';
    if (gewaehlt) {
      // Aufriss nur neu bauen, wenn sich am gewählten Haus etwas ändert (sonst gehen Klicks beim Abspielen verloren)
      const i = gewaehlt - 1, figur = figurenLage.plaetze[i].gruppe;
      const schluessel = `${gewaehlt}|${r.stufen[i]}|${r.sanierung[i]}|${r.bewohner8[i].join()}|${r.mieten[i]}|${figur}`;
      if (schluessel !== aufrissSchluessel) { aufrissSchluessel = schluessel; mitFokus($('gv-tafel'), () => { $('gv-tafel').innerHTML = aufriss(r, figur); }); }
    } else if (k !== letztePhase || !$('gv-kennzahlen')) {
      aufrissSchluessel = null;
      // Notiz behält Fokus und Cursor, geöffnete Abschnitte bleiben offen
      const notiz = $('gv-notiz'), fokus = notiz && document.activeElement === notiz, stelle = fokus ? notiz.selectionStart : 0;
      const offen = [...$('gv-tafel').querySelectorAll('details')].map(d => d.open);
      $('gv-tafel').innerHTML = steckbrief(k, r);
      const neueDetails = [...$('gv-tafel').querySelectorAll('details')];
      if (offen.length === neueDetails.length) neueDetails.forEach((d, j) => { d.open = offen[j]; });
      if (fokus) { $('gv-notiz').focus(); $('gv-notiz').setSelectionRange(stelle, stelle); }
    }
    else $('gv-kennzahlen').textContent = kennzahlen(HAUSSTUFEN.map((_, s) => r.stufen.filter(x => x === s).length), r.mitte);
    letztePhase = gewaehlt ? -1 : k;
    $('gv-legende').innerHTML = legende();
    if (modellAn) zeichneModell(k);
    ansicht?.setze({ ...r, figuren: figurenLage, zaehlerText, ebene, gemeinwohl: !!g().schalter.gemeinwohl, gewaehlt });
    const h = g().ldImViertel === false ? [] : heldenImViertel(g().ld.antworten ?? {}, LD_KARTEN, t, g().ld.geprueft ?? {});
    const schluessel = h.map(x => `${x.id}:${x.gruppe}:${x.bewegung}`).join();
    if (ansicht && schluessel !== heldenSchluessel) { heldenSchluessel = schluessel; ansicht.helden(h); }
  }

  // Modell (M3) unter dem Viertel: Kurven mit Zeitstrich, Trends der Phase, Gruppe verfolgen
  function zeichneModell(k) {
    const s = g().schalter;
    $('gv-modell-svg').innerHTML = kurvenSvg({ t: g().t, insitu: !!s.insitu, hervor });
    const schluessel = `${k}|${hervor}|${JSON.stringify(s)}`;
    if (schluessel === modellSchluessel) return;
    modellSchluessel = schluessel;
    const tr = trendsInPhase(k, s);
    $('gv-gruppen').innerHTML = GRUPPEN.map(x => `<button class="chip gruppen-chip" data-gruppe="${esc(x.id)}" aria-pressed="${hervor === x.id}"><span class="legende-punkt" style="background:${GRUPPEN_FARBEN[x.id]}"></span>${esc(x.name)} ${esc(tr[x.id].pfeil)}</button>`).join('');
    const eingriff = ['milieuschutz', 'bremse', 'gemeinwohl'].some(x => s[x]);
    $('gv-trends').textContent = (hervor
      ? `In Phase ${k + 1}: ${GRUPPEN.find(x => x.id === hervor).name} – Anteil ${tr[hervor].text}. Im Viertel sind nur ihre Figuren farbig; achte auf Zu- und Wegzüge.`
      : `In Phase ${k + 1}: ${GRUPPEN.map(x => `${x.name} ${tr[x.id].text}`).join(' · ')}. Tippe eine Gruppe an, um sie im Viertel zu verfolgen.`)
      + (eingriff ? ' Hinweis: Die Eingriffe der Stadt verändern das Viertel; das Diagramm zeigt das Grundmodell.' : '');
  }

  // Manuelle Zeitänderung verwirft einen laufenden oder fertigen Ablauf
  function verwirf() { ablauf = null; stoppe(); }
  function setzeZeit(t) { verwirf(); g().t = Math.max(0, Math.min(5, t)); zeichne(); }
  function stoppe() {
    if (laeuft) cancelAnimationFrame(laeuft.id);
    laeuft = null;
    $('gv-abspielen').textContent = ablauf && ablauf.p < 1 ? '▶ Weiter' : '▶ Abspielen';
  }
  function spiele() {
    if (!ablauf || ablauf.p >= 1) {
      if (g().t >= 5) g().t = 0;
      const t0 = startDerPhase(g().t), halt = naechsterHalt(t0);
      ablauf = neuerAblauf(t0, halt < 5 ? halt - 0.001 : 5);
    }
    let zuletzt = performance.now();
    $('gv-abspielen').textContent = '⏸ Anhalten';
    const schritt = jetzt => {
      ablauf.p = Math.min(1, ablauf.p + Math.min(100, Math.max(0, jetzt - zuletzt)) / phasenDauer(tempo, ablauf.a));   // nach Sperre/App-Wechsel kein Sprung
      zuletzt = Math.max(zuletzt, jetzt);
      zeichne();
      if (ablauf.p >= 1) {
        anker = { t: ablauf.a.t1, schluessel: JSON.stringify(g().schalter), b: ablauf.a.neu };
        stoppe();
        if (ablauf.k < 4) $('gv-phase-anzeige').textContent += ' – Halt: Weiter mit ▶';
        return;
      }
      laeuft.id = requestAnimationFrame(schritt);
    };
    laeuft = { id: requestAnimationFrame(schritt) };
  }

  $('gv-phasen').addEventListener('click', ev => { const b = ev.target.closest('[data-phase]'); if (b) { setzeZeit(+b.dataset.phase + 0.6); } });
  $('gv-zeitregler').addEventListener('input', ev => setzeZeit(+ev.target.value / 20));
  $('gv-abspielen').addEventListener('click', () => (laeuft ? stoppe() : spiele()));
  $('gv-tempo').addEventListener('click', ev => {
    const b = ev.target.closest('[data-tempo]'); if (!b) return;
    tempo = +b.dataset.tempo;
    document.querySelectorAll('#gv-tempo [data-tempo]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  });
  $('gv-ebenen').addEventListener('click', ev => { const b = ev.target.closest('[data-ebene]'); if (b) { ebene = b.dataset.ebene; zeichne(); } });
  $('gv-kamera').addEventListener('click', ev => {
    const b = ev.target.closest('[data-kamera]'); if (!b) return;
    document.querySelectorAll('#gv-kamera [data-kamera]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    ansicht?.kamera(b.dataset.kamera);
  });
  $('gv-modell-knopf').addEventListener('click', ev => {
    modellAn = !modellAn;
    ev.currentTarget.setAttribute('aria-pressed', String(modellAn));
    $('gv-modell').hidden = !modellAn;
    document.querySelector('#viertel .klebt').classList.toggle('mit-modell', modellAn);
    if (!modellAn) { hervor = null; ansicht?.hebeGruppe(null); }
    zeichne();
  });
  $('gv-gruppen').addEventListener('click', ev => {
    const b = ev.target.closest('[data-gruppe]'); if (!b) return;
    hervor = hervor === b.dataset.gruppe ? null : b.dataset.gruppe;
    ansicht?.hebeGruppe(hervor);
    modellSchluessel = null;
    mitFokus($('gv-gruppen'), () => zeichneModell(phaseAus(g().t)));
  });
  $('gv-haus').addEventListener('change', ev => { gewaehlt = ev.target.value ? +ev.target.value : null; zeichne(); });
  $('gv-pfad').addEventListener('click', ev => { if (ev.target.closest('[data-pfad]')) { gewaehlt = null; zeichne(); } });
  $('gv-tafel').addEventListener('click', ev => { if (ev.target.closest('#gv-zurueck')) { gewaehlt = null; zeichne(); } });
  $('gv-tafel').addEventListener('input', ev => { if (ev.target.id === 'gv-notiz') g().notizen.viertel = ev.target.value; });
  $('gv-schalter').addEventListener('change', ev => {
    const c = ev.target.closest('[data-schalter]'); if (!c) return;
    g().schalter[c.dataset.schalter] = c.checked; letztePhase = -1; verwirf(); zeichne();
  });

  return {
    zeige() {
      $('gv-schalter').innerHTML = schalterTafel();
      if (!ansicht && webglMoeglich()) {
        try {
          ansicht = erstelleViertelAnsicht($('gv-buehne'), { HAEUSER, STADTRAND, PIONIERSTRASSE });
          ansicht.waehleHaus(nr => { gewaehlt = nr; zeichne(); });
          ansicht.hebeGruppe(hervor);
        } catch (fehler) { console.warn('3D nicht verfügbar', fehler); ansicht = null; }
      }
      if (!ansicht) $('gv-buehne').innerHTML = '<p class="leise" style="padding:16px">Dieses Gerät kann kein 3D darstellen. Zeitleiste, Steckbrief, Haus-Aufriss (Auswahl unten) und die anderen Module funktionieren trotzdem.</p>';
      $('gv-ebenen').hidden = !ansicht; $('gv-kamera').hidden = !ansicht;
      document.querySelectorAll('#gv-kamera [data-kamera]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.kamera === 'schraeg')));
      letztePhase = -1;
      zeichne();
    },
    verberge() { verwirf(); ansicht?.zerstoere(); ansicht = null; heldenSchluessel = null; }
  };
}
