// WAS DIE DATEI TUT: Parkgäste auf dem Dog Track (AT3 Schritt N12k2c1, Fahrplan N12k2): Statt im Gebäude zu verschwinden (parkgaeste.js IM_HAUS) gehen die Zuschauer
// eines Rennens sichtbar durchs Tor unter der Richterloge, über den Torweg auf den Stehgang, an ihrer Reihe entlang zu ihrem Stehplatz (rennbahn-daten.js, derselbe
// Bauplan wie die 4 Ganzbilder, je Drehung eine Lage), stehen dort mit Blick zur Bahn, jubeln beim Lauf (jeder dritte hüpft) und gehen nach der Siegerehrung denselben
// Weg zurück zum Tor; dort übernimmt parkgaeste.js wieder (Ausgangshäuschen). Zuerst füllt sich die Bande (Reihe 0), dann die drei Holzstufen. Platz fest aus Seed und
// Gast (FNV-1a wie parkgaeste.js), belegte Plätze werden übersprungen. Wird ein Gast vom Betrieb entlassen, geht er sofort.
// Unter dem Torhaus (Tor → Torweg) sieht man sie nicht (sicht). Meldung (parkgaeste.js lage/meld): Zustand 11 = geht (oder jubelt), 13 = steht; Feld 6 = Höhe in
// Kartenpunkten über dem Boden (weltkarte.js besLage), wie theatergaeste.js.
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): Weg je Gast einmal beim Einlass (höchstens ~45 Punkte), Reihen je Lage einmal sortiert, je Takt fest je Gast.
// Reine Darstellung: kein Spielstand, kein Fingerabdruck, kein Gameplay (Wetten und Kasse in rennen.js). Vorschläge (Regel 11): STEH, Jubel.
// Notausschalter ?n12k2c=0 (Zuschauer verschwinden wie bisher im Gebäude). Wiederverwendet: Ablauf, Belegung und Meldung wie theatergaeste.js (N12i1b), Stehplätze aus N12k2a.
(function(root){
'use strict';
var ST=64, WX=ST*9600, STEH=1200, SCHRITT=3, S_GEHT=11, S_STEHT=13;
var AUS=!!(root.location&&/[?&]n12k2c=0/.test(root.location.search||''));
var BEL={}, RING={};      // je Attraktion: belegte Plätze; je Lage: Reihen in Laufreihenfolge
function imp(f){if(typeof importScripts==='function')importScripts(f+((root.location&&root.location.search)||''))}
function RB(){if(root.AT3RENNBAHN)return root.AT3RENNBAHN;if(typeof module!=='undefined'&&module.exports)return require('./rennbahn.js');imp('rennbahn-daten.js');imp('rennbahn.js');return root.AT3RENNBAHN||null}
function RN(){if(root.AT3RENNEN)return root.AT3RENNEN;if(typeof module!=='undefined'&&module.exports)return require('./rennen.js');imp('rennen.js');return root.AT3RENNEN||null}
function um(X){X%=WX;return X<0?X+WX:X}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:3):(dy>0?1:2)}
function ist(b){return !AUS&&!!b&&b.id==='racetrack'}
function lageVon(b){var R=RB();return R?R.lage(b.dreh&3):null}
// Reihen einer Lage: Plätze je Reihe nach dem Winkel um die Mitte; große Lücke (Torhaus) = Reihe ist dort unterbrochen, sonst ein Ring
function ringe(d,L){if(RING[d])return RING[d];var m=L.mitte,R=[];
 for(var r=0;r<4;r++){var I=[];L.plaetze.forEach(function(p,i){if(p[3]===r)I.push(i)});I.sort(function(a,b){var A=L.plaetze[a],B=L.plaetze[b];return Math.atan2(A[1]-m[1],A[0]-m[0])-Math.atan2(B[1]-m[1],B[0]-m[0])});
  var n=I.length,gross=0,gi=0,ds=[];for(var k=0;k<n;k++){var A=L.plaetze[I[k]],B=L.plaetze[I[(k+1)%n]],dd=Math.hypot(B[0]-A[0],B[1]-A[1]);ds.push(dd);if(dd>gross){gross=dd;gi=k}}
  var mitt=ds.slice().sort(function(a,b){return a-b})[n>>1]||1,offen=gross>mitt*4;
  if(offen)I=I.slice(gi+1).concat(I.slice(0,gi+1));      // Lücke an den Rand: hier wird nicht durchgegangen
  var pos=new Int32Array(L.plaetze.length).fill(-1);I.forEach(function(i,k){pos[i]=k});
  var e=0,ed=1e9;I.forEach(function(i,k){var p=L.plaetze[i],dd=Math.hypot(p[0]-L.gang[0],p[1]-L.gang[1]);if(dd<ed){ed=dd;e=k}});      // Aufgang vom Torweg
  R.push({I:I,pos:pos,offen:offen,e:e})}
 return RING[d]=R}
// Platz wählen: zuerst die Bande, dann die Holzstufen; ab einer festen Stelle der Reihe nach den ersten freien
function platz(z,v,a,L,R){var n=L.plaetze.length,B=BEL[a]||(BEL[a]=new Uint8Array(n)),s0=h100(z.seed>>>0,v.id,'rb'+v.k);
 for(var r=0;r<4;r++){var I=R[r].I,m=I.length;for(var i=0;i<m;i++){var j=I[(s0+i)%m];if(!B[j]){B[j]=1;return j}}}return -1}
