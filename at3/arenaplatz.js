// WAS DIE DATEI TUT: Arena-Parks auf der Weltkarte (AT3 Schritt AP3a, ARENAPARK_FAHRPLAN.md, 15.12.2026). Jede Stadt mit Arena (arenapark.js, ab G4) bekommt einen festen
// Platz vor der Stadt an ihrer wichtigsten Straße; dort steht das große vorgezeichnete Kartei-Bild ihrer Klasse und ihres Baustils (arenapark-welt-<Klasse>-<Stil>) im
// Bodenbild der Kartenansicht (1× bis ⅛), eingebunden wie der Ludus (ludusplatz.js LB6): Streifen nach dem vordersten Feld, Ersatzbild bis geladen, keine Natur auf der Fläche.
// Schnittstelle (Fahrplan): lage(k) → {x, y, w, h, tor: [x, y], …} oder null · rechtecke(fx0, fy0, fn) → Grundflächen im Fenster für die Sperrkarte (AP3b), wie rastplatz.js.
//  lage zusätzlich: k, klasse, stil, hz (Höhenstufe der Fläche), strasse (liegt an einer Straße), name. tor = Feld vor dem Tor (Mitte der Seite +y, im freien Rand).
// Lage nur aus Seed, Ort und unverändertem Gelände (rohe Kartenstücke, nie eingeebnete oder vom Spieler geänderte), darum auf jedem Kern gleich und nie abhängig von Kamera oder
// Spielzeit: außerhalb des größten Ortsbilds, das die Stadt je haben kann (aussenposten.halb der nächsten Größe), immer in der eigenen Erdzelle. Dort steht weder Außenposten
// (nie in Ortszellen, aussenposten.js) noch Rastplatz (nie auf Orten, strassen.js). Trocken, kein Weg auf Fläche und Rand, nicht steiler, als der Hang ausgleicht.
// Gebautes des Spielers und der Ludus gehen vor: o.belegt(L) = true blendet die Arena auf der Karte aus (lage bleibt, die Arena ist dann nur über die Stadt erreichbar).
// Einebnen nur für die Ansicht: hoehe(L, X, Y, h, b) wie ludusplatz.js (Fläche und Rand eben, danach höchstens eine Stufe je Feld); AP3b kann damit die Wegsuche gleich rechnen.
// Kosten (Regel 14): nie eine Schleife über alle Arenen. Gefragt wird nur nach Erdzellen im Fenster; die Lage einmal je Stadt (wenige Kartenstücke), danach Nachschlagen.
// Bilder: erst wenn eine Arena ins Bild kommt, höchstens BILD_GR Bytes in Streifen gemerkt. Fehlt ein Baustil in der Kartei, gilt Stein (AP1b liefert Lehm und Holz nach).
// AP3b (16.12.2026): Die Arenen sperren die Wegsuche. Der Ortskern legt je Arena im Fenster eine Karte in seine Sperre-Antwort (karte: Grundfläche zu, ein Feld Rand frei und ohne
// Natur wie im Bild, Torfeld offen), der Weltkern hängt sie an den Wegauftrag (fuerAuftrag: weicht die Arena, fällt sie weg; wer auf der Fläche steht, bekommt sie offen und geht
// hinaus). Ob Gebautes auf der Fläche liegt, steht in den Baudaten, die der Auftrag ohnehin mitbringt, darum ist das Ergebnis gleich bei 0–6 Helfern. Notausschalter ?ap3b=0.
// Kerne: Bildkern, Ortskern, Weltkern und Helfer (nur hoehe), nie der Hauptkern (Regel 13). Notausschalter ?ap=0, ?ap3=0. Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var ST=64, ZF=1024, LEER=255, RAND=1, RAMPE=8, FREI=3, ZELLRAND=10, BILD_GR=4194304, STUECKE=16;
var AUS=!!(root.location&&/[?&](ap|ap3a?)=0(&|$)/.test(root.location.search||''));
var FL=[null,[8,7],[12,10],[16,14],[22,18]];      // Grundfläche je Klasse (Kartei karte.flaeche, AP1a)
var NASS={0:1,1:1,2:1,10:1,11:1};                 // wie rastplatz.js: Meer, Strand, Fluss, See
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]||null}return null}
function id(klasse,stil){return'arenapark-welt-'+klasse+'-'+stil}
var WXF=600*ZF;
function lokF(x,x0){var d=x-x0;d=((d%WXF)+WXF)%WXF;if(d>WXF/2)d-=WXF;return d}
// Eingeebnete Höhe (Rohwert, 64 = eine Stufe) am Feld X, Y
function hoehe(L,X,Y,h,b){var i=lokF(X,L.x),j=Y-L.y,R=RAMPE+RAND;if(i<-R||j<-R||i>=L.w+R||j>=L.h+R)return h;
 var e=Math.max(i<0?-i:i>=L.w?i-L.w+1:0,j<0?-j:j>=L.h?j-L.h+1:0)-RAND,z=2048+(L.hz<<6);if(e<=0)return z;if(NASS[b])return h;var lo=z-e*64,hi=z+e*64;return h<lo?lo:h>hi?hi:h}

