// WAS DIE DATEI TUT: Drucken und Merken von „Stadt als ein Bild“ (Phase SD, gehört SD4): aus einem Ort der Welt wird ein Auftrag für plan.js, daraus einmal ein Bild; es liegt danach
// als PNG mit Farbtabelle samt kleiner Karte (Bildpunkt → Gebäude) auf dem Gerät (IndexedDB, feste Obergrenze, das am längsten Unbenutzte fliegt raus). Bis das Bild fertig ist,
// kommt sofort ein einfacher farbiger Stadtplan. Läuft im Hintergrundkern oder auf der Seite, die reinen Rechnungen auch in Node. Noch nicht im Spiel eingebunden (SD4, SD5b).
(function (ST) {
'use strict';
// FASSUNG erhöhen, sobald sich nach dem Einbau (SD5b) am Aussehen etwas ändert, sonst zeigt das Gerät alte Bilder. GRENZE = Obergrenze des Speichers in Byte (Vorschlag)
const FASSUNG = 1, GRENZE = 24e6, { T, RGBA, HEX } = ST;

/* ---------- Auftrag ---------- */
// e = Ort (k, seed, zelle, g, stufen, leit [[id, n]], biom, boden, stil, fluss, kueste, huegel), x = Wünsche (boden, stil, wuchs in Zehnteln, felder, punkte)
// spiel = { liste: AT3_STADTLISTE, daten: AT3_STADTLISTE.daten(gebaeude.json), seed: Weltseed }
function auftrag(e, x = {}, spiel) { const f = 1 + (x.wuchs || 0) * .1, stufen = e.stufen.map(n => Math.round(n * f)), einw = stufen.reduce((a, b) => a + b, 0), liste = spiel.liste.ausBilanz({ roh: { zelle: e.zelle, g: e.g }, einwohner: einw, stufen, leit: e.leit.map(l => ({ id: l[0], n: Math.max(1, Math.round(l[1] * f)) })) }, e.biom, spiel.seed, spiel.daten);
  return { k: e.k, seed: e.seed, g: e.g, einw, boden: x.boden || e.boden, stil: x.stil || e.stil, fluss: e.fluss, kueste: e.kueste, huegel: e.huegel, liste, basis: x.wuchs ? auftrag(e, { ...x, wuchs: 0 }, spiel).liste : undefined, felder: x.felder, punkte: x.punkte } }
const schluessel = (e, x = {}, spiel) => [FASSUNG, spiel.seed, e.k, x.boden || '', x.stil || '', x.wuchs || 0, x.felder || '', x.punkte || ''].join('|');

/* ---------- Bild als PNG mit Farbtabelle, Karte verkleinert auf die Hälfte ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0 } return t })(), crc = a => { let c = 0xffffffff; for (let i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0 };
async function presse(d, art = 'deflate') { const s = new Blob([d]).stream().pipeThrough(new CompressionStream(art)); return new Uint8Array(await new Response(s).arrayBuffer()) }
async function entpresse(d, art = 'deflate') { const s = new Blob([d]).stream().pipeThrough(new DecompressionStream(art)); return new Uint8Array(await new Response(s).arrayBuffer()) }
async function png(b) { const { px, W, H } = b, z = new Uint8Array((W + 1) * H); for (let y = 0; y < H; y++) z.set(px.subarray(y * W, y * W + W), y * (W + 1) + 1); const idat = await presse(z), teile = [Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10)], teil = (n, d) => { const a = new Uint8Array(12 + d.length), v = new DataView(a.buffer); v.setUint32(0, d.length); for (let i = 0; i < 4; i++) a[4 + i] = n.charCodeAt(i); a.set(d, 8); v.setUint32(8 + d.length, crc(a.subarray(4, 8 + d.length))); teile.push(a) }; const h = new Uint8Array(13), v = new DataView(h.buffer); v.setUint32(0, W); v.setUint32(4, H); h[8] = 8; h[9] = 3; teil('IHDR', h); const p = new Uint8Array(192); HEX.forEach((x, i) => { const n = parseInt(x, 16); p[i * 3] = n >> 16; p[i * 3 + 1] = n >> 8 & 255; p[i * 3 + 2] = n & 255 }); teil('PLTE', p); teil('IDAT', idat); teil('IEND', new Uint8Array(0)); return new Blob(teile, { type: 'image/png' }) }
function karte(b) { const w = b.W >> 1, h = b.H >> 1, k = new Uint16Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = 2 * y * b.W + 2 * x; k[y * w + x] = b.id[q] || b.id[q + 1] || b.id[q + b.W] || b.id[q + b.W + 1] } return { w, h, k } }
const rgba = (b, ziel) => { for (let i = 0; i < b.px.length; i++) ziel[i] = RGBA[b.px[i]]; return ziel };

/* ---------- Speicher auf dem Gerät ---------- */
let DB = null; const db = () => DB || (DB = new Promise((ja, nein) => { const r = indexedDB.open('at3-stadt', 1); r.onupgradeneeded = () => { r.result.createObjectStore('bild'); r.result.createObjectStore('liste') }; r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error) })), warte = r => new Promise((ja, nein) => { r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error) });
async function hole(k) { try { const d = await db(), t = d.transaction('bild'); return await warte(t.objectStore('bild').get(k)) } catch (e) { return null } }
async function benutzt(k, groesse) { try { const d = await db(), t = d.transaction('liste', 'readwrite'), s = t.objectStore('liste'), a = await warte(s.get(k)); s.put({ zeit: Date.now(), groesse: groesse || a && a.groesse || 0 }, k) } catch (e) {} }
async function lege(k, v) { try { const d = await db(), g = v.png.size + v.karte.length; let t = d.transaction('liste'); const s = t.objectStore('liste'), ks = await warte(s.getAllKeys()), vs = await warte(s.getAll()), l = ks.map((n, i) => ({ n, ...vs[i] })).filter(e => e.n !== k).sort((a, b) => a.zeit - b.zeit); let sum = g + l.reduce((a, e) => a + e.groesse, 0); t = d.transaction(['bild', 'liste'], 'readwrite'); while (sum > GRENZE && l.length) { const e = l.shift(); sum -= e.groesse; t.objectStore('bild').delete(e.n); t.objectStore('liste').delete(e.n) } t.objectStore('bild').put(v, k); t.objectStore('liste').put({ zeit: Date.now(), groesse: g }, k); await new Promise((ja, nein) => { t.oncomplete = ja; t.onerror = () => nein(t.error); t.onabort = () => nein(t.error) }); return sum } catch (e) { return 0 } }
async function leeren() { try { const d = await db(), t = d.transaction(['bild', 'liste'], 'readwrite'); t.objectStore('bild').clear(); t.objectStore('liste').clear(); await new Promise(ja => { t.oncomplete = ja; t.onerror = ja }) } catch (e) {} }

