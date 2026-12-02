// WAS DIE DATEI TUT: Besucher und Priester der Hall of the Fallen (AT3 Schritt N12k5c, Fahrplan N12k5). Statt im Gebäude zu verschwinden (parkgaeste.js IM_HAUS)
// gehen die Gäste sichtbar durch die Lücke in der Friedhofsmauer (Tor aus daten/totenhalle.json), den Plattenweg hinauf und zwischen den Grabreihen zu einem Grab:
// Trauernde (totenhalle-betrieb.js rolle) zu einem belegten Grab mit echtem Namen, Neugierige zu irgendeinem Stein (das offene Grab „Reserved“ bleibt frei).
// Wer eine Kerze kauft (totenhalle-betrieb.js kerze), geht vorher zur Kerzenbank neben dem Altar und zündet sie an (kurzer Halt mit Blick zur Bank).
// Am Grab stehen sie mit Blick zum Stein (Trauernde STEH_TR, Neugierige STEH_NEU Ticks), dann gehen sie den Weg zurück zum Tor; dort übernimmt parkgaeste.js.
// Je Grab 3 Stehplätze nebeneinander. Der Priester ist eine echte Figur (Besuchertyp PRIESTER = Bürger in hellem Gewand, gezeichnet aus der 1.0-Figur wie alle
// Gäste, Regel 22): er steht am Altar mit Blick zum Tor und geht reihum zur Kerzenbank, um die Kerzen zu richten (fest aus dem Takt, kein Spielstand).
// Wege werden in der Lage „vorn“ (Tor Süd) gerechnet und für die anderen Drehungen gespiegelt (dieselben Bilder und Daten wie N12k5a: vorn-i = getauscht,
// hinten = unten/oben, hinten-i = beides), Punkte in 1/16 Feld ab der linken oberen Ecke der gedrehten Fläche.
// Meldung (parkgaeste.js lage/meld): Zustand 11 = geht, 13 = steht (weltkarte.js besLage, wie die Kampfgrube); Feld 8 der Meldung = Rolle (-2 Trauernder,
// -3 Neugieriger, -4 Priester) für Antippen und Reden (spiel.js besucherInfo, gerede.js „halle.*“).
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): Weg je Gast einmal beim Einlass (höchstens 7 Punkte), je Takt fest je Gast in der Halle, Priester je Halle fest.
// Reine Darstellung: kein Spielstand, kein Fingerabdruck, kein Gameplay (Besuche, Kerzen und Ruhm zählt totenhalle-betrieb.js beim Einlass).
// Notausschalter ?n12k5c=0 (Gäste verschwinden wie bisher im Gebäude, kein Priester). Wiederverwendet: Aufbau, Laufen und Richtung wie kampfgrube-gaeste.js.
(function(root){
'use strict';
var ST=64, WX=ST*9600, S_GEHT=11, S_STEHT=13, ID='hall-of-dead', KENNUNG_P=0x7fff0000, PRIESTER=16;
var STEH_TR=640, STEH_NEU=300, KERZE_HALT=70, P_TAKT=1200, PLATZ=3, ROLLE_SP=[0,-2,-3], SP_PRIESTER=-4;
var AUS=!!(root.location&&/[?&]n12k5c=0/.test(root.location.search||''));
var BEL={}, BELEGT={}, KAUF=[], KAUF_SET=new Set(), KAUF_MAX=2048;
function q(){return(root.location&&root.location.search)||''}
function TFB(){if(root.AT3TOTENHALLEBETRIEB)return root.AT3TOTENHALLEBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./totenhalle-betrieb.js');
 if(typeof importScripts==='function'){try{importScripts('totenhalle-betrieb.js'+q())}catch(e){return null}return root.AT3TOTENHALLEBETRIEB||null}return null}
function TH(){if(root.AT3_TOTENHALLE)return root.AT3_TOTENHALLE;if(typeof module!=='undefined'&&module.exports)return require('./totenhalle.js');
 if(typeof importScripts==='function'){try{importScripts('totenhalle.js'+q())}catch(e){return null}return root.AT3_TOTENHALLE||null}return null}
function um(X){X%=WX;return X<0?X+WX:X}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:3):(dy>0?1:2)}
function ist(b){return !AUS&&!!b&&b.id===ID}
// Lage „vorn“ und Spiegelung je Drehung (H = Tiefe der Lage vorn in 1/16 Feld)
function vorn(){var K=TFB(),D=K&&K.daten();return D&&D.lagen&&D.lagen['halle-tote-vorn']||null}
function dreh(d,p,H){d&=3;return d===0?[p[0],p[1]]:d===1?[p[1],p[0]]:d===2?[p[0],H-p[1]]:[H-p[1],p[0]]}
// Belegte Gräber (Index) je Halle, neu nur, wenn sich die Liste der Gefallenen ändert
function belegt(z,a,b){var K=TFB(),D=K&&K.daten(),gef=K?K.gefallen(z):[],last=gef.length?gef[gef.length-1]:null,key=gef.length+'|'+(last?last.name+'|'+last.tag:'')+'|'+(b.dreh&3),c=BELEGT[a];
 if(c&&c.key===key)return c.L;var H=TH(),B=D&&H?H.belegen(D,gef,b.dreh):null,L=B?B.graeber.filter(function(g){return g.e}).map(function(g){return g.i}):[];BELEGT[a]={key:key,L:L};return L}
