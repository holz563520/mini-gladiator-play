// WAS DIE DATEI TUT: Gäste und Personal der Arena Baths und von Oil & Massage (AT3 Schritt N12k4c1, Fahrplan N12k4c). Statt im Gebäude zu verschwinden
// (parkgaeste.js IM_HAUS) gehen die Gäste sichtbar durchs Tor: im Bad in das Kaltbecken (BECKEN % der Gäste, 18 Plätze; gezeichnet als Oberkörper über dem Wasser)
// oder auf die Steinbänke im Hof (10 Plätze), in der Massage auf die beiden Massagebänke unter der Pergola, sonst auf die Wartebänke am Segel. Plätze aus bad.js
// (N12k4a, aus denselben Maßen wie die Bilder). Ist alles belegt, gehen sie wie bisher ins Haus (Caldarium bzw. Umkleide, unsichtbar).
// Wege in der Lage „vorn“ (Tor Süd) über die freie Hofgasse vor dem Becken, für die anderen Drehungen gespiegelt wie totenhalle-gaeste.js (bad.js-Lagen sind
// genau diese Spiegelungen, Test). Verdecken: Haupthaus, Westflügel bzw. Massagehaus als Quader (mit Dach); wer dahinter sitzt (Lage „hinten“), wird nicht gemeldet
// (Sichtstrahl wie theatergaeste.js verdeckt).
// Personal als echte Figuren (Regel 22, aus der 1.0-Figur wie alle Gäste): im Bad ein Bademeister am Labrum und einer an Leine und Seifenkisten (geht im Takt),
// in der Massage je Massagebank ein Masseur, der neben der Bank steht, solange dort jemand liegt. Reine Figuren (kein Arbeiter, keine Kosten), fest aus dem Takt.
// Meldung (parkgaeste.js lage/meld): Zustand 11 geht, 12 sitzt, 13 steht; Feld 8 = Rolle (-11 im Becken, -12 auf der Bank, -13 auf der Massagebank, -14 Personal)
// für Zeichnen (weltkarte.js: im Becken Oberkörper statt Sitzbild), Antippen und Reden (spiel.js bdBes, gerede.js „bad.*“). Höhe Feld 6: Becken HOCH_BECKEN, Bank HOCH_BANK.
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): Weg je Gast einmal beim Einlass (höchstens 6 Punkte), je Takt fest je Gast drinnen, Personal fest je Bau.
// Reine Darstellung: kein Spielstand, kein Fingerabdruck, kein Gameplay (Zählen und Verbrauch macht bad-betrieb.js beim Einlass). Notausschalter ?n12k4c=0.
// Wiederverwendet: Aufbau, Laufen, Spiegeln und Priester-Muster aus totenhalle-gaeste.js, Verdecken aus theatergaeste.js, Plätze aus bad.js.
(function(root){
'use strict';
var ST=64, WX=ST*9600, S_GEHT=11, S_SITZT=12, S_STEHT=13, BAD='arena-bath', MAS='massage', KENNUNG_P=0x7ffe0000, TYP_P=[2,7];
var BECKEN=70, STEH_BECKEN=600, STEH_BANK=300, STEH_LIEGE=520, STEH_WARTE=200, ZUF=160, P_TAKT=900;
var SP_BECKEN=-11, SP_BANK=-12, SP_LIEGE=-13, SP_PERSONAL=-14, HOCH_BECKEN=-7, HOCH_BANK=4;      // Rollen: -5 Tierschau und -6 Sklavenmarkt gehören den Parallelchats
var GASSE=152, SUED=170, OST=174, MGASSE=79;      // Hofgasse vor dem Becken, Gasse vor den Südbänken, Rand östlich des Beckens; Massage: Gasse vor den Bänken (1/16 Feld, Lage vorn)
// Häuser als Quader in Feldern (Lage vorn, wie tools/at3-bad.py HB, FL, MH mit Dachüberstand), z = Höhe bis zum First in Bildpunkten
var HAUS={'arena-bath':[{a0:.3,a1:11.7,b0:.7,b1:4.5,z:72},{a0:.3,a1:3.6,b0:4.3,b1:9.4,z:50}],'massage':[{a0:.3,a1:5.7,b0:.3,b1:3.4,z:52}]};
var AUS=!!(root.location&&/[?&]n12k4c=0/.test(root.location.search||''));
var BEL={}, HUELLE={};
function q(){return(root.location&&root.location.search)||''}
function BD(){if(root.AT3BAD)return root.AT3BAD;if(typeof module!=='undefined'&&module.exports)return require('./bad.js');
 if(typeof importScripts==='function'){try{importScripts('bad.js'+q())}catch(e){return null}return root.AT3BAD||null}return null}
function um(X){X%=WX;return X<0?X+WX:X}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:3):(dy>0?1:2)}
function ist(b){return !AUS&&!!b&&(b.id===BAD||b.id===MAS)}
function vorn(id){var B=BD();return B?B.lage(id,0):null}
function dreh(d,p,H){d&=3;return d===0?[p[0],p[1]]:d===1?[p[1],p[0]]:d===2?[p[0],H-p[1]]:[H-p[1],p[0]]}
// Weg zum Platz (Lage vorn). Bad: Becken über die Hofgasse, Südbänke über die Gasse davor, Ostbank am Beckenrand entlang. Massage: über die Gasse vor den Bänken.
function weg(id,V,p){var P=V.plaetze[p],T=V.tor,I=V.innen,x=P[0],y=P[1],AX=T[0];
 if(id===BAD){if(P[2]===0)return[T,I,[AX,GASSE],[x,GASSE],[x,y]];if(y>=SUED)return[T,I,[AX,SUED],[x,SUED],[x,y]];return[T,I,[AX,GASSE],[OST,GASSE],[OST,y],[x,y]]}
 if(P[2]===2)return[T,I,[AX,MGASSE],[x,MGASSE],[x,y]];return[T,I,[x,I[1]],[x,y]]}
