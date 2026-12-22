// WAS DIE DATEI TUT: Auflage „Reiche“ der Globuskarte (Phase GK): Gebietston, ausgefranste Grenzen, Hervorheben, Banner mit Wappen und Namen, Grenzschilder, Antippen von Land und Orten.
// Alles aus der Zelltafel in reichdaten.js; Auswählen, Hervorheben und Rangwechsel malen keine Kachel neu. k.reiche: markiere(u | -1) · zeige(u | -1) (unter der Maus) · an(ja) · rang()
// Hauptkern nur Schrift, Gebiete rechnet der Shader. Vorlage: zweite Skizze. Besitzer: GK47 (GK49 bringt andere Färbungen über linsen.js).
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
