// WAS DIE DATEI TUT: Posten an der Straße (AT3 Schritt WL0, WEGELAGERER_FAHRPLAN.md): findet die Straße unter dem Finger und rechnet aus, welche echte Reise wann an diesem Punkt
// vorbeikommt. Reine Rechnung, nichts zu sehen, nichts im Spielstand, kein Zufall. Niemand wird erfunden: Ist keiner unterwegs, ist die Liste leer.
//  finde(z, x, y)              → {e, f, x, y, rang, von, nach, tage} oder {grund:'no_road'|'sea'|'town'}. e Kante des Ortsnetzes (reisen.netz), f 0–1000 ganze Zahl, Lage auf ihr vom Ort
//                                von aus; x, y genau dieser Punkt (= ort(z,e,f)); rang 1–4 (strassenrang.js); tage Weg vom Ludus zu Fuß wie angriffzug.js, zwei Stellen, null ohne Ludus.
//  passanten(z, e, f, t0, t1)  → nach Zeit [{platz, kenn, t, klasse, art, n, rueck, ri}] mit t0 ≤ t < t1. t = Tick, in dem die Reise dem Punkt am nächsten ist. art = Grund der Reise
//                                (reisegruende GRUENDE, 'market', 'games' = Gastschule AP7) oder Auftrag der Soldaten (soldaten ARTEN); n = Wagen der Karawane wie auf der Karte, Mann der Soldaten, Kämpfer der Gastschule, sonst 1;
//                                rueck = auf dem Heimweg; ri 1 = in Richtung ort().rx/ry, −1 = dagegen. Jede Reise einmal (ihr erstes Vorbeikommen im Fenster).
//  verkehr(z, e, f)            → {jeTag, wanderer, reiter, karren, karawane, soldaten}: Gruppen je Spieltag im Mittel, beide Richtungen. Mit f zählt auch, wer auf einer anderen Verbindung
//                                dasselbe Stück Straße benutzt; ohne f nur die Verbindung e.
//  verkehrTeil(z, e, f, ms)    → dasselbe in Häppchen: null, bis es fertig ist (WL6)
//  ort(z, e, f)                → {x, y, rx, ry} Punkt und Laufrichtung (Länge 1), null ohne Straße.
// Lage: genau die der Karte (reisen.lage mit fein): Straßenlinie (LW1a), Anfang und Ende am Stadttor (LW1b), Nachtrast (LW2c), letzte Meile der Marktbesucher (MV1). Die Umkehrung davon
//   liefert die Zeit; jeder Treffer wird mit reisen.lage nachgeprüft (Nachbarticks). Teilen sich mehrere Verbindungen ein Stück Straße, zählen alle, die dort laufen.
// Eigene Karren, Einkauf, Gladiatoren, Fracht (EK_BIT oder ohne Grund) und Probereisen kommen nie in die Liste.
// Neue Reisen entstehen laufend. Ein Blick alle 200 Ticks auf die nächsten 200 (wegelager.js) verpasste im Versuch keinen von rund 3.800; ganz sicher ist ein Blick alle 20 Ticks mit t0 = letzter Blick (Test at3-wl0).
// Wendet eine Reise im nächsten Ort und kommt dasselbe Stück zurück, steht sie in einem späteren Fenster noch einmal in der Liste (gleiche kenn, anderes t).
// Kerne: nur Weltkern (Regel 13), auch in Node. Kosten (Regel 14): nur die Routen der einen Verkehrszelle (Raster aus verkehr.js) und ihre Reisen, nie alle; Treffer je Verbindung und die
//   Durchgangszeit je Reise gemerkt. verkehr(): nur Orte in Reichweite der Straße, je Ort einmal gerechnet und gemerkt. Notausschalter ?wl=0, ?wl0=0 (keine Straße, niemand kommt).
// Wiederverwendet: Raster und Merkmal aus verkehr.js, Linien aus strassenlinie.js, Rastplan, Netz und Routen aus reisen.js, Reisen eines Orts aus reisegruende.js und soldaten.js.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]wl0?=0(?![0-9])/.test(Q);
function mod(g,f){if(root[g])return root[g];if(NODE)return GEH[g]||(GEH[g]=require('./'+f));if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function RS(){return mod('AT3REISEN','reisen.js')}
function RG(){return mod('AT3REISEGRUND','reisegruende.js')}
function SO(){return mod('AT3SOLDATEN','soldaten.js')}
function SL(){return mod('AT3STRASSENLINIE','strassenlinie.js')}
function VK(){return mod('AT3VERKEHR','verkehr.js')}
function WG(){return mod('AT3WG','weltgen.js')}
function MR(){return mod('AT3MARKTREISE','marktreise.js')}
function AZ(){return mod('AT3ANGRIFFZUG','angriffzug.js')}
function SR(){return mod('AT3STRASSENRANG','strassenrang.js')}
function ST(){return mod('AT3STRASSEN','strassen.js')}
var GW=600,GH=300,ZF=1024,WX=GW*ZF,TAG=12000,VOR=20,EK_BIT=128,GRUND=32,SOLD=64;      // VOR: Vorschau für lage(), nur für vx/vy
// Vorschläge (Regel 11)
var NACHT=10500,NLEN=4000;                                 // Nacht von 21 bis 5 Uhr wie reisen.js (R_NACHT, R_NLEN)
var FANG=40,ORT_AB=150;                                   // Straße höchstens so weit vom Finger, Versteck mindestens so weit vom nächsten Ort (Felder)
var NAH=1.5;                                              // so nah (Felder) muss der Lauf einer Verbindung am Punkt vorbeiführen
var MAX_STELLEN=32,MAX_ORTE=4096,MAX_WEGE=60000,MAX_BFS=4000,MAX_MERK=8192;
var MITTEL=10;                                            // verkehr(): Mittel über so viele Spieltage (Feiertage und Boten kommen alle 10 Tage)
var KLASSE=['wanderer','karren','reiter','karawane'],KLASSEN=['wanderer','reiter','karren','karawane','soldaten'],VON_P=[0,2,1,3];
function um(x){x%=WX;return x<0?x+WX:x}
function dw(d){d%=WX;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function welt(z){return !AUS&&z&&z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.kanten&&RS()&&SL()&&!SL().AUS&&RS().netzWeltkern(z)?z.wg.ans:null}
function kanteOk(k){var N=RS().netz();return typeof k==='number'&&k===Math.floor(k)&&k>=0&&k*4<N.kanten.length&&!(N.kanten[k*4+3]&8)}

// ── Linie einer Verbindung, im Speicher von strassenlinie.js (dort holt sie auch die Karte); fehlt sie, wird sie gleich gerechnet ──
function linie(z,k){var S=SL(),A=z.wg.ans,s=z.wg.seed,l=S.linie(A,s,k),n=0;while(!l&&S.stand().offen&&n++<4096){S.arbeiten(0);l=S.linie(A,s,k)}return l}
function ort(z,e,f){if(!welt(z)||!kanteOk(e))return null;var l=linie(z,e);if(!l)return null;var s=l.len*Math.min(1000,Math.max(0,+f||0))/1000,p=SL().punkt(l,s),a=SL().punkt(l,Math.max(0,s-12)),b=SL().punkt(l,Math.min(l.len,s+12)),h=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
 return{x:um(Math.round(p[0])),y:Math.round(p[1]),rx:(b[0]-a[0])/h,ry:(b[1]-a[1])/h}}
// Nächster Punkt der Linie l zum Punkt (x, y): [Länge bis dorthin, Abstand]
function naechster(l,x,y){var X=l.x,Y=l.y,bs=0,bd=1e18,ox=dw(x-X[0])+X[0];
 for(var v=-1;v<=1;v++){var px=ox+v*WX;for(var j=1;j<X.length;j++){var ax=X[j-1],ay=Y[j-1],dx=X[j]-ax,dy=Y[j]-ay,q=dx*dx+dy*dy,t=q?((px-ax)*dx+(y-ay)*dy)/q:0;t=t<0?0:t>1?1:t;
  var u=ax+dx*t-px,w=ay+dy*t-y,d=u*u+w*w;if(d<bd-1e-9){bd=d;bs=l.s[j-1]+(l.s[j]-l.s[j-1])*t}}}
 return[bs,Math.sqrt(bd)]}

// ── Straße unter dem Finger ──
function nb(i,r){if(r===0)return(i+1)%GW?i+1:i+1-GW;if(r===2)return i%GW?i-1:i-1+GW;if(r===1)return i+GW<GW*GH?i+GW:-1;return i>=GW?i-GW:-1}
// Verbindungen, die durch den Ausgang q der Zelle c laufen: von c über Straßenzellen bis zu den Orten ringsum, dann deren Verbindungen prüfen
function kantenAn(z,A,c,q){var N=RS().netz(),j=nb(c,q),S=new Set([c]),L=[c],O=new Set(),out=[];if(j<0)return out;
 for(var i=0;i<L.length&&L.length<MAX_BFS;i++){var u=L[i];if(A.ort[u]&15){O.add(u);if(u!==c)continue}for(var r=0;r<4;r++){if(!(A.weg[u]>>r&1))continue;var v=nb(u,r);if(v<0||S.has(v)||!(A.weg[v]>>(r^2)&1))continue;S.add(v);L.push(v)}}
 for(var k=0;k<N.nO;k++){if(!O.has(A.orte[k]&0xffffff))continue;for(var a=N.ab[k];a<N.ab[k+1];a++){var e=N.ka[a],b=N.zu[a];if(b<k||!kanteOk(e)||!O.has(A.orte[b]&0xffffff)||out.indexOf(e)>=0)continue;
   var P=SL().zellen(A,z.wg.seed,e);if(!P)continue;for(var m=0;m<P.length;m++)if(P[m]===c&&(P[m-1]===j||P[m+1]===j)){out.push(e);break}}}
 return out}
var RANG={k:-1,J:null};
function rang(z,k){var s=SR()&&z.rei&&z.rei.sr?SR().info(z,k):null;if(s)return s.stufe;var S=ST(),key=RS().netz().key;if(!S)return 1;
 if(RANG.k!==key)RANG={k:key,J:S.start(z.wg.seed,z.wg.ans,mod('AT3ORTE','orte.js'),mod('AT3HERRSCHAFT','herrschaften.js'))};return S.grundStufe(RANG.J,k)}
// Orte näher als r Felder?
function ortNah(z,A,x,y,r){var cx=Math.floor(x/ZF),cy=Math.floor(y/ZF);for(var v=-1;v<=1;v++)for(var u=-1;u<=1;u++){var Y=cy+v;if(Y<0||Y>=GH)continue;var X=(cx+u+GW)%GW;if(!(A.ort[Y*GW+X]&15))continue;
  var p=WG().ortPunkt(z.wg.seed,A,X,Y);if(Math.hypot(dw(p[0]-x),p[1]-y)<r)return true}return false}
// Feld (x, y) aus dem echten Kartenstück: 0 trocken, 1 Wasser oder Steg und Fähre darüber (Brücke und Furt über einen Fluss sind trocken genug)
function nass(z,A,x,y){var G=WG(),cx=Math.floor(x/64),cy=Math.floor(y/64),p=G.stueck(z.wg.seed,A,cx,cy),i=(y&63)*64+(x&63),b=p[G.FELDER*2+i],w=p[G.FELDER*3+i];return w?w===5||w===7:b<2||b===10||b===11}
function finde(z,x,y){var A=welt(z),G=WG(),X,Y,L=[],see=false;if(!A||!G)return{grund:'no_road'};X=um(Math.round(+x||0));Y=Math.round(+y||0);if(Y<0||Y>=GH*ZF)return{grund:'no_road'};
 var c0=Math.floor((X-FANG-64)/ZF),c1=Math.floor((X+FANG+64)/ZF),r0=Math.max(0,Math.floor((Y-FANG-64)/ZF)),r1=Math.min(GH-1,Math.floor((Y+FANG+64)/ZF));      // ein Lauf ragt bis 38 Felder über seine Erdzelle
 for(var cy=r0;cy<=r1;cy++)for(var cx=c0;cx<=c1;cx++){var c=cy*GW+(cx+GW)%GW,F=G.wegLinienFein(z.wg.seed,A,c%GW,cy,8);
  for(var j=0;j<F.length;j++){var l=F[j],s=[0];for(var i=1;i<l.x.length;i++)s.push(0);var d=naechster({x:l.x,y:l.y,s:s},X,Y)[1];if(d<=FANG){if(l.see)see=true;else L.push([d,c,l.q])}}}
 L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2]-b[2]});
 for(var m=0;m<L.length;m++){var E=kantenAn(z,A,L[m][1],L[m][2]),e=-1,b=0;E.forEach(function(k){var r=rang(z,k);if(r>b||r===b&&k<e){b=r;e=k}});if(e<0)continue;var ln=linie(z,e);if(!ln)continue;      // toter Weg ohne Verbindung: der nächste
  var f=Math.round(1000*naechster(ln,X,Y)[0]/ln.len),P=ort(z,e,f);if(ortNah(z,A,P.x,P.y,ORT_AB))return{grund:'town'};if(nass(z,A,P.x,P.y))return{grund:'sea'};
  var K=RS().netz().kanten,a=z.gla,t=a&&a.platz&&AZ()?AZ().ticks(AZ().weit([a.sx,a.sy],[P.x,P.y])):-1;return{e:e,f:f,x:P.x,y:P.y,rang:b,von:K[e*4],nach:K[e*4+1],tage:t<0?null:Math.round(t*100/TAG)/100}}
 if(ortNah(z,A,X,Y,ORT_AB))return{grund:'town'};return{grund:see||nass(z,A,X,Y)?'sea':'no_road'}}

