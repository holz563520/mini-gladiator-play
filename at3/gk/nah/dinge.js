// WAS DIE DATEI TUT: Schicht aller bewegten Dinge der neuen Nahansicht (Phase NK, NK6, NAHANSICHT_FAHRPLAN.md). Hauptkern, nur mit ?nk=1 geladen. Alle Bilder liegen auf einer gemeinsamen Tafel (8 MB), alle Dinge samt Schatten gehen in einem Zeichenaufruf hinaus,
// ein zweiter aus demselben Puffer malt davor die gepunkteten Umrisse dort, wo etwas davorsteht. Verdeckt wird über den Tiefenspeicher, den bild.js mit den Tiefenbildern der Kacheln füllt: Wessen Fuß weiter vorn steht, der liegt oben, Baum, Haus oder Figur.
// k.dinge.quelle(name, { liste(sicht, t) → [Ding], tipp(d) → bool, rang (höher = zuerst, wenn es zu viele sind), hoechst }) · quelle(name, null) meldet ab. sicht: { u, v, lz, z, ox, oy, b, h, st } von bild.js
//   Ding = { id, bild (Canvas, ImageBitmap), sx, sy, sw, sh Ausschnitt, x, y Fuß in Feldern der Welt, ax, ay Fuß im Ausschnitt, m Punkte von 1× je Bildpunkt (1, für 2×-Blätter .5, für 4×-Blätter .25), umriss 1 = gepunktet, wenn verdeckt, dazu dunkler Rand und Schatten }
//   freiwillig: schatten = Breite in Punkten von 1× (0 = keiner) · rand 0 = ohne dunklen Rand · leuchtet 1 = ohne Nacht und ohne Farbtafel · zu 1 = gehört zum Ding davor (Last in der Hand): zählt nicht mit, nicht antippbar
// k.dinge.bei(px, py, finger) → d | null: CSS-Punkte auf der Karte. Direkt getroffen gewinnt das vorderste, sonst das nächste im Umkreis (finger = Zahl, true = 24, sonst 6). d trägt dazu quelle, bx, by, bw, bh · tipp(px, py, finger) ruft gleich die Quelle
// k.dinge.vergiss(bild): Inhalt des Bilds hat sich geändert, im nächsten Bild steht der neue. Ein neues Canvas braucht das nicht. · an() Schicht benutzen? (sonst malt der alte Zeichner) · schalte(an) für Tests · werte() Messung
// Bewegt sich etwas, setzt die Quelle k.neu = true. Höchstens 120 Dinge je Bild. Notausschalter ?nk6=0. Besitzer: NK6, danach fest.
GK.teil('dinge', K => {
  const Q = new Map(), LICHT = new Map(), HOECHST = 120, N = 16, FELD = new Float32Array(N * HOECHST * 3), WU = 614400 * 32, TB = 2048, TH = 2048, GANZ = 16384;
  let quellen = [], gl = null, P = null, vao = null, puffer = null, tex = null, an = !/[?&]nk6=0(?!\d)/.test(globalThis.location?.search || ''), orte = new WeakMap(), regal = [], unten = 0, stand = 0, gemalt = [], voll = false;
  const M = { ms: [], dinge: 0, max: 0, aufrufe: 0, hoch: 0, geleert: 0, fehlt: 0 };

  // C = Fuß u, v ab Anker, Fuß gegen die Bildmitte (Tiefe), Art (0 Ding, 1 leuchtet, 2 Schatten) · E = Rand waagrecht und senkrecht in Bildpunkten der Tafel, Punkte von 1× je Bildpunkt, Umriss
  const VERT = `#version 300 es
layout(location=0) in vec2 p;layout(location=1) in vec4 A;layout(location=2) in vec4 R;layout(location=3) in vec4 C;layout(location=4) in vec4 E;uniform vec2 gross;uniform float umriss;out vec2 x;flat out vec4 r,o,y;flat out float nr;
void main(){vec2 q=A.xy+p*A.zw;gl_Position=umriss>.5&&E.w<.5?vec4(2.,2.,2.,1.):vec4(q.x/gross.x*2.-1.,1.-q.y/gross.y*2.,0.,1.);x=p*(R.zw+2.*E.xy)-E.xy;r=R;o=C;y=E;nr=float(gl_InstanceID);}`;
  // Licht der Stunde wie in bild.js (stunde): Farbton, Laternen und Feuer, Punktraster
  const FRAG = `#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
in vec2 x;flat in vec4 r,o,y;flat in float nr;uniform sampler2D tafel;uniform sampler3D pal;uniform float umriss,da,nah,T;uniform vec4 ton;uniform vec4 licht[6];uniform float lichtH[6];out vec4 c;
float bay(){ivec2 q=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}
float ha(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){p+=311.;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}
vec3 stunde(vec3 g,vec2 fuss,float hoch){vec3 k=ton.rgb;k.b=mix(k.b,k.g,.62-.34*nah);k+=max(vec3(0.),1.-k)*vec3(.17,.20,.23)*nah;if(abs(k.r-1.)+abs(k.g-1.)+abs(k.b-1.)>.004)g=mix(g,vec3(dot(g,vec3(.3,.55,.15))),clamp(1.-k.g,0.,1.)*.36)*k+(bay()-.5)*.075*clamp(1.-k.b*k.g,0.,1.);
if(ton.a>.02){float s=0.;for(int i=0;i<6;i++){vec4 l=licht[i];if(l.w<=0.)continue;vec2 d=fuss-l.xy;d.y*=1.9;float e=(dot(d,d)+pow(max(0.,hoch-lichtH[i])*.9,2.))/(l.z*l.z);if(e<1.)s+=l.w*(1.-e)*(1.-e)*(.9+.2*vn(vec2(T*5.,float(i)*9.)));}s=floor(min(s*ton.a,1.25)*6.+bay()*.9)/6.;g+=g*vec3(1.9,1.25,.55)*s+vec3(.10,.055,.012)*s;}return g;}
vec4 an(ivec2 e){return e.x<0||e.y<0||e.x>=int(r.z)||e.y>=int(r.w)?vec4(0.):texelFetch(tafel,ivec2(r.xy)+e,0);}
bool leer(ivec2 e){return an(e).a<.5;}
void main(){if(da<bay())discard;
if(o.w>1.5){vec2 q=x/r.zw*2.-1.;if(dot(q,q)>1.)discard;c=vec4(.05,.04,.06,.42);gl_FragDepth=.9944+nr*2e-6;return;}   // Schatten: nur auf dem Boden (.995), jeder Punkt höchstens einmal
ivec2 e=ivec2(floor(x));vec4 f=an(e);gl_FragDepth=clamp(.5-o.z/60000.,0.,.99);
if(umriss>.5){if(f.a<.5)discard;ivec2 s=ivec2(gl_FragCoord.xy);if(((s.x+s.y)&1)==1)discard;if(y.x>0.&&((s.x+s.y*2)&3)!=0&&!(leer(e+ivec2(1,0))||leer(e-ivec2(1,0))||leer(e+ivec2(0,1))||leer(e-ivec2(0,1))))discard;c=vec4(.96,.90,.74,1.);return;}
vec3 g=f.rgb;if(f.a<.5){if(y.x<=0.||leer(e+ivec2(1,0))&&leer(e-ivec2(1,0))&&leer(e+ivec2(0,1))&&leer(e-ivec2(0,1)))discard;g=vec3(.11,.07,.05);}
if(o.w<.5){if(ton.a>.02||ton.g<.999||abs(ton.r-1.)>.002)g=stunde(g,o.xy,max(0.,(r.w-x.y)*y.z));g=texture(pal,clamp(g,0.,1.)).rgb;}c=vec4(g,1.);}`;

  // Neu auf der Grafikkarte: beim ersten Hineinzoomen und nach einem Kontextverlust (bild.js ruft neu()). Die Bilder kommen beim nächsten Malen von selbst wieder auf die Tafel
  const neu = g => { gl = g; const s = (t, q) => { const o = gl.createShader(t); gl.shaderSource(o, q); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error('Dinge: ' + gl.getShaderInfoLog(o)); return o }, p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('Dinge: ' + gl.getProgramInfoLog(p));
    gl.useProgram(p); const u = {}; for (const n of ['gross', 'umriss', 'da', 'nah', 'T', 'ton', 'licht', 'lichtH']) u[n] = gl.getUniformLocation(p, n); gl.uniform1i(gl.getUniformLocation(p, 'tafel'), 0); gl.uniform1i(gl.getUniformLocation(p, 'pal'), 1); P = { p, u };
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    puffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferData(gl.ARRAY_BUFFER, FELD.byteLength, gl.DYNAMIC_DRAW); for (let i = 1; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, N * 4, (i - 1) * 16); gl.vertexAttribDivisor(i, 1) }
    // Einheit 0 gehört je Zeichenaufruf dem, der gerade malt (kugel.js bindet seine Kacheln dort jedes Mal neu); 14 und 15 sind Kachel und Tiefe
    tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB5_A1, TB, TH); leeren(); gl.bindVertexArray(null) };
  const leeren = () => { orte = new WeakMap(); regal = []; unten = 0; stand++ };

  // ── Tafel ── 16 Bit je Punkt: doppelter Platz bei 8 MB. Der Shader holt danach die Farbe aus der festen Farbtafel (32 Stufen je Kanal), 61 der 64 Farben kommen genau zurück, drei dunkle Brauntöne um einen Hauch versetzt
  // Kleine Blätter kommen zeilenweise (eine Richtung, alle Schritte), große nur mit dem gebrauchten Ausschnitt. Reihen gleicher Höhe; ist kein Platz mehr, wird die Tafel leer gemacht und das Sichtbare neu geladen
  const platz = (w, h) => { let r = regal.find(r => r.h >= h && r.h <= h * 1.25 + 2 && r.x + w <= TB); if (!r) { if (unten + h > TH || w > TB) return null; r = { x: 0, y: unten, h }; unten += h; regal.push(r) } const o = { x: r.x, y: r.y }; r.x += w; return o };
  const laden = (bild, s) => { gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, s.sx); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, s.sy); gl.texSubImage2D(gl.TEXTURE_2D, 0, s.x, s.y, s.w, s.h, gl.RGBA, gl.UNSIGNED_BYTE, bild); s.alt = false; M.hoch++ };
  const stelle = d => { const b = d.bild, bw = b.width, zeile = bw <= TB && bw * d.sh <= GANZ, key = zeile ? d.sy : (d.sx + 1) * 65536 + d.sy; let m = orte.get(b); if (!m) orte.set(b, m = new Map()); let s = m.get(key);
    if (s && s.alt && (s.w !== (zeile ? bw : d.sw) || s.h !== d.sh)) { m.delete(key); s = null } if (!s) { const w = zeile ? bw : d.sw, o = platz(w, d.sh); if (!o) return null; m.set(key, s = { x: o.x, y: o.y, w, h: d.sh, sx: zeile ? 0 : d.sx, sy: d.sy, alt: true }) } if (s.alt) laden(b, s); return s };

  // ── Je Bild ──
  const sammeln = (S, t) => { const cx = (S.u / 32 + S.v / 16) / 2, L = []; let zahl = 0; M.fehlt = 0;
    for (const [name, q] of quellen) { let n = 0, davor = false; const G = q.hoechst ?? HOECHST; for (const d of q.liste(S, t) || []) { if (d.zu) { if (davor && L.length < HOECHST * 2) { d.quelle = name; lege(d, S, cx); L.push(d) } continue } davor = false; if (!d.bild || !lege(d, S, cx)) continue; if (n >= G || zahl >= HOECHST) { M.fehlt++; continue } n++; zahl++; davor = true; d.quelle = name; d.nr = zahl; L.push(d) } }
    M.dinge = zahl; for (let i = 0; i < L.length; i++) L[i].ord = i; return L.sort((a, b) => a.fv - b.fv || a.ord - b.ord) };
  // Lage auf dem Schirm in ganzen Punkten, genau wie der alte Zeichner: Ecke gerundet, mindestens ein Punkt. Unter der Naht der Welt gilt die nähere Umrundung
  const lege = (d, S, cx) => { const x = d.x + Math.round((cx - d.x) / 614400) * 614400, k = d.m * S.z; d.fu = (x - d.y) * 32; d.fv = (x + d.y) * 16; d.k = k; d.bw = Math.max(1, Math.round(d.sw * k)); d.bh = Math.max(1, Math.round(d.sh * k)); d.bx = Math.round((d.fu - S.u) * S.z + S.ox - d.ax * k); d.by = Math.round((d.fv - S.v) * S.z + S.oy - d.ay * k); return d.bx < S.b + 2 && d.by < S.h + 2 && d.bx + d.bw > -2 && d.by + d.bh > -2 };
  const fuelle = (L, S) => { const a = S.anker, z = S.z; let n = 0;
    if (z > .17) for (const d of L) { const w = d.schatten ?? (d.umriss ? Math.min(20, d.sw * d.m * .8) : 0); if (!w || d.zu) continue; const W = Math.max(2, Math.round(w * z)), H = Math.max(1, Math.round(w * z * .42)); FELD.set([Math.round((d.fu - S.u) * z + S.ox - W / 2), Math.round((d.fv - S.v) * z + S.oy - H / 2), W, H, 0, 0, W, H, 0, 0, 0, 2, 0, 0, 0, 0], n++ * N) }
    for (const d of L) { const s = stelle(d); if (!s) return -1; const r = (d.rand ?? d.umriss) && d.k >= .6 ? Math.max(1, Math.round(d.k)) : 0, i = n++ * N; FELD[i] = d.bx - r; FELD[i + 1] = d.by - r; FELD[i + 2] = d.bw + 2 * r; FELD[i + 3] = d.bh + 2 * r; FELD[i + 4] = s.x + d.sx - s.sx; FELD[i + 5] = s.y + d.sy - s.sy; FELD[i + 6] = d.sw; FELD[i + 7] = d.sh; let u = d.fu - a[0]; const um = Math.round(u / WU); u -= um * WU; FELD[i + 8] = u; FELD[i + 9] = d.fv - a[1] - um * WU / 2; FELD[i + 10] = d.fv - S.v; FELD[i + 11] = d.leuchtet ? 1 : 0; FELD[i + 12] = r * d.sw / d.bw; FELD[i + 13] = r * d.sh / d.bh; FELD[i + 14] = d.m; FELD[i + 15] = d.umriss ? 1 : 0 }
    return n };
  const malen = (g, S, t) => { if (!an || !Q.size) { gemalt = []; return 0 } if (g !== gl || !P) neu(g); const t0 = performance.now(), L = sammeln(S, t); gemalt = L; M.aufrufe = 0; if (!L.length) { merke(t0); return 0 }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    let n = fuelle(L, S); if (n < 0) { leeren(); M.geleert++; n = fuelle(L, S); while (n < 0 && L.length) { L.length = L.length * .7 | 0; leeren(); n = fuelle(L, S); if (!voll) { voll = true; console.warn('Dinge: Tafel zu klein') } } } gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
    const h = K.licht?.stunde?.() ?? 12, k0 = K.licht?.werte?.().lichtKraft ?? 0, tn = K.licht?.ton ? K.licht.ton(h) : [1, 1, 1, 0], LA = new Float32Array(24), LH = new Float32Array(6), u = P.u, a = S.anker;
    if (tn[3] * k0 > .02) [].concat(...LICHT.values()).map(l => { const n = Math.round((l[0] - a[0]) / WU); return [l[0] - a[0] - n * WU, l[1] - a[1] - n * WU / 2, ...l.slice(2)] }).sort((p, q) => Math.hypot(p[0] + a[0] - S.u, p[1] + a[1] - S.v) - Math.hypot(q[0] + a[0] - S.u, q[1] + a[1] - S.v)).slice(0, 6).forEach((l, i) => { LA.set([l[0], l[1], l[3], l[4]], i * 4); LH[i] = l[2] });
    gl.useProgram(P.p); gl.uniform2f(u.gross, S.b, S.h); gl.uniform1f(u.da, S.da); gl.uniform1f(u.nah, GK.weich(-3, 0, S.lz)); gl.uniform1f(u.T, K.uhr); gl.uniform4f(u.ton, 1 + (tn[0] - 1) * k0, 1 + (tn[1] - 1) * k0, 1 + (tn[2] - 1) * k0, tn[3] * k0); gl.uniform4fv(u.licht, LA); gl.uniform1fv(u.lichtH, LH);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, FELD, 0, n * N);
    // Zuerst die Umrisse, solange nur Kacheln im Tiefenspeicher stehen: Wer hinter einem anderen Mann geht, ist einfach verdeckt, nur Baum und Haus machen ihn zum Umriss
    gl.enable(gl.DEPTH_TEST); if (L.some(d => d.umriss)) { gl.depthMask(false); gl.depthFunc(gl.GREATER); gl.uniform1f(u.umriss, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); M.aufrufe++ }
    gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.uniform1f(u.umriss, 0); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ZERO); M.aufrufe++; merke(t0); return n };
  const merke = t0 => { M.max = Math.max(M.max, M.dinge); M.ms.push(performance.now() - t0); if (M.ms.length > 2000) M.ms.shift() };

  // ── Antippen ──
  const bei = (px, py, finger) => { const R = typeof finger === 'number' ? finger : finger ? 24 : 6; let b = null, nah = R * R, direkt = false; for (const d of gemalt) { if (d.zu) continue; const dx = Math.max(d.bx - px, 0, px - d.bx - d.bw), dy = Math.max(d.by - py, 0, py - d.by - d.bh), e = dx * dx + dy * dy; if (!e) { b = d; direkt = true } else if (!direkt && e <= nah) { nah = e; b = d } } return b };      // gemalt ist von hinten nach vorn sortiert
  K?.o.nahkern?.hoere(d => { if (d.art === 'nahlicht') LICHT.set(d.name, d.liste) }); let L0 = null;
  return { quelle: (name, q) => { q ? Q.set(name, q) : Q.delete(name); quellen = [...Q].sort((a, b) => (b[1].rang || 0) - (a[1].rang || 0)); K.neu = true }, quellen: () => [...Q.keys()], bei, tipp: (px, py, finger) => { const d = bei(px, py, finger); return !!d && Q.get(d.quelle)?.tipp?.(d) !== false }, vergiss: b => { orte.get(b)?.forEach(s => { s.alt = true }); K.neu = true }, malen, neu,
    an: () => an, schalte: w => { an = !!w; K.neu = true }, gemalt: () => gemalt, werte: () => ({ ...M, tafelMB: tex ? TB * TH * 2 / 1048576 : 0, stand }), mess: M,
    // Lichter, die der Hauptkern selbst anmeldet (k.nah.licht), gelten auch für die Dinge
    bild() { if (L0 || !K.nah?.licht) return; L0 = K.nah.licht; K.nah.licht = (name, L) => { L ? LICHT.set(name, L) : LICHT.delete(name); L0(name, L) } } } });
