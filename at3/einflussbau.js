// WAS DIE DATEI TUT: N17b Einflussbereich beim Bauen (B14, AT3_GEBAEUDE.md 10.4): kein fester Bau-Rand, gebaut wird im eigenen Einflussbereich. Raster je Kartenstück
// (8 × 8 Zellen zu je 8 × 8 Feldern): eigener Einfluss aus Gebäuden (Umkreis je Art), eigenen Wegen (schmaler Streifen), Ansprüchen (ganze Flächen) und dem
// Start-Anspruch um den Startplatz und um jeden weiteren gepachteten Park (N18a, z.prk); fremder Einfluss aus Orten (Ortsfläche wie ortsflaeche.js, dazu ein Rand) bremst. Bauen geht, wo eigener Einfluss größer als
// fremder ist; eigene Gebäude- und Wegfelder gehen immer. Liefert den Rand (eigener Bereich, fremde Orte) als Linien für die Karte.
// Kerne: nur Weltkern (und Node-Tests), nie auf dem Hauptkern (Regel 13). Rechnung nur bei Änderung: bau.js merkt geänderte Kartenstücke (b.ein), daraus werden nur
// diese Stücke und ihre Nachbarn neu gerechnet; Ergebnis je Stück gemerkt (nicht im Spielstand, nicht im Fingerabdruck). Kosten je Prüfung: ein Map-Zugriff.
// Riesenwelt (Regel 14): Kosten hängen nur von gebauten Stücken und nahen Orten ab, nie von der Weltgröße.
// Ansprüche (Kauf, Pfand, Vertrag, Geschenk, Statthalterschaft, Erbe) kommen mit ihren Schritten (P3, N18a); hier nur Befehl einflussAnspruch und Spielstand (z.einf).
// Startkern (Fix 07.12.2026): ±START_KERN Zellen um Startplatz und jeden gepachteten Park zählen mit ORT_P+1, also immer als eigener Grund, auch wenn der Start in
// oder an einem Ort liegt (vorher fand dort weder die Bauhütte noch die First Loop Platz, z. B. ?nosave Seed 1 am ersten Dorf). Außerhalb bremsen Orte wie bisher.
// Zahlen sind Vorschläge (Regel 11): R_ART, WEG_R, START_R, START_P, START_KERN, ANSPR_P, ORT_P, ORT_RAND. Ohne Startplatz (kein z.war/z.gla) gilt keine Grenze (wie vorher).
// Notausschalter ?n17b=0: keine Prüfung, kein Rand. Wiederverwendet: Ortspunkt (weltgen.js), Größe (orte.js), Planfläche (aussenposten.js halb) wie ortsflaeche.js imOrt.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n17b=0/.test(root.location.search||''));
var ST=64, Z=8, ZS=8, WX=64*9600, WY=64*4800, ZWX=WX/Z;
var R_ART=[0,3,3,4,3,5,6,2];          // Umkreis in Zellen je Gebäudeart (bau.js ART_NAME): Lager, Werkstatt, Unterkunft, Küche, Jägerhütte, Anlage (Arena), Häuschen
var WEG_R=1, START_R=48, START_P=8, START_KERN=6, ANSPR_P=32, ORT_P=16, ORT_RAND=4, MAX_ANSPR=64, MAX_RES=4096, MAX_STK=128;
var ANSPR_ART=['kauf','pfand','vertrag','geschenk','statthalter','erbe'];
var B_OK=1, B_EIGEN=2, B_FREMD=4;
function um(X){return X<0?X+WX:X>=WX?X-WX:X}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports){try{return require('./'+f)}catch(e){return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts(f+(root.location&&root.location.search||''))}catch(e){}}return root[g]||null}
function WG(){return lade('AT3WG','weltgen.js')}
function OR(){return lade('AT3ORTE','orte.js')}
function AP(){return lade('AT3POSTEN','aussenposten.js')}

// ── Start und Ansprüche ──
function start(z){var w=z.war,g=z.gla;if(w&&(w.sx||w.sy))return[w.sx,w.sy];if(g&&(g.sx||g.sy))return[g.sx,g.sy];return null}
// N18a: jeder Park (z.prk.n, gepachtet) gibt denselben Anspruch wie der Startplatz; Mitte des Rands = angesehener Park
function plaetze(z){var L=[],s=start(z);if(s)L.push(s);var P=z.prk;if(P&&P.n)P.n.forEach(function(p){L.push([p.x,p.y])});return L}
function mitte(z){var P=z.prk,p=P&&P.n&&P.n[P.akt];return p?[p.x,p.y]:start(z)}
function aktiv(z){return !AUS&&!!z&&(!!start(z)||!!(z.prk&&z.prk.n&&z.prk.n.length))}
function neuE(){return{v:1,ans:[]}}
var ARTEN={einflussAnspruch:function(w){return !!w&&typeof w==='object'&&[w.x,w.y,w.w,w.h].every(function(v){return v===(v|0)})&&w.x>=0&&w.x<WX&&w.y>=0&&w.y<WY&&w.w>=1&&w.h>=1&&w.w<=4096&&w.h<=4096&&
 (w.art==null||ANSPR_ART.indexOf(w.art)>=0)&&(w.weg==null||typeof w.weg==='boolean')}};