// ── Wer benutzt welche Verbindung? Gleiche Wahl und Fahrzeit wie reisen.js (kosten, kante, zeit); der Test vergleicht jede Reise mit reisen.lage ──
function kosten(N,e,p){var a=N.kanten[e*4+3],l=N.kanten[e*4+2]*RS().LEN;if((p===1||p===3)&&!(a&8)&&(a&3)===1&&!(p===3&&N.hw&&N.hw[e]))return -1;return(a&3)===1&&!(a&8)?((l*105/100)|0):l}
function kante(N,a,b,p){var best=-1,bk=2147483647;for(var j=N.ab[a];j<N.ab[a+1];j++)if(N.zu[j]===b){var k=kosten(N,N.ka[j],p);if(k>=0&&k<bk){bk=k;best=N.ka[j]}}return best}
function zeit(N,e,p){if(e<0)return 1;var R=RS(),t=R.TEMPO[p]*((N.kanten[e*4+3]&8)?R.SEE:1);return Math.max(1,((N.kanten[e*4+2]*R.LEN*10+t-1)/t)|0)}

// ── Stelle (e, f): Punkt, Verkehrszelle und je Verbindung die Länge, bei der ihr Lauf hier vorbeiführt (−1 = gar nicht) ──
var STEL=new Map(),STEL_K=null;
function stelle(z,e,f){var N=RS().netz();if(STEL_K!==N){STEL.clear();STEL_K=N}var key=e+':'+f,s=STEL.get(key);if(s){STEL.delete(key);STEL.set(key,s);return s}var l=linie(z,e);if(!l)return null;
 var p=SL().punkt(l,l.len*Math.min(1000,Math.max(0,f))/1000),x=um(p[0]);s={x:x,y:p[1],cx:Math.floor(x/ZF),cy:Math.floor(p[1]/ZF),H:new Map(),D:new Map(),R:new Map(),P:new Map(),Z:new Map()};if(STEL.size>=MAX_STELLEN)STEL.delete(STEL.keys().next().value);STEL.set(key,s);return s}
