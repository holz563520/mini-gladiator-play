// WAS DIE DATEI TUT: Zuschauer und Händler des Sklavenmarkts im Park (AT3 Schritt N12k6). Statt im Gebäude zu verschwinden (parkgaeste.js IM_HAUS) gehen die Gäste
// sichtbar durchs Tor, die Brettergasse hinauf bis zu ihrer Reihe und seitlich zu ihrem Stehplatz vor der Bühne (daten/sklavenmarkt.json, je Drehung eine Lage aus
// tools/at3-sklavenmarkt.py, dieselbe Lage wie die 4 Ganzbilder), stehen mit Blick zum Block (STEH Ticks + fest aus Seed und Gast) und gehen denselben Weg zurück
// zum Tor; dort übernimmt parkgaeste.js wieder (Ausgangshäuschen). Platz fest aus Seed und Gast (FNV-1a wie parkgaeste.js), vordere Reihe zuerst, belegte übersprungen.
// Händler: je fertigem Markt eine echte Figur (Besuchertyp HAENDLER, Rolle SP_HAENDLER in Feld 8 der Meldung, Regel 22) auf der Bühne: steht am Pult, geht im Takt
// zum Block und preist an, geht zurück. Die Ware selbst (Kandidaten, Preis, Kauf) bleibt der Sklavenmarkt aus G9c1 im Marktfenster, hier nur Darstellung.
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): Weg je Gast einmal beim Einlass (4 Punkte), je Takt fest je Gast; nichts wächst mit der Welt.
// Reine Darstellung: kein Spielstand, kein Fingerabdruck, kein Gameplay. Notausschalter ?n12k6=0 (Gäste verschwinden wie bisher im Gebäude, kein Händler).
(function(root){
'use strict';
var ST=64, WX=ST*9600, S_GEHT=11, S_STEHT=13, ID='slave-market', STEH=700, KENNUNG_H=0x7ffe0000, HAENDLER=40, SP_HAENDLER=-6, H_TAKT=1200;
var LAGEN=['sklavenmarkt-vorn','sklavenmarkt-vorn-i','sklavenmarkt-hinten','sklavenmarkt-hinten-i'];
var AUS=!!(root.location&&/[?&]n12k6=0/.test(root.location.search||''));
var BEL={}, DAT=null;      // je Markt (Index in z.kb.bauten): Uint8Array der belegten Stehplätze
function q(){return(root.location&&root.location.search)||''}
// Daten: Node über require, im Weltkern synchron wie totenhalle-betrieb.js, sonst gesetzt (setzeDaten)
function daten(){if(DAT)return DAT;if(root.AT3_SKLAVENMARKT_D)return DAT=root.AT3_SKLAVENMARKT_D;
 if(typeof module!=='undefined'&&module.exports)return DAT=require('./daten/sklavenmarkt.json');
 if(typeof XMLHttpRequest!=='undefined'&&typeof root.importScripts==='function'){try{var x=new XMLHttpRequest();x.open('GET','daten/sklavenmarkt.json'+q(),false);x.send();if(x.status===200||x.status===0)DAT=JSON.parse(x.responseText)}catch(e){}}
 return DAT}
function um(X){X%=WX;return X<0?X+WX:X}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:3):(dy>0?1:2)}
function ist(b){return !AUS&&!!b&&b.id===ID}
function lageVon(b){var D=daten();return D&&D.lagen?D.lagen[LAGEN[(b.dreh|0)&3]]:null}
// Stehplatz: ab einer festen Stelle erst die vordere Reihe, dann die nächste
function platz(z,v,a,L){var P=L.stehen,n=P.length,B=BEL[a]||(BEL[a]=new Uint8Array(n)),s0=h100(z.seed>>>0,v.id,'sm'+v.k)%n,i,j,r;
 for(r=0;r<3;r++)for(i=0;i<n;i++){j=(s0+i)%n;if(!B[j]&&P[j][2]===r){B[j]=1;return j}}return -1}
// Weg in 1/16 Feld der Fläche: Tor → innen am Tor → Gasse bis zur Reihe → Stehplatz (die Gasse ist in jeder Lage achsparallel)
function weg(L,s){var P=L.stehen[s],T=L.tor,I=L.torInnen,TR=L.treppe,G=I[0]===TR[0]?[I[0],P[1]]:[P[0],I[1]],W=[T,I,G,[P[0],P[1]]],len=[0];
 for(var j=1;j<W.length;j++)len.push(len[j-1]+Math.hypot(W[j][0]-W[j-1][0],W[j][1]-W[j-1][1]));return{W:W,len:len}}
// Einlass: true = Gast geht auf den Marktplatz (sonst wie bisher im Gebäude verschwinden)
function start(z,v,b,a){if(!ist(b))return false;var L=lageVon(b);if(!L)return false;var s=platz(z,v,a,L);if(s<0)return false;var w=weg(L,s),k=z.kb;
 v.th={sm:1,a:a,s:s,x0:um(k.x0+b.x),y0:k.y0+b.y,W:w.W,len:w.len,q:0,ph:0,bis:0,sp:16/Math.max(8,v.tp||20),blick:[L.block[0],L.block[1]]};return true}
