// Modul „Lebendiges Diagramm“: 16 Karten (Menschen und Akteure) nach Gruppe, Phase und Bewegung ordnen,
// prüfen, richtig gelegte Personen im 3D-Viertel zeigen; Druckvorlage ohne Lösungen.
import { esc, $, mitFokus } from './dom.js';
import { LD_KARTEN, LD_GRUPPEN, LD_BEWEGUNG, LD_REIHENFOLGE } from '../daten/ld-karten.js';

const ANZEIGE = LD_REIHENFOLGE.map(id => LD_KARTEN.find(k => k.id === id));
import { bewerteKarte, ldAuswertung } from './ld.js';

const STATUS = { richtig: 'Richtig', teilweise: 'Teilweise richtig', falsch: 'Noch nicht richtig', unvollstaendig: 'Noch nicht vollständig' };

export function erstelleLdModul(speicher) {
  const g = () => speicher.gentri;
  const ld = () => { g().ld.antworten ??= {}; g().ld.geprueft ??= {}; return g().ld; };

  $('ld-inhalt').innerHTML = `
    <div class="tafel ld-kopf">
      <p><strong>So geht’s:</strong> Wähle für jede Karte die <em>Gruppe</em> (oder „Akteur“, wenn die Person oder Einrichtung nicht im Viertel wohnt), die <em>Phase</em> aus M3, in der sie auftritt, und die <em>Bewegung</em>. Selbstkontrolle: Zuzug passt dorthin, wo die Kurve der Gruppe steigt, Wegzug dorthin, wo sie fällt (Modul 2).</p>
      <div class="zeile">
        <button class="primaer" id="ld-pruefen">Alle prüfen</button>
        <button id="ld-zuruecksetzen">Zurücksetzen</button>
        <button id="ld-drucken">Karten drucken (für den Klassenraum)</button>
        <label class="schalter-klein"><input type="checkbox" id="ld-viertel"> Richtig gelegte Personen im Viertel zeigen</label>
      </div>
      <p id="ld-stand" class="leise" aria-live="polite"></p>
    </div>
    <div class="ld-karten" id="ld-karten"></div>
    <div id="ld-druck" class="nur-druck"></div>`;

  const ART_NAME = { gruppe: 'Gruppe', phase: 'Phase', bewegung: 'Bewegung' };
  function chips(karte, art, werte, gewaehlt, name) {
    return `<div class="chips ld-wahl" role="group" aria-label="${ART_NAME[art]}: ${esc(name)}">${werte.map(([id, text]) =>
      `<button class="chip" data-karte="${esc(karte)}" data-art="${art}" data-wert="${esc(id)}" aria-pressed="${String(gewaehlt) === String(id)}">${esc(text)}</button>`).join('')}</div>`;
  }

  function karteHtml(k) {
    const a = ld().antworten[k.id] ?? {}, geprueft = ld().geprueft[k.id];
    const r = geprueft ? bewerteKarte(k, a) : null;
    const merk = f => (r && r.felder[f] !== null ? (r.felder[f] ? ' ok' : ' nein') : '');
    return `<article class="ld-karte${r ? ' ' + r.status : ''}${k.irritation && r ? ' irritation' : ''}" id="ld-${k.id}">
      <h3>${esc(k.name)}</h3>
      <p class="ld-text">${esc(k.text)}</p>
      <div class="ld-feld${merk('gruppe')}"><span class="leise">Gruppe</span>${chips(k.id, 'gruppe', LD_GRUPPEN, a.gruppe, k.name)}</div>
      <div class="ld-feld${merk('phase')}"><span class="leise">Phase (M3)</span>${chips(k.id, 'phase', [1, 2, 3, 4, 5].map(n => [n, String(n)]), a.phase, k.name)}</div>
      <div class="ld-feld${merk('bewegung')}"><span class="leise">Bewegung</span>${chips(k.id, 'bewegung', LD_BEWEGUNG, a.bewegung, k.name)}</div>
      ${r ? `<div class="rueckmeldung ${r.status === 'richtig' ? 'gut' : 'hinweis'}"><strong>${STATUS[r.status]}</strong>${r.status === 'richtig' || r.status === 'teilweise' || r.status === 'falsch'
        ? `<p>${esc(k.erklaerung)}</p>${r.status !== 'richtig' ? `<p class="leise">Lösung: ${esc(k.gruppen.map(x => LD_GRUPPEN.find(y => y[0] === x)?.[1] ?? x).join(' oder '))} · Phase ${esc(k.phasen.join(' oder '))} · ${esc(k.bewegung.map(x => LD_BEWEGUNG.find(y => y[0] === x)?.[1] ?? x).join(' oder '))}</p>` : ''}${k.irritation ? '<p class="leise"><strong>Achtung, Irritationskarte:</strong> Sie zeigt eine Grenze des Modells.</p>' : ''}`
        : '<p>Wähle Gruppe, Phase und Bewegung.</p>'}</div>` : ''}
    </article>`;
  }

  function zeichne() {
    $('ld-karten').innerHTML = ANZEIGE.map(karteHtml).join('');
    stand();
  }
  function stand() {
    const z = ldAuswertung(ld().antworten, LD_KARTEN);
    const geprueft = Object.keys(ld().geprueft).length;
    $('ld-stand').textContent = geprueft ? `Geprüft: ${z.richtig} richtig, ${z.teilweise} teilweise, ${z.falsch} noch nicht richtig, ${z.offen} offen.` : `${16 - z.offen} von 16 Karten vollständig zugeordnet.`;
  }

  $('ld-karten').addEventListener('click', ev => {
    const b = ev.target.closest('[data-art]'); if (!b) return;
    const id = b.dataset.karte, a = (ld().antworten[id] ??= {});
    a[b.dataset.art] = b.dataset.art === 'phase' ? +b.dataset.wert : b.dataset.wert;
    delete ld().geprueft[id];
    mitFokus($('ld-karten'), () => { $('ld-' + id).outerHTML = karteHtml(LD_KARTEN.find(k => k.id === id)); });
    stand();
  });
  $('ld-pruefen').addEventListener('click', () => { for (const k of LD_KARTEN) if (ld().antworten[k.id]) ld().geprueft[k.id] = true; mitFokus($('ld-inhalt'), zeichne); });
  // Zurücksetzen in zwei Schritten (kein Browser-Dialog): erster Tipp fragt nach, zweiter löscht
  let rueckfrage = null;
  $('ld-zuruecksetzen').addEventListener('click', ev => {
    const b = ev.currentTarget;
    if (!rueckfrage) { b.textContent = 'Wirklich alle 16 Karten leeren?'; b.classList.add('warnknopf'); rueckfrage = setTimeout(() => { rueckfrage = null; b.textContent = 'Zurücksetzen'; b.classList.remove('warnknopf'); }, 4000); return; }
    clearTimeout(rueckfrage); rueckfrage = null; b.textContent = 'Zurücksetzen'; b.classList.remove('warnknopf');
    g().ld = {}; zeichne();
  });
  $('ld-viertel').addEventListener('change', ev => { g().ldImViertel = ev.target.checked; });
  $('ld-drucken').addEventListener('click', () => {
    $('ld-druck').innerHTML = `<h2>Lebendiges Diagramm – Rollenkarten</h2>
      <p>Bodenplan: Auf dem Boden die x-Achse mit fünf Phasenfeldern (Invasionsphase I, II, III der Pioniere = I der Gentrifier, II, III der Gentrifier) und die Kurven aus M3 als Seile; unter der Achse die „Akteurszone“. Jede Person zieht eine Karte, stellt sich in ihre Phase und zeigt die Bewegung: Schritt nach vorn = zieht zu, stehen bleiben = bleibt, Schritt zurück = zieht weg. Begründet eure Position mit M1–M10.</p>
      <div class="druck-karten">${ANZEIGE.map(k => `<div class="druck-karte"><strong>${esc(k.name)}</strong><p>${esc(k.text)}</p></div>`).join('')}</div>`;
    // Die Druckklasse bleibt, bis der Druckdialog geschlossen ist (afterprint) oder das Modul verlassen wird –
    // so kommen nie die Lösungen auf das Blatt, auch wenn die Vorschau verzögert entsteht.
    document.body.classList.add('druck-ld');
    window.addEventListener('afterprint', () => document.body.classList.remove('druck-ld'), { once: true });
    window.print();
  });

  return {
    zeige() { $('ld-viertel').checked = g().ldImViertel !== false; zeichne(); },
    verberge() { document.body.classList.remove('druck-ld'); }
  };
}