function befehl(z,art,w){if(art!=='einflussAnspruch'||AUS)return;if(!z.einf)z.einf=neuE();var E=z.einf,a=ANSPR_ART.indexOf(w.art||'kauf');
 var i=E.ans.findIndex(function(q){return q[0]===w.x&&q[1]===w.y&&q[2]===w.w&&q[3]===w.h});
 if(w.weg){if(i>=0)E.ans.splice(i,1)}else if(i<0&&E.ans.length<MAX_ANSPR)E.ans.push([w.x,w.y,w.w,w.h,a<0?0:a]);E.v++}
function abdruck(E,f){f(-1717);f(E.ans.length);E.ans.forEach(function(q){f(q[0]);f(q[1]);f(q[2]);f(q[3]);f(q[4])})}
function stand(E){return{v:E.v|0,ans:E.ans.map(function(q){return q.slice()})}}
function ausStand(d){if(!d||!Array.isArray(d.ans)||d.ans.length>MAX_ANSPR)return null;var ok=d.ans.every(function(q){return Array.isArray(q)&&q.length===5&&q.every(function(v){return v===(v|0)})&&q[4]>=0&&q[4]<ANSPR_ART.length});
 return ok?{v:(d.v|0)||1,ans:d.ans.map(function(q){return q.slice()})}:null}

// ── Zustand im Speicher (je z, nicht gesichert) ──
function zst(z){var S=z._einS;var B=z.bau,sk=plaetze(z),key=sk.join(';'),ev=z.einf?z.einf.v:0,ans=z.einf?z.einf.ans:null;
 if(!S||S.welt!==z.wg){S={welt:z.wg,bau:null,sum:new Map(),res:new Map(),ort:new Map(),key:null,ev:-1,v:0,ms:0,neu:0};try{Object.defineProperty(z,'_einS',{value:S,writable:true,configurable:true})}catch(e){z._einS=S}}
 if(S.key!==key||S.ev!==ev){S.key=key;S.ev=ev;S.res.clear();S.v++;S.claims=claims(sk,ans)}
 if(S.bau!==B){S.bau=B;S.sum.clear();S.res.clear();S.v++;if(B){B.ein=new Set();B.st.forEach(function(s,k){summe(S,B,k)})}}
 else if(B&&B.ein&&B.ein.size){B.ein.forEach(function(k){summe(S,B,k);var cx=Math.floor(k/8192),cy=k%8192;for(var v=-1;v<=1;v++)for(var u=-1;u<=1;u++)S.res.delete(((cx+u+9600)%9600)*8192+cy+v)});B.ein.clear();S.v++}
 else if(B&&!B.ein)B.ein=new Set();
 return S}
// Ansprüche als Zellrechtecke [x0,y0,x1,y1,P] (Zellen, x unverpackt), Start zuerst
function claims(P,ans){var L=[];P.forEach(function(sk){var cx=Math.floor(sk[0]/Z),cy=Math.floor(sk[1]/Z);L.push([cx-START_R,cy-START_R,cx+START_R,cy+START_R,START_P]);L.push([cx-START_KERN,cy-START_KERN,cx+START_KERN,cy+START_KERN,ORT_P+1])});      // Startkern: der eigene Parkgrund zählt immer, auch im Ort
 (ans||[]).forEach(function(q){L.push([Math.floor(q[0]/Z),Math.floor(q[1]/Z),Math.floor((q[0]+q[2]-1)/Z),Math.floor((q[1]+q[3]-1)/Z),ANSPR_P])});return L}
// Summe eines Stücks: je Zelle größter Umkreis (Gebäude R_ART, Weg WEG_R), −1 = nichts Eigenes
function summe(S,B,k){var s=B.st.get(k);if(!s){S.sum.delete(k);return}var a=new Int8Array(64).fill(-1),n=0;
 for(var q=0;q<4096;q++){var r=-1,ar=s.art[q],w=s.weg[q];if(ar)r=R_ART[ar]||1;else if(w&&!(w&8)&&(w&7))r=WEG_R;if(r<0)continue;var c=((q>>9)<<3)|((q&63)>>3);if(r>a[c]){if(a[c]<0)n++;a[c]=r}}
 if(n)S.sum.set(k,a);else S.sum.delete(k)}
