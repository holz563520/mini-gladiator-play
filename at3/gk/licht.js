// WAS DIE DATEI TUT: Licht und Leben der Globuskarte (Phase GK, GK50): Tag und Nacht nach der Spieluhr, Lichter in den Städten, bewegte Wellen und Flüsse, Rauch, Irrlichter, Leuchtfeuer, Polarlicht. Notausschalter ?gk50=0, nur die Nacht aus ?gk50n=0, nur die Bewegung aus ?gk50b=0.
// So geht es ohne eine neu gemalte Kachel: Der Helferkern schreibt in den Alphakanal jeder Kachel, WAS ein Punkt ist (Fenster, Welle, Rauch …), der Shader macht daraus Licht und Bewegung. Die Farben der Kachel bleiben, wie sie sind; nur Wellen, Brandung und Fließmuster
//   stehen nicht mehr fest im Bild, sondern als Folge aus 4 Phasen im Alphakanal. Abend, Nacht und Morgen kosten den Hauptkern nichts außer ein paar Zahlen je Bild.
// Alpha: 64 bis 191 Wasser (128 = still, sonst Folge aus VOK; 190 und 191 = Lichtschein auf dem Wasser) · 192 bis 255 Land (255 = nichts, Kennungen siehe LAND). Unter .75 ist Wasser, wie bisher.
// Läuft in beiden Kernen: GK.leben = Kennungen im Helferkern (maler.js, nah.js, meer.js, fluesse.js rufen es an kleinen Stellen) · GK.licht.glsl = Farbton der Stunde, auch für die Wolken (wolken.js) · GK.teil('licht') = Uhr und Werte im Hauptkern.
// k.licht: stunde(h) setzt eine feste Stunde (null = wieder die Spieluhr), ohne h die gezeigte · nacht(an) · Probeseite: ?stunde=21 oder ?tag=40 (ein Tag in 40 Sekunden). Ruhe bei „weniger Bewegung“: k.uhr steht, die Tageszeit gilt trotzdem. Besitzer: GK50.
(root => {
'use strict';
const GK = root.GK, { KACHEL: N, h2 } = GK, ZEILE = root.location?.search || ''; if (!GK.schalter(50, ZEILE)) { GK.leben = GK.licht = null; GK.teil('licht', () => ({})); return }

// ── Kennungen für Land ──
const LAND = { schein: 254, scheinStark: 253, fenster: [251, 250, 249], feuer: 248, irr: 247, irrSchein: 246, turm: 245, rauch: 237, dampf: 233, fall: 229, kalt: 228, irrweg: 220 }, SW = 190, SWS = 191;
// ── Folgen für Wasser: je vier Ziffern = vier Phasen; 0 wie gemalt, 1 dunkler, 2 heller, 3 Schaum, 4 weißer Schaum. Alle Folgen der Bildtafeln (Meer, Flüsse, Strudel) samt ihren Versätzen, seltene nehmen die ähnlichste ──
const VOK = '00400400400000040003003003003000002002002000000200100100100000010230230030020023303403433430430330030033033033004330330430430433040440400303303003403400400300340110110010010011043443403404404334344343044044004004004411112240240240220224002202202200200210200201201001020043043043003004113313313311311302402400400200244023023423403402003203203200200302232230230230220222222022022022011211201201201122432432432232240302302002032030223323323322322300120120120020010042042042002004230330320323323013003001', FOLGEN = []; for (let i = 0; i < VOK.length; i += 4) FOLGEN.push([...VOK.slice(i, i + 4)].map(Number));
const codeVon = i => i < 64 ? 64 + i : 65 + i, NR = new Uint8Array(625); for (let n = 1; n < 625; n++) { const t = [n / 125 | 0, (n / 25 | 0) % 5, (n / 5 | 0) % 5, n % 5]; let b = 1e9; FOLGEN.forEach((f, i) => { let d = 0; for (let k = 0; k < 4; k++) d += Math.abs(f[k] - t[k]) + (!f[k] !== !t[k] ? 1.5 : 0); if (d < b) { b = d; NR[n] = codeVon(i) } }) }
const folge = (a, b, c, d) => NR[a * 125 + b * 25 + c * 5 + d];

// ── Was leuchtet, raucht oder fällt in einem Stempel? fuer(Tafel, Bild) → null oder (Farben, b, h) → Kennung je Punkt. Nach Farbton statt genauer Farbe, weil es jedes Bild in fünf Lichtstufen gibt ──
const hell = (r, g, b) => r * .3 + g * .55 + b * .15, dampf = bis => (r, g, b, x, y, h) => y < h * bis && b >= r && hell(r, g, b) > 125 ? LAND.dampf + (y >> 1 & 3) : 0, faellt = bis => (r, g, b, x, y, h) => y < h * bis && b > r * 1.02 && hell(r, g, b) > 55 ? LAND.fall + (y >> 1 & 3) : 0;
const REGEL = { sumpf: { irrlicht: (r, g, b, x, y, h) => y < h * .5 && b > r * 1.03 && b >= g && hell(r, g, b) > 105 ? LAND.irr : 0, laterne: (r, g, b) => hell(r, g, b) > 170 ? 250 : 0 }, eis: { laterne: (r, g, b) => r > b * 1.5 ? 250 : 0 },
  nadelwald: { meiler: (r, g, b, x, y, h) => y < h * .43 && hell(r, g, b) > 60 ? LAND.dampf + (y >> 1 & 3) : r > 105 && g < r * .45 ? LAND.feuer : 0 }, regenwald: { dampfquelle: dampf(.6), wasserfall: faellt(.82), leuchtpilz: (r, g, b) => b > r * 1.15 ? LAND.kalt : 0 }, tundra: { quelle: dampf(.48) }, schnee: { quelle: dampf(.4) },
  fluesse: { fall: faellt(1), fallgross: faellt(1), fallquer: faellt(1) }, meer: { leuchtturm: (r, g, b, x, y, h) => y < h * .16 && r > b * 1.7 && g > r * .5 ? LAND.turm : 0 }, kleinbauten: { leuchtturm: (r, g, b, x, y, h) => y > h * .14 && y < h * .3 && r > 120 && g > r * .55 ? LAND.turm : 0 } };
const lies = (T, id) => { const r = T.bilder[id]; if (!r) return null; const g = new OffscreenCanvas(r[2], r[3]).getContext('2d', { willReadFrequently: true }); g.drawImage(T.bild, -r[0], -r[1]); return { b: r[2], h: r[3], d: g.getImageData(0, 0, r[2], r[3]).data } };
const fuer = (name, id) => { const T = GK.maler.tafeln[name]; if (!T) return null;
  if (GK.STILE.includes(name)) { const L = lies(T, 'l' + id), S = L && lies(T, id); if (!L) return null; const f = (D, w, h) => { const C = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((y * L.h / h | 0) * L.b + (x * L.b / w | 0)) * 4; if (L.d[o + 3] > 127) C[y * w + x] = L.d[o + 2] > 170 ? 249 : L.d[o + 1] > 170 ? 250 : 251 } return C };
    // Schornsteine: höchster Dachpunkt in ein bis drei Spalten; Fahnen sind zu dünn und zählen nicht
    f.schlote = []; const n = S.b > 70 ? 3 : S.b > 45 ? 2 : S.b > 26 ? 1 : 0, voll = (x, y) => x >= 0 && x < S.b && y < S.h && S.d[(y * S.b + x) * 4 + 3] > 127; for (let k = 0; k < n; k++) { const x = Math.round(S.b * ([.34, .62, .48][k] + (h2(S.b, S.h, 70 + k) - .5) * .08)); for (let y = 0; y < S.h * .7; y++) if (voll(x, y) && voll(x - 2, y + 2) && voll(x + 2, y + 2) && voll(x, y + 4)) { f.schlote.push([x, y + 1]); break } } return f }
  const art = id.replace(/-[a-z](-\d+)?$/, ''); if (name === 'meer' && art === 'strudel') return strudel(T, id); const R = REGEL[name]?.[art]; if (!R) return null;
  return (D, w, h) => { const C = new Uint8Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (D[i * 4 + 3] > 127) C[i] = R(D[i * 4], D[i * 4 + 1], D[i * 4 + 2], x, y, h); return C } };
// Strudel: vier gemalte Phasen → Folge auf dem mittleren Blau. Seine Punkte sind damit Wasser
const STON = c => { const v = hell(c[0], c[1], c[2]); return v < 66 ? 1 : v < 88 ? 0 : v < 118 ? 2 : v < 185 ? 3 : 4 };
const strudel = (T, id) => { const p0 = +id.slice(-1), B = [0, 1, 2, 3].map(p => lies(T, id.slice(0, -1) + (p0 + p & 3))); if (B.some(q => !q)) return null; const f = (D, w, h) => { const C = new Uint8Array(w * h); if (w !== B[0].b || h !== B[0].h) return C; for (let i = 0; i < w * h; i++) { const t = B.map(q => q.d[i * 4 + 3] > 127 ? STON(q.d.subarray(i * 4)) : 0); if (D[i * 4 + 3] > 127) C[i] = folge(...t) || 128 } return C }; f.grund = (255 << 24 | 0x7a << 16 | 0x59 << 8 | 0x28) >>> 0; return f };

// ── Eigene kleine Zeichnungen aus lauter Kennungen (am Tag unsichtbar bis auf den Rauch): { b, h, c } ──
const RAUCH = [0, 3, 5].map(v => { const b = 11, h = 17, c = new Uint8Array(b * h); for (let k = 0; k < h; k++) { const y = h - 1 - k, m = 1.5 + k * .38 + Math.sin(k * .75 + v) * .7, w = k < 3 ? .6 : k < 8 ? 1.1 : 1.7; for (let x = 0; x < b; x++) if (Math.abs(x + .5 - m) <= w && !(k > 10 && (x + y & 1)) && !(k > 14 && x & 1)) c[y * b + x] = LAND.rauch + (k + v & 7) } return { b, h, c } });
const IRRWEG = [0, 1, 2].map(v => { const b = 18, h = 12, c = new Uint8Array(b * h); for (let q = 0; q < 8; q++) { const w = q * Math.PI / 4 * (v & 1 ? -1 : 1), x = Math.round(8 + Math.cos(w) * (5 + v) + Math.sin(w * 2) * 1.6), y = Math.round(5 + Math.sin(w) * (3 + (v >> 1))); for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) c[(y + j) * b + x + i] ||= LAND.irrweg + q } return { b, h, c } });
const FEUER = [{ b: 2, h: 2, c: Uint8Array.of(0, LAND.feuer, LAND.feuer, LAND.feuer) }];
// Wohin? setz(Zeichnung, x, y in Erdzellen, Fuß x, Fuß y als Anteil). Rauch über den Städten (nur 1/1024 bis 1/256, wo sie Sinnbilder sind), wandernde Irrlichter im Sumpf
const dazu = (K, L, setz) => { const { st, Z } = K, W = GK.gelaende.W; if (st < 2) return; if (st < 5) for (const e of L.slice()) { const S = e[1]?.leben?.schlote; if (S && st > 1) S.forEach(([x, y], n) => { const nah = K.D; let u = x - e[1].width * e[6], v = y - e[1].height * e[7]; const f = e[4] / e[1].width; u *= f; v *= f; if (nah) [u, v] = [nah.ia * u + nah.ib * v, nah.ic * u + nah.id * v]; setz(RAUCH[(n + (h2(Math.floor(e[2] * 7), Math.floor(e[3] * 7), 503) * 3 | 0)) % 3], e[2] + u / Z, e[3] + v / Z, .14, 1, e) }) }
  const n = st > 4 ? 5 : 2; for (let y = Math.max(0, Math.floor(K.y0 - 1)); y <= Math.min(GK.GH - 1, K.y0 + K.sp + 1); y++) for (let x = Math.floor(K.x0 - 1); x <= K.x0 + K.sp + 1; x++) { const X = GK.um(x), i = y * GK.GW + X; if (W.zonLand[i] !== 12 || W.land[i] < 0) continue; for (let k = 0; k < n; k++) if (h2(X, y, 511 + k * 3) < .34) setz(IRRWEG[k % 3], x + h2(X, y, 512 + k * 3), y + h2(X, y, 513 + k * 3), .5, .5, null) } };
