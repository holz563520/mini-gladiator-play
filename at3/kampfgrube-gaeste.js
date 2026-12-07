// WAS DIE DATEI TUT: Stehende Zuschauer der Kampfgrube „Fighting Pit“ (AT3 Schritt N12k1c, Fahrplan N12k1): Statt im Gebäude zu verschwinden (parkgaeste.js IM_HAUS)
// gehen die Gäste einer Kampfgrube sichtbar durchs Tor, den Kiesweg hinauf auf den Stehrand, außen um die Zuschauer herum bis zu ihrem Stehplatz an der Brüstung
// (kampfgrube-plaetze.js, derselbe Bauplan wie die 4 Ganzbilder, je Drehung eine Lage), stehen dort mit Blick zur Grube, bis der Kampf ausgezahlt ist
// (kampfgrube-betrieb.js ende), und gehen denselben Weg zurück zum Tor; dort übernimmt parkgaeste.js wieder (Ausgangshäuschen). Bei der Auszahlung
// tritt jeder zweite auf der Stelle (Jubel). Platz fest aus Seed und Gast (FNV-1a wie parkgaeste.js), zuerst die vordere Reihe, belegte Plätze werden übersprungen.
// Meldung (parkgaeste.js lage/meld): Zustand 11 = geht drinnen, 13 = steht (weltkarte.js besLage, ohne Gehbild); Feld 6 = Höhe über dem Boden (hier 0, kein Dach).
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): Weg je Gast einmal beim Einlass (höchstens 9 Punkte), je Takt fest je Gast in der Grube; nichts wächst mit der Welt.
// Reine Darstellung: kein Spielstand, kein Fingerabdruck, kein Gameplay (Zuschauer je Kampf bleiben parkbetrieb.js / kampfgrube-betrieb.js).
// Notausschalter ?n12k1c=0 (Gäste verschwinden wie bisher im Gebäude). Wiederverwendet: Aufbau, Laufen und Richtung wie theatergaeste.js (N12i1b).
(function(root){
'use strict';
var ST=64, WX=ST*9600, STEH=1200, RING=18, S_GEHT=11, S_STEHT=13, ID='fighting-pit';
var BILD=['fighting-pit','fighting-pit-ost','fighting-pit-nord','fighting-pit-west'];
var AUS=!!(root.location&&/[?&]n12k1c=0/.test(root.location.search||''));
var BEL={};      // je Attraktion (Index in z.kb.bauten): Uint8Array der belegten Plätze
function q(){return(root.location&&root.location.search)||''}
function PL(){if(root.AT3KAMPFGRUBE_PLAETZE)return root.AT3KAMPFGRUBE_PLAETZE;if(typeof module!=='undefined'&&module.exports)return require('./kampfgrube-plaetze.js');
 if(typeof importScripts==='function'){importScripts('kampfgrube-plaetze.js'+q());return root.AT3KAMPFGRUBE_PLAETZE}return null}
function KB(){if(root.AT3KAMPFGRUBEBETRIEB)return root.AT3KAMPFGRUBEBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./kampfgrube-betrieb.js');
 if(typeof importScripts==='function'){try{importScripts('kampfgrube-betrieb.js'+q())}catch(e){return null}return root.AT3KAMPFGRUBEBETRIEB||null}return null}
function um(X){X%=WX;return X<0?X+WX:X}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:3):(dy>0?1:2)}
function ist(b){return !AUS&&!!b&&b.id===ID}
// ── BW3 (07.12.2026, BEWEGUNG_FAHRPLAN.md): Gemüt und Pausen drinnen (gang.js, reine Darstellung wie diese Datei). Pause an Wegpunkten ab ERST (erster Punkt am Stehrand), auf dem Hinweg nur, wenn bis
// zum Beginn genug Zeit bleibt (Restweg, Pause, BW3_PUFFER), dann ohne Hinsetzen; auf dem Rückweg nach der Vorstellung umschauen, staunen, auch kurz verschnaufen.
// Gemüt: unterwegs froh oder ruhig (oder das Gemüt des Parkgasts v.gm, falls parkgaeste.js eins führt), knapp dran ungeduldig, danach nach dem Erlebten. Meldung:
// Richtung | Gangwort << 4 (gang.js wort, weltkarte.js liest es wie bei den Zuschauern). Notausschalter ?bw3=0 (alles wie vorher).
var BW3=!(root.location&&/[?&]bw3=0/.test(root.location.search||'')), BW3_PUFFER=40;
function GANG(){if(!BW3)return null;if(root.AT3GANG)return root.AT3GANG;      // BW7: mit ?bw3=0 (oder ?bw0=0) kein gang.js
if(typeof module!=='undefined'&&module.exports)return require('./gang.js');
 if(typeof importScripts==='function'){try{importScripts('gang.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3GANG||null}return null}
function typ60(v){return(v.typ*3+v.id%3)%60}      // wie parkgaeste.js meld
function grund(z,v){return typeof v.gm==='number'?v.gm&7:h100(z.seed>>>0,v.id,'gm')%100<35?1:0}
// true = steht (Pause). rueck: Rückweg. beginn: Ticks bis zum Beginn (−1 = läuft schon, null = unbekannt, dann ohne Eile)
function warte(z,v,t,rueck,beginn){if(t.pb>z.tick)return true;var G=GANG();if(!G)return false;var L=t.len,n=L.length,j,gm;
 if(!rueck){j=Math.max(t.j|0,ERST);while(j<n-1&&L[j]<=t.q)j++;t.j=j;if(j>=n-1||t.q+t.sp<L[j])return false;t.j=j+1}
 else{j=t.j2==null?n-2:t.j2;while(j>=ERST&&L[j]>=t.q)j--;t.j2=j;if(j<ERST||t.q-t.sp>L[j])return false;t.j2=j-1}
 gm=gemuet(z,v,t);var P=G.pauseWahl(z.seed>>>0,v.id,((v.k|0)&1023)*128+j+(rueck?64:0),gm,G.STAND_TYP[typ60(v)%20]),pz=P.pz;if(!pz)return false;
 if(!rueck){if(pz===3)pz=2;if(beginn!=null&&(beginn<0||beginn<(L[n-1]-L[j])/t.sp+P.dauer+BW3_PUFFER))return false}
 t.q=L[j];t.pz=pz;t.pb=z.tick+P.dauer;return true}
function wort(z,v,t,pz){var G=GANG();return G?G.wort(gemuet(z,v,t),pz,-1,t.ph===1?0:pz?0:t.ph===2?11:1)<<4:0}
var ERST=1;
function beginn(z,t){var K=KB();if(!K||K.aus())return null;var L=K.lauf(z.tick,t.a);return L.ph<K.WETTE_ENDE?K.WETTE_ENDE-L.ph:-1}      // Kampf beginnt nach den Wetten
function gemuet(z,v,t){var K=KB(),j=K?K.jubel(z,t.a):0;
 if(t.ph===0){var b=beginn(z,t);return b!=null&&(b<0||b<(t.len[t.len.length-1]-t.q)/t.sp+BW3_PUFFER)?3:grund(z,v)}      // der Kampf läuft schon, und sie sind noch nicht an der Brüstung
 if(t.ph===1)return j===2?2:j===1?(h100(z.seed>>>0,v.id,'gk')%100<30?2:0):1;
 if(t.raus)return 4;if(t.rk)return v.id&1?2:1;return grund(z,v)||1}      // wer gejubelt hat, hüpft noch ein Stück

function lageVon(b){var S=PL();return S?S[BILD[b.dreh&3]]:null}
// Platz: ab einer festen Stelle erst die vordere Reihe (an der Brüstung), dann die hintere
function platz(z,v,a,L){var P=L.plaetze,n=P.length,B=BEL[a]||(BEL[a]=new Uint8Array(n)),s0=h100(z.seed>>>0,v.id,'kg'+v.k)%n,i,j;
 for(var runde=0;runde<2;runde++)for(i=0;i<n;i++){j=(s0+i)%n;if(!B[j]&&(runde||P[j][3]===0)){B[j]=1;return j}}return -1}
// Ring außen um die Zuschauer (Rechteck um die Grube), Lage auf dem Umfang 0 … U
function ring(L){var g=L.grube;return[g[0]-RING-2,g[1]-RING-2,g[2]+RING+2,g[3]+RING+2]}
function aufRing(R,x,y){var px=Math.max(R[0],Math.min(R[2],x)),py=Math.max(R[1],Math.min(R[3],y)),d=[py-R[1],R[2]-px,R[3]-py,px-R[0]],m=Math.min.apply(null,d),w=R[2]-R[0],h=R[3]-R[1];
 if(m===d[0])return px-R[0];if(m===d[1])return w+py-R[1];if(m===d[2])return w+h+R[2]-px;return 2*w+h+R[3]-py}
function ringPunkt(R,s){var w=R[2]-R[0],h=R[3]-R[1],U=2*(w+h);s=((s%U)+U)%U;
 if(s<=w)return[R[0]+s,R[1]];if(s<=w+h)return[R[2],R[1]+s-w];if(s<=2*w+h)return[R[2]-(s-w-h),R[3]];return[R[0],R[3]-(s-2*w-h)]}
// Weg vom Tor zum Platz in 1/16 Feld ab der linken oberen Ecke der Fläche, je Punkt [x, y, Höhe]
function weg(L,s){var P=L.plaetze[s],R=ring(L),w=R[2]-R[0],h=R[3]-R[1],U=2*(w+h),W=[[L.tor[0],L.tor[1],0]];
 var s0=aufRing(R,L.torInnen[0],L.torInnen[1]),s1=aufRing(R,P[0],P[1]),d=s1-s0;if(d>U/2)d-=U;else if(d<-U/2)d+=U;
 var E=[0,w,w+h,2*w+h],e1=s0+d,C=[];W.push(ringPunkt(R,s0).concat(0));
 for(var m=-1;m<=1;m++)E.forEach(function(c){c+=m*U;if(d>=0?(c>s0&&c<e1):(c<s0&&c>e1))C.push(c)});      // Ecken zwischen s0 und s1 in Laufrichtung
 C.sort(function(x,y){return d>=0?x-y:y-x}).forEach(function(c){W.push(ringPunkt(R,c).concat(0))});W.push(ringPunkt(R,e1).concat(0));W.push([P[0],P[1],0]);
 var len=[0];for(var j=1;j<W.length;j++)len.push(len[j-1]+Math.hypot(W[j][0]-W[j-1][0],W[j][1]-W[j-1][1]));return{W:W,len:len}}
// Einlass: true = Gast geht in die Grube (sonst wie bisher im Gebäude verschwinden)
function start(z,v,b,a){if(!ist(b))return false;var L=lageVon(b);if(!L)return false;var s=platz(z,v,a,L);if(s<0)return false;var w=weg(L,s),k=z.kb;
 v.th={kg:1,a:a,s:s,d:b.dreh&3,x0:um(k.x0+b.x),y0:k.y0+b.y,W:w.W,len:w.len,q:0,ph:0,bis:0,sp:16/Math.max(8,v.tp||20),mitte:[L.mitte[0],L.mitte[1]]};return true}
function frei(v){var t=v.th;if(t&&BEL[t.a])BEL[t.a][t.s]=0}
// Ein Takt. raus = vom Betrieb entlassen. Gibt true zurück, wenn der Gast wieder am Tor steht (parkgaeste.js setzt ihn ans Ausgangshäuschen).
function schritt(z,v,raus){var t=v.th;if(!t)return true;var G=t.len[t.len.length-1];
 if(t.ph===0){if(BW3&&warte(z,v,t,0,beginn(z,t)))return false;t.q+=t.sp;if(t.q>=G){t.q=G;t.ph=1;var K=KB(),e=K?K.ende(z,t.a):null;t.bis=e!=null?e+h100(z.seed>>>0,v.id,'ks')%60:z.tick+STEH+h100(z.seed>>>0,v.id,'ks')%200}}
 else if(t.ph===1){if(BW3){var J=KB();if(J&&J.jubel(z,t.a)===2)t.rk=1;if(raus&&!t.rk)t.raus=1}if(raus||z.tick>=t.bis)t.ph=2}
 else{if(BW3&&!raus&&warte(z,v,t,1,null))return false;t.q-=t.sp;if(t.q<=0){frei(v);v.th=null;return true}}
 if(raus&&t.ph===0){t.ph=2;t.raus=1;t.pb=0}return false}
function punkt(t){var W=t.W,len=t.len,i=1;while(i<len.length-1&&len[i]<t.q)i++;var a=W[i-1],b=W[i],f=len[i]>len[i-1]?(t.q-len[i-1])/(len[i]-len[i-1]):1;f=Math.max(0,Math.min(1,f));
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,a:a,b:b}}
// Lage für die Meldung: [x, y in 1/256 Feld, Zustand, Richtung, Höhe in Kartenpunkten]
function lage(z,v){var t=v.th,P=punkt(t),x=P.x,y=P.y,st=S_GEHT,dir;
 if(t.ph===1){dir=richtung(t.mitte[0]-x,t.mitte[1]-y);var K=KB();st=K&&K.jubel(z,t.a)===2&&(v.id&1)?S_GEHT:S_STEHT}
 else dir=t.ph===2?richtung(P.a[0]-P.b[0],P.a[1]-P.b[1]):richtung(P.b[0]-P.a[0],P.b[1]-P.a[1]);
 if(BW3&&st!==S_STEHT)dir|=wort(z,v,t,t.ph===1?0:t.pb>z.tick?t.pz|0:0);      // an der Brüstung (Zustand 13) bleibt die Meldung wie bisher; beim Jubel hüpfen die Begeisterten
 var px=Math.round((t.x0*16+x)*16),py=Math.round((t.y0*16+y)*16);if(px>=WX*256)px-=WX*256;return[px,py,st,dir,0]}
function sicht(v){return !!v.th}      // kein Dach: immer zu sehen
function zaehlen(){var c={belegt:0};for(var a in BEL)for(var i=0;i<BEL[a].length;i++)c.belegt+=BEL[a][i];return c}
var KGG={S_GEHT:S_GEHT,S_STEHT:S_STEHT,STEH:STEH,BILD:BILD,ist:ist,start:start,schritt:schritt,lage:lage,sicht:sicht,frei:frei,weg:weg,ring:ring,zaehlen:zaehlen,gemuet:gemuet,neu:function(){BEL={}},an:function(x){AUS=!x},bw3An:function(x){if(x!=null)BW3=!!x;return BW3}};
if(typeof module!=='undefined'&&module.exports)module.exports=KGG;else root.AT3KAMPFGRUBEGAESTE=KGG;
})(typeof self!=='undefined'?self:this);