function treffer(z,s,k){var h=s.H.get(k);if(h!==undefined)return h;h=-1;
 if(kanteOk(k)){var P=SL().zellen(z.wg.ans,z.wg.seed,k),nah=false;if(P)for(var j=0;j<P.length&&!nah;j++){var dx=Math.abs(P[j]%GW-s.cx);if(dx>GW/2)dx=GW-dx;nah=dx<=1&&Math.abs(((P[j]/GW)|0)-s.cy)<=1}
  if(nah){var l=linie(z,k),q=l&&naechster(l,s.x,s.y);if(q&&q[1]<=NAH)h=q[0]}}
 s.H.set(k,h);return h}
// Lage s auf der Linie → Anteil 0–1 der Bahn B (Torwege an den Enden), −1 = liegt im abgeschnittenen Stück am Ort
function anteil(l,B,s){if(!B)return s/l.len;var q=s-(B.a?B.a.s:0);return q<0||q>B.mid?-1:(B.la+q)/B.L}

// Wo führt Route r über die Stelle? Je Strecke (Schlüssel der Route) einmal: [{k, e, a: Startort der Kante, h: Lage auf ihr, acc: Fahrzeit bis dahin, d: Fahrzeit der Kante, ri}] oder leer
function strecke(z,g,r,s,e0){var key=g.rKey[r],L=s.R.get(key);if(L)return L;L=[];var N=RS().netz(),o=g.rOff[r],p=key%4,acc=0;
 for(var k=1;k<g.rN[r];k++){var a=g.pool[o+k-1],e=kante(N,a,g.pool[o+k],p),d=zeit(N,e,p),h=e>=0?treffer(z,s,e):-1;
  if(h>=0){var u=N.kanten[e*4]!==a;L.push({k:k,e:e,u:u,h:h,acc:acc,d:d,ri:gleichsinnig(z,s,e0,e,h)*(u?-1:1)})}acc+=d}
 if(s.R.size>=MAX_MERK)s.R.clear();s.R.set(key,L);return L}