// Zeichnung in die Kachel legen. D = Schräge (nah.js) oder null. Liegt etwas Leuchtendes knapp daneben, merkt K.nebenan es sich für den Schein
const lege = (K, m, x, y, fx, fy, D) => { const X = Math.round((x - K.x0) * K.Z), Y = Math.round((y - K.y0) * K.Z), ox = Math.round(m.b * fx), oy = Math.round(m.h * fy); if (!D) { for (let v = 0; v < m.h; v++) for (let u = 0; u < m.b; u++) if (m.c[v * m.b + u]) punkt(K, X - ox + u, Y - oy + v, m.c[v * m.b + u]); return }
  const r = Math.ceil(Math.hypot(m.b, 2 * m.h)) + 1; if (X < -r || Y < -r || X > N + r || Y > N + r) return; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const u = Math.floor(D.a * a + D.b * b + ox + .5), v = Math.floor(D.c * a + D.d * b + oy + .5); if (u >= 0 && v >= 0 && u < m.b && v < m.h && m.c[v * m.b + u]) punkt(K, X + a, Y + b, m.c[v * m.b + u]) } };
const punkt = (K, x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) { const o = y * N + x; if (!K.WM[o] && !(K.LC[o] > 244 && c < 245)) K.LC[o] = c } else daneben(K, x, y, c) };
const daneben = (K, x, y, c) => { if ((c >= 245 && c < 253 && c !== 246 || c === LAND.kalt) && x > -4 && y > -4 && x < N + 4 && y < N + 4) K.nebenan.push(x, y, c) };
// Neue Kachel: LC Kennung je Punkt, PW Farbe des Wassers beim Malen (malt später jemand darüber, gilt die Welle dort nicht mehr)
const neu = K => { K.LC = new Uint8Array(N * N); K.PW = new Uint32Array(N * N); K.nebenan = []; return K };
const RING = []; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y < 11 && (x || y)) RING.push(x, y, x * x + y * y);
// Zum Schluss: Schein um alles Leuchtende, dann der Alphawert je Punkt
const alpha = K => { const { LC, PW, P, WM } = K, A = new Uint8Array(N * N); for (let o = 0; o < A.length; o++) { const c = LC[o]; A[o] = WM[o] ? c > 63 && c < 192 && PW[o] === P[o] ? c : 128 : c > 191 ? c : 255 }
  const schein = (x, y, c) => { const kalt = c === LAND.irr || c === LAND.kalt; for (let q = 0; q < RING.length; q += 3) { const a = x + RING[q], b = y + RING[q + 1], d = RING[q + 2]; if (a < 0 || b < 0 || a >= N || b >= N || kalt && d > 4) continue; const o = b * N + a, w = A[o]; if (kalt) { if (w === 255) A[o] = LAND.irrSchein } else if (w > 191) { if (w === 255 || w === 254 && d < 3) A[o] = d < 3 ? 253 : 254 } else if (w !== SWS) A[o] = d < 3 ? SWS : SW } };
  for (let o = 0; o < A.length; o++) { const c = LC[o]; if (c > 227 && !WM[o] && (c >= 245 && c < 253 && c !== 246 || c === LAND.kalt)) schein(o % N, o / N | 0, c) } for (let i = 0; i < K.nebenan.length; i += 3) schein(K.nebenan[i], K.nebenan[i + 1], K.nebenan[i + 2]); return A };
