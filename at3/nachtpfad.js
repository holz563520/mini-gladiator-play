// WAS DIE DATEI TUT: Straßenlauf des Nachttrupps (AT3 Schritt NA9b, NACHTARBEIT_FAHRPLAN.md): die Linie vom Ludus zur nächsten Straße, durch das Straßennetz und bis zum Rand der Zielstadt, für die Karte (nachtweg.js).
// Nur Darstellung: Der Weltkern rechnet mit der geraden Strecke aus nachtzug.js weiter, Reisezeit und Ankunft bleiben (Anteil der Zeit = Anteil der Länge). Reine Frage, ändert nichts, nichts im Spielstand.
//  daten(z, {q})            → {q, x:[], y:[] (Weltfelder, über die Naht entfaltet), quer (so viele Stücke am Anfang querfeldein), see:[[von, bis]…] (Punkte auf einem Seeweg), anteil 0–1} oder null.
//                             Die Linie läuft immer vom Ludus zur Stadt, heim wird sie rückwärts gegangen. anteil < 1: unterwegs umgekehrt, so weit draußen waren sie.
//  daten(z, {q, nass:v})    → {q, von, bis, nass:[[v0, v1]…], fertig}: wo die Linie ab Feld v über offenes Wasser führt (weder Straße noch Steg), dort fährt das Boot. Je Ruf höchstens HAPPEN Kartenstücke, die Karte fragt weiter, bis fertig.
//  linie(z, x, y, k)        → dasselbe ohne q und anteil, von (x, y) nach Ort k (Test).
// Weg: nächste Straße, zu der es trocken hinübergeht (sonst die nächste danach, sonst außen um das Wasser), dann die kürzeste Route zu Fuß wie bei allen Reisenden (reisen.js route), je Verbindung der echte Lauf (strassenlinie.js LW1a).
//   Fremde Orte wie alle Reisenden durch die Ortsmitte. Seewege gerade (die Karte zeigt dort das Boot, B12). Ende am Stadtrand nach Ortsgröße (TOR_R aus strassenlinie.js), unabhängig vom Stadtplan.
// Kerne: Weltkern (gladiatoren.js daten, Frage {nachtPfad:{q}}), auch in Node. Kosten: einmal je Strecke, nur die Orte ringsum und die Verbindungen der Route, unabhängig von der Weltgröße; der letzte Lauf bleibt gemerkt.
// Notausschalter ?na9b=0 (nachtweg.js fragt nicht: gerade Linie), ?na=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE)return GEH[g]||(GEH[g]=require('./'+f));if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function RS(){return mod('AT3REISEN','reisen.js')}
function SL(){return mod('AT3STRASSENLINIE','strassenlinie.js')}
function WP(){return mod('AT3WEGPOSTEN','wegposten.js')}
function WG(){return mod('AT3WG','weltgen.js')}
function ORT(){return mod('AT3ORTE','orte.js')}
var GW=600,GH=300,ZF=1024,WX=GW*ZF,HEIM=7;
// Vorschläge (Regel 11): so viele Orte ringsum liefern Straßen; Punkte je Straße, an denen sie auf die Straße kommen können (alle STUFE Felder), davon höchstens MAX_PROBE am Boden geprüft; ein Feld querfeldein zählt wie QUER Felder Straße; Prüfschritt am Boden und Abstand vom Ufer; Raster und Weite der Suche um Wasser herum; höchstens so viele Kartenstücke je Strecke
var ORTE_NAH=24,STUFE=48,JE_STRASSE=60,MAX_PROBE=80,QUER=3,TRITT=.5,BREIT=.8,RASTER=8,SUCHE=40,STUECKE=400,HAPPEN=8,HAFEN=60;
function um(x){x%=WX;return x<0?x+WX:x}
function dw(d){d%=WX;return d>WX/2?d-WX:d<-WX/2?d+WX:d}

// ── Boden: Wasser? Kartenstücke für einen Aufruf gemerkt ──
function boden(z,offen){var G=WG(),A=z.wg.ans,M=new Map();function N(x,y){x=um(Math.floor(x));y=Math.floor(y);if(y<0||y>=GH*ZF)return true;var cx=x>>6,cy=y>>6,s=cy*16384+cx,p=M.get(s);if(!p){if(M.size>=N.max){N.voll=true;return true}M.set(s,p=G.stueck(z.wg.seed,A,cx,cy))}
 var i=(y&63)*64+(x&63),b=p[G.FELDER*2+i],w=p[G.FELDER*3+i];var meer=b<2||b===10||b===11;return offen?meer?w?1:2:0:w?w===5||w===7:meer}N.max=STUECKE;N.stuecke=function(){return M.size};return N}      // wie wegposten.js nass: Brücke und Furt sind trocken genug; offen = 0 Land, 1 Straße oder Steg über Wasser, 2 offenes Wasser
