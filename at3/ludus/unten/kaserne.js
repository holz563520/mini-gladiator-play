// WAS DIE DATEI TUT: Spielfeld 4.0, zweiter Teil (SPIELFELD2_FAHRPLAN.md, Schritt SL4): Kaserne unter Tage, self.L4KASERNE. Karte 'kaserne' am Ort barracks (ersetzt die Probekarte aus SL0). ?sl4=muster zeigt stattdessen den festen Schlafsaal (Grafikprobe, 8 Betten, Karte 'sl4-muster').
// · Drei Gewölbe mit krummen Gängen: links die Treppe, rechts die Holding Cells, unten eine leere Halle zum Ausbauen. Räume im Raster 32 × 32 (L4U.typen): Small/Large Dormitory, Washroom,
//   Larder, Storeroom; langer Druck verschiebt (L4U), dazu hier Aufstellen (Zähltafel an der Wand antippen), Umdrehen, Abreißen. Kostenlos und ohne Wirkung. Holding Cells stehen fest (fest:true).
// · Betten: jeder Gladiator, der laut L4PLAN in der Kaserne wohnt, hat sein festes Bett (verteile(), reine Rechnung); Name in Kreide am Bett, gestrichen, wenn er nicht mehr da ist.
//   Wer kein Bett hat, schläft auf dem Stroh am Boden. Wer laut Tagesplan schläft, liegt zugedeckt im Bett: Kopf und Schultern der echten 1.0-Figur aus dem SF5-Bildstreifen, Augen zu,
//   einmal gebacken (2 Bilder, Atmen). Schlafenszeit und Wecken: er geht über die Treppe zum Bett oder vom Bett zur Treppe (Wegsuche auf der Gehkarte, nur beim Losgehen).
// · Speicher: Räume wie jede Karte unten in spiel.l4u.kaserne, Besitzer der Betten in spiel.l4u['kaserne-betten'] = [Kennung je Bett oder 0]. Fehlt das Feld, wird neu verteilt.
// · Kosten: je Bild nur drawImage; Betten 2 Bilder je Sekunde, Plan einmal je Sekunde, beim Verlassen wird alles freigegeben. Texte sprache/unten-kaserne-en.json.
// Der feste Schlafsaal (?sl4=muster) liest nur den Tagesplan. Die Raum- und Bettenbelegung bleibt erhalten.
// Notausschalter ?sl4=0 (Abgang zeigt wieder die Probekarte aus SL0). Werkzeug tools/sl4-kaserne.cjs, Test tests/at3-sl4.cjs.
(function(root){
'use strict';
// Betten verteilen: alt = [Kennung|0 je Bett], nBetten, bewohner = Kennungen. Wer ein Bett hat, behält es; Neue bekommen zuerst nie benutzte Betten (0), dann die der Toten. Rest = Boden.
function verteile(alt,nBetten,bewohner){var da={},hat={},B=[],boden=[],i,id;for(i=0;i<bewohner.length;i++)da[bewohner[i]]=1;
 for(i=0;i<nBetten;i++){id=(alt&&alt[i])|0;if(id&&hat[id])id=0;if(id)hat[id]=1;B.push(id)}
 var leer=[],tot=[];for(i=0;i<nBetten;i++){if(!B[i])leer.push(i);else if(!da[B[i]])tot.push(i)}leer=leer.concat(tot);
 bewohner.slice().sort(function(a,b){return a-b}).forEach(function(n){if(hat[n])return;if(leer.length)B[leer.shift()]=n;else boden.push(n)});
 return{betten:B,boden:boden}}
if(typeof module!=='undefined'&&module.exports){module.exports={verteile:verteile};return}
var L4=root.L4,U=root.L4U,B=root.L4UBAU,D=root.document;if(!L4||!U||!B)return;
if(/[?&]sl4=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var ID='kaserne',BETTEN=ID+'-betten',F=32,MASS=L4.MASS,KW=1024,KH=960,FA=144,FC=624,hs=B.hs,P=B.P,TX=null,SCHR='"AT3 Text",monospace',MAXR=24,TX0=64,TW=64;
var HOLZ=P.holz,EISEN=P.eisen,KREIDE=P.kreide,STROH=['#a08c52','#8a7a4a','#b59f60','#6f6138'];
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX&&TX[k]!=null?TX[k]:k}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:''})}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

// ══════ Grundriss: A links mit Treppe, B rechts, C unten; Gänge laufen durch die Mitte der Hallen, Räume stehen darüber und darunter ══════
var G=B.grundriss({w:KW,h:KH,seed:83,hallen:[{x:16,y:FA,w:576,h:324},{x:656,y:FA,w:352,h:324},{x:176,y:FC,w:832,h:324}],gaenge:[
 {p:[[96,FA+36],[94,216],[72,292],[70,420],[66,520],[76,640],[110,748],[190,782]],b:62},
 {p:[[72,292],[170,306],[300,297],[430,307],[560,299],[640,305],[760,297],[880,306],[984,300]],b:58},
 {p:[[190,782],[330,776],[480,786],[640,777],[800,786],[980,779]],b:58}]});
var NETZ={knoten:[['treppe',96,FA+22],['a0',84,292],['a1',300,299],['a2',540,300],['b0',640,305],['b1',820,301],['b2',976,300],['c0',70,420],['c1',72,600],['c2',120,756],['c3',330,778],['c4',640,779],['c5',970,780]].map(function(k){return{id:k[0],x:k[1],y:k[2]}}),
 kanten:[['treppe','a0'],['a0','a1'],['a1','a2'],['a2','b0'],['b0','b1'],['b1','b2'],['a0','c0'],['c0','c1'],['c1','c2'],['c2','c3'],['c3','c4'],['c4','c5']]};
var STROHPLATZ=[[432,378],[508,382],[430,412],[510,416],[434,446],[506,450]];      // Boden: sechs Strohlager unten rechts in Halle A
var GRUND=[['ks-cells',23,5,0],['ks-dorm-l',5,5,0],['ks-dorm-s',12,5,0],['ks-wash',5,11,0],['ks-larder',9,11,0],['ks-store',25,11,0]];

// ══════ Zeichnen: Trennwand, Betten, Möbel (Raumbilder; Fußlinie des Raums = Unterkante) ══════
function schrift(g,t,x,y,px,c,dreh){g.save();g.translate(x,y);if(dreh)g.scale(-1,1);g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,0,0);g.restore()}
function bretterwand(g,w,y,h,s){   // Trennwand aus alten Brettern, Oberkante ungleich, ein Brett fehlt halb
 R(g,0,y,w,3,'rgba(0,0,0,.4)');for(var x=0,i=0;x<w;i++){var b=Math.min(w-x,7+Math.floor(hs(i,1,s)*5)),ob=y-h+Math.floor(hs(i,2,s)*9)+(hs(i,3,s)>.93?16:0),c=HOLZ[hs(i,4,s)<.55?1:0];
  R(g,x,ob,b,y-ob,HOLZ[2]);R(g,x,ob+1,b-1,y-ob-1,c);R(g,x,ob+1,1,y-ob-1,'rgba(255,225,170,.10)');if(hs(i,5,s)>.5)R(g,x+2+Math.floor(hs(i,6,s)*3),ob+6+Math.floor(hs(i,7,s)*18),1,9,'rgba(0,0,0,.28)');R(g,x+(b>>1),y-h+15,1,1,EISEN[1]);x+=b}
 R(g,0,y-h+13,w,4,HOLZ[2]);R(g,0,y-h+13,w,2,'#6a4d2c');
 [0,w-5].forEach(function(x){R(g,x,y-h-3,5,h+4,HOLZ[2]);R(g,x+1,y-h-2,3,h+2,'#83633b')})}
function stroh(g,x,y,w,h,n,s){for(var i=0;i<n;i++){var sx=x+Math.floor(hs(i,1,s)*(w-5)),sy=y+Math.floor(hs(i,2,s)*(h-1));R(g,sx,sy,3+(i&3),1,STROH[i&3])}}
function boden(w,h,s){return function(g){for(var i=0;i<w*h/60;i++)R(g,4+Math.floor(hs(i,1,s)*(w-12)),22+Math.floor(hs(i,2,s)*(h-28)),2+(i&3),1,i%3?'rgba(160,140,82,.55)':'rgba(0,0,0,.22)')}}
// Bett der Länge nach (57 = 1,1 Figurenhöhen), Kopfende links; base = Fußlinie. Liegefläche base−28…−13, Seitenbrett base−13…−4
var BL=57;
function pritsche(g,x,base,s,beine){if(beine){R(g,x+1,base-1,BL-1,2,'rgba(0,0,0,.35)');[x+1,x+BL-5].forEach(function(q){R(g,q,base-6,4,6,HOLZ[2]);R(g,q+1,base-6,2,5,HOLZ[1])})}
 R(g,x,base-29,BL,17,HOLZ[2]);R(g,x+1,base-28,BL-2,15,'#8f8468');for(var i=0;i<9;i++)R(g,x+3+Math.floor(hs(i,1,s)*(BL-10)),base-27+Math.floor(hs(i,2,s)*13),3+(i&1),1,i&1?'#a3977a':'#776c53');
 if(hs(s,3,1)>.5)R(g,x+30,base-23,7,5,'#6f6450');                                                  // Flicken
 R(g,x+2,base-27,14,13,'#6f6650');R(g,x+3,base-26,12,11,'#b7ac8c');R(g,x+3,base-17,12,2,'#978c6e');R(g,x+5,base-24,3,1,'#cdc3a4');   // Kissen
 for(i=0;i<4;i++)R(g,x+18+i*9+Math.floor(hs(i,5,s)*4),base-14,1,2,STROH[i]);
 R(g,x,base-13,BL,9,HOLZ[2]);R(g,x+1,base-12,BL-2,7,'#4b3620');R(g,x+1,base-12,BL-2,1,'#6a4d2c')}
function etagenbett(g,x,base,s){R(g,x+2,base-34,BL-4,8,'#1a130d');pritsche(g,x,base,s,true);pritsche(g,x,base-30,s+7,false);
 R(g,x+4,base-34,BL-8,2,'rgba(0,0,0,.45)');[x-1,x+BL-3].forEach(function(q){R(g,q,base-63,4,63,HOLZ[2]);R(g,q+1,base-62,2,61,'#83633b');R(g,q,base-64,4,2,'#9b7848')});
 for(var i=0;i<3;i++)R(g,x+BL-13,base-11-i*9+1,9,2,'#83633b')}                                        // Leiter: drei Sprossen, die vierte fehlt