GK.leben = { folge, FOLGEN, codeVon, LAND, fuer, dazu, lege, punkt, daneben, neu, alpha, FEUER };
if (typeof document === 'undefined') return;

// ── Hauptkern: Farbton der Stunde ── [Stunde, rot, grün, blau (Faktor), Lampen 0 bis 1]. Nacht wie auf dem Spielfeld (ludus/nacht.js): dunkel ab 19,6, hell ab 6,3; nie so dunkel, dass man Land, Straßen und Grenzen nicht mehr erkennt
const TAG = [[0, .37, .48, .73, .9], [2.5, .35, .46, .72, .62], [4.6, .37, .48, .73, .6], [5.6, .62, .62, .78, .55], [6.4, .96, .82, .80, .25], [7.6, 1.03, .98, .93, 0], [9, 1, 1, 1, 0], [16.6, 1, 1, 1, 0], [17.8, 1.06, .95, .80, .04], [18.8, 1.02, .82, .68, .4], [19.6, .84, .68, .68, .8], [20.4, .60, .58, .74, 1], [21.4, .37, .48, .73, 1], [24, .37, .48, .73, .9]];
const ton = h => { for (let i = 1; i < TAG.length; i++) { const b = TAG[i], a = TAG[i - 1]; if (h <= b[0]) { const t = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map(k => a[k] + (b[k] - a[k]) * t) } } return TAG[0].slice(1) };
GK.licht = { ton, glsl: `
uniform sampler2D lichtTag;uniform float lichtStd,lichtKraft,lichtBreit;
// Auf der Kugel ist es rechts schon später, links noch früher; die Bildmitte zeigt immer die Spieluhr
vec4 lichtBei(){return textureLod(lichtTag,vec2((lichtStd+(mo<1.?n.x*lichtBreit*(1.-mo):0.))/24.,.5),0.);}
vec3 lichtTon(vec3 g,vec4 L){vec3 k=mix(vec3(1.),L.rgb*2.,lichtKraft);return mix(g,vec3(dot(g,vec3(.3,.55,.15))),clamp(1.-k.g,0.,1.)*.36)*k+(bay()-.5)*.075*clamp(1.-k.b*k.g,0.,1.)*lichtKraft;}` };
GK.auflage({ name: 'licht', rang: 20, texturen: ['lichtTag', 'lichtWellen'], werte: k => k.licht.werte(), glsl: GK.licht.glsl + `
uniform sampler2D lichtWellen;uniform float lichtUhr;
float lh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 licht(vec3 g,vec2 ort,float wasser){vec4 L=lichtBei();ivec2 gr=textureSize(t,0);int c=int(texelFetch(t,clamp(ivec2(u*vec2(gr)),ivec2(0),gr-1),0).a*255.+.5),takt=int(lichtUhr*2.5);
float an=L.a*min(1.,lichtKraft*1.6);
if(wasser>.5){if(c>63&&c<190&&c!=128){int w=int(texelFetch(lichtWellen,ivec2(c,0),0)[takt&3]*255.+.5);if(w==1)g*=.74;else if(w==2)g=mix(g,vec3(.52,.71,.76),.36);else if(w==3)g=mix(g,vec3(.56,.75,.78),.85);else if(w==4)g=vec3(.80,.89,.88);}
{vec4 W=L;float m=dot(L.rgb,vec3(.33));W.rgb=mix(L.rgb,vec3(m*.94,m,m*1.08),.7);g=lichtTon(g,W);}if(c==190||c==191){float f=an*(c==191?.62:.34)*(.75+.5*lh(floor(ort/px)+float(takt)*7.));if(f>bay()*.6)g+=vec3(.40,.25,.07)*f*1.5;}return g;}
// Land bekommt weniger Blau als das Wasser, sonst sieht Steppe bei Nacht wie ein See aus
L.b=mix(L.b,L.g,.62);if(c>254||c<192)return lichtTon(g,L);
vec2 e=floor(ort/px+.01);float s=mix(.5+.62*clamp(dot(normalize(n),normalize(vec3(-.45,.5,.75))),0.,1.),1.,mo);
if(c>=237&&c<=244){int q=(c-237-int(lichtUhr*5.))&7;if(q<5)g=mix(g,q==4?vec3(.93,.91,.86):q>1?vec3(.80,.78,.74):vec3(.62,.61,.60),.82);}
else if(c>=233&&c<=236){int q=(c-233+int(lichtUhr*3.))&3;g*=q==0?1.16:q==2?.86:1.;}
else if(c>=229&&c<=232){int q=(c-229-int(lichtUhr*7.))&3;if(q==0)g=mix(g,vec3(.95,.98,.98),.75);else if(q==2)g*=.84;}
g=lichtTon(g,L);if(an<=.01&&c<253&&c!=245)return g;
if(c>=249&&c<=252){if(an>lh(e)*.92){vec3 f=c==249?vec3(1.,.95,.78):c==250?vec3(.97,.79,.40):vec3(.90,.62,.26);if(lh(e+floor(lichtUhr*1.6+lh(e.yx)*9.))>.93)f*=.8;g=f/s;}}
else if(c==248){float f=lh(e+float(int(lichtUhr*6.)));if(an>.1)g=(f>.6?vec3(.99,.82,.42):f>.25?vec3(.93,.52,.20):vec3(.78,.26,.12))/s;}
else if(c==253||c==254){float f=smoothstep(.12,.8,an)*(c==253?.8:.42);if(f>bay()*.75)g+=vec3(.42,.26,.08)*f/s;}
else if(c==247||c==246){float f=an*(.55+.45*sin(lichtUhr*1.4+lh(floor(ort*3.))*6.3));if(c==247)g=mix(g,vec3(.72,.98,.88)/s,clamp(f*1.3,0.,1.));else if(f>bay())g+=vec3(.05,.30,.24)*f/s;}
else if(c==228)g=mix(g,vec3(.56,.85,.86)/s,an*.9);
else if(c==245){float f=an*step(.45,fract(lichtUhr*.28+lh(floor(ort))));if(f>.05)g=vec3(1.,.96,.78)/s;}
else if(c>=220&&c<=227){int q=(c-220-int(lichtUhr*1.7+lh(floor(ort+.5))*8.))&7;if(an>.25){if(q==0)g=vec3(.72,.98,.88)/s;else if(q==7)g=mix(g,vec3(.33,.60,.58)/s,.75);}}
return g;}` });
// Polarlicht: eigene Schale dicht über der Kugel, zwei wehende Vorhänge um jeden Pol; unten scharf und hell, zum Pol hin Strahlen, oben violett. Rauschbild der Wolken, ganze Zahlen um die Welt: keine Naht
GK.auflage({ name: 'polar', rang: 60, glsl: 'vec3 polar(vec3 g,vec2 ort,float wasser){return g;}', huelle: { hoehe: 1.024, da: k => k.licht.polar() > 0, werte: k => ({ ...k.licht.werte(), polarDa: k.licht.polar() }), glsl: GK.licht.glsl + `
uniform sampler2D wolkenRausch;uniform float lichtUhr,polarDa;
float pr(float a,float b){return textureLod(wolkenRausch,vec2(a,b),0.).r;}
vec4 polarHuelle(vec2 ort,float s,float rand){float d=min(ort.y,300.-ort.y);if(d>74.)return vec4(0.);float dunkel=clamp(1.15-lichtBei().g*2.,0.,1.)*lichtKraft*polarDa;if(dunkel<.12)return vec4(0.);
float a=ort.x/600.,t=lichtUhr,sued=ort.y<150.?0.:.47;vec4 o=vec4(0.);for(int i=0;i<2;i++){float f=float(i),m=54.-f*17.+(pr(a*(2.+f)+t*.0016+sued,.21+f*.3+t*.0009)-.5)*44.+(pr(a*7.-t*.004,.63+sued)-.5)*9.,x=(m-d)/(24.-f*5.);if(x<0.||x>1.)continue;
float st=textureLod(wolkenRausch,vec2(a*(19.+f*4.)+t*.006,.4+f*.2+t*.003),0.).g,weit=smoothstep(.36,.56,pr(a*3.-t*.0022+f*.5,.85+sued)),I=(x<.07?.55+st*.5:pow(1.-x,.8)*smoothstep(.36,.60,st)*1.5)*weit*dunkel*(1.-rand*.5);float b=bay();if(I<=b*.62+.1)continue;bool w=fract(b*8.)>.5;
o=vec4(x<.13?(w?vec3(.557,.753,.80):vec3(.56,.67,.31)):x<.52?(w?vec3(.325,.53,.525):vec3(.33,.525,.267)):x<.7?vec3(.224,.41,.52):vec3(.525,.25,.46),1.);}return o;}` } });

