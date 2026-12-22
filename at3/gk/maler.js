// WAS DIE DATEI TUT: Kachelmaler der Globuskarte (Phase GK): eine Kachel (240 × 240 Kartenpunkte) in fester Reihenfolge:
// Boden → Kleinkram → Wasser (Flüsse) → Wege → Stempel von hinten nach vorn (Orte, Wahrzeichen, Berge, Bäume, Saum) → feste Farbtafel mit Wassermaske.
// An jeder Stelle gilt zuerst, was das Biom (GK.biom) oder der Baustil (GK.ort) mitbringt, sonst die Skizze (skizze/skizze.js). So ist jedes Biom einzeln austauschbar.
// Kerne: nur im Helferkern, einmal je Kachel. Rechnung der zweiten Skizze, ohne eigene Biome Punkt für Punkt gleich (tests/at3-gk0.cjs). Besitzer: GK2, Wege später GK33.
(root => {
'use strict';
const GK = root.GK, { GW, GH, KACHEL, um, kl, h2, weich } = GK, G = GK.gelaende, { rau, spline, landwert: lw, mitte, zelle, DX, DY } = G, SK = GK.skizze, relief = GK.relief, streu = GK.streu, leinwand = SK.leinwand, M = GK.maler = { mp: GK.MP, LUT: null, tafeln: {}, fehlt: new Set() };

// ── Farbtafel: 32³ Fächer → nächste feste Farbe; Bit 24 = liest sich als Wasser (Wassermaske, bis GK2 sie aus dem Gelände nimmt) ──
M.farbtafel = pal => { const T = M.LUT = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8 + 4, g = (i >> 5 & 31) * 8 + 4, b = (i & 31) * 8 + 4; let bd = 1e9; for (const p of pal) { const m = (r + p[0]) / 2, q = (2 + m / 256) * (r - p[0]) ** 2 + 4 * (g - p[1]) ** 2 + (2 + (255 - m) / 256) * (b - p[2]) ** 2; if (q < bd) { bd = q; T[i] = (p[2] > p[0] * 1.18 && p[2] > p[1] * 1.02 && Math.max(...p) < 183.6 ? 1 << 24 : 0) | p[0] << 16 | p[1] << 8 | p[2] } } } return T };

// ── Bildtafeln der Biome und Baustile: M.tafeln[name] = { bild, bilder: { id: [x, y, b, h, licht] } }. licht 5 = fünf Fassungen untereinander, dunkel zuerst ──
const AUS = new Map();
const ausschnitt = (name, id, ton) => { const T = M.tafeln[name], r = T && T.bilder[id]; if (!r) return null; const n = r[4] || 1, l = n === 5 ? ton : 0, key = name + '/' + id + '/' + l; let c = AUS.get(key); if (!c) { const [q, g] = leinwand(r[2], r[3]); g.drawImage(T.bild, -r[0], -r[1] - l * r[3]); q.licht = n === 5; AUS.set(key, c = q) } return c };
// Bildkennungen eines Stempels für eine Fassung: Liste von Kennungen oder ein Name, der mit varianten: n zu name-0 … name-(n-1) wird. Fehlt die Fassung, gilt die nächstliegende.
const kennungen = (s, fassung) => { const i = GK.FASSUNGEN.indexOf(fassung); let f = null; for (let d = 0; d < 4 && !f; d++) f = s[GK.FASSUNGEN[i + d]] || s[GK.FASSUNGEN[i - d]]; return !f ? [] : Array.isArray(f) ? f : s.varianten ? Array.from({ length: s.varianten }, (_, k) => f + '-' + k) : [f] };
const jeFassung = (v, fassung) => Array.isArray(v) ? v[GK.FASSUNGEN.indexOf(fassung)] : v;
function stelle(K, L, b, id, x, y, z) {                      // einen Stempel eines Bioms in die Liste legen; z = Zufall 0–1 für die Variante
  const s = b.stempel.find(q => q.id === id), ids = kennungen(s, K.fassung), ton = K.RL.ton(x, y), k = ids[Math.floor(z * ids.length) % ids.length], im = k && ausschnitt(b.name, k, ton);
  if (!im) { M.fehlt.add(`${b.name}: Bild „${k || id}“ (${K.fassung}) fehlt in bild/${b.name}.json`); return 0 }
  const w = jeFassung(s.breite, K.fassung) * K.Z, fuss = s.fuss || [.5, .96]; L.push([y, im, x, y, w, w * im.height / im.width, fuss[0], fuss[1], 4, im.licht ? 1 : relief.TON[ton]]); return w }
const waehle = (E, z) => { for (const e of E) if ((z -= e.dichte) < 0) return e; return null };

const KLAR = new Map(); let nr = 0;                          // Umriss gehört in den Schlüssel, sonst hängt das Bild davon ab, was vorher gemalt wurde (Fehler der Skizze)
function klar(im, w, h, rand, ton = 1) {                     // Bild auf Zielgröße, harte Kanten, dunkler Umriss wie bei den Spielfiguren
  w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); im.nr ||= ++nr; const key = im.nr + '/' + w + '/' + h + '/' + ton + (rand ? 'u' : ''); let c = KLAR.get(key); if (c) return c;
  let q = im, qw = im.width, qh = im.height; while (qw > w * 2.2) { const [t, tg] = leinwand(Math.ceil(qw / 2), Math.ceil(qh / 2)); tg.imageSmoothingQuality = 'high'; tg.drawImage(q, 0, 0, t.width, t.height); q = t; qw = t.width; qh = t.height }
  const [o, g] = leinwand(w, h); g.imageSmoothingEnabled = w !== im.width; g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), D = d.data, A = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { A[i] = D[i * 4 + 3] > 105 ? 1 : 0; D[i * 4 + 3] = A[i] * 255 }
  if (rand) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!A[i]) continue; if (x === w - 1 || !A[i + 1] || y === h - 1 || !A[i + w]) for (let k = 0; k < 3; k++) D[i * 4 + k] *= .62 }
  if (ton !== 1) for (let i = 0; i < w * h * 4; i += 4) { D[i] = Math.min(255, D[i] * ton * (ton > 1 ? 1.06 : .9)); D[i + 1] = Math.min(255, D[i + 1] * ton); D[i + 2] = Math.min(255, D[i + 2] * ton * (ton > 1 ? .9 : 1.12)) }
  if (KLAR.size > 6000) KLAR.clear(); g.putImageData(d, 0, 0); KLAR.set(key, o); return o }