function laenge(W){var len=[0];for(var j=1;j<W.length;j++)len.push(len[j-1]+Math.hypot(W[j][0]-W[j-1][0],W[j][1]-W[j-1][1]));return len}
// Platz wählen: Bad BECKEN % ins Becken, sonst Bank (ist eins voll, das andere); Massage erst Massagebank, dann Wartebank. -1 = alles belegt
function platz(z,v,a,V,id){var Pl=V.plaetze,n=Pl.length,B=BEL[a]||(BEL[a]=new Uint8Array(n)),s=h100(z.seed>>>0,v.id,'bp'),art,i,j;
 var R=id===BAD?(s%100<BECKEN?[0,1]:[1,0]):[2,1];
 for(var r=0;r<R.length;r++){art=R[r];var L=[];for(i=0;i<n;i++)if(Pl[i][2]===art&&!B[i])L.push(i);if(L.length){j=L[(s>>>8)%L.length];B[j]=art+1;return j}}return -1}
// Einlass: true = Gast geht sichtbar hinein (sonst wie bisher ins Haus)
function start(z,v,b,a){if(!ist(b))return false;var V=vorn(b.id);if(!V)return false;var p=platz(z,v,a,V,b.id);if(p<0)return false;
 var k=z.kb,H=V.h*16,art=V.plaetze[p][2],W=weg(b.id,V,p).map(function(x){return dreh(b.dreh,x,H)}),R=W.slice().reverse(),
  steh=(art===0?STEH_BECKEN:art===2?STEH_LIEGE:b.id===MAS?STEH_WARTE:STEH_BANK)+h100(z.seed>>>0,v.id,'bs')%ZUF;
 v.th={bd:1,a:a,s:p,art:art,id:b.id,d:b.dreh&3,x0:um(k.x0+b.x),y0:k.y0+b.y,L:[{W:W,len:laenge(W)},{W:R,len:laenge(R)}],i:0,q:0,ph:0,bis:0,steh:steh,sp:16/Math.max(8,v.tp||20)};return true}