// ── AP3b: Wegsuche ── l = {x, y, w, h, hz}; Feldklassen wie ortssperre.js (K_FREI: wie draußen, aber ohne Natur)
var K_GESPERRT=0,K_TOR=4,K_FREI=14,LABST=12,F=ST*ST,FEN=5,BAU_WEG=2|8;      // LABST = Abstand zum Ludus (auch bildkern.js arBelegt), BAU_WEG = gerodet | Stumpf (baubild.js frei)
function innen(l,X,Y){var i=lokF(X,l.x),j=Y-l.y;return i>=0&&j>=0&&i<l.w&&j<l.h}
// Eintrag für die Sperrkarten (Format ortssperre.js lupe: D = Tiefe, fest = gilt auch in Kartenstücken mit Gebautem, ap = Lage für die Höhe)
function karte(l,offen){var W=l.w+2*RAND,D=l.h+2*RAND,m=new Uint8Array(W*D).fill(K_FREI),x0=l.x-RAND;if(x0<0)x0+=WXF;
 if(!offen)for(var j=0;j<l.h;j++)m.fill(K_GESPERRT,(j+RAND)*W+RAND,(j+RAND)*W+RAND+l.w);
 m[(l.h+RAND)*W+(l.w>>1)+RAND]=K_TOR;return{x0:x0,y0:l.y-RAND,W:W,D:D,m:m,fest:1,ap:{x:l.x,y:l.y,w:l.w,h:l.h,hz:l.hz}}}
// Weicht die Arena (wie bildkern.js arBelegt)? a = Wegauftrag mit Baudaten (wegsuche.js paket) oder null, lud = Lage des Ludus oder null
function weicht(l,a,lud){if(lud){var d=Math.abs(l.x+(l.w>>1)-lud.x-(lud.w>>1));if(d>WXF-d)d=WXF-d;if(d<((l.w+lud.w)>>1)+LABST&&l.y<lud.y+lud.d+LABST&&l.y+l.h>lud.y-LABST)return true}
 if(!a||!a.tab||!a.daten)return false;var x0=lokF(l.x,a.cx0*ST)-RAND,y0=l.y-a.cy0*ST-RAND,x1=x0+l.w+2*RAND-1,y1=y0+l.h+2*RAND-1,n=FEN*ST;
 for(var sy=Math.max(0,y0)>>6;sy<=Math.min(n-1,y1)>>6;sy++)for(var sx=Math.max(0,x0)>>6;sx<=Math.min(n-1,x1)>>6;sx++){var o=a.tab[(sy*FEN+sx)*3+2];if(!(o>=0))continue;
  for(var y=Math.max(y0,sy*ST);y<=Math.min(y1,sy*ST+63);y++)for(var x=Math.max(x0,sx*ST);x<=Math.min(x1,sx*ST+63);x++){var q=o+(((y&63)<<6)|(x&63));if(a.daten[q]||(a.daten[q+3*F]&BAU_WEG))return true}}
 return false}