function eigenFeld(z,X,Y){var b=z.bau,s=b&&b.st.get((X>>6)*8192+(Y>>6));if(!s)return false;var q=((Y&63)<<6)|(X&63),w=s.weg[q];return !!s.art[q]||(!!w&&!(w&8))}

// ── Fremd: Orte nahe einer Erdzelle (gemerkt je Erdzelle) ──
var HALB_ERS=[0,54,87,66,87];
function orteBei(S,z,ex,ey){var k=ex*1000+ey,L=S.ort.get(k);if(L)return L;L=[];var w=z.wg,G=WG();
 if(w&&w.ans&&w.ans.ort&&G){var A=w.ans,O=OR(),P=AP(),seed=w.seed>>>0;
  for(var v=-1;v<=1;v++)for(var u=-1;u<=1;u++){var X=((ex+u)%G.GW+G.GW)%G.GW,Y=ey+v;if(Y<0||Y>=G.GH)continue;var c=Y*G.GW+X,a=A.ort[c]&15;if(!a||a>4)continue;
   try{var p=G.ortPunkt(seed,A,X,Y),h=HALB_ERS[a],nr=O&&O.ortNr&&A.orte?O.ortNr(A,c):null;if(nr!=null&&P&&P.halb&&O.groesse)h=P.halb(O.groesse(seed,A,nr));
    L.push([p[0]+(ex+u-X)*G.ZF,p[1],h])}catch(e){}}}      // Probewelten ohne volle Erde: Ort übergehen
 if(S.ort.size>4096)S.ort.clear();S.ort.set(k,L);return L}
function fremd(L,fx,fy){var best=0;for(var i=0;i<L.length;i++){var o=L[i],dx=fx-o[0];dx-=Math.round(dx/WX)*WX;var d=Math.max(Math.abs(dx),Math.abs(fy-o[1]))-o[2],v;
  if(d<=0)v=ORT_P;else{v=ORT_RAND+1-Math.ceil(d/Z);if(v<0)v=0}if(v>best)best=v}return best}

// ── Ergebnis je Kartenstück: je Zelle Bits B_OK / B_EIGEN / B_FREMD ──
function ergebnis(z,S,cx,cy){cx=((cx%9600)+9600)%9600;var k=cx*8192+cy,r=S.res.get(k);if(r)return r;var t0=Date.now();r=new Uint8Array(64);
 var Q=[];for(var v=-1;v<=1;v++)for(var u=-1;u<=1;u++){var kk=((cx+u+9600)%9600)*8192+cy+v,a=S.sum.get(kk);if(!a)continue;
  for(var c=0;c<64;c++)if(a[c]>=0)Q.push((cx+u)*ZS+(c&7),(cy+v)*ZS+(c>>3),a[c])}
 var fx0=cx*ST,fy0=cy*ST,OL=fy0>=0&&fy0<WY?orteBei(S,z,Math.floor(fx0/1024),Math.floor(fy0/1024)):[];
 for(var c2=0;c2<64;c2++){var zx=cx*ZS+(c2&7),zy=cy*ZS+(c2>>3),e=0,i;
  for(i=0;i<S.claims.length;i++){var C=S.claims[i],ux=zx;if(ux<C[0]-ZWX/2)ux+=ZWX;else if(ux>C[2]+ZWX/2)ux-=ZWX;if(ux>=C[0]&&ux<=C[2]&&zy>=C[1]&&zy<=C[3]&&C[4]>e)e=C[4]}
  for(i=0;i<Q.length;i+=3){var dx=Math.abs(zx-Q[i]),dy=Math.abs(zy-Q[i+1]),R=Q[i+2];if(dx>R||dy>R||dx*dx+dy*dy>R*R+R)continue;var w=R+1-Math.max(dx,dy);if(w>e)e=w}
  var f=OL.length?fremd(OL,zx*Z+4,zy*Z+4):0;r[c2]=(e>0&&e>f?B_OK:0)|(e>0?B_EIGEN:0)|(f>0?B_FREMD:0)}
 if(S.res.size>=MAX_RES)S.res.clear();S.res.set(k,r);S.neu++;S.ms+=Date.now()-t0;return r}

// ── Prüfen: null = erlaubt, sonst Grund ──
function verbot(z,X,Y){if(!aktiv(z)||Y<0||Y>=WY)return null;if(eigenFeld(z,X,Y))return null;var S=zst(z),r=ergebnis(z,S,X>>6,Y>>6),b=r[(((Y&63)>>3)<<3)|((X&63)>>3)];
 return b&B_OK?null:b&B_EIGEN?'foreign_influence':'no_influence'}
function zelle(z,X,Y){if(!aktiv(z))return B_OK|B_EIGEN;var S=zst(z);return ergebnis(z,S,X>>6,Y>>6)[(((Y&63)>>3)<<3)|((X&63)>>3)]}