// Rastplan der Reise (LW2c), je Reise einmal; dafür müssen die Linien ihrer ganzen Route da sein, sonst fehlen dem Plan die Herbergen an Kreuzungen
function plan(z,g,i,s){var c=s.P.get(g.kenn[i]);if(c&&c.ab===g.ab[i]&&c.an===g.an[i])return c.p;var r=g.ro[i],o=g.rOff[r],N=RS().netz(),p=g.info[i]&3;
 if(Math.floor(g.ab[i]/TAG)*TAG+NACHT>g.ab[i]?g.an[i]<=Math.floor(g.ab[i]/TAG)*TAG+NACHT+NLEN:g.an[i]<=Math.floor(g.ab[i]/TAG+1)*TAG+NACHT+NLEN)return null;      // keine ganze Nacht unterwegs
 for(var m=1;m<g.rN[r];m++){var e=kante(N,g.pool[o+m-1],g.pool[o+m],p);if(kanteOk(e))linie(z,e)}
 var P=RS().rastPlan(z,i);if(s.P.size>=MAX_MERK)s.P.clear();s.P.set(g.kenn[i],{ab:g.ab[i],an:g.an[i],p:P});return P}
// Zeiten, zu denen Reise i die Stelle passiert: flach [Tick, Richtung]*, gemerkt je Reise, bis sich Reise, Linie oder Stadttor ändern. Richtung 1 = mit der Linie der Stelle
function zeiten(z,g,i,s,e0,t0,t1){var S=RS(),r=g.ro[i],n=g.rN[r],ab=g.ab[i],an=g.an[i],D=g.rDauer[r],mk=S.markt(g,i),mm=mk?an-ab-D:0,vorw=mk===2&&mm>0?mm:0,T=[],W=strecke(z,g,r,s,e0);
 for(var w=0;w<W.length;w++){var H=W[w],vorn=H.k===1&&mk!==2,hint=H.k===n-1&&mk!==1,l=linie(z,H.e),B=null;if(l&&(vorn||hint)&&!SL().AUS1B)B=SL().bahn(z,H.e,H.u?hint:vorn,H.u?vorn:hint);
  var q=l?anteil(l,B,H.h):-1;if(q<0)continue;var dt=H.acc+H.d*(H.u?1-q:q),t=ab+vorw+dt;
  // Nachtrast verschiebt höchstens so weit (R_TEMPO, R_FANGT); wer sicher außerhalb liegt, braucht keinen Plan
  if(!mk&&S.LW2C?ab+dt/2>=t1||an-(D-dt)/2<t0:t>=t1||t<t0)continue;
  var key=g.kenn[i]*256+H.k,c=s.Z.get(key);if(c&&c.ab===ab&&c.an===an&&c.l===l&&c.B===B){if(c.t>=0)T.push(c.t,H.ri);continue}
  if(!mk&&S.LW2C){var P=plan(z,g,i,s);if(P)for(var j=1;j<P.length;j++){var x=P[j-1],y=P[j];if(dt<=y[1]&&y[1]>x[1]){t=x[0]+(dt-x[1])*(y[0]-x[0])/(y[1]-x[1]);break}}}
  t=genau(z,g,i,s,t);if(s.Z.size>=MAX_MERK)s.Z.clear();s.Z.set(key,{ab:ab,an:an,l:l,B:B,t:t});if(t>=0)T.push(t,H.ri)}
 if(mk&&mm>0){var o=g.rOff[r],M=meile(z,s,e0,g.pool[mk===1?o+n-1:o]);if(M){t=genau(z,g,i,s,mk===1?ab+D+M.q*mm:ab+mm-M.q*mm);if(t>=0)T.push(t,mk===1?M.ri:-M.ri)}}
 return T}