function tuch(g,x,y,w,h,c){R(g,x,y,w,h,c);R(g,x+(w>>1),y+2,1,h-3,'rgba(0,0,0,.2)');for(var i=0;i<w;i+=2)R(g,x+i,y+h,1,1+(i%3),c)}
function eimer(g,x,y){R(g,x-1,y-1,13,2,'rgba(0,0,0,.35)');R(g,x,y-12,11,12,HOLZ[2]);R(g,x+1,y-11,9,10,HOLZ[0]);R(g,x+1,y-9,9,1,EISEN[1]);R(g,x+1,y-4,9,1,EISEN[1]);R(g,x+1,y-12,9,3,P.pfuetze);R(g,x+3,y-11,3,1,P.pfuetze2)}
function fass(g,x,y){R(g,x-1,y-1,21,2,'rgba(0,0,0,.35)');R(g,x,y-23,19,23,HOLZ[2]);R(g,x+1,y-22,17,21,'#6a4a2a');R(g,x+1,y-18,17,2,EISEN[0]);R(g,x+1,y-7,17,2,EISEN[0]);R(g,x+2,y-22,15,4,'#3a2616');R(g,x+11,y-21,3,19,'rgba(255,230,180,.08)')}
function sack(g,x,y,c){R(g,x-1,y-1,16,2,'rgba(0,0,0,.3)');R(g,x+1,y-15,12,15,'#4a3d29');R(g,x,y-11,14,10,'#4a3d29');R(g,x+1,y-11,12,10,c);R(g,x+3,y-15,8,5,c);R(g,x+4,y-13,6,1,'#4a3d29');R(g,x+3,y-6,5,1,'rgba(0,0,0,.2)')}
function hinterwand(g,o,w){bretterwand(g,w,o.hoch+20,48,w)}

var TYP={
 'ks-dorm-s':{w:4,h:3,betten:[[5,52,'b'],[67,52,'b'],[5,91,'b'],[67,91,'b']],male:function(g,o){var h=o.hoch;hinterwand(g,o,128);
  tuch(g,14,h-8,9,15,'#6f5a4a');R(g,106,h-11,1,7,EISEN[1]);R(g,102,h-5,9,8,'#7a3f2c');this.betten.forEach(function(b,i){pritsche(g,b[0],h+b[1],i*7+3,true)});
  R(g,62,h+84,4,4,'#8a5a3a');R(g,61,h+90,5,2,'#5a3a22')}},                                           // einzelne Sandale
 'ks-dorm-l':{w:6,h:3,betten:[[4,54,'b'],[67,54,'b'],[130,54,'b'],[4,24,'o'],[67,24,'o'],[130,24,'o'],[4,92,'b'],[67,92,'b'],[130,92,'b']],male:function(g,o){var h=o.hoch;hinterwand(g,o,192);
  for(var i=0;i<3;i++)etagenbett(g,4+i*63,h+54,i*11+5);for(i=0;i<3;i++)pritsche(g,4+i*63,h+92,i*13+31,true)}},
 'ks-wash':{w:3,h:3,male:function(g,o){var h=o.hoch;hinterwand(g,o,96);
  [8,24].forEach(function(x){R(g,x,h-8,3,2,EISEN[1])});tuch(g,20,h-6,11,18,'#8d8670');R(g,22,h+3,4,3,'#5f2a1c');                     // ein Handtuch, ein leerer Haken
  R(g,44,h-12,40,11,HOLZ[2]);R(g,45,h-11,38,9,'#83633b');schrift(g,T('schild.wash'),64,h-6,10,'#24160c',o.dreh);
  R(g,5,h+58,62,3,'rgba(0,0,0,.4)');R(g,6,h+34,60,24,P.wfuge);R(g,7,h+45,58,12,'#6e604f');R(g,7,h+35,58,10,'#857561');R(g,11,h+37,50,7,P.pfuetze);R(g,16,h+39,12,1,P.pfuetze2);R(g,40,h+41,8,1,P.pfuetze2);
  [22,44].forEach(function(x){R(g,x,h+45,1,12,P.wfuge)});R(g,52,h+37,7,3,'#7c8a58');R(g,27,h+50,8,1,'#4b5a3c');                   // Trog 0,45, Algen
  eimer(g,76,h+88);for(var i=0;i<5;i++)R(g,72+i*4,h+89+(i&1),5,1,P.pfuetze);
  R(g,30,h+70,2,18,'#83633b');R(g,28,h+66,6,6,'#b59f60');R(g,29,h+71,4,1,'#6f6138')},tropf:[81,-2,76]},                              // Schwamm am Stiel, nur einer
 'ks-larder':{w:3,h:3,male:function(g,o){var h=o.hoch;hinterwand(g,o,96);
  [[6,h-6],[6,h+12]].forEach(function(p,j){R(g,p[0],p[1],56,3,HOLZ[2]);R(g,p[0],p[1],56,1,'#9b7848');for(var i=0;i<6;i++){if(hs(i,j,9)<.42)continue;var x=p[0]+3+i*9;R(g,x,p[1]-9,7,9,'#5a3322');R(g,x+1,p[1]-8,5,8,i&1?'#9a5a38':'#84604a');R(g,x+1,p[1]-10,5,2,'#c9b68c')}});
  R(g,76,h-12,1,12,'#8f8468');R(g,72,h,9,15,'#5a2a20');R(g,73,h+1,7,13,'#8a3f30');R(g,74,h+3,2,8,'#b5705a');R(g,75,h+15,3,5,'#d8ccb0');                                      // Schinken am Strick
  R(g,6,h+59,40,3,'rgba(0,0,0,.4)');R(g,6,h+40,40,20,HOLZ[2]);R(g,7,h+41,38,18,HOLZ[0]);R(g,7,h+41,38,6,'#9b7848');R(g,7,h+50,38,1,'rgba(0,0,0,.3)');[13,38].forEach(function(x){R(g,x,h+41,3,18,EISEN[0])});R(g,22,h+46,9,9,EISEN[1]);R(g,24,h+42,5,5,EISEN[0]);R(g,25,h+43,3,3,HOLZ[0]);R(g,26,h+50,1,3,'#120d0a');   // Truhe mit riesigem Schloss
  fass(g,70,h+64);sack(g,52,h+90,'#9b8a66');sack(g,68,h+92,'#8a7a5a');sack(g,8,h+92,'#8a7a5a');stroh(g,24,h+86,24,6,9,4)}},
 'ks-store':{w:3,h:3,male:function(g,o){var h=o.hoch;hinterwand(g,o,96);R(g,4,h+47,78,3,'rgba(0,0,0,.4)');
  for(var i=0;i<4;i++){var x=4+i*19,y=h-10+(i===2?1:0);R(g,x,y,18,58,HOLZ[2]);if(i===1){R(g,x+1,y+1,16,56,'#140e0a');R(g,x+1,y+20,16,2,HOLZ[2]);R(g,x+4,y+40,8,3,'#8a5a3a');R(g,x+5,y+23,1,8,'#8f8468');R(g,x-4,y+2,5,55,HOLZ[1]);R(g,x-4,y+2,1,55,'#83633b')}   // offener Spind: eine Sandale
   else{R(g,x+1,y+1,16,56,i===2?'#6a4a2a':HOLZ[0]);R(g,x+9,y+2,1,54,'rgba(0,0,0,.25)');for(var q=0;q<3;q++)R(g,x+4,y+7+q*3,10,1,'rgba(0,0,0,.4)');R(g,x+13,y+28,2,4,EISEN[1]);R(g,x+1,y+44,16,2,EISEN[0])
    if(i!==3){R(g,x+3,y+19,11,1,KREIDE);R(g,x+4,y+22,8,1,KREIDE);R(g,x+2,y+20,13,1,'#a03a28')}}}                                     // Namen in Kreide, rot gestrichen
  R(g,8,h+89,30,2,'rgba(0,0,0,.4)');R(g,8,h+72,30,18,HOLZ[2]);R(g,9,h+73,28,16,HOLZ[1]);R(g,9,h+73,28,5,HOLZ[0]);R(g,9,h+79,28,1,'rgba(0,0,0,.35)');R(g,20,h+77,5,5,EISEN[1]);
  R(g,84,h+18,2,50,'#83633b');R(g,81,h+66,8,10,'#b59f60');for(i=0;i<4;i++)R(g,81+i*2,h+76,1,2+(i&1),'#8a7a4a');sack(g,46,h+91,'#8a7a5a');sack(g,60,h+87,'#9b8a66')}},   // Besen: unbenutzt
 'ks-cells':{w:6,h:3,fest:true,male:function(g,o){var h=o.hoch,b=h+92,i,x;   // drei Zellen: Steinwand, Pfeiler, Gitter 1,45 hoch
  R(g,0,h-28,192,120,P.wfuge);for(var y=h-30,r=0;y<h+26;r++){var rh=10+Math.floor(hs(r,1,6)*4);for(x=-Math.floor(hs(r,2,6)*12),i=0;x<192;i++){var sw=14+Math.floor(hs(r,i,7)*13),ob=r?0:Math.floor(hs(r,i,8)*6);R(g,Math.max(0,x)+1,y+1+ob,Math.min(192,x+sw)-Math.max(0,x)-2,rh-2-ob,P.wand[Math.floor(hs(r,i,9)*5)]);x+=sw}y+=rh}
  R(g,0,h+26,192,66,'#241d18');for(i=0;i<40;i++)R(g,Math.floor(hs(i,1,3)*186),h+30+Math.floor(hs(i,2,3)*58),3+(i&3),1,STROH[i&3]);R(g,0,h+24,192,5,'rgba(0,0,0,.45)');
  for(i=0;i<3;i++){x=8+i*62;R(g,x+10,h+2,2,4,EISEN[1]);for(var q=0;q<7;q++)R(g,x+10+(q&1),h+6+q*4,2,3,EISEN[q&1]);R(g,x+8,h+34,7,3,EISEN[1]);stroh(g,x+20,h+42,32,18,60,i+5);R(g,x+20,h+59,32,2,'#5a4e30');
   for(q=0;q<4+i;q++)R(g,x+30+q*3,h+8,1,8,KREIDE);R(g,x+28,h+12,3*(4+i),1,KREIDE)}
  for(i=0;i<4;i++){x=Math.min(183,i*62);R(g,x,h-20,9,112,P.wfuge);for(y=h-19,r=0;y<b-3;y+=11,r++)R(g,x+1,y,7,10,hs(r,i,4)>.5?'#7a6a5a':'#6e604f')}
  for(i=0;i<3;i++){x=9+i*62;for(q=3;q<52;q+=7){R(g,x+q,b-75,2,74,'#1b1b1e');R(g,x+q,b-75,1,74,EISEN[1])}[b-75,b-46,b-5].forEach(function(y){R(g,x,y,53,3,'#1b1b1e');R(g,x,y,53,1,'#6b6b73')});
   R(g,x+20,b-47,14,16,'#1b1b1e');R(g,x+21,b-46,12,14,'#8b7a3c');R(g,x+22,b-45,10,2,'#c5b060');R(g,x+26,b-41,3,6,'#1b1b1e');R(g,x+23,b-53,2,7,'#55565c');R(g,x+29,b-53,2,7,'#55565c');R(g,x+23,b-54,8,2,'#55565c')}   // Schlösser dicker als jede Tür oben
  R(g,0,b-1,192,2,'rgba(0,0,0,.4)')}}};