function frei(v){var t=v.th;if(t&&BEL[t.a])BEL[t.a][t.s]=0}
// Ein Takt. raus = vom Betrieb entlassen. true = wieder am Tor (parkgaeste.js setzt ihn ans Ausgangshäuschen)
function schritt(z,v,raus){var t=v.th;if(!t)return true;var l=t.L[t.i],G=l.len[l.len.length-1];
 if(raus&&t.i===0){if(t.ph===1){frei(v);t.i=1;t.q=0;t.ph=0}else{t.i=1;t.q=Math.max(0,G-t.q);t.ph=0;frei(v)}return false}      // entlassen: sofort zurück
 if(t.ph===0){t.q+=t.sp;if(t.q>=G){t.q=G;if(t.i===1){v.th=null;return true}t.ph=1;t.bis=z.tick+t.steh}}
 else if(z.tick>=t.bis){frei(v);t.i=1;t.q=0;t.ph=0}
 return false}
function punkt(W,len,q){var i=1;while(i<len.length-1&&len[i]<q)i++;var a=W[i-1],b=W[i],f=len[i]>len[i-1]?(q-len[i-1])/(len[i]-len[i-1]):1;f=Math.max(0,Math.min(1,f));
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,a:a,b:b}}
function wx(x0,y0,x,y){var px=Math.round((x0*16+x)*16),py=Math.round((y0*16+y)*16);if(px>=WX*256)px-=WX*256;return[px,py]}
// Blick am Platz: im Becken und auf den Südbänken zum Tor hin (Betrachter), auf der Ostbank zum Becken, auf der Massagebank zur Seite des Masseurs
function blick(id,V,p){var P=V.plaetze[p];if(id===MAS)return P[2]===2?[P[0],P[1]+16]:[P[0],P[1]+16];if(P[2]===1&&P[1]<SUED)return[P[0]-16,P[1]];return[P[0],P[1]+16]}
// Lage für die Meldung: [x, y in 1/256 Feld, Zustand, Richtung, Höhe, Rolle]
function lage(z,v){var t=v.th,l=t.L[t.i],P=punkt(l.W,l.len,t.q),st=S_GEHT,dir,h=0,sp=t.art===0?SP_BECKEN:t.art===2?SP_LIEGE:SP_BANK;
 if(t.ph===1){var V=vorn(t.id),H=V.h*16,bl=dreh(t.d,blick(t.id,V,t.s),H);dir=richtung(bl[0]-P.x,bl[1]-P.y);st=S_SITZT;h=t.art===0?HOCH_BECKEN:HOCH_BANK}
 else dir=richtung(P.b[0]-P.a[0],P.b[1]-P.a[1]);
 var p=wx(t.x0,t.y0,P.x,P.y);return[p[0],p[1],st,dir,h,sp]}
// ── Verdecken: Sichtstrahl zum Betrachter (x + t, y + t, Höhe + 32 t) gegen die Hausquader der Lage ──
function kisten(id,d){var k=id+d;if(HUELLE[k])return HUELLE[k];var V=vorn(id),H=V?V.h*16:0;
 return HUELLE[k]=(HAUS[id]||[]).map(function(Q){var A=dreh(d,[Q.a0*16,Q.b0*16],H),B=dreh(d,[Q.a1*16,Q.b1*16],H);
  return{x0:Math.min(A[0],B[0])/16,x1:Math.max(A[0],B[0])/16,y0:Math.min(A[1],B[1])/16,y1:Math.max(A[1],B[1])/16,z:Q.z}})}
