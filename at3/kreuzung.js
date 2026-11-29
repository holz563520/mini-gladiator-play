// WAS DIE DATEI TUT: Saubere Kreuzungen und Einmündungen der Weltstraßen im Bodenbild von Arena Theory 3.0 (Schritt N7d3a). Reine Rechnung ohne Bildschirm.
// Bisher hatte jede Erdzelle einen Rang (den höchsten ihrer Verbindungen): in einer Kreuzungszelle trugen alle Äste den Belag der größten Straße, an der
// Zellkante sprang er hart um, und die Lage (strassenbelag.js lage, Fenster 9 × 9) sah am Knoten zwei Straßen zugleich (Zickzack, heller Fleck).
// Jetzt: 1) Rang je Ausgang einer Zelle aus den Läufen des Netzes (strassen.js N5d), 16 Bit je Zelle. 2) In Kreuzungszellen (3 oder 4 Ausgänge, kein Ort)
// gehört jedes Feld zu dem Ausgang, dessen Lauf (weltgen.js wegLinienFein, genau wie gestempelt) am nächsten liegt. Die zwei Ausgänge mit dem höchsten Rang
// bilden die durchgehende Straße (bei Gleichstand das geradeste Paar), die übrigen sind Äste. bodenbild.js rechnet die Lage nur aus Feldern derselben
// Gruppe und lässt die durchgehende Straße mit sauberer Kante über die Einmündung laufen; der Ast endet ausgefranst daran, mit kleinem Trichter.
// Kerne: Bildkern (Hintergrund). Ausgänge einmal je Welt in Zeitanteilen; Zelldaten nur für sichtbare Kreuzungszellen, gemerkt (höchstens 32, je ~18 KB).
// Kosten unabhängig von der Weltgröße. Nur Bild: Lauf, Breite und Begehbarkeit unverändert. Notausschalter ?n7d3a=0.
// Wiederverwendet: Läufe und Ränge aus strassen.js (N5d), Lauflinien aus weltgen.js (N7h2), Vorrang wert() wie strassen.js.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n7d3a=0/.test(root.location.search||''));
var GW=600, GH=300, N=GW*GH, ZF=1024, WX=GW*ZF, R=20, RS=2*R+1, BS=8, NB=ZF/BS, MAXZ=32;
function wert(c){return (c&7)*2+(c&8?0:1)}
function aus4(w){return(w&1)+(w>>1&1)+(w>>2&1)+(w>>3&1)}
// Richtung von Zelle i zur Nachbarzelle j (0 Ost, 1 Süd, 2 West, 3 Nord wie strassen.js nb), −1 = nicht benachbart
function richtung(i,j){var xi=i%GW,yi=(i/GW)|0,xj=j%GW,yj=(j/GW)|0,dx=xj-xi;if(dx>1)dx-=GW;else if(dx<-1)dx+=GW;
 if(yi===yj){if(dx===1)return 0;if(dx===-1)return 2}else if(dx===0){if(yj===yi+1)return 1;if(yj===yi-1)return 3}return -1}

// Rang je Ausgang: ZA[i] = 4 × 4 Bit (Ausgang q in Bit 4q…4q+3: Rang 1–4, Bit 3 Karawane). In Stücken (k0…k1 Verbindungen) rechenbar.
function ausgaenge(J,ZA,k0,k1){if(!J||!J.fertig)return null;ZA=ZA||new Uint16Array(N);k0=k0|0;k1=k1==null?J.nK:Math.min(J.nK,k1);
 for(var k=k0;k<k1;k++){var b=J.er[k];if(b&16)continue;var c=b&15,p0=J.p0[k],p1=J.p0[k+1];
  for(var x=p0+1;x<p1;x++){var i=J.pfad[x-1],j=J.pfad[x],r=richtung(i,j);if(r<0)continue;setz(ZA,i,r,c);setz(ZA,j,r^2,c)}}
 return ZA}
function setz(ZA,i,q,c){var s=q*4,alt=(ZA[i]>>s)&15;if(!alt||wert(c)>wert(alt))ZA[i]=(ZA[i]&~(15<<s))|(c<<s)}

// Kreuzungen einer Welt: K = {seed, A, G (weltgen), Z (Belagkarte), ZA}. Zelldaten gemerkt.
function neu(seed,A,G,Z,ZA){return{seed:seed>>>0,A:A,G:G,Z:Z,ZA:ZA,m:new Map(),li:-1,lz:null,n:0}}
// Ist Zelle i eine Kreuzungszelle mit Belag?
function istKreuz(K,i){var A=K.A,w=A.weg[i]&15;return K.Z[i]&&aus4(w)>=3&&!(A.ort[i]&15)}
function zelle(K,i){if(i===K.li)return K.lz;var z=K.m.get(i);if(z===undefined){z=istKreuz(K,i)?bau(K,i):null;if(K.m.size>=MAXZ){K.m.delete(K.m.keys().next().value)}K.m.set(i,z)}else{K.m.delete(i);K.m.set(i,z)}
 K.li=i;K.lz=z;return z}