// Läuft Verbindung e an der Stelle in dieselbe Richtung wie e0?
function richtungAn(l,h){var a=SL().punkt(l,Math.max(0,h-4)),b=SL().punkt(l,Math.min(l.len,h+4));return[b[0]-a[0],b[1]-a[1]]}
function gleichsinnig(z,s,e0,e,h){if(e===e0)return 1;var c=s.D.get(e);if(c)return c;var a=richtungAn(linie(z,e0),treffer(z,s,e0)),b=richtungAn(linie(z,e),h);c=a[0]*b[0]+a[1]*b[1]<0?-1:1;s.D.set(e,c);return c}
// Letzte Meile der Marktbesucher zwischen Ort k0 und Tor: Anteil vom Ort aus, an dem sie die Stelle passieren, oder null
function meile(z,s,e0,k0){var zp=MR()&&MR().ziel(z),S=SL();if(!zp||S.AUS1B||!S.meile(z,k0,zp,0,1,VOR,true))return null;var l=S.meileLinie(z,k0,zp);if(!l)return null;if(s.ml===l)return s.mq;s.ml=l;s.mq=null;
 var h=naechster(l,s.x,s.y),q=h[1]<=NAH?anteil(l,l.B,h[0]):-1;if(q>=0){var a=richtungAn(linie(z,e0),treffer(z,s,e0)),b=richtungAn(l,h[0]);s.mq={q:q,ri:a[0]*b[0]+a[1]*b[1]<0?-1:1}}return s.mq}

