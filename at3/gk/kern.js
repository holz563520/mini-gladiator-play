// WAS DIE DATEI TUT: Helferkern der Globuskarte (Phase GK): nimmt Aufträge an und liefert fertige Kacheln als ImageBitmap (Alpha: Land 255, Wasser 128, dazwischen Licht und Bewegung, siehe licht.js). Hier läuft alles Teure, nie im Hauptkern.
// Aufträge: start {seed, rechne, welt, probe} → erst Bilder und Farbtafel, dann (nur ein Kern, rechne) die Welt → erde · erde {erde} → bereit {lut} · kachel {key, st, x, y, karg} → kachel {key, st, b, ms}
//           reiche → reiche {daten} (Rechnung in reichdaten.js, nur der Kern, der die Welt gerechnet hat). Biome und ihre Bilder lädt der Kern erst, wenn eine Kachel sie braucht.
// Jeder Kern bekommt mit erde auch das Erdraster des Spiels (welt, seed) und lädt dafür weltgen.js (Regel: echte Spielfunktionen, GK2).
// Schalter: Die Adresszeile der Seite kommt über die eigene Adresse mit (?gk11=0 usw.). Besitzer: GK2.
'use strict';
const V = self.location.search, laden = (...d) => importScripts(...d.map(f => f + V)), hole = async f => { const r = await fetch(f + V); if (!r.ok) throw Error(f + ' fehlt (' + r.status + ')'); return r }, bild = async f => createImageBitmap(await (await hole(f)).blob());
laden('gk.js', 'licht.js', 'gelaende.js', 'relief.js', 'skizze/skizze.js', 'streu.js', 'maler.js', 'nah.js', 'wege.js');
let start0 = null, start = null, A = null, seed = 0; const biome = new Map(), stile = new Map();

async function anfangen(d) {
  seed = d.seed; const [stil, farben, staedte, dinge] = await Promise.all([hole('skizze/stil.json').then(r => r.json()), hole('farben.json').then(r => r.json()), /[?&]gk(1f|3[012])=0/.test(V) ? bild('skizze/staedte.webp') : null, bild('skizze/dinge.webp')]);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); if (d.probe?.mp) GK.maler.mp = d.probe.mp; GK.maler.farbtafel(d.probe?.pal || [...farben.spielfeld, ...farben.at3].map(hex)); GK.skizze.laden(stil, staedte, dinge) }
function weltRechnen() { if (!self.AT3WG) laden('../weltgen.js', '../ortsnamen.js', '../orte.js', '../startplatz.js'); self.ON = self.AT3ORTSNAMEN; const e = GK.gelaende.erzeugen(seed, { G: AT3WG, O: AT3ORTE, ON: AT3ORTSNAMEN, SP: AT3STARTPLATZ }, start0?.welt); A = e.A; if (GK.wege) try { laden('../herrschaften.js', '../strassen.js', '../kreuzung.js'); e.erde.wege = GK.wege.netz(A, seed, start0?.rang) } catch (x) { postMessage({ art: 'hinweis', text: 'Straßenränge ausgelassen: ' + (x.message || x) }) } return e.erde }
function erde(e) { if (e.welt && !self.AT3WG && GK.schalter(2, V)) laden('../weltgen.js'); GK.gelaende.setze(e, GK.skizze.FARBE); GK.wege?.setze(e); postMessage({ art: 'bereit', lut: GK.maler.LUT }) }

// Ein Biom oder Baustil bei Bedarf: Datei ausführen, Bildtafel holen. Fehler dort legen nie die Karte lahm, es gilt dann die Skizze.
const tafel = async name => { const [j, b] = await Promise.all([hole('bild/' + name + '.json').then(r => r.json()), bild('bild/' + name + '.webp')]); GK.maler.tafeln[name] = { bild: b, bilder: j.bilder } };
const biom = z => { if (!biome.has(z)) biome.set(z, (async () => { const e = GK.BIOME.find(q => q.zone === z); let s = null; if (e && GK.schalter(e.schritt, V)) try { laden('biome/' + e.name + '.js'); const b = GK.biome[z]; if (b?.bild) await tafel(e.name); s = b?.schilder || null } catch (x) { delete GK.biome[z]; postMessage({ art: 'hinweis', text: `Biom ${e.name} ausgelassen: ${x.message || x}` }) } postMessage({ art: 'biom', zone: z, schilder: s || GK.skizze.SCHILDER[z] || [] }) })()); return biome.get(z) };
const ortstil = s => { if (!stile.has(s)) stile.set(s, (async () => { if (GK.schalter(GK.stilSchritt(s), V)) try { laden('orte/' + s + '.js'); if (GK.orte[s]?.bild) await tafel(s) } catch (x) { delete GK.orte[s]; postMessage({ art: 'hinweis', text: `Baustil ${s} ausgelassen: ${x.message || x}` }) } })()); return stile.get(s) };

const kanal = new MessageChannel(), pause = () => new Promise(g => { kanal.port1.onmessage = g; kanal.port2.postMessage(0) });
let gemeldet = 0, letzter = Promise.resolve();
async function auftrag(d) {
  if (d.art === 'start') { start0 = d; start = anfangen(d); await start; if (d.rechne) { const e = weltRechnen(); postMessage({ art: 'erde', erde: e }); erde(e) } }
  else if (d.art === 'erde') { await start; erde(d.erde) }
  else if (d.art === 'reiche') { if (!A) { weltRechnen() } laden('reichdaten.js'); const e = await (await hole('../sprache/en.json')).json(); postMessage({ art: 'reiche', daten: GK.reichdaten.rechne(A, seed, e.texte || e, laden) }) }
  else if (d.art === 'kachel') {
    await Promise.all([...GK.maler.zonen(d.st, d.x, d.y)].map(biom)); await Promise.all([...GK.STILE.map(ortstil), GK.maler.tafeln.kleinbauten || tafel('kleinbauten').catch(() => { }), !GK.wege || GK.maler.tafeln.wege || tafel('wege').catch(() => { })]);
    // in Zeitanteilen von 12 ms: Dazwischen kommt der Kern an die Reihe, auf Handys mit zwei Kernen bleibt der Hauptkern flüssig
    let ms = 0, im; try { GK.maler.karg = !!d.karg; const a = GK.maler.auftrag(d.st, d.x, d.y); for (;;) { const t0 = performance.now(), fertig = a.schritt(12); ms += performance.now() - t0; if (fertig) break; await pause() } im = a.bild() } catch (x) { postMessage({ art: 'fehler', text: `Kachel ${d.key}: ${x.message || x}` }); im = GK.maler.not(d.st, d.x, d.y) }      // ein Fehler im Maler darf die Karte nicht anhalten
    const b = await createImageBitmap(im, { premultiplyAlpha: 'none' }); postMessage({ art: 'kachel', key: d.key, st: d.st, b, ms }, [b]); const zw = GK.wege?.paket(d.st, d.x, d.y); if (zw) postMessage({ art: 'wege', zellen: zw });
    const F = [...GK.maler.fehlt]; while (gemeldet < F.length) postMessage({ art: 'hinweis', text: F[gemeldet++] }) } }
onmessage = e => { letzter = letzter.then(() => auftrag(e.data)).catch(x => postMessage({ art: 'fehler', text: String(x.message || x) })) };
