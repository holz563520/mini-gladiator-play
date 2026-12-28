// WAS DIE DATEI TUT: Zeichner der Globuskarte (Phase GK, GK1, WebGL2): Jede Kachel ist ein Netz, dessen Punkte im Vertex-Shader zwischen Kugel und Ebene überblendet und dann in die Schräge gedreht werden.
// Dazu Himmel, Polkappen in Polarlage, Kachelspeicher, Hochladen (höchstens 2 Kacheln je Bild, in Bewegung 1), Ersatzbilder, Auflagen (GK.auflage: Reiche, Licht, Wolken), feste Farbtafel als letzter Schritt, Kontextverlust.
// Nie eine Lücke: Fehlt eine Kachel, liegt darunter der passende Ausschnitt der nächstgröberen (oder die vier feineren), ganz am Anfang das Erdraster in Zonenfarben. Gemalt wird jede Stelle nur einmal, nicht in allen Stufen.
// Schnittstelle: textur(name, {breite, hoehe, daten, art, wdh, glatt}) füllt einen Sampler einer Auflage · farbtafel(lut) · malen(t) · fertig() (alles Sichtbare steht scharf) · verloren()
//   Im Shader einer Auflage gibt es: px (Erdzellen je Kartenpunkt), mo (0 Kugel … 1 Ebene), al, bay() (Punktraster), amBild(vec2 d) = d Kartenpunkte auf dem Bildschirm (rechts, unten) in Erdzellen, auch in der Schräge.
// Ausfall: ohne WebGL2 wirft GK.starten einen Fehler; geht der Grafikkontext verloren, baut sich alles von selbst neu auf, nach 4 s ohne Grafik ruft die Karte o.ausfall(grund) (GK5: alte Karte einspringen lassen).
// Hauptkern: nur Zeichenbefehle. Notausschalter ?gk1p=0 (Polkappen). NK2a: k.nah (nur mit GK.nk) zeichnet auf derselben Fläche weiter hinein. Besitzer: GK1, später GK51.
GK.teil('kugel', K => {
  const { GW, GH, KACHEL, PIX, kl } = GK, L = K.lage, RAD = L.RAD, gl = K.cv.getContext('webgl2', { antialias: false });
  if (!gl) { for (const w of K.kerne.alle) w.terminate(); K.tot = true; throw new Error('GK: kein WebGL2, die alte Karte muss einspringen') }
  const NZ = 32, SPEICHER = 48 * 1048576, KOSTEN = KACHEL * KACHEL * 4 * 1.334, HOECHST = () => Math.floor(Math.min(SPEICHER, Math.max(24 * 1048576, 72 * 1048576 - (K.nah?.bytes?.() || 0))) / KOSTEN), M = K.kerne, T = new Map(), KAPPEN = !/[?&]gk1p=0\b/.test(location.search), RADG = RAD.toFixed(8), HOCH = K.mp.length - 1;
  // r = Lage gegen die Kamera und Größe (Erdzellen, im Hauptkern gerechnet: genau auch in 1/16), wo = Lage in der Welt, q = Ausschnitt der Textur, D = Drehung in die Schräge
  const VERTEX = `#version 300 es
in vec2 p;uniform vec4 r,q;uniform vec2 wo,s,mi,pol;uniform vec4 D;uniform float z,mo,sch;out vec2 u;out vec3 n;out vec2 wl;
void main(){u=q.xy+p*q.zw;wl=wo+p*r.zw;vec2 e=r.xy+p*r.zw;float l=e.x/${RADG},b=(150.-wl.y)/${RADG};
vec3 k=vec3(cos(b)*sin(l),sin(b),cos(b)*cos(l));n=vec3(k.x,k.y*pol.y-k.z*pol.x,k.y*pol.x+k.z*pol.y);
vec2 f=mix(vec2(n.x,-n.y)*sch*${RADG},e,mo)*z;f=vec2(dot(D.xy,f),dot(D.zw,f))+mi;gl_Position=vec4(f.x/s.x,-f.y/s.y,0.,1.);}`;
  const VOLL = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p*2.-1.,0.,1.);}`;
  const KOPF = `#version 300 es