// ── Wer kommt vorbei? ──
function passanten(z,e,f,t0,t1){var g=z&&z.rei,out=[];if(!g||!welt(z)||!kanteOk(e)||!(t1>t0))return out;var s=stelle(z,e,+f||0);if(!s)return out;var V=VK(),S=RS(),v=g.vk||V.bauen(z),R=v.zel.get(Math.floor(s.y/V.ZELLE)*(WX/V.ZELLE)+Math.floor(s.x/V.ZELLE));
 function pruefe(i){var inf=g.info[i];if((inf&EK_BIT)||!(inf&(GRUND|SOLD)))return;var st=S._stand(g,i);if(st!==S.WARTET&&st!==S.UNTERWEGS||g.ab[i]>=t1||g.an[i]<=t0)return;
  var T=zeiten(z,g,i,s,e,t0-2,t1+2),bt=-1,br=1;for(var j=0;j<T.length;j+=2){var t=T[j];if(t>=t0&&t<t1&&(bt<0||t<bt)){bt=t;br=T[j+1]}}if(bt>=0)out.push(eintrag(z,g,i,bt,br))}
 if(R)R.forEach(function(r){var i=v.kopf[r];if(i<0||!strecke(z,g,r,s,e).length)return;for(;i>=0;i=v.nx[i])if(!S.markt(g,i))pruefe(i)});
 if(z.mr&&MR())MR().reisen(z).forEach(function(i){if(S.markt(g,i))pruefe(i)});      // MV1: auch auf der Meile, die in keiner Route steht
 return out.sort(function(a,b){return a.t-b.t||a.platz-b.platz})}