function typenAn(){Object.keys(TYP).forEach(function(k){var t=TYP[k];U.typen[k]={name:T('raum.'+k),witz:T('witz.'+k),w:t.w,h:t.h,hoch:34,fest:!!t.fest,fuss:{x:0,y:8,w:t.w*F,h:t.h*F-8},boden:boden(t.w*F,t.h*F,k.length*31+t.w),male:function(g,o){t.male(g,o)}}})}

// ══════ Schlafende: Kopf und Schultern aus dem SF5-Streifen, Augen zu, gedreht, Decke darüber; 2 Bilder (Atmen) ══════
var DECKE=[['#6b4a3a','#85604a','#4d3428'],['#4f5a4a','#67745f','#394236'],['#4d5566','#667088','#373d4b'],['#7a6a44','#94835a','#574b30'],['#6a3b34','#865047','#4a2823']];
var BW=61,BH=26;
function kopfBild(b,umsehen){   // aufrecht, Scheitel oben am Rand: 24 breit, 24 hoch
 var c=L4._leinwand(24,44),g=c.getContext('2d',{willReadFrequently:true}),k=b.k||1;g.imageSmoothingEnabled=false;g.drawImage(b.bild,(umsehen?10:8)*b.cw,umsehen?b.ch:0,b.cw,b.ch,12-b.ax*k,72-b.ay*k,b.cw*k,b.ch*k);
 var q=g.getImageData(0,0,24,44),d=q.data,x,y,o,top=0,haut={},best=0,hf=null;
 such:for(y=0;y<44;y++)for(x=6;x<18;x++)if(d[(y*24+x)*4+3]>60){top=y;break such}
 for(y=top;y<Math.min(44,top+14);y++)for(x=5;x<19;x++){o=(y*24+x)*4;if(d[o+3]<200||d[o]-d[o+2]<30||d[o]<d[o+1])continue;var key=(d[o]>>4)+','+(d[o+1]>>4)+','+(d[o+2]>>4);haut[key]=(haut[key]|0)+1;if(haut[key]>best){best=haut[key];hf=[d[o],d[o+1],d[o+2]]}}
 if(hf)[[7,11],[13,17]].forEach(function(h){var wert=-1,ex=0,ey=0,x,y,o,v;for(y=top+6;y<=Math.min(40,top+10);y++)for(x=h[0];x<h[1];x++){o=(y*24+x)*4;if(d[o+3]<200)continue;v=Math.min(d[o],d[o+1],d[o+2])-(Math.max(d[o],d[o+1],d[o+2])-Math.min(d[o],d[o+1],d[o+2]))*.8;if(v>wert){wert=v;ex=x;ey=y}}
  if(wert<0)return;for(y=ey-1;y<=ey+1;y++)for(x=ex-1;x<=ex+1;x++){o=(y*24+x)*4;if(d[o+3]<200)continue;v=y===ey+1?.42:y===ey-1?.9:1;d[o]=hf[0]*v;d[o+1]=hf[1]*v;d[o+2]=hf[2]*v}});      // Lider: hellster Punkt je Gesichtshälfte = Auge, darüber Haut, unten ein dunkler Strich
 g.putImageData(q,0,0);return{c:c,top:top}}
function schlaefer(b,dreh,s){var c=U.leinwand(BW*2,BH),g=c.getContext('2d'),f=DECKE[Math.floor(hs(s,3,12)*5)],ko=b&&b.bild?kopfBild(b):null;g.imageSmoothingEnabled=false;
 for(var n=0;n<2;n++){g.save();g.translate(n*BW,0);if(dreh){g.translate(BW,0);g.scale(-1,1)}
  if(ko){g.save();g.beginPath();g.rect(2,2,24,22);g.clip();g.translate(4,25);g.rotate(-Math.PI/2);g.drawImage(ko.c,0,ko.top,24,24,0,0,24,24);g.restore()}
  else{R(g,5,8,12,11,'#4a3424');R(g,7,9,10,9,'#b58a5e');R(g,17,7,6,13,'#6f8a86')}
  // Decke: Schulter hoch, Füße ein kleiner Hügel; beim Einatmen 1 Punkt höher
  for(var x=19;x<56;x++){var u=(x-19)/37,ob=Math.round(6+4*u-(u>.82?3:0)+(hs(x>>2,s,13)>.7?1:0))-(n&&u<.5?1:0);if(x>53)ob+=2;R(g,x,ob,1,23-ob,f[0]);R(g,x,ob,1,2,f[1]);R(g,x,20,1,3,f[2]);if((x+s)%9===0)R(g,x,ob+3,1,15-ob,f[2])}
  R(g,19,5-n,3,18+n,f[1]);R(g,21,6-n,1,17+n,f[2]);if(hs(s,4,12)>.45){R(g,34,12,6,5,DECKE[(s+2)%5][0]);R(g,33,12,1,1,KREIDE);R(g,40,16,1,1,KREIDE)}
  g.restore()}
 return c}