function trocken(N,x0,y0,x1,y1){var d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/TRITT)),g=Math.floor(d/24);for(var u=1;u<g;u++)if(N(x0+(x1-x0)*u/g,y0+(y1-y0)*u/g))return false;for(var i=1;i<=n;i++){var x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(N(x,y)||i<n-2&&(N(x-BREIT,y-BREIT)||N(x+BREIT,y-BREIT)||N(x-BREIT,y+BREIT)||N(x+BREIT,y+BREIT)))return false}return true}
// Außen um das Wasser: Breitensuche auf einem Raster zwischen beiden Punkten, danach begradigt. null = kein trockener Weg
function umWasser(N,x0,y0,x1,y1){var R=SUCHE,B=2*R+1,mx=(x0+x1)/2,my=(y0+y1)/2,r=Math.max(RASTER,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/R/1.2)),V=new Int32Array(B*B).fill(-2),q=[],h=0,i;
 function px(c){return[mx+(c%B-R)*r,my+(((c/B)|0)-R)*r]}function zelle(x,y){return Math.round((y-my)/r+R)*B+Math.round((x-mx)/r+R)}
 var a=zelle(x0,y0),b=zelle(x1,y1),pa=px(a),pb=px(b);if(!trocken(N,x0,y0,pa[0],pa[1])||!trocken(N,pb[0],pb[1],x1,y1))return null;V[a]=-1;q.push(a);
 while(h<q.length&&V[b]===-2&&!N.voll){var c=q[h++],p=px(c);[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].forEach(function(d){var X=c%B+d[0],Y=((c/B)|0)+d[1],e=Y*B+X;if(X<0||Y<0||X>=B||Y>=B||V[e]!==-2)return;var o=px(e);if(!trocken(N,p[0],p[1],o[0],o[1]))return;V[e]=c;q.push(e)})}
 if(V[b]===-2)return null;var L=[[x1,y1]];for(i=b;i!==-1;i=V[i])L.push(px(i));L.push([x0,y0]);L.reverse();
 var P=[L[0]];i=0;while(i<L.length-1){var j=L.length-1;while(j>i+1&&!trocken(N,L[i][0],L[i][1],L[j][0],L[j][1]))j--;P.push(L[j]);i=j}return P}

// ── Netz ──
function kosten(e){var K=RS().netz().kanten,l=K[e*4+2]*35,a=K[e*4+3];return(a&3)===1&&!(a&8)?l*1.05:l}      // Reihenfolge wie reisen.js kosten, zu Fuß
function kante(a,b){var n=RS().netz(),r=-1,m=1e18;for(var j=n.ab[a];j<n.ab[a+1];j++)if(n.zu[j]===b){var k=kosten(n.ka[j]);if(k<m){m=k;r=n.ka[j]}}return r}
function weite(R){var s=0;for(var i=1;i<R.length;i++)s+=kosten(kante(R[i-1],R[i]));return s}
// Straßen, auf die sie kommen können: die Verbindungen der nächsten Orte, deren Straßenzellen am dichtesten vorbeiführen, und die der Zielstadt → [{e, l, s, d}] nach Abstand
function nahe(z,x,y,k){var n=RS().netz(),A=z.wg.ans,O=[],i,j,L=[],da={},cx=Math.floor(x/ZF),cy=Math.floor(y/ZF),kl=1e9;for(i=0;i<n.nO;i++)O.push([i===k?-1:Math.hypot(dw(n.pkt[i*2]-x),n.pkt[i*2+1]-y),i]);O.sort(function(a,b){return a[0]-b[0]});
 O.slice(0,ORTE_NAH).forEach(function(o){for(j=n.ab[o[1]];j<n.ab[o[1]+1];j++){var e=n.ka[j];if(da[e]||n.kanten[e*4+3]&8)continue;da[e]=1;var P=SL().zellen(A,z.wg.seed,e),m=1e9;if(!P)continue;
  for(var u=0;u<P.length;u++){var dx=Math.abs(P[u]%GW-cx);if(dx>GW/2)dx=GW-dx;m=Math.min(m,Math.max(dx,Math.abs(((P[u]/GW)|0)-cy)))}L.push([m,e,o[1]===k]);kl=Math.min(kl,m)}});
 return L.filter(function(q){return q[2]||q[0]<=kl+2}).map(function(q){var l=WP().linie(z,q[1]);if(!l)return null;var r=WP().naechster(l,x,y);return{e:q[1],l:l,s:r[0],d:r[1]}}).filter(Boolean).sort(function(a,b){return a.d-b.d||a.e-b.e})}

