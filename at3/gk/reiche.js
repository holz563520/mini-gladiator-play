// WAS DIE DATEI TUT: Auflage „Reiche“ der Globuskarte (Phase GK, GK47): Gebietston, Grenzen nach Rang, Vasallenstreifen, goldene Auswahl, Banner mit Wappen und Namen, Grenzposten mit Schildern, Antippen von Land und Orten.
// Wem ein Punkt gehört, sagt allein die Zelltafel aus reichdaten.js. Die Linie zwischen zwei Zellen wird nur verbogen, nie weiter als eine Zelle; Orte ziehen sie zu sich, damit keiner auf der falschen Seite liegt (anker).
//   Dieselbe Rechnung gibt es zweimal, Zeichen für Zeichen gleich: im Shader (wer) und hier (gehoert). Darum trifft der Finger immer das Gebiet, das er sieht.
// Geschlossen auf jeder Stufe: Ein Kartenpunkt ist Grenze, wenn rechts oder unter ihm auf dem BILDSCHIRM jemand anders herrscht. Auf der Karte rechnet der Shader die Lage aus der Kamera (nah genau, auch in 1/16), auf der Kugel aus dem Netz.
// Wasser färbt nichts (Wassermaske des Malers), die Linie endet am Ufer. Muster (Streifen, Striche, Raster) hängen am Boden und schwimmen beim Ziehen nicht.
// k.reiche: markiere(u | -1) · zeige(u | -1) (unter der Maus) · an(ja) · rang() · bei([x, y], rang) → Einheit, so wie gemalt, −1 über Wasser und Niemandsland · posten() · bannerListe() (für Tests)
// Auswählen, Hervorheben, Rangwechsel malen keine Kachel neu. Hauptkern: Schrift, dazu einmal je Welt die Randtafel in Häppchen von rund HAPPEN ms (zusammen rund 100 ms). Texte: ../sprache/gk-grenze-en.json, Bilder: bild/grenze.webp (tools/gk-grenze.cjs).
// Notausschalter ?gk47=0 (Fassung davor). Vorlage: zweite Skizze. Besitzer: GK47 (GK49 bringt andere Färbungen über linsen.js).
if (GK.schalter(47)) {
// Verbiegung je Oktave in Erdzellen: Summe je Achse unter .47, zusammen mit der Abstimmung immer unter einer Zelle
GK.reichWelle = [.2, .12, .07, .036, .018, .009, .005];
GK.auflage({ name: 'reiche', rang: 10, texturen: ['reichZellen', 'reichFarben', 'reichRand'], werte: k => k.reiche.werte(),
  glsl: `
uniform highp usampler2D reichZellen;uniform highp sampler2D reichFarben,reichRand;uniform int reichLv,reichWahlLv,reichZeigLv,reichOkt;uniform uint reichWahl,reichZeig;uniform float reichTon,reichAn,reichDick,reichEng,reichNah,reichBrille,reichSpar;
uniform vec4 reichM,reichKam;uniform vec2 reichMitte,reichVer;
const float RW[7]=float[7](${GK.reichWelle.map(v => v.toFixed(4)).join(',')});
bool reichLinie=false;uvec4 reichHerr=uvec4(0);      // was dieser Punkt wurde (liest nur tests/at3-gk47.cjs)
struct Ort{ivec2 z;vec2 f;};vec2 rdx,rdy,rort;vec4 rV;      // Vorsprung des Herrn vor dem Nächsten je Rang (0 an der Grenze, 1 weit weg)
// Lage des Kartenpunkts, der d Punkte (rechts, oben) entfernt liegt: ganze Zelle und Rest getrennt, damit auch 1/16 genau bleibt
// Auf der Kugel genau zurückgerechnet, beim Aufklappen mit zwei Schritten Newton ab der Lage aus dem Netz (dieselben Gleichungen wie zuZ in lage.js). So sehen beide Nachbarn dieselbe Lage und die Linie reißt nie
Ort lage(vec2 d){vec2 p=gl_FragCoord.xy+d,q=mat2(reichM.xz,reichM.yw)*vec2(p.x-reichMitte.x,reichMitte.y-p.y);ivec2 z=ivec2(reichKam.xy);if(mo<1.){const float RA=95.4929659;vec2 e=q/RA;float b0=(150.-reichKam.y-reichKam.w)/RA,sB=sin(b0),cB=cos(b0);if(mo<=0.){float r=length(e);if(r>.9999)e*=.9999/r;float nz=sqrt(1.-dot(e,e));q=vec2(atan(e.x,nz*cB+e.y*sB),b0-asin(clamp(nz*sB-e.y*cB,-1.,1.)))*RA;}else{vec2 w=rort+rdx*d.x+rdy*d.y-reichKam.xy-reichKam.zw;w.x=mod(w.x+300.,600.)-300.;
float u=1.-mo,l=w.x/RA,b=b0-w.y/RA;for(int i=0;i<2;i++){float cb=cos(b),sb=sin(b),cl=cos(l),sl=sin(l),f1=u*cb*sl+mo*l-e.x,f2=u*(sb*cB-cb*cl*sB)+mo*(b-b0)+e.y,P=u*cb*cl+mo,Q=-u*sb*sl,R=u*cb*sl*sB,S=u*(cb*cB+sb*cl*sB)+mo,D=P*S-Q*R;if(abs(D)<1e-4)break;l-=clamp((f1*S-f2*Q)/D,-.2,.2);b-=clamp((f2*P-f1*R)/D,-.2,.2);}q=vec2(l,b0-b)*RA;}}
q+=reichKam.zw;vec2 g=floor(q);return Ort(z+ivec2(g),q-g);}
ivec2 rz(ivec2 i){return ivec2((i.x%600+600)%600,clamp(i.y,0,299));}
uvec4 zl(ivec2 i){return texelFetch(reichZellen,rz(i),0);}
vec4 rd(ivec2 i){return texelFetch(reichRand,rz(i),0);}
vec2 hs(ivec2 i,int o){int w=600<<o;uint h=uint((i.x%w+w)%w)*0x9E3779B1u^uint(i.y)*0x85EBCA77u^uint(o+1)*0xC2B2AE3Du;h^=h>>15;h*=0x2C1B3C6Du;h^=h>>12;h*=0x297A2D39u;h^=h>>15;return vec2(float(h&65535u),float(h>>16))/32767.5-1.;}
vec2 welle(Ort p,int o,int n){vec2 v=vec2(0);for(;o<n;o++){vec2 g=p.f*float(1<<o),e=floor(g);ivec2 i=p.z*(1<<o)+ivec2(e);g-=e;g=g*g*(3.-2.*g);v+=RW[o]*mix(mix(hs(i,o),hs(i+ivec2(1,0),o),g.x),mix(hs(i+ivec2(0,1),o),hs(i+1,o),g.x),g.y);}return v;}
// Vier Nachbarzellen stimmen ab, erst über den Kaiser, dann das Reich, dann die Einheiten darin: keine Treppen, keine Splitter am Dreiländereck. Neben einem Anker (Ort am Rand) gilt dessen Gewicht, und die groben Wellen legen sich
uvec4 wer(Ort p){vec2 v=welle(p,0,min(reichOkt,3));bool anker=rd(p.z).a>.5;ivec2 i,j;vec2 f,t;if(anker){t=p.f-.5;j=p.z+ivec2(floor(t));t-=floor(t);v*=mix(mix(rd(j).b,rd(j+ivec2(1,0)).b,t.x),mix(rd(j+ivec2(0,1)).b,rd(j+1).b,t.x),t.y);}v+=welle(p,3,reichOkt);
f=p.f+v-.5;i=p.z+ivec2(floor(f));f-=floor(f);uvec4 a=zl(i),b=zl(i+ivec2(1,0)),c=zl(i+ivec2(0,1)),d=zl(i+1);rV=vec4(1);if(a.w==b.w&&a.w==c.w&&a.w==d.w)return a;
uvec4 C[4]=uvec4[4](a,b,c,d);float w[4]=float[4]((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y),G=1.,v1=1.;bool da[4]=bool[4](true,true,true,true);int e=0;
if(anker){G=0.;for(int n=0;n<4;n++){float h=rd(i+ivec2(n&1,n>>1)).g;G=max(G,h);w[n]*=h;}}
for(int k=0;k<4;k++){float s1=-1.,s2=0.;for(int n=0;n<4;n++){if(!da[n])continue;float s=0.;for(int q=0;q<4;q++)if(da[q]&&C[q][k]==C[n][k])s+=w[q];if(s>s1){if(s1>=0.)s2=s1;s1=s;e=n;}else if(C[n][k]!=C[e][k])s2=max(s2,s);}
if(s2>0.)v1=min(v1,(s1-s2)/G);rV[k]=v1;for(int q=0;q<4;q++)da[q]=da[q]&&C[q][k]==C[e][k];}return C[e];}
vec3 reichFarbe(uint u){return texelFetch(reichFarben,ivec2(int(u)-1,0),0).rgb;}
vec3 reiche(vec3 g,vec2 ort,float wasser){if(reichAn<.5)return g;rort=ort;rdx=dFdx(ort);rdy=dFdy(ort);if(wasser>.5)return g;
Ort p=lage(vec2(0));float weit=mo>=1.?px*1.5:max(length(rdx),length(rdy)),r2=5.6*reichDick;bool innen=rd(p.z).r*255.>.99+weit*r2;uvec4 m=innen?zl(p.z):wer(p);reichHerr=m;if(innen&&m.w==0u)return g;
int st=reichLv==0?0:1;float vU=rV.w,vM=rV[st],vS=reichWahl!=0u?rV[reichWahlLv]:1.;if(!innen)innen=mo>=1.&&vU>reichEng&&vM>reichNah&&(reichWahl==0u||vS>reichNah);
int sw=reichLv==0?1:reichLv;ivec2 o=ivec2(gl_FragCoord.xy)+ivec2(reichVer);int BM[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float b=(float(BM[(o.y&3)*4+(o.x&3)])+.5)/16.;
bool wahl=reichWahl==0u||m[reichWahlLv]==reichWahl;vec3 c=g;
if(m.w!=0u){c=reichFarbe(m[reichBrille>.5?int(reichBrille)-1:st]);bool zeig=reichZeig!=0u&&m[reichZeigLv]==reichZeig;
if(!wahl){float l=dot(g,vec3(.3,.55,.15));g=mix(vec3(l),g,.35)*.58;}
else{float s=reichWahl!=0u?max(reichTon,.34):reichTon;if(zeig)s+=.16;float gl=dot(g,vec3(.33)),hell=reichBrille>.5?.8+.36*gl:.5+.66*gl;g=mix(g,c*hell,s);if(reichBrille<.5&&m.x!=m.y&&reichLv>0&&((o.x-o.y)%12+12)%12<(reichLv>1?1:2))g=mix(g,reichFarbe(m.x)*hell,reichLv>1?.42:.5);}}
else if(reichWahl!=0u)g=mix(vec3(dot(g,vec3(.3,.55,.15))),g,.35)*.58;
if(innen)return g;
// Linie: rechts oder unten ein anderer. Auf der Kugel dazu links oder oben, weil am äußersten Rand ein Punkt mehrere Zellen breit ist
uvec4 nr=wer(lage(vec2(1,0))),nu=wer(lage(vec2(0,-1)));bool k1=nr[st]!=m[st]||nu[st]!=m[st],w1=nr[sw]!=m[sw]||nu[sw]!=m[sw],q1=reichLv==3&&(nr.z!=m.z||nu.z!=m.z),sg=false,k2=false,k3=false;
if(mo<1.&&!k1&&reichSpar<.5){uvec4 nl=wer(lage(vec2(-1,0))),no=wer(lage(vec2(0,1)));k1=nl[st]!=m[st]||no[st]!=m[st];}
// Saum: Abstand zur Grenze in Kartenpunkten aus Vorsprung und Gefälle, statt ringsum abzutasten (vier Lagen statt zwanzig)
bool da=reichWahl!=0u&&(vS<=reichNah||mo<1.);if(da||reichSpar<.5&&(vM<=reichNah||mo<1.)){      // reichSpar (GK51): nur die Linie, ohne farbigen Saum
float E=max(mo<1.?2.:3.,3.9*reichDick);vec4 gm=vec4(0),gs=vec4(0);bool nb=false;
for(int i=0;i<4;i++){float v=(i&1)==0?E:-E;uvec4 n=wer(lage(i<2?vec2(v,0):vec2(0,v)));gm[i]=n[st]==m[st]?rV[st]:-rV[st];gs[i]=n[reichWahlLv]==m[reichWahlLv]?rV[reichWahlLv]:-rV[reichWahlLv];nb=nb||(n[reichWahlLv]==reichWahl)!=(m[reichWahlLv]==reichWahl);}      // nb: hier grenzt wirklich die Auswahl an, nicht irgendwer
float dM=vM/max(length(vec2(gm.x-gm.y,gm.z-gm.w))/(2.*E),.0005);dM=min(dM,min(min(gm.x,gm.y),min(gm.z,gm.w))<0.?E-.4:99.);k1=k1||reichDick>1.2&&dM<reichDick-.55;k2=dM<2.7*reichDick;k3=dM<r2;
if(da){float dS=vS/max(length(vec2(gs.x-gs.y,gs.z-gs.w))/(2.*E),.0005);dS=min(dS,min(min(gs.x,gs.y),min(gs.z,gs.w))<0.?E-.4:99.);sg=nb&&dS<2.7*reichDick;}}
vec3 tief=vec3(.13,.07,.045);if(k1)reichLinie=true;if(sg){bool an=reichWahl!=0u&&(nr[reichWahlLv]==reichWahl)!=(m[reichWahlLv]==reichWahl)||(nu[reichWahlLv]==reichWahl)!=(m[reichWahlLv]==reichWahl);if(k1)an=true;return an?tief:vec3(.98,.84,.42);}
if(k1)return tief;if(m.w==0u)return g;if(k2)return wahl?c*(b<.3?.86:1.):mix(g,c,.45);if(k3&&b<.55)return wahl?mix(g,c,.8):g;
// Provinz: lange Striche, dunkel und hell im Wechsel, zwei Punkte breit. Grafschaft: kurze. Auf Hell und Dunkel zu sehen, nie mit einem Riss im Boden zu verwechseln
if(q1||w1){int t=((o.x+o.y)%12+12)%12;bool lang=q1||reichLv<3;return (lang?t<8:t%4<2)?mix(tief,c*.4,.3):wahl?vec3(.94,.87,.67):g;}return g;}` });

GK.teil('reiche', K => {
  const { GW, GH, um, kl, mix } = GK, N = GK.N, RD = () => K.reichdaten, L = K.lage, HAPPEN = 3, WELLE = GK.reichWelle, jetzt = () => performance.now();
  let an = true, wahl = -1, zeig = -1, tot = false;
  const rang = () => K.leiste?.rang ? K.leiste.rang() : [0, 1, 1, 2, 3][Math.min(4, L.stufe())];
  const okt = () => kl(Math.floor(Math.log2(L.k.z / GK.PIX * .4)) + 1, 1, WELLE.length);      // nur Wellen, die mindestens zwei Kartenpunkte lang sind
  const kasten = () => K.leiste?.rand?.() || [0, 0];

  // ── Randtafel ── je Zelle: Abstand zur nächsten Zelle eines anderen Herrn (r), Gewicht (g), Stärke der Welle (b), Anker in der Nähe (a)
  let RT = null, Z = null, arbeit = null;
  const hx = (x, y, o) => { let h = Math.imul(x, 0x9E3779B1) ^ Math.imul(y, 0x85EBCA77) ^ Math.imul(o + 1, 0xC2B2AE3D); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); return (h ^ h >>> 15) >>> 0 };
  const zi = (x, y) => (y < 0 ? 0 : y >= GH ? GH - 1 : y) * GW + (x % GW + GW) % GW;
  // Herr des Punkts (x, y) in Erdzellen, so wie der Shader ihn malt: Stelle in der Zelltafel. n = Zahl der Wellen
  const gehoert = (x, y, n = okt()) => { const cx = Math.floor(x), cy = Math.floor(y), fx = x - cx, fy = y - cy; let vx = 0, vy = 0; const welle = (o, n) => { for (; o < n; o++) { const s = 1 << o, w = GW * s, ex = Math.floor(fx * s), ey = Math.floor(fy * s), X = cx * s + ex, Y = cy * s + ey, X0 = (X % w + w) % w, X1 = ((X + 1) % w + w) % w; let gx = fx * s - ex, gy = fy * s - ey; gx = gx * gx * (3 - 2 * gx); gy = gy * gy * (3 - 2 * gy);
      const a = hx(X0, Y, o), b = hx(X1, Y, o), c = hx(X0, Y + 1, o), d = hx(X1, Y + 1, o), p = (1 - gx) * (1 - gy), q = gx * (1 - gy), r = (1 - gx) * gy, t = gx * gy, k = WELLE[o]; vx += k * (((a & 65535) * p + (b & 65535) * q + (c & 65535) * r + (d & 65535) * t) / 32767.5 - 1); vy += k * (((a >>> 16) * p + (b >>> 16) * q + (c >>> 16) * r + (d >>> 16) * t) / 32767.5 - 1) } }; welle(0, Math.min(n, 3));
    const anker = RT && RT[zi(cx, cy) * 4 + 3] > 127; if (anker) { const tx = fx - .5, ty = fy - .5, jx = Math.floor(tx), jy = Math.floor(ty), u = tx - jx, v = ty - jy, e = (i, j) => RT[zi(cx + jx + i, cy + jy + j) * 4 + 2] / 255, f = (e(0, 0) * (1 - u) + e(1, 0) * u) * (1 - v) + (e(0, 1) * (1 - u) + e(1, 1) * u) * v; vx *= f; vy *= f } welle(3, n);
    let gx = fx + vx - .5, gy = fy + vy - .5; const ix = cx + Math.floor(gx), iy = cy + Math.floor(gy); gx -= Math.floor(gx); gy -= Math.floor(gy); const a = zi(ix, iy), b = zi(ix + 1, iy), c = zi(ix, iy + 1), d = zi(ix + 1, iy + 1), wa = Z[a * 4 + 3], wb = Z[b * 4 + 3], wc = Z[c * 4 + 3], wd = Z[d * 4 + 3]; if (wa === wb && wa === wc && wa === wd) return a;
    const g = [(1 - gx) * (1 - gy), gx * (1 - gy), (1 - gx) * gy, gx * gy], C = [a, b, c, d]; if (anker) for (let n = 0; n < 4; n++) g[n] *= RT[C[n] * 4 + 1]; let da = 15, e = 0;
    for (let k = 0; k < 4; k++) { let s1 = -1; for (let n = 0; n < 4; n++) { if (!(da >> n & 1)) continue; const h = Z[C[n] * 4 + k]; let s = 0; for (let q = 0; q < 4; q++) if (da >> q & 1 && Z[C[q] * 4 + k] === h) s += g[q]; if (s > s1) { s1 = s; e = n } } for (let q = 0; q < 4; q++) if (Z[C[q] * 4 + k] !== Z[C[e] * 4 + k]) da &= ~(1 << q) } return C[e] };
  // In Häppchen (Generator): Abstände in 9 Ringen, dann Orte prüfen. Liegt einer auf der falschen Seite, bekommt seine Zelle Gewicht und die Welle ringsum legt sich, bis er richtig liegt
  function* tafel() { const T = new Uint8Array(N * 4), z = Z, WEIT = 9; let R = []; for (let i = 0; i < N; i++) { T[i * 4] = WEIT; T[i * 4 + 1] = 32; T[i * 4 + 2] = 255; if (i % 2000 === 1999) yield }
    for (let y = 0; y < GH; y++) { for (let x = 0; x < GW; x++) { const i = y * GW + x, w = z[i * 4 + 3], o = x + 1 < GW ? i + 1 : i + 1 - GW, u = i + GW; for (const j of [o, u, x + 1 < GW ? u + 1 : u + 1 - GW, x ? u - 1 : u - 1 + GW]) if (j < N && z[j * 4 + 3] !== w) { if (T[i * 4]) { T[i * 4] = 0; R.push(i) } if (T[j * 4]) { T[j * 4] = 0; R.push(j) } } } if (y % 3 === 2) yield }
    for (let r = 1; r < WEIT; r++) { const Q = []; for (let k = 0; k < R.length; k++) { const i = R[k], x = i % GW, y = i / GW | 0; for (let b = -1; b < 2; b++) { if (y + b < 0 || y + b >= GH) continue; for (let a = -1; a < 2; a++) { const j = (y + b) * GW + (x + a + GW) % GW; if (T[j * 4] === WEIT) { T[j * 4] = r; Q.push(j) } } } if (k % 800 === 799) yield } R = Q }
    RT = T; const O = [], D = RD(), alle = D.worte().orte; for (const o of alle) if (o[2] >= 0 && T[(Math.floor(o[4]) * GW + um(Math.floor(o[3]))) * 4] < 2) O.push([o[3], o[4], o[2] + 1]); if (K.ludus) { const u = D.bei(K.ludus, 3); if (u >= 0) O.push([...K.ludus, u + 1]) } yield;
    const PROBE = [[0, 0], [.13, 0], [-.13, 0], [0, .13], [0, -.13]], falsch = o => { for (const n of [2, 4, 7]) for (const [a, b] of PROBE) { const X = o[0] + a, Y = o[1] + b, i = zi(Math.floor(X), Math.floor(Y)); if (z[i * 4 + 3] === o[2] && z[gehoert(X, Y, n) * 4 + 3] !== o[2]) return true } return false };
    for (let runde = 0; runde < 8; runde++) { let n = 0; for (let k = 0; k < O.length; k++) { const o = O[k]; if (k % 12 === 11) yield; if (!falsch(o)) continue; n++; const x = Math.floor(o[0]), y = Math.floor(o[1]), i = zi(x, y) * 4; T[i + 1] = Math.min(200, T[i + 1] * 1.6); for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) { const j = zi(x + a, y + b) * 4; T[j + 3] = 255; if (Math.abs(a) < 2 && Math.abs(b) < 2) T[j + 2] = 0 } } if (!n) break }
    yield; K.kugel.textur('reichRand', { breite: GW, hoehe: GH, daten: T }); return true }
  let bereit = false, ms = 0;
  const weiter = grenze => { const t = jetzt(); while (arbeit) { const a = arbeit.next(); if (a.done) { arbeit = null; bereit = true; POSTEN.clear(); platzKey = ''; K.neu = true } if (jetzt() - t > grenze) break } ms = Math.max(ms, jetzt() - t) };
  const beiZelle = (w, l) => RD().bei(w, l), bei = (w, l) => { if (!w || beiZelle(w, 3) < 0 || !RT || !Z) return beiZelle(w, l); return Z[gehoert(w[0], w[1]) * 4 + l] - 1 };

  // ── Banner ── Hauptplatz aus reichdaten (am weitesten von jeder Grenze). Ist er nicht zu sehen, sucht suche() eine sichtbare Stelle weit weg von Grenze und Bildrand; dort bleibt das Banner stehen, bis sie aus dem Bild ist
  const ersatz = new Map(); let platzKey = '', nachKey = '', platzT = 0, gezeigt = [];
  const freiesFeld = () => { const [rb, ru] = kasten(); const e = K.B < 600 ? 62 : 104; return [e, 96, K.B - rb - e, K.H - ru - (ru ? 96 : 124)] };
  const imFeld = (p, f) => !!p && !(p[0] < 190 && p[1] < 160) && p[0] > f[0] && p[1] > f[1] && p[0] < f[2] && p[1] < f[3];
  // Nichts auf den eigenen Ludus setzen
  const aufLudus = p => { const l = K.ludus && L.aufZ(...K.ludus); if (!l) return false; const g = [30, 36, 44, 52, 52, 60, 64, 80, 96, 124][L.stufe()]; return Math.abs(p[0] - l[0]) < g + 50 && p[1] > l[1] - g - 70 && p[1] < l[1] + g + 40 };
  const suche = nach => { const lv = rang(), f = freiesFeld(), n = 30, m = 20, bx = (f[2] - f[0]) / n, by = (f[3] - f[1]) / m, G = new Int32Array(n * m), W = [], zahl = new Map(), nah = L.stufe() > 3 && !!K.reisende?.bereit, GE = nah && K.reisende.bereit() ? GK.gelaende : null; if (nah && !GE) platzKey = '';      // nah: über Wasser steht kein Banner, das weiß die echte Höhe (wird beim ersten Mal nachgeladen)
    for (const [u, e] of ersatz) if (e.lv !== lv || e.z !== L.k.z || !imFeld(L.aufZ(e.x, e.y), f)) ersatz.delete(u);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const X = f[0] + (i + .5) * bx, Y = f[1] + (j + .5) * by, w = L.zuZ(X, Y), u = !w || GE && GE.hoehe(w[0], w[1]) < 0 ? -1 : bei(w, lv); W.push([w, X, Y]); G[j * n + i] = u; if (u >= 0) zahl.set(u, (zahl.get(u) || 0) + 1) }
    for (const [u, z] of zahl) { if (z < (GE ? 4 : 9) || ersatz.has(u) || wahl >= 0 && lv > 1 && u !== wahl) continue; const h = haupt(u, lv), p = h && L.aufZ(h[1] + .5, h[2] + .5); if (imFeld(p, f) && !aufLudus(p) && !(nach && z > 30 && !gezeigt.some(q => q.u === u))) continue; let b = null, bw = -1e9;
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (G[j * n + i] !== u) continue; const q = W[j * n + i]; if (aufLudus([q[1], q[2]])) continue; let d = 1; for (; d < 5; d++) { let gut = true; for (let t = -d; t <= d && gut; t++) for (const [a, c] of [[t, -d], [t, d], [-d, t], [d, t]]) { const X = i + a, Y = j + c; if (X >= 0 && Y >= 0 && X < n && Y < m && G[Y * n + X] !== u) { gut = false; break } } if (!gut) break }
        const w = d * 40 - Math.abs(q[2] - (f[1] + (f[3] - f[1]) * .3)) * .08 - Math.abs(q[1] - (f[0] + f[2]) / 2) * .05; if ((d > 1 || GE) && w > bw) { bw = w; b = q } } if (b && b[0]) { ersatz.set(u, { x: b[0][0], y: b[0][1], lv, z: L.k.z, zahl: z }); K.neu = true } } };
  let hauptM = null, hauptA = null; const haupt = (u, lv) => { const M = RD().marken(lv); if (hauptA !== M) { hauptA = M; hauptM = new Map(M.map(m => [m[0], m])) } return hauptM.get(u) };
  const umbruch = s => { const Q = []; let q = ''; for (const w of s.split(' ')) { if ((q + ' ' + w).length > 17 && q) { Q.push(q); q = w } else q = q ? q + ' ' + w : w } Q.push(q); return Q };
  const NAME = new Map(), nameBild = (Q, gr) => { const key = gr + Q.join('|') + K.dpr; let b = NAME.get(key); if (b) return b; const c = document.createElement('canvas'), x = c.getContext('2d'), f = gr + 'px ' + K.schrift; x.font = f; const w = Math.ceil(Math.max(...Q.map(z => x.measureText(z).width))) + 8, h = Math.ceil(Q.length * gr * .86 + 8); c.width = w * K.dpr; c.height = h * K.dpr; x.scale(K.dpr, K.dpr); x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = '#1e120a'; x.fillStyle = '#fbeec6'; Q.forEach((z, i) => { const y = 4 + gr * .43 + i * gr * .86; x.strokeText(z, w / 2, y) }); Q.forEach((z, i) => x.fillText(z, w / 2, 4 + gr * .43 + i * gr * .86));
    b = { c, w, h }; if (document.fonts.check('16px ' + K.schrift)) { if (NAME.size > 160) NAME.clear(); NAME.set(key, b) } return b };
  const eines = (c, u, p, r, lv) => { const e = RD().einheit(u), gross = u === wahl || r > 24, gr = Math.round(kl(13 + r * .16, 17, lv > 1 ? 20 : 30)), s = r > 60 && lv < 2 ? 2 : 1.5, w = K.wappen.banner(u), X = Math.round(p[0]), Y = Math.round(p[1]), t = gross ? nameBild(umbruch(e.name), gr) : null, b = t ? t.w / 2 : w.width * s / 2 + 2, R = [X - b, Y - w.height * s, X + b, Y + (t ? t.h - 2 : 3)]; if (!K.schilder.platz(R)) return false;
    c.imageSmoothingEnabled = false; c.drawImage(w, Math.round(X - w.width * s / 2), Y - w.height * s, w.width * s, w.height * s); if (t) c.drawImage(t.c, Math.round(X - t.w / 2), Y - 2, t.w, t.h); gezeigt.push({ u, name: e.name, r: R, x: X, y: Y }); return true };
  const banner = c => { gezeigt = []; if (!an || !RD().da()) return; hausMalen(c); const lv = rang(), sk = L.norm(), f = freiesFeld(), war = new Set(), eine = (u, d, x, y) => { if (war.has(u)) return; const e = ersatz.get(u), r = d * sk; if (r < (lv > 1 ? 34 : 15) && u !== wahl && !e) return; let p = e && e.lv === lv ? L.aufZ(e.x, e.y) : null; if (!imFeld(p, f)) { p = x == null ? null : L.aufZ(x + .5, y + .5); if (!imFeld(p, f)) return } if (eines(c, u, p, r, lv)) war.add(u) };
    if (wahl >= 0) { const m = RD().einheit(wahl).banner; if (m) eine(wahl, m[3], m[1], m[2]) } if (wahl < 0 || lv < 2) for (const [u, x, y, d] of RD().marken(lv)) eine(u, d, x, y);
    schilderMalen() };

  // ── Grenzposten ── genau dort, wo die gemalte Straße die gemalte Grenze kreuzt: Zollhaus neben der Straße, Schlagbaum quer darüber, daneben das Schild. Ohne Straße nur ein Schild
  const POSTEN = new Map(), DREH = 26; let T = null, blatt = null, J = null, haeuser = [], sichtbar = [];
  const v = GK.v ? '?v=' + GK.v : ''; fetch(GK.basis + '../sprache/gk-grenze-en.json' + v).then(r => r.json()).then(t => { T = t.schilder; K.neu = true }).catch(() => { });
  Promise.all([fetch(GK.basis + 'bild/grenze.json' + v).then(r => r.json()), fetch(GK.basis + 'bild/grenze.webp' + v).then(r => r.blob()).then(b => createImageBitmap(b))]).then(([j, b]) => { if (tot) return b.close(); J = j.bilder; blatt = b; K.neu = true }).catch(() => { });
  const reichBei = (x, y) => Z[gehoert(x, y, 7) * 4 + 1] - 1;
  // Schnitt der Linie [[x, y], …] mit der gemalten Grenze zwischen a und b, am nächsten bei (x0, y0): [x, y, Richtung]
  const schnitt = (P, a, b, x0, y0) => { let best = null, d0 = 1e9; for (let k = 1; k < P.length; k++) { const [ax, ay] = P[k - 1], [bx, by] = P[k], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len / .02)); let vor = reichBei(ax, ay), tv = 0; for (let i = 1; i <= n; i++) { const t = i / n, w = reichBei(ax + (bx - ax) * t, ay + (by - ay) * t); if (w !== vor && (w === a || w === b) && (vor === a || vor === b)) { let l = tv, r = t; for (let q = 0; q < 9; q++) { const m = (l + r) / 2; if (reichBei(ax + (bx - ax) * m, ay + (by - ay) * m) === vor) l = m; else r = m } const x = ax + (bx - ax) * r, y = ay + (by - ay) * r, d = Math.hypot(x - x0, y - y0); if (d < d0) { d0 = d; best = [x, y, (bx - ax) / (len || 1), (by - ay) / (len || 1)] } } vor = w; tv = t } } return best };
  const stelle = (a, b, x, y, strasse) => { const quer = Number.isInteger(x), i = quer ? [x - 1, Math.floor(y)] : [Math.floor(x), y - 1], j = quer ? [x, Math.floor(y)] : [Math.floor(x), y], G = GK.gelaende; let e = null, haus = false, genau = true;
    if (strasse) { if (!K.reisende?.bereit || K.reisende.bereit()) { if (G?.wege && G.W) { const s = (c, q) => { const l = G.wege(um(c[0]), c[1]).find(l => l.q === q && !l.see); return l ? Array.from(l.x, (v, k) => [c[0] + v, c[1] + l.y[k]]) : null }, p = s(i, quer ? 0 : 1), q = s(j, quer ? 2 : 3); if (p && q) { e = schnitt(p.slice().reverse().concat(q), a, b, x, y); if (e && !(G.hoehe(e[0], e[1]) > 0)) e = null; haus = !!e } } } else genau = false }
    if (!e) e = schnitt([[i[0] + .5, i[1] + .5], [j[0] + .5, j[1] + .5]], a, b, x, y); return { x: e ? e[0] : x, y: e ? e[1] : y, dx: e ? e[2] : 1, dy: e ? e[3] : 0, haus, genau, da: !!e } };
  const sammeln = () => { sichtbar = []; if (!bereit || L.norm() < 20 || L.ansicht().m < 1) return; const f = [-60, -40, K.B + 60, K.H + 60], drin = p => !!p && p[0] > f[0] && p[1] > f[1] && p[0] < f[2] && p[1] < f[3], r = Math.hypot(K.B, K.H) / L.k.z * .75 + 2, G = RD().grenzen(); let neu = 0;
    for (const [a, b, , P, s] of G) for (let j = 0; j < P.length; j += 2) { if (Math.abs(P[j + 1] - L.k.y) > r || Math.abs(um(P[j] - L.k.x + 300) - 300) > r) continue; const key = a + '/' + b + '/' + j; let e = POSTEN.get(key); if (!e || !e.genau) { if (neu++ > 2) { K.neu = true; continue } e = { ...stelle(a, b, P[j], P[j + 1], j / 2 < s), key, los: mix(a * 7919 + b * 31 + j), lage: -1, t: null }; POSTEN.set(key, e) } if (!e.da) continue; const p = L.aufZ(e.x, e.y); if (drin(p)) sichtbar.push([e, p]) } sichtbar.sort((a, b) => a[1][1] - b[1][1]) };
  const BREIT = [0, 0, 0, 7, 9, 11, 12, 13, 16, 22], HAUS = [0, 0, 0, 0, 1, 2, 2, 3, 3, 3];      // halbe Straßenbreite in Bildpunkten, Größe des Zollhauses je Stufe
  // Schlagbaum: rotweiße Stange quer über die Straße, in Kartenpunkten (2 Bildpunkte) gesetzt, mit Schatten und zwei Pfosten
  const baum = (c, x, y, nx, ny, w) => { const pt = (f, X, Y, b = 2, h = 2) => { c.fillStyle = f; c.fillRect(Math.round(X / 2) * 2, Math.round(Y / 2) * 2, b, h) }, h = w > 14 ? 10 : 8, n = Math.max(3, Math.round(w)), S = []; for (let i = -n; i <= n; i++) S.push([x + nx * w * i / n, y + ny * w * i / n]);
    for (const [X, Y] of S) pt('#2f231966', X + 2, Y + 1); const [A, E] = [S[0], S[S.length - 1]]; for (const [X, Y] of A[1] < E[1] ? [A, E] : [E, A]) { pt('#2f2319', X - 2, Y - h - 2, 6, h + 4); pt('#7a5a39', X, Y - h, 2, h) } for (const [X, Y] of S) pt('#2f2319', X, Y - h - 2, 2, 6); S.forEach(([X, Y], i) => pt((i >> 2) % 2 ? '#fcf6dc' : '#c8503a', X, Y - h)) };
  const hausMalen = c => { haeuser = []; sammeln(); if (!sichtbar.length || !blatt) return; const st = L.stufe(), n = HAUS[st], w = BREIT[st]; c.imageSmoothingEnabled = false;
    for (const [e, p] of sichtbar) { if (!e.haus) continue; const q = L.aufZ(e.x + e.dx * .01, e.y + e.dy * .01), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; if (ny > .02 || Math.abs(ny) <= .02 && nx > 0) { nx = -nx; ny = -ny }      // Haus hinter der Straße, sonst links
      const b = J['haus-' + (e.los >>> 4 & 3) + '-' + n]; if (!b) continue; const W = b[2] * 2, H = b[3] * 2, hx0 = Math.round(p[0] + nx * (w + W * .42)), hy0 = Math.round(p[1] + ny * (w + H * .2) + (Math.abs(ny) < .5 ? 4 : 0)), X = hx0 - b[4] * 2, Y = hy0 - b[5] * 2; e.nx = nx; c.drawImage(blatt, b[0], b[1], b[2], b[3], X, Y, W, H); baum(c, p[0], p[1], nx, ny, w + 3); haeuser.push({ r: [X, Y, X + W, Y + H], x: p[0], y: p[1], e }) } };
  const schilderMalen = () => { for (const h of haeuser) K.schilder.platz([h.r[0] + 4, h.r[1] + 4, h.r[2] - 4, h.r[3] - 4], K.schilder.RANG?.posten ?? 50);      // kein Name und kein Spruch über dem Zollhaus
    if (!T || !sichtbar.length) return; const [rb, ru] = kasten(), war = new Set(); let n = 0; for (const [e, p] of sichtbar) { if (n > 4) break; if (p[0] < 60 || p[0] > K.B - rb - 60 || p[1] < 60 || p[1] > K.H - ru - 50) continue; if (!e.t || war.has(e.t)) { let i = e.los % T.length; for (let k = 0; k < T.length && war.has(T[i]); k++) i = (i + 7) % T.length; e.t = T[i] } const h = haeuser.find(q => q.e === e), b = e.t.length * 3.6 + 16, O = h ? [[p[0] + (e.nx > .3 ? -1 : 1) * (b + 18), p[1] + 14], [p[0] + (e.nx > .3 ? 1 : -1) * (b + 18), p[1] + 30], [p[0], p[1] + 62], [(h.r[0] + h.r[2]) / 2, h.r[1] - 6]] : [[p[0], p[1]], [p[0] + b * .7, p[1] + 20], [p[0] - b * .7, p[1] + 20]];
      const R = e.lage >= 0 ? [e.lage, ...O.keys()] : [...O.keys()]; for (const i of R) if (K.schilder.holz(O[i], e.t)) { e.lage = i; war.add(e.t); n++; break } } };

  // ── Antippen ── ein Ort öffnet den Herrscher, dem er gehört (GK44: Stadtkarte), sonst das Land unter dem Finger, so wie es gemalt ist
  GK.tipp('ort', 20, (k, px, py) => { const t = k.schilder.nahe(px, py), o = t && t[3], D = k.reichdaten; if (!o || !D.da() || !k.leiste.waehle) return false; const i = D.ortNr(o), q = i >= 0 && D.ort(i); if (!q || q[2] < 0) return false; if (k.lage.stufe() < 3) k.leiste.waehle(D.bei([q[3], q[4]], k.reiche.rang())); else k.leiste.waehle(q[2], i); return true });
  GK.tipp('land', 0, (k, px, py, w) => { const u = k.reiche.bei(w, k.reiche.rang()); if (u < 0 || !k.leiste.waehle) return false; k.leiste.waehle(u === k.reiche.wahl() ? -1 : u); return true });
  // Uniforms: Lage eines Kartenpunkts = reichM · (Punkt − Mitte) + Kamera
  const werte = () => { const lv = rang(), sp = u => u < 0 ? 1 : RD().einheit(u).spalte, A = L.ansicht(), sx = K.B / K.cv.width, sy = K.H / K.cv.height, zx = Math.floor(A.x), zy = Math.floor(A.y), M = 120, m = v => ((Math.round(v) % M) + M) % M, st = L.stufe(), dick = [.6, .8, 1, 1, 1.25, 1.5, 1.7, 1.9, 2, 2][st], ton = kl(.6 - Math.log2(Math.max(1, L.norm() / 3)) * .1, .22, .6), hub = (p, f) => { const d = p * GK.PIX / A.z; return 2.83 * WELLE.slice(0, okt()).reduce((a, w, o) => a + Math.min(3 * w * 2 ** o * d, 2 * w) * f, d) }, X = (A.ox - (A.a * A.x + A.b * A.y) * A.z) / sx, Y = K.cv.height - (A.oy - (A.c * A.x + A.d * A.y) * A.z) / sy;
    return { reichLv: lv, reichWahlLv: sp(wahl), reichWahl: wahl + 1, reichZeigLv: lv, reichZeig: zeig + 1, reichOkt: okt(), reichDick: dick, reichEng: Math.min(1, hub(1.42, .35)), reichSpar: K.sparen.grenzen() ? 0 : 1, reichNah: Math.min(1, Math.max(hub(1.42, 1), wahl < 0 && !K.sparen.grenzen() ? 0 : hub(5.6 * dick, .3))),      // Ab diesem Vorsprung ist sicher keine Grenze in der Nähe. reichNah (Reich): so viel kann sich auf einem Kartenpunkt höchstens ändern, darum reißt die Linie nie. reichEng (gestrichelt): der übliche Wert genügt
      reichTon: K.linsen?.ton ? K.linsen.ton(ton) : ton, reichBrille: K.linsen?.stufe?.() ?? 0, reichAn:      /* GK49: Rang der Brille + 1 (0 = keine): Farbe je Einheit dieses Rangs, ohne Streifen */ an && bereit && RD().da() ? 1 : 0,
      reichM: [A.ia * sx / A.z, A.ib * sy / A.z, A.ic * sx / A.z, A.id * sy / A.z], reichMitte: [A.ox / sx, K.cv.height - A.oy / sy], reichKam: [zx, zy, A.x - zx, A.y - zy], reichVer: [M - m(X), M - m(Y)] } };
  return { rang, banner, bei, proben() { }, werte,
    // NK16, für die Grenze in der Nähe (nah/zeichen.js): herr(x, y) = Zelle, der ein Punkt gehört, gerechnet wie gemalt · stufe(Zelle, Rang) = Einheit oder −1 · grenzfern: im Umkreis einer Zelle sicher keine Grenze
    herr: (x, y) => gehoert(x, y, 7), stufe: (z, l) => Z[z * 4 + l] - 1, grenzfern: (x, y) => RT[zi(Math.floor(x), Math.floor(y)) * 4] > 1, bereit: () => bereit && !!Z, wahl: () => wahl, an: v => { if (v !== undefined) { an = !!v; K.neu = true } return an }, markiere: u => { wahl = u; K.gewaehlt = u >= 0; platzKey = ''; K.neu = true }, zeige: u => { if (u !== zeig) { zeig = u; K.neu = true } },
    gehoert: (x, y, n) => Z ? gehoert(x, y, n) : -1, okt, bereit: () => bereit, mess: () => ({ happen: ms }), bannerListe: () => gezeigt, posten: () => sichtbar.map(([e, p]) => ({ x: e.x, y: e.y, haus: e.haus, text: e.t, px: p[0], py: p[1], dx: e.dx, dy: e.dy })),
    welt() { bereit = false; RT = Z = arbeit = null; ersatz.clear(); POSTEN.clear() },
    reiche() { Z = RD().zelltafel(); K.kugel.textur('reichZellen', { breite: GW, hoehe: GH, daten: Z, art: 'rgba16ui' }); K.kugel.textur('reichFarben', { breite: RD().zahl(), hoehe: 1, daten: RD().farben() }); ersatz.clear(); arbeit = tafel() },
    bild(t) { if (arbeit) weiter(HAPPEN); if (!bereit || !an || K.bedienung.zieht() || K.bedienung.unterwegs() || L.stufe() < 1 || t - platzT < 160) return; const k = L.k, key = [k.x, k.y, k.z, rang(), wahl, K.B, K.H, ...kasten()].join(); if (key === platzKey) { if (nachKey !== key && t - platzT > 400) { nachKey = key; suche(true) } return } platzKey = key; platzT = t; suche() },      // zweiter Blick: Wer auf seinem Hauptplatz keinen Platz bekam, zieht um
    aus() { tot = true; blatt?.close?.() } } });
}
// ── Notausschalter ?gk47=0: Fassung vor GK47, unverändert ──
else {
GK.auflage({ name: 'reiche', rang: 10, texturen: ['reichZellen', 'reichFarben'], werte: k => k.reiche.werte(),
  glsl: `
uniform usampler2D reichZellen;uniform sampler2D reichFarben;uniform int reichLv,reichWahlLv,reichZeigLv;uniform uint reichWahl,reichZeig;uniform float reichTon,reichAn;
// Wem gehört der Punkt? Zellen tragen (Kaiser, Reich, mittlere, unterste Einheit). Vier Nachbarzellen stimmen ab, Rauschen verbiegt die Grenze: keine Treppen.
float hs(vec2 p){p=vec2(mod(p.x,2400.),p.y);p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ra(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
uvec4 zl(ivec2 i){return texelFetch(reichZellen,ivec2((i.x%600+600)%600,clamp(i.y,0,299)),0);}
uvec4 wer(vec2 p){p-=.5;ivec2 i=ivec2(floor(p));vec2 f=fract(p);uvec4 a=zl(i),b=zl(i+ivec2(1,0)),c=zl(i+ivec2(0,1)),d=zl(i+1);
float A=(1.-f.x)*(1.-f.y),B=f.x*(1.-f.y),C=(1.-f.x)*f.y,D=f.x*f.y;float sa=A+(b.w==a.w?B:0.)+(c.w==a.w?C:0.)+(d.w==a.w?D:0.),sb=B+(c.w==b.w?C:0.)+(d.w==b.w?D:0.),sc=C+(d.w==c.w?D:0.);
if(sa>=sb&&sa>=sc&&sa>=D)return a;if(sb>=sc&&sb>=D)return b;if(sc>=D)return c;return d;}
vec3 reiche(vec3 g,vec2 ort,float wasser){if(reichAn<.5||wasser>.5)return g;
vec2 q=ort+(vec2(ra(ort*1.3),ra(ort*1.3+71.))-.5)*1.1+(vec2(ra(ort*4.),ra(ort*4.+37.))-.5)*.4;uvec4 m=wer(q);if(m.w==0u)return g;
int st=reichLv==0?0:1,sw=reichLv==0?1:reichLv;vec3 c=texelFetch(reichFarben,ivec2(int(m[st])-1,0),0).rgb;float b=bay();ivec2 o=ivec2(gl_FragCoord.xy);
bool wahl=reichWahl==0u||m[reichWahlLv]==reichWahl,zeig=reichZeig!=0u&&m[reichZeigLv]==reichZeig;
if(!wahl){float l=dot(g,vec3(.3,.55,.15));g=mix(vec3(l),g,.35)*.62;}
else{float s=reichWahl!=0u?max(reichTon,.34):reichTon;if(zeig)s+=.2;bool streif=m.x!=m.y&&reichLv==1&&((o.x+o.y)%8<2);if(streif)g=mix(g,texelFetch(reichFarben,ivec2(int(m.x)-1,0),0).rgb,.5*s+.12);g=mix(g,c*(.55+.6*dot(g,vec3(.33))),s);}
bool k1=false,k2=false,k3=false,w1=false,sg=false;const vec2 R[4]=vec2[4](vec2(1,0),vec2(0,1),vec2(-1,0),vec2(0,-1));
for(int i=0;i<4;i++){uvec4 n1=wer(q+R[i]*px),n3=wer(q+R[i]*px*2.6),n6=wer(q+R[i]*px*5.5);if(i<2){k1=k1||n1[st]!=m[st];w1=w1||n1[sw]!=m[sw];}k2=k2||(n3[st]!=m[st]);k3=k3||(n6[st]!=m[st]);if(reichWahl!=0u&&(n3[reichWahlLv]==reichWahl)!=(m[reichWahlLv]==reichWahl))sg=true;}
if(sg)return k1||w1?vec3(.17,.1,.05):vec3(.98,.86,.5);
if(k1)return vec3(.14,.08,.05);if(k2)return wahl?c:c*.55;if(k3&&b<.55)return wahl?mix(g,c,.8):g;if(w1&&((o.x>>1)+(o.y>>1))%3!=0)return wahl?c*.42:g*.4;return g;}` });

GK.teil('reiche', K => {
  const RD = () => K.reichdaten, L = K.lage, ersatz = new Map(); let an = true, wahl = -1, zeig = -1;
  const rang = () => K.leiste?.rang ? K.leiste.rang() : [0, 1, 1, 2, 3][Math.min(4, L.stufe())];
  // Ersatzplatz fürs Banner, wenn der eigentliche nicht im Bild ist: mittlerer Punkt des sichtbaren Teils, bleibt stehen, solange er zu sehen ist
  const proben = (P, lv) => { const [rb, ru] = K.leiste?.rand?.() || [0, 0], B = K.B - rb, H = K.H - ru; for (const u of ersatz.keys()) { const e = ersatz.get(u), p = L.aufZ(e[0], e[1]); if (e[2] !== lv || !p || p[0] < 40 || p[0] > B - 40 || p[1] < 60 || p[1] > H - 60) ersatz.delete(u) }
    if (L.norm() > 9) for (const [u, Q] of P) if (!ersatz.has(u) && Q.length > 5) { const M = Q.map(w => L.aufZ(...w)), a = M.reduce((s, p) => s + p[0], 0) / M.length, b = M.reduce((s, p) => s + p[1], 0) / M.length; let g = 0; M.forEach((p, i) => { if (Math.hypot(p[0] - a, p[1] - b) < Math.hypot(M[g][0] - a, M[g][1] - b)) g = i }); ersatz.set(u, [...Q[g], lv]); K.neu = true } };
  const banner = c => { if (!an || !RD().da()) return; const k = L.k, lv = rang(), [rb, ru] = K.leiste?.rand?.() || [0, 0], { B, H } = K, sk = L.norm() / k.z;
    for (const [u, x, y, d] of RD().marken(lv)) { if (wahl >= 0 && u !== wahl && lv >= 2) continue; const r = d * k.z * sk; if (r < (lv > 1 ? 34 : 15) && u !== wahl) continue; let p = L.aufZ(x + .5, y + .5); if (!p || p[0] < 30 || p[1] < 40 || p[0] > B - rb - 30 || p[1] > H - ru - 30) { const e = ersatz.get(u); p = e && e[2] === lv ? L.aufZ(e[0], e[1]) : null } if (!p) continue;
      const gr = Math.round(Math.max(17, Math.min(lv > 1 ? 20 : 30, 13 + r * .16))), s = r > 60 && lv < 2 ? 2 : 1.5, Z = []; let q = ''; for (const w of RD().einheit(u).name.split(' ')) { if ((q + ' ' + w).length > 17 && q) { Z.push(q); q = w } else q = q ? q + ' ' + w : w } Z.push(q);
      const text = r > 24 || u === wahl, X = Math.round(p[0]), Y = Math.round(p[1]); c.font = gr + 'px ' + K.schrift; const b = text ? Math.max(...Z.map(z => c.measureText(z).width)) / 2 + 4 : 18, h = text ? Z.length * gr * .86 : 0; if (!K.schilder.platz([X - b, Y - 21 * s, X + b, Y + h + 4])) continue;
      c.imageSmoothingEnabled = false; c.drawImage(K.wappen.von(u), X - 9 * s, Y - 21 * s, 18 * s, 21 * s); if (text) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#1e120a'; c.fillStyle = '#fbeec6'; Z.forEach((z, i) => { const yy = Y + gr * .55 + i * gr * .86; c.strokeText(z, X, yy); c.fillText(z, X, yy) }) } }
    const T = K.leiste?.texte?.()?.posts; if (T && L.norm() > 20) { let n = 0; const war = new Set(); for (const [a, b, , P] of RD().grenzen()) for (let j = 0; j < P.length; j += 2) { if (n > 4) return; const p = L.aufZ(P[j], P[j + 1]); if (!p || p[0] < 90 || p[0] > B - rb - 90 || p[1] < 120 || p[1] > H - ru - 90) continue; const t = T[GK.mix(a * 31 + b + j * 7) % T.length]; if (war.has(t) || !K.schilder.holz(p, t)) continue; war.add(t); n++ } } };
  // Antippen: ein Ort öffnet den Herrscher, dem er gehört (GK44: Stadtkarte), sonst das Land unter dem Finger
  GK.tipp('ort', 20, (k, px, py) => { const t = k.schilder.nahe(px, py), o = t && t[3], D = k.reichdaten; if (!o || !D.da() || !k.leiste.waehle) return false; const i = D.ortNr(o), q = i >= 0 && D.ort(i); if (!q || q[2] < 0) return false; if (k.lage.stufe() < 3) k.leiste.waehle(D.bei([q[3], q[4]], k.reiche.rang())); else k.leiste.waehle(q[2], i); return true });
  GK.tipp('land', 0, (k, px, py, w) => { const u = k.reichdaten.bei(w, k.reiche.rang()); if (u < 0 || !k.leiste.waehle) return false; k.leiste.waehle(u === k.reiche.wahl() ? -1 : u); return true });
  return { rang, banner, proben, wahl: () => wahl, an: v => { if (v !== undefined) { an = !!v; K.neu = true } return an }, markiere: u => { wahl = u; K.gewaehlt = u >= 0; K.neu = true }, zeige: u => { if (u !== zeig) { zeig = u; K.neu = true } },
    reiche() { K.kugel.textur('reichZellen', { breite: 600, hoehe: 300, daten: RD().zelltafel(), art: 'rgba16ui' }); K.kugel.textur('reichFarben', { breite: RD().zahl(), hoehe: 1, daten: RD().farben() }) },
    werte: () => { const lv = rang(), sp = u => u < 0 ? 1 : RD().einheit(u).spalte; return { reichLv: lv, reichWahlLv: sp(wahl), reichWahl: wahl + 1, reichZeigLv: lv, reichZeig: zeig + 1, reichTon: GK.kl(.62 - Math.log2(Math.max(1, L.norm() / 3)) * .11, .2, .62), reichAn: an && RD().da() ? 1 : 0 } } } });
}