precision highp float;precision highp int;precision highp usampler2D;in vec2 u;in vec3 n;in vec2 wl;uniform sampler2D t;uniform highp sampler3D pal;uniform float px,mo,al;uniform vec4 Di;out vec4 c;
float bay(){ivec2 q=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}
vec2 amBild(vec2 d){return vec2(dot(Di.xy,d),dot(Di.zw,d))*px;}
`, LICHT = `if(mo<1.&&n.z<0.)discard;vec3 w=normalize(n);float d=clamp(dot(w,normalize(vec3(-.45,.5,.75))),0.,1.);float s=mix(.5+.62*d,1.,mo);float rand=pow(1.-clamp(w.z,0.,1.),3.)*(1.-mo);`;
  // Polkappe: Im Kachelbild ist jede Zeile gleich breit, auf der Kugel laufen die Zeilen am Pol zusammen: Alles würde zu Strahlen. Darum gilt dort eine eigene Karte in Polarlage (Eis, Land, Schelf aus dem Erdraster),
  // Rand und Oberfläche kommen aus Rauschen in derselben Lage. kapR = Halbmesser in Erdzellen, wird beim Hineinzoomen kleiner (Orte bleiben sichtbar).
  const KAPPE = `
uniform sampler2D kappen;uniform float kapR;
float kh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float kn(vec2 p){p+=97.;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+1.),f.x),f.y);}
vec3 kap(vec2 p,float s){return textureLod(kappen,vec2((clamp(p.x/84.+.5,.01,.99)+s)*.5,p.y/84.+.5),0.).rgb;}
bool kappe(inout vec3 g,inout float wasser){float s=wl.y<150.?0.:1.,d=s>.5?300.-wl.y:wl.y;if(d>kapR+5.)return false;float a=wl.x*.010471976;vec2 p=d*vec2(cos(a),sin(a));if(d>kapR+(kn(p*.45+9.)-.5)*9.)return false;
float f=smoothstep(.3,.1,px);vec2 v=(vec2(kn(p*.3),kn(p*.3+31.))-.5)*4.+(vec2(kn(p),kn(p+57.))-.5)*1.7+(vec2(kn(p*3.),kn(p*3.+83.))-.5)*.7*f;
vec3 k=kap(p+v,s);float eis=k.r,land=k.g,meer=1.-eis-land,b=bay();float o=kn(p*.7+5.),fein=kn(p*vec2(2.6,5.2)+3.);
if(eis>.34&&eis>=land){wasser=0.;g=vec3(.9,.935,.94);if(o+fein*.5>.86)g=vec3(1.);else if(o+fein*.35<.42)g=vec3(.77,.863,.863);
float r=abs(kn(p*.55+vec2(kn(p*1.7)*.8))-.5),r2=abs(kn(p*1.3+41.)-.5);if(r<.028)g=vec3(.525,.71,.74);else if(r2<.03&&fein>.5)g=vec3(.725,.8,.84);if(eis<.44)g=vec3(.56,.66,.72);}
else if(land>.3){wasser=0.;float q=o*.6+fein*.4;g=q>.62?vec3(.64,.56,.37):q>.42?vec3(.52,.48,.34):vec3(.435,.5,.29);if(eis>.2&&b<.6)g=vec3(.9,.935,.94);}
else{wasser=1.;float n=eis+land+k.b*.35;g=n>.3?vec3(.157,.349,.478):n>.13+b*.05?vec3(.114,.271,.376):vec3(.086,.196,.29);
if(eis>.07&&kn(p*1.5+71.)+eis*.55>.86)g=vec3(.9,.935,.94);}
return true;}`;
  const alle = GK.auflagen.slice(), S = (t, q) => { const s = gl.createShader(t); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error('GK Shader: ' + gl.getShaderInfoLog(s)); return s };
  // Ein Programm mit allen Werten als u.<name>(…); Sampler bekommen feste Plätze (0 Kachel, 1 Farbtafel, ab 2 die Auflagen)
  const einheit = new Map([['t', 0], ['pal', 1]]), platz = n => { if (!einheit.has(n)) einheit.set(n, einheit.size); return einheit.get(n) };
  const programm = (vert, frag) => { const p = gl.createProgram(); gl.attachShader(p, S(gl.VERTEX_SHADER, vert)); gl.attachShader(p, S(gl.FRAGMENT_SHADER, frag)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('GK Shader: ' + gl.getProgramInfoLog(p)); gl.useProgram(p); const u = {};
    for (let i = 0; i < (gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0); i++) { const { name, type } = gl.getActiveUniform(p, i), l = gl.getUniformLocation(p, name);
      if ([gl.SAMPLER_2D, gl.SAMPLER_3D, gl.UNSIGNED_INT_SAMPLER_2D].includes(type)) gl.uniform1i(l, platz(name)); else u[name] = type === gl.FLOAT ? v => gl.uniform1f(l, v) : type === gl.FLOAT_VEC2 ? v => gl.uniform2f(l, ...v) : type === gl.FLOAT_VEC4 ? v => gl.uniform4f(l, ...v) : type === gl.UNSIGNED_INT ? v => gl.uniform1ui(l, v) : v => gl.uniform1i(l, v) } return { p, u } };
  let boden, himmel, huellen, idxN = 0;
  const ART = { rgba8: [gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE], rgba16ui: [gl.RGBA16UI, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT] }, eigene = new Map();       // eigene: Inhalt bleibt gemerkt, damit er nach einem Kontextverlust wieder da ist
  const lade = (name, e) => { const [i, f, y] = ART[e.art || 'rgba8'], w = e.wdh ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.activeTexture(gl.TEXTURE0 + platz(name)); e.tex ||= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, e.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, i, e.breite, e.hoehe, 0, f, y, e.daten);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, e.glatt ? gl.LINEAR : gl.NEAREST); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, w); gl.activeTexture(gl.TEXTURE0); K.neu = true };
  const textur = (name, e) => { e = { ...e, tex: eigene.get(name)?.tex }; eigene.set(name, e); if (!weg) lade(name, e) };
  let lut = null, ganz = false, weg = false, wegUhr = 0, erdbild = null;
  const palette = () => { const P = new Uint8Array(32768 * 4); for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) { const c = lut[r << 10 | g << 5 | b]; P.set([c >> 16 & 255, c >> 8 & 255, c & 255, 255], (b * 1024 + g * 32 + r) * 4) }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA, 32, 32, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, P); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, f, gl.NEAREST); for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, f, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0) };
  const farbtafel = l => { if (lut) return; lut = l; if (!weg) palette() };
  const aufbau = () => {
    boden = programm(VERTEX, KOPF + KAPPE + alle.map(a => a.glsl).join('\n') + `
