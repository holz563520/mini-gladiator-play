// WAS DIE DATEI TUT: Helferkern der Globuskarte (Phase GK): nimmt Aufträge an und liefert fertige Kacheln als ImageBitmap (Alpha: Land 255, Wasser 128, dazwischen Licht und Bewegung, siehe licht.js). Hier läuft alles Teure, nie im Hauptkern.
// Aufträge: start {seed, rechne, welt, probe} → erst Bilder und Farbtafel, dann (nur ein Kern, rechne) die Welt → erde · erde {erde} → bereit {lut} · kachel {key, st, x, y, karg} → kachel {key, st, b, ms}
//           reiche → reiche {daten} (Rechnung in reichdaten.js, nur der Kern, der die Welt gerechnet hat). Biome und ihre Bilder lädt der Kern erst, wenn eine Kachel sie braucht.
// Vorlauf im Ludus (vorlauf.js, GK57): start {…, vorrat: {x, y, v}} rechnet die Welt und malt den Globus in kleinen Stücken mit Pausen und behält alle Antworten bei sich · oeffnen {rang} → kommt {keys}, dann alles Behaltene auf einmal, ab da volle Fahrt.
// Jeder Kern bekommt mit erde auch das Erdraster des Spiels (welt, seed) und lädt dafür weltgen.js (Regel: echte Spielfunktionen, GK2).
// Schalter: Die Adresszeile der Seite kommt über die eigene Adresse mit (?gk11=0 usw.). Besitzer: GK2.
'use strict';
const V = self.location.search, laden = (...d) => importScripts(...d.map(f => f + V)), hole = async f => { const r = await fetch(f + V); if (!r.ok) throw Error(f + ' fehlt (' + r.status + ')'); return r }, bild = async f => createImageBitmap(await (await hole(f)).blob());
laden('gk.js', 'licht.js', 'gelaende.js', 'relief.js', 'skizze/skizze.js', 'streu.js', 'maler.js', 'nah.js', 'wege.js');
let start0 = null, start = null, A = null, seed = 0, welt0 = null, halten = null, eilig = false, inArbeit = null, reicheDa = null;
// Solange der Ludus zu sehen ist, liegen die Antworten hier (halten): Der Hauptkern merkt vom Vorlauf nichts, nicht einmal das Auspacken
const melde = (m, mit) => { if (halten) halten.push([m, mit]); else postMessage(m, mit || []) }, luft = ms => halten && !eilig ? new Promise(g => setTimeout(g, ms)) : null;
// Pausen im Vorlauf: je weniger Prozessorkerne, desto länger im Verhältnis zur Arbeit davor; auf zwei Kernen bleibt der Ludus sonst nicht flüssig
const KERNE = navigator.hardwareConcurrency || 2, RAST = KERNE <= 2 ? 2 : KERNE <= 4 ? 1.2 : .6, rast = ms => luft(Math.min(120, Math.max(8, ms * RAST))); const biome = new Map(), stile = new Map();

async function anfangen(d) {
  seed = d.seed; const [stil, farben, staedte, dinge] = await Promise.all([hole('skizze/stil.json').then(r => r.json()), hole('farben.json').then(r => r.json()), /[?&]gk(1f|3[012])=0/.test(V) ? bild('skizze/staedte.webp') : null, bild('skizze/dinge.webp')]);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); if (d.probe?.mp) GK.maler.mp = d.probe.mp; GK.maler.farbtafel(d.probe?.pal || [...farben.spielfeld, ...farben.at3].map(hex)); GK.skizze.laden(stil, staedte, dinge) }
async function weltRechnen() { if (!self.AT3ORTE) laden(...(self.AT3WG ? [] : ['../weltgen.js']), '../ortsnamen.js', '../orte.js', '../startplatz.js'); await luft(30); self.ON = self.AT3ORTSNAMEN; const e = GK.gelaende.erzeugen(seed, { G: AT3WG, O: AT3ORTE, ON: AT3ORTSNAMEN, SP: AT3STARTPLATZ }, start0?.welt); A = e.A; await luft(30); if (GK.wege) try { laden('../herrschaften.js', '../strassen.js', '../kreuzung.js'); await luft(30); e.erde.wege = GK.wege.netz(A, seed, start0?.rang) } catch (x) { melde({ art: 'hinweis', text: 'Straßenränge ausgelassen: ' + (x.message || x) }) } await luft(30); return welt0 = e.erde }
function erde(e) { if (e.welt && !self.AT3WG && GK.schalter(2, V)) laden('../weltgen.js'); GK.gelaende.setze(e, GK.skizze.FARBE); GK.wege?.setze(e); melde({ art: 'bereit', lut: GK.maler.LUT }) }