function frei(v){var t=v.th;if(t&&t.sm&&BEL[t.a])BEL[t.a][t.s]=0}
// Ein Takt. raus = vom Betrieb entlassen. true = Gast steht wieder am Tor (parkgaeste.js setzt ihn ans Ausgangshäuschen).
function schritt(z,v,raus){var t=v.th;if(!t)return true;var G=t.len[t.len.length-1];
 if(t.ph===0){t.q+=t.sp;if(t.q>=G){t.q=G;t.ph=1;t.bis=z.tick+STEH+h100(z.seed>>>0,v.id,'ss')%300}}
 else if(t.ph===1){if(raus||z.tick>=t.bis)t.ph=2}
 else{t.q-=t.sp;if(t.q<=0){frei(v);v.th=null;return true}}
 if(raus&&t.ph===0)t.ph=2;return false}
function punkt(W,len,q){var i=1;while(i<len.length-1&&len[i]<q)i++;var a=W[i-1],b=W[i],f=len[i]>len[i-1]?(q-len[i-1])/(len[i]-len[i-1]):1;f=Math.max(0,Math.min(1,f));
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,a:a,b:b}}
function wx(t,x,y){var px=Math.round((t.x0*16+x)*16),py=Math.round((t.y0*16+y)*16);if(px>=WX*256)px-=WX*256;return[px,py]}
// Lage für die Meldung: [x, y in 1/256 Feld, Zustand, Richtung, Höhe, Rolle]
function lage(z,v){var t=v.th,P=punkt(t.W,t.len,t.q),st=S_GEHT,dir;
 if(t.ph===1){dir=richtung(t.blick[0]-P.x,t.blick[1]-P.y);st=S_STEHT}
 else dir=t.ph===2?richtung(P.a[0]-P.b[0],P.a[1]-P.b[1]):richtung(P.b[0]-P.a[0],P.b[1]-P.a[1]);
 var p=wx(t,P.x,P.y);return[p[0],p[1],st,dir,0]}
function sicht(v){return !!v.th}      // offener Platz: immer zu sehen
// ── Händler: je fertigem Markt eine Figur auf der Bühne, Lage fest aus dem Takt (Pult → Block → Pult) ──
function haendler(z){var R=[];if(AUS||!z||!z.kb)return R;var k=z.kb;
 k.bauten.forEach(function(b,a){if(!b.fertig||!ist(b)||R.length>=4)return;var L=lageVon(b);if(!L)return;
  var W=[L.haendler,[L.block[0]+(L.haendler[0]-L.block[0])*.35,L.block[1]+(L.haendler[1]-L.block[1])*.35]],G=Math.hypot(W[1][0]-W[0][0],W[1][1]-W[0][1]),len=[0,G];
  var ph=(((z.tick-a*53)%H_TAKT)+H_TAKT)%H_TAKT,qq,st=S_STEHT,dir,P;
  if(ph<600)qq=0;else if(ph<660){qq=G*(ph-600)/60;st=S_GEHT}else if(ph<1080)qq=G;else if(ph<1140){qq=G*(1-(ph-1080)/60);st=S_GEHT}else qq=0;
  P=punkt(W,len,qq);
  if(st===S_GEHT)dir=ph<1000?richtung(W[1][0]-W[0][0],W[1][1]-W[0][1]):richtung(W[0][0]-W[1][0],W[0][1]-W[1][1]);else dir=richtung(L.tor[0]-P.x,L.tor[1]-P.y);
  var p=wx({x0:um(k.x0+b.x),y0:k.y0+b.y},P.x,P.y);
  R.push({id:KENNUNG_H+a,a:a,x:p[0],y:p[1],st:st,dir:dir,typ:HAENDLER,sp:SP_HAENDLER,hoehe:L.hoehe|0,block:qq>=G})});return R}
function hatMarkt(z){var B=z&&z.kb&&z.kb.bauten;if(!AUS&&B)for(var i=0;i<B.length;i++)if(B[i].fertig&&B[i].id===ID)return true;return false}
function zaehlen(a){var c={platz:0};for(var k in BEL){if(a!=null&&+k!==a)continue;for(var i=0;i<BEL[k].length;i++)c.platz+=BEL[k][i]}return c}
var SMG={S_GEHT:S_GEHT,S_STEHT:S_STEHT,STEH:STEH,KENNUNG_H:KENNUNG_H,HAENDLER:HAENDLER,SP_HAENDLER:SP_HAENDLER,LAGEN:LAGEN,
 ist:ist,start:start,schritt:schritt,lage:lage,sicht:sicht,frei:frei,weg:weg,haendler:haendler,hatMarkt:hatMarkt,zaehlen:zaehlen,daten:daten,
 setzeDaten:function(d){DAT=d},neu:function(){BEL={}},an:function(x){AUS=!x}};
if(typeof module!=='undefined'&&module.exports)module.exports=SMG;else root.AT3SKLAVENMARKTGAESTE=SMG;
})(typeof self!=='undefined'?self:this);