function linie(z,x,y,k){if(!z||!z.wg||!z.wg.ans||!RS()||!SL()||SL().AUS||!WP()||!WG()||!RS().netzWeltkern(z))return null;var n=RS().netz();if(!(k>=0&&k<n.nO))return null;
 var N=boden(z),S=nahe(z,x,y,k),pr=[],i,j,p,zug=null;if(!S.length)return null;
 function pkt(q,s){var p=SL().punkt(q.l,s);return[x+dw(p[0]+.5-x),p[1]+.5]}
 // Von jeder Stelle: Route über das eine oder das andere Ende, je nachdem, was kürzer ist. Zuerst geprüft wird, was insgesamt am kürzesten ist (querfeldein zählt QUER-fach)
 var RT={};function route(a){if(RT[a]===undefined){var R=RS().route(a,k,0);RT[a]=R?{R:R,w:weite(R)}:null}return RT[a]}
 function ab(q,s){var K=n.kanten,a=route(K[q.e*4]),b=route(K[q.e*4+1]),la=a?s+a.w:1e18,lb=b?q.l.len-s+b.w:1e18;return !a&&!b?null:la<=lb?{R:a.R,zu:0,w:la}:{R:b.R,zu:q.l.len,w:lb}}
 function stelle(q,s){var r=ab(q,s),p;if(!r)return;p=pkt(q,s);pr.push([Math.hypot(p[0]-x,p[1]-y)*QUER+r.w,q,s,r,p])}
 S.forEach(function(q){stelle(q,q.s);for(i=1;i<=JE_STRASSE/2;i++){if(q.s-i*STUFE>=0)stelle(q,q.s-i*STUFE);if(q.s+i*STUFE<=q.l.len)stelle(q,q.s+i*STUFE)}});pr.sort(function(a,b){return a[0]-b[0]});
 for(i=0;i<Math.min(pr.length,MAX_PROBE)&&!zug;i++)if(trocken(N,x,y,pr[i][4][0],pr[i][4][1]))zug={q:pr[i][1],s:pr[i][2],r:pr[i][3],vor:[[x,y],pr[i][4]]};
 if(!zug){pr.sort(function(a,b){return Math.hypot(a[4][0]-x,a[4][1]-y)-Math.hypot(b[4][0]-x,b[4][1]-y)});for(i=0;i<Math.min(pr.length,MAX_PROBE)&&!zug;i++)if(trocken(N,x,y,pr[i][4][0],pr[i][4][1]))zug={q:pr[i][1],s:pr[i][2],r:pr[i][3],vor:[[x,y],pr[i][4]]}}
 // Überall Wasser dazwischen: außen herum, und geht auch das nicht, gerade hinüber (über dem Meer zeigt die Karte das Boot)
 if(!zug&&pr.length){p=pr[0];N.max+=STUECKE;N.voll=false;zug={q:p[1],s:p[2],r:p[3],vor:umWasser(N,x,y,p[4][0],p[4][1])};if(!zug.vor){zug.vor=[[x,y],p[4]];zug.nass=1}}
 if(!zug)return null;var X=[],Y=[],see=[];
 function dazu(px,py){if(X.length){px=X[X.length-1]+dw(px-X[X.length-1]);if(Math.hypot(px-X[X.length-1],py-Y[Y.length-1])<1e-6)return}X.push(px);Y.push(py)}
 // Stück der Linie l von Länge s nach t (auch rückwärts), in der Mitte der Wegfelder
 function stueck(l,s,t){var a=SL().punkt(l,s),b=SL().punkt(l,t),m=l.x.length;dazu(a[0]+.5,a[1]+.5);if(t>s){for(var u=0;u<m;u++)if(l.s[u]>s&&l.s[u]<t)dazu(l.x[u]+.5,l.y[u]+.5)}else for(u=m-1;u>=0;u--)if(l.s[u]<s&&l.s[u]>t)dazu(l.x[u]+.5,l.y[u]+.5);dazu(b[0]+.5,b[1]+.5)}
 zug.vor.forEach(function(q){dazu(q[0],q[1])});var quer=X.length-1;stueck(zug.q.l,zug.s,zug.r.zu);
 for(i=1;i<zug.r.R.length;i++){var a=zug.r.R[i-1],b=zug.r.R[i],e=kante(a,b),l=n.kanten[e*4+3]&8?null:WP().linie(z,e);if(l){if(n.kanten[e*4]===a)stueck(l,0,l.len);else stueck(l,l.len,0)}else{dazu(n.pkt[a*2],n.pkt[a*2+1]);j=X.length-1;dazu(n.pkt[b*2],n.pkt[b*2+1]);see.push([j,X.length-1])}}
 // Am Stadtrand ist Schluss: vom Ende zurück bis zum ersten Punkt außerhalb des Rings
 var R=radius(z,k),ox=X[X.length-1]+dw(n.pkt[k*2]-X[X.length-1]),oy=n.pkt[k*2+1];function ring(u){return Math.max(Math.abs(X[u]-ox),Math.abs(Y[u]-oy))}
 j=X.length-1;while(j>0&&ring(j)<R)j--;if(j<X.length-1&&ring(j)>=R){var lo=0,hi=1;for(i=0;i<24;i++){var f=(lo+hi)/2,fx=X[j]+(X[j+1]-X[j])*f,fy=Y[j]+(Y[j+1]-Y[j])*f;if(Math.max(Math.abs(fx-ox),Math.abs(fy-oy))>=R)lo=f;else hi=f}fx=X[j]+(X[j+1]-X[j])*lo;fy=Y[j]+(Y[j+1]-Y[j])*lo;X.length=Y.length=j+1;X.push(fx);Y.push(fy)}
 see=see.filter(function(q){return q[0]<X.length-1}).map(function(q){return[q[0],Math.min(q[1],X.length-1)]});if(X.length<2)return null;
 var A={x:X.map(rund),y:Y.map(rund),quer:Math.min(quer,X.length-1),see:see};if(zug.nass)A.nass=1;return A}
