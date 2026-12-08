// MapLibre-Stile für die drei Ansichten. Karte und Schwarzplan aus OpenFreeMap (OpenMapTiles-Schema).
const OMT = { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenStreetMap-Mitwirkende, OpenFreeMap' };
const GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

const schwarzplan = () => ({
  version: 8, sources: { omt: OMT },
  layers: [
    { id: 'hintergrund', type: 'background', paint: { 'background-color': '#ffffff' } },
    { id: 'wasser', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': '#d9dde3' } },
    { id: 'gebaeude', type: 'fill', source: 'omt', 'source-layer': 'building', paint: { 'fill-color': '#000000' } }
  ]
});

const karte = () => ({
  version: 8, glyphs: GLYPHS, sources: { omt: OMT },
  layers: [
    { id: 'hintergrund', type: 'background', paint: { 'background-color': '#f3f1ea' } },
    { id: 'gruen', type: 'fill', source: 'omt', 'source-layer': 'landcover', paint: { 'fill-color': '#d8e8c8' } },
    { id: 'wasser', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': '#a9cbe6' } },
    { id: 'fluesse', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': '#7fb0d8', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1, 16, 5] } },
    { id: 'gebaeude', type: 'fill', source: 'omt', 'source-layer': 'building', paint: { 'fill-color': '#d4cfc4' } },
    { id: 'grenzen', type: 'line', source: 'omt', 'source-layer': 'boundary', filter: ['<=', ['get', 'admin_level'], 2], paint: { 'line-color': '#9a8f80', 'line-width': 1 } },
    { id: 'bahn', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['==', ['get', 'class'], 'rail'], paint: { 'line-color': '#777', 'line-width': 1.5, 'line-dasharray': [3, 2] } },
    { id: 'strassen', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['!=', ['get', 'class'], 'rail'], paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 2, 18, 12] } },
    { id: 'gewaessernamen', type: 'symbol', source: 'omt', 'source-layer': 'waterway', layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Italic'], 'text-size': 12 }, paint: { 'text-color': '#2d6a9f', 'text-halo-color': '#fff', 'text-halo-width': 1.5 } },
    { id: 'strassennamen', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-size': 13 }, paint: { 'text-color': '#333', 'text-halo-color': '#fff', 'text-halo-width': 1.5 } }
  ]
});

const luftbild = ({ quelle, esriKey }) => ({
  version: 8,
  sources: { luftbild: { type: 'raster', tiles: [quelle.kachelUrl.replace('{key}', encodeURIComponent(esriKey ?? ''))], tileSize: 256, maxzoom: 18, attribution: quelle.attribution } },
  layers: [{ id: 'luftbild', type: 'raster', source: 'luftbild' }]
});

export function baueStil(ansicht, opt = {}) {
  if (ansicht === 'schwarzplan') return schwarzplan();
  if (ansicht === 'karte') return karte();
  if (ansicht === 'luftbild') return luftbild(opt);
  throw new Error(`Unbekannte Ansicht: ${ansicht}`);
}
