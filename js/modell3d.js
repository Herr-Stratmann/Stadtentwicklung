// 3D-Ansicht der Epochenmodelle mit three.js (in die Seite eingebunden, kein CDN nötig).
// Ein gemeinsames Fenster für alle Epochen; beim Wechsel wird nur das Modell getauscht.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
const FARBE = { weg: '#efe7d6', platz: '#f3ead6', mauer: '#a59d8f', baum: '#5f8f4e' };

export function webglMoeglich() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export function erstelleModellAnsicht(buehne) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  buehne.append(renderer.domElement);

  const szene = new THREE.Scene();
  szene.background = new THREE.Color('#dfe6d5');
  const kamera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
  const steuerung = new OrbitControls(kamera, renderer.domElement);
  Object.assign(steuerung, { enableDamping: true, maxPolarAngle: Math.PI * 0.42, minDistance: 70, maxDistance: 600 });

  szene.add(new THREE.HemisphereLight('#ffffff', '#7a8a6a', 1.1));
  const sonne = new THREE.DirectionalLight('#fff4e0', 1.6);
  sonne.position.set(-120, 220, 90);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150 });
  szene.add(sonne);
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), new THREE.MeshLambertMaterial({ color: '#cbd8bb' }));
  boden.rotation.x = -Math.PI / 2;
  boden.receiveShadow = true;
  szene.add(boden);

  const materialien = new Map();
  const mat = farbe => {
    if (!materialien.has(farbe)) materialien.set(farbe, new THREE.MeshLambertMaterial({ color: farbe }));
    return materialien.get(farbe);
  };

  // Einheits-Geometrien
  const einheitsBox = new THREE.BoxGeometry(1, 1, 1);
  const dreieck = new THREE.Shape();
  dreieck.moveTo(-0.5, 0); dreieck.lineTo(0.5, 0); dreieck.lineTo(0, 1); dreieck.closePath();
  const giebelGeo = new THREE.ExtrudeGeometry(dreieck, { depth: 1, bevelEnabled: false }); giebelGeo.translate(0, 0, -0.5);   // First entlang z (Tiefe)
  const traufeGeo = giebelGeo.clone(); traufeGeo.rotateY(Math.PI / 2);                                                           // First entlang x (Breite)

  let gruppe = null;
  let etiketten = [];
  let etikettenAn = true;

  function leere() {
    if (!gruppe) return;
    gruppe.traverse(o => { if (o.geometry && ![einheitsBox, giebelGeo, traufeGeo].includes(o.geometry)) o.geometry.dispose(); });
    szene.remove(gruppe);
    etiketten.forEach(e => e.el.remove());
    etiketten = [];
  }

  function mesh(geo, farbe, x, y, z, ry = 0) {
    const m = new THREE.Mesh(geo, mat(farbe));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.castShadow = m.receiveShadow = true;
    gruppe.add(m);
    return m;
  }

  function flaeche(f, ebene) {
    let geo;
    if (f.form === 'rect') { geo = new THREE.PlaneGeometry(f.x1 - f.x0, f.z1 - f.z0); }
    else if (f.form === 'ellipse' || f.form === 'kreis') { geo = new THREE.CircleGeometry(1, 72); }
    else { const s = new THREE.Shape(f.punkte.map(([x, z]) => new THREE.Vector2(x, -z))); geo = new THREE.ShapeGeometry(s); }
    const m = new THREE.Mesh(geo, mat(f.farbe));
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    if (f.form === 'rect') m.position.set((f.x0 + f.x1) / 2, ebene, (f.z0 + f.z1) / 2);
    else if (f.form === 'ellipse') { m.scale.set(f.rx, f.rz, 1); m.position.set(f.cx, ebene, f.cz); }
    else if (f.form === 'kreis') { m.scale.set(f.r, f.r, 1); m.position.set(f.cx, ebene, f.cz); }
    else m.position.y = ebene;
    gruppe.add(m);
  }

  function weg(w) {
    for (let i = 0; i < w.p.length - 1; i++) {
      const [ax, az] = w.p[i], [bx, bz] = w.p[i + 1];
      const l = Math.hypot(bx - ax, bz - az);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l + w.b * 0.9, w.b), mat(w.farbe ?? FARBE.weg));
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = -Math.atan2(bz - az, bx - ax);
      m.position.set((ax + bx) / 2, 0.3, (az + bz) / 2);
      m.receiveShadow = true;
      gruppe.add(m);
    }
  }

  function haeuser(liste) {
    const hilf = new THREE.Object3D();
    const gruppen = new Map();
    const dazu = (schluessel, geo, farbe, matrix) => {
      if (!gruppen.has(schluessel)) gruppen.set(schluessel, { geo, farbe, matrizen: [] });
      gruppen.get(schluessel).matrizen.push(matrix);
    };
    for (const h of liste) {
      hilf.rotation.set(0, -h.winkel, 0);
      hilf.position.set(h.x, h.hoch / 2, h.z); hilf.scale.set(h.breit, h.hoch, h.tief); hilf.updateMatrix();
      dazu('w' + h.wand, einheitsBox, h.wand ?? '#f1e6d2', hilf.matrix.clone());
      if (h.dach === 'flach') {
        hilf.position.set(h.x, h.hoch + 0.3, h.z); hilf.scale.set(h.breit + 0.3, 0.6, h.tief + 0.3); hilf.updateMatrix();
        dazu('f' + h.dachfarbe, einheitsBox, h.dachfarbe ?? '#999', hilf.matrix.clone());
      } else {
        const giebel = h.dach !== 'traufe';
        const dachHoch = (giebel ? h.breit : h.tief) * 0.55;
        hilf.position.set(h.x, h.hoch, h.z); hilf.scale.set(h.breit, dachHoch, h.tief); hilf.updateMatrix();
        dazu((giebel ? 'g' : 't') + h.dachfarbe, giebel ? giebelGeo : traufeGeo, h.dachfarbe ?? '#a44a2c', hilf.matrix.clone());
      }
    }
    for (const { geo, farbe, matrizen } of gruppen.values()) {
      const im = new THREE.InstancedMesh(geo, mat(farbe), matrizen.length);
      matrizen.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = im.receiveShadow = true;
      gruppe.add(im);
    }
  }

  function koerper(k) {
    if (k.typ === 'box') return mesh(new THREE.BoxGeometry(k.b, k.h, k.t), k.farbe, k.x, k.y, k.z, -(k.winkel ?? 0));
    if (k.typ === 'prisma') {
      const s = new THREE.Shape(); s.moveTo(-k.b / 2, 0); s.lineTo(k.b / 2, 0); s.lineTo(0, k.h); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: k.t, bevelEnabled: false }); g.translate(0, 0, -k.t / 2);
      return mesh(g, k.farbe, k.x, k.y, k.z, k.winkel ?? 0);
    }
    if (k.typ === 'zylinder') return mesh(new THREE.CylinderGeometry(k.r, k.r, k.h, 20), k.farbe, k.x, k.y, k.z);
    if (k.typ === 'kegel') return mesh(new THREE.ConeGeometry(k.r, k.h, k.seiten ?? 16), k.farbe, k.x, k.y + k.h / 2, k.z, Math.PI / 4);
    if (k.typ === 'halbzylinder') {
      const g = new THREE.CylinderGeometry(k.r, k.r, k.t, 20, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(Math.PI / 2);
      return mesh(g, k.farbe, k.x, k.y, k.z, k.winkel ?? 0);
    }
    if (k.typ === 'shed') {
      mesh(new THREE.BoxGeometry(k.b, k.h, k.t), k.farbe, k.x, k.h / 2, k.z);
      const s = new THREE.Shape(); s.moveTo(-k.b / 2, 0); s.lineTo(k.b / 2, 0); s.lineTo(k.b / 2, k.h * 0.45); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: k.t, bevelEnabled: false }); g.translate(0, 0, -k.t / 2);
      return mesh(g, '#7f7f7f', k.x, k.h, k.z);
    }
    if (k.typ === 'wall') {
      const s = new THREE.Shape(k.punkte.map(([x, z]) => new THREE.Vector2(x, z)));
      s.holes.push(new THREE.Path(k.innen.map(([x, z]) => new THREE.Vector2(x, z))));
      const g = new THREE.ExtrudeGeometry(s, { depth: k.hoehe, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, k.hoehe, 0);
      return mesh(g, k.farbe, 0, 0, 0);
    }
  }

  function mauer(m) {
    const p = m.punkte, n = p.length;
    const farbe = m.farbe ?? FARBE.mauer;
    for (let i = 0; i < n; i++) {
      const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % n];
      const l = Math.hypot(x1 - x0, z1 - z0);
      const teile = Math.max(1, Math.round(l / 3));
      for (let k = 0; k < teile; k++) {
        const ax = x0 + ((x1 - x0) * k) / teile, az = z0 + ((z1 - z0) * k) / teile;
        const bx = x0 + ((x1 - x0) * (k + 1)) / teile, bz = z0 + ((z1 - z0) * (k + 1)) / teile;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2;
        if (m.tore.some(([tx, tz]) => Math.hypot(mx - tx, mz - tz) < 4.5)) continue;
        mesh(new THREE.BoxGeometry(l / teile + 0.3, m.hoehe, m.dicke), farbe, mx, m.hoehe / 2, mz, -Math.atan2(bz - az, bx - ax));
      }
    }
    if (m.tuerme) {
      for (const [tx, tz] of m.tore) {
        const d = Math.hypot(tx, tz) || 1, nx = tx / d, nz = tz / d;
        for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(5, m.hoehe * 1.8, 5), farbe, tx - nz * 5 * s, m.hoehe * 0.9, tz + nx * 5 * s);
      }
      if (n <= 4) for (const [x, z] of p) mesh(new THREE.CylinderGeometry(3.5, 3.5, m.hoehe * 1.6, 12), farbe, x, m.hoehe * 0.8, z);
    }
  }

  function zeige(modell) {
    leere();
    gruppe = new THREE.Group();
    modell.flaechen.forEach((f, i) => flaeche(f, 0.05 + i * 0.05));
    modell.wege.forEach(weg);
    haeuser(modell.haeuser);
    modell.koerper.forEach(koerper);
    modell.mauern.forEach(mauer);
    for (const [x, z] of modell.baeume ?? []) mesh(new THREE.SphereGeometry(2.4, 10, 8), FARBE.baum, x, 4, z);
    szene.add(gruppe);
    etiketten = modell.etiketten.map(e => {
      const el = document.createElement('div');
      el.className = 'etikett3d' + (e.rot ? ' rot' : '');
      el.textContent = e.text;
      buehne.append(el);
      return { el, pos: new THREE.Vector3(e.x, e.y, e.z) };
    });
  }

  function setzeEtiketten() {
    const r = buehne.getBoundingClientRect();
    for (const { el, pos } of etiketten) {
      const p = pos.clone().project(kamera);
      const sichtbar = etikettenAn && p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02;
      el.style.display = sichtbar ? 'block' : 'none';
      if (sichtbar) { el.style.left = `${((p.x + 1) / 2) * r.width}px`; el.style.top = `${((1 - p.y) / 2) * r.height}px`; }
    }
  }

  // Abstand so wählen, dass das ganze Modell (ca. ±128 × ±95) ins Fenster passt.
  let abstand = 300;
  let kippWert = 0;
  function passeAbstandAn() {
    const t = Math.tan((kamera.fov * Math.PI) / 360);
    abstand = Math.max(97 / t, 130 / (t * kamera.aspect)) * 1.04;
    steuerung.maxDistance = abstand * 1.6;
  }
  function kippe(wert) {
    kippWert = wert;
    const w = (wert / 100) * (Math.PI * 0.40);
    kamera.position.set(0, abstand * Math.cos(w), abstand * Math.sin(w) + 0.01);
    steuerung.target.set(0, 0, 0);
    kamera.lookAt(0, 0, 0);
    steuerung.update();
  }

  function groesse() {
    const { width, height } = buehne.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    kamera.aspect = width / height;
    kamera.updateProjectionMatrix();
    const alt = abstand;
    passeAbstandAn();
    if (Math.abs(alt - abstand) > 1) kippe(kippWert);
  }
  const beobachter = new ResizeObserver(groesse);
  beobachter.observe(buehne);
  groesse();
  kippe(0);
  renderer.setAnimationLoop(() => { steuerung.update(); renderer.render(szene, kamera); setzeEtiketten(); });

  return {
    zeige, kippe,
    etiketten(an) { etikettenAn = an; },
    zerstoere() {
      renderer.setAnimationLoop(null);
      beobachter.disconnect();
      leere();
      steuerung.dispose();
      materialien.forEach(m => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    }
  };
}
