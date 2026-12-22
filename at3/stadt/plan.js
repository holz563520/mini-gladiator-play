// WAS DIE DATEI TUT: Bauplan von „Stadt als ein Bild“ (Phase SD): AT3STADT.plan(auftrag). Aus der echten Gebäudeliste eines Orts (stadtliste.js) wird ein Stadtplan:
// Wege zuerst (wege.js), dann jedes Gebäude der Liste genau einmal, Wand an Wand am Blockrand, zur Mitte reicher und höher. Merkmale (Umriss, Straßennetz, Forum,
// Wahrzeichen, Farben, Mauer, Reichtum) fest aus dem Seed; Fluss, Küste und Berg aus der Welt. Reicht der Platz nicht, wächst der Ort, es fällt nie ein Haus weg.
// Reine Rechnung ohne Bildschirm: Browser, Hintergrundkern und Node. Feld = TW × TW/2 Bildpunkte. Noch nicht im Spiel eingebunden.
(function (ST) {
'use strict';
const { T, WEG, WOHN, STOCK, zufall, hash, rausch } = ST, artVon = id => ST.artVon(id);
const AMWASSER = { harbour: 1, shipyard: 1, garum: 1, fisher: 1, 'sea-fishery': 1, 'murex-pens': 1, 'oyster-bed': 1, 'salt-pan': 1, 'papyrus-marsh': 1, 'reed-cutter': 1, 'gold-wash': 1 };
// Große Häuser zuerst, mit Straße ringsum
const GROSS = ['forum', 'royal-palace', 'town-arena', 'senate', 'governor', 'temple', 'theatre', 'market', 'bathhouse', 'barracks', 'palazzo'];

const UMRISSE = ['rund', 'eckig', 'raute', 'lang', 'bohne', 'kleeblatt'], NETZE = ['raster', 'ringe', 'gewachsen', 'faecher'], FORUMLAGEN = ['mitte', 'hinten', 'vorn', 'links', 'rechts'], ZEICHEN = ['Obelisk', 'Siegessäule', 'Triumphbogen', 'Riesenschwert', 'Flammenschale', 'Heiliger Baum', 'Steinkreis', 'Riesenhelm', 'Sonnenuhr', 'Glockenturm'];
/* ---------- Merkmale: fest aus dem Seed, Lage aus der Welt ---------- */
function merkmale(o) { const z = zufall(Math.imul(o.seed ^ 0x51a7, 2654435761)), aus = l => l[Math.floor(z() * l.length)], m = {};
  m.umriss = aus(UMRISSE); m.netz = aus(NETZE); m.forum = aus(FORUMLAGEN); m.zeichen = aus(ZEICHEN); m.farbe = Math.floor(z() * 5); m.akzent = Math.floor(z() * 6); m.reich = z();
  m.dreh = z() * Math.PI; m.streck = .8 + z() * .5; m.masche = z();
  const w = z(), g = o.g; m.mauer = g <= 2 ? 0 : w < (g >= 6 ? .86 : g === 5 ? .7 : g === 4 ? .5 : .15) * (o.stil === 'tents' ? .5 : o.stil === 'stilts' ? .6 : 1) ? 1 : 0; if (o.stil === 'style-11') m.mauer = 1;
  m.wasser = o.kueste ? (z() < .26 && g <= 6 ? 'insel' : 'kueste') : o.fluss ? 'fluss' : ''; m.flussLage = z() * 1.7 - .85; if (o.fluss && o.kueste && m.wasser !== 'insel') m.auchFluss = 1; m.hang = !!o.huegel || (o.boden === 'mountain'); m.bucht = z(); return m }

/* Gebäude einzeln: gleiche Nummer wie im Spiel (q = 0 … n−1 je Art, wie wohnort.js und stadtleute.js) */
function einzeln(liste) { const B = []; for (const e of liste.gebaeude) for (let q = 0; q < e.n; q++) B.push({ id: e.id, name: e.name, q, n: e.n, w: e.w, h: e.h, lage: e.lage, haupt: e.haupt, nr: B.length + 1 }); return B }

/* ---------- Plan ---------- */
function plan(o) { const M = merkmale(o), B0 = einzeln(o.basis || o.liste); let faktor = 1, P = null, versuch = 0;
  for (; versuch < 30; versuch++) { P = bau(o, M, B0, faktor); if (P.offen === 0) break; faktor *= 1.03 + Math.min(.5, 1.25 * P.fehlt) }
  P.versuche = versuch + 1; P.M = M; if (o.basis) wachse(P, o); sicht(P); ausschnitt(P); ST.baeume(P); schlafplaetze(P); rahmen(P); return P }

// Gewachsene (oder geschrumpfte) Stadt: Grundstand aus o.basis, dazu nur die Häuser, die neu in der Liste stehen. Alte Häuser bleiben, wo sie sind
function wachse(P, o) { const alt = new Map(P.B.map(b => [b.id + '#' + b.q, b])), neu = einzeln(o.liste), { F, WEM, N, rho } = P, mass = {}; P.B.forEach(b => mass[b.id] = mass[b.id] || [Math.min(b.w, b.h), Math.max(b.w, b.h)]); const B = [], dazu = [];
  for (const b of neu) { const a = alt.get(b.id + '#' + b.q); if (a) { alt.delete(b.id + '#' + b.q); a.n = b.n; B.push(a); a.neuNr = b.nr } else { const m = mass[b.id] || [Math.min(b.w, 3), Math.min(b.h, 3)]; b.w = m[0]; b.h = m[1]; b.neuNr = b.nr; dazu.push(b); B.push(b) } }
  for (const b of alt.values()) for (let y = b.j; y < b.j + b.h; y++) for (let x = b.i; x < b.i + b.w; x++) { F[y * N + x] = rho[y * N + x] < 1 ? T.HOF : T.LAND; WEM[y * N + x] = 0 }
  for (const b of dazu.sort((p, q) => q.w * q.h - p.w * p.h || p.neuNr - q.neuNr)) if (!(b.lage === 'innen' && P.einpassen(b, false)) && !P.einpassen(b, true)) P.offen++;
  WEM.fill(0); for (const b of B) { b.nr = b.neuNr; for (let y = b.j; y < b.j + b.h; y++) for (let x = b.i; x < b.i + b.w; x++) WEM[y * N + x] = b.nr } P.B = B; P.anschluss() }
function bau(o, M, B0, faktor) { const z = zufall(Math.imul(o.seed, 7919) ^ 0x2f6b), zw = (a, b) => a + z() * (b - a), ganz = (a, b) => Math.floor(zw(a, b + 1)), g = o.g, B = B0.map(b => ({ ...b }));
  // Felder und Höfe des Umlands: viele davon = kleinere Felder, sonst wächst das Bild ins Uferlose
  const zahl = {}; B.forEach(b => zahl[b.id] = (zahl[b.id] || 0) + 1); const nUm = B.filter(b => b.lage === 'umland').length, gross = o.felder === 'gross';
  const kappU = gross ? (nUm > 300 ? 3 : 5) : nUm > 420 ? 2 : nUm > 90 ? 3 : nUm > 30 ? 4 : 5;
  for (const b of B) { if (b.lage === 'umland') { b.w = Math.min(b.w, kappU); b.h = Math.min(b.h, kappU) } else if (!WOHN[b.id] && b.w * b.h >= 9 && !GROSS.includes(b.id)) { const c = zahl[b.id] > (gross ? 150 : 60) ? 2 : zahl[b.id] > 14 ? 3 : 9; b.w = Math.min(b.w, c); b.h = Math.min(b.h, c) } if (b.id === 'forum' && g < 6) b.w = b.h = 7; if (b.id === 'market' && g < 4) b.w = b.h = 4; if (b.id === 'royal-palace') b.w = b.h = 9 }
  const fl = l => B.reduce((a, b) => a + (b.lage === l ? b.w * b.h : 0), 0), aI = fl('innen') + 10, aT = fl('tor'), aU = fl('umland');
  const R = Math.max(4.2, Math.sqrt(aI * (g >= 6 ? 2.12 : g === 5 ? 2.2 : 2.4) / Math.PI)) * Math.sqrt(faktor) * (M.wasser === 'kueste' ? 1.19 : M.wasser === 'fluss' ? 1.09 : 1), Ra = Math.sqrt(R * R * 1.35 + (aT * 2.2 + aU * 1.9) / Math.PI * (M.wasser ? 1.35 : 1)) + 3;
  const C = Math.ceil(Ra * (M.umriss === 'lang' || M.umriss === 'bohne' ? 1.62 : 1.5)) + 9, N = 2 * C, NN = N * N, F = new Uint8Array(NN).fill(T.LAND), WEM = new Uint16Array(NN), rho = new Float32Array(NN);
  const P = { o, B, N, C, R, F, WEM, g, rho, monumente: [], tore: [], mauer: [], kuesteSeite: null, requisiten: [], schlaf: [] };
  // Umriss: Radius je Winkel, auf gleiche Fläche gebracht
  const U = 256, rad = new Float32Array(U), pa = z() * 6.283, pb = z() * 6.283; let ms = 0;
  for (let k = 0; k < U; k++) { const a = k / U * 6.28318, c = Math.cos(a - (M.umriss === 'raute' ? Math.PI / 4 : 0)), s = Math.sin(a - (M.umriss === 'raute' ? Math.PI / 4 : 0)); let r = 1;
    if (M.umriss === 'eckig' || M.umriss === 'raute') r = 1 / Math.max(Math.abs(c) / 1, Math.abs(s) / M.streck, (Math.abs(c) + Math.abs(s) / M.streck) / 1.62);
    else if (M.umriss === 'lang') r = 1 / Math.hypot(Math.cos(a - M.dreh) / 1.28, Math.sin(a - M.dreh) / .78); else if (M.umriss === 'bohne') r = 1 + .24 * Math.cos(a - pa) + .15 * Math.cos(2 * a - pb); else if (M.umriss === 'kleeblatt') r = 1 + .16 * Math.cos(3 * a - pa) + .07 * Math.cos(5 * a - pb); else r = 1 + .04 * Math.cos(2 * a - pa);
    rad[k] = r; ms += r * r } const nrm = 1 / Math.sqrt(ms / U); for (let k = 0; k < U; k++) rad[k] *= nrm * R;
  const radius = a => { let t = a / 6.28318; t = (t - Math.floor(t)) * U; const k = t | 0, f = t - k; return rad[k & 255] * (1 - f) + rad[(k + 1) & 255] * f };
  const aussen = P.aussen = (i, j) => { const x = i - C, y = j - C; return Math.hypot(x, y) / radius(Math.atan2(y, x)) };
  // Wasser: Fluss nach der Achse aus der Welt, Küste nach der Seite aus der Welt, Insel als Wasserring
  const fA = o.fluss === 'ow' ? 0 : 1, fw = R > 30 ? 2.3 : R > 14 ? 1.8 : 1.2, fp = zw(0, 6), fd = M.flussLage * R * 1.15, fluss = (i, j) => { const x = (fA ? i : j) - C, t = (fA ? j : i) - C; return Math.abs(x - fd - Math.sin(t * .09 + fp) * R * .1 - Math.sin(t * .23 + fp * 2) * .9) - fw };
  const S = { south: [0, 1], north: [0, -1], east: [1, 0], west: [-1, 0] }[o.kueste] || [0, 1], kd = R * (.5 + M.bucht * .3), kueste = (i, j) => { const x = i - C, y = j - C, q = x * S[0] + y * S[1], t = x * S[1] + y * S[0]; return kd + Math.sin(t * .07 + fp) * R * .09 + Math.sin(t * .21 + pa) * 1.1 + (M.bucht > .5 ? -(1 - Math.min(1, Math.abs(t) / (R * .55))) * R * .28 : 0) - q };
  P.kuesteSeite = M.wasser === 'kueste' ? S : null; const ib = Math.max(2.4, R * .13);
  const nass = P.nass = (i, j) => { let d = 1e9; if (M.wasser === 'kueste') d = kueste(i, j); if (M.wasser === 'fluss' || M.auchFluss) d = Math.min(d, fluss(i, j)); if (M.wasser === 'insel') { const e = (aussen(i, j) - 1) * R - 1.7, b = ib * (.5 + rausch(i * .07 + 9, j * .07 + fp) * .9 + 5.5 * Math.pow(Math.max(0, Math.cos(Math.atan2(j - C, i - C) - M.bucht * 6.283)), 3) * (.35 + M.masche)); d = Math.min(d, e < 0 ? -e : e > b ? e - b : -Math.min(e, b - e)) } return d };
  // Fels hinter der Stadt (oben im Bild, verdeckt nichts)
  const fels = (i, j) => { const x = i - C, y = j - C; return M.hang ? -(x + y) * .7071 - R * .93 - Math.sin((x - y) * .16 + fp) * 1.6 : -1e9 };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, e = aussen(i + .5, j + .5); rho[k] = e; if ((M.wasser || M.auchFluss) && nass(i + .5, j + .5) < 0) F[k] = T.WASSER; else if (M.hang && fels(i + .5, j + .5) > 0 && e > 1.02) F[k] = T.FELS; else if (e < 1) F[k] = T.HOF; else if (M.mauer && (e - 1) * R < 1.6) F[k] = T.WALL }
  const frei = (i0, j0, w, h) => { if (i0 < 1 || j0 < 1 || i0 + w >= N || j0 + h >= N) return false; for (let j = j0; j < j0 + h; j++) for (let i = i0; i < i0 + w; i++) if (F[j * N + i] !== T.HOF) return false; return true };
  const setz = (b, i, j, w, h) => { b.i = i; b.j = j; b.w = w; b.h = h; const f = b.lage === 'umland' ? T.ACKER : T.BAU; for (let y = j; y < j + h; y++) for (let x = i; x < i + w; x++) { F[y * N + x] = f; WEM[y * N + x] = b.nr } };
  const ring = (i, j, w, h, f) => { for (let y = j - 1; y <= j + h; y++) for (let x = i - 1; x <= i + w; x++) if (F[y * N + x] === T.HOF) F[y * N + x] = f };
  // Forum: Lage je Stadt verschieden
  const fr = M.forum === 'mitte' ? 0 : .36 * R, fk = { mitte: [0, 0], hinten: [-.7, -.7], vorn: [.6, .6], links: [-.7, .7], rechts: [.7, -.7] }[M.forum]; let fi = C + fk[0] * fr, fj = C + fk[1] * fr;
  if (P.kuesteSeite) { fi = Math.min(fi, C + (S[0] > 0 ? kd * .5 : 1e9)); fj = Math.min(fj, C + (S[1] > 0 ? kd * .5 : 1e9)) }
  // Große Häuser: nächster freier Platz zum Wunschort, mit einem Feld Straße ringsum
  const nahe = (w, h, ti, tj) => { // vom Wunschort aus ringweise
    ti = Math.max(4, Math.min(N - 5, ti)); tj = Math.max(4, Math.min(N - 5, tj)); for (let q = 6; q < R * 3; q *= 2) { const p = naheIn(w, h, ti, tj, q); if (p) return p } return naheIn(w, h, ti, tj, 1e9) }, naheIn = (w, h, ti, tj, q) => { let best = 1e9, bi = -1, bj = 0; const a = Math.max(1, Math.floor(C - R * 1.45)), e = Math.min(N - 1, Math.ceil(C + R * 1.45)); const ja = Math.max(a, Math.floor(tj - q - h)), je = Math.min(e, Math.ceil(tj + q)), ia = Math.max(a, Math.floor(ti - q - w)), ie = Math.min(e, Math.ceil(ti + q)); for (let j = ja; j < je; j++) for (let i = ia; i < ie; i++) { const d = (i + w / 2 - ti) ** 2 + (j + h / 2 - tj) ** 2; if (d < best && d < q * q && F[j * N + i] === T.HOF && frei(i - 1, j - 1, w + 2, h + 2)) { best = d; bi = i; bj = j } } return bi < 0 ? null : [bi, bj] };
  let offen = 0; const LISTE = B.filter(b => GROSS.includes(b.id)).sort((a, b) => GROSS.indexOf(a.id) - GROSS.indexOf(b.id) || a.q - b.q), an0 = z() * 6.283; let nr = 0; P.forum = [fi, fj];
  for (const b of LISTE) { const l = artVon(b.id).l; let ti = fi, tj = fj; if (b.id === 'market' && !LISTE.some(x => x.id === 'forum') && b.q === 0) nr++; else if (b.id !== 'forum') { const a = an0 + nr * 2.39996, r = (l + (b.q ? .18 * b.q % .5 : 0)) * R * .95; ti = (l < .3 ? fi : C) + Math.cos(a) * r; tj = (l < .3 ? fj : C) + Math.sin(a) * r; nr++ }
    const quer = b.w !== b.h && hash(b.nr, o.seed) < .5 && b.id !== 'theatre'; let w = quer ? b.h : b.w, h = quer ? b.w : b.h, p = nahe(w, h, ti, tj); if (!p) { [w, h] = [h, w]; p = nahe(w, h, ti, tj) } if (!p) { offen++; continue } setz(b, p[0], p[1], w, h); ring(p[0], p[1], w, h, T.GASSE); if (b.id === 'forum' || (b.id === 'market' && !P.mitte)) P.mitte = [p[0] + w / 2, p[1] + h / 2] }
  if (!P.mitte) P.mitte = [fi, fj];
  // Wahrzeichen der Stadt: ein Denkmal, kein Haus (steht nicht in der Liste und darum auch auf keinem Hausplatz)
  { const w = g >= 6 ? 3 : g >= 4 ? 2 : 1, a = an0 + 4, p = nahe(w, w, P.mitte[0] + Math.cos(a) * (R * .2 + 3), P.mitte[1] + Math.sin(a) * (R * .2 + 3)); if (p) { P.monumente.push({ i: p[0], j: p[1], w, art: M.zeichen }); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) F[(p[1] + y) * N + p[0] + x] = T.PLATZ; ring(p[0], p[1], w, w, T.PLATZ) } }
  // Wege zuerst (wege.js): Tore, Hauptstraßen, Gassen, Kai
  const { erreicht, netzNeu, verbinde, gebiet } = ST.wege({ o, M, P, F, N, NN, C, R, g, rho, z, zw, ganz, aussen, radius, nass, kueste, fels });
  // Blöcke: zusammenhängende freie Stücke
  const BL = new Int32Array(NN), bloecke = P.bloecke = []; const sammle = ok => { const neu = []; for (let k0 = 0; k0 < NN; k0++) { if (F[k0] !== T.HOF || BL[k0] || !ok(k0)) continue; const nr = bloecke.length + neu.length + 1, c = [k0]; BL[k0] = nr; for (let q = 0; q < c.length; q++) { const k = c[q], x = k % N; for (const m of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (m >= 0 && m < NN && !BL[m] && F[m] === T.HOF && ok(m)) { BL[m] = nr; c.push(m) } } c.sort((a, b) => a - b); let s = 0, w = 1e9; for (const k of c) { s += rho[k]; if (nassFern) w = Math.min(w, nassFern[k]) } neu.push({ nr, c, rho: s / c.length, w }) } bloecke.push(...neu); return neu };
  let nassFern = null; if (M.wasser || M.auchFluss) { nassFern = new Uint8Array(NN).fill(99); let q = []; for (let k = 0; k < NN; k++) if (F[k] === T.WASSER) { nassFern[k] = 0; q.push(k) } for (let h = 0; h < q.length; h++) { const k = q[h], d = nassFern[k] + 1, x = k % N; if (d > 40) continue; for (const m of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (m >= 0 && m < NN && nassFern[m] > d) { nassFern[m] = d; q.push(m) } } } P.nassFern = nassFern;
  const passt = (nr, i, j, w, h) => { if (i + w >= N || j + h >= N) return false; for (let y = j; y < j + h; y++) for (let x = i; x < i + w; x++) { const k = y * N + x; if (F[k] !== T.HOF || BL[k] !== nr) return false } for (let x = i; x < i + w; x++) if (erreicht[(j - 1) * N + x] || erreicht[(j + h) * N + x]) return true; for (let y = j; y < j + h; y++) if (erreicht[y * N + i - 1] || erreicht[y * N + i + w]) return true; return false };
  // Häuser: Wand an Wand am Blockrand. Je freiem Feld das erste Haus der Schlange, das passt; innen bleibt der Hof
  const fuelle = (bl, q, weit, luecke) => { let vorn = 0; for (const b of bl) { for (const k of b.c) { if (F[k] !== T.HOF) continue; while (vorn < q.length && !q[vorn]) vorn++; if (vorn >= q.length) return 0; if (luecke && hash(k, o.seed) < luecke) continue; const i = k % N, j = k / N | 0; if (i < 1 || j < 1) continue; let n = 0; const nein = {};
        for (let p = vorn; p < q.length && n < weit; p++) { const h = q[p]; if (!h) continue; n++; const m = h.w * 16 + h.h; if (nein[m]) continue; const d = h.w !== h.h && hash(h.nr, 5) < .5; let w = d ? h.h : h.w, t = d ? h.w : h.h; if (!passt(b.nr, i, j, w, t)) { if (w === t || !passt(b.nr, i, j, t, w)) { nein[m] = 1; continue } [w, t] = [t, w] } setz(h, i, j, w, t); q[p] = null; break } } } return q.filter(Boolean).length };
  const wunsch = b => artVon(b.id).l + (hash(b.nr, o.seed ^ 77) - .5) * (WOHN[b.id] ? .3 : .6), reihe = l => l.map(b => [wunsch(b), b]).sort((a, b) => a[0] - b[0] || a[1].nr - b[1].nr).map(e => e[1]), rest = B.filter(b => b.i === undefined && !GROSS.includes(b.id));
  const innen = sammle(() => true); innen.sort((a, b) => a.rho - b.rho || a.nr - b.nr); const am = rest.filter(b => AMWASSER[b.id]), nIn = am.filter(b => b.lage === 'innen');
  if (nIn.length && nassFern) offen += fuelle(innen.slice().sort((a, b) => a.w - b.w || a.nr - b.nr), nIn.sort((a, b) => b.w * b.h - a.w * a.h || a.nr - b.nr), 30, 0); else rest.push();
  offen += fuelle(innen, reihe(rest.filter(b => b.lage === 'innen' && b.i === undefined)), g >= 6 ? 70 : 40, 0);
  if (offen > 0) { offen = 0; let fa = 0; for (const b of B) if (b.i === undefined && b.lage === 'innen' && (offen || !einpassen(b, false))) { offen++; fa += b.w * b.h } P.fehlt = fa / aI }
  if (offen > 0) { P.offen = offen; return P }
  // Vorstadt vor den Toren: Buden und stinkendes Gewerbe an kleinen Gassen
  for (const b of rest) if (b.id === 'cemetery') einpassen(b, true);
  const torQ = reihe(rest.filter(b => b.lage === 'tor' && b.i === undefined && !(AMWASSER[b.id] && nassFern))), torW = rest.filter(b => b.lage === 'tor' && AMWASSER[b.id] && nassFern);
  const torWert = (i, j, k) => { if (rho[k] < 1 + 2.1 / R) return 1e9; let m = 1e9; for (const t of P.tore) { const x = i - t.i, y = j - t.j, l = x * Math.cos(t.a) + y * Math.sin(t.a), q = Math.abs(-x * Math.sin(t.a) + y * Math.cos(t.a)); if (l > 0) m = Math.min(m, q * 1.5 + l * .7) } return m + rausch(i * .2, j * .2) * 5 };
  const aT2 = torQ.reduce((a, b) => a + b.w * b.h, 0); if (aT2) { gebiet(aT2 * 2.3 + 14, torWert, 5, 7, T.GASSE); netzNeu(); const v = sammle(() => true).sort((a, b) => b.c.length - a.c.length || a.nr - b.nr); torQ.sort((a, b) => b.w * b.h - a.w * a.h || a.nr - b.nr); const gr = torQ.filter(b => b.w * b.h > 1), kl = torQ.filter(b => b.w * b.h === 1); offen += fuelle(v, gr, 20, 0); offen += fuelle(v, kl, 10, .12) }
  // Umland: Felder, Weiden, Gruben an Feldwegen; Wasserleute zuerst ans Ufer
  const umW = torW.concat(rest.filter(b => b.lage === 'umland' && AMWASSER[b.id] && nassFern)), umQ = rest.filter(b => b.lage === 'umland' && b.i === undefined && !umW.includes(b)), aW = umW.reduce((a, b) => a + b.w * b.h, 0), aU2 = umQ.reduce((a, b) => a + b.w * b.h, 0), rand = 1 + (M.mauer ? 2.4 : 1.4) / R, streu = (i, j) => (rausch(i * .13 + 3, j * .13 + o.seed % 61) - .5) * .34;
  if (aW) { gebiet(aW * 2.1 + 12, (i, j, k) => rho[k] < rand || nassFern[k] > 14 ? 1e9 : nassFern[k] * .06 + rho[k] * .8 + streu(i, j), 2 * 3 + 1, kappU * 2 + 1, T.FELDWEG); verbinde(); netzNeu(); const v = sammle(() => true).sort((a, b) => a.w - b.w || a.nr - b.nr); offen += fuelle(v, umW.sort((a, b) => b.w * b.h - a.w * a.h || a.nr - b.nr), 20, 0) }
  if (aU2) { for (let k = 0; k < NN; k++) if (F[k] === T.HOF && rho[k] > rand && !WEM[k]) F[k] = T.LAND; gebiet(aU2 * 1.62 + 20, (i, j, k) => rho[k] < rand ? 1e9 : rho[k] + streu(i, j), kappU * 2 + 1, kappU * 3 + 1, T.FELDWEG); verbinde(); netzNeu(); BL.forEach((v, k) => { if (v && F[k] === T.HOF && rho[k] > rand) BL[k] = 0 }); const v = sammle(k => rho[k] > rand).sort((a, b) => a.rho - b.rho || a.nr - b.nr); offen += fuelle(v, umQ.sort((a, b) => hash(a.nr, 31) + (3 - a.w * a.h / 9) * .4 - hash(b.nr, 31) - (3 - b.w * b.h / 9) * .4 || a.nr - b.nr), 40, 0) }
  offen = 0; for (const b of B) if (b.i === undefined && !einpassen(b, true)) offen++;
  verbinde(true); netzNeu();
  // Wer trotzdem ohne Weg steht, zieht an einen Weg um
  for (const b of B) if (b.i !== undefined && b.lage !== 'innen' && !amWeg(b)) { for (let y = b.j; y < b.j + b.h; y++) for (let x = b.i; x < b.i + b.w; x++) { F[y * N + x] = T.LAND; WEM[y * N + x] = 0 } einpassen(b, true, true) }
  for (let k = 0; k < NN; k++) if (F[k] === T.HOF && rho[k] > 1.02) F[k] = T.LAND;
  P.offen = offen; P.fehlt = .05; P.einpassen = einpassen; P.anschluss = () => { verbinde(true); netzNeu() }; return P;
  // Was in keinen Block passte: nächster freier Platz mit Weganschluss (draußen notfalls mit eigenem Feldweg). So fällt nie ein Haus weg
  function amWeg(b) { for (let x = b.i; x < b.i + b.w; x++) if (erreicht[(b.j - 1) * N + x] || erreicht[(b.j + b.h) * N + x]) return true; for (let y = b.j; y < b.j + b.h; y++) if (erreicht[y * N + b.i - 1] || erreicht[y * N + b.i + b.w]) return true; return false }
  function einpassen(b, draussen, nurWeg) { let best = 1e9, bi = -1, bj = 0, bw = 0, bh = 0; const g0 = 1 + (M.mauer ? 2.2 : .6) / R, ok = k => draussen ? (F[k] === T.LAND || F[k] === T.HOF) && rho[k] > g0 : F[k] === T.HOF;
    for (let d = 0; d < (b.w === b.h ? 1 : 2); d++) { const w = d ? b.h : b.w, h = d ? b.w : b.h; for (let j = 3; j < N - h - 3; j++) for (let i = 3; i < N - w - 3; i++) { const k0 = j * N + i; if (rho[k0] >= best || !ok(k0)) continue; let nah = false; for (let x = i; x < i + w && !nah; x++) nah = !!(erreicht[(j - 1) * N + x] || erreicht[(j + h) * N + x]); for (let y = j; y < j + h && !nah; y++) nah = !!(erreicht[y * N + i - 1] || erreicht[y * N + i + w]); if (!nah && (!draussen || nurWeg)) continue;
        const c = rho[k0] + (nah ? 0 : .25) + (AMWASSER[b.id] && nassFern ? nassFern[k0] * .1 : 0); if (c >= best) continue; let gut = true; for (let y = j; y < j + h && gut; y++) for (let x = i; x < i + w; x++) if (!ok(y * N + x)) { gut = false; break } if (gut) { best = c; bi = i; bj = j; bw = w; bh = h; b._nah = nah } } }
    if (bi < 0) return false; setz(b, bi, bj, bw, bh); if (!b._nah) { for (const k of [(bj + bh) * N + bi, bj * N + bi + bw, (bj - 1) * N + bi, bj * N + bi - 1]) if (F[k] === T.LAND || F[k] === T.HOF) { F[k] = T.FELDWEG; break } } return true }
  }

/* ---------- Höhen und Sicht: zur Mitte höher, aber kein Haus verschwindet ganz hinter einem anderen ---------- */
const TURM = { 'royal-palace': 84, governor: 60, senate: 58, temple: 82, theatre: 34, 'town-arena': 66, bathhouse: 40, barracks: 32, forum: 30, market: 14, aqueduct: 34, mill: 44, 'watch-house': 42, granary: 26, cemetery: 8, well: 8, shrine: 14, cistern: 6, palazzo: 46, villa: 24 };
function sicht(P) { const { B, N, o } = P, H = new Float32Array(N * N), steil = ['palisade', 'stilts', 'style-09', 'fieldstone', 'pagoda'].includes(o.stil); // Steildächer zählen als Stockwerk, damit Tempel, Forum und Arena alles überragen
  for (const b of B) { const cx = b.i + b.w / 2, cy = b.j + b.h / 2, m = P.aussen(cx, cy), r = hash(b.nr, o.seed), l = b.id; let s = 1;
    if (l === 'tenement') s = Math.round(4.6 - 1.9 * m + (r - .5) * 1.6); else if (l === 'townhouse') s = Math.round(3.4 - 1.7 * m + (r - .5) * 1.4); else if (l === 'domus') s = Math.round(2.3 - .9 * m + (r - .5)); else if (l === 'cottage') s = r < .22 ? 2 : 1; else if (l === 'shack') s = 1; else if (b.lage === 'umland') s = 1; else s = Math.round(2.3 - .8 * m + (r - .5) * 1.1);
    if (l === 'tenement') s = Math.max(2, Math.min(steil ? 3 : 4, s)); else s = Math.max(1, Math.min(3, s)); if (l === 'villa') s = steil ? 1 : Math.min(2, s); if (P.g <= 3) s = Math.min(2, s); b.stock = s; b.plus = s > 3 ? 0 : Math.floor(hash(b.nr, 9) * 4); b.m = m;
    b.hoch = b.lage === 'umland' ? 11 : TURM[l] || (l === 'shack' ? 8 : 3 + s * STOCK + b.plus + 7) }
  const legen = b => { for (let y = b.j; y < b.j + b.h; y++) for (let x = b.i; x < b.i + b.w; x++) H[y * N + x] = b.hoch };
  B.forEach(legen); P.H = H;
  // Blick zum Betrachter: gleicher Bildpunkt liegt je Feld (1, 1) um 16 höher
  const verdeckt = b => { let n = 0, wer = 0; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const i = b.i + (x + .5) / 3 * b.w, j = b.j + (y + .5) / 3 * b.h; let zu = 0; for (let t = .5; t < 7 && !zu; t += .5) { const a = Math.floor(i + t), c = Math.floor(j + t); if (a >= N || c >= N) break; const k = c * N + a, w = P.WEM[k]; if (w && w !== b.nr && H[k] > b.hoch * .85 + t * 16) { zu = w } } if (zu) { n++; wer = zu } } return n >= 7 ? wer : 0 };
  for (const b of B) { for (let t = 0; t < 8; t++) { const w = verdeckt(b); if (!w) break; const v = B[w - 1]; if (!TURM[v.id] && v.stock > 1) { v.stock--; v.hoch -= STOCK; legen(v) } else if (!TURM[b.id] && b.stock < (steil ? 2 : 3) && b.lage !== 'umland' && b.id !== 'shack') { b.stock++; b.hoch += STOCK; legen(b) } else { b.mast = 1; break } } } }

/* ---------- Bildausschnitt und Schlafplätze ---------- */
function ausschnitt(P) { const { C, R, B } = P;
  // sichtbares Rechteck in Schirmachsen (u = i − j, v = i + j)
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const nimm = (i, j) => { const u = i - j, v = i + j; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v };
  for (const b of B) { nimm(b.i, b.j); nimm(b.i + b.w, b.j); nimm(b.i, b.j + b.h); nimm(b.i + b.w, b.j + b.h) } if (P.M.mauer || B.length > 60) for (let a = 0; a < 6.28; a += .1) { let i = C + Math.cos(a) * R * .75, j = C + Math.sin(a) * R * .75; nimm(i, j) } const ra = Math.max(3, R * .09); P.sicht = { u0: u0 - ra * 1.3, u1: u1 + ra * 1.3, v0: v0 - ra * 1.6 - (P.M.hang ? 5 : 1), v1: v1 + ra * 1.4 }; }
function schlafplaetze(P) { const { F, N, B, o, rho } = P;
  // Schlafplätze (wohnort.js: 8 Plätze) neben einem passenden Gebäude auf der Straße
  const bei = [['aqueduct', 'well'], ['temple', 'shrine'], ['tavern', 'inn'], ['tenement', 'cottage', 'townhouse'], ['forum', 'market'], ['stable', 'cart-yard', 'tavern'], ['cart-yard', 'warehouse', 'market'], ['latrine', 'well']], belegt = {};
  bei.forEach((L, p) => { const h = L.map(id => B.filter(b => b.id === id)).find(l => l.length) || B; for (let v = 0; v < h.length; v++) { const b = h[(Math.floor(hash(p, o.seed) * h.length) + v) % h.length]; let ok = null; for (const [i, j] of [[b.i + b.w, b.j + (b.h >> 1)], [b.i + (b.w >> 1), b.j + b.h], [b.i + b.w, b.j], [b.i, b.j + b.h], [b.i - 1, b.j], [b.i, b.j - 1], [b.i + b.w + 1, b.j], [b.i, b.j + b.h + 1], [b.i - 2, b.j], [b.i, b.j - 2], [b.i + b.w + 1, b.j + b.h + 1], [b.i - 2, b.j + b.h + 1]]) { const k = j * N + i; if (!ok && !belegt[k] && !P.WEM[k] && (WEG[F[k]] || F[k] === T.HOF || F[k] === T.LAND)) ok = [i, j, k] } if (ok) { belegt[ok[2]] = 1; P.schlaf.push({ platz: p, i: ok[0], j: ok[1], nr: B.length + 1 + p, bei: b.nr }); P.WEM[ok[2]] = B.length + 1 + p; return } }
    for (let v = 0, m = Math.floor(P.mitte[1]) * N + Math.floor(P.mitte[0]); v < N * N; v++) { const k = (m + v) % (N * N); if (!belegt[k] && !P.WEM[k] && WEG[F[k]] && rho[k] < 1.1) { belegt[k] = 1; P.schlaf.push({ platz: p, i: k % N, j: k / N | 0, nr: B.length + 1 + p, bei: 0 }); P.WEM[k] = B.length + 1 + p; return } } }) }

/* Bildgröße: so knapp wie möglich um alles, was gebaut ist */
function rahmen(P) { const TW = P.TW = P.o.TW || feld(P), Q = P.sicht, S = TW / 32, a = TW / 2; P.S = S; P.W = Math.ceil((Q.u1 - Q.u0) * a) & ~1; P.Hb = Math.ceil((Q.v1 - Q.v0) * a / 2 + 34 * S) & ~1; P.ox = -Q.u0 * a; P.oy = -Q.v0 * a / 2 + 30 * S }
// Feldgröße nach Zahl der Gebäude (Vorschlag): kleine Orte groß, Hauptstädte klein, damit das Bild unter rund 4 Millionen Punkten bleibt
function feld(P) { const Q = P.sicht, fl = (Q.u1 - Q.u0) * (Q.v1 - Q.v0) / 8, z = P.o.punkte || 3.2e6; for (const t of [32, 28, 24, 22, 20, 18, 16]) if (fl * t * t <= z) return t; return 16 }

Object.assign(ST, { plan, merkmale, einzeln });
})((typeof self !== 'undefined' ? self : globalThis).AT3STADT);