void main(){${LICHT}if(al<bay())discard;vec4 f=texture(t,u);float wasser=f.a<.75?1.:0.;vec3 g=f.rgb;if(mo<1.&&kapR>0.)kappe(g,wasser);${alle.map(a => `g=${a.name}(g,wl,wasser);`).join('')}
g*=s;g=mix(g,vec3(.42,.68,.92),rand*.6);g+=(bay()-.5)*.07*(1.-mo);c=vec4(texture(pal,clamp(g,0.,1.)).rgb,1.);}`);
    huellen = alle.filter(a => a.huelle).map(a => ({ a, h: a.huelle, ...programm(VERTEX, KOPF + a.huelle.glsl + `
void main(){${LICHT}vec4 h=${a.name}Huelle(wl,s,rand);if(h.a<=0.)discard;c=vec4(texture(pal,clamp(h.rgb,0.,1.)).rgb,1.);}`) }));
    // Himmel: gepunktete Lufthülle, auf der Lichtseite heller, dahinter Sterne, die beim Drehen mitwandern (Muster schließt sich nach einer Umdrehung ohne Sprung). funkel = Uhr aus himmel.js, 0 = ruhige Sterne wie immer
    himmel = programm(VOLL, `#version 300 es
precision highp float;uniform vec2 mitte,dreh;uniform float rad,funkel;out vec4 c;
float bay(){ivec2 q=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec2 e=floor(gl_FragCoord.xy),p=gl_FragCoord.xy-mitte;float d=length(p)-rad,b=bay();c=vec4(.027,.051,.086,1.);
vec2 q=e+floor(dreh),z=floor(q/24.);z=vec2(mod(z.x,30.),z.y+50.);float a=h(z);if(a>.45){vec2 o=mod(q,24.)-floor(vec2(h(z+7.),h(z+13.))*22.)-1.;float r=abs(o.x)+abs(o.y);if(r<.5)c.rgb=a>.86?vec3(.99,.965,.86):a>.7?vec3(.56,.66,.72):vec3(.34,.376,.416);else if(a>.965&&r<1.5)c.rgb=vec3(.34,.376,.416);
if(funkel>0.&&r<1.5&&h(z+31.)<.083){float w=fract(funkel*(.09+.13*h(z+43.))+h(z+57.));bool hell=w<.09;if(r<.5)c.rgb=hell?vec3(.99,.965,.86):w<.5?vec3(.56,.66,.72):vec3(.34,.376,.416);else c.rgb=hell&&h(z+71.)<.4?vec3(.34,.376,.416):vec3(.027,.051,.086);}}
float l=.62+.38*dot(normalize(p),vec2(-.67,.74)),g=exp(-max(d,0.)/(3.+rad*.028))*l;if(g>.62+b*.3)c.rgb=vec3(.325,.565,.66);else if(g>.3+b*.32)c.rgb=vec3(.157,.349,.478);else if(g>.05+b*.25)c.rgb=vec3(.086,.196,.29);}`);
    const ecken = [], idx = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NZ; i++) ecken.push(i / NZ, j / NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NZ; i++) { const a = j * (NZ + 1) + i; idx.push(a, a + 1, a + NZ + 1, a + 1, a + NZ + 2, a + NZ + 1) } idxN = idx.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ecken), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    if (lut) palette(); for (const [n, e] of eigene) { e.tex = null; lade(n, e) } if (erdbild) erdbild.tex = null; K.himmel?.neu?.(); K.nah?.neu?.() };
  const netz = () => gl.drawElements(gl.TRIANGLES, idxN, gl.UNSIGNED_SHORT, 0);

  // Erdraster als erstes Ersatzbild (Zonenfarben) und die beiden Polkarten: einmal je Welt, wenige Millisekunden
  const FARBE = [[22, 50, 74], [230, 238, 240], [214, 222, 222], [139, 133, 110], [63, 86, 53], [84, 120, 64], [134, 140, 70], [163, 143, 94], [150, 140, 72], [217, 183, 122], [183, 164, 92], [47, 84, 44], [82, 98, 60], [64, 92, 60], [122, 112, 96]];
  const erdeLesen = () => { const D = new Uint8Array(GW * GH * 4), nass = b => b < 2 || b === 11; for (let i = 0; i < GK.N; i++) { const b = K.bio[i], w = nass(b), f = w ? (b === 1 ? [40, 89, 122] : b === 11 ? [55, 113, 145] : FARBE[0]) : FARBE[K.zonen[i]] || FARBE[6]; D[i * 4] = f[0]; D[i * 4 + 1] = f[1]; D[i * 4 + 2] = f[2]; D[i * 4 + 3] = w ? 128 : 255 } erdbild = { daten: D, tex: null };
    if (!KAPPEN) return; const n = 112, P = new Uint8Array(n * 2 * n * 4); for (let s = 0; s < 2; s++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let e = 0, l = 0, f = 0; for (let j = 0; j < 9; j++) { const X = ((x + .5) / n - .5) * 84 + (j % 3 - 1) * .9, Y = ((y + .5) / n - .5) * 84 + ((j / 3 | 0) - 1) * .9, d = Math.min(149, Math.hypot(X, Y)) | 0, i = (s ? 299 - d : d) * GW + Math.floor(GK.um(Math.atan2(Y, X) * RAD)), b = K.bio[i], z = K.zonen[i]; if (nass(b)) f += b === 1 ? 1 : 0; else if (z === 1 || z === 2) e++; else l++ }
      const o = (y * n * 2 + s * n + x) * 4; P[o] = e * 28.3; P[o + 1] = l * 28.3; P[o + 2] = f * 28.3; P[o + 3] = 255 } textur('kappen', { breite: n * 2, hoehe: n, daten: P, glatt: true }) };
  const erdTextur = () => { if (!erdbild.tex) { erdbild.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, erdbild.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, erdbild.daten); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST) } return erdbild.tex };

  // Was ist im Bild? Von der gröbsten Stufe abwärts geviertelt und jede Kachel mit derselben Rechnung wie im Shader geprüft: nichts auf der Rückseite, nichts neben dem Bild. Mitte zuerst.
  const nSt = st => KACHEL / K.mp[st];
  const imBild = (A, x, y, n) => { const g = n >= 25 ? 4 : 2, tief = A.m < 1 ? -n / RAD / 8 : -1; const dx = GK.um(x + n / 2 - A.x + 300) - 300 - n / 2; let a = 1e9, b = 1e9, c = -1e9, d = -1e9, vorn = false; for (let j = 0; j <= g; j++) for (let i = 0; i <= g; i++) { const p = L.bildeD(A, dx + n * i / g, y + n * j / g); if (p[2] < tief) continue; vorn = true; if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1] }
    if (!vorn) return false; const r = A.m < 1 ? (c - a + d - b) * .04 + 2 : 1; return c > -r && a < K.B + r && d > -r && b < K.H + r };
  const suche = (A, st) => { const aus = [], geh = (s, x, y) => { const n = nSt(s), X = x * n, Y = y * n; if (Y >= GH || !imBild(A, X, Y, n)) return; if (s === st) { const dx = GK.um(X + n / 2 - A.x + 300) - 300 - n / 2; aus.push({ st, x, y, n, dx, dy: Y - A.y, wx: X, wy: Y, key: st + '/' + x + '/' + y, d: Math.hypot(dx + n / 2, Y + n / 2 - A.y) }); return } for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) geh(s + 1, x * 2 + i, y * 2 + j) };
    const n = nSt(0); for (let y = 0; y < GH / n; y++) for (let x = 0; x < GW / n; x++) geh(0, x, y); return aus.sort((a, b) => a.d - b.d) };
  let fern = null, fernA = null, fernSt = -1; const sicht = (st = L.st()) => { const A = L.ansicht(); if (A !== fernA || st !== fernSt) { fern = suche(A, st); fernA = A; fernSt = st } return fern };

  // Kacheln: bestellen, höchstens zwei je Bild hochladen, am längsten Ungenutztes fliegt zuerst
  const offen = new Set(), post = []; let bewegt = -1e9, bewegtA = null, wunsch = [], globus = 0, flug = null, flugL = [];
  // Sparstufe „ohne Kleinkram“ (GK51): wechselt je Kachelstufe erst, wenn von ihr keine Kachel mehr da ist, sonst wären Kleinigkeiten an der Kachelgrenze abgeschnitten
  const KARG = []; const kargBei = st => { const n = K.sparen.karg(); if (KARG[st] !== n && ![...T.values()].some(e => e.st === st) && ![...offen].some(q => q.startsWith(st + '/'))) KARG[st] = n; return !!KARG[st] };
  const holen = () => { while (M.frei.length && wunsch.length) { const w = wunsch.shift(); if (T.has(w.key) && !w.ton || offen.has(w.key)) continue; const karg = kargBei(w.st); offen.add(w.key); M.frei.pop().postMessage({ art: 'kachel', key: w.key, st: w.st, x: w.x, y: w.y, karg }) } };
  M.auf('kachel', (d, w) => { M.frei.push(w); M.ruht(); K.mess.kacheln.push([d.st, d.ms]); if (K.mess.kacheln.length > 2000) K.mess.kacheln.shift(); post.push(d); K.neu = true; holen() });
  // Vorrat aus dem Ludus (vorlauf.js, GK57): Was angekündigt ist, wird nicht noch einmal bestellt; er kam ohne Auftrag, darum bleibt die Liste der freien Kerne, wie sie ist
  M.auf('kommt', d => { if (!kargBei(0)) for (const q of d.keys) offen.add(q) }); M.auf('vorrat', d => { if (!offen.has(d.key)) { d.b.close(); return } K.mess.kacheln.push([d.st, d.ms]); post.push(d); K.neu = true });
  const hoch = t => { const je = K.verdeckt ? 6 : K.bedienung?.unterwegs?.() || K.bedienung?.zieht?.() || t - bewegt < 200 ? 1 : 2; for (let i = 0; i < je && post.length; i++) { const d = post.shift(); offen.delete(d.key); if (T.has(d.key)) { if (!K.nah?.ton?.(d)) d.b.close(); continue } const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d.b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); T.set(d.key, { tex: x, a: 0, seit: 0, t, st: d.st }); if (!K.nah?.ton?.(d)) d.b.close(); if (d.st === 0) globus++ } if (post.length) K.neu = true; K.mess.texturen = T.size };

  const allgemein = ({ p, u }, A, sch) => { gl.useProgram(p); u.s?.([K.B / 2, K.H / 2]); u.mi?.([A.ox - K.B / 2, A.oy - K.H / 2]); u.pol?.([A.sb, A.cb]); u.D?.([A.a, A.b, A.c, A.d]); u.Di?.([A.ia, A.ib, A.ic, A.id]); u.z?.(A.z); u.mo?.(A.m); u.sch?.(sch); u.px?.((K.pix || PIX) / A.z) };
  const setze = (u, w) => { for (const n in w) u[n]?.(w[n]) };
  const stueck = (u, dx, dy, wx, wy, n, q) => { u.r([dx, dy, n, n]); u.wo?.([wx, wy]); u.q?.(q); netz() }, EINS = [0, 0, 1, 1];
  // Unterlage einer fehlenden Kachel: Ausschnitt der nächstgröberen fertigen Kachel oder des Erdrasters, darüber die schon fertigen feineren
  const unterlage = (u, q, t) => { u.al(1); let e = null, s = q.st, x = q.x, y = q.y, f = 1; while (--s >= 0) { x >>= 1; y >>= 1; f /= 2; const v = T.get(s + '/' + x + '/' + y); if (v && v.a >= 1) { e = v; break } }
    if (e) { e.t = t; gl.bindTexture(gl.TEXTURE_2D, e.tex); const m = 1 / f; stueck(u, q.dx, q.dy, q.wx, q.wy, q.n, [(q.x % m) * f, (q.y % m) * f, f, f]) } else { gl.bindTexture(gl.TEXTURE_2D, erdTextur()); stueck(u, q.dx, q.dy, q.wx, q.wy, q.n, [q.wx / GW, q.wy / GH, q.n / GW, q.n / GH]) }
    if (q.st < HOCH) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const v = T.get((q.st + 1) + '/' + (q.x * 2 + i) + '/' + (q.y * 2 + j)), n = q.n / 2; if (v && v.a >= 1) { v.t = t; gl.bindTexture(gl.TEXTURE_2D, v.tex); stueck(u, q.dx + i * n, q.dy + j * n, q.wx + i * n, q.wy + j * n, n, EINS) } } };
  // Noch hinter der alten Karte (anschluss.js): einmal ganz malen, damit die Grafik ihre Programme übersetzt, danach nur bestellen und hochladen, bis alles da ist (GK57)
  let geuebt = false, nahT = -1e9; const stumm = st => { if (!K.verdeckt || !lut || !K.erde || !erdbild) return false; const f = sicht(st).filter(q => !T.has(q.key)); if (!geuebt || !f.length) { geuebt = true; return false } wunsch = f; holen(); K.mess.fehlt = f.length; ganz = false; return true };
  const malen = t => { if (weg) return; const A = L.ansicht(); if (A !== bewegtA) { bewegtA = A; bewegt = t } hoch(t); const st = L.st(), m = A.m; if (stumm(st)) return; gl.viewport(0, 0, K.cv.width, K.cv.height);
    if (m < 1 && A.R < L.zM0() * RAD) { const sx = K.cv.width / K.B, sy = K.cv.height / K.H; gl.useProgram(himmel.p); himmel.u.mitte([A.ox * sx, K.cv.height - A.oy * sy]); himmel.u.rad(A.R * sx); himmel.u.dreh([A.x * 1.2, -A.y * 1.2]); himmel.u.funkel(K.himmel?.funkel?.() || 0); netz(); K.himmel?.malen?.(gl, A, sx, sy) } else { gl.clearColor(.086, .196, .29, 1); gl.clear(gl.COLOR_BUFFER_BIT) }
    if (!lut || !K.erde || !erdbild) return; // NK2a: Liegt die Nahansicht überall, wird 1/16 darunter nicht gemalt, nur alle 150 ms nachbestellt (der Bildkern nimmt seine Farben von dort)
    if (K.nah?.plane?.(A, t)) { if (t - nahT > 150 || K.still) { nahT = t; const f = []; for (const q of sicht(st)) { const e = T.get(q.key); if (e) e.t = t; else f.push(q) } K.mess.fehlt = f.length; wunsch = f.concat(K.nah.will()); holen(); ganz = !f.length; raeumen(t) } K.nah.malen(t); return }
    allgemein(boden, A, 1); const u = boden.u; u.kapR?.(KAPPEN ? (32 - 20 * GK.weich(3.6, 5.2, Math.log2(A.z))) * (K.nah?.da?.() ? 1 - GK.weich(9.5, 11, Math.log2(A.z)) : 1) : 0); for (const a of alle) if (a.werte) setze(u, a.werte(K));
    const V = sicht(st), wl = []; let fehlt = 0, blende = false;
    for (const q of V) { const e = T.get(q.key); if (e) { e.t = t; e.seit ||= t; e.a = K.still ? 1 : Math.min(1, (t - e.seit) / 230) } if (!e || e.a < 1) unterlage(u, q, t); if (!e) { fehlt++; wl.push(q); continue } if (e.a < 1) K.neu = blende = true; u.al(GK.weich(0, 1, e.a)); gl.bindTexture(gl.TEXTURE_2D, e.tex); stueck(u, q.dx, q.dy, q.wx, q.wy, q.n, EINS) }
    // Im Flug nur bestellen, was am Ziel zu sehen ist; danach das Sichtbare; in Ruhe die Rückseite der Kugel als Vorrat
    const z = K.bedienung?.ziel?.() || null; if (z !== flug) { flug = z; flugL = z ? suche(L.baue(z.x, z.y, z.z, L.ziel), L.stBei(z.z)) : [] }
    wunsch = flug ? flugL.filter(q => !T.has(q.key)) : wl; if (K.nah?.will) wunsch = wunsch.concat(K.nah.will()); if (!wunsch.length && !flug) { const n = nSt(0); for (let y = 0; y < GH / n; y++) for (let x = 0; x < GW / n; x++) { const key = '0/' + x + '/' + y; if (!T.has(key)) wunsch.push({ key, st: 0, x, y }) } } holen();
    K.mess.fehlt = fehlt; ganz = !fehlt && !blende; if (!K.mess.globus && st === 0 && !fehlt) K.mess.globus = performance.now() - K.mess.start - K.mess.erde; if (globus >= 8 || !fehlt) K.reichdaten?.holen?.();
    for (const { a, h, ...H } of huellen) if (!h.da || h.da(K)) { allgemein(H, A, h.hoehe || 1); setze(H.u, (h.werte || a.werte || (() => ({})))(K)); H.u.al?.(1); for (const q of st ? sichtGrob() : V) stueck(H.u, q.dx, q.dy, q.wx, q.wy, q.n, EINS) }
    K.nah?.malen?.(t);
    raeumen(t) };
  const raeumen = t => { if (T.size > HOECHST()) { const alt = [...T].filter(([, e]) => e.st && e.t < t).sort((a, b) => a[1].t - b[1].t).slice(0, T.size - HOECHST()); for (const [q, e] of alt) { gl.deleteTexture(e.tex); T.delete(q) } } };
  let grob = null, grobA = null; const sichtGrob = () => { const A = L.ansicht(); if (A !== grobA) { grob = suche(A, 0); grobA = A } return grob };

  // Kontextverlust: alles, was auf der Grafikkarte lag, ist weg. Programme und Texturen neu, Kacheln neu bestellen; bis dahin gilt das Erdraster als Ersatz.
  K.hoere(K.cv, 'webglcontextlost', e => { e.preventDefault(); if (K.tot) return; weg = true; ganz = false; clearTimeout(wegUhr); warten() });
  // Im Hintergrund geben Handys die Grafik erst bei der Rückkehr wieder her: Die 4 s zählen nur, solange die Seite zu sehen ist (GK51)
  const warten = () => { clearTimeout(wegUhr); wegUhr = setTimeout(() => { if (weg && !K.tot && !document.hidden) { K.mess.hinweise.push('Grafikkontext verloren'); K.o.ausfall?.('Grafikkontext verloren') } }, 4000) }; K.hoere(document, 'visibilitychange', () => { if (weg && !document.hidden) warten() });
  K.hoere(K.cv, 'webglcontextrestored', () => { if (K.tot) return; clearTimeout(wegUhr); T.clear(); globus = 0; aufbau(); weg = false; K.neu = true });
  aufbau();
  return { gl, textur, farbtafel, malen, sicht, welt: erdeLesen, verloren: () => weg, offen: () => offen.size + post.length + wunsch.length, fertig: () => ganz && (K.nah?.fertig?.() ?? true) && !weg && !K.neu && !post.length && !K.bedienung?.unterwegs?.(), aus: () => { clearTimeout(wegUhr); for (const e of T.values()) gl.deleteTexture(e.tex); T.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext() } } });
