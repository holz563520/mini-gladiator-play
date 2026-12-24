// WAS DIE DATEI TUT: Fundament von „Stadt als ein Bild“ (Phase SD, STADT_FAHRPLAN.md): self.AT3STADT. Zufall, Feldarten, Palette AT3-64, Farbreihen, Zufallstafeln.
// Zuerst laden, danach die Liste DATEIEN in dieser Reihenfolge. In Node: require('…/stadt/grund.js') lädt alles. Welche Datei wofür da ist, steht in DATEIEN.
// Noch nicht im Spiel eingebunden (das machen SD4, SD5a, SD5b). Hier möglichst nichts ändern: Alle anderen Dateien hängen daran.
(function (G) {
'use strict';
const ST = G.AT3STADT = {};
// Der Baustil heißt wie in daten/kulturen.json, genauso seine Datei
ST.BAUSTILE = ['mudbrick', 'palisade', 'fieldstone', 'marble', 'pagoda', 'step-pyramid', 'tents', 'stilts', 'style-09', 'style-10', 'style-11', 'style-12'];
ST.STIL = {}; // füllen die Dateien stil/<baustil>.js
ST.DATEIEN = [
  'rechner.js',  // heiße Schleifen als WebAssembly (SD9)
  'plan.js',     // Bauplan aus der Gebäudeliste (SD5a)
  'wege.js',     // Straßen, Gassen, Feldwege, Kai, Tore, Stadtmauer (SD2)
  'boden.js',    // Boden: Wegstück (SD2) und Flächenstück (SD8)
  'umland.js',   // Biome, Bäume, Fels, Felder, Weiden, Gruben (SD8)
  'maler.js',    // Flächen, Licht, Schatten, Reihenfolge des Malens
  'beiwerk.js',  // Fässer, Schilder, Fahnen, Denkmäler, Schiffe, Rauch (SD3)
  'gewerbe.js',  // Gebäudearten, öffentliche Bauten, Werkstätten (SD3)
  'wahrzeichen2.js', // Forum, Bad und Arena je Baustil, zweite Hälfte (vor wahrzeichen.js)
  'wahrzeichen.js',  // Forum, Bad und Arena je Baustil, dazu das Werkzeug dafür
  'wohnen.js',   // Grundrisse der Wohnhäuser, je Baustil ersetzbar (SD1a bis SD1c)
  ...ST.BAUSTILE.map(s => 'stil/' + s + '.js'), // Haus, Tempel, Turmdach je Baustil (SD1a bis SD1c)
  'speicher.js'  // Auftrag, Drucken, Merken, PNG, Ersatzplan (SD4)
];
/* Zufall: gleicher Seed = gleiche Stadt */
const zufall = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
const rausch = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const p = hash(a, b), q = hash(a + 1, b), r = hash(a, b + 1), s = hash(a + 1, b + 1); return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v };

// Feldarten im Plan
const T = { HOF: 0, HAUPT: 1, GASSE: 2, PLATZ: 3, WASSER: 4, LAND: 5, WALL: 6, FELS: 7, BAU: 8, ACKER: 9, BRUECKE: 10, FELDWEG: 11, KAI: 12 };
const WEG = [0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1];
const WOHN = { shack: 1, cottage: 1, tenement: 1, townhouse: 1, domus: 1, villa: 1, palazzo: 1 };
const STOCK = 13; // Stockwerk in Bildpunkten bei Feld 32

/* Palette AT3-64 */
const HEX = '0e0c0b 24201d 3e3934 5c5650 7f7870 a69f95 d2cbbe 24140a 412614 5f3d23 7e5836 9e774f c09a6c 0c1606 172907 273e0d 3b5517 536f26 6f8c39 8fab50 b4cc6c 2a180a 482a10 69421c 8c602e b18346 d8ac64 3e2016 6c3f28 955f3f ba815a d9a47b f4c8a0 2a0604 5d0b07 8c1a10 b8351f e05a34 0c1a24 122f43 224a63 3c6b85 6093a8 8ec0cc 5a4a30 8a7349 b49c6c d8c499 f6ecd0 3a2408 6d440e 9c6a20 c8963e f0c868 1e0a1a 3b1032 5e2250 864075 b46aa0 3a2a08 6c5213 9a7a28 c3a347 e8cc70'.split(' ');
const RGBA = Uint32Array.from(HEX, h => { const n = parseInt(h, 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0 });
// Farbreihen dunkel → hell (Nummern der Palette)
const F = { stein: [1, 2, 3, 4, 5, 6, 48], kalk: [44, 45, 46, 47, 48, 48], creme: [9, 11, 12, 47, 48, 48], rosa: [28, 29, 30, 31, 32, 48], ocker: [23, 24, 25, 26, 63, 48], lehm: [9, 10, 11, 12, 47, 48], rotlehm: [27, 28, 29, 30, 31, 32], weiss: [3, 5, 6, 48, 48, 48], grau: [2, 3, 4, 5, 6, 48],
  ziegel: [27, 28, 29, 30, 31, 32], ziegelrot: [34, 35, 29, 36, 30, 31], ziegelalt: [22, 28, 10, 29, 30, 12], stroh: [22, 23, 24, 25, 26, 63], strohgrau: [44, 44, 45, 11, 46, 12], schilf: [59, 60, 45, 61, 46, 62], schindel: [8, 9, 10, 11, 12, 47], schiefer: [1, 2, 3, 4, 5, 6], moos: [8, 15, 9, 10, 18, 11], soden: [14, 15, 16, 17, 18, 19],
  blau: [38, 39, 40, 41, 42, 43], tuerkis: [39, 40, 41, 42, 43, 43], gold: [49, 50, 51, 52, 53, 48], rot: [33, 34, 35, 36, 37, 32], lila: [54, 55, 56, 57, 58, 32], holz: [7, 8, 9, 10, 11, 12], teer: [7, 21, 8, 22, 9, 10], filz: [44, 45, 46, 47, 48, 48], glut: [35, 36, 37, 53, 53, 48],
  gras: [14, 15, 16, 17, 18, 19], wiese: [15, 16, 17, 18, 19, 20], trocken: [16, 17, 45, 61, 46, 62], sand: [23, 24, 25, 46, 26, 47], erde: [8, 9, 10, 11, 12, 47], pflaster: [44, 45, 11, 46, 12, 47, 48], korn: [23, 60, 61, 62, 63, 48], acker: [8, 9, 10, 11, 24, 12], wasser: [38, 39, 40, 41, 42, 43], eis: [40, 41, 42, 43, 6, 48], brack: [38, 39, 14, 40, 41, 42],
  laubboden: [14, 15, 16, 16, 17, 10], geroell: [2, 3, 44, 4, 45, 5], steppe: [60, 45, 61, 25, 62, 63], moosboden: [14, 15, 15, 16, 44, 17], sumpf: [14, 15, 59, 60, 17, 45], dschungel: [13, 14, 15, 16, 17, 18], watt: [59, 44, 60, 45, 46, 12], tundra: [59, 44, 60, 45, 45, 46], schnee: [42, 5, 43, 6, 48, 48],
  laub: [13, 14, 15, 16, 17, 18, 19], olive: [14, 15, 16, 17, 45, 19], nadel: [13, 13, 14, 15, 16, 17], herbst: [22, 28, 23, 29, 24, 30], bluete: [55, 56, 57, 58, 31, 32], birke: [15, 17, 61, 18, 62, 63], schneenadel: [14, 15, 41, 43, 6, 48], mang: [13, 15, 16, 16, 17, 18] };
const AKZENT = ['rot', 'gold', 'blau', 'tuerkis', 'lila', 'ocker'];
const BAY = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(x => x / 16 * .42 + .29));
// Zufall aus Tafeln: überall gleich, und weil sich die Muster wiederholen, bleibt das gespeicherte Bild klein
const HT = new Float32Array(4096), NT = new Float32Array(16384); for (let k = 0; k < 4096; k++) HT[k] = hash(k, 77); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const f = (a, b) => rausch(a * .16, b * .16 + 300), u = x / 128, v = y / 128; NT[y << 7 | x] = (f(x, y) * (1 - u) + f(x - 128, y) * u) * (1 - v) + (f(x, y - 128) * (1 - u) + f(x - 128, y - 128) * u) * v }
const h2 = (x, y) => HT[(x * 57 + y * 131) & 4095], n2 = (x, y) => NT[(y & 127) << 7 | x & 127];

Object.assign(ST, { zufall, hash, rausch, T, WEG, WOHN, STOCK, HEX, RGBA, FARBE: F, AKZENT, BAY, HT, NT, h2, n2 });
if (typeof module !== 'undefined' && module.exports) { ST.DATEIEN.forEach(d => require('./' + d)); module.exports = ST }
})(typeof self !== 'undefined' ? self : globalThis);