// Weg vom Tor zum Platz in 1/16 Feld ab der linken oberen Ecke der Fläche, je Punkt [x, y, Höhe]
function weg(L,R,s){var P=L.plaetze[s],Rr=R[P[3]],I=Rr.I,n=I.length,W=[[L.tor[0],L.tor[1],0],[L.gang[0],L.gang[1],0]],a=Rr.e,b=Rr.pos[s],st;
 if(Rr.offen)st=b>=a?1:-1;else{var vor=((b-a)%n+n)%n;st=vor<=n-vor?1:-1}
 for(var c=0,k=a;k!==b;c++,k=((k+st)%n+n)%n){if(c%SCHRITT===0){var q=L.plaetze[I[k]];W.push([q[0],q[1],q[4]])}}
 W.push([P[0],P[1],P[4]]);var len=[0];for(var j=1;j<W.length;j++)len.push(len[j-1]+Math.hypot(W[j][0]-W[j-1][0],W[j][1]-W[j-1][1]));return{W:W,len:len}}
// Einlass: true = Gast geht auf die Rennbahn (sonst wie bisher im Gebäude verschwinden)
function start(z,v,b,a){if(!ist(b))return false;var L=lageVon(b);if(!L||!RN())return false;var d=b.dreh&3,R=ringe(d,L),s=platz(z,v,a,L,R);if(s<0)return false;var w=weg(L,R,s),k=z.kb,P=L.plaetze[s];
 v.th={a:a,s:s,d:d,x0:um(k.x0+b.x),y0:k.y0+b.y,ox:L.w&1?0:8,oy:L.h&1?0:8,W:w.W,len:w.len,q:0,ph:0,bis:0,sp:16/Math.max(8,v.tp||20),blick:P[2]*Math.PI/1800};return true}
function frei(v){var t=v.th;if(t&&BEL[t.a])BEL[t.a][t.s]=0}
// Ein Takt. raus = vom Betrieb entlassen. Gibt true zurück, wenn der Gast wieder am Tor steht (parkgaeste.js setzt ihn ans Ausgangshäuschen).
function schritt(z,v,raus){var t=v.th;if(!t)return true;var G=t.len[t.len.length-1];
 if(t.ph===0){t.q+=t.sp;if(t.q>=G){t.q=G;t.ph=1;var S=RN(),e=S?S.ende(z,t.a):null;t.bis=e!=null?e+h100(z.seed>>>0,v.id,'rs')%80:z.tick+STEH}}
 else if(t.ph===1){if(raus||z.tick>=t.bis)t.ph=2}
 else{t.q-=t.sp;if(t.q<=0){frei(v);v.th=null;return true}}
 if(raus&&t.ph===0)t.ph=2;return false}
function punkt(t){var W=t.W,len=t.len,i=1;while(i<len.length-1&&len[i]<t.q)i++;var a=W[i-1],b=W[i],f=len[i]>len[i-1]?(t.q-len[i-1])/(len[i]-len[i-1]):1;f=Math.max(0,Math.min(1,f));
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,h:a[2]+(b[2]-a[2])*f,a:a,b:b}}
// Lage für die Meldung: [x, y in 1/256 Feld, Zustand, Richtung, Höhe in Kartenpunkten]. Das Ganzbild steht mit seiner Mitte auf der Mitte des Ankerfelds
// (weltkarte.js festEins +½): bei gerader Seitenlänge liegen die Plätze darum ½ Feld versetzt (ox, oy)
function lage(z,v){var t=v.th,P=punkt(t),x=P.x,y=P.y,st=S_GEHT,dir;
 if(t.ph===1){dir=richtung(Math.cos(t.blick),Math.sin(t.blick));var S=RN();st=S&&S.phaseJetzt(z,t.a)===S.PH_LAUF&&h100(z.seed>>>0,v.id,'ju')%3===0?S_GEHT:S_STEHT}      // beim Lauf jubelt jeder dritte
 else dir=t.ph===2?richtung(P.a[0]-P.b[0],P.a[1]-P.b[1]):richtung(P.b[0]-P.a[0],P.b[1]-P.a[1]);
 var px=Math.round((t.x0*16+x+t.ox)*16),py=Math.round((t.y0*16+y+t.oy)*16);if(px>=WX*256)px-=WX*256;return[px,py,st,dir,Math.max(0,Math.round(P.h))]}
// Unter dem Torhaus (Tor → Torweg) nicht zeigen, wie drinnen in RollerCoaster Tycoon
function sicht(v){var t=v.th;return !!t&&(t.ph===1||t.q>=t.len[1])}
function zaehlen(){var c={belegt:0,bande:0};for(var a in BEL)for(var i=0;i<BEL[a].length;i++)c.belegt+=BEL[a][i];return c}
var RG={S_GEHT:S_GEHT,S_STEHT:S_STEHT,STEH:STEH,ist:ist,start:start,schritt:schritt,lage:lage,sicht:sicht,frei:frei,weg:weg,ringe:ringe,zaehlen:zaehlen,neu:function(){BEL={}},an:function(x){AUS=!x}};
if(typeof module!=='undefined'&&module.exports)module.exports=RG;else root.AT3RENNBAHNGAESTE=RG;
})(typeof self!=='undefined'?self:this);
