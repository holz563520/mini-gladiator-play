// WAS DIE DATEI TUT: Auflage „Wolken“ der Globuskarte (Phase GK): ziehende, gepunktete Wolken als Schale über der Kugel, ihr wandernder Schatten auf dem Land und leise Lichter auf dem Wasser.
// staerke(0 … 1) regelt alles zusammen; ist etwas ausgewählt (k.gewaehlt), lösen sich die Wolken von selbst auf. Ein nahtloses Rauschbild (128 × 128), drei Lagen im Shader.
// Bewegung in 10 Schritten je Sekunde (Bildschleife in gk.js), Hauptkern rechnet nichts. Vorlage: zweite Skizze. Besitzer: GK1, später GK50 (nur Farben) und GK51.
(() => {
const GLSL = `
uniform float uhr, wolkenAb, wolkenGr, wolkenDa; uniform sampler2D wolkenRausch;
// Dichte an einer Stelle der Welt; g0 = Größenstufe (ganze Zweierpotenz, darum nahtlos rund um die Welt)
float w1(vec2 w,float g0){vec2 q=vec2(w.x+w.y*.35,w.y*1.7)*g0/600.;return textureLod(wolkenRausch,q+vec2(uhr*.0035,0.),0.).r*.6+textureLod(wolkenRausch,q*3.+vec2(uhr*.013,uhr*.002),0.).g*.28+textureLod(wolkenRausch,q*7.+vec2(uhr*.034,0.),0.).r*.12;}
float wolke(vec2 w){float a=floor(wolkenGr),f=smoothstep(.35,.65,wolkenGr-a);float d=f<=0.?w1(w,exp2(a)):f>=1.?w1(w,exp2(a+1.)):mix(w1(w,exp2(a)),w1(w,exp2(a+1.)),f);return smoothstep(0.,.11,d-wolkenAb);}`;
GK.auflage({ name: 'wolken', rang: 30, texturen: ['wolkenRausch'],
  glsl: GLSL + `
vec3 wolken(vec3 g, vec2 ort, float wasser){
if(wasser>.5&&wolkenDa>.0){vec2 e=floor(gl_FragCoord.xy);vec2 z=vec2(floor(e.x/5.),floor(e.y/2.));float gl0=textureLod(wolkenRausch,ort/600.*exp2(floor(wolkenGr))*2.+vec2(uhr*.006,0.),0.).g;if(gl0>.58&&mod(e.y,2.)<1.&&fract(sin(dot(z,vec2(12.98,78.23)))*43758.5+uhr*.22)>.93)g*=1.16;}
if(wolkenDa>.02&&wolke(ort-vec2(9.,13.)*px*(mo<1.?.6:1.))*al*wolkenDa>bay()*.75+.2)g*=vec3(.68,.72,.8);return g;}`,
  werte: k => k.wolken.werte(),
  huelle: { hoehe: 1.018, da: k => k.wolken.da() > .02, glsl: GLSL + `
vec4 wolkenHuelle(vec2 ort, float s, float rand){float d=wolke(ort);if(d*wolkenDa*(1.-rand)<=bay()*.7+.12)return vec4(0.);float o=wolke(ort+vec2(-3.,-4.)*px),u2=wolke(ort+vec2(2.,5.)*px);
vec3 h=u2<.45?vec3(.62,.72,.8):o<.6?vec3(1.):d>.9?vec3(.93,.95,.95):vec3(.82,.88,.91);return vec4(h*mix(vec3(.5,.6,.72),vec3(1.),clamp(s*1.35-.45,0.,1.)),1.);}` } });

GK.teil('wolken', k => {
  let soll = 1, da = 1;
  { const n = 128, D = new Uint8Array(n * n * 4), w = t => t * t * (3 - 2 * t), h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v) };
    const ra = (x, y, p, s) => { const X = x / n * p, Y = y / n * p, a = Math.floor(X), b = Math.floor(Y), u = w(X - a), v = w(Y - b), q = (i, j) => h((a + i) % p, (b + j) % p, s); return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; [4, 8, 16, 32].forEach((p, o) => { a += ra(x, y, p, o) * .5 ** o; b += ra(x, y, Math.min(64, p * 2), o + 9) * .5 ** o }); D.set([a / 1.875 * 255, b / 1.875 * 255, 0, 255], (y * n + x) * 4) }
    k.kugel.textur('wolkenRausch', { breite: n, hoehe: n, daten: D, wdh: true, glatt: true }) }
  return { staerke: v => { soll = GK.kl(v, 0, 1); k.neu = true }, da: () => da,
    werte: () => { const z = k.lage.norm(); return { uhr: k.uhr, wolkenGr: Math.max(0, Math.log2(z / 2.4)), wolkenAb: k.lage.morph() < .5 ? .56 : z < 18 ? .6 : .64, wolkenDa: da } },
    bild: (t, dt) => { const s = k.gewaehlt ? 0 : soll; if (da !== s) { da = Math.abs(s - da) < .06 ? s : da + Math.sign(s - da) * dt / 400; k.neu = true } } } });
})();