function namenBild(name,tot,s){var c=U.leinwand(BL*2-8,16),g=c.getContext('2d'),t=String(name||'').split(' ')[0].slice(0,11);
 if(tot){g.fillStyle=KREIDE;for(var i=0;i<34+(s%14);i+=3)R(g,22+i,5+Math.floor(hs(i,s,3)*5),3,1+Math.floor(hs(i,s,4)*3),'rgba(216,210,196,.6)');R(g,18,7,56,2,KREIDE);return c}
 g.font='15px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle=KREIDE;g.globalAlpha=.92;g.fillText(t,c.width/2,8,c.width-6);return c}
var ZBILD=null;
function zett(){if(ZBILD)return ZBILD;var c=U.leinwand(7,7),g=c.getContext('2d');R(g,0,0,7,2,'#efe6cf');R(g,4,2,2,1,'#efe6cf');R(g,3,3,2,1,'#efe6cf');R(g,1,4,2,1,'#efe6cf');R(g,0,5,7,2,'#efe6cf');ZBILD=c;return c}

// ══════ Plätze (Betten und Stroh) und Bewohner ══════
var K=null,PLAETZE=[],NB=0,BEW={},LAGE={da:false,wohnen:0,ludus:0,schlaf:0},LAUF=[],SCHLANGE=[],uhr=0,TAFEL=null,LOKAL=null,NR=0,RAUMREF=[],M={fehler:'',wege:0};
function S(){return root.AT3SPIELSTAND&&root.AT3SPIELSTAND.untenLage?root.AT3SPIELSTAND:null}
function besitzer(v){var s=S();if(v===undefined)return s?s.untenLage(BETTEN):LOKAL;LOKAL=v;if(s)s.untenLage(BETTEN,v)}
function bildVon(id){var B=K.bilder();for(var i=0;i<B.length;i++)if(B[i].id===id)return B[i];return null}
function platz(x,fy,dreh,raum,ox,oy,art){var p={nr:PLAETZE.length,x:x,fy:fy,dreh:dreh,raum:raum,ox:ox,oy:oy,art:art,wer:0,tot:false,liegt:false,c:null,cb:null,nm:null,nk:'',s:(PLAETZE.length*37+11)|0},r={x:0,y:0,w:BW,h:44};
 p.l={id:'ks-platz-'+(NR++),rect:r,fps:2,ebene:'sortiert',fy:0,male:function(g,t){var y0=r.y+44;   // y0 = Fußlinie des Betts
  if(p.nm)g.drawImage(p.nm,r.x+6,y0-13,p.nm.width/2,8);
  if(p.liegt&&p.c&&p.cw===p.wer){g.drawImage(p.c,(Math.floor(t*.7+p.s*.13)&1)*BW,0,BW,BH,r.x,y0-(p.art==='s'?28:38),BW,BH);
   if(p.wer%5<2){var u=(t*.5+p.s*.37)%3;if(u<2){var z=zett(),q=4+Math.floor(u*1.6);g.drawImage(z,r.x+(p.dreh?44:10)+Math.floor(u*4),y0-36-Math.floor(u*4),q,q)}}}}};
 PLAETZE.push(p);lege(p);K.leben(p.l);return p}
function lege(p){if(p.raum){p.x=p.raum.x+p.ox;p.fy=p.raum.y+34+p.oy;p.l.fy=p.raum.fy+.2+p.nr*.0001}else p.l.fy=p.fy;p.l.rect.x=p.x-2;p.l.rect.y=p.fy-44}
function strohlager(g,x,y,s){stroh(g,x,y-24,58,18,90,s);R(g,x+3,y-22,12,11,'#8a7a5a');R(g,x+4,y-21,10,8,'#a8997a');stroh(g,x-2,y-9,62,6,24,s+5)}
// Räume neu einlesen (Öffnen, Laden, Aufstellen, Umdrehen, Abreißen): Plätze neu, Wege weg
function aufbauen(){PLAETZE.forEach(function(p){K.entferne(p.l.id);frei(p.c);frei(p.nm)});PLAETZE=[];RAUMREF=[];laufWeg();K.lebendes().filter(function(l){return /^ks-tropf-/.test(l.id)}).forEach(function(l){K.entferne(l.id)});
 U.raeume().forEach(function(R0){var t=TYP[R0.typ],b=bildVon(R0.id);if(!t||!b)return;var ref={id:R0.id,typ:R0.typ,b:b,x:b.x,y:b.y,von:PLAETZE.length,n:0,tr:null};RAUMREF.push(ref);
  (t.betten||[]).forEach(function(q){platz(0,0,R0.dreh,b,R0.dreh?t.w*F-q[0]-BL:q[0],q[1],q[2]);ref.n++});
  if(t.tropf)ref.tr=tropfen(R0.id,b,R0.dreh?t.w*F-t.tropf[0]:t.tropf[0],t.tropf[1],t.tropf[2])});
 NB=PLAETZE.length;STROHPLATZ.forEach(function(q){platz(q[0],q[1],0,null,0,0,'s')});BEW={};plan(true)}
function tropfen(id,b,ox,oy,tief){var l={id:'ks-tropf-'+id,ox:ox-2,rect:{x:b.x+ox-2,y:b.y+34+oy,w:5,h:tief},fps:10,ebene:'sortiert',fy:b.fy+.1,male:function(g,t){var u=(t%2.6)/2.6,r=l.rect;if(u<.3)R(g,r.x+2,r.y,1,1+Math.floor(u*8),P.pfuetze2);else if(u<.62){var v=(u-.3)/.32;R(g,r.x+2,r.y+Math.floor(v*v*(r.h-4)),1,3,'#8fa0b0')}else if(u<.72){R(g,r.x,r.y+r.h-3,1,1,'#8fa0b0');R(g,r.x+4,r.y+r.h-4,1,1,'#8fa0b0')}}};K.leben(l);return l}
function frei(c){if(c)c.width=c.height=0}

// Tagesplan: wer wohnt hier, wer schläft jetzt (wie L4U.leute, aber aus der laufenden Uhr: oben steht die Schleife still)
function lesen(){var LL=root.L4LEUTE,P4=root.L4PLAN,q=LL&&LL.quelle?LL.quelle():null;if(!q||!P4)return null;var per=q.per,gl=LL.glocke,ruf=gl&&gl.nr?gl.nr():0,A={hier:[],schlaf:{},per:per,ludus:0},KR=root.L4KARREN,id,n,e,l;
 for(id in per){e=per[id];n=+id;if(!e)continue;if(P4.lage(q.seed,n,{},0).ziel!=='barracks'){A.ludus++;continue}A.hier.push(n);
  if(e.fuhre||KR&&KR.hat&&KR.hat(n)||ruf&&gl.ruft(e))continue;l=P4.lage(q.seed,n,e,q.uhr);if(l.tat==='schlafen')A.schlaf[n]=1}
 return A}
function plan(sofort){var A=lesen();if(!A)return;LAGE.da=true;var alt=besitzer(),V=verteile(alt,NB,A.hier),i,p,id,n=0,neu=!alt||alt.length!==V.betten.length;if(!neu)for(i=0;i<NB;i++)if(alt[i]!==V.betten[i])neu=true;if(neu)besitzer(V.betten);
 LAGE.per=A.per;LAGE.wohnen=A.hier.length;LAGE.ludus=A.ludus;LAGE.boden=V.boden.length;var wo={};
 for(i=0;i<PLAETZE.length;i++){p=PLAETZE[i];id=i<NB?V.betten[i]:V.boden[i-NB]|0;var e=A.per[id],tot=!!id&&(i<NB&&A.hier.indexOf(id)<0),nk=i>=NB||!id?'':tot?'x'+id:id+'|'+(e&&e.name||'');p.wer=id;p.tot=tot;
  if(nk!==p.nk){frei(p.nm);p.nm=nk?namenBild(e&&e.name||('No. '+id),tot,id):null;p.nk=nk;K.neuStelle?K.neuStelle(p.l.rect):K.neuZeichnen()}
  if(id&&!tot)wo[id]=p}
 for(id in BEW)if(!wo[id]){if(BEW[id].f)BEW[id].f.raus=true;BEW[id].weg=true}
 for(i=0;i<PLAETZE.length;i++)PLAETZE[i].liegt=false;
 for(id in wo){var b=BEW[id],will=!!A.schlaf[id];if(will)n++;if(!b)b=BEW[id]={id:+id,z:will?'liegt':'fort',f:null};b.p=wo[id];b.weg=false;b.will=will;
  if(sofort){b.z=will?'liegt':'fort'}
  else if(will&&b.z==='fort'){b.z='wartet';SCHLANGE.push(b)}else if(!will&&b.z==='liegt'){b.z='steht auf';SCHLANGE.push(b)}
  else if(will&&b.z==='steht auf'){b.z='liegt'}else if(!will&&b.z==='wartet'){b.z='fort'}
  if(b.z==='liegt'||b.z==='steht auf')decke(b)}
 for(id in BEW)if(BEW[id].weg&&!BEW[id].f)delete BEW[id];
 SCHLANGE=SCHLANGE.filter(function(b){return !b.weg&&(b.z==='wartet'||b.z==='steht auf')});LAGE.schlaf=n;tafelNeu();
 var LL=root.L4LEUTE,nah=[];for(id in BEW)if(BEW[id].z!=='fort')nah.push(+id);if(LL.nahe&&nah.length)LL.nahe(nah)}
function decke(b){var p=b.p,LL=root.L4LEUTE,q=LL.bild(b.id),bi=q&&q.bild||null;p.liegt=true;if(p.c&&p.cw===b.id&&(p.cb===bi||!bi))return;if(OFEN.indexOf(b)<0)OFEN.push(b)}
var OFEN=[];      // Schläfer werden einzeln gebacken (einer je Bild), damit das Hinabsteigen nicht stockt
function backen(alle){while(OFEN.length){var b=OFEN.shift(),p=b.p;if(b.weg||!p||PLAETZE[p.nr]!==p)continue;var q=root.L4LEUTE.bild(b.id),bi=q&&q.bild||null;if(p.c&&p.cw===b.id&&(p.cb===bi||!bi))continue;frei(p.c);p.c=schlaefer(q,p.dreh,b.id*7+3);p.cb=bi;p.cw=b.id;if(!alle)return}}

// ══════ Gehen: Wegsuche auf der Gehkarte (nur beim Losgehen), dann gerade Stücke ══════
var VOR=null,SQ=null;
function offen(x,y){return K.gehkarte.wert(x,y)!==2}
function linie(ax,ay,bx,by){var n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/3));for(var i=0;i<=n;i++){var x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(!offen(x,y)||!offen(x-6,y)||!offen(x+6,y))return false}return true}
function weg(ax,ay,bx,by){var k=K.gehkarte,b=k.b,n=b*k.h,Z=k.zelle,d=k.d,von=Math.floor(ay/Z)*b+Math.floor(ax/Z),nach=Math.floor(by/Z)*b+Math.floor(bx/Z),a=0,e=0,i;M.wege++;if(d[von]===2||d[nach]===2)return null;
 if(!VOR||VOR.length!==n){VOR=new Int32Array(n);SQ=new Int32Array(n)}VOR.fill(-1);VOR[nach]=nach;SQ[e++]=nach;
 while(a<e&&VOR[von]<0){var c=SQ[a++],x=c%b;for(i=0;i<4;i++){var q=i===0?c-1:i===1?c+1:i===2?c-b:c+b;if(i===0&&!x||i===1&&x===b-1||q<0||q>=n||VOR[q]>=0||d[q]===2)continue;VOR[q]=c;SQ[e++]=q}}
 if(VOR[von]<0)return null;var P0=[[ax,ay]];c=von;while(c!==nach){c=VOR[c];P0.push([(c%b)*Z+Z/2,Math.floor(c/b)*Z+Z/2])}P0.push([bx,by]);
 var o=[P0[0]],j=0;while(j<P0.length-1){var z=j+1;for(i=Math.min(P0.length-1,j+60);i>j+1;i--)if(linie(P0[j][0],P0[j][1],P0[i][0],P0[i][1])){z=i;break}o.push(P0[z]);j=z}return o}
// Einstieg vor dem Raum: unter der Vorderkante, sonst seitlich oder dahinter
function einstieg(p){var L;if(!p.raum)L=[[p.x-8,p.fy-6],[p.x+66,p.fy-6],[p.x+28,p.fy+8]];else{var b=p.raum,m=p.x+BL/2,u=b.y+b.h;L=[[m,u+6],[m-20,u+6],[m+20,u+6],[b.x+20,u+6],[b.x+b.w-20,u+6],[b.x-10,u-20],[b.x+b.w+10,u-20],[m,b.y+36]]}
 for(var i=0;i<L.length;i++)if(offen(L[i][0],L[i][1])&&offen(L[i][0]-6,L[i][1])&&offen(L[i][0]+6,L[i][1])){var w=weg(TX0+TW/2,FA+22,L[i][0],L[i][1]);if(w)return w}return null}
function losgehen(b){var w=einstieg(b.p),LL=root.L4LEUTE,her=b.z==='wartet',e=LAGE.per&&LAGE.per[b.id];if(!w){b.z=her?'liegt':'fort';if(her)decke(b);else b.p.liegt=false;return}
 w.unshift([TX0+TW/2,FA-50]);if(!her)w.reverse();var f=U.figur({id:'ks-geht-'+b.id,name:e&&e.name||'',bild:LL.bild(b.id),x:w[0][0],fy:w[0][1],tippen:function(){person(b.id)}});if(!f)return;
 f.pid=b.id;f.weg=w;f.i=0;f.d=0;f.s=0;f.v=38+hs(b.id,2,5)*16;f.her=her;f.row=her?1:0;b.f=f;b.z=her?'kommt':'geht';if(!her)b.p.liegt=false;f.bew=b;LAUF.push(f)}
function laufWeg(){LAUF.forEach(function(f){K.entferne(f.id);f.bew.f=null});LAUF=[];SCHLANGE=[]}
function laufen(dt){for(var i=LAUF.length-1;i>=0;i--){var f=LAUF[i],a=f.weg[f.i],z=f.weg[f.i+1],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1;f.d+=f.v*dt;f.s+=f.v*dt;
  while(f.d>=l){f.d-=l;f.i++;if(f.i>=f.weg.length-1)break;a=f.weg[f.i];z=f.weg[f.i+1];l=Math.hypot(z[0]-a[0],z[1]-a[1])||1}
  if(f.i>=f.weg.length-1){LAUF.splice(i,1);K.entferne(f.id);var b=f.bew;b.f=null;if(b.weg)continue;b.z=f.her?'liegt':'fort';if(f.her&&b.will)decke(b);continue}
  var x=a[0]+(z[0]-a[0])*f.d/l,y=a[1]+(z[1]-a[1])*f.d/l;if(z[0]-a[0]>2)f.row=0;else if(z[0]-a[0]<-2)f.row=1;f.col=Math.floor(f.s/4.2)&7;f.x=Math.round(x);f.fy=f.y=Math.round(y)}}