// Eintrag e (karte) für den Wegauftrag a: null = Arena weicht, offene Fassung bei Start auf der Fläche
function fuerAuftrag(e,a,lud){var l=e.ap;return weicht(l,a,lud)?null:innen(l,a.x0,a.y0)?karte(l,true):e}
// Ludus-Karte e vor die Arenen stellen: der Bildkern ebnet auch erst den Ludus ein, dann die Arenen (bildkern.js ludFlach)
function sortiert(L,e){var i=0;while(i<L.length&&!L[i].ap)i++;return L.slice(0,i).concat([e],L.slice(i))}

// o: {G: weltgen.js, A: Erdansicht, seed, stufe(h) → Höhenstufe; für Bilder dazu: sicht(p), kartei(id) → Objekt oder null (merkt den Wunsch), fehlt(id) → true (gibt es nicht),
//     ZEICHEN, malbild, halb (rastplatz.js), belegt(L) → true (Spieler hat dort gebaut)}
function neu(o){var G=o.G,A=o.A,seed=o.seed>>>0,GW=G.GW,GH=G.GH,WX=GW*ZF,w0={seed:seed,A:A},LAGE=new Map(),ROH=new Map(),BEL=new Map(),BILD=new Map(),ERS=[],WART=new Map(),BB=0,
  PK=-1,PL=null,st={gesucht:0,ohne:0,ohneStrasse:0,ms:0,maxMs:0,stuecke:0,bildMs:0};
 var AK=lade('AT3ARENAPARK','arenapark.js'),O=lade('AT3ORTE','orte.js'),AP=lade('AT3POSTEN','aussenposten.js');
 var jetzt=typeof performance!=='undefined'?function(){return performance.now()}:function(){return Date.now()};
 function um(x){x%=WX;return x<0?x+WX:x}
 function lok(x,x0){var d=x-x0;d=((d%WX)+WX)%WX;if(d>WX/2)d-=WX;return d}
 // unverändertes Kartenstück, höchstens STUECKE gemerkt
 function roh(cx,cy){var k=cx*8192+cy,p=ROH.get(k);if(p)return p;var b=G.ausschnitt(A,cx,cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});st.stuecke++;
  p={H:new Uint16Array(b.buffer,0,4096),B:b.subarray(8192,12288),W:b.subarray(12288,16384)};if(ROH.size>=STUECKE)ROH.delete(ROH.keys().next().value);ROH.set(k,p);return p}
 var fP=null,fQ=0;function feld(X,Y){X=um(X);fP=roh(X>>6,Y>>6);fQ=((Y&63)<<6)|(X&63)}
 // Platz prüfen (x ohne Naht): null oder {hz, steil, nass}
 var HIST=new Int32Array(512);
 function pruefe(x,y,w,d){var i,j,s,n=0,R=RAND+RAMPE,f=RAND+1;
  for(j=-f;j<d+f;j++)for(i=-f;i<w+f;i++){if(i>-f&&j>-f&&i<w+f-1&&j<d+f-1&&((i|j)&1)&&i>0&&j>0&&i<w-1&&j<d-1)continue;feld(x+i,y+j);if(fP.W[fQ]||NASS[fP.B[fQ]])return null}      // Rand ganz, innen jedes 2. Feld
  for(j=0;j<d;j++)for(i=0;i<w;i++){feld(x+i,y+j);if(fP.W[fQ]||NASS[fP.B[fQ]])return null;s=o.stufe(fP.H[fQ]);if(s>511)s=511;HIST[s]++;n++}
  var hz=0,c=0,mn=511,mx=0;for(s=0;s<512;s++){if(!HIST[s])continue;if(c*2<n)hz=s;c+=HIST[s];if(s<mn)mn=s;if(s>mx)mx=s;HIST[s]=0}hz=Math.max(1,hz);
  var ab=Math.max(hz-mn,mx-hz),nass=0;if(ab>RAMPE)return null;
  for(j=-R;j<d+R;j++)for(i=-R;i<w+R;i++){if(i>=0&&j>=0&&i<w&&j<d){i=w-1;continue}feld(x+i,y+j);var e=Math.abs(o.stufe(fP.H[fQ])-hz);if(NASS[fP.B[fQ]]){nass++;if(e>RAMPE)return null;continue}if(e>RAMPE)return null;if(e>ab)ab=e}
  return{hz:hz,steil:ab,nass:nass}}
 function suche(k){var a=AK&&!AUS?AK.von(w0,k):null;if(!a||!O||!AP)return null;var z=A.orte[k]&0xffffff,zx=z%GW,zy=(z/GW)|0,P=G.ortPunkt(seed,A,zx,zy),w=FL[a.klasse][0],d=FL[a.klasse][1],
   H=AP.halb(Math.min(7,a.gr+1))+FREI+RAND,X0=zx*ZF+ZELLRAND,Y0=zy*ZF+ZELLRAND,X1=(zx+1)*ZF-ZELLRAND,Y1=(zy+1)*ZF-ZELLRAND,N=[],u,v,best=null,bc=1e9;
  for(v=-1;v<=1;v++)for(u=-1;u<=1;u++){var Y=zy+v,X=(zx+u+GW)%GW;if(!u&&!v||Y<0||Y>=GH||!(A.ort[Y*GW+X]&15))continue;var kk=O.ortNr(A,Y*GW+X),p=G.ortPunkt(seed,A,X,Y);
   N.push([P[0]+lok(p[0],P[0]),p[1],AP.halb(Math.min(7,(kk!=null?O.groesse(seed,A,kk):7)+1))+RAND])}      // Nachbarstädte: auch deren größtes Bild bleibt frei
  // Rechteck x, y frei von Ortsbildern und in der eigenen Zelle?
  function darf(x,y){if(x<X0||y<Y0||x+w>X1||y+d>Y1)return false;if(x<P[0]+H&&x+w>P[0]-H&&y<P[1]+H&&y+d>P[1]-H)return false;
   for(var q=0;q<N.length;q++){var e=N[q];if(x<e[0]+e[2]&&x+w>e[0]-e[2]&&y<e[1]+e[2]&&y+d>e[1]-e[2])return false}return true}
  function probe(x,y,c,str){if(c>=bc||!darf(x,y))return;var r=pruefe(x,y,w,d);if(!r)return;c+=r.steil*3+r.nass*.1;if(c<bc){bc=c;best={x:x,y:y,hz:r.hz,str:str}}}
  // 1) an den Straßen der Stadt, die wichtigste zuerst: vom Ortsrand hinaus, beide Seiten; am liebsten so, dass das Tor (+y) zur Straße zeigt
  var L=G.wegLinienFein(seed,A,zx,zy,8).filter(function(l){return!l.see&&!l.faehre}).sort(function(p,q){return q.kl-p.kl||p.q-q.q}),top=L.length?L[0].kl:0;
  L.forEach(function(l){var n=l.x.length,weg=0,ab=-1;for(var i=n-2;i>0;i--){var px=l.x[i],py=l.y[i];weg+=Math.sqrt((l.x[i+1]-px)*(l.x[i+1]-px)+(l.y[i+1]-py)*(l.y[i+1]-py));
    if(ab<0){if(Math.max(Math.abs(px-P[0]),Math.abs(py-P[1]))<H)continue;ab=weg}
    var c0=(weg-ab)*.25+(top-l.kl)*14;if(c0>=bc)break;var i1=Math.min(n-1,i+2),i2=Math.max(0,i-2),ux=l.x[i2]-l.x[i1],uy=l.y[i2]-l.y[i1],ul=Math.sqrt(ux*ux+uy*uy)||1,nx=-uy/ul,ny=ux/ul;
    for(var g=0;g<3;g++)for(var s=-1;s<=1;s+=2){var halbe=(Math.abs(nx)*w+Math.abs(ny)*d)/2+(l.kl+1)/2+RAND+1+g*3;
     probe(Math.round(px+nx*s*halbe-w/2),Math.round(py+ny*s*halbe-d/2),c0+g*3+(1+ny*s)*5,true)}}});
  // 2) keine Straße oder kein Platz daran: rund um das Ortsbild
  if(!best)for(var r=0;r<5&&!best;r++)for(var t=0;t<24;t++){var m=H+2+r*24,seite=t>>2&3,q2=((t&3)+(t>>4)*.5)/4-.5,lx=q2*2*m,bx=seite===0?lx:seite===2?lx:seite===1?m+w/2:-m-w/2,by=seite===0?-m-d/2:seite===2?m+d/2:lx;
   probe(Math.round(P[0]+bx-w/2),Math.round(P[1]+by-d/2),100+r*20,false)}
  if(!best)return null;var x=um(best.x),y=best.y;
  return{k:k,klasse:a.klasse,stil:a.stil,name:a.name,x:x,y:y,w:w,h:d,hz:best.hz,tor:[um(best.x+(w>>1)),y+d],strasse:best.str}}
 function lage(k){if(LAGE.has(k))return LAGE.get(k);var t0=jetzt(),l=null;if(!AUS&&AK&&AK.hat(w0,k)){l=suche(k);st.gesucht++;if(!l)st.ohne++;else if(!l.strasse)st.ohneStrasse++;var ms=jetzt()-t0;st.ms+=ms;if(ms>st.maxMs)st.maxMs=ms}
  if(LAGE.size>4096)LAGE.clear();LAGE.set(k,l);return l}
 function sichtbar(l){if(!o.belegt)return true;var b=BEL.get(l.k);if(b==null){b=!!o.belegt(l);BEL.set(l.k,b)}return!b}
 // Arenen, deren Fläche samt r Feldern Rand das Feldrechteck [x0, x0+n) × [y0, y0+n) berührt (eigene Zelle je Arena, also nur die Zellen darunter)
 function imBereich(x0,y0,n,r,f,alle){if(AUS)return;var zx0=Math.floor((x0-r)/ZF),zx1=Math.floor((x0+n+r)/ZF),zy0=Math.max(0,Math.floor((y0-r)/ZF)),zy1=Math.min(GH-1,Math.floor((y0+n+r)/ZF));
  for(var zy=zy0;zy<=zy1;zy++)for(var zx=zx0;zx<=zx1;zx++){var z=zy*GW+((zx%GW)+GW)%GW;if(!(A.ort[z]&15))continue;var k=O?O.ortNr(A,z):null,l=k==null?null:lage(k);if(!l)continue;
   var i=lok(l.x,x0),j=l.y-y0;if(i-r>=n||j-r>=n||i+l.w+r<=0||j+l.h+r<=0)continue;if(alle||sichtbar(l))f(l,i,j)}}
 // ── Bild: je Klasse und Stil vier Stufen in senkrechten Streifen (halbes Feld breit), Streifen c = Spalte ab der linken Ecke ──
 function ersatz(W,D){var w=(W+D)*32,h=(W+D)*16+20,px=new Uint8Array(w*h).fill(LEER),Z=o.ZEICHEN,erd=Z.indexOf('A'),ma=Z.indexOf('4'),md=Z.indexOf('3'),rd=Z.indexOf('1');      // wie ludusplatz.js: Fläche mit Mauerband
  for(var x=0;x<w;x++){var top=Math.round(20+Math.abs(D*32-x-.5)/2),bot=Math.round(20+(W+D)*16-Math.abs(W*32-x-.5)/2);
   for(var y=top;y<bot;y++)px[y*w+x]=y>=bot-16?(x<W*32?ma:md):y<top+2?rd:erd;if(bot>top)px[(bot-1)*w+x]=rd}
  return{w:w,h:h,ax:D*32+(W-D)*16,ay:20+(W+D)*8,px:px}}
 function streifen(b0,W,D){var E=[b0],by=0;for(var l=1;l<4;l++)E.push(o.halb(E[l-1]));
  var S=E.map(function(I,lod){var hw=32>>lod,xT=I.ax-((W-D)*16>>lod),L=[];for(var c=-D;c<W;c++){var x0=xT+c*hw,x1=x0+hw;if(c===-D)x0=0;if(c===W-1)x1=I.w;x0=Math.max(0,x0);x1=Math.min(I.w,x1);if(x1<=x0){L.push(null);continue}
    var y0=I.h,y1=-1,x,y;for(y=0;y<I.h;y++)for(x=x0;x<x1;x++)if(I.px[y*I.w+x]!==LEER){if(y<y0)y0=y;y1=y;break}
    if(y1<0){L.push(null);continue}var w=x1-x0,h=y1-y0+1,px=new Uint8Array(w*h);by+=w*h;for(y=0;y<h;y++)px.set(I.px.subarray((y0+y)*I.w+x0,(y0+y)*I.w+x1),y*w);
    L.push({w:w,h:h,ax:I.ax-x0,ay:I.ay-y0,px:px})}return L});return{S:S,b:by}}
 function bau(kid,klasse){var e=BILD.get(kid);if(e){BILD.delete(kid);BILD.set(kid,e);return e}var ob=o.kartei?o.kartei(kid):null,t0,b0;if(!ob)return null;t0=jetzt();b0=o.malbild(ob,o.ZEICHEN);if(!b0)return null;
  e=streifen(b0,FL[klasse][0],FL[klasse][1]);BILD.set(kid,e);BB+=e.b;while(BB>BILD_GR&&BILD.size>1){var k0=BILD.keys().next().value;BB-=BILD.get(k0).b;BILD.delete(k0)}var ms=jetzt()-t0;if(ms>st.bildMs)st.bildMs=ms;return e}
 // gewünschte Kennung: eigener Stil, fehlt er in der Kartei, Stein
 function kennung(l){var a=id(l.klasse,l.stil);return l.stil!=='stein'&&o.fehlt&&o.fehlt(a)?id(l.klasse,'stein'):a}
 function bild(l){var kid=kennung(l),e=bau(kid,l.klasse);if(e)return{S:e.S,echt:true,id:kid};return{S:(ERS[l.klasse]||(ERS[l.klasse]=streifen(ersatz(l.w,l.h),l.w,l.h))).S,echt:false,id:kid}}
 function vorn(c,W,D){return c<W-D?[c+D,D-1]:[W-1,W-c-1]}
 function nah(X,Y){X=um(X);var k=(X>>6)*8192+(Y>>6);if(k!==PK){PK=k;PL=null;imBereich(X&~63,Y&~63,ST,RAND,function(l){(PL||(PL=[])).push(l)})}return PL}
 return{lage:lage,id:id,stand:function(){return{gesucht:st.gesucht,ohne:st.ohne,ohneStrasse:st.ohneStrasse,ms:st.ms,maxMs:st.maxMs,stuecke:st.stuecke,bilder:BILD.size,bildB:BB,bildMs:st.bildMs}},
  // Grundflächen im Fenster [fx0, fx0+fn)², nach y, x sortiert (Sperrkarte AP3b; braucht keine Bilder)
  rechtecke:function(fx0,fy0,fn){var L=[];imBereich(fx0,fy0,fn,0,function(l){L.push(l)});return L.sort(function(a,b){return a.y-b.y||a.x-b.x})},
  // Arenen im Fenster samt r Feldern Rand (Startplatz, Tests)
  um:function(x0,y0,n,r){var L=[];imBereich(x0,y0,n,r|0,function(l){L.push(l)});return L},
  // Der Spieler hat gebaut oder der Ludus hat seine Lage: neu nachsehen, wo Arenen weichen. Gibt die betroffenen Kartenstücke zurück
  neuBelegt:function(){var alt=BEL,S=new Set();BEL=new Map();PK=-1;alt.forEach(function(b,k){var l=LAGE.get(k);if(!l||sichtbar(l)===!b)return;var R=RAMPE+RAND;
    for(var y=(l.y-R)>>6;y<=(l.y+l.h+R-1)>>6;y++)for(var x=Math.floor((l.x-R)/64);x<=Math.floor((l.x+l.w+R-1)/64);x++)if(y>=0)S.add((um(x*64)>>6)*8192+y)});return Array.from(S)},
  // false auf Fläche und Rand (dort keine Natur)
  frei:function(X,Y){var L=nah(X,Y);if(!L)return true;for(var q=0;q<L.length;q++){var l=L[q],i=lok(X,l.x),j=Y-l.y;if(i>=-RAND&&j>=-RAND&&i<l.w+RAND&&j<l.h+RAND)return false}return true},
  // Gelände des Kartenstücks b für die Ansicht einebnen (immer nach den Orten; mehrfach rechnen ändert nichts); true, wenn sich etwas geändert hat
  flachen:function(b,cx,cy){var ja=false,X0=cx*ST,Y0=cy*ST;imBereich(X0,Y0,ST,RAMPE+RAND,function(l,i0,j0){var s=o.sicht(b),H=s.H,B=s.B,R=RAMPE+RAND;
    for(var y=Math.max(0,j0-R);y<Math.min(ST,j0+l.h+R);y++)for(var x=Math.max(0,i0-R);x<Math.min(ST,i0+l.w+R);x++){var q=(y<<6)|x,h=H[q],z=hoehe(l,X0+x,Y0+y,h,B[q]);if(z!==h){H[q]=z;ja=true}}});return ja},
  // Elemente in die Liste des Bodenbilds (Format wie natur.js sammeln): jeder Streifen gehört in das Bild seines vordersten Felds
  sammeln:function(x0,y0,n,lod,ECK,aus){if(lod>3)return 0;var z=0;imBereich(x0,y0,n,0,function(l,bi,bj){var B=bild(l),S=B.S[lod],hw=32>>lod,hh=16>>lod,ci=bi+l.w/2,cj=bj+l.h/2,X=Math.round((ci-cj)*hw),Y=Math.round((ci+cj)*hh)-l.hz*(8>>lod);
    if(!B.echt){var W=WART.get(B.id);if(!W)WART.set(B.id,W=new Set());W.add((um(x0)>>6)*8192+(y0>>6))}
    for(var c=-l.h;c<l.w;c++){var sp=S[c+l.h];if(!sp)continue;var v=vorn(c,l.w,l.h),vi=bi+v[0],vj=bj+v[1];if(vi<0||vj<0||vi>=n||vj>=n)continue;aus.push({tief:vi+vj-.5,i:vi,o:1,m:0,sp:sp,x:X,y:Y,arena:l.k});z++}});return z},
  // Antippen: Arena unter dem Finger (Bildpunkt PX, PY der Stufe 1×, fx, fy Feld unter dem Finger): {l, tief} oder null
  treffer:function(PX,PY,fx,fy){var best=null;if(fx==null||fy==null)return null;imBereich(fx-32,fy-32,64,0,function(l){var XU=fx+lok(l.x,fx),ax=Math.round((XU+l.w/2-l.y-l.h/2)*32),ay=Math.round((XU+l.w/2+l.y+l.h/2)*16)-l.hz*8,S=bild(l).S[0];
    var c=Math.max(-l.h,Math.min(l.w-1,Math.floor((PX-ax+(l.w-l.h)*16)/32))),sp=S[c+l.h];if(!sp)return;var lx=Math.floor(PX-ax+sp.ax),ly=Math.floor(PY-ay+sp.ay);if(lx<0||ly<0||lx>=sp.w||ly>=sp.h||sp.px[ly*sp.w+lx]===LEER)return;
    var v=vorn(c,l.w,l.h),t=XU+v[0]+l.y+v[1]-.5;if(!best||t>best.tief)best={l:l,tief:t}});return best},
  // frisch geladene Kartei-Bilder in Streifen schneiden; gibt die Kartenstücke zurück, die noch das Ersatzbild (oder einen fehlenden Stil) zeigen
  wartende:function(){var S=new Set();WART.forEach(function(W,kid){var kl=+kid.charAt(15),da=bau(kid,kl);if(!da&&!(o.fehlt&&o.fehlt(kid)))return;W.forEach(function(k){S.add(k)});WART.delete(kid)});return Array.from(S)}}}
var R={AUS:AUS,neu:neu,hoehe:hoehe,karte:karte,innen:innen,weicht:weicht,fuerAuftrag:fuerAuftrag,sortiert:sortiert,id:id,FL:FL,RAND:RAND,RAMPE:RAMPE,aus:function(v){if(v!=null)AUS=R.AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3ARENAPLATZ=R;
})(typeof self!=='undefined'?self:this);