// Ein Biom oder Baustil bei Bedarf: Datei ausführen, Bildtafel holen. Fehler dort legen nie die Karte lahm, es gilt dann die Skizze.
const tafel = async name => { const [j, b] = await Promise.all([hole('bild/' + name + '.json').then(r => r.json()), bild('bild/' + name + '.webp')]); GK.maler.tafeln[name] = { bild: b, bilder: j.bilder } };
const biom = z => { if (!biome.has(z)) biome.set(z, (async () => { const e = GK.BIOME.find(q => q.zone === z); let s = null; if (e && GK.schalter(e.schritt, V)) try { laden('biome/' + e.name + '.js'); const b = GK.biome[z]; if (b?.bild) await tafel(e.name); s = b?.schilder || null } catch (x) { delete GK.biome[z]; melde({ art: 'hinweis', text: `Biom ${e.name} ausgelassen: ${x.message || x}` }) } melde({ art: 'biom', zone: z, schilder: s || GK.skizze.SCHILDER[z] || [] }) })()); return biome.get(z) };
const ortstil = s => { if (!stile.has(s)) stile.set(s, (async () => { if (GK.schalter(GK.stilSchritt(s), V)) try { laden('orte/' + s + '.js'); if (GK.orte[s]?.bild) await tafel(s) } catch (x) { delete GK.orte[s]; melde({ art: 'hinweis', text: `Baustil ${s} ausgelassen: ${x.message || x}` }) } })()); return stile.get(s) };

const kanal = new MessageChannel(), pause = () => new Promise(g => { kanal.port1.onmessage = g; kanal.port2.postMessage(0) });
let gemeldet = 0, letzter = Promise.resolve();
async function auftrag(d) {
  if (d.art === 'start') { start0 = d; start = anfangen(d); await start; await luft(60); if (d.rechne) { const e = await weltRechnen(); melde({ art: 'erde', erde: e }); erde(e); await luft(100); if (d.vorrat && !eilig) await vorlauf(d.vorrat) } }
  else if (d.art === 'erde') { await start; erde(d.erde) }
  else if (d.art === 'reiche') { const r = reicheDa || await reiche(); reicheDa = null; melde({ art: 'reiche', daten: r }) }
  else if (d.art === 'kachel') await kachel(d) }
const reiche = async () => { if (!A) await weltRechnen(); laden('reichdaten.js'); const e = await (await hole('../sprache/en.json')).json(); await luft(30); return GK.reichdaten.rechne(A, seed, e.texte || e, laden) };
async function kachel(d) {
    if (halten && !eilig) { for (const z of GK.maler.zonen(d.st, d.x, d.y)) if (!biome.has(z)) { await biom(z); await luft(60) } for (const q of GK.STILE) if (!stile.has(q)) { await ortstil(q); await luft(60) } for (const n of ['kleinbauten', 'wege']) if (!GK.maler.tafeln[n]) { await tafel(n).catch(() => { }); await luft(60) } }      // im Vorlauf eines nach dem anderen
    await Promise.all([...GK.maler.zonen(d.st, d.x, d.y)].map(biom)); await Promise.all([...GK.STILE.map(ortstil), GK.maler.tafeln.kleinbauten || tafel('kleinbauten').catch(() => { }), !GK.wege || GK.maler.tafeln.wege || tafel('wege').catch(() => { })]);
    // in Zeitanteilen von 12 ms: Dazwischen kommt der Kern an die Reihe, auf Handys mit zwei Kernen bleibt der Hauptkern flüssig
    let ms = 0, im; try { GK.maler.karg = !!d.karg; const a = GK.maler.auftrag(d.st, d.x, d.y); for (;;) { const t0 = performance.now(), fertig = a.schritt(halten && !eilig ? 6 : 12), dt = performance.now() - t0; ms += dt; if (fertig) break; await (rast(dt) || pause()) } im = a.bild() } catch (x) { melde({ art: 'fehler', text: `Kachel ${d.key}: ${x.message || x}` }); im = GK.maler.not(d.st, d.x, d.y) }      // ein Fehler im Maler darf die Karte nicht anhalten
    const b = await createImageBitmap(im, { premultiplyAlpha: 'none' }); melde({ art: d.vorrat ? 'vorrat' : 'kachel', key: d.key, st: d.st, b, ms }, [b]); inArbeit = null; const zw = GK.wege?.paket(d.st, d.x, d.y); if (zw) melde({ art: 'wege', zellen: zw });
    const F = [...GK.maler.fehlt]; while (gemeldet < F.length) melde({ art: 'hinweis', text: F[gemeldet++] }) }