var naechster=0,seitPlan=0;
function takt(dt){if(!K)return;uhr+=dt;seitPlan+=dt;if(OFEN.length)backen(false);var i,q,neu=false;
 for(i=0;i<RAUMREF.length;i++){q=RAUMREF[i];if(q.b.x!==q.x||q.b.y!==q.y){q.x=q.b.x;q.y=q.b.y;neu=true;for(var j=q.von;j<q.von+q.n;j++)lege(PLAETZE[j]);if(q.tr){q.tr.rect.x=q.b.x+q.tr.ox;q.tr.rect.y=q.b.y+32;q.tr.fy=q.b.fy+.1}}}
 if(neu){laufWeg();for(var id in BEW){var b=BEW[id];if(b.weg){delete BEW[id];continue}b.z=b.will?'liegt':'fort';if(b.will)decke(b);else b.p.liegt=false}}      // ein Raum wurde verschoben: wer gerade geht, ist da
 if(seitPlan>1){seitPlan=0;plan(false)}
 if(SCHLANGE.length>16){SCHLANGE.forEach(function(b){if(b.z==='wartet'){b.z='liegt';decke(b)}else if(b.z==='steht auf'){b.z='fort';b.p.liegt=false}});SCHLANGE=[]}      // schnelle Uhr: nicht anstehen lassen
 else if(SCHLANGE.length&&LAUF.length<8&&uhr>naechster){naechster=uhr+.9;b=SCHLANGE.shift();if(b.z==='wartet'||b.z==='steht auf')losgehen(b)}
 laufen(dt)}

// ══════ Zähltafel an der Wand (Brett mit Kreide, nur bei neuen Zahlen neu gemalt) ══════
var TF={x:312,y:FA-100,w:104,h:50};
function tafelNeu(){if(!TAFEL)return;var z=[fuell(T('tafel.z1'),{n:NB}),fuell(T('tafel.z2'),{n:LAGE.wohnen}),LAGE.boden?fuell(T('tafel.z3voll'),{n:LAGE.boden}):T('tafel.z3')],k=z.join('|');if(k===TAFEL.k)return;TAFEL.k=k;var c=TAFEL.c,g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
 g.font='22px '+SCHR;g.textAlign='left';g.textBaseline='middle';g.fillStyle=KREIDE;z.forEach(function(t,i){g.fillText(t,16,21+i*28,c.width-28)});R(g,14,62,60,1,'rgba(216,210,196,.35)');K.neuStelle?K.neuStelle(TF):K.neuZeichnen()}
function tafelAn(){TAFEL={k:'',c:U.leinwand(TF.w*2,TF.h*2)};
 K.bild({id:'ks-tafel',x:TF.x-4,y:TF.y-5,w:TF.w+8,h:TF.h+12,ebene:'hinten',male:function(g){var w=TF.w+8,h=TF.h+10;for(var y=0,i=0;y<h;i++){var b=Math.min(h-y,11+(i&1)*2),l=Math.floor(hs(i,1,44)*4),r=Math.floor(hs(i,2,44)*4);R(g,l,y,w-l-r,b,'#24160c');R(g,l+1,y+1,w-l-r-2,b-2,i&1?'#33281f':'#3b2e23');y+=b}
  [[6,4],[w-9,5],[6,h-7],[w-9,h-8]].forEach(function(p){R(g,p[0],p[1],2,2,EISEN[1])});}});
 K.leben({id:'ks-zahlen',rect:{x:TF.x,y:TF.y,w:TF.w,h:TF.h},fps:.2,ebene:'sortiert',fy:FA+.5,male:function(g){g.drawImage(TAFEL.c,TF.x,TF.y,TF.w,TF.h)}});
 K.ort({id:'ks-tafel-ort',name:T('tafel.name'),sub:T('tafel.witz'),rect:{x:TF.x-6,y:TF.y-6,w:TF.w+12,h:TF.h+12},platzhalter:false,tuer:{x:TF.x+TF.w/2,y:FA+20}})}

// ══════ Karten beim Antippen ══════
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function stil(){if(D.getElementById('sl4Stil'))return;var s=D.createElement('style');s.id='sl4Stil';s.textContent='#ludus4 .l4karte.ksKarte{max-height:54%;overflow:auto;overscroll-behavior:contain}#ludus4 .ksListe{margin:4px 0}#ludus4 .ksBett{display:flex;justify-content:space-between;gap:8px;width:100%;font:inherit;text-align:left;background:none;border:0;border-bottom:1px dotted var(--rand);color:var(--tinte);padding:6px 2px;min-height:36px;cursor:pointer}#ludus4 .ksBett[disabled]{cursor:default;opacity:.7}#ludus4 .ksBau{display:flex;flex-wrap:wrap;gap:6px}';D.head.appendChild(s)}
function zeigen(id,h){var k=kartEl();if(!k)return null;stil();k.className='l4karte ksKarte';k.innerHTML='<button class="l4zu" aria-label="Close">×</button>'+h;k.hidden=false;k.dataset.id=id;k.scrollTop=0;return k}
function kopf(n,w){return '<b>'+ESC(n)+'</b><p class="l4schild">“'+ESC(w)+'”</p>'}
function bei(k,s,fn){if(k)[].forEach.call(k.querySelectorAll(s),function(b){b.onclick=function(){fn(b)}})}
function lageSatz(id){var e=LAGE.per&&LAGE.per[id],b=BEW[id],z=b&&b.z;return e?fuell(z==='kommt'||z==='wartet'?T('person.kommt'):z==='geht'?T('person.geht'):b&&!b.p.raum?T('person.boden'):T('person.schlaeft')[id%4],{n:String(e.name||('Gladiator '+id)).split(' ')[0]}):''}
function hierUnten(id){var b=K&&BEW[id];return b&&!b.weg&&b.z!=='fort'?'kaserne':''}
function person(id){var LL=root.L4LEUTE,GM=root.AT3MANN,e=LAGE.per&&LAGE.per[id];if(!e)return false;if(GM&&GM.auf(id,{satz:function(i){return hierUnten(i)?lageSatz(i):''},wo:hierUnten})||root.AT3GM8&&root.AT3GM8.warte(function(){if(K)person(id)}))return true;var n=e.name||('Gladiator '+id),hp=e.hp==null?100:e.hp;      // GM2: Gladiatormenü (mann.js)
 var k=zeigen('','<b>'+ESC(n)+'</b><br><span class="leise">'+ESC(fuell(T('person.zeile'),{a:e.alter||'?',h:Math.round(hp)}))+(e.ruht?' · '+ESC(T('person.liegt')):'')+'</span><p>'+ESC(lageSatz(id))+'</p>');if(!k)return false;LL.mess.karte=id;
 root.dispatchEvent(new root.CustomEvent('ludus4:gladiator',{detail:{id:id,karte:k,wo:function(){return hierUnten(id)}}}));return true}      // Klasse und Training wie oben (tippen.js, UG5a, UG5b); wo: solange er hier zu sehen ist (GS5)
function bettKarte(p){var b=BEW[p.wer];if(p.wer&&!p.tot&&b&&(p.liegt||b.f))return person(p.wer);if(!p.raum){zeigen('ks-boden',kopf(T('boden.name'),T('boden.witz')));return true}
 var e=LAGE.per&&LAGE.per[p.wer];if(!p.wer||p.tot||!e)zeigen('ks-bett','<b>'+ESC(T('bett.leerName'))+'</b><p>'+ESC(T(p.tot?'bett.leerText2':'bett.leerText'))+'</p>');
 else zeigen('ks-bett','<b>'+ESC(fuell(T('bett.besitzer'),{n:e.name}))+'</b><p>'+ESC(T('bett.besitzerText'))+'</p>');return true}
function stand(){return U.raeume().map(function(r){return[r.typ,r.x,r.y,r.dreh]})}
function setzen(l){var s=S();if(!s)return false;s.untenLage(ID,l);root.dispatchEvent(new root.Event('at3:l4u'));return true}      // Kern stellt die Räume neu, der Hörer unten die Betten
function index(id){var a=U.raeume();for(var i=0;i<a.length;i++)if(a[i].id===id)return i;return-1}
function drehen(id){var i=index(id),l=stand();if(i<0||TYP[l[i][0]].fest)return false;l[i][3]=l[i][3]?0:1;return setzen(l)}
function abreissen(id){var i=index(id),l=stand(),o=besitzer(),von=0;if(i<0||TYP[l[i][0]].fest)return false;for(var j=0;j<i;j++)von+=(TYP[l[j][0]].betten||[]).length;
 if(o){o=o.slice();o.splice(von,(TYP[l[i][0]].betten||[]).length);besitzer(o)}l.splice(i,1);return setzen(l)}
// Neuer Raum: nächster freier Platz zur Bildmitte, vor dem noch jemand stehen kann
function stelleFrei(typ){var t=TYP[typ],c=K.kamera(),best=null,bd=1e9;for(var y=0;y+t.h<=KH/F;y++)for(var x=0;x+t.w<=KW/F;x++){if(!U.frei(typ,x,y))continue;var v=false;for(var q=0;q<t.w*F;q+=16)if(offen(x*F+q+8,(y+t.h)*F+6))v=true;if(!v)continue;var d=Math.hypot((x+t.w/2)*F-c.x,(y+t.h/2)*F-c.y);if(d<bd){bd=d;best=[x,y]}}return best}
function bauen(typ){if(!K||!TYP[typ]||TYP[typ].fest||U.raeume().length>=MAXR)return null;var p=stelleFrei(typ);if(!p||!U.raum({karte:ID,typ:typ,x:p[0],y:p[1],dreh:0}))return null;aufbauen();K.fokus({x:(p[0]+TYP[typ].w/2)*F,y:(p[1]+1.2)*F});return p}
function tafelKarte(text){var g=LAGE.wohnen,h=kopf(T('tafel.name'),T('tafel.witz'))+'<p>'+ESC(fuell(T('tafel.stand'),{b:NB,g:g,s:LAGE.schlaf}))+' '+ESC(LAGE.boden?fuell(T('tafel.boden'),{n:LAGE.boden}):NB>g?T('tafel.platz'):T('tafel.genau'))+'</p>'+(LAGE.ludus?'<p class="leise">'+ESC(fuell(T('tafel.ludus'),{n:LAGE.ludus}))+'</p>':'');
 h+=(text?'<p role="status"><b>'+ESC(text)+'</b></p>':'')+'<p class="leise">'+ESC(T('tafel.bau'))+'</p><div class="ksBau">';Object.keys(TYP).forEach(function(k){var t=TYP[k];if(!t.fest)h+='<button class="knopf klein" data-ks="'+k+'">'+ESC(fuell(T(t.betten?'bau.knopf':'bau.knopf0'),{n:T('raum.'+k),b:t.betten?t.betten.length:0}))+'</button>'});
 bei(zeigen('ks-tafel-ort',h+'</div>'),'[data-ks]',function(b){var k=b.dataset.ks,p=bauen(k);tafelKarte(p?fuell(T('bau.fertig'),{n:T('raum.'+k)}):T('bau.voll'))})}
