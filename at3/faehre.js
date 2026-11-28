// WAS DIE DATEI TUT: Fähren der Weltstraßen im Bodenbild von Arena Theory 3.0 (Schritt N7d2b, 28.11.2026): Fährhütte (Kartei-Bild weg-ferry-hut) an beiden Ufern
// neben dem Anleger und ein Floß am ersten tiefen Feld eines Endes, antippbar. Das Seil über das Wasser malt flussquerung.js (Wegschicht 7, Art Fähre).
// Anleger = Straßenfeld an Land (Wegschicht 1, 2, 3, 4, 6), das an Steg (5) oder Fähre (7) grenzt; nah beieinander liegende zählen als einer. Führt der Steg
// (oft 50 bis 500 Felder durchs Flache) zu keinem tiefen Fährfeld, ist er nur ein Steg (keine Hütte). Das Floß wartet am Fährende (Fähre trifft Steg), am Ende,
// an dem der Steg westlich oder nördlich liegt (bei geradem Lauf genau eines je Fähre), ausgerichtet nach der Hauptrichtung. Fähre bleibt gesperrt (begehbar.js), bis Fährbetrieb kommt; Bild und Begehbarkeit gleich.
// Nur Zellen mit Fähre (Erde: weg Bit 6) und ihre Nachbarn, je Kartenstück einmal gerechnet und gemerkt. Kosten je Fährstück (≈ 37 Zellen in der Seed-Welt), nicht nach Weltgröße.
// Kerne: Bildkern (Hintergrundkern) über rastplatz.js (gleiche Liste, Tiefe, Kartei-Lader, Antippen). Notausschalter ?n7d2b=0 (auch: kein Seil).
// Wiederverwendet: Plätze, Kartei-Lader, Verkleinern und Antippen aus rastplatz.js (N7e1), Wegschicht aus weltgen.js (W1b). Zahlen und Farben sind Vorschläge (Regel 11).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n7d2b=0/.test(root.location.search||''));
var ZF=1024, LEER=255, HUETTE='weg-ferry-hut';
var LAND={1:1,2:1,3:1,4:1,6:1}, NASS={5:1,7:1};
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
var D4X=[-1,1,0,0], D4Y=[0,0,-1,1], D8X=[-1,1,0,0,-1,1,-1,1], D8Y=[0,0,-1,1,-1,-1,1,1];
// nah beieinander (≤ 3 Felder) = eine Gruppe; Summe der Richtungen, Vertreter = Feld nächst der Mitte
function gruppen(an){var GR=[],i,j;for(i=0;i<an.length;i++){var a=an[i],g=null;for(j=0;j<GR.length&&!g;j++){var b=GR[j].m[0];if(Math.abs(b[0]-a[0])<=3&&Math.abs(b[1]-a[1])<=3)g=GR[j]}
  if(!g){g={m:[],dx:0,dy:0};GR.push(g)}g.m.push(a);g.dx+=a[2];g.dy+=a[3]}
 for(i=0;i<GR.length;i++){var m=GR[i].m,sx=0,sy=0;for(j=0;j<m.length;j++){sx+=m[j][0];sy+=m[j][1]}sx/=m.length;sy/=m.length;
  var rep=m[0],bd=1e9;for(j=0;j<m.length;j++){var d=(m[j][0]-sx)*(m[j][0]-sx)+(m[j][1]-sy)*(m[j][1]-sy);if(d<bd){bd=d;rep=m[j]}}GR[i].rep=rep}
 return GR}