// ── Rand für die Karte: Kanten zwischen Zellen mit verschiedenem Bit, zusammengefasst zu Linien in Feldern [x0,y0,x1,y1,…] ──
function rand(z){if(!aktiv(z))return null;var S=zst(z),t0=Date.now(),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,sk=mitte(z),scx=Math.floor(sk[0]/Z);
 function box(a,b,c,d){if(a-scx>ZWX/2){a-=ZWX;c-=ZWX}else if(scx-a>ZWX/2){a+=ZWX;c+=ZWX}if(a<x0)x0=a;if(b<y0)y0=b;if(c>x1)x1=c;if(d>y1)y1=d}
 S.claims.forEach(function(C){box(C[0],C[1],C[2],C[3])});
 S.sum.forEach(function(a,k){var cx=Math.floor(k/8192),cy=k%8192;box(cx*ZS-6,cy*ZS-6,cx*ZS+ZS+6,cy*ZS+ZS+6)});
 x0-=ORT_RAND+2;y0-=ORT_RAND+2;x1+=ORT_RAND+2;y1+=ORT_RAND+2;var lim=MAX_STK*ZS/2,mx=Math.floor((sk[0])/Z),my=Math.floor(sk[1]/Z);
 x0=Math.max(x0,mx-lim);x1=Math.min(x1,mx+lim);y0=Math.max(y0,my-lim,0);y1=Math.min(y1,my+lim,WY/Z-1);
 var W=x1-x0+1,H=y1-y0+1,G=new Uint8Array(W*H),i,j;
 for(var sy=Math.floor(y0/ZS);sy<=Math.floor(y1/ZS);sy++)for(var sx=Math.floor(x0/ZS);sx<=Math.floor(x1/ZS);sx++){var r=ergebnis(z,S,sx,sy);
  for(var c=0;c<64;c++){var gx=sx*ZS+(c&7)-x0,gy=sy*ZS+(c>>3)-y0;if(gx>=0&&gy>=0&&gx<W&&gy<H)G[gy*W+gx]=r[c]}}
 function linien(bit){var L=[],a,b,s;
  for(j=0;j<=H;j++){s=-1;for(i=0;i<=W;i++){a=i<W&&j>0?G[(j-1)*W+i]&bit:0;b=i<W&&j<H?G[j*W+i]&bit:0;var k=i<W&&!a!==!b;if(k&&s<0)s=i;if(!k&&s>=0){L.push((x0+s)*Z,(y0+j)*Z,(x0+i)*Z,(y0+j)*Z);s=-1}}}
  for(i=0;i<=W;i++){s=-1;for(j=0;j<=H;j++){a=j<H&&i>0?G[j*W+i-1]&bit:0;b=j<H&&i<W?G[j*W+i]&bit:0;var k2=j<H&&!a!==!b;if(k2&&s<0)s=j;if(!k2&&s>=0){L.push((x0+i)*Z,(y0+s)*Z,(x0+i)*Z,(y0+j)*Z);s=-1}}}
  return new Int32Array(L)}
 var e=linien(B_OK),f=linien(B_FREMD);S.randMs=Date.now()-t0;return{v:S.v,eigen:e,fremd:f,ms:S.randMs,zellen:W*H}}
function anfrage(z,d){var m={art:'einflussRand',id:d.id};try{if(d.v!=null&&z._einS&&aktiv(z)){var S=zst(z);if(S.v===d.v){m.gleich=1;m.v=S.v}}
  if(!m.gleich){var r=rand(z);if(r){m.v=r.v;m.eigen=r.eigen;m.fremd=r.fremd;m.ms=r.ms}else m.aus=1}}catch(e){m.aus=1;m.fehler=String(e&&e.message||e)}
 var T=[];if(m.eigen)T.push(m.eigen.buffer);if(m.fremd)T.push(m.fremd.buffer);root.postMessage(m,T)}
function messung(z){var S=z._einS;return S?{stuecke:S.sum.size,ergebnisse:S.res.size,neu:S.neu,ms:S.ms,randMs:S.randMs|0,v:S.v}:null}

var API={AUS:AUS,R_ART:R_ART,WEG_R:WEG_R,START_R:START_R,START_P:START_P,START_KERN:START_KERN,ANSPR_P:ANSPR_P,ORT_P:ORT_P,ORT_RAND:ORT_RAND,ANSPR_ART:ANSPR_ART,B_OK:B_OK,B_EIGEN:B_EIGEN,B_FREMD:B_FREMD,Z:Z,
 ARTEN:ARTEN,befehl:befehl,abdruck:abdruck,stand:stand,ausStand:ausStand,aktiv:aktiv,verbot:verbot,zelle:zelle,rand:rand,anfrage:anfrage,messung:messung,an:function(v){if(v!=null)AUS=!v;return !AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3EINFLUSSBAU=API;
})(typeof self!=='undefined'?self:this);