// Welche Zonen in einer Kachel vorkommen können (kern.js lädt vorher ihre Bilder)
M.zonen = (st, kx, ky) => { const Z = M.mp[st], sp = KACHEL / Z, R = 4, s = new Set([0, 14, GK.FLUSS]), x0 = Math.floor(kx * sp) - R, y0 = Math.max(0, Math.floor(ky * sp) - R), x1 = Math.ceil((kx + 1) * sp) + R, y1 = Math.min(GH - 1, Math.ceil((ky + 1) * sp) + R); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.add(G.W.zonLand[y * GW + um(x)]); return s };

// Eine Kachel → ImageData; Alpha 255 = Land, 128 = Wasser
M.kachel = (st, kx, ky) => {
  const Z = M.mp[st], [c, g] = leinwand(KACHEL, KACHEL), sp = KACHEL / Z, x0 = kx * sp, y0 = ky * sp, R = 3, K = { st, Z, kx, ky, x0, y0, sp, g, fassung: GK.fassung(st), eigen: GK.biome, rand: .9, ax: Math.floor(x0) - R, bx: Math.ceil(x0 + sp) + R, ay: Math.max(0, Math.floor(y0) - R), by: Math.min(GH - 1, Math.ceil(y0 + sp) + R), X: x => (x - x0) * Z, Y: y => (y - y0) * Z };
  K.RL = relief(K); boden(K); g.lineCap = g.lineJoin = 'round';
  kleinkram(K); fluesse(K); wege(K); const L = [], sperren = []; orte(K, L, sperren); baeume(K, L, sperren); auflegen(K, L); return farben(K) };