function raumKarte(id,frage){var ref=RAUMREF.filter(function(r){return r.id===id})[0];if(!ref)return false;var t=TYP[ref.typ],n=T('raum.'+ref.typ),h=kopf(n,T('witz.'+ref.typ)),i;
 if(frage){bei(zeigen('ks-frage',h+'<p>'+ESC(fuell(T('weg.frage'),{n:n}))+'</p><p><button class="knopf klein" data-ks="ja">'+ESC(T('knopf.wegJa'))+'</button> <button class="knopf klein" data-ks="nein">'+ESC(T('knopf.wegNein'))+'</button></p>'),'[data-ks]',function(b){if(b.dataset.ks==='ja'){abreissen(id);K.karteZu()}else raumKarte(id)});return true}
 if(ref.typ==='ks-cells'){var Z=(root.AT3SPIEL&&root.AT3SPIEL.glad&&root.AT3SPIEL.glad.zellen||[]).filter(Boolean),L=root.AT3SPIEL&&root.AT3SPIEL.ludus4;h+='<p>'+ESC(Z.length?fuell(T('zellen.da'),{n:Z.map(function(z){return z.name}).join(', ')}):T('zellen.leer'))+'</p>'+(L&&L.markt?'<p><button class="knopf klein" data-ks="markt">'+ESC(T('zellen.knopf'))+'</button></p>':'')+'<p class="leise">'+ESC(T('fest'))+'</p>';
  bei(zeigen(id,h),'[data-ks]',function(){U.zu({sofort:true});L.markt();var e=D.getElementById('karte');if(e&&e.scrollIntoView)e.scrollIntoView({block:'center',behavior:'smooth'})});return true}
 if(ref.n){h+='<div class="ksListe">';for(i=ref.von;i<ref.von+ref.n;i++){var p=PLAETZE[i],e=LAGE.per&&LAGE.per[p.wer],b=BEW[p.wer],da=e&&!p.tot;h+='<button class="ksBett" data-kp="'+i+'"'+(da?'':' disabled')+'><span>'+(da?ESC(e.name):'–')+'</span><span class="leise">'+ESC(T(!da?p.tot?'bett.tot':'bett.frei':p.liegt?'bett.schlaeft':b&&b.f?'bett.wegs':'bett.wach'))+'</span></button>'}h+='</div>'}
 h+='<p><button class="knopf klein" data-ks="drehen">'+ESC(T('knopf.drehen'))+'</button> <button class="knopf klein" data-ks="weg">'+ESC(T('knopf.weg'))+'</button></p>';
 var k=zeigen(id,h);bei(k,'[data-ks]',function(b){if(b.dataset.ks==='weg')raumKarte(id,true);else{var i=index(id);if(drehen(id)){var a=U.raeume()[i];if(a)raumKarte(a.id)}}});bei(k,'[data-kp]',function(b){bettKarte(PLAETZE[+b.dataset.kp])});return true}
if(root.addEventListener){
 root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!==ID||!K)return;if(d.id==='ks-tafel-ort'){e.preventDefault();tafelKarte()}else if(/^l4u-raum-/.test(d.id)&&raumKarte(d.id))e.preventDefault()});
 root.addEventListener('at3:l4u',function(){if(K&&U.offen()===ID)aufbauen()});
 root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id===ID&&K)aufbauen()});      // Räume stehen erst nach anmelden()
 root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id===ID)ende()})}
function ende(){K=null;PLAETZE=[];RAUMREF=[];BEW={};LAUF=[];SCHLANGE=[];TAFEL=null;ZBILD=null;NB=0;OFEN=[]}

// ══════ Karte ══════
function anmelden(K0){ende();K=K0;uhr=naechster=seitPlan=0;B.gehkarte(K,G,[{x:TX0+18,y:FA-58,w:28,h:66}]);
 K.gehkarte.setze({x:416,y:344,w:176,h:120},1);                                                          // Strohlager: Boden zum Schlafen, kein Platz für Räume
 STROHPLATZ.forEach(function(q){K.gehkarte.setze({x:q[0],y:q[1]-26,w:58,h:24},2)});
 var KE=root.L4KERKER&&root.L4KERKER.bereitDa();
 B.gewoelbe(K,{id:'ks-wand-a',x:16,w:576,fy:FA,seed:31,treppe:{x:TX0,w:TW,hoehe:Math.round(MASS*1.55),stufen:9},fackeln:[272,470],schild:{x:142,text:T('spruch')},kreide:[520],loecher:[30,580]});
 B.gewoelbe(K,{id:'ks-wand-b',x:656,w:352,fy:FA,seed:32,fackeln:[696,KE?905:964],loecher:[668]});if(KE)root.L4KERKER.tuer(K);      // BG3: Eisentür zum Kerker rechts neben den Holding Cells
 B.gewoelbe(K,{id:'ks-wand-c',x:176,w:832,fy:FC,seed:33,fackeln:[236,520,800],kreide:[360,880],loecher:[190,700,996]});
 B.ratte(K,{id:'ks-ratte-a',x0:200,x1:576,fy:FA+1,seed:4});B.ratte(K,{id:'ks-ratte-c',x0:196,x1:990,fy:FC+1,seed:9,periode:17});
 K.wegnetz(NETZ);tafelAn();
 var tr=K.treffer;K.treffer=function(x,y){var t=tr(x,y);if(t&&t.figur)return t;for(var i=PLAETZE.length-1;i>=0;i--){var p=PLAETZE[i],oben=p.art==='s'?26:30;if(x>=p.x&&x<=p.x+BL&&y>=p.fy-oben&&y<=p.fy&&(p.liegt||p.raum&&y>p.fy-14&&p.wer||!p.raum))return{figur:{id:p.l.id,tippen:function(){bettKarte(p)}}}}return t};
 var av=K._allesVorzeichnen;K._allesVorzeichnen=function(){av();backen(true)};      // Werkzeuge
 U.takt(takt)}