function verdeckt(id,d,lx,ly,h){var X=lx/16,Y=ly/16,K=kisten(id,d);for(var i=0;i<K.length;i++){var Q=K[i],a=Math.max(0,Q.x0-X,Q.y0-Y,-h/32),b=Math.min(Q.x1-X,Q.y1-Y,(Q.z-h)/32);if(a<=b)return true}return false}
function sicht(v){var t=v.th;if(!t)return false;var l=t.L[t.i],P=punkt(l.W,l.len,t.q);return !verdeckt(t.id,t.d,P.x,P.y,8)}
// ── Personal: Bad 2 Bademeister (Labrum; Leine ↔ Seifenkisten im Takt), Massage je belegter Massagebank ein Masseur daneben ──
function personal(z){var R=[];if(AUS||!z||!z.kb)return R;var k=z.kb;
 k.bauten.forEach(function(b,a){if(!b.fertig||!ist(b)||R.length>=16)return;var V=vorn(b.id);if(!V)return;var H=V.h*16,d=b.dreh&3,x0=um(k.x0+b.x),y0=k.y0+b.y,Z=V.ziele;
  function add(i,P,st,bl,mitBank){var p=dreh(d,P,H),B=dreh(d,bl,H);if(verdeckt(b.id,d,p[0],p[1],8)||mitBank&&verdeckt(b.id,d,B[0],B[1],8))return;var w=wx(x0,y0,p[0],p[1]);      // Masseur (mitBank): ist seine Bank verdeckt, auch er
   R.push({id:KENNUNG_P+a*4+i,a:a,x:w[0],y:w[1],st:st,dir:richtung(B[0]-p[0],B[1]-p[1]),typ:TYP_P[i&1],sp:SP_PERSONAL})}
  if(b.id===BAD){add(0,[Z.labrum[0]+12,Z.labrum[1]-4],S_STEHT,Z.labrum);
   var ph=(((z.tick-a*53)%P_TAKT)+P_TAKT)%P_TAKT,A=[Z.leine[0],Z.leine[1]+4],E=[Z.seife[0]-8,Z.seife[1]+2],f=ph<360?0:ph<450?(ph-360)/90:ph<810?1:1-(ph-810)/90;
   var P=[A[0]+(E[0]-A[0])*f,A[1]+(E[1]-A[1])*f],geht=f>0&&f<1;add(1,P,geht?S_GEHT:S_STEHT,geht?(ph<450?[E[0]+8,E[1]]:[A[0]-8,A[1]]):[P[0],P[1]-16])}
  else{var Bl=BEL[a];V.plaetze.forEach(function(Pl,i){if(Pl[2]!==2)return;if(!Bl||!Bl[i])return;add(i,[Pl[0]+(Pl[0]<V.w*8?12:-12),Pl[1]+6],S_STEHT,[Pl[0],Pl[1]],1)})}});
 return R}
// Belegte Plätze (BEL: 0 frei, sonst Art + 1) je Bau bzw. über alle
function zaehlen(a){var c={drin:0,becken:0,bank:0,liege:0};function f(B){if(B)for(var i=0;i<B.length;i++){var x=B[i];if(!x)continue;c.drin++;if(x===1)c.becken++;else if(x===3)c.liege++;else c.bank++}}
 if(a==null){for(var k in BEL)f(BEL[k])}else f(BEL[a]);return c}
var BDG={S_GEHT:S_GEHT,S_SITZT:S_SITZT,S_STEHT:S_STEHT,KENNUNG_P:KENNUNG_P,SP_BECKEN:SP_BECKEN,SP_BANK:SP_BANK,SP_LIEGE:SP_LIEGE,SP_PERSONAL:SP_PERSONAL,HOCH_BECKEN:HOCH_BECKEN,HOCH_BANK:HOCH_BANK,
 HAUS:HAUS,ist:ist,start:start,schritt:schritt,lage:lage,sicht:sicht,verdeckt:verdeckt,frei:frei,weg:weg,dreh:dreh,personal:personal,zaehlen:zaehlen,
 neu:function(){BEL={}},an:function(x){AUS=!x}};
if(typeof module!=='undefined'&&module.exports)module.exports=BDG;else root.AT3BADGAESTE=BDG;
})(typeof self!=='undefined'?self:this);