const KUESTE = { sand: [232, 211, 158], klippe: [96, 87, 71], schilf: [94, 106, 50], wurzeln: [61, 65, 48], eis: [185, 204, 214] };
function boden({ g, st, Z, x0, y0, kx, ky, RL, eigen }) {
  const W = G.W, im = g.createImageData(KACHEL, KACHEL), D = im.data, C = W.C, V = 4, LA = new Float32Array(KACHEL * (KACHEL + V)), TI = new Int8Array(KACHEL * (KACHEL + V)), KU = [1, 1, 2, 3][st];
  const bunt = eigen.some(b => b && b.zone && b.zone < 15 && (b.boden || b.kueste)), meer = eigen[0]?.boden?.toene;
  for (let py = -V; py < KACHEL; py++) { const y = y0 + (py + .5) / Z;
    for (let px = 0; px < KACHEL; px++) {
      const x = x0 + (px + .5) / Z, i = (py * KACHEL + px) * 4, o = (py + V) * KACHEL + px, n1 = rau(x, y, 1, 1), n2 = rau(x, y, 2, 2), n3 = rau(x, y, 4, 3), n4 = rau(x, y, 8, 4), n5 = st > 1 ? rau(x, y, 16, 5) : .5, ko = h2(px + kx * 240, py + ky * 240, 7), kg = h2((px >> 1) + kx * 120, (py >> 1) + ky * 120, 8);
      const l = spline(W.land, x, y) + (n1 - .5) * .9 + (n2 - .5) * .6 + (n3 - .5) * .3 + (n4 - .5) * .16 + (n5 - .5) * .08; let r, q, b; LA[o] = l;
      if (l < 0) {                                           // Meer: sechs klare Tiefenstufen, jede mit heller Oberkante und dunklem Abbruch
        const z = relief.tiefe(x, y, l, n1, n2, n3), s = Math.exp(l * 5); TI[o] = z; if (py < 0) continue;
        const f = z / 5; if (meer) [r, q, b] = meer[Math.min(z, meer.length - 1)]; else { r = 62 + (9 - 62) * f; q = 146 + (36 - 146) * f; b = 168 + (74 - 168) * f }
        const oben = py > -V ? TI[o - KACHEL] : z; if (LA[o - KACHEL] < 0) { if (oben < z) { r *= .72; q *= .74; b *= .8 } else if (oben > z) { r += 16; q += 20; b += 18 } }
        r += (120 - r) * s * .5; q += (190 - q) * s * .5; b += (190 - b) * s * .5; const w = (n4 - .5) * 9 + (ko - .5) * 5; r += w; q += w; b += w;
        let k = 0; for (let e = 1; e <= KU + 1; e++) if (LA[o - e * KACHEL] >= 0) { k = e; break }
        if (k && k <= KU) { r = 96 - k * 12; q = 74 - k * 10; b = 52 - k * 6 } else if (k || l > -1 / Z) { r = 176; q = 212; b = 208 }   // Uferkante nach Süden, davor Brandung
      } else {
        if (py < 0) continue;
        const wx = x + (n2 - .5) * 1.5 + (n4 - .5) * .5 + (ko - .5) * 2.4 / Z - .5, wy = y + (n3 - .5) * 1.5 + (n1 - .5) * .7 - .5, B = bunt ? eigen[W.zonLand[zelle(wx + .5, wy + .5)]] : null, BB = B && B.boden;
        if (BB && BB.toene) { const T = BB.toene; [r, q, b] = T[BB.muster ? BB.muster(px + kx * KACHEL, py + ky * KACHEL, st) % T.length : Math.min(T.length - 1, Math.floor((n3 * .6 + n4 * .4) * T.length))] }
        else {
          const ix = Math.floor(wx), iy = Math.floor(wy), u = wx - ix, v = wy - iy, ya = kl(iy, 0, GH - 1) * GW, yb = kl(iy + 1, 0, GH - 1) * GW, xa = um(ix), xb = um(ix + 1), a = (ya + xa) * 3, d = (ya + xb) * 3, e = (yb + xa) * 3, f = (yb + xb) * 3, A = (1 - u) * (1 - v), B1 = u * (1 - v), E = (1 - u) * v, F = u * v;
          r = C[a] * A + C[d] * B1 + C[e] * E + C[f] * F; q = C[a + 1] * A + C[d + 1] * B1 + C[e + 1] * E + C[f + 1] * F; b = C[a + 2] * A + C[d + 2] * B1 + C[e + 2] * E + C[f + 2] * F }
        const eis = r > 205 && b > 215, k = BB && BB.toene ? 1 : eis ? .95 + n3 * .06 + n4 * .04 : .86 + n2 * .1 + n3 * .1 + n4 * .1 + (ko - .5) * .05 + (kg > .985 ? .08 : kg < .015 ? -.08 : 0); r *= k; q *= k; b *= k;
        const s = l * Z, R = py * KACHEL + px, h = RL.hoehe[R], li = RL.licht[R], auf = weich(0, 1.2, l), fels = weich(.3, .5, h + (n3 - .5) * .1) * .8, tal = weich(.12, .0, h) * .1;
        if (!eis) { const g0 = (r + q + b) / 3; r += (g0 * .5 + 74 - r) * fels; q += (g0 * .48 + 68 - q) * fels; b += (g0 * .44 + 62 - b) * fels; r *= 1 - tal; q *= 1 - tal * .3; b *= 1 - tal } else if (li < -.1) { r *= .9; q *= .96 }
        if (h > .6 + (n4 - .5) * .1) { r = 236; q = 240; b = 240 }
        let m = Math.round((li * auf + (ko - .5) * .1) * 4) / 4; m = m > 0 ? 1 + m * .34 : 1 + m * .5; r *= m * (m > 1 ? 1.03 : .97); q *= m; b *= m * (m < 1 ? 1.1 : .95);
        if (auf > .5) { const w = RL.wand[R]; if (w) { const t = (h2(px + kx * 240 >> 1, ky, 9) > .5 ? .5 : .58) - w * .035, kalt = eis || h > .6; r = (kalt ? 170 : r * .5 + 70) * t * 1.2; q = (kalt ? 186 : q * .4 + 62) * t * 1.15; b = (kalt ? 210 : b * .4 + 58) * t * 1.15 } else if (RL.kante[R]) { r = r * 1.18 + 10; q = q * 1.18 + 10; b = b * 1.12 + 6 } }
        if (s < 4 && !eis) { const t = s < 1.6 + ko * 1.5 ? .85 : 0, u = KUESTE[B && B.kueste || 'sand']; r += (u[0] - r) * t; q += (u[1] - q) * t; b += (u[2] - b) * t }
        if (eis && s < 4) { r = 168; q = 200; b = 222 }
      }
      D[i] = r; D[i + 1] = q; D[i + 2] = b; D[i + 3] = 255;
    } }
  g.putImageData(im, 0, 0) }

