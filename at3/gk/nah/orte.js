// WAS DIE DATEI TUT: Städte, Dörfer und Weiler der neuen Nahansicht (Phase NK, NK9, NAHANSICHT_FAHRPLAN.md). Läuft im Bildkern (maler.js) und backt das fertige Stadtbild (stadt/, unverändert) in die Kacheln.
// Woher: stadt/karte.js (Hauptkern) holt die Bilder wie bisher beim Ortskern und reicht sie weiter: {art:'nahstadt', was:'bild', gen, k, x, y, nr, f, bild, klein, ax, ay, W, H, TW, rand, karte, kw, kh, haeuser, offen, aus} (Bilder wandern ohne Kopie),
// was:'weg' vergisst einen Ort, was:'aus' nennt die Kartenstücke, in denen der Spieler gebaut hat (dort bleibt die Welt sichtbar). was:'da' fragt, ob diese Datei schon läuft, Antwort {art:'nahorte', was:'bereit'}. Zurück dazu 'nahalt' für die Fläche des Orts.
// Gewachsen heißt: Es kommt ein neues Bild für denselben Ort, die Kacheln tauschen ohne Flackern. Vor dem Bild kommt der Ersatzplan (f = 4), davor steht der Ton von 1/16.
// Tiefe: Jeder Punkt eines Hauses zeigt auf die unterste Zeile, in der dieses Haus in seiner Spalte zu sehen ist (Nummernkarte des Bilds). Wer darüber steht, ist dahinter: dieselbe Regel wie verdeckt() in stadt/karte.js. Forum, Markt und Brunnen sind Boden.
// Wasser im Stadtbild bewegt sich, Fenster leuchten nachts. Bäume der Welt stehen nur, wo das Stadtbild ausläuft. Notausschalter ?nk9=0 (dann malt stadt/karte.js wieder selbst darüber). Besitzer: NK9.
AT3NAH.teil('orte', S => { 'use strict';
const { GR, WX, F, los, umX, hell, roh, U, V } = S, WU = WX * 32, WV = WX * 16, ORTE = new Map(), HAUS = 300, WASSER = new Uint8Array(128), WURZEL = typeof self !== 'undefined' ? self : globalThis, BLOCK = 512;
for (let c = 38; c < 44; c++) WASSER[c] = 1;
// Farbe → Nummer: die 64 Farben der Stadt genau, Gemischtes (verkleinert, ausgelaufen) über die Farbtafel
const GENAU = new Map(); for (let c = 63; c >= 0; c--) GENAU.set(F[c][0] | F[c][1] << 8 | F[c][2] << 16, c);
let G = null; const NR = new Uint16Array(GR * GR), FUSS = new Int32Array(GR * GR), FARBE = new Uint8Array(GR * GR), KE = new Uint8Array(GR * GR), VOR = new Uint8Array(GR * GR), VORK = new Uint8Array(GR * GR), DECK = new Uint8Array(GR * GR);

// ── Lage ── q = Bildpunkte der Stadt je Kachelpunkt⁻¹: So groß ist ein Bildpunkt der Stadt in dieser Stufe
const lage = (o, K) => { const n = Math.round((K.u0 + GR * K.q / 2 - U(o.x, o.y)) / WU), q = 64 / o.TW / K.q; return { q, X: Math.round((U(o.x, o.y) + n * WU) / K.q - o.ax * q) - K.ku * GR, Y: Math.round((V(o.x, o.y) + n * WV) / K.q - o.ay * q) - K.kv * GR, w: Math.round(o.W * q), h: Math.round(o.H * q) } };
const alphaBei = (o, px, py) => { if (px < 0 || py < 0 || px >= o.W || py >= o.H) return 0; const r = o.rand; return r ? r.a[(py >> 3) * r.w + (px >> 3)] : 255 };
const gebaut = (o, X, Y) => o.aus && o.aus.has((umX(X) >> 6) * 8192 + (Y >> 6));
// Liegt das Feld im Stadtbild oder steht im Bild ein Haus davor? Dann wächst dort nichts aus der Welt
const imOrt = (L, x, y) => { for (const [o] of L) { let dx = x + .5 - o.x; dx -= Math.round(dx / WX) * WX; const dy = y + .5 - o.y, px = Math.floor(o.ax + (dx - dy) * o.TW / 2), py = Math.floor(o.ay + (dx + dy) * o.TW / 4); if (px < -o.TW || py < 0 || px >= o.W + o.TW || py >= o.H || gebaut(o, x, y)) continue; if (alphaBei(o, px, py) > 100) return true;
    if (o.karte) for (let e = -2; e < 3; e++) { const cx = px + e * o.TW / 4 >> 1, cy = py >> 1, h = cx >= 0 && cx < o.kw && cy < o.kh ? o.karte[cy * o.kw + cx] : 0; if (h && h <= o.haeuser && !o.offen[h] && alphaBei(o, cx * 2, py) > 100) return true } } return false };

// ── Ein Ort in einer Kachel: Farben und Hausnummern je Punkt (NR = Nummer, 0 = Boden; FARBE 255 = nichts) ──
const lies = (o, K, l) => { if (!G) G = new OffscreenCanvas(GR, GR).getContext('2d', { willReadFrequently: true }); let q = l.q * o.f, b = o.bild; for (const c of o.klein) if (q * 2 <= 1.01) { b = c; q *= 2 }
  G.clearRect(0, 0, GR, GR); G.imageSmoothingEnabled = Math.abs(q - Math.round(q)) > .01; G.drawImage(b, l.X, l.Y, l.w, l.h); return G.getImageData(0, 0, GR, GR).data };
const farben = (o, K, l) => { const D = lies(o, K, l); let vor = -1, k = 0; for (let y = 0, i = 0; y < GR; y++) for (let x = 0; x < GR; x++, i++) { const a = D[i * 4 + 3]; if (a < 8) continue;
    if (o.aus) { const u = (K.u0 + x * K.q) / 32, v = (K.v0 + y * K.q) / 16; if (gebaut(o, Math.floor((v + u) / 2), Math.floor((v - u) / 2))) continue }
    const w = D[i * 4] | D[i * 4 + 1] << 8 | D[i * 4 + 2] << 16; if (w !== vor) { vor = w; k = GENAU.get(w) ?? S.nr(w & 255, w >> 8 & 255, w >> 16) } FARBE[i] = k; NR[i] = 0; DECK[i] = a } };
const haeuser = (o, K, l) => { if (!o.karte) return; const { kw, kh, karte, haeuser: n, offen } = o, f = 1 / l.q, tief = Math.ceil(HAUS / K.q), SP = o.sp, ZE = o.ze;
  // je Spalte von unten nach oben: Die erste Zeile, in der eine Nummer auftaucht, ist ihr Fuß
  for (let x = 0; x < GR; x++) { const cx = Math.floor((x - l.X + .5) * f) >> 1; if (cx < 0 || cx >= kw) continue; const nr = ++o.zug; for (let y = Math.min(GR + tief, l.Y + l.h) - 1, e = Math.max(0, l.Y); y >= e; y--) { const cy = Math.floor((y - l.Y + .5) * f) >> 1; if (cy < 0 || cy >= kh) continue; const h = karte[cy * kw + cx]; if (!h || h > n || offen[h]) continue; if (SP[h] !== nr) { SP[h] = nr; ZE[h] = y } if (y < GR) { const i = y * GR + x; if (FARBE[i] !== 255 && DECK[i] > 127) { NR[i] = h; FUSS[i] = ZE[h] } } } } };
// Wasser bewegt sich, Fenster leuchten nachts: ab ½ die gemalten dunklen Fenster zwischen hellen Wandpunkten, weiter draußen wie in 1/16 einzelne Punkte
const wand = (i, n) => i >= 0 && i < GR * GR && NR[i] === n && hell[FARBE[i]] > 84;      // Zäune und Lauben haben ringsum keine helle Wand
const kennung = K => { KE.fill(255); const b = Math.max(2, Math.round(8 / K.q)), nah = K.lod < 2; for (let y = 0, i = 0; y < GR; y++) for (let x = 0; x < GR; x++, i++) { const c = FARBE[i]; if (c === 255) continue; if (!NR[i]) { if (WASSER[c] && (x < 1 || FARBE[i - 1] === 255 || WASSER[FARBE[i - 1]]) && (x > GR - 2 || FARBE[i + 1] === 255 || WASSER[FARBE[i + 1]])) KE[i] = 128; continue }
    if (nah) { if (hell[c] < 58 && x >= b && x < GR - b && NR[i - b] === NR[i] && NR[i + b] === NR[i] && FUSS[i] - y > 3 && hell[FARBE[i - b]] > 96 && hell[FARBE[i + b]] > 96 && wand(i - 2 * b * GR, NR[i]) && wand(i + 2 * b * GR, NR[i])) KE[i] = 249 + (NR[i] + (x >> 3)) % 3 } else { const z = los(x + K.ku * GR, y + K.kv * GR, 91) & 1023; if (z < (K.lod > 2 ? 34 : 18) && FUSS[i] - y > 0) KE[i] = 249 + z % 3 } } };

// ── Nachrichten des Hauptkerns ──
const zu = o => { for (const b of [o.bild, ...o.klein]) b.close?.() };
// Fläche des Orts in kleinen Feldern melden, nur wo das Bild liegt: Dann werden nur Kacheln neu gemalt, die ihn zeigen
const geaendert = (o, gen) => { const L = [], g = 32, r = Math.ceil((Math.max(o.ax, o.W - o.ax) + 2 * Math.max(o.ay, o.H - o.ay)) / o.TW / g) * g; for (let y = -r; y < r; y += g) for (let x = -r; x < r; x += g) { const u0 = o.ax + (x - y - g) * o.TW / 2, u1 = u0 + g * o.TW, v0 = o.ay + (x + y) * o.TW / 4, v1 = v0 + g * o.TW / 2; if (u1 > 0 && u0 < o.W && v1 > 0 && v0 < o.H) L.push([umX(Math.floor(o.x) + x), Math.floor(o.y) + y, g, g]) } S.melde({ art: 'nahalt', gen, felder: L }) };
WURZEL.addEventListener?.('message', e => { const d = e.data; if (!d || d.art !== 'nahstadt') return; if (d.was === 'da') return S.melde({ art: 'nahorte', was: 'bereit' }); const o = ORTE.get(d.k);
  if (d.was === 'bild') { const n = { ...d, aus: d.aus && new Set(d.aus), offen: Uint8Array.from({ length: (d.haeuser || 0) + 1 }, () => 0), sp: new Uint32Array((d.haeuser || 0) + 1), ze: new Int32Array((d.haeuser || 0) + 1), zug: 0 }; for (const i of d.offen || []) n.offen[i] = 1; ORTE.set(d.k, n); if (o) zu(o); geaendert(n, d.gen) }
  else if (o && d.was === 'weg') { zu(o); ORTE.delete(d.k) } else if (o && d.was === 'aus') { o.aus = d.aus && new Set(d.aus); geaendert(o, d.gen) } });

return {
  // Der Maler nimmt Bilder nur als Farbnummern in Punkten von 1×. Ein Stadtbild ist dafür zu groß, darum malt ein leerer Block von 512 × 512 Punkten, und jeder seiner Punkte fragt hier nach (tiefeBei)
  bereit() { roh.set('nk9-block', { w: BLOCK, h: BLOCK, ax: 0, ay: 0, px: new Uint8Array(BLOCK * BLOCK), kr: null }) },
  vergiss() { for (const o of ORTE.values()) zu(o); ORTE.clear() },
  vorher(K) { const L = []; for (const o of ORTE.values()) { const l = lage(o, K); if (l.X < GR + 40 && l.Y < GR + 40 && l.X + l.w > -40 && l.Y + l.h > -40) L.push([o, l]) } K.orte = L; if (!L.length) return;
    // Bäume, Büsche und Kleinkram der Welt weichen dem Stadtbild; was andere Teile roden, gilt weiter
    const v = Object.getOwnPropertyDescriptor(K, 'gerodet'), alt = () => v ? v.get ? v.get.call(K) : v.value : undefined; let eigen = null, war; Object.defineProperty(K, 'gerodet', { configurable: true, get: () => { const a = alt(); if (!eigen || a !== war) { war = a; eigen = (x, y) => imOrt(L, x, y) || !!(a && a(x, y)) } return eigen }, set: f => { if (v && v.set) v.set.call(K, f); else Object.defineProperty(K, 'gerodet', { configurable: true, writable: true, value: (x, y) => imOrt(L, x, y) || f(x, y) }) } }) },
  stehend(K, setze) { if (!K.orte.length) return; FARBE.fill(255); NR.fill(0); for (const [o, l] of K.orte) { farben(o, K, l); haeuser(o, K, l) } kennung(K);
    // Zuerst die Häuser, danach die Bäume der Welt am Rand (hinter einem Haus wächst keiner, siehe imOrt). Der erste Punkt merkt sich Boden und Schatten: Was kein Haus ist, bleibt so
    const { q, lod, IX, KENN } = K, je = BLOCK / q; let ab = true; for (let by = 0; by < GR; by += je) for (let bx = 0; bx < GR; bx += je) { let da = false; for (let y = by; y < Math.min(GR, by + je) && !da; y++) for (let x = bx; x < Math.min(GR, bx + je); x++) if (NR[y * GR + x]) { da = true; break } if (!da) continue;
      setze({ bild: 'nk9-block', u: K.u0 + bx * q, v: K.v0 + by * q, fuss: -1e12, schatten: 0, tiefeBei: (a, e) => { const x = bx + (a >> lod), y = by + (e >> lod), i = y * GR + x; if (ab) { ab = false; VOR.set(IX); VORK.set(KENN); VOR[i] = FARBE[i] === 255 ? IX[i + 1] : FARBE[i]; VORK[i] = KENN[i + 1] }
        if (!NR[i]) { IX[i] = VOR[i]; return -1 } IX[i] = FARBE[i]; return e + (FUSS[i] - y) * q }, kennBei: (a, e) => { const i = (by + (e >> lod)) * GR + bx + (a >> lod); return NR[i] ? KE[i] : VORK[i] } }) } },
  // Danach, über allem Boden: das Stadtbild, am Ortsrand gemischt wie bisher
  kram(K) { if (!K.orte.length) return; const { IX, KENN, GRUND } = K; for (let i = 0; i < IX.length; i++) { const c = FARBE[i]; if (c === 255) continue; const a = DECK[i]; GRUND[i] = 4;
    if (a > 247) { IX[i] = c; KENN[i] = NR[i] ? 255 : KE[i] } else { const p = F[IX[i]], q = F[c], m = a / 255, w = ((i ^ i >> 8) & 1) * 6 - 3; IX[i] = S.nr(p[0] + (q[0] - p[0]) * m + w, p[1] + (q[1] - p[1]) * m + w, p[2] + (q[2] - p[2]) * m + w); if (a > 127) KENN[i] = KE[i] } } } } });
