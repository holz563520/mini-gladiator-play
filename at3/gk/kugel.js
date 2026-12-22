// WAS DIE DATEI TUT: Zeichner der Globuskarte (Phase GK, WebGL2): Jede Kachel ist ein Netz, dessen Punkte im Vertex-Shader zwischen Kugel und Ebene überblendet werden. Dazu Kachelspeicher,
// Hochladen (höchstens 2 Kacheln je Bild), grobe Stufe als Ersatzbild, Auflagen (GK.auflage: Reiche, Licht, Wolken) und die feste Farbtafel als letzter Schritt.
// Schnittstelle: textur(name, {breite, hoehe, daten, art, wdh, glatt}) füllt einen Sampler einer Auflage · farbtafel(lut) · malen(t) · fertig() (alles Sichtbare steht scharf). Hauptkern: nur Zeichenbefehle.
// Noch offen für GK1: Polkacheln, Kontextverlust, Drehen in die Schräge, Himmel. Vorlage: zweite Skizze (karte.js). Besitzer: GK1, später GK51.
GK.teil('kugel', K => {
  const { GW, GH, KACHEL, PIX, kl } = GK, RAD = GW / (2 * Math.PI), gl = K.cv.getContext('webgl2', { antialias: false }); if (!gl) throw new Error('GK: kein WebGL2, die alte Karte muss einspringen');
  const NZ = 32, SPEICHER = 48 * 1048576, KOSTEN = KACHEL * KACHEL * 4 * 1.334, HOECHST = Math.floor(SPEICHER / KOSTEN), M = K.kerne, T = new Map();
  const VERTEX = `#version 300 es
in vec2 p;uniform vec4 r;uniform vec2 m,s;uniform float R,mo,sch;out vec2 u;out vec3 n;out vec2 wl;
void main(){u=p;wl=r.xy+p*r.zw;float a=(r.x+p.x*r.z-m.x),b=-(r.y+p.y*r.w-150.)*${(1 / RAD).toFixed(8)},b0=-(m.y-150.)*${(1 / RAD).toFixed(8)};float l=a*${(1 / RAD).toFixed(8)};
vec3 q=vec3(cos(b)*sin(l),sin(b),cos(b)*cos(l));n=vec3(q.x,q.y*cos(b0)-q.z*sin(b0),q.y*sin(b0)+q.z*cos(b0));
vec2 e=mix(n.xy*sch,vec2(l,b-b0),mo)*R;gl_Position=vec4(e/s,0.,1.);}`;
  const KOPF = `#version 300 es
precision highp float;precision highp int;precision highp usampler2D;in vec2 u;in vec3 n;in vec2 wl;uniform sampler2D t;uniform highp sampler3D pal;uniform float px,mo,al;out vec4 c;
float bay(){ivec2 q=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}
`, LICHT = `if(mo<1.&&n.z<0.)discard;vec3 w=normalize(n);float d=clamp(dot(w,normalize(vec3(-.45,.5,.75))),0.,1.);float s=mix(.5+.62*d,1.,mo);float rand=pow(1.-clamp(w.z,0.,1.),3.)*(1.-mo);`;
  const S = (t, q) => { const s = gl.createShader(t); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('GK Shader: ' + gl.getShaderInfoLog(s)); return s };
  // Ein Programm mit allen Werten als u.<name>(…); Sampler bekommen feste Plätze (0 Kachel, 1 Farbtafel, ab 2 die Auflagen)
  const einheit = new Map([['t', 0], ['pal', 1]]), platz = n => { if (!einheit.has(n)) einheit.set(n, einheit.size); return einheit.get(n) };
  const programm = frag => { const p = gl.createProgram(); gl.attachShader(p, S(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(p, S(gl.FRAGMENT_SHADER, frag)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('GK Shader: ' + gl.getProgramInfoLog(p)); gl.useProgram(p); const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name, type } = gl.getActiveUniform(p, i), l = gl.getUniformLocation(p, name);
      if ([gl.SAMPLER_2D, gl.SAMPLER_3D, gl.UNSIGNED_INT_SAMPLER_2D].includes(type)) gl.uniform1i(l, platz(name)); else u[name] = type === gl.FLOAT ? v => gl.uniform1f(l, v) : type === gl.FLOAT_VEC2 ? v => gl.uniform2f(l, ...v) : type === gl.FLOAT_VEC4 ? v => gl.uniform4f(l, ...v) : type === gl.UNSIGNED_INT ? v => gl.uniform1ui(l, v) : v => gl.uniform1i(l, v) } return { p, u } };
  const alle = GK.auflagen.slice(), boden = programm(KOPF + alle.map(a => a.glsl).join('\n') + `
void main(){${LICHT}vec4 f=texture(t,u);float wasser=f.a<.75?1.:0.;vec3 g=f.rgb;${alle.map(a => `g=${a.name}(g,wl,wasser);`).join('')}
g*=s;g=mix(g,vec3(.42,.68,.92),rand*.6);g+=(bay()-.5)*.07*(1.-mo);if(al<bay())discard;c=vec4(texture(pal,clamp(g,0.,1.)).rgb,1.);}`);
  const huellen = alle.filter(a => a.huelle).map(a => ({ a, h: a.huelle, ...programm(KOPF + a.huelle.glsl + `
void main(){${LICHT}vec4 h=${a.name}Huelle(wl,s,rand);if(h.a<=0.)discard;c=vec4(texture(pal,clamp(h.rgb,0.,1.)).rgb,1.);}`) }));
  const ecken = [], idx = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NZ; i++) ecken.push(i / NZ, j / NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NZ; i++) { const a = j * (NZ + 1) + i; idx.push(a, a + 1, a + NZ + 1, a + 1, a + NZ + 2, a + NZ + 1) }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ecken), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const netz = () => gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);

  const ART = { rgba8: [gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE], rgba16ui: [gl.RGBA16UI, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT] }, eigene = new Map();
  const textur = (name, { breite, hoehe, daten, art = 'rgba8', wdh = false, glatt = false }) => { const [i, f, y] = ART[art]; gl.activeTexture(gl.TEXTURE0 + platz(name)); let x = eigene.get(name); if (!x) eigene.set(name, x = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, i, breite, hoehe, 0, f, y, daten);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, glatt ? gl.LINEAR : gl.NEAREST); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, wdh ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); K.neu = true };
  let palDa = false, ganz = false;
  const farbtafel = lut => { if (palDa) return; palDa = true; const P = new Uint8Array(32768 * 4); for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) { const c = lut[r << 10 | g << 5 | b]; P.set([c >> 16 & 255, c >> 8 & 255, c & 255, 255], (b * 1024 + g * 32 + r) * 4) }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA, 32, 32, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, P); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, f, gl.NEAREST); for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, f, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0) };

  // Kacheln: bestellen (Mitte zuerst), höchstens zwei je Bild hochladen, am längsten Ungenutztes fliegt zuerst
  const offen = new Set(), post = []; let wunsch = [], globus = 0;
  const holen = () => { while (M.frei.length && wunsch.length) { const w = wunsch.shift(); if (T.has(w.key) || offen.has(w.key)) continue; offen.add(w.key); M.frei.pop().postMessage({ art: 'kachel', ...w }) } };
  M.auf('kachel', (d, w) => { M.frei.push(w); K.mess.kacheln.push([d.st, d.ms]); if (K.mess.kacheln.length > 2000) K.mess.kacheln.shift(); post.push(d); K.neu = true; holen() });
  const hoch = t => { for (let i = 0; i < 2 && post.length; i++) { const d = post.shift(), x = gl.createTexture(); offen.delete(d.key); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d.b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); T.set(d.key, { tex: x, a: 0, t, st: d.st }); d.b.close(); if (d.st === 0) globus++ } if (post.length) K.neu = true; K.mess.texturen = T.size };
  const sicht = st => { const { k, morph } = K.lage, n = KACHEL / K.mp[st], b0 = Math.abs(k.y - 150) / RAD, m = morph(), dehn = m < 1 ? 1.5 / Math.max(.16, Math.cos(Math.min(1.5, b0 + K.H / 2 / k.z / RAD))) : 1.02, hx = Math.min(GW / 2, K.B / 2 / k.z * dehn), hy = Math.min(150, K.H / 2 / k.z * (m < 1 ? 1.5 : 1.02)), L = [], N = GW / n, Y = GH / n;
    for (let y = Math.max(0, Math.floor((k.y - hy) / n)); y <= Math.min(Math.ceil(Y) - 1, Math.floor((k.y + hy) / n)); y++) { const a = Math.floor((k.x - hx) / n), b = Math.min(a + N - 1, Math.floor((k.x + hx) / n)); for (let x = a; x <= b; x++) L.push({ st, x: ((x % N) + N) % N, X: x, y, n, d: Math.hypot((x + .5) * n - k.x, (y + .5) * n - k.y) }) } return L.sort((a, b) => a.d - b.d) };

  const allgemein = ({ p, u }, m, sch) => { const { k } = K.lage, zr = k.z / PIX, runde = v => m === 1 ? Math.round(v * zr) / zr : v; gl.useProgram(p); u.m?.([runde(k.x), runde(k.y)]); u.s?.([K.B / 2, K.H / 2]); u.R?.(k.z * RAD); u.mo?.(m); u.sch?.(sch); u.px?.(PIX / k.z) };
  const setze = (u, w) => { for (const n in w) u[n]?.(w[n]) };
  const malen = t => { hoch(t); const m = K.lage.morph(), st = K.lage.st(), um0 = 1 - m, wl = []; gl.viewport(0, 0, K.cv.width, K.cv.height); gl.clearColor(.027 * um0 + .04 * m, .051 * um0 + .18 * m, .086 * um0 + .33 * m, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!palDa) return; allgemein(boden, m, 1); for (const a of alle) if (a.werte) setze(boden.u, a.werte(K)); let fehlt = 0, blende = false;
    for (let s = 0; s <= st; s++) for (const q of sicht(s)) { const key = s + '/' + q.x + '/' + q.y, e = T.get(key); if (e) { e.t = t; if (e.a < 1) { e.a = Math.min(1, e.a + .07); K.neu = blende = true } boden.u.r([q.X * q.n, q.y * q.n, q.n, q.n]); boden.u.al(GK.weich(0, 1, e.a)); gl.bindTexture(gl.TEXTURE_2D, e.tex); netz() } else if (s === st || s === 0) { fehlt++; wl.push({ key, st: s, x: q.x, y: q.y }) } }
    wunsch = wl; holen(); K.mess.fehlt = fehlt; ganz = !fehlt && !blende && !!K.erde; if (!K.mess.globus && st === 0 && !fehlt) K.mess.globus = performance.now() - K.mess.start - K.mess.erde; if (globus >= 8 || !fehlt) K.reichdaten?.holen?.();
    for (const { a, h, ...P } of huellen) if (!h.da || h.da(K)) { allgemein(P, m, h.hoehe || 1); setze(P.u, (h.werte || a.werte || (() => ({})))(K)); P.u.al?.(1); P.u.r?.([K.lage.k.x - 300, 0, GW, GH]); gl.bindTexture(gl.TEXTURE_2D, null); netz() }
    if (T.size > HOECHST) { const alt = [...T].filter(([, e]) => e.st && e.t < t).sort((a, b) => a[1].t - b[1].t).slice(0, T.size - HOECHST); for (const [q, e] of alt) { gl.deleteTexture(e.tex); T.delete(q) } } };
  return { gl, textur, farbtafel, malen, sicht, offen: () => offen.size + post.length + wunsch.length, fertig: () => ganz && !K.neu && !post.length, aus: () => { for (const e of T.values()) gl.deleteTexture(e.tex); T.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext() } } });