// Kleinkram liegt unter Flüssen und Straßen
function kleinkram(K) { const { st, x0, y0, sp, X, Y, g, eigen } = K; if (st < 2) return; const kz = st === 3 ? .19 : .3, P = Math.round(GW / kz);
  for (let v = Math.max(0, Math.floor((y0 - .4) / kz)); v < (y0 + sp + .4) / kz; v++) for (let u = Math.floor((x0 - .4) / kz); u < (x0 + sp + .4) / kz; u++) {
    const U = ((u % P) + P) % P, q = h2(U, v, 401), x = (u + h2(U, v, 402)) * kz, y = (v + h2(U, v, 403)) * kz, E = eigen[G.W.zon[zelle(x, y)]]; if (E && E.kleinkram) { const e = lw(x, y) < .1 && E.zone ? null : waehle(E.kleinkram, h2(U, v, 406)); if (e && y < GH) { const L = []; stelle(K, L, E, e.id, x, y, h2(U, v, 404)); auflegen(K, L) } continue }
    if (q > (st === 2 ? .2 : .36) || y >= GH || lw(x, y) < .1) continue;
    SK.kram(g, G.W.zon[zelle(x, y)], Math.round(X(x)), Math.round(Y(y)), h2(U, v, 404), h2(U, v, 405)) } }