function bau(K,i){var A=K.A,zx=i%GW,zy=(i/GW)|0,w=A.weg[i]&15,L=K.G.wegLinienFein(K.seed,A,zx,zy,8),Q=[],q,n=0;
 for(q=0;q<4;q++)if(w>>q&1){var l=L[n++];if(!l)return null;Q.push({q:q,x:l.x,y:l.y})}
 if(Q.length<3)return null;
 var cz=K.Z[i],za=K.ZA?K.ZA[i]:0,code=[0,0,0,0];
 for(q=0;q<4;q++){var c=(za>>(q*4))&15;code[q]=c?c|(cz&0x30):cz}                   // Bauweise (Bohlen, Knüppel, Sand) bleibt die der Zelle
 // durchgehendes Paar: höchster Rang, bei Gleichstand gegenüberliegend, dann Summe
 var best=null,bw=-1;
 for(var a=0;a<Q.length;a++)for(var b=a+1;b<Q.length;b++){var qa=Q[a].q,qb=Q[b].q,wa=wert(code[qa]),wb=wert(code[qb]),
  s=Math.min(wa,wb)*64+((qa^2)===qb?32:0)+Math.max(wa,wb);if(s>bw){bw=s;best=[qa,qb]}}
 var durch=[0,0,0,0];durch[best[0]]=1;durch[best[1]]=1;
 var dc=wert(code[best[0]])>=wert(code[best[1]])?code[best[0]]:code[best[1]];
 var jx=Q[0].x[Q[0].x.length-1],jy=Q[0].y[Q[0].y.length-1];
 var z={zx:zx,zy:zy,Q:Q,code:code,durch:durch,dc:dc,jx:jx,jy:jy,fein:new Uint8Array(RS*RS),grob:new Uint8Array(NB*NB)};
 // fein: je Feld im Umkreis R um den Knoten der nächste Lauf, erst bei Bedarf (ausgang)
 // grob: Läufe als dicke Linie ins Raster (8 × 8 Felder je Block), Streit = 255
 var ox=zx*ZF,oy=zy*ZF;
 for(var k=0;k<Q.length;k++){var X=Q[k].x,Y=Q[k].y,lab=k+1;
  for(var p=1;p<X.length;p++){var ax=X[p-1],ay=Y[p-1],bx=X[p],by=Y[p],st=Math.max(1,Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay))/4));
   for(var s2=0;s2<=st;s2++){var px=ax+(bx-ax)*s2/st-ox,py=ay+(by-ay)*s2/st-oy,bx0=Math.floor(px/BS),by0=Math.floor(py/BS);
    for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var gx=bx0+dx,gy=by0+dy;if(gx<0||gy<0||gx>=NB||gy>=NB)continue;var o=gy*NB+gx,v=z.grob[o];
     if(!v)z.grob[o]=lab;else if(v!==lab)z.grob[o]=255}}}}
 K.n++;return z}
// Vorrang der durchgehenden Straße (Felder): am Knoten liegen alle Läufe gleich nah, die durchgehende gewinnt bis 1,5 Felder
var VOR=1.5;
// Index (in Q) des nächsten Laufs zu Punkt x,y (Weltfelder); nur Abschnitte innerhalb von rad um den Punkt zählen, sonst alle
function naechst(z,x,y,rad){var bi=0,bd=1e18,Q=z.Q;
 for(var pass=0;pass<2;pass++){for(var k=0;k<Q.length;k++){var X=Q[k].x,Y=Q[k].y;
   for(var p=1;p<X.length;p++){var ax=X[p-1],ay=Y[p-1],bx=X[p],by=Y[p];
    if(pass===0&&(Math.min(ax,bx)>x+rad||Math.max(ax,bx)<x-rad||Math.min(ay,by)>y+rad||Math.max(ay,by)<y-rad))continue;
    var vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy,t=l2?((x-ax)*vx+(y-ay)*vy)/l2:0;if(t<0)t=0;else if(t>1)t=1;var ex=ax+vx*t-x,ey=ay+vy*t-y,d=ex*ex+ey*ey;d=Math.sqrt(d)-(z.durch[Q[k].q]?VOR:0);
    if(d<bd){bd=d;bi=k}}}
  if(bd<1e18)break}
 return bi}
// Ausgang (0–3) des Felds X,Y in Kreuzungszelle z
function ausgang(z,X,Y){var fx=X-(z.jx-R),fy=Y-(z.jy-R),k;
 if(fx>=0&&fy>=0&&fx<RS&&fy<RS){var o=fy*RS+fx;k=z.fein[o]-1;if(k<0){k=naechst(z,X+.5,Y+.5,R+12);z.fein[o]=k+1}}
 else{var lx=X-z.zx*ZF,ly=Y-z.zy*ZF,gx=lx>>3,gy=ly>>3,v=gx>=0&&gy>=0&&gx<NB&&gy<NB?z.grob[gy*NB+gx]:0;k=v&&v!==255?v-1:naechst(z,X+.5,Y+.5,48)}
 return z.Q[k].q}
function norm(X){X%=WX;return X<0?X+WX:X}
// Gruppe eines Felds: 0 = keine Kreuzungszelle, 1 = durchgehende Straße, 2 + q = Ast zum Ausgang q
function gruppe(K,X,Y){X=norm(X);if(Y<0||Y>=GH*ZF)return 0;var z=zelle(K,(Y>>10)*GW+(X>>10));if(!z)return 0;var q=ausgang(z,X,Y);return z.durch[q]?1:2+q}
// Belagcode eines Felds: in Kreuzungszellen der seines Ausgangs, sonst zc (Code der Zelle)
function code(K,X,Y,zc){X=norm(X);if(Y<0||Y>=GH*ZF)return zc;var z=zelle(K,(Y>>10)*GW+(X>>10));if(!z)return zc;return z.code[ausgang(z,X,Y)]}
// Code der durchgehenden Straße der Zelle unter X,Y (0 = keine Kreuzung)
function durchCode(K,X,Y){X=norm(X);var z=zelle(K,(Y>>10)*GW+(X>>10));return z?z.dc:0}

var KR={AUS:AUS,R:R,ausgaenge:ausgaenge,neu:neu,zelle:zelle,gruppe:gruppe,code:code,durchCode:durchCode,richtung:richtung,wert:wert};
if(typeof module!=='undefined'&&module.exports)module.exports=KR;else root.AT3KREUZUNG=KR;
})(typeof self!=='undefined'?self:this);