/* ---------- Ersatzplan: sofort da, ein Viertel so groß ---------- */
const GRUND = { mediterranean: 45, grassland: 17, broadleaf: 16, desert: 25, mountain: 44, savanna: 61, conifer: 15, swamp: 59, rainforest: 15, mangrove: 60, tundra: 60, snow: 6 };
function flach(P) { const w = Math.ceil(P.W / 4), h = Math.ceil(P.Hb / 4), a = new Uint32Array(w * h), A = P.TW / 2, N = P.N, g = GRUND[P.o.boden] || 17, F = { [T.WASSER]: 40, [T.HAUPT]: 12, [T.GASSE]: 11, [T.PLATZ]: 47, [T.KAI]: 47, [T.HOF]: 18, [T.WALL]: 45, [T.FELS]: 4, [T.BRUECKE]: 10, [T.FELDWEG]: 11, [T.ACKER]: 62 }, dach = { marble: 36, pagoda: 41, mudbrick: 47, 'step-pyramid': 26, 'style-10': 48, 'style-12': 5, tents: 47, stilts: 45, 'style-09': 10, 'style-11': 25, palisade: 29, fieldstone: 46 }[P.o.stil] || 30;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x * 4 + 2 - P.ox) / A, v = (y * 4 + 2 - P.oy) / A * 2, i = (u + v) / 2 | 0, j = (v - u) / 2 | 0; let f = g; if (i >= 0 && j >= 0 && i < N && j < N) { const k = j * N + i, t = P.F[k]; f = t === T.BAU ? (P.WEM[k] % 5 === 0 ? 48 : dach) : F[t] !== undefined ? F[t] : g } a[y * w + x] = RGBA[f] } return { w, h, a } }