function fluesse({ st, g, X, Y, ax, bx, ay, by, eigen }) { const W = G.W, T = eigen[GK.FLUSS]?.boden?.toene, ton = i => T ? `rgb(${T[i]})` : ['#3f8fae', '#5c7f62'][i];      // Töne: Wasser, Ufer
  for (const lage of [0, 1]) for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {   // erst alle Ränder, dann alle Füllungen
    const i = y * GW + um(x), f = W.flu[i], ab = [3, 2, 1, 1][st]; if (f < ab || W.land[i] < 0) continue;
    const d = W.dir[i] & 7; if (d > 3) continue; const m = mitte(x, y), q = mitte(x + DX[d], y + DY[d]), aus = [(m[0] + q[0]) / 2, (m[1] + q[1]) / 2]; let ein = 0;
    const zug = a => { const [b, f0] = lage ? [0, ton(0)] : [1.8, ton(1)]; g.strokeStyle = f0; g.lineWidth = (.5 + f * .4) * [.6, .7, 1, 1.6][st] + b * .8; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(aus[0]), Y(aus[1])); if (W.land[kl(y + DY[d], 0, GH - 1) * GW + um(x + DX[d])] < 0) g.lineTo(X(q[0]), Y(q[1])); g.stroke() };
    for (let r = 0; r < 4; r++) { const Yy = y + DY[r]; if (Yy < 0 || Yy >= GH) continue; const j = Yy * GW + um(x + DX[r]); if (W.flu[j] >= ab && (W.dir[j] & 7) === (r ^ 2) && W.land[j] > 0) { const p = mitte(x + DX[r], Yy); zug([(m[0] + p[0]) / 2, (m[1] + p[1]) / 2]); ein++ } }
    if (!ein) zug(m) } }