// Grafikprobe, nur mit ?sl4=muster. Eigene Kartenkennung, keine Raumtypen oder Schreibzugriffe.
function schlafsaal(){
 root.addEventListener('ludus4u:zu',e=>{if(e.detail&&e.detail.id===id)ZBILD=null});
 const id='sl4-muster',w=672,h=368,weg=[[76,194],[78,223],[134,248],[198,239],[252,264],[309,269],[427,257],[541,267],[623,261]];
 const boden=B.grundriss({w,h,seed:123,hallen:[{x:16,y:176,w:216,h:121,wand:true},{x:292,y:136,w:364,h:216,wand:true}],gaenge:[{p:weg,b:88}]});
 const platten=B.bodenMaler(boden,{stufen:{x:44,w:64,y:176,n:3},licht:[[204,189,49],[421,158,62],[539,154,54]],pfuetzen:[[612,164,18],[256,273,10],[108,258,5],[531,310,6]],knochen:[[205,277]]});
 const dunkel='#211711',hell='#d1a96b',schatten='rgba(12,7,5,.46)',eisen='#777471';
 // Jede Zeile ein Möbel, Fußlinie an der vorderen Kante. Oberes Lager 32 Punkte höher.
 const betten=[[326,234,2],[443,226,1],[564,234,2],[335,318,1],[450,324,1],[573,314,1]];
 function text(g,t,x,y,px,c,m){
  g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y,m)
 }
 function brett(g,x,y,w,h,s){
  R(g,x,y,w,h,dunkel);R(g,x+1,y+1,w-2,h-2,HOLZ[s%2]);R(g,x+1,y+1,w-2,1,'#987142');
  for(let i=0;i<5;i++)R(g,x+1+(hs(i,s,3)*(w-7)|0),y+2+(hs(i,s,4)*(h-4)|0),5,1,schatten);
  for(const a of [x+2,x+w-4]){R(g,a,y+2,2,2,dunkel);R(g,a,y+2,1,1,eisen)}
 }
 function ding(k,n,x,y,b,h,t,male){
  const fuss={x,y:y-t,w:b,h:t};
  k.gehkarte.setze({x:x-k.RAND,y:y-t-3,w:b+2*k.RAND,h:t+5},2);
  k.bild({id:'m-'+n,x,y:y-h,w:b,h,fy:y,fuss,male})
 }
 function spind(g,i){
  R(g,0,0,26,57,dunkel);R(g,1,1,24,3,'#9b7952');
  for(let j=0;j<4;j++){const x=2+j*6;R(g,x,4,5,50,HOLZ[(j+i)%2]);R(g,x,5,1,46,'#886437');
   for(let a=0;a<6;a++)R(g,x+1+(a%3),6+(hs(a,j,54+i)*39|0),1,4,schatten)}
  for(const y of [8,46]){R(g,1,y,24,5,'#302d29');R(g,1,y,24,1,eisen);for(let x=3;x<25;x+=9)R(g,x,y+2,1,1,hell)}
  if(i){R(g,2,4,4,50,'#17100b');tuch(g,1,29,5,20,'#925144')}
  R(g,5,15,17,10,'#352317');text(g,T(i?'m.found':'m.lost'),13,20,8,KREIDE,16);
  R(g,17,30,6,9,dunkel);R(g,18,31,4,3,eisen);R(g,17,34,6,5,'#a37b39');R(g,19,35,2,3,dunkel)
 }
 function waschen(k){
  ding(k,'wash',564,157,49,26,13,g=>{
   brett(g,0,12,49,7,2);for(const x of [3,40])R(g,x,19,5,7,HOLZ[2]);
   R(g,4,4,24,9,'#514738');R(g,2,2,28,5,'#978b73');R(g,5,3,22,3,P.pfuetze);R(g,8,3,12,1,'#70868a');
   R(g,32,8,9,4,'#c7af86');tuch(g,31,12,10,13,'#677979');R(g,31,21,10,1,'#b4b198')
  });
  ding(k,'bucket',617,165,15,16,10,g=>{
   eimer(g,2,16);R(g,1,3,13,3,dunkel);R(g,2,3,11,2,P.pfuetze);R(g,3,4,8,1,'#779297');R(g,4,7,1,7,'#946d42');R(g,10,7,1,7,dunkel)
  });
  const c=U.leinwand(16*18,64),g=c.getContext('2d');
  for(let i=0;i<16;i++){
   const x=i*18+8;
   if(i<11){let y=i<4?0:Math.round((i-3)**2*1.1);R(g,x,y,2,i<4?i+1:5,'#799398');R(g,x,y,1,2,'#d7e5cd')}
   else{let d=i-11;R(g,x-d-1,58,d*2+3,1,'#b1ceca');if(d<4)for(const a of [-1,1])R(g,x+a*(2+d),55-d*(3-d),1,2,'#a8c9ce')}
  }
  k.leben({id:'m-drop',ebene:'sortiert',fy:165.1,rect:{x:616,y:95,w:18,h:64},fps:12,male(g,t){
   let i=Math.floor(t*12)%28;if(i<16)g.drawImage(c,i*18,0,18,64,616,95,18,64)
  }})
 }
 // Zerschlissener Läufer, von der Treppe eingeschleppter Lehm und abgelaufene Kanten.
 function spuren(g,x,y,w,h){
  if(y+h>243&&y<279){
   for(let j=0;j<33;j++){
    const a=315+(hs(j,9,1)*6|0),b=627-(hs(j,9,3)*5|0);
    R(g,a,245+j,b-a,1,j===0||j===32?dunkel:j===3||j===29?'#997047':j%4?'#603932':'#57332c');
    for(let i=0;i<15;i++)R(g,a+(hs(i,j,7)*294|0),245+j,3+(i%6),1,hs(j,i,8)>.5?'#704438':'#502f27');
    if(j%2){R(g,a-4,245+j,6,1,'#a08157');R(g,b-1,245+j,5,1,'#91734e')}
   }
   for(let i=326;i<620;i+=17)for(let j=0;j<5;j++){
    let d=Math.abs(2-j)*2;
    for(const a of [-1,1])R(g,i+a*d,252+j*4,2,2,'#926447')
   }
   for(let i=0;i<55;i++){
    const a=323+(hs(i,8,2)*292|0),b=252+(hs(i,6,2)*18|0);
    R(g,a,b,4,1,'#73493c');if(i%5===0)R(g,a,b,2,1,'#aba075')
   }
   R(g,409,251,124,21,'#462c25');
   for(let i=0;i<12;i++){let a=412+i*10;R(g,a,252+(i%2),6,1,'#a7987f');R(g,a,270-(i%2),6,1,'#a7987f')}
   text(g,T('m.floor'),472,261,11,KREIDE,112)
  }
  for(let i=1;i<25;i++){
   let a=72+i*10,b=215+Math.round(2*i+10*Math.sin(i*.32))+(i%2?4:-3);
   if(b+8<y||b-4>y+h)continue;
   R(g,a,b,3,4,'#42362b');R(g,a+5,b+1,2,3,'#493827');
   for(let j=0;j<7;j++)R(g,a+(hs(i,j,20)*22|0)-11,b+(hs(i,j,18)*16|0)-8,2,1,j%2?'#75614b':'#453628')
  }
 }
 function deko(k){
  // Die Ehrenfahne dient zum Abdichten. Ein paar alte Münzen liegen noch auf dem Spind.
  k.bild({id:'m-banner',x:441,y:40,w:64,h:55,ebene:'hinten',flach:true,male(g){
   R(g,1,1,62,4,dunkel);R(g,2,1,60,1,hell);
   for(let x=6;x<58;x++){
    let len=34+(hs(x>>1,2,11)*6|0)+Math.round((26-Math.abs(x-32))*.34);
    R(g,x,3,1,len,['#541f18','#753328','#82392a','#67281f'][x>>2&3]);
    if(x===9||x===54)R(g,x,5,1,len-2,'#b59251')
   }
   for(let j=0;j<8;j++)for(const a of [-1,1]){
    let x=32+a*(13-Math.round((j-3)**2*.55));
    R(g,x,10+j*3,2,3,'#ad8245');R(g,x+3*a,9+j*3,2,2,hell)
   }
   text(g,T('m.unit'),32,21,17,'#e1bd73',15);
   for(let x=13;x<48;x+=11)R(g,x,4,2,3,'#d39b51')
  }});
  k.bild({id:'m-hooks',x:123,y:151,w:74,h:27,ebene:'hinten',flach:true,male(g){
   brett(g,0,0,74,6,1);
   for(let i=0;i<5;i++){
    let x=7+i*14;R(g,x,3,2,6,eisen);R(g,x-1,6,3,2,dunkel);
    if(i===2||i===4)continue;
    tuch(g,x-3,6,8,12+i*2,['#7d4334','#727262','','#98794d'][i]);
    R(g,x-2,7,1,9+i*2,'#b69a69');R(g,x+2,9,1,8,schatten)
   }
  }});
  // Umgedrehter Schemel mit Becher und dem letzten Stück Brot.
  ding(k,'stool',404,213,21,26,10,g=>{
   R(g,0,24,21,2,schatten);
   for(const a of [2,15]){R(g,a,11,4,14,dunkel);R(g,a,12,2,11,HOLZ[0])}
   brett(g,0,8,21,7,0);R(g,1,7,19,3,'#b08855');R(g,2,6,8,3,'#d09a55');R(g,3,5,5,2,'#e4b475');
   R(g,12,2,6,7,dunkel);R(g,13,3,4,5,'#786859');R(g,12,2,6,1,'#c7c1ae');R(g,17,4,3,2,eisen)
  });
  ding(k,'chest',521,322,32,21,13,g=>{
   brett(g,0,0,32,8,0);brett(g,0,8,32,13,1);
   for(let a of [4,24]){R(g,a,0,3,20,'#373535');R(g,a,1,1,18,eisen)}
   R(g,13,6,6,7,dunkel);R(g,14,7,4,5,'#ab864b');R(g,15,8,2,2,dunkel)
  })
 }
 function wand(k){
  B.gewoelbe(k,{id:'m-entry',x:16,w:216,fy:176,seed:4,treppe:{x:44,w:64,hoehe:81,stufen:9},fackeln:[211],loecher:[165]});
  B.gewoelbe(k,{id:'m-hall',x:292,w:364,fy:136,seed:42,fackeln:[421,539],loecher:[302,517]});
  k.bild({id:'m-sign',x:114,y:89,w:92,h:66,ebene:'hinten',flach:true,male(g){
   for(let i=0;i<2;i++){brett(g,i*2,8+i*16,90,16,i);text(g,T('spruch').split(' ').slice(i*2,i*2+2).join(' '),46,16+16*i,14,'#170f08',76)}
   text(g,T('m.whisper'),46,51,9,KREIDE,82)
  }});
  k.bild({id:'m-pipe',x:560,y:62,w:84,h:72,ebene:'hinten',flach:true,male(g){
   for(let i=0;i<19;i++){let x=54+(hs(i,3,51)*21|0);R(g,x,7,2,21+(hs(i,8,14)*42|0),'rgba(24,43,33,.38)')}
   for(let i=0;i<8;i++)R(g,65-i%3,6+i*3,2,4,'#261e15');
   brett(g,1,23,54,23,1);text(g,T('m.bath'),28,30,10,KREIDE,49);text(g,T('m.rain'),28,39,9,KREIDE,48);
   R(g,6,51,39,3,HOLZ[2]);tuch(g,9,50,12,21,'#967f60');tuch(g,28,50,9,14,'#805044')
  }});
  for(let i=0;i<2;i++)ding(k,'locker'+i,444+i*29,149+i*2,26,57,9,g=>spind(g,i));
  waschen(k);deko(k)
 }
 // Die Bettkante und Leiter stehen vor dem Tuch. Kein Teil eines benachbarten Bettes liegt in diesem Bild.
 function rahmen(g,i,oben){
  if(!oben){
   R(g,1,59,61,3,schatten);
   if(i===1||i===5){
    for(let x of [3,57]){R(g,x,26,3,32,dunkel);R(g,x,27,1,29,HOLZ[0]);R(g,x,26,3,2,i===1?hell:eisen)}
   }
   if(i===3){R(g,48,55,11,7,'#332823');R(g,49,56,9,2,'#897866');R(g,50,59,8,2,'#645340')}
   else if(i===4)for(let x=21;x<38;x+=9){R(g,x,56,7,5,dunkel);R(g,x+1,56,5,3,'#9c6443')}
   return
  }
  for(const x of [3,56]){
   R(g,x,0,4,62,dunkel);R(g,x+1,1,2,60,HOLZ[0]);R(g,x,0,4,2,hell);
   for(const y of [17,49]){R(g,x,y,4,4,i===2?'#484846':'#a18359');R(g,x,y+1,4,1,dunkel)}
  }
  const x=i===2?3:49;
  for(let j=0;j<5;j++){if(i===0&&j===3)continue;R(g,x,23+j*8,11,3,dunkel);R(g,x,23+j*8,10,1,'#ad8453')}
  R(g,x+(i===2?10:0),21,2,39,HOLZ[0])
 }
 function deckbild(p,b){
  const c=p.c,g=c.getContext('2d'),s=p.nr,f=DECKE[[2,0,3,1,4,0,2,1][s]];
  const kopf=b&&b.bild?kopfBild(b):null,seite=kopf&&s===1?kopfBild(b,true):null;
  g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
  for(let a=0;a<(s===1?6:2);a++){
   const ko=a>=3?seite:kopf;
   g.save();g.translate(a*BL,0);g.beginPath();g.rect(0,0,BL,32);g.clip();
   if(p.rechts){g.translate(BL,0);g.scale(-1,1)}
   if(ko){
    const roll=a>1?Math.min(3,a-1):0,hub=a===1||a===5?1:0;
    g.save();g.beginPath();g.rect(2,2,16,17);g.clip();
    g.translate(3+Math.min(2,roll),22-hub);g.rotate(-Math.PI/2);
    if(roll===3)g.translate(1,0)
    g.drawImage(ko.c,0,ko.top,24,23,0,0,24,23);g.restore();
    for(let x=17;x<55;x++){
     let y=4+Math.floor((x-17)/8)+(hs(x>>2,s,6)>.6?1:0)-(x<32?hub:0);
     if(x<33)y-=roll===2?3:roll===1?2:0;
     if(x>46&&x<53)y-=2;
     R(g,x,y,1,19-y,f[2]);R(g,x,y+1,1,15-y,f[0]);R(g,x,y+1,1,1,f[1]);
     if((x+s)%8===0)R(g,x,y+3,1,13-y,f[2])
    }
    R(g,17,5-hub,3,14+hub,f[1]);R(g,20,7-hub,1,11+hub,f[2]);
    for(let j=0;j<8;j++)R(g,22+j*4,17,2,1,f[1]);
    if(s===2||s===5)for(let j=0;j<3;j++){R(g,42+j*2,9,1,10,j===1?f[2]:hell)}
    if(s===7){R(g,26,12,5,2,'#4c241e');R(g,30,13,3,3,'#532922')}
    if(s%3!==1){const x=25+s*2;R(g,x,10,7,5,DECKE[(s+3)%5][1]);for(let j=0;j<3;j++)R(g,x+j*3,10,1,1,KREIDE)}
   }
   g.restore()
  }
  if(kopf)frei(kopf.c);if(seite)frei(seite.c)
 }
 function platzAn(k,p,z){
  const x=p.x,y=p.fy-32;
  const offset=p.nr<2?5:p.nr===3||p.nr===4?14:8;
  k.leben({id:'m-sleep-'+p.nr,rect:{x,y:y-14,w:BL,h:46},ebene:'sortiert',fy:p.fuss+.1,fps:10,male(g,t){
   if(!p.fertig)return;
   if(p.liegt){
    const u=(t+p.nr*.61)%(3.4+p.nr*.09),r=t%8;
    let a=u<1.5?1:0;
    if(p.nr===1){
     if(r>=2&&r<2.6)a=r<2.2?2:r<2.4?3:4;
     else if(r>=2.6&&r<6)a+=4;
     else if(r>=6&&r<6.4)a=r<6.2?3:2
    }
    g.drawImage(p.c,a*BL,0,BL,32,x,y,BL,32);
    if(!p.nr&&u<2)for(let i=0;i<2;i++){let d=Math.floor(u*7)-i*5;if(d>=0&&d<=9)g.drawImage(z,x+9+d,y-2-d,4+(d>>1),4+(d>>1))}
   }
   g.drawImage(p.schild,x+offset,y+20,offset===8?42:38,8)
  }})
 }
 function beschriften(p,name){
  const g=p.schild.getContext('2d');g.clearRect(0,0,84,16);
  const alt=T('m.old')[p.nr],neu=name?name.replace(/^(\S+)\s+(\S).*$/,'$1 $2.'):T('m.next');
  if(alt){text(g,alt,15,8,14,'#b49d83',29);R(g,0,8,30,2,'#cc9174')}
  text(g,neu,alt?57:42,8,16,KREIDE,alt?52:80)
 }
 function anmelden(k){
  B.gehkarte(k,boden,[{x:62,y:118,w:28,h:66}]);wand(k);
  k.wegnetz({knoten:weg.map(([x,y],i)=>({id:'p'+i,x,y})),kanten:weg.slice(1).map((_,i)=>['p'+i,'p'+(i+1)])});
  const pl=[],z=zett();let zahl=-1;
  k.bild({id:'m-board',x:320,y:60,w:88,h:61,ebene:'hinten',flach:true,male(g){
   g.save();g.scale(.5,.5);zaehltafel(g);g.restore()
  }});
  betten.forEach(([x,fy,n],i)=>{
   const start=pl.length;
   ding(k,'bed'+i,x,fy,63,62,18,g=>{
    for(let j=0;j<n;j++){
     g.save();if(i===2||i===3||i===5){g.translate(63,0);g.scale(-1,1)}
     pritsche(g,3,62-32*j,13*i+3*j,!j);g.restore();
     const p=pl[start+n-1-j];
     p.c=U.leinwand(BL*(p.nr===1?6:2),32);p.schild=U.leinwand(84,16);
     beschriften(p,p.name);p.fertig=true;
     if(p.liegt)deckbild(p,root.L4LEUTE.bild(p.wer))
    }
    rahmen(g,i,false)
   });
   if(n===2)k.bild({id:'m-rail'+i,x,y:fy-62,w:63,h:62,fy:fy+.2,flach:true,male:g=>rahmen(g,i,true)});
   for(let j=n-1;j>=0;j--){
    const p={nr:pl.length,x:x+3,fy:fy-j*32,fuss:fy,rechts:i===2||i===3||i===5};
    pl.push(p);platzAn(k,p,z)
   }
  });
  function zaehltafel(g){
   brett(g,0,0,176,122,1);R(g,6,6,164,110,'#22231f');
   text(g,fuell(T('tafel.z1'),{n:pl.length}),88,23,26,KREIDE,151);
   text(g,fuell(T('tafel.z2'),{n:zahl}),88,49,26,KREIDE,151);
   R(g,15,65,146,1,'#988e7c');text(g,T('tafel.z3'),88,80,22,'#ddc78d',152);text(g,T('m.count'),88,103,17,'#b9ad96',152)
  }
  function belegung(){
   // Oben ruht die Figurenliste. Nach einem Zeitwechsel entscheidet der laufende Plan.
   const ll=root.L4LEUTE,a=lesen(),hier=U.leute(id);
   const wer=a?a.hier.filter(n=>a.schlaf[n]).concat(a.hier.filter(n=>!a.schlaf[n])):hier.map(e=>e.id);
   if(zahl!==wer.length){
    zahl=wer.length;
    const b=k.bilder().find(b=>b.id==='m-board');if(b.img){b.male(b.img.getContext('2d'));k.neuZeichnen()}
   }
   pl.forEach((p,i)=>{
    const nr=wer[i],e=hier.find(o=>o.id===nr),q=e&&e.bild||nr&&ll.bild(nr),bild=q&&q.bild;
    const name=a&&nr?a.per[nr].name:e&&e.name,liegt=!!(bild&&(a?a.schlaf[nr]:e));
    if(p.name!==name){if(p.fertig)beschriften(p,name);p.name=name}
    if(p.fertig&&liegt&&(p.bild!==bild||!p.liegt))deckbild(p,q);
    p.wer=nr;p.liegt=liegt;p.bild=liegt?bild:null
   })
  }
  belegung();let zeit=0;U.takt(dt=>{zeit+=dt;if(zeit>=1){zeit=0;belegung()}});
  k.musterPlaetze=()=>pl
 }
 U.karte({id,ort:'barracks',name:T('karte'),sign:T('spruch'),w,h,zoom:1.1,fokus:{x:472,y:180},
  treppe:{rect:{x:44,y:96,w:64,h:92},tuer:{x:76,y:194},anker:{x:76,y:80},text:T('treppe')},
  boden(g,x,y,b,h){
   platten(g,x,y,b,h);
   for(const [bx,by] of betten)if(bx<x+b&&bx+70>x&&by>=y-8&&by<y+h+30){
    R(g,bx+2,by-17,62,19,schatten);stroh(g,bx-2,by-21,70,26,34,bx)
   }
   spuren(g,x,y,b,h)
  },anmelden})
}