// ── Vorlauf im Ludus (GK57): erst die Kacheln der sichtbaren Halbkugel, Mitte zuerst, dann die Reiche, dann die Rückseite. Wer die Karte öffnet, bekommt sofort alles, was bis dahin fertig ist ──
function globusListe(cx, cy) { const n = GK.KACHEL / GK.maler.mp[0], R = GK.GW / (2 * Math.PI), b0 = (150 - cy) / R, vorn = [], hinten = []; for (let y = 0; y < GK.GH / n; y++) for (let x = 0; x < GK.GW / n; x++) { const dx = GK.um(x * n + n / 2 - cx + 300) - 300 - n / 2; let da = false; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) { const b = (150 - (y + j / 4) * n) / R; if (Math.sin(b) * Math.sin(b0) + Math.cos(b) * Math.cos((dx + n * i / 4) / R) * Math.cos(b0) >= -n / R / 8) da = true }
    (da ? vorn : hinten).push({ key: '0/' + x + '/' + y, st: 0, x, y, vorrat: true, d: Math.hypot(dx + n / 2, y * n + n / 2 - cy) }) } return [vorn.sort((a, b) => a.d - b.d), hinten] }
async function vorlauf(o) { const [vorn, hinten] = globusListe(o.x, o.y), male = async L => { for (const d of L) { if (eilig) return; inArbeit = d.key; await kachel(d); await luft(20) } };
  await male(vorn); if (!eilig && GK.schalter(46, V)) reicheDa = await reiche(); await male(hinten);
  for (const f of GK.DATEIEN) { if (eilig) return; try { await (await fetch(f + '.js' + (o.v ? '?v=' + o.v : ''), { priority: 'low' })).arrayBuffer() } catch { /* dann lädt sie der Hauptkern beim Öffnen */ } await luft(60) } }      // Dateien der Anzeige schon in den Zwischenspeicher des Browsers
// Wechselte seit dem Vorlauf eine Straße den Rang (N15d3), gilt der neue: Straßennetz neu, Kacheln mit geänderten Straßen fliegen weg
function rangNeu(rang) { start0.rang = rang; if (!welt0?.wege || !GK.wege) return; const alt = welt0.wege.ZA, neu = GK.wege.netz(A, seed, rang), n = GK.KACHEL / GK.maler.mp[0], weg = new Set(); for (let i = 0; i < GK.N; i++) if (alt[i] !== neu.ZA[i]) for (const a of [-5, 5]) for (const b of [-5, 5]) weg.add('0/' + Math.floor(GK.um(i % GK.GW + a) / n) + '/' + Math.floor(GK.kl((i / GK.GW | 0) + b, 0, GK.GH - 1) / n));
  welt0.wege = neu; const H = halten; halten = []; erde(welt0); halten = H.filter(([m]) => m.art !== 'vorrat' || !weg.has(m.key)) }
const heraus = () => { const L = halten; halten = null; if (!L) return; postMessage({ art: 'kommt', keys: [...L.filter(([m]) => m.art === 'vorrat').map(([m]) => m.key), ...inArbeit ? [inArbeit] : []] }); for (const [m, mit] of L) postMessage(m, mit || []) };
const oeffnen = d => { const rang = d.rang, gleich = String(rang || '') === String(start0?.rang || ''); eilig = true; if (gleich) heraus(); else letzter = letzter.then(() => { rangNeu(rang) }).catch(x => melde({ art: 'hinweis', text: 'Straßenränge vom Vorlauf: ' + (x.message || x) })).then(heraus) };
onmessage = e => { if (e.data.art === 'oeffnen') return oeffnen(e.data); if (e.data.vorrat) halten = []; letzter = letzter.then(() => auftrag(e.data)).catch(x => { if (halten) postMessage({ art: 'vorlaufAus', text: String(x.message || x) }); melde({ art: 'fehler', text: String(x.message || x) }) }) };