// Floß als Bild (64 × 32, Anker Feldmitte), achse 0: Seil entlang der Feld-x-Achse, 1: entlang y. Stämme längs zum Seil, zwei Querbünde, Enden ungleich lang,
// Seitenkante eine Stufe dunkler (Dicke), eine Kiste und eine Stange an Bord. Nur Palettenfarben (Holz 21–26).
function flossBild(achse){var w=64,h=40,ax=32,ay=18,px=new Uint8Array(w*h).fill(LEER);
 function feld(sx,sy){var a=(sx/32+sy/16)/2,b=(sy/16-sx/32)/2;return achse?[b,a]:[a,b]}   // [längs, quer] in Feldern
 function drin(sx,sy){var f=feld(sx,sy),q=f[1];if(q<-0.3||q>0.3)return 0;var st=Math.floor((q+0.3)/0.1),hs=mix(st*0x9e3779b1+achse*77),L=0.36+(hs%9)/100;
  if(f[0]<-L||f[0]>L-((hs>>>5)%5)/100)return 0;return 1+st}
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){var sx=x-ax,sy=y-ay,s=drin(sx,sy);
  if(!s){if(drin(sx,sy-2)||drin(sx,sy-1))px[y*w+x]=22;continue}                       // Seitenkante (Dicke) unter den Stämmen
  var f=feld(sx,sy),q=(f[1]+0.3)/0.1,qr=q-Math.floor(q),c;
  c=qr<0.16?22:qr<0.42?25:qr>0.86?23:24;                                               // Stamm: Fuge dunkel, oben hell (Licht von links oben), unten Schatten
  if(Math.abs(Math.abs(f[0])-0.26)<0.035)c=(x+y)&1?21:23;                              // Querbund aus Seil
  var kx=f[0]-0.08,kq=f[1]+0.12;if(kx>-0.07&&kx<0.07&&kq>-0.07&&kq<0.07)c=kx+kq<-0.04?26:kx+kq>0.05?22:25;   // Kiste an Bord
  if(Math.abs(f[1]-0.16)<0.022&&f[0]>-0.3&&f[0]<0.22)c=21;                             // Stange (Staken) längs an Bord
  px[y*w+x]=c}
 return{w:w,h:h,ax:ax,ay:ay,px:px}}

