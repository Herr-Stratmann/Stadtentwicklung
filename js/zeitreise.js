// Zeitreise: feste Bildausschnitte aus den WMS-Diensten von Geobasis NRW (Datenlizenz Deutschland – Zero – 2.0).
const R = 6378137;
export const DIENSTE = {
  tranchot: { pfad: 'wms_nw_tranchot', layer: 'nw_tranchot', name: 'Tranchot/v. Müffling 1801–1828', kurz: 'um 1820', hinweis: 'nur linksrheinisch aufgenommen' },
  uraufnahme: { pfad: 'wms_nw_uraufnahme', layer: 'nw_uraufnahme_rw', name: 'Preußische Uraufnahme 1836–1850', kurz: 'um 1845' },
  neuaufnahme: { pfad: 'wms_nw_neuaufnahme', layer: 'nw_neuaufnahme', name: 'Preußische Neuaufnahme 1891–1912', kurz: 'um 1900' },
  dop: { pfad: 'wms_nw_dop', layer: 'nw_dop_rgb', name: 'Luftbild heute (Digitale Orthophotos NRW)', kurz: 'heute' }
};

export function bboxUm([lon, lat], breiteM, hoeheM) {
  const x = (R * lon * Math.PI) / 180;
  const y = R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const f = 1 / Math.cos((lat * Math.PI) / 180);            // Mercator-Verzerrung
  const bx = (breiteM * f) / 2, by = (hoeheM * f) / 2;
  return [x - bx, y - by, x + bx, y + by].map(v => Math.round(v * 10) / 10);
}

export function getMapUrl(dienst, bbox, breite, hoehe) {
  const d = DIENSTE[dienst];
  if (!d) throw new Error(`Unbekannter Kartendienst: ${dienst}`);
  return `https://www.wms.nrw.de/geobasis/${d.pfad}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${d.layer}&STYLES=&CRS=EPSG:3857&BBOX=${bbox.join(',')}&WIDTH=${breite}&HEIGHT=${hoehe}&FORMAT=image/jpeg`;
}

export function pixelGroesse({ breite, hoehe }, maxBreite) {
  const w = Math.min(maxBreite, 1600);
  return [w, Math.round((w * hoehe) / breite)];
}