function rund(v){return Math.round(v*100)/100}
function radius(z,k){var g=3;try{g=ORT().groesse(z.wg.seed,z.wg.ans,k)|0}catch(e){}return(SL().TOR_R[g]||SL().TOR_R[3])+SL().TOR_AUS}

// Offenes Wasser unter der Linie ab Feld v, in Häppchen. Lücken unter 6 Feldern zählen mit, Pfützen unter 3 Feldern nicht (nachtweg.js). Auf den letzten HAFEN Feldern zählt jedes Wasser: Der Stadtplan malt die Stege dort nicht
function nass(z,q,l,v){var N=boden(z,true),i,s=0,ganz=0,L=[],a=-1,e=-1,bis=0,voll=false;for(i=1;i<l.x.length;i++)ganz+=Math.hypot(l.x[i]-l.x[i-1],l.y[i]-l.y[i-1]);for(i=1;i<l.x.length&&!voll;i++){var dx=l.x[i]-l.x[i-1],dy=l.y[i]-l.y[i-1],d=Math.hypot(dx,dy);if(s+d<v){s+=d;continue}
  for(var u=Math.max(0,Math.ceil(v-s));u<d;u++){if(N.stuecke()>HAPPEN){voll=true;break}bis=s+u;if(N(l.x[i-1]+dx*u/d,l.y[i-1]+dy*u/d)>=(bis>ganz-HAFEN?1:2)){if(a<0||bis-e>6){if(a>=0)L.push([a,e]);a=bis}e=bis+1}}if(!voll){s+=d;bis=s}}if(a>=0)L.push([a,e]);
 return{q:q,von:v,bis:bis,nass:L.map(function(r){return[rund(r[0]),rund(r[1])]}),fertig:voll?0:1}}

var MERK={k:'',l:null};
function daten(z,w){var b=z&&z.gla&&z.gla.na&&z.gla.na.b;if(!b||!w||b.q!==w.q)return null;var heim=b.st===HEIM,x=heim?b.x:b.x0,y=heim?b.y:b.y0,s=[z.wg&&z.wg.seed,x,y,b.k].join();if(MERK.k!==s)MERK={k:s,l:linie(z,x,y,b.k)};var l=MERK.l;if(!l)return null;if(w.nass!=null)return nass(z,b.q,l,+w.nass||0);
 return{q:b.q,x:l.x,y:l.y,quer:l.quer,see:l.see,anteil:heim?Math.max(0,Math.min(1,(b.an-b.ab)/Math.max(1,b.weg))):1}}
var NP={daten:daten,linie:linie,nass:nass,radius:radius,_boden:boden};
if(NODE)module.exports=NP;else root.AT3NACHTPFAD=NP;
})(typeof self!=='undefined'?self:globalThis);
