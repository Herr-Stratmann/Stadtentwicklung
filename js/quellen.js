// Luftbildquellen in Vorrangreihenfolge. URLs vorläufig, bis der Kartentest (Task 0) sie bestätigt.
export const LADE_TIMEOUT_MS = 8000;

export const LUFTBILD_QUELLEN = [
  { id: 'esri', laender: 'alle', kachelUrl: 'https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token={key}', attribution: 'Luftbild: Esri, Maxar, Earthstar Geographics' },
  { id: 'nrw', laender: ['DE-NW'], kachelUrl: 'https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=nw_dop_rgb&STYLES=&CRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=256&HEIGHT=256&FORMAT=image/jpeg', attribution: 'Luftbild: Land NRW (2026), dl-de/zero-2-0' },
  { id: 'pnoa', laender: ['ES'], kachelUrl: 'https://www.ign.es/wmts/pnoa-ma?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=OI.OrthoimageCoverage&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg', attribution: 'Luftbild: PNOA, CC BY 4.0 scne.es' },
  { id: 'ignfr', laender: ['FR'], kachelUrl: 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg', attribution: 'Luftbild: IGN, Licence Ouverte' }
];

export function waehleLuftbildQuelle(land, ausgefallen) {
  return LUFTBILD_QUELLEN.find(q => !ausgefallen.has(q.id) && (q.laender === 'alle' || q.laender.includes(land))) ?? null;
}

export const anfangsAusfaelle = esriKey => new Set(esriKey ? [] : ['esri']);

export function luftbildNachAusfall(land, ausgefallen, quelleId) {
  const neu = new Set(ausgefallen).add(quelleId);
  return { ausgefallen: neu, quelle: waehleLuftbildQuelle(land, neu) };
}

// Entscheidung nach Zeitgrenze oder nach 'idle': Ausfall nur, wenn keine einzige Kachel kam.
export function bewerteLaden(geladen, anlass) {
  if (geladen === 0) return 'ausfall';
  return anlass === 'timeout' ? 'langsam' : 'bereit';
}