function wege({ st, g, X, Y, ax, bx, ay, by }) { if (!st) return; const W = G.W;               // Straßen und Seewege (GK33: alle Ränge)
  for (const see of [0, 1]) for (const lage of see ? [1] : [0, 1]) for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
    const i = y * GW + um(x), wg = see ? W.ort[i] >> 4 : W.weg[i] & 15; if (!wg) continue; const klasse = (W.weg[i] >> 4) & 3;
    if (see ? W.land[i] > 0 : (st === 1 && klasse < 2)) continue;
    const m = mitte(x, y), E = []; for (let r = 0; r < 4; r++) if (wg >> r & 1) { const p = mitte(x + DX[r], y + DY[r]); E.push([(m[0] + p[0]) / 2, (m[1] + p[1]) / 2]) }
    const weg = () => { g.beginPath(); if (E.length === 2) { g.moveTo(X(E[0][0]), Y(E[0][1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(E[1][0]), Y(E[1][1])) } else for (const e of E) { g.moveTo(X(m[0]), Y(m[1])); g.lineTo(X(e[0]), Y(e[1])) } g.stroke() };
    if (see) { g.setLineDash(SK.WICHTIG ? [0, 3, 4, 6].map((v, k) => [v, [0, 3, 4, 5][k]])[Math.min(st, 3)] : [1, [0, 3, 4, 5][st]]); g.strokeStyle = SK.WICHTIG ? 'rgba(236,244,236,.85)' : 'rgba(226,240,240,.5)'; g.lineWidth = (SK.WICHTIG ? [0, 1, 1.4, 2] : [0, 1, 1, 1.4])[Math.min(st, 3)]; weg(); g.setLineDash([]) }
    else if (SK.WICHTIG) { const h = klasse > 1, b = (h ? [0, 1.6, 2.4, 3.6] : [0, .8, 1.2, 1.9])[Math.min(st, 3)]; g.strokeStyle = lage ? (h ? '#f6ecd0' : '#e8d3a0') : h ? '#5f3d23' : '#7e5836'; g.lineWidth = lage ? b : b + (h ? 2 : 1.2); if (lage || h || st > 1) weg() }
    else { const b = [0, .8, 1, 2][st] * (klasse > 1 ? 1.35 : 1); if (!lage) { g.strokeStyle = '#a08050'; g.lineWidth = b + [0, .2, .8, 1.4][st]; weg() } else if (st > 1) { g.strokeStyle = '#d8b984'; g.lineWidth = b; weg() } } } }

// Orte, Wahrzeichen, Berge: sammeln, gemalt wird zum Schluss von hinten nach vorn. Eintrag: [Tiefe, Bild, x, y, Breite, Höhe, Fuß x, Fuß y, Art, Ton]; Art 1 Berg, 2 Baum, 3 Ort und Ding, 4 Biomstempel
function orte(K, L, sperren) { const { st, Z, g, x0, y0, ax, bx, ay, by, X, Y, eigen, fassung } = K, W = G.W, { S, STADT, KERN, MAL, KULTUR } = SK;
  for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
    const i = y * GW + um(x), k = W.anZelle.get(i);
    if (k != null) { const o = W.orte[k], gr = o[1], ab = SK.ORTAB[st]; if (gr >= ab) { const zo = o[5], stil = zo === 9 || zo === 10 || zo === 8 ? 'sand' : zo >= 1 && zo <= 4 ? 'nord' : 'rot', b = [16, 24, 40, 80][st] * SK.ORTMASS[gr], px = x + (o[3] - Math.floor(o[3])); sperren.push([px, o[4], b, gr]);
      const name = KULTUR[o[6]]?.[3], T = GK.orte[name], id = T && T.groessen && T.groessen[gr], eig = id && ausschnitt(name, typeof id === 'string' ? id : kennungen(id, fassung)[0], 2);
      if (eig) { const w = T.breite?.[gr] ? T.breite[gr] * Z : b * 1.2; L.push([o[4] + .02, eig, px, o[4], w, w * eig.height / eig.width, .5, .62, 4]) }
      else { const sb = gr > 2 && (st > 1 && gr > 5 ? STADT : KERN)[o[6]]; L.push([o[4] + .02, sb || S.ort[stil + gr], px, o[4], sb ? b * 1.2 : b, sb ? b * 1.2 * sb.height / sb.width : b * 130 / 170, .5, .62, 3]) }
      if (!SK.WICHTIG && st === 1 && gr >= 4 && [5, 6, 7, 8, 10].includes(zo)) SK.felder(g, X(px), Y(o[4]), b, gr, um(x), y, (u, v) => lw(x0 + u / Z, y0 + v / Z) > .25) } }
    if (st > 1 && k == null) {
      const w = h2(um(x), y, 201), zo = W.zon[i], m = mitte(x, y), E = eigen[W.land[i] < 0 ? 0 : zo]; let e = null, gr = .8, nah = false, lm = 0, feld = false;
      if (W.land[i] > 0) { for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (W.anZelle.has(kl(y + dy, 0, GH - 1) * GW + um(x + dx))) nah = true; lm = lw(m[0], m[1]); feld = !SK.WICHTIG && nah && w < .7 && [5, 6, 7, 8, 10].includes(zo) }
      if (E && E.wahrzeichen && !feld) { const q = nah || (W.land[i] < 0 ? lw(m[0], m[1]) > -.35 : lm < .3) ? null : waehle(E.wahrzeichen, w); if (q) { const b = stelle(K, L, E, q.id, m[0], m[1], h2(um(x), y, 202)); if (b) sperren.push([m[0], m[1], b * .8, 0]) } }
      else if (W.land[i] < 0) { if (W.bio[i] === 1 && w < .07 && lw(m[0], m[1]) < -.35) { e = S.wrack; gr = .75 } }
      else { const P = feld ? (zo === 8 ? MAL[8] : MAL.feld) : !nah && w < .17 ? (h2(um(x), y, 203) < .4 ? MAL.alle : MAL[zo]) : null;
        if (P && P.length && lm > .3 && W.H[i] < 80) { e = P[Math.floor(h2(um(x), y, 202) * P.length)]; gr = nah ? .95 : 1.25 } else if (!nah && lm > .06 && lm < .3 && w > .9) { e = MAL.kueste[w > .95 ? 0 : 1]; gr = w > .95 ? .62 : .5 } }
      if (e) { const b = Z * gr * (e.breit ? kl(e.breit / 190, .45, 1.1) : 1); L.push([m[1], e, m[0], m[1], b, b * e.height / e.width, .5, .72, 3]); sperren.push([m[0], m[1], b * .8, 0]) }
    }
    const H = W.H[i], b0 = W.bio[i], hoch = H > 84 || b0 === 8;
    if (W.land[i] > 0 && b0 !== 12 && (hoch || W.zon[i] === 14)) {
      const r = h2(um(x), y, 71); if (r < (hoch ? kl((H - 100) / 160, 0, .42) : 0)) { const zo = W.zon[i], kalt = b0 === 9 || b0 === 7 || H > 170, art = !hoch ? 'huegel' : kalt ? 'schnee' : zo === 9 || zo === 10 || b0 === 3 ? 'braun' : 'fels';
        const m = mitte(x, y), B = eigen[14], b = Z * (1.5 + kl((H - 100) / 90, 0, 1.2) + h2(um(x), y, 72) * .6); if (B && B.stempel?.some(q => q.id === 'berg-' + art)) stelle(K, L, B, 'berg-' + art, m[0], m[1], h2(um(x), y, 73)); else L.push([m[1], S.berg[art][Math.floor(h2(um(x), y, 73) * 5)], m[0], m[1], b, b * 176 / 224, .5, .82, 1]) } }
  } }