GK.teil('licht', k => {
  const q = new URLSearchParams(ZEILE), zahl = n => { const v = q.get(n); return v == null || v === '' || !isFinite(+v) ? null : +v }, ruhe = q.get('gk50b') === '0', uhr0 = k.uhr || 40;
  let fest = zahl('stunde'), tag = zahl('tag'), std = 12, an = q.get('gk50n') !== '0', da = 1, stufe = -1, z0 = -1, naeh = 1, polarNah = 1;
  { const n = 192, D = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const t = ton((i + .5) / n * 24); D.set([t[0] * 127.5, t[1] * 127.5, t[2] * 127.5, t[3] * 255].map(Math.round), i * 4) } k.kugel.textur('lichtTag', { breite: n, hoehe: 1, daten: D, wdh: true, glatt: true }) }
  { const D = new Uint8Array(1024); FOLGEN.forEach((f, i) => D.set(f, codeVon(i) * 4)); k.kugel.textur('lichtWellen', { breite: 256, hoehe: 1, daten: D }) }
  const NACHTREICH = GK.schalter(54);      // GK54: Auch ohne Auswahl müssen die Reichsfarben nachts zu unterscheiden sein (Vorschlag, Regel 11)
  // GK55 Erster Blick: Ein neues Spiel beginnt nachts. Wer die Karte dieses Spiels zum ersten Mal öffnet, sieht sie bis zum nächsten Morgen (7 Uhr) fast taghell, danach gilt die Nacht wie immer.
  // Die Spieluhr läuft unverändert. Gemerkt wird im Browser (Beginn und Ende in Takten), nichts im Spielstand; geht das nicht, bleibt die erste Nacht einfach hell. Notausschalter ?gk55=0
  const ERST = .12, SCHLUESSEL = 'at3-gk-erstblick'; let erste = null, fuer = ''; const erstblick = () => { const S = root.AT3SPIEL, z = S?.kern?.()?.zustand; if (!GK.schalter(55) || fest != null || tag || !z || k.o.rahmen || root.AT3VB?.ansicht !== 'welt' || !S.karte?.()?.gk?.()?.sicht) return false;
    const w = S.wahl?.() || {}, name = w.seed + '|' + w.name, t = z.tick | 0; if (fuer !== name || t < erste[0]) { let M = {}; try { M = JSON.parse(localStorage.getItem(SCHLUESSEL)) || {} } catch { } erste = M[name]; if (!Array.isArray(erste) || t < erste[0]) { const h = t % 12000 / 500, d = t - t % 12000; erste = [t, h < 7 ? d + 3500 : h > 18 ? d + 15500 : t]; delete M[name]; M[name] = erste; const N = Object.keys(M); if (N.length > 20) delete M[N[0]]; try { localStorage.setItem(SCHLUESSEL, JSON.stringify(M)) } catch { } } if (t < erste[1] && fuer !== name) da = Math.min(da, ERST); fuer = name }
    return t < erste[1] };
  // Spieluhr: 12.000 Takte = ein Tag (wie ludus/gebaeude.js). Ohne Spiel gilt Mittag, damit Prüfbilder und Tests hell bleiben
  const spieluhr = t => { if (fest != null) return fest; if (tag) return (8 + t / 1000 / tag * 24) % 24; const s = root.AT3SPIEL?.kern?.()?.zustand; return s ? (s.tick | 0) % 12000 / 500 : 12 };
  // NK16: frei() = dieselben Werte ohne die Abschwächung zum Spielfeld hin; nah/zeichen.js setzt es ein, sobald die neue Nahansicht malt, denn dort ist 1/8 nicht mehr immer hell
  const wert = v => ({ lichtStd: std, lichtKraft: v, lichtBreit: 2.6, lichtUhr: ruhe ? uhr0 : k.uhr });
  return { ton, werte: () => wert(da * naeh), frei: () => wert(k.nah?.da?.() ? da : da * naeh), stunde: h => { if (h !== undefined) { fest = h; k.neu = true } return std }, nacht: v => { if (v !== undefined) { an = !!v; k.neu = true } return an },
    polar: () => std > 8.5 && std < 16 || !k.sparen.wolken() ? 0 : da * polarNah,
    bild(t, dt) { std = spieluhr(t);
      // Zum Spielfeld hin (1/64 bis 1/16) wird die Nacht schwächer, weil 1/8 immer hell ist: kein Sprung bei der Übergabe
      const z = k.lage.k.z; if (z !== z0) { z0 = z; const s = Math.log2(z / k.lage.rast[0]); naeh = 1 - GK.weich(5, 9, s); polarNah = 1 - GK.weich(2.6, 3.8, s) }
      // Kartenbrille oder Auswahl: Lesen geht vor, die Nacht tritt zurück
      let soll = !an ? 0 : k.gewaehlt || k.linsen?.an?.() ? .45 : NACHTREICH && k.reiche?.an?.() ? .68 : 1; if (soll > ERST && erstblick()) soll = ERST; if (da !== soll) { da = Math.abs(soll - da) < .05 ? soll : da + Math.sign(soll - da) * dt / 500; k.neu = true }
      const s = Math.floor(std * 10); if (s !== stufe) { stufe = s; if (k.still && !(std > 9.2 && std < 16.4)) k.neu = true } } } });
})(typeof self !== 'undefined' ? self : globalThis);