// Grab und Stehplatz wählen: Trauernde ein belegtes Grab, sonst irgendein Stein ohne das offene Grab; belegte Plätze werden übersprungen
function platz(z,v,a,V,rolle,bel){var G=V.graeber,n=G.length,B=BEL[a]||(BEL[a]=new Uint8Array(n*PLATZ)),K=[],i,j,s;
 if(rolle===1)K=bel.slice();if(!K.length)for(i=0;i<n;i++)if(!G[i][3])K.push(i);if(!K.length)return -1;
 var s0=h100(z.seed>>>0,v.id,'tg'+v.k)%K.length;for(i=0;i<K.length;i++){j=K[(s0+i)%K.length];for(s=0;s<PLATZ;s++){var p=j*PLATZ+(s+1)%PLATZ;if(!B[p]){B[p]=1;return p}}}return -1}
// Wege (Lage vorn): Tor → Achse (Weg zur Tür) → Reihe des Stehplatzes → Stehplatz; mit Kerze vorher zur Bank auf der Seite des Grabs
function wege(V,p,kz){var g=V.graeber[(p/PLATZ)|0],off=((p%PLATZ)-1)*4,S=[g[4]+off,g[5]],T=V.tor,AX=T[0],F=(V.altar[1]+Math.min.apply(null,V.graeber.map(function(x){return x[1]})))/2,L=[];
 if(kz){var c=V.kerzen[S[0]<AX?0:V.kerzen.length-1],Bk=[c[0],c[1]+7];L.push({W:[T,[AX,F],[c[0],F],Bk],halt:KERZE_HALT,blick:[c[0],c[1]]});L.push({W:[Bk,[c[0],F],[AX,F],[AX,S[1]],S],halt:-1,blick:[g[0],g[1]]})}
 else L.push({W:[T,[AX,S[1]],S],halt:-1,blick:[g[0],g[1]]});
 L.push({W:[S,[AX,S[1]],T],halt:0,blick:null});return L}
function laenge(W){var len=[0];for(var j=1;j<W.length;j++)len.push(len[j-1]+Math.hypot(W[j][0]-W[j-1][0],W[j][1]-W[j-1][1]));return len}
// Einlass: true = Gast geht in die Halle (sonst wie bisher im Gebäude verschwinden)
function start(z,v,b,a){if(!ist(b))return false;var K=TFB(),V=vorn();if(!K||!V)return false;var rolle=K.rolle(z,v.id),bel=rolle===1?belegt(z,a,b):[],p=platz(z,v,a,V,rolle,bel);if(p<0)return false;
 var kz=K.kerze(z,v.id),k=z.kb,H=V.h*16,L=wege(V,p,kz).map(function(l){var W=l.W.map(function(x){return dreh(b.dreh,x,H)});return{W:W,len:laenge(W),halt:l.halt,blick:l.blick?dreh(b.dreh,l.blick,H):null}});
 if(kz&&!KAUF_SET.has(v.id)){KAUF.push(v.id);KAUF_SET.add(v.id);if(KAUF.length>KAUF_MAX)KAUF_SET.delete(KAUF.shift())}
 v.th={tf:1,a:a,s:p,rolle:rolle,x0:um(k.x0+b.x),y0:k.y0+b.y,L:L,i:0,q:0,ph:0,bis:0,sp:16/Math.max(8,v.tp||20)};return true}
function frei(v){var t=v.th;if(t&&BEL[t.a])BEL[t.a][t.s]=0}
// Ein Takt. raus = vom Betrieb entlassen. true = wieder am Tor (parkgaeste.js setzt ihn ans Ausgangshäuschen)
function schritt(z,v,raus){var t=v.th;if(!t)return true;var l=t.L[t.i],G=l.len[l.len.length-1];
 if(raus&&t.i<t.L.length-1){t.i=t.L.length-1;t.q=0;t.ph=0;return false}      // entlassen: sofort den Rückweg
 if(t.ph===0){t.q+=t.sp;if(t.q>=G){t.q=G;if(t.i===t.L.length-1){frei(v);v.th=null;return true}t.ph=1;
   t.bis=z.tick+(l.halt>=0?l.halt:(t.rolle===1?STEH_TR:STEH_NEU)+h100(z.seed>>>0,v.id,'ts')%120)}}
 else if(z.tick>=t.bis){t.i++;t.q=0;t.ph=0}
 return false}