function baeume(K, L, sperren) { const { st, eigen, RL } = K, W = G.W, { S, BAUM } = SK, TON = relief.TON;
  streu.skizze(K, sperren, (U, v, x, y, i, b, s0) => {
    const s = s0 * (1.5 + h2(U, v, 84) * .5) * (b === 16 ? 1.15 : 1), B = st > 1 && b !== 9 && BAUM[W.zon[i]], ton = TON[RL.ton(x, y)];
    if (B && B.length) { const e = B[Math.floor(h2(U, v, 86) * B.length)], f = s0 / 27 * (.95 + h2(U, v, 84) * .35) * (h2(U, v, 87) > .985 ? 1.6 : 1); L.push([y, e, x, y, e.breit * f, e.breit * f * e.height / e.width, .5, .96, 2, ton]) }
    else L.push([y, S.baum[SK.baumArt(b, W.zon[i])][Math.floor(h2(U, v, 86) * 4)], x, y, s, s * 34 / 28, .5, .9, 2, ton]) });
  for (const z of [...M.zonen(st, K.kx, K.ky)].sort((a, b) => a - b)) { const b = eigen[z]; if (!b) continue;
    for (const e of b.streuung || []) streu.punkte(K, z, e, sperren, (x, y, r) => stelle(K, L, b, e.id, x, y, r));
    for (const e of b.saum || []) { const s = b.stempel.find(q => q.id === e.id); streu.punkte(K, z, { id: e.id, abstand: GK.FASSUNGEN.map(f => jeFassung(s.breite, f) * 1.3), dichte: e.dichte ?? .6, meide: ['ort', 'weg', 'fluss'], zu: GK.BIOME.find(q => q.name === e.zu).zone, tiefe: e.tiefe }, sperren, (x, y, r) => stelle(K, L, b, e.id, x, y, r)) } } }

function auflegen({ st, g, X, Y }, L) { L.sort((a, b) => a[0] - b[0]); g.imageSmoothingEnabled = false;
  for (const [, im, x, y, w, h, ox, oy, art, ton] of L) {
    const br = (y / GH - .5) * Math.PI, q = st < 2 ? Math.min(3.5, Math.pow(1 / Math.max(.2, Math.cos(br)), st ? .4 : 1)) : 1, m = klar(im, w * q, h, art !== 1 && art !== 4 && !(art === 2 && h < 9), ton);
    if (art === 2 && st > 1) { g.fillStyle = 'rgba(40,44,24,.38)'; g.fillRect(Math.round(X(x) - m.width * .3), Math.round(Y(y)) - 1, Math.round(m.width * .8), st > 2 ? 2 : 1) }
    g.drawImage(m, Math.round(X(x) - m.width * ox), Math.round(Y(y) - m.height * oy)) } }

function farben({ g }) { const im = g.getImageData(0, 0, KACHEL, KACHEL), D = im.data, T = M.LUT;      // zum Schluss alles auf die feste Tafel
  for (let i = 0; i < D.length; i += 4) { const m = (D[i] * 3 + D[i + 1] * 6 + D[i + 2]) / 10; for (let k = 0; k < 3; k++) D[i + k] = m + (D[i + k] - m) * 1.18 + 3; const c = T[(D[i] >> 3) << 10 | (D[i + 1] >> 3) << 5 | D[i + 2] >> 3]; D[i] = c >> 16 & 255; D[i + 1] = c >> 8 & 255; D[i + 2] = c & 255; D[i + 3] = c >> 24 ? 128 : 255 }
  return im }
})(typeof self !== 'undefined' ? self : globalThis);
