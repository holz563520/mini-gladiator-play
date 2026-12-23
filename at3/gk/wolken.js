// WAS DIE DATEI TUT: Auflage „Wolken“ der Globuskarte (Phase GK, GK1): ziehende, gepunktete Wolken als Schale über der Kugel, ihr wandernder Schatten auf dem Land und leise Lichter auf dem Wasser.
// staerke(0 … 1) regelt alles zusammen; ist etwas ausgewählt (k.gewaehlt), lösen sich die Wolken von selbst auf. Ein nahtloses Rauschbild (128 × 128, vier Muster in den vier Farbkanälen).
// Keine Wiederholung: vier Lagen laufen mit teilerfremden ganzen Zahlen um die Welt und sind gegeneinander gedreht, das gemeinsame Muster schließt sich erst nach einer ganzen Weltumrundung, ohne Naht bei x = 0.
// Kein Sprung beim Zoomen: Größe in Zweierschritten, überblendet und auf gleiche Dichte gebracht. An den Polen der Kugel gilt dasselbe Rauschen in Polarlage, darum keine Strahlen.
// Bewegung in 10 Schritten je Sekunde (Bildschleife in gk.js), Hauptkern rechnet nichts. Notausschalter ?gk1w=0. Vorlage: zweite Skizze. Besitzer: GK1, später GK50 (nur Farben) und GK51.
(() => {
const GLSL = `
uniform float uhr, wolkenAb, wolkenGr, wolkenDa, wolkenLi; uniform sampler2D wolkenRausch;
float wl4(vec2 a,vec2 b,vec2 c,vec2 d){return textureLod(wolkenRausch,a+vec2(uhr*.0032,0.),0.).r*.3+textureLod(wolkenRausch,b+vec2(uhr*.0041,uhr*.0006)+.37,0.).g*.27+textureLod(wolkenRausch,c+vec2(uhr*.011,uhr*.002)+.71,0.).b*.27+textureLod(wolkenRausch,d+vec2(uhr*.026,0.)+.13,0.).a*.16;}
// Dichte an einer Stelle der Welt; g = 1, 2, 4 …: Jede Lage zählt um die Welt eine ganze Zahl Kacheln (nahtlos), die Zahlen sind teilerfremd (keine gemeinsame Wiederholung)
float w1(vec2 w,float g){float x=w.x/600.,y=(w.y-150.)/600.;
return wl4(vec2(g*x+g*.31*y,g*1.73*y),vec2((g+1.)*x-g*.62*y,x+g*1.57*y),vec2((3.*g+1.)*x+g*1.3*y,-x+g*4.9*y),vec2((7.*g-2.)*x-g*2.2*y,2.*x+g*11.3*y));}
// Polarlage: gleiche Muster, gleiche Größe, flach über der Kappe
float w2(vec2 w,float g){float s=w.y<150.?0.:1.,d=s>.5?300.-w.y:w.y,a=w.x*.010471976;vec2 p=d*vec2(cos(a),s>.5?-sin(a):sin(a))/600.*g+s*.43;mat2 r=mat2(.8,.6,-.6,.8);return wl4(p*1.3,r*p*1.71,r*r*p*4.3,p.yx*9.1);}
float w3(vec2 w,float a){float g=exp2(a),d=min(w.y,300.-w.y),p=(1.-mo)*smoothstep(82.,52.,d);if(p<=0.)return w1(w,g);if(p>=1.)return w2(w,g);float v=mix(w1(w,g),w2(w,g),p);return .5+(v-.5)/sqrt(p*p+(1.-p)*(1.-p));}
float wolke(vec2 w){float a=floor(wolkenGr),f=smoothstep(.2,.8,wolkenGr-a),d;if(f<=0.)d=w3(w,a);else if(f>=1.)d=w3(w,a+1.);else d=.5+(mix(w3(w,a),w3(w,a+1.),f)-.5)/sqrt(f*f+(1.-f)*(1.-f));return smoothstep(0.,.11,d-wolkenAb);}`;
GK.auflage({ name: 'wolken', rang: 30, texturen: ['wolkenRausch'],
  glsl: GLSL + `
vec3 wolken(vec3 g, vec2 ort, float wasser){if(wolkenDa<=0.)return g;
// Lichter hängen am Wasser, nicht am Bildschirm: Raster aus ganzen Kartenpunkten der Welt (auf der Kugel Bildpunkte)
if(wasser>.5&&wolkenLi>.5){float pz=exp2(floor(log2(px)+.01));vec2 e=mo<1.?floor(gl_FragCoord.xy):floor(ort/pz+.001),z=vec2(floor(e.x/5.),floor(e.y/2.));z=mod(z,4096.);if(textureLod(wolkenRausch,ort/600.*exp2(floor(wolkenGr))*2.+vec2(uhr*.006,0.),0.).g>.58&&mod(e.y,2.)<1.&&fract(sin(dot(z,vec2(12.98,78.23)))*43758.5+uhr*.22)>.93)g*=1.16;}
if(wolkenDa>.02&&wolke(ort-amBild(vec2(9.,13.))*(mo<1.?.6:1.))*al*wolkenDa>bay()*.75+.2)g*=vec3(.68,.72,.8);return g;}`,
  werte: k => k.wolken.werte(),
  // Abend- und Nachtfarben: derselbe Ton der Stunde wie auf dem Land (GK50, licht.js); ohne ihn (?gk50=0) wie bisher
  huelle: { hoehe: 1.018, da: k => k.wolken.da() > .02, werte: k => ({ ...k.wolken.werte(), ...k.licht?.werte?.() }), get glsl() { return (GK.licht?.glsl || 'vec4 lichtBei(){return vec4(1.);}vec3 lichtTon(vec3 g,vec4 L){return g;}') + GLSL + `
vec4 wolkenHuelle(vec2 ort, float s, float rand){float d=wolke(ort);if(d*wolkenDa*(1.-rand)<=bay()*.7+.12)return vec4(0.);float o=wolke(ort+amBild(vec2(-3.,-4.))),u2=wolke(ort+amBild(vec2(2.,5.)));
vec3 h=u2<.45?vec3(.62,.72,.8):o<.6?vec3(1.):d>.9?vec3(.93,.95,.95):vec3(.82,.88,.91);return vec4(lichtTon(h*mix(vec3(.5,.6,.72),vec3(1.),clamp(s*1.35-.45,0.,1.)),lichtBei()),1.);}` } } });

GK.teil('wolken', k => {
  let soll = /[?&]gk1w=0\b/.test(location.search) ? 0 : 1, da = soll;
  { const n = 128, D = new Uint8Array(n * n * 4), w = t => t * t * (3 - 2 * t), h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v) };
    const lage = (p, s) => { const F = new Float32Array(p * p); for (let i = 0; i < p * p; i++) F[i] = h(i % p, i / p | 0, s); const X = Array.from({ length: n }, (_, i) => { const x = i / n * p, a = Math.floor(x); return [a, (a + 1) % p, w(x - a)] }); return (x, y) => { const [a, b, u] = X[x], [c, d, v] = X[y]; return (F[c * p + a] * (1 - u) + F[c * p + b] * u) * (1 - v) + (F[d * p + a] * (1 - u) + F[d * p + b] * u) * v } };
    for (let q = 0; q < 4; q++) { const L = [q === 1 ? 5 : 4, 8, 16, q ? 64 : 32].map((p, o) => lage(p, o + q * 9)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) D[(y * n + x) * 4 + q] = (L[0](x, y) + L[1](x, y) * .5 + L[2](x, y) * .25 + L[3](x, y) * .125) / 1.875 * 255 }
    k.kugel.textur('wolkenRausch', { breite: n, hoehe: n, daten: D, wdh: true, glatt: true }) }
  return { staerke: v => { soll = GK.kl(v, 0, 1); k.neu = true }, da: () => da,
    // Menge: vom Globus aus dicht, in der Nähe dünner, ohne Schwelle; Größe: ein Muster ist auf jeder Stufe gleich viele Bildpunkte groß
    werte: () => { const z = k.lage.norm(), n = Math.log2(Math.max(1, z / 3)); return { uhr: k.uhr, wolkenGr: Math.max(0, Math.log2(z / 1.4)), wolkenAb: .522 + GK.weich(0, 4.5, n) * .066, wolkenDa: da, wolkenLi: k.sparen.licht() ? 1 : 0 } },
    bild: (t, dt) => { const s = k.gewaehlt || !k.sparen.wolken() ? 0 : soll; if (da !== s) { da = Math.abs(s - da) < .06 ? s : da + Math.sign(s - da) * dt / 400; k.neu = true } } } });
})();