function punkt(W,len,q){var i=1;while(i<len.length-1&&len[i]<q)i++;var a=W[i-1],b=W[i],f=len[i]>len[i-1]?(q-len[i-1])/(len[i]-len[i-1]):1;f=Math.max(0,Math.min(1,f));
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,a:a,b:b}}
function wx(t,x,y){var px=Math.round((t.x0*16+x)*16),py=Math.round((t.y0*16+y)*16);if(px>=WX*256)px-=WX*256;return[px,py]}
// Lage für die Meldung: [x, y in 1/256 Feld, Zustand, Richtung, Höhe, Rolle]
function lage(z,v){var t=v.th,l=t.L[t.i],P=punkt(l.W,l.len,t.q),st=S_GEHT,dir;
 if(t.ph===1&&l.blick){dir=richtung(l.blick[0]-P.x,l.blick[1]-P.y);st=S_STEHT}else dir=richtung(P.b[0]-P.a[0],P.b[1]-P.a[1]);
 var p=wx(t,P.x,P.y);return[p[0],p[1],st,dir,0,ROLLE_SP[t.rolle]]}
function sicht(v){return !!v.th}      // Friedhof ohne Dach: immer zu sehen
// ── Priester: je fertiger Halle eine Figur, Lage fest aus dem Takt (Altar → Kerzenbank → Altar) ──
function priesterWeg(V){var P=V.priester,c=V.kerzen[V.kerzen.length-1],Bk=[c[0],c[1]+7];return{W:[P,[Bk[0],P[1]],Bk],bank:c}}
function priester(z){var R=[];if(AUS||!z||!z.kb)return R;var V=null,k=z.kb;
 k.bauten.forEach(function(b,a){if(!b.fertig||!ist(b)||R.length>=4)return;V=V||vorn();if(!V)return;var H=V.h*16,PW=priesterWeg(V),W=PW.W.map(function(x){return dreh(b.dreh,x,H)}),len=laenge(W),G=len[len.length-1];
  var ph=(((z.tick-a*37)%P_TAKT)+P_TAKT)%P_TAKT,q,st=S_STEHT,dir,P;
  if(ph<760){q=0}else if(ph<820){q=G*(ph-760)/60;st=S_GEHT}else if(ph<1080){q=G}else if(ph<1140){q=G*(1-(ph-1080)/60);st=S_GEHT}else q=0;
  P=punkt(W,len,q);var tor=dreh(b.dreh,V.tor,H),bank=dreh(b.dreh,PW.bank,H);
  if(st===S_GEHT)dir=ph<1000?richtung(P.b[0]-P.a[0],P.b[1]-P.a[1]):richtung(P.a[0]-P.b[0],P.a[1]-P.b[1]);else dir=q>=G?richtung(bank[0]-P.x,bank[1]-P.y):richtung(tor[0]-P.x,tor[1]-P.y);
  var t={x0:um(k.x0+b.x),y0:k.y0+b.y},p=wx(t,P.x,P.y);
  R.push({id:KENNUNG_P+a,a:a,x:p[0],y:p[1],st:st,dir:dir,typ:PRIESTER,sp:SP_PRIESTER,bank:q>=G})});return R}
// Hat er eine Kerze gekauft? (Crowd Ledger, nur Darstellung, die letzten KAUF_MAX Käufer)
function kerzeGekauft(id){return KAUF_SET.has(id)}
function zaehlen(a){var c={drin:0,grab:0};if(a==null){for(var k in BEL)for(var i=0;i<BEL[k].length;i++)c.grab+=BEL[k][i];return c}var B=BEL[a];if(B)for(var j=0;j<B.length;j++)c.grab+=B[j];c.drin=c.grab;return c}
var TFG={S_GEHT:S_GEHT,S_STEHT:S_STEHT,STEH_TR:STEH_TR,STEH_NEU:STEH_NEU,KENNUNG_P:KENNUNG_P,PRIESTER:PRIESTER,SP_PRIESTER:SP_PRIESTER,ROLLE_SP:ROLLE_SP,
 ist:ist,start:start,schritt:schritt,lage:lage,sicht:sicht,frei:frei,wege:wege,dreh:dreh,priester:priester,kerzeGekauft:kerzeGekauft,zaehlen:zaehlen,
 neu:function(){BEL={};BELEGT={};KAUF=[];KAUF_SET=new Set()},an:function(x){AUS=!x}};
if(typeof module!=='undefined'&&module.exports)module.exports=TFG;else root.AT3TOTENHALLEGAESTE=TFG;
})(typeof self!=='undefined'?self:this);
