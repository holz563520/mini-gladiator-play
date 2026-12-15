// WAS DIE DATEI TUT: Ludus auf der Weltkarte (LB6, LUDUSBAU_FAHRPLAN.md, Thomas 15.12.2026). Der eigene Ludus (Spielfeld 4.0) steht als ein großes vorgezeichnetes
// Kartei-Bild (ludus-welt, 12 × 10 Felder) am Startplatz im Bodenbild der Kartenansicht (1× bis ⅛), eingebunden wie die Rast- und Handelsplätze (rastplatz.js):
// gleiche Elementliste des Bodenbilds, gleiche Tiefe wie Natur und Bau, einmal gebacken, je Bild danach nur Kopieren, beim Zoomen keine neue Arbeit.
// Drunter und drüber: das Bild wird in senkrechte Streifen (ein halbes Feld breit) geteilt, jeder Streifen gehört zum vordersten Feld seiner Spalte. So liegen
// Bäume vor der Mauer über dem Bild und Bäume dahinter darunter, auch an den schrägen Seiten. Auf der Grundfläche (und einem Feld Rand) wächst keine Natur.
// Lage: Der Marktstand am Startplatz steht vor dem Tor (Tor = Mitte der linken unteren Mauer). Ist dort Wasser, eine Straße, Gebautes oder ein festes Objekt des
// alten Parks, rückt der Ludus auf den besten freien Platz in der Nähe (höchstens SUCH Felder, gleiche Eingaben = gleiche Lage). Neue Spiele: das Gelände unter dem
// Ludus wird für die Ansicht eingeebnet (Hang RAMPE Felder, wie die Ortsflächen in ortsflaeche.js); alte Spielstände mit Park bleiben, wie sie sind.
// Ersatzbild (Regel 20): bis das Kartei-Bild geladen ist, steht eine einfache Fläche mit Mauerband da (wartende() → Kartenstücke neu).
// Kosten: einmal die Lage (rund 2.000 Felder lesen), einmal das Bild in Streifen je Stufe; je Bodenbild nur Nachschlagen. Nichts hängt an der Weltgröße.
// Kerne: läuft im Bildkern (bildkern.js), nie auf dem Hauptkern (Regel 13). Notausschalter ?lb6=0 (Bildkern lädt die Datei dann nicht).
// LB7a (15.12.2026): Eine Lage, eine Quelle. Der Weltkern sucht die Lage einmal (gladiatoren.js ludPlatz, dieselbe Suche setze()), merkt sie im Spielstand und
// meldet sie; der Bildkern bekommt sie fest (setze mit d.fest = [x, y, h]) und sucht nicht mehr selbst. Aus der Lage folgen hier, an einer Stelle, für beide Kerne:
// hoehe() (Einebnen, flachen() und die Wegsuche über ortssperre.js hoch rechnen damit dasselbe), karte() (Eintrag für die Sperrkarten der Wegsuche, a.orte wie
// Orte und Rastplätze: Grundfläche gesperrt, Rand ringsum frei und ohne Natur wie im Bild, Torfeld immer begehbar), tor() (Feld vor dem Tor zur Welt),
// innen() und fuerAuftrag() (Eintrag für einen Wegauftrag; wer auf der Grundfläche steht, bekommt sie offen und geht hinaus, niemand bleibt eingesperrt).
// Wiederverwendet: Element-Format und Tiefe wie natur.js/rastplatz.js sammeln, Bild und Verkleinern (häufigste Farbe) aus rastplatz.js, Kartei-Lader (N7a2b1).
(function(root){
'use strict';
var ST=64, LEER=255, ID='ludus-welt', W0=12, D0=10, SUCH=24, RAMPE=5, RAND=1, TORX=5;
var NASS={0:1,1:1,2:1,10:1,11:1};
// ── LB7a: reine Rechnung aus der Lage P = {x, y, w, d, h, flach} (Weltkern, Helfer, Bildkern) ──
var WXF=64*9600, K_GESPERRT=0, K_TOR=4, K_FREI=14, KARTEN=new Map();   // Feldklassen wie ortssperre.js (K_FREI: wie draußen, aber ohne Natur)
function lokF(x,x0){var d=x-x0;d=((d%WXF)+WXF)%WXF;if(d>WXF/2)d-=WXF;return d}
// Eingeebnete Höhe (Rohwert, 64 = eine Stufe) am Feld X, Y: Grundfläche und Rand auf der Höhe des Ludus, danach Hang höchstens eine Stufe je Feld; Wasser im Hang bleibt
function hoehe(P,X,Y,h,b){if(!P||!P.flach)return h;var i=lokF(X,P.x),j=Y-P.y,R=RAMPE+RAND;if(i<-R||j<-R||i>=P.w+R||j>=P.d+R)return h;
 var e=Math.max(i<0?-i:i>=P.w?i-P.w+1:0,j<0?-j:j>=P.d?j-P.d+1:0)-RAND,hz=2048+(P.h<<6);if(e<=0)return hz;if(NASS[b])return h;var lo=hz-e*64,hi=hz+e*64;return h<lo?lo:h>hi?hi:h}
function innen(P,X,Y){if(!P)return false;var i=lokF(X,P.x),j=Y-P.y;return i>=0&&j>=0&&i<P.w&&j<P.d}
// Feld vor dem Tor zur Welt (Mitte der linken unteren Mauer, im Rand): Ziel und Start für alle, die zum Ludus wollen oder von dort kommen
function tor(P){var x=(P.x+TORX)%WXF;return[x<0?x+WXF:x,P.y+P.d]}
// Eintrag für die Sperrkarten der Wegsuche (Format wie ortssperre.js, dazu D = Tiefe, fest = gilt auch in Kartenstücken mit Gebautem, lud + P für die Höhe).
// offen = Grundfläche begehbar (nur für Aufträge, die auf der Grundfläche starten).
function karte(P,offen){var k=P.x+','+P.y+','+P.w+','+P.d+','+P.h+','+(P.flach?1:0)+','+(offen?1:0),e=KARTEN.get(k);if(e)return e;
 var W=P.w+2*RAND,D=P.d+2*RAND,m=new Uint8Array(W*D).fill(K_FREI),x0=(P.x-RAND)%WXF;if(x0<0)x0+=WXF;
 if(!offen)for(var j=0;j<P.d;j++)for(var i=0;i<P.w;i++)m[(j+RAND)*W+i+RAND]=K_GESPERRT;
 m[(P.d+RAND)*W+TORX+RAND]=K_TOR;
 e={k:2e12,x0:x0,y0:P.y-RAND,W:W,D:D,m:m,fest:1,lud:1,P:{x:P.x,y:P.y,w:P.w,d:P.d,h:P.h,flach:!!P.flach}};if(KARTEN.size>8)KARTEN.clear();KARTEN.set(k,e);return e}
// Eintrag für einen Wegauftrag a (Fenster 5 × 5 Kartenstücke ab a.cx0, a.cy0), null, wenn das Fenster den Ludus samt Hang nicht berührt
function fuerAuftrag(P,a){if(!P||!a||a.cx0==null)return null;var R=RAMPE+RAND,n=5*ST,dx=lokF(P.x-R,a.cx0*ST),y0=P.y-R-a.cy0*ST;
 if(dx>=n||dx+P.w+2*R<=0||y0>=n||y0+P.d+2*R<=0)return null;return karte(P,innen(P,a.x0,a.y0))}
// o: {WX, MEER, LS, sicht, stufe, stueck(cx,cy) → Kartenstück, bauFrei(X,Y) → false auf Gebautem (oder null), kartei(id) → Kartei-Objekt oder null,
//     ZEICHEN, malbild, halb (rastplatz.js)}
function neu(o){var WX=o.WX,P=null,BILD=null,ERS=null,WART=new Set(),ECHT=false,sig='',st={ms:0,kosten:0,dx:0,dy:0};
 function um(x){x%=WX;return x<0?x+WX:x}
 function lok(x,x0){var d=x-x0;d=((d%WX)+WX)%WX;if(d>WX/2)d-=WX;return d}
 function feld(X,Y,f){X=um(X);var p=o.stueck(X>>6,Y>>6);if(!p)return null;var s=o.sicht(p),q=((Y&63)<<6)|(X&63);return f(s,q)}
 // Lage suchen: Standard = Marktstand ein Feld vor dem Tor; sonst der billigste Platz im Umkreis (Wasser 60, Weltstraße 25, Gebautes 300, festes Objekt 600 je Feld,
 // Höhenunterschied über eine Stufe 4 je Stufe mit Einebnen bzw. 35 ohne, Abstand 1,5 je Feld; Vorschläge, Regel 11)
 function suche(mx,my,sperr,flach){var W=W0,D=D0,S=SUCH,gw=W+2*S+2,gh=D+2*S+2,gx=mx-TORX-S-1,gy=my-D-1-S-1,HG=new Int16Array(gw*gh),BD=new Uint8Array(gw*gh),i,j;
  for(j=0;j<gh;j++)for(i=0;i<gw;i++){var X=gx+i,Y=gy+j,z=j*gw+i,r=Y<0?null:feld(X,Y,function(s,q){return[o.stufe(s.H[q]),s.B[q],s.W[q]]});
   if(!r){HG[z]=0;BD[z]=1;continue}HG[z]=r[0];BD[z]=(NASS[r[1]]?1:0)|(r[2]?2:0)|(o.bauFrei&&!o.bauFrei(um(X),Y)?4:0)}
  (sperr||[]).forEach(function(e){var x0=lok(e[0],um(gx)),y0=e[1]-gy,x1=x0+(e[2]||1)-1,y1=y0+(e[3]||1)-1;
   for(var y=Math.max(0,y0);y<=Math.min(gh-1,y1);y++)for(var x=Math.max(0,x0);x<=Math.min(gw-1,x1);x++)BD[y*gw+x]|=8});
  var best=null,bc=1e18;
  for(var dy=-S;dy<=S;dy++)for(var dx=-S;dx<=S;dx++){var c=(Math.abs(dx)+Math.abs(dy))*1.5,i0=S+1+dx,j0=S+1+dy,mn=1e9,mxh=-1e9;
   for(j=-RAND;j<D+RAND&&c<bc;j++)for(i=-RAND;i<W+RAND;i++){var zz=(j0+j)*gw+i0+i,b=BD[zz];if(b){if(b&1)c+=60;if(b&2)c+=25;if(b&4)c+=300;if(b&8)c+=600}
    if(i>=0&&j>=0&&i<W&&j<D){var h=HG[zz];if(h<mn)mn=h;if(h>mxh)mxh=h}}
   if(c>=bc)continue;if(mxh-mn>1)c+=(mxh-mn-1)*(flach?4:35);if(c<bc){bc=c;best={dx:dx,dy:dy,i0:i0,j0:j0}}}
  var L=[];for(j=0;j<D;j++)for(i=0;i<W;i++)L.push(HG[(best.j0+j)*gw+best.i0+i]);L.sort(function(a,b){return a-b});
  st.kosten=bc;st.dx=best.dx;st.dy=best.dy;
  return{x:um(gx+best.i0),y:gy+best.j0,w:W,d:D,h:Math.max(1,L[L.length>>1])}}
 // Bild (Kartei oder Ersatz) je Stufe in Streifen; Streifen c = Spalte ab der linken Ecke, vorderstes Feld (i, j) der Spalte
 function ersatz(){var W=W0,D=D0,w=(W+D)*32,h=(W+D)*16+20,px=new Uint8Array(w*h).fill(LEER),Z=o.ZEICHEN,erd=Z.indexOf('A'),ma=Z.indexOf('4'),md=Z.indexOf('3'),rd=Z.indexOf('1');
  for(var x=0;x<w;x++){var top=Math.round(20+Math.abs(D*32-x-.5)/2),bot=Math.round(20+(W+D)*16-Math.abs(W*32-x-.5)/2);
   for(var y=top;y<bot;y++)px[y*w+x]=y>=bot-16?(x<W*32?ma:md):y<top+2?rd:erd;if(bot>top)px[(bot-1)*w+x]=rd}
  return{w:w,h:h,ax:D*32+(W-D)*16,ay:20+(W+D)*8,px:px}}
 function stufen(b0){var E=[b0];for(var l=1;l<4;l++)E.push(o.halb(E[l-1]));
  return E.map(function(I,lod){var hw=32>>lod,xT=I.ax-((W0-D0)*16>>lod),S=[];for(var c=-D0;c<W0;c++){var x0=xT+c*hw,x1=x0+hw;if(c===-D0)x0=0;if(c===W0-1)x1=I.w;x0=Math.max(0,x0);x1=Math.min(I.w,x1);if(x1<=x0){S.push(null);continue}
    var y0=I.h,y1=-1,x,y;for(y=0;y<I.h;y++)for(x=x0;x<x1;x++)if(I.px[y*I.w+x]!==LEER){if(y<y0)y0=y;y1=y;break}
    if(y1<0){S.push(null);continue}var w=x1-x0,h=y1-y0+1,px=new Uint8Array(w*h);for(y=0;y<h;y++)px.set(I.px.subarray((y0+y)*I.w+x0,(y0+y)*I.w+x1),y*w);
    S.push({w:w,h:h,ax:I.ax-x0,ay:I.ay-y0,px:px})}return S})}
 function bilder(){if(!ECHT){var ob=o.kartei(ID);if(ob){var b0=o.malbild(ob,o.ZEICHEN);if(b0){BILD=stufen(b0);ECHT=true;ERS=null}}}
  if(ECHT)return BILD;if(!ERS)ERS=stufen(ersatz());return ERS}
 function vorn(c){return c<W0-D0?[c+D0,D0-1]:[W0-1,W0-c-1]}
 function stuecke(R){var S=new Set(),r=R||RAMPE+1;if(!P)return[];for(var y=(P.y-r)>>6;y<=(P.y+P.d+r)>>6;y++)for(var x=Math.floor((P.x-r)/64);x<=Math.floor((P.x+P.w+r)/64);x++)if(y>=0)S.add(um(x*64)/64*8192+y);var L=[];S.forEach(function(k){L.push(k)});return L}
 return{
  // Lage setzen (d: {mx, my, sperr: [[x, y, w, h]], flach}); gibt {x, y, w, d, h, stuecke} oder null, wenn sich nichts ändert
  setze:function(d){var s=d.fest?'f'+d.fest.join(',')+','+(d.flach?1:0):d.mx+','+d.my+','+(d.flach?1:0)+','+JSON.stringify(d.sperr||[]);if(s===sig)return null;sig=s;
   var t0=typeof performance!=='undefined'?performance.now():0,alt=stuecke(),n=d.fest?{x:um(d.fest[0]|0),y:d.fest[1]|0,w:W0,d:D0,h:d.fest[2]|0}:suche(d.mx|0,d.my|0,d.sperr,!!d.flach);n.flach=!!d.flach;   // LB7a: d.fest = Lage aus dem Spielstand (Weltkern), keine Suche
   if(P&&P.x===n.x&&P.y===n.y&&P.h===n.h&&P.flach===n.flach)return null;P=n;st.ms=(typeof performance!=='undefined'?performance.now():0)-t0;
   var L=stuecke();alt.forEach(function(k){if(L.indexOf(k)<0)L.push(k)});return{x:P.x,y:P.y,w:P.w,d:P.d,h:P.h,stuecke:L,bildW:(P.w+P.d)*32,hoch:96}},
  lage:function(){return P},stand:function(){return{ms:st.ms,kosten:st.kosten,dx:st.dx,dy:st.dy,echt:ECHT,lage:P}},
  // false auf der Grundfläche und einem Feld Rand (dort keine Natur)
  frei:function(X,Y){if(!P)return true;var i=lok(X,P.x),j=Y-P.y;return i<-RAND||j<-RAND||i>=P.w+RAND||j>=P.d+RAND},
  // Gelände für die Ansicht einebnen (frisch gerechnetes Kartenstück b); true, wenn sich etwas geändert hat
  flachen:function(b,cx,cy){if(!P||!P.flach)return false;var i0=lok(cx*ST,P.x),j0=cy*ST-P.y,R=RAMPE+RAND;if(i0>=P.w+R||i0+ST<=-R||j0>=P.d+R||j0+ST<=-R)return false;
   var s=o.sicht(b),H=s.H,B=s.B,ja=false,X0=cx*ST,Y0=cy*ST;
   for(var y=0;y<ST;y++){var j=j0+y;if(j<-R||j>=P.d+R)continue;for(var x=0;x<ST;x++){var i=i0+x;if(i<-R||i>=P.w+R)continue;
     var q=(y<<6)|x,h=H[q],z=hoehe(P,X0+x,Y0+y,h,B[q]);if(z!==h){H[q]=z;ja=true}}}   // LB7a: dieselbe Rechnung wie die Wegsuche
   return ja},
  // Elemente in die Liste des Bodenbilds (Format wie natur.js sammeln): jeder Streifen gehört in das Bild seines vordersten Felds
  sammeln:function(x0,y0,n,lod,ECK,aus){if(!P||lod>3)return 0;var bi=lok(P.x,x0),bj=P.y-y0;if(bi>=n||bj>=n||bi+P.w<=0||bj+P.d<=0)return 0;
   var S=bilder()[lod],hw=32>>lod,hh=16>>lod,stp=8>>lod,z=0,ci=bi+P.w/2,cj=bj+P.d/2,X=Math.round((ci-cj)*hw),Y=Math.round((ci+cj)*hh)-P.h*stp;
   if(!ECHT)WART.add((um(x0)>>6)*8192+(y0>>6));
   for(var c=-P.d;c<P.w;c++){var sp=S[c+P.d];if(!sp)continue;var v=vorn(c),vi=bi+v[0],vj=bj+v[1];if(vi<0||vj<0||vi>=n||vj>=n)continue;
    aus.push({tief:vi+vj-.5,i:vi,o:1,m:0,sp:sp,x:X,y:Y,ludus:1});z++}
   return z},
  // Kartenstücke, deren Bild auf das Kartei-Bild wartet (einmal abholen)
  wartende:function(){var L=[];if(o.kartei(ID)||ECHT){WART.forEach(function(k){L.push(k)});WART.clear()}return L},
  stuecke:stuecke}}
var R={neu:neu,ID:ID,W:W0,D:D0,RAMPE:RAMPE,RAND:RAND,TORX:TORX,K_FREI:K_FREI,hoehe:hoehe,innen:innen,tor:tor,karte:karte,fuerAuftrag:fuerAuftrag};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3LUDUSPLATZ=R;
})(typeof self!=='undefined'?self:this);