// o: Optionen von rastplatz.neu (G, A, seed, sicht, stueck, …), h: {platzOk(x,y,w), halb(bild)}
function neu(o,h){var G=o.G,A=o.A,seed=o.seed>>>0,GW=G.GW,GH=G.GH,WX=GW*ZF,ST=new Map(),FLOSS=[null,null],st={stuecke:0,huetten:0,floesse:0,ms:0};
 // Zellen mit Fähre und ihre Nachbarn (das andere Ufer liegt oft in der Nachbarzelle), einmal je Welt (1 Byte je Zelle)
 var NAH=new Uint8Array(GW*GH);for(var z0=0;z0<GW*GH;z0++){if(!(A.weg[z0]&64))continue;var zx0=z0%GW,zy0=(z0/GW)|0;
  for(var dy0=-1;dy0<=1;dy0++)for(var dx0=-1;dx0<=1;dx0++){var yy=zy0+dy0;if(yy>=0&&yy<GH)NAH[yy*GW+(((zx0+dx0)%GW)+GW)%GW]=1}}
 var jetzt=typeof performance!=='undefined'?function(){return performance.now()}:function(){return Date.now()};
 function um(X){return((X%WX)+WX)%WX}
 function zelleFaehre(X,Y){if(Y<0||Y>=GH*ZF)return false;return !!NAH[(Y>>10)*GW+(um(X)>>10)]}
 function wAt(X,Y){if(Y<0||Y>=GH*ZF)return 0;X=um(X);var p=o.stueck(X>>6,Y>>6);return p?o.sicht(p).W[((Y&63)<<6)|(X&63)]:0}
 // Plätze eines Kartenstücks (Hütten und Floß), einmal gerechnet
 function imStueck(cx,cy){cx=((cx%(WX>>6))+(WX>>6))%(WX>>6);var k=cx*8192+cy;if(ST.has(k))return ST.get(k);var L=[];
  if(cy<0||cy>=GH*16||!NAH[(cy>>4)*GW+(cx>>4)]){ST.set(k,L);return L}
  var t0=jetzt(),p=o.stueck(cx,cy);if(!p){return L}var W=o.sicht(p).W,X0=cx*64,Y0=cy*64,an=[],q,i;st.stuecke++;
  for(q=0;q<4096;q++){if(!LAND[W[q]])continue;var x=X0+(q&63),y=Y0+(q>>6),dx=0,dy=0;
   for(i=0;i<8;i++){var nx=x+D8X[i],ny=y+D8Y[i],w=((nx>>6)===cx&&(ny>>6)===cy)?W[((ny&63)<<6)|(nx&63)]:wAt(nx,ny);if(NASS[w]){dx+=D8X[i];dy+=D8Y[i]}}
   if(dx||dy)an.push([x,y,dx,dy])}
  // Fährenden: Fährfeld (7) mit Steg oder Land als Nachbarn (8 Richtungen); Richtung zeigt vom Steg in die Fähre
  var en=[];for(q=0;q<4096;q++){if(W[q]!==7)continue;var x2=X0+(q&63),y2=Y0+(q>>6),ex=0,ey=0;
   for(i=0;i<8;i++){var w2=wAt(x2+D8X[i],y2+D8Y[i]);if(w2===5||LAND[w2]){ex-=D8X[i];ey-=D8Y[i]}}
   if(ex||ey)en.push([x2,y2,ex,ey])}
  var GR=gruppen(an),GE=gruppen(en),j;
  // Erstes tiefes Fährfeld vom Ufer (Anleger-Felder m) über Steg und Fähre (8 Richtungen, höchstens 6000 Felder) oder null
  function ersteFaehre(m){var F=null,seen=new Map(),QX=[],QY=[],j2,r2;
   function rein(x3,y3){var kk=um(x3)*524288+y3;if(seen.has(kk))return;seen.set(kk,1);var w3=wAt(x3,y3);if(w3===7){if(!F)F=[x3,y3]}else if(w3===5){QX.push(x3);QY.push(y3)}}
   for(j2=0;j2<m.length&&!F;j2++)for(r2=0;r2<8;r2++)rein(m[j2][0]+D8X[r2],m[j2][1]+D8Y[r2]);
   for(var q2=0;q2<QX.length&&q2<6000&&!F;q2++)for(r2=0;r2<8&&!F;r2++)rein(QX[q2]+D8X[r2],QY[q2]+D8Y[r2]);
   return F}
  // Nächstes Ufer vom Fährende über Steg und Fähre (höchstens 6000 Felder): Landfeld neben dem Wasserweg und dessen Richtung ins Wasser, oder null
  function naechstesUfer(ge){var seen=new Map(),QX=[],QY=[],L0=null,r2;
   function rein(x3,y3,vx,vy){var kk=um(x3)*524288+y3;if(seen.has(kk))return;seen.set(kk,1);var w3=wAt(x3,y3);if(NASS[w3]){QX.push(x3);QY.push(y3)}else if(LAND[w3]&&!L0)L0=[x3,y3,vx-x3,vy-y3]}
   for(var a2=0;a2<ge.m.length;a2++){seen.set(um(ge.m[a2][0])*524288+ge.m[a2][1],1);QX.push(ge.m[a2][0]);QY.push(ge.m[a2][1])}
   for(var q2=0;q2<QX.length&&q2<6000&&!L0;q2++)for(r2=0;r2<8&&!L0;r2++)rein(QX[q2]+D8X[r2],QY[q2]+D8Y[r2],QX[q2],QY[q2]);
   return L0}
  // Floß hier? Das Fährende ist das erste tiefe Feld vom nächsten Ufer aus, und an diesem Ufer liegt das Wasser östlich oder südlich (ein Floß je Fähre)
  function ufer(ge){var L0=naechstesUfer(ge);if(!L0)return false;var dx=0,dy=0;
   for(var r2=0;r2<8;r2++)if(NASS[wAt(L0[0]+D8X[r2],L0[1]+D8Y[r2])]){dx+=D8X[r2];dy+=D8Y[r2]}
   if(!(dx+dy>0||(dx+dy===0&&dx>0)))return false;
   var F=ersteFaehre([[L0[0],L0[1]]]);if(!F)return false;
   for(var a2=0;a2<ge.m.length;a2++)if(um(ge.m[a2][0])===um(F[0])&&ge.m[a2][1]===F[1])return true;
   return false}
  for(i=0;i<GR.length;i++){var gr=GR[i],m=gr.m,rep=gr.rep;
   // führt der Steg zu einer Fähre?
   var F=ersteFaehre(m);
   if(!F)continue;                                                                        // nur Steg, keine Fähre
   var dl=Math.hypot(gr.dx,gr.dy)||1,ux=gr.dx/dl,uy=gr.dy/dl,nx2=-uy,ny2=ux,hs=mix(seed^Math.imul(rep[0]+1,0x9e3779b1)^Math.imul(rep[1]+7,0x85ebca6b)),sd=(hs&1)?1:-1,hut=null;
   for(var e=2;e<=5&&!hut;e++)for(var zr=1;zr<=4&&!hut;zr++)for(var s2=0;s2<2&&!hut;s2++){var s=s2?-sd:sd,hx=Math.round(rep[0]+nx2*e*s-ux*zr),hy=Math.round(rep[1]+ny2*e*s-uy*zr);
    if(h.platzOk(hx,hy,1))hut={x:um(hx),y:hy,w:1,halt:'ferry',id:HUETTE,ersatz:false}}
   if(hut){for(j=0;j<L.length&&hut;j++)if(Math.abs(L[j].x-hut.x)<=12&&Math.abs(L[j].y-hut.y)<=12)hut=null;   // zwei Anleger dicht beieinander: eine Hütte
    if(hut){L.push(hut);st.huetten++}}}
  // Floß am Fährende (ufer), ausgerichtet nach der Hauptrichtung
  for(i=0;i<GE.length;i++){var ge=GE[i];if(!ufer(ge))continue;
   L.push({x:um(ge.rep[0]),y:ge.rep[1],w:1,halt:'raft',id:'floss-'+(Math.abs(ge.dx)>=Math.abs(ge.dy)?0:1),tid:'weg-ferry',ersatz:false,floss:true});st.floesse++}
  st.ms+=jetzt()-t0;if(ST.size>4096)ST.clear();ST.set(k,L);return L}
 // Plätze, die das Feldrechteck [x0, x0+n) × [y0, y0+n) berühren können (Hütte steht höchstens 7 Felder vom Anleger, Floß im eigenen Stück, darum ein Stück Rand)
 function imBereich(x0,y0,n,f){var c0=Math.floor((x0-8)/64),c1=Math.floor((x0+n+8)/64),r0=Math.floor((y0-8)/64),r1=Math.floor((y0+n+8)/64);
  for(var cy=r0;cy<=r1;cy++)for(var cx=c0;cx<=c1;cx++){if(cy<0||cy>=GH*16)continue;var Cx=((cx%(WX>>6))+(WX>>6))%(WX>>6);if(!NAH[(cy>>4)*GW+(Cx>>4)])continue;
   var L=imStueck(Cx,cy);for(var i=0;i<L.length;i++)f(L[i])}}
 return{
  stand:function(){return{stuecke:st.stuecke,huetten:st.huetten,floesse:st.floesse,ms:st.ms}},
  imStueck:imStueck,
  imBereich:imBereich,
  // false auf einer Hütte (dort keine Natur)
  frei:function(X,Y){if(!zelleFaehre(X,Y))return true;var x=um(X),fr=true;imBereich(x,Y,1,function(l){if(l.x===x&&l.y===Y&&!l.floss)fr=false});return fr},
  // Bild des Floßes je Stufe
  bild:function(id,lod){var a=id==='floss-1'?1:0;if(!FLOSS[a]){FLOSS[a]=[flossBild(a)]}var e=FLOSS[a];for(var l=e.length;l<=lod;l++)e.push(h.halb(e[l-1]));return e[lod]}}}

var FA={AUS:AUS,HUETTE:HUETTE,neu:neu,flossBild:flossBild};
if(typeof module!=='undefined'&&module.exports)module.exports=FA;else root.AT3FAEHRE=FA;
})(typeof self!=='undefined'?self:this);