/* ---------- Drucken ---------- */
const jetzt = () => performance.now(); let letzte = 0;
const bauliste = o => ST.einzeln(o.liste).map(b => [b.id, b.q, b.n]);
// m = { nr, ort, x, spiel, neu: Speicher nicht fragen, still: nicht abbrechen, wenn ein neuerer Auftrag kommt }. sende(nachricht, [Übergabe]): 'plan' (Ersatzplan), 'bild', 'abgelegt'
async function drucke(m, sende) { const { ort: e, x, spiel } = m, t0 = jetzt(), k = schluessel(e, x, spiel), nr = m.nr; letzte = nr; const o = auftrag(e, x, spiel);
  if (!m.neu) { const g = await hole(k); if (g) { const [bild, ka] = await Promise.all([createImageBitmap(g.png), entpresse(g.karte)]); const karte = new Uint16Array(ka.buffer, 0, ka.length >> 1); sende({ art: 'bild', nr, quelle: 'gespeichert', bild, karte, kw: g.kw, kh: g.kh, W: g.W, H: g.H, TW: g.TW, schlaf: g.schlaf, M: g.M, B: bauliste(o), einw: o.einw, ms: jetzt() - t0, kb: g.png.size / 1024, kkb: g.karte.length / 1024 }, [bild, karte.buffer]); benutzt(k); return } }
  const P = ST.plan(o), t1 = jetzt(), f = flach(P); if (nr !== letzte && !m.still) return; sende({ art: 'plan', nr, W: P.W, H: P.Hb, TW: P.TW, fw: f.w, fh: f.h, px: f.a, ms: t1 - t0 }, [f.a.buffer]); await new Promise(r => setTimeout(r, 0)); if (nr !== letzte && !m.still) return;
  const b = ST.male(P), t2 = jetzt(), ka = ST.karte(b), px = rgba(b, new Uint32Array(b.px.length)), bild = await createImageBitmap(new ImageData(new Uint8ClampedArray(px.buffer), b.W, b.H)), schlaf = P.schlaf.map(s => [s.nr, s.platz, s.bei]), kopie = ka.k.slice();
  const M = { ...P.M }; sende({ art: 'bild', nr, quelle: 'neu', bild, karte: kopie, kw: ka.w, kh: ka.h, W: b.W, H: b.H, TW: P.TW, schlaf, M, B: bauliste(o), einw: o.einw, ms: jetzt() - t0, msPlan: t1 - t0, msMalen: t2 - t1 }, [bild, kopie.buffer]);
  // Erst zeigen, dann speichern: das Pressen hält das Bild nicht auf
  const png = await ST.png(b), karte = await presse(new Uint8Array(ka.k.buffer)), sum = await lege(k, { png, karte, kw: ka.w, kh: ka.h, W: b.W, H: b.H, TW: P.TW, schlaf, M }); sende({ art: 'abgelegt', nr, kb: png.size / 1024, kkb: karte.length / 1024, sum, ms: jetzt() - t0 }) }

Object.assign(ST, { FASSUNG, GRENZE, auftrag, schluessel, drucke, leeren, flach, png, karte, rgba, presse, entpresse });
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
