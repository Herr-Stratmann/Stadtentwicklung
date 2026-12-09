// 3D-Ansicht des Modellviertels (three.js). Die Ansicht rechnet nicht selbst: Sie bekommt je Haus Stufe,
// Sanierung, Miete und Bewohner und stellt sie dar. Gerendert wird nur bei Bedarf (Kamera, Animation, Änderung).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { verteileEtiketten } from './etiketten.js';
import { STUFEN_FARBEN, GRUPPEN_FARBEN, mieteFarbe } from './gentri-farben.js';
import { strassenWeg, punktAufWeg } from './gentri-wege.js';

const GESCHOSS = 3, NEUTRAL = '#dedbd5';
const DACH = ['#6b5a4c', '#7d6252', '#b5533c', '#c8613f', '#4f565e'];

export function erstelleViertelAnsicht(buehne, { HAEUSER, STADTRAND, PIONIERSTRASSE }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;           // Schatten nur bei Änderungen neu berechnen
  buehne.append(renderer.domElement);
  const szene = new THREE.Scene();
  szene.background = new THREE.Color('#dfe6d5');
  const kamera = new THREE.PerspectiveCamera(32, 1, 1, 1000);
  const steuerung = new OrbitControls(kamera, renderer.domElement);
  Object.assign(steuerung, { maxPolarAngle: Math.PI * 0.45, minDistance: 30, maxDistance: 400 });

  szene.add(new THREE.HemisphereLight('#ffffff', '#7a8a6a', 1.1));
  const sonne = new THREE.DirectionalLight('#fff4e0', 1.5);
  sonne.position.set(-80, 140, 60); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -100, right: 100, top: 70, bottom: -70 });
  szene.add(sonne);

  const wegwerf = [];
  const box = (b, h, t, farbe, x, y, z, parent = szene) => {
    const geo = new THREE.BoxGeometry(b, h, t), mat = new THREE.MeshLambertMaterial({ color: farbe });
    wegwerf.push(geo, mat);
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  // Boden, Straßen, Pionier-Straße, Stadtrand
  box(600, 0.2, 400, '#cbd8bb', 10, -0.1, 0).castShadow = false;
  box(130, 0.12, 6, '#d9d2c3', 0, 0.02, 0).castShadow = false;
  box(8, 0.14, 80, '#e9c8a8', 0, 0.04, 0).castShadow = false;
  for (const z of [-34, 34]) box(130, 0.12, 4, '#d9d2c3', 0, 0.02, z).castShadow = false;
  for (const x of [-44, 44]) box(4, 0.12, 72, '#d9d2c3', x, 0.02, 0).castShadow = false;
  for (let i = 0; i < 6; i++) box(7, 12 + (i % 3) * 5, 7, '#b9bcc2', STADTRAND.x0 + 5 + (i % 2) * 12, 6 + (i % 3) * 2.5, STADTRAND.z0 + 6 + Math.floor(i / 2) * 18);

  // Häuser
  const haeuser = HAEUSER.map(h => {
    const g = new THREE.Group(); g.position.set(h.x, 0, h.z); g.rotation.y = h.ry; szene.add(g);
    const hoehe = h.stockwerke * GESCHOSS + 3.6;
    const koerper = box(h.breite - 0.4, hoehe, h.tiefe, STUFEN_FARBEN[0], 0, hoehe / 2, 0, g);
    koerper.userData.nr = h.nr;
    const dach = box(h.breite - 0.2, 1.2, h.tiefe + 0.3, '#8b4a3c', 0, hoehe + 0.6, 0, g);
    const ausbau = box(h.breite - 2, 2.4, h.tiefe - 3, '#cfe3ee', 0, hoehe + 2.4, 0, g);
    const laden = box(h.breite - 1.4, 2.6, 0.3, '#5d5348', 0, 1.6, -h.tiefe / 2 - 0.1, g);
    const graffiti = box(h.breite - 0.3, 1.2, 0.2, '#8e44ad', 0, 4.6, -h.tiefe / 2 - 0.12, g);
    const geruestGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(h.breite + 0.8, hoehe + 1.5, h.tiefe + 0.8, 1, h.stockwerke, 1));
    const geruestMat = new THREE.LineBasicMaterial({ color: '#e0a800' });
    wegwerf.push(geruestGeo, geruestMat);
    const geruest = new THREE.LineSegments(geruestGeo, geruestMat); geruest.position.y = (hoehe + 1.5) / 2; g.add(geruest);
    const fahne = new THREE.Group(); g.add(fahne);
    box(0.2, 4, 0.2, '#555', 2.5, hoehe + 2, 0, fahne); box(2.2, 1.3, 0.1, '#1ea974', 3.6, hoehe + 3.3, 0, fahne);
    return { h, g, koerper, dach, ausbau, laden, graffiti, geruest, fahne, hoehe };
  });
  const koerperListe = haeuser.map(x => x.koerper);

  // Bewohner: eine Figur je Haus (vereinfacht für seine Bewohner). Fortziehende tragen ↓, Zuziehende ↑; ein leerer Platz
  // wird als Ring auf dem Boden gezeigt. Fortgezogene sammeln sich am Stadtrand. Die Lage liefert gentri-ablauf.js.
  const N = HAEUSER.length, HOCH = 3.3;
  const figGeo = new THREE.CapsuleGeometry(1.15, 3.4, 4, 12), figMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const pfeilAb = new THREE.ConeGeometry(1.4, 2.6, 14).rotateX(Math.PI), pfeilAuf = new THREE.ConeGeometry(1.4, 2.6, 14);
  const pfeilMat = new THREE.MeshLambertMaterial({ color: '#1f2933' });
  const ringGeo = new THREE.RingGeometry(1.2, 1.9, 24).rotateX(-Math.PI / 2), ringMat = new THREE.MeshBasicMaterial({ color: '#6f685e' });
  wegwerf.push(figGeo, figMat, pfeilAb, pfeilAuf, pfeilMat, ringGeo, ringMat);
  const menge = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; szene.add(m); return m; };
  const figuren = menge(figGeo, figMat, 3 * N);            // vor den Häusern, unterwegs, am Stadtrand
  const marker = { weg: menge(pfeilAb, pfeilMat, 2 * N), zu: menge(pfeilAuf, pfeilMat, 2 * N) };
  const ringe = menge(ringGeo, ringMat, N);
  const platz = HAEUSER.map(h => { const [vx, vz] = h.vorne, d = h.tiefe / 2 + 1.6; return [h.x + vx * d, h.z + vz * d]; });
  // Plätze am Stadtrand: zwei Reihen zwischen den Wohnblöcken, Haus i hat einen festen Platz
  const randPlatz = platz.map((_, i) => [STADTRAND.x0 + (i % 2 ? 23 : 11), STADTRAND.z0 + 2 + Math.floor(i / 2) * 2.9]);
  const EINGANG = [-70, 0];
  const m4 = new THREE.Matrix4(), farbe = new THREE.Color(), unsichtbar = new THREE.Matrix4().makeScale(0, 0, 0);
  const wegCache = new Map();
  const wegVon = (i, richtung) => {
    const k = `${i}|${richtung}`;
    if (!wegCache.has(k)) wegCache.set(k, richtung === 'weg' ? strassenWeg(platz[i], randPlatz[i]) : strassenWeg(EINGANG, platz[i]));
    return wegCache.get(k);
  };
  let letzteFiguren = null;
  let hervorGruppe = null;
  const figurFarbe = g => (hervorGruppe && g !== hervorGruppe ? '#d4d1cb' : GRUPPEN_FARBEN[g]);

  function zeigeFiguren(z) {
    letzteFiguren = z;
    let f = 0, r = 0;
    const n = { weg: 0, zu: 0 };
    const pfeilSetzen = (pfeil, x, y, zz, groesse) => { m4.makeScale(groesse, groesse, groesse).setPosition(x, y, zz); marker[pfeil].setMatrixAt(n[pfeil]++, m4); };
    const stelle = ([x, zz], gruppe, pfeil) => {
      m4.makeTranslation(x, HOCH, zz); figuren.setMatrixAt(f, m4); figuren.setColorAt(f, farbe.set(figurFarbe(gruppe))); f++;
      if (pfeil) pfeilSetzen(pfeil, x, HOCH + 5.5, zz, 0.6);
    };
    z.plaetze.forEach((p, i) => {
      if (p.leer) { m4.makeTranslation(platz[i][0], 0.09, platz[i][1]); ringe.setMatrixAt(r++, m4); }
      else stelle(platz[i], p.gruppe, null);
      // Pfeil groß über dem Dach: auch sichtbar, wenn die Figur hinter dem Haus steht
      if (p.marker) pfeilSetzen(p.marker, HAEUSER[i].x, haeuser[i].hoehe + 7.5, HAEUSER[i].z, 1.6);
    });
    for (const l of z.laeufer) stelle(punktAufWeg(wegVon(l.i, l.richtung), l.f), l.gruppe, l.richtung);
    for (const x of z.amRand) stelle(randPlatz[x.i], x.gruppe, null);
    for (let j = f; j < 3 * N; j++) figuren.setMatrixAt(j, unsichtbar);
    for (let j = r; j < N; j++) ringe.setMatrixAt(j, unsichtbar);
    for (const k of ['weg', 'zu']) { for (let j = n[k]; j < 2 * N; j++) marker[k].setMatrixAt(j, unsichtbar); marker[k].instanceMatrix.needsUpdate = true; }
    figuren.instanceMatrix.needsUpdate = true; ringe.instanceMatrix.needsUpdate = true;
    if (figuren.instanceColor) figuren.instanceColor.needsUpdate = true;
  }

  // Etiketten
  let heldenEtiketten = [], heldenMeshes = [];
  const feste = [
    { text: 'Pionier-Straße', pos: new THREE.Vector3(PIONIERSTRASSE.x, 1, PIONIERSTRASSE.z) },
    { text: 'preiswerte Quartiere am Stadtrand', pos: new THREE.Vector3((STADTRAND.x0 + STADTRAND.x1) / 2, 24, STADTRAND.z0 + 4) },
    { text: '', pos: new THREE.Vector3(STADTRAND.x1 + 2, 0, STADTRAND.z1 + 6), art: 'zaehler weg', aus: true },
    { text: '', pos: new THREE.Vector3(-46, 0, 8), art: 'zaehler zu', aus: true }
  ].map(e => { const el = document.createElement('div'); el.className = `etikett3d ${e.art ?? ''}`; el.textContent = e.text; buehne.append(el); return { ...e, el }; });
  const [, , zaehlerWeg, zaehlerZu] = feste;
  function zeigeZaehler(z) {
    for (const [e, text] of [[zaehlerWeg, z?.weg], [zaehlerZu, z?.zu]]) {
      e.aus = !text;
      if (text && text !== e.el.textContent) { e.el.textContent = text; e.b = 0; }
    }
  }
  function setzeEtiketten() {
    const etiketten = [...heldenEtiketten, ...feste];
    const r = buehne.getBoundingClientRect();
    const liste = etiketten.map(e => {
      const p = e.pos.clone().project(kamera), sichtbar = !e.aus && p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02;
      if (sichtbar && !e.b) { e.el.style.display = 'block'; e.b = e.el.offsetWidth; e.h = e.el.offsetHeight; }
      return { x: ((p.x + 1) / 2) * r.width, y: ((1 - p.y) / 2) * r.height, b: e.b || 0, h: e.h || 0, sichtbar };
    });
    const lage = verteileEtiketten(liste, { breite: r.width, hoehe: r.height });
    etiketten.forEach((e, i) => { e.el.style.display = lage[i].sichtbar ? 'block' : 'none'; if (lage[i].sichtbar) { e.el.style.left = `${liste[i].x}px`; e.el.style.top = `${liste[i].y + lage[i].dy}px`; } });
  }

  // Kamera
  let ansicht = 'schraeg';
  function setzeKamera() {
    const t = Math.tan((kamera.fov * Math.PI) / 360);
    const abstand = (ansicht === 'oben' ? Math.max(40 / t, 66 / (t * kamera.aspect)) : Math.max(34 / t, 66 / (t * kamera.aspect))) * 1.32;
    steuerung.target.set(20, 0, 2);
    if (ansicht === 'oben') kamera.position.set(20, abstand, 2.01);
    else kamera.position.set(20, abstand * 0.66, 2 + abstand * 0.75);
    kamera.lookAt(20, 0, 2); steuerung.update(); anfordern();
  }
  function groesse() {
    const { width, height } = buehne.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false); kamera.aspect = width / height; kamera.updateProjectionMatrix(); setzeKamera();
  }
  const beobachter = new ResizeObserver(groesse); beobachter.observe(buehne);

  // Rendern bei Bedarf
  let bedarf = true;
  const anfordern = () => { bedarf = true; };
  steuerung.addEventListener('change', anfordern);
  renderer.setAnimationLoop(() => {
    if (!bedarf) return;
    bedarf = false;
    renderer.render(szene, kamera);
    setzeEtiketten();
  });

  // Antippen eines Hauses (ohne Ziehen)
  let waehle = () => {}, unten = null;
  const strahl = new THREE.Raycaster(), zeiger = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerdown', ev => { unten = [ev.clientX, ev.clientY]; });
  renderer.domElement.addEventListener('pointerup', ev => {
    if (!unten || Math.hypot(ev.clientX - unten[0], ev.clientY - unten[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    zeiger.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    strahl.setFromCamera(zeiger, kamera);
    const treffer = strahl.intersectObjects(koerperListe, false)[0];
    if (treffer) waehle(treffer.object.userData.nr);
  });

  // Zustand darstellen: {stufen[], sanierung[], mieten[], figuren (Ablauf- oder Ruhezustand), zaehlerText, ebene, gemeinwohl, gewaehlt}
  function setze(z) {
    haeuser.forEach((x, i) => {
      const s = z.stufen[i];
      const koerperFarbe = z.ebene === 'zustand' ? STUFEN_FARBEN[s] : NEUTRAL;
      x.koerper.material.color.set(koerperFarbe);
      x.koerper.material.emissive.set(z.gewaehlt === x.h.nr ? '#3355ff' : '#000000');
      x.koerper.material.emissiveIntensity = z.gewaehlt === x.h.nr ? 0.35 : 0;
      x.dach.material.color.set(z.ebene === 'miete' ? mieteFarbe(z.mieten[i]) : z.ebene === 'bewohner' ? '#c9c5bd' : DACH[s]);
      x.ausbau.visible = s === 4;
      x.graffiti.visible = s === 1 && z.ebene === 'zustand';
      x.laden.material.color.set(['#5d5348', '#8e44ad', '#c0392b', '#2c3e50', '#111111'][s]);
      x.geruest.visible = !!z.sanierung[i];
      x.fahne.visible = !!(z.gemeinwohl && x.h.gemeinwohl);
    });
    zeigeFiguren(z.figuren);
    zeigeZaehler(z.zaehlerText);
    const schattenSchluessel = `${z.stufen.join('')}|${z.sanierung.map(Number).join('')}|${!!z.gemeinwohl}`;
    if (schattenSchluessel !== letzterSchatten) { letzterSchatten = schattenSchluessel; renderer.shadowMap.needsUpdate = true; }
    anfordern();
  }
  let letzterSchatten = null;

  // Personen aus dem Lebendigen Diagramm: größere Figur mit Namen vor „ihrem“ Haus; Wegziehende auf dem Weg zum Stadtrand
  const PFEIL = { zu: '↑ zieht zu', bleibt: '→ bleibt', weg: '↓ zieht weg' };
  function helden(liste) {
    heldenMeshes.forEach(m => { szene.remove(m); m.geometry.dispose(); m.material.dispose(); });
    heldenEtiketten.forEach(e => e.el.remove());
    heldenMeshes = []; heldenEtiketten = [];
    for (const p of liste) {
      // neben der Hausfigur (seitlich versetzt), damit sie sich nicht mit der Figur gegenüber überschneidet
      const h = HAEUSER[p.haus - 1], [vx, vz] = h.vorne, d = h.tiefe / 2 + 1.6, q = 3.2;
      const pos = p.bewegung === 'weg' ? new THREE.Vector3(50, 0, h.z) : new THREE.Vector3(h.x + vx * d + vz * q, 0, h.z + vz * d - vx * q);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 5, 14), new THREE.MeshLambertMaterial({ color: GRUPPEN_FARBEN[p.gruppe], emissive: '#222' }));
      m.position.set(pos.x, 2.5, pos.z); szene.add(m); heldenMeshes.push(m);
      const el = document.createElement('div'); el.className = 'etikett3d held'; el.textContent = `${p.name} ${PFEIL[p.bewegung] ?? ''}`; buehne.append(el);
      heldenEtiketten.push({ el, pos: new THREE.Vector3(pos.x, 6.5, pos.z) });
    }
    renderer.shadowMap.needsUpdate = true; anfordern();
  }

  // Eine Gruppe hervorheben (Einblendung des Modells): nur ihre Figuren bleiben farbig
  function hebeGruppe(g) {
    hervorGruppe = g;
    if (letzteFiguren) zeigeFiguren(letzteFiguren);
    anfordern();
  }

  groesse();
  return {
    setze, helden, hebeGruppe,
    waehleHaus(cb) { waehle = cb; },
    kamera(name) { ansicht = name; setzeKamera(); },
    zerstoere() {
      renderer.setAnimationLoop(null); beobachter.disconnect(); steuerung.dispose();
      [...feste, ...heldenEtiketten].forEach(e => e.el.remove());
      heldenMeshes.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
      wegwerf.forEach(x => x.dispose()); [figuren, ringe, marker.weg, marker.zu].forEach(m => m.dispose());
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    }
  };
}