function karteAn(){
 if(/[?&]sl4=muster(?:&|$)/.test(root.location&&root.location.search||''))return schlafsaal();
 typenAn();var platten=B.bodenMaler(G,{pfuetzen:[[470,324,7],[900,770,10],[86,560,7],[690,440,6]],licht:[[272,FA+18,46],[470,FA+18,44],[696,FA+18,44],[964,FA+18,44],[236,FC+18,46],[520,FC+18,46],[800,FC+18,46]],stufen:{x:TX0,w:TW,y:FA,n:3},knochen:[[960,448],[200,930]]});
 U.karte({id:ID,ort:'barracks',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:1,fokus:{x:250,y:210},grund:GRUND,
  treppe:{rect:{x:TX0,y:FA-80,w:TW,h:92},tuer:{x:TX0+TW/2,y:FA+22},anker:{x:TX0+TW/2,y:FA-96},text:T('treppe')},
  boden:function(g,x,y,w,h){platten(g,x,y,w,h);STROHPLATZ.forEach(function(q,i){if(q[1]>y&&q[1]-28<y+h)strohlager(g,q[0],q[1],i*17+2)});
   if(y<744&&y+h>640){g.globalAlpha=.4;[[480,644],[548,646],[616,643]].forEach(function(p){for(var i=0;i<56;i+=5){R(g,p[0]+i,p[1]+(i%3),4,1,KREIDE);R(g,p[0]+i,p[1]+26+(i%2),4,1,KREIDE)}for(i=0;i<26;i+=5){R(g,p[0],p[1]+i,1,4,KREIDE);R(g,p[0]+57,p[1]+i,1,4,KREIDE)}});g.globalAlpha=.6;schrift(g,T('plan.kreide'),578,690,11,KREIDE);g.globalAlpha=1}},      // Kreideplan für mehr Betten
  anmelden:anmelden})}
root.L4KASERNE={verteile:verteile,TYP:TYP,G:G,NETZ:NETZ,GRUND:GRUND,mess:M,bauen:bauen,drehen:drehen,abreissen:abreissen,person:person,plan:function(s){if(K)plan(!!s)},
 plaetze:function(){return PLAETZE.map(function(p){return{nr:p.nr,x:p.x,fy:p.fy,wer:p.wer,tot:p.tot,liegt:p.liegt,bett:!!p.raum,bild:!!p.cb}})},lage:function(){return{betten:NB,wohnen:LAGE.wohnen,schlaf:LAGE.schlaf,boden:LAGE.boden|0,ludus:LAGE.ludus,laufen:LAUF.length,schlange:SCHLANGE.length}},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-kaserne-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('unten-kaserne-en.json '+r.status);return r.json()}).then(function(t){TX=t;karteAn()}):Promise.reject(new Error('fetch'))).catch(function(e){M.fehler=String(e);if(root.console)console.warn('SL4 texts:',e)})};
})(typeof self!=='undefined'?self:this);