// Der ganze Tick, in dem die Reise der Stelle am nächsten ist, geprüft an der Lage der Karte
function genau(z,g,i,s,t){var b=-1,bd=1e18;for(var c=Math.floor(t)-1;c<=Math.floor(t)+2;c++){if(c<=g.ab[i]||c>=g.an[i])continue;var L=RS().lage(z,i,c,VOR);if(!L)continue;var dx=dw(L.x-s.x),d=dx*dx+(L.y-s.y)*(L.y-s.y);if(d<bd){bd=d;b=c}}return b}
function eintrag(z,g,i,t,ri){var inf=g.info[i],o={platz:i,kenn:g.kenn[i],t:t,klasse:KLASSE[inf&3],art:'',n:1,rueck:false,ri:ri},d;
 if(inf&SOLD){d=SO().dekod(g.wer[i]);o.klasse='soldaten';o.art=SO().ARTEN[d.art];o.n=d.n;o.rueck=d.rueck}
 else{d=RG().dekod(g.wer[i]);o.art=d.grund===RG().MARKT?'market':RG().GRUENDE[d.grund];o.rueck=d.rueck;if(d.grund===3&&RG().gastspiel&&RG().gastspiel(z,i)){o.art='games';o.n=mod('AT3ARENAPROG','arenaprogramm.js').REISE}      // AP7: Gastschule mit ihren Kämpfern
  if((inf&3)===3)o.n=(VK().merkmal(g,i,z)>>8)&7||2}      // 0 = Karte malt zwei Wagen (LW3b)
 return o}

// ── Verkehr am Tag: die Reisen, die reisegruende.js und soldaten.js je Ort und Tag anlegen, in einer leeren Schattenliste (das Spiel merkt nichts davon), hin und zurück ──
var FL=null;
function fluss(z){var N=RS().netz(),b=Math.floor(z.tick/TAG/MITTEL),m=(z.rei.gr?1:0)|(SO().aktiv(z.rei)?2:0);if(!FL||FL.N!==N||FL.b!==b||FL.m!==m)FL={N:N,b:b,m:m,O:new Map(),W:new Map(),g:null};return FL}
// Verbindungen der kürzesten Route, flach [Verbindung …]; ohne Fahrweg zu Fuß (wie reisegruende.ohneRoute). [Reiseart, Verbindungen]
function wege(F,a,b,p){var key=(a*65536+b)*4+p,w=F.W.get(key);if(w)return w;var L=RS().route(a,b,p),E=[];if(!L)w=p?wege(F,a,b,0):[0,E];else{for(var k=1;k<L.length;k++)E.push(kante(F.N,L[k-1],L[k],p));w=[p,E]}
 if(F.W.size>=MAX_WEGE)F.W.clear();F.W.set(key,w);return w}
// Alle Gruppen des Orts k in MITTEL Tagen: Liste [Klasse, Reiseart, von, nach, zurück?]
function gruppen(z,F,k){var L=F.O.get(k);if(L)return L;L=[];var nO=RG().weltFuer(z.wg.seed>>>0,z.wg.ans).nO,s=Math.ceil((k+1)*TAG/nO)-1,g=RS().neu(),z2={tick:0,wg:z.wg,rei:g,offen:[]};
 if(k<nO)for(var d=0;d<MITTEL;d++){var t=(F.b*MITTEL+d)*TAG+s;z2.tick=t;if(F.m&1)g.gr={seit:t,bis:t-1,zahl:0};if(F.m&2)g.so={seit:t,bis:t-1,n:0,zahl:[0,0,0,0]};if(g.gr)RG().schritt(z2);if(g.so)SO().schritt(z2)}
 for(var i=0;i<g.hoch;i++){var inf=g.info[i];if(!inf)continue;L.push(inf&SOLD?4:VON_P[inf&3],inf&3,g.ro[i],g.an[i],inf&SOLD&&SO().dekod(g.wer[i]).art===3?0:1)}
 if(F.O.size>=MAX_ORTE)F.O.clear();F.O.set(k,L);return L}
