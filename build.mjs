// Baut dist/index.html als Einzeldatei: CSS und gebündeltes Skript inline, MapLibre vom CDN.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const schluessel = existsSync('local/schluessel.js') ? 'local/schluessel.js' : 'js/config.js';
const ergebnis = await build({
  entryPoints: ['js/app.js'], bundle: true, format: 'iife', target: ['safari15'], write: false, minify: true, legalComments: 'eof',
  plugins: [{ name: 'schluessel', setup(b) { b.onResolve({ filter: /config\.js$/ }, () => ({ path: new URL(schluessel, import.meta.url).pathname })); } }]
});
const js = ergebnis.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('css/app.css', 'utf8');
let html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="css/app.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="js/app.js"></script>', () => `<script>\n${js}</script>`);
if (html.includes('src="js/app.js"') || html.includes('href="css/app.css"')) throw new Error('Ersetzung im HTML fehlgeschlagen');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
console.log(`dist/index.html: ${(html.length / 1024).toFixed(0)} KB, Schlüssel aus ${schluessel}`);