// Orte, deren Reisende hierher kommen können: bis 5 Schritte jeder, bis 8 große Städte (Fernhandel), bis 12 Herrschaftssitze (täglicher Bote zum Oberherrn)
function umkreis(z,N,e){var w=RG().weltFuer(z.wg.seed>>>0,z.wg.ans),H=new Map([[N.kanten[e*4],0],[N.kanten[e*4+1],0]]),q=Array.from(H.keys()),L=[];
 for(var i=0;i<q.length;i++){var u=q[i],h=H.get(u);if(u<w.nO&&(h<5||w.sitzU[u]>=0||h<=8&&RG().groesse(w,u)>=5))L.push(u);if(h<12)for(var j=N.ab[u];j<N.ab[u+1];j++)if(!H.has(N.zu[j])){H.set(N.zu[j],h+1);q.push(N.zu[j])}}return L}
// verkehrTeil: dasselbe in Häppchen (WL6: der Weltkern darf dafür nicht stehen bleiben). null = noch nicht fertig, einfach noch einmal rufen; ms = Zeitanteil, wenigstens ein Ort je Ruf
var TEILE=new Map(),MAX_TEILE=8,uhr=typeof performance!=='undefined'?function(){return performance.now()}:function(){return Date.now()};
function verkehrTeil(z,e,f,ms){var R={jeTag:0,wanderer:0,reiter:0,karren:0,karawane:0,soldaten:0};if(!z||!z.rei||!welt(z)||!kanteOk(e))return R;var F=fluss(z),s=f==null?null:stelle(z,e,+f||0),key=e+':'+(f==null?'':+f||0),J=TEILE.get(key),t0=uhr();
 if(!J||J.F!==F){J={F:F,K:umkreis(z,F.N,e),i:0,c:[0,0,0,0,0]};TEILE.delete(key);if(TEILE.size>=MAX_TEILE)TEILE.delete(TEILE.keys().next().value);TEILE.set(key,J)}var c=J.c;
 function hier(E){for(var j=0;j<E.length;j++)if(E[j]===e||s&&E[j]>=0&&treffer(z,s,E[j])>=0)return true;return false}
 while(J.i<J.K.length){var G=gruppen(z,F,J.K[J.i++]);for(var i=0;i<G.length;i+=5){var w=wege(F,G[i+2],G[i+3],G[i+1]),kl=G[i]===4?4:VON_P[w[0]];if(hier(w[1]))c[kl]++;if(G[i+4]&&hier(wege(F,G[i+3],G[i+2],w[0])[1]))c[kl]++}
  if(J.i<J.K.length&&uhr()-t0>=ms)return null}
 TEILE.delete(key);KLASSEN.forEach(function(n,i){R[n]=Math.round(c[i]*10/MITTEL)/10;R.jeTag+=c[i]});R.jeTag=Math.round(R.jeTag*10/MITTEL)/10;return R}
function verkehr(z,e,f){return verkehrTeil(z,e,f,Infinity)}

var WP={AUS:AUS,FANG:FANG,ORT_AB:ORT_AB,NAH:NAH,KLASSEN:KLASSEN,finde:finde,passanten:passanten,verkehr:verkehr,verkehrTeil:verkehrTeil,ort:ort,
 linie:linie,naechster:naechster,ortNah:function(z,x,y){return ortNah(z,z.wg.ans,x,y,ORT_AB)},nass:function(z,x,y){return !!nass(z,z.wg.ans,x,y)},
 biom:function(z,x,y){var G=WG();return G.stueck(z.wg.seed,z.wg.ans,Math.floor(x/64),Math.floor(y/64))[G.FELDER*2+(y&63)*64+(x&63)]}};      // WL6
if(NODE)module.exports=WP;else root.AT3WEGPOSTEN=WP;
})(typeof self!=='undefined'?self:this);
