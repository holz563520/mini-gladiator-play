// WAS DIE DATEI TUT: Alle 29 Regale der Waffenkammer unter Tage (WAFFENKAMMER_FAHRPLAN.md, Schritt WK3): self.L4REGALE. Malt jedes Regal mit der passenden Halterung und hält die Wand
// von selbst auf dem Stand des Weltkerns. Ohne diese Datei zeichnet waffenkammer.js (L4KAMMER) alle Regale wie das Musterstück aus WK2 und zeigt erfundene Ware.
// · Halterungen (ART): Schwerter und Dolche an Haken, Äxte und Keulen in Lederschlaufen, Hämmer kopfüber in Eisengabeln, Wurfäxte im Holzklotz, Speere, Dreizacke und Hellebarden im
//   Ständer, Wurfspeere im Lederköcher, Netze an zwei Nägeln, Bögen hochkant am Pflock, Armbrüste auf Winkeln, Schilde an Ketten, Helme auf Holzköpfen, Brustpanzer auf Büsten,
//   Schienen auf Dübeln, Schultern über der Stange, Gürtel zugeschnallt am Haken (GU3). Je Sorte 8 Plätze, das stärkste Stück links (bei zwei Reihen oben links).
// · Getragenes: auf freien Plätzen der helle Umriss mit Zettel (u.raus aus waffenkammer.js WK0), dazu ein Schild „Out with Probus +2“, an der Kiste „3 OUT“.
// · Leere Regale: nackte Halterungen, Spinnweben, ein trauriger Zettel (je Regal ein anderer), die Kiste leer.
// · Daten: Anfrage glaDaten({kammer:{was:'uebersicht'}}) beim Öffnen, alle 2 s und nach at3:waffenstand/at3:schmied, nur solange das Gewölbe offen ist. Verglichen wird je Regal eine kurze
//   Kennung; neu gemalt wird nur, was sich geändert hat, höchstens 3 ms je Bild, auf dieselbe Leinwand (kein Flackern). Fehlende Waffenbilder werden vorher einzeln nachgeholt.
// · Antippen: Raum → die Kamera fährt hin (0,45 s, jede Berührung bricht ab), steht sie schon dort, kommt die Karte des Raums (sie verdeckte sonst die vorderen Regale); Regal → Kamera ans Regal; die Karte nennt Zahlen, das beste Stück und wer etwas trägt. Die Liste kommt mit WK4.
// Texte sprache/waffen-regale-en.json. Notausschalter ?wk3=0 (auch ?wk=0). Werkzeug tools/wk-regale.cjs, Test tests/at3-wk3.cjs.
(function(root){
'use strict';
if(/[?&](wk|wk2|wk3)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var D=root.document,SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var H=null,R,hs,TX=null,K=null,JE=8,W=120,MITTE=60,PLAN={};
var M={neu:0,maxMs:0,abfragen:0,geholt:0,letzte:[]};
var HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EICHE=['#5b3a22','#47301b','#2c1d10','#6e4a2c'],EISEN=['#3a3a3e','#6a6b71','#8f9096'],LEDER=['#8d5a32','#5f3a1e','#b37a48'],TINTE='#1a1008',WEB='rgba(220,220,212,';
function jetzt(){return root.performance?root.performance.now():Date.now()}
function T(k){return TX&&TX[k]!=null?TX[k]:''}
function F(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:''})}

// ══════ Halterungen: je Sorte Art, Unterkante des Bretts und 8 Plätze {x (Mitte), y (Oberkante des Stücks oder der Halterung), l (Lage: 0 hängend, 1 Kopf oben, 2 hochkant)} ══════
function reihe(y,y2,l){var a=[];for(var i=0;i<JE;i++)a.push({x:Math.round(14.5+i*13),y:i&1&&y2!=null?y2:y,l:l|0});return a}
function zwei(y1,y2,l){var a=[];for(var i=0;i<JE;i++)a.push({x:20+(i&3)*27,y:i<4?y1:y2,l:l|0});return a}
function unten(y,l){return reihe(y,null,l).map(function(p){p.fuss=1;return p})}      // fuss: y ist die Standlinie, das Stück wächst nach oben
var ART={
 dagger:['haken',41,reihe(17)],short:['haken',45,reihe(17)],gladius:['haken',47,reihe(17)],long:['haken',51,reihe(17)],greatsword:['haken',55,reihe(17)],
 axe:['schlaufe',53,reihe(17,29)],doubleaxe:['schlaufe',53,reihe(17,29)],club:['schlaufe',48,reihe(17,25)],mace:['schlaufe',52,reihe(17,28)],hammer:['gabel',54,reihe(17,29,1)],throwaxe:['klotz',54,zwei(16,35)],
 spear:['staender',56,unten(52,1)],trident:['staender',56,unten(52,1)],halberd:['staender',56,unten(53,1)],javelin:['koecher',56,unten(51,1)],net:['netz',57,zwei(16,36)],
 bow:['bogen',45,reihe(18,null,2)],crossbow:['armbrust',56,zwei(17,37)],
 buckler:['kette',42,reihe(21,27)],smallshield:['kette',43,reihe(21,28)],roundshield:['kette',46,reihe(21,29)],scutum:['kette',47,reihe(21,29)],tower:['kette',50,reihe(21,29)],
 helm:['kopf',48,unten(38).map(function(p,i){p.y-=i&1?0:6;return p})],chestplate:['bueste',56,zwei(17,37)],arms:['duebel',46,unten(38)],legs:['duebel',49,unten(41)],shoulders:['stange',45,reihe(19,28)],belt:['guertel',56,zwei(18,37)]};
function art(q){return ART[q.id]||ART.gladius}

// ══════ Ein Stück an seinem Platz ══════
// Bild ohne Glättung: 0 wie geliefert, 1 gestürzt (Kopf oben), 2 um 90° gedreht. abdr = heller Umriss. Liefert den Kasten im Regalbild oder null, solange das Waffenbild fehlt.
function kasten(t,p){var w=p.l===2?t.h:t.w,h=p.l===2?t.w:t.h;return{x:Math.round(p.x-w/2),y:p.fuss?p.y-h:p.y,w:w,h:h}}
function teilMalen(g,t,quelle,x,y,l){var sx=quelle?0:t.x,sy=quelle?0:t.y,b=quelle||t.b;
 if(!l){g.drawImage(b,sx,sy,t.w,t.h,x,y,t.w,t.h);return}g.save();g.translate(x,y);
 if(l===1){g.translate(0,t.h);g.scale(1,-1)}else{g.translate(t.h,0);g.rotate(Math.PI/2)}g.drawImage(b,sx,sy,t.w,t.h,0,0,t.w,t.h);g.restore()}
function grau(p,q){var h={haken:26,schlaufe:20,gabel:20,staender:31,koecher:26,bogen:23}[q]||11;return{x:p.x-3,y:p.fuss?p.y-h:p.y,w:6,h:h}}
function stueck(g,s,p,a){var t=H.teil(s),k;if(!t){if(!H.mess.fehler)return null;k=grau(p,a);R(g,k.x+2,k.y,3,k.h,'rgba(150,150,150,.5)');return k}      // ohne Kampfkern: grauer Umriss statt Lücke
 k=kasten(t,p);if(s.pid){g.save();g.globalAlpha=.5;teilMalen(g,t,H.abdruck(s),k.x,k.y,p.l);g.restore()}else teilMalen(g,t,null,k.x,k.y,p.l);return k}

// ══════ Halterungen malen: hinten (vor den Stücken) und vorn (liegt über den Stücken) ══════
function nagel(g,x,y){R(g,x-1,y,3,3,TINTE);R(g,x-1,y,2,2,EISEN[1]);R(g,x-1,y,1,1,EISEN[2])}
function bord(g,y,h){R(g,8,y,W-16,h+1,TINTE);R(g,8,y,W-16,h,HOLZ[1]);R(g,8,y,W-16,1,HOLZ[3]);for(var i=0;i<9;i++)R(g,11+(hs(i,y,5)*94|0),y+1+(hs(i,y,6)*(h-1)|0),6,1,'rgba(30,16,8,.3)')}
var HINTEN={
 guertel:function(g,P){P.forEach(function(p){R(g,p.x-8,p.y-2,17,2,TINTE);R(g,p.x-8,p.y-2,17,1,HOLZ[3])})},
 haken:function(g,P){P.forEach(function(p){R(g,p.x-1,p.y-1,3,5,TINTE);R(g,p.x,p.y-1,1,4,EISEN[2]);R(g,p.x+1,p.y+3,1,1,EISEN[1])})},
 schlaufe:function(g,P){P.forEach(function(p){nagel(g,p.x,p.y-1);R(g,p.x-3,p.y+2,1,5,LEDER[1]);R(g,p.x+3,p.y+2,1,5,LEDER[1]);R(g,p.x-2,p.y+1,5,1,LEDER[1])})},
 gabel:function(g,P){P.forEach(function(p){R(g,p.x-5,p.y+9,11,1,TINTE);R(g,p.x-5,p.y+8,2,2,EISEN[1]);R(g,p.x+4,p.y+8,2,2,EISEN[1])})},
 klotz:function(g){[27,46].forEach(function(y){R(g,7,y+6,W-14,2,'rgba(0,0,0,.35)')})},
 staender:function(g){R(g,8,28,W-16,4,TINTE);R(g,8,28,W-16,3,HOLZ[2]);R(g,8,28,W-16,1,HOLZ[1])},
 koecher:function(g){R(g,9,37,W-18,17,TINTE);R(g,10,38,W-20,4,'#2c180c')},
 netz:function(g,P){P.forEach(function(p){nagel(g,p.x-7,p.y);nagel(g,p.x+7,p.y)})},
 bogen:function(g,P){P.forEach(function(p){R(g,p.x-2,p.y+9,5,5,TINTE);R(g,p.x-1,p.y+10,3,3,HOLZ[3])})},
 armbrust:function(g,P){P.forEach(function(p){[-6,5].forEach(function(d){R(g,p.x+d,p.y+3,2,6,TINTE);R(g,p.x+d,p.y+3,1,5,EISEN[1]);R(g,p.x+d,p.y+8,3,1,EISEN[2])})})},
 kette:function(g,P){R(g,8,16,W-16,3,TINTE);R(g,8,16,W-16,2,EISEN[0]);R(g,8,16,W-16,1,EISEN[1]);P.forEach(function(p){for(var y=17;y<p.y;y++)if((y-17)%3<2)R(g,p.x+((y-17)/3&1),y,1,1,EISEN[2]);R(g,p.x-1,p.y-1,3,2,EISEN[1])})},
 kopf:function(g,P){bord(g,42,4);P.forEach(function(p){R(g,p.x-1,p.y-3,3,45-p.y,TINTE);R(g,p.x-1,p.y-3,2,45-p.y,HOLZ[0]);R(g,p.x-3,40,7,2,HOLZ[2]);R(g,p.x-3,p.y-9,7,8,TINTE);R(g,p.x-2,p.y-9,5,7,HOLZ[0]);R(g,p.x-2,p.y-9,5,1,HOLZ[3]);R(g,p.x-1,p.y-6,1,1,TINTE);R(g,p.x+1,p.y-6,1,1,TINTE)})},
 bueste:function(g,P){[33,53].forEach(function(y){bord(g,y,2)});P.forEach(function(p){R(g,p.x-1,p.y+3,3,13,TINTE);R(g,p.x-1,p.y+3,2,13,HOLZ[0]);R(g,p.x-5,p.y+2,11,3,TINTE);R(g,p.x-5,p.y+2,11,2,HOLZ[0]);R(g,p.x-3,p.y+14,7,2,HOLZ[2])})},
 duebel:function(g,P){bord(g,P[0].y+1,4);P.forEach(function(p){R(g,p.x-2,p.y-12,5,13,TINTE);R(g,p.x-1,p.y-12,3,13,HOLZ[0]);R(g,p.x-1,p.y-12,3,1,HOLZ[3]);R(g,p.x-1,p.y-11,1,11,HOLZ[3])})},
 stange:function(g){[21,30].forEach(function(y){R(g,7,y,W-14,4,TINTE);R(g,7,y,W-14,3,HOLZ[0]);R(g,7,y,W-14,1,HOLZ[3])})}};
var VORN={
 guertel:function(g,P){P.forEach(function(p){R(g,p.x-1,p.y-1,3,3,TINTE);R(g,p.x-1,p.y-1,2,2,EISEN[1]);R(g,p.x-1,p.y-1,1,1,EISEN[2])})},
 schlaufe:function(g,P){P.forEach(function(p){R(g,p.x-3,p.y+6,7,3,TINTE);R(g,p.x-3,p.y+6,7,2,LEDER[0]);R(g,p.x-3,p.y+6,7,1,LEDER[2])})},
 gabel:function(g,P){P.forEach(function(p){[-3,2].forEach(function(d){R(g,p.x+d,p.y+9,2,3,TINTE);R(g,p.x+d,p.y+9,1,2,EISEN[2])})})},
 klotz:function(g){[27,46].forEach(function(y,j){R(g,6,y,W-12,7,TINTE);R(g,7,y,W-14,6,HOLZ[1]);R(g,7,y,W-14,1,HOLZ[3]);R(g,7,y+5,W-14,1,HOLZ[2]);for(var i=0;i<12;i++)R(g,10+(hs(i,j,31)*96|0),y+1+(hs(i,j,32)*4|0),5+(hs(i,j,33)*6|0),1,'rgba(30,16,8,.35)');
   R(g,6,y,5,7,TINTE);R(g,6,y+1,4,5,'#b08a54');R(g,7,y+2,2,3,'#8a6638');for(i=0;i<7;i++)R(g,16+(hs(i,j,34)*88|0),y,3,1,'#2a180c')})},                                  // alte Kerben im Holz
 staender:function(g,P){P.forEach(function(p){R(g,p.x-2,30,5,2,LEDER[1]);R(g,p.x-2,30,5,1,LEDER[0])});R(g,6,49,W-12,6,TINTE);R(g,7,49,W-14,5,HOLZ[0]);R(g,7,49,W-14,1,HOLZ[3]);P.forEach(function(p){R(g,p.x-2,49,5,1,'#2a180c')})},
 koecher:function(g){R(g,9,41,W-18,14,TINTE);R(g,10,41,W-20,13,LEDER[1]);R(g,10,41,W-20,2,LEDER[2]);for(var x=13;x<W-13;x+=4)R(g,x,44,2,1,LEDER[2]);[36,60,84].forEach(function(x){R(g,x-1,41,3,13,'#4a2c16');R(g,x,47,1,2,'#c89b3c')});for(var i=0;i<14;i++)R(g,12+(hs(i,1,41)*92|0),46+(hs(i,2,41)*7|0),3,1,'rgba(0,0,0,.2)')},
 netz:function(g,P){P.forEach(function(p){R(g,p.x-7,p.y,1,2,EISEN[2]);R(g,p.x+7,p.y,1,2,EISEN[2])})},
 bogen:function(g,P){P.forEach(function(p){R(g,p.x-1,p.y+10,3,2,HOLZ[3]);R(g,p.x-1,p.y+12,3,1,TINTE)})},
 armbrust:function(g,P){P.forEach(function(p){[-6,5].forEach(function(d){R(g,p.x+d,p.y+8,2,2,EISEN[2])})})},
 kette:function(g,P){P.forEach(function(p){R(g,p.x,p.y-1,1,2,EISEN[2])})}};

// ══════ Zettel und Zeichen am Stück ══════
function zeichen(g,s,k,p){var gr=s.kind==='weapon',kopfOben=p.l===1,y=kopfOben?Math.min(k.y+k.h-18,k.y+12):k.y+(k.h>15?7:3);
 if(s.pid){var zy=Math.min(k.y+k.h-3,49);R(g,p.x,zy-3,1,4,'#8d7443');R(g,p.x-5,zy,11,7,'#1f140b');R(g,p.x-4,zy+1,9,5,'#e3d3a6');R(g,p.x-3,zy+3,2,1,'#2a1a10');R(g,p.x,zy+3,1,1,'#2a1a10');R(g,p.x+2,zy+3,2,1,'#2a1a10');return}
 if(s.src==='loot'){if(gr)H.band(g,p.x,y-2,s);else if(s.kind==='shield')H.band(g,p.x,k.y-3,s);else H.band(g,k.x+k.w-2,k.y+k.h-7,s)}if(s.kills)H.kerben(g,p.x+(p.l===2?2:3),Math.min(y+1,40),s.kills);
 if(s.stufe>=1){R(g,p.x-1,k.y-2,3,2,'#a22a22');R(g,p.x+1,k.y-1,1,3,'#7d1f1a')}}

// ══════ Leeres Regal ══════
function spinnweb(g,x,y,r,dx,dy,a){for(var i=0;i<4;i++){var w=i/3*1.45+.06;for(var k=0;k<r;k+=1)R(g,Math.round(x+dx*Math.cos(w)*k),Math.round(y+dy*Math.sin(w)*k),1,1,WEB+a+')')}
 for(var q=4;q<r;q+=4)for(var b=0;b<=9;b++){var v=b/9*1.45+.06,rr=q-Math.sin((b%3)/3*3.14)*1.2;R(g,Math.round(x+dx*Math.cos(v)*rr),Math.round(y+dy*Math.sin(v)*rr),1,1,WEB+a*.8+')')}}
function traurig(g,q,yb){var L=T('leer'),n=0;H.REGALE.forEach(function(r,i){if(r.id===q.id)n=i});var t=Array.isArray(L)&&L.length?L[n%L.length]:'';
 spinnweb(g,6,11,15,1,1,.5);if(n&1)spinnweb(g,W-7,yb-3,12,-1,-1,.42);else spinnweb(g,W-7,11,11,-1,1,.45);
 if(!t)return;var z=String(t).split('|'),w=0;g.font='8px "AT3 Text",monospace';z.forEach(function(s){w=Math.max(w,g.measureText(s).width)});w=Math.ceil(w)+10;var h=z.length*9+6,x=Math.round(MITTE-w/2+(hs(n,1,9)-.5)*10),y=Math.round(Math.max(17,(16+yb-h)/2));
 g.save();g.translate(x+w/2,y+h/2);g.rotate((hs(n,2,9)<.5?-1:1)*.035);g.translate(-w/2,-h/2);R(g,1,2,w,h,'rgba(0,0,0,.4)');R(g,0,0,w,h,'#d9c99a');R(g,0,0,w,1,'#efe2bb');R(g,w-4,h-3,4,3,'#b7a675');R(g,w/2-1,-1,3,3,EISEN[1]);R(g,w/2-1,-1,1,1,EISEN[2]);
 H.zeilen(g,z,w/2,4,9,8,'#3a2616');g.restore()}

// ══════ Kiste: Füllstufe, nichts schwebt (jedes Stück steckt mindestens 3 Punkte im Holz oder liegt auf dem Haufen) ══════
function inKiste(d,vit){var f=(d.wand||[]).filter(function(s){return s&&!s.pid}).length;return Math.max(0,(d.frei!=null?d.frei:d.n-(d.getragen|0))-f-(vit|0))}
// Die Kiste steht vor dem Brett: ihr Inhalt reicht höchstens bis zur Unterkante der Stücke an der Wand, sonst verdeckt er die zweite Reihe
var TIEF={haken:{dagger:35,short:40,gladius:42,long:46,greatsword:50},schlaufe:49,gabel:50,klotz:53,staender:55,koecher:54,netz:56,bogen:41,armbrust:54,kette:43,kopf:46,bueste:55,duebel:46,stange:40,guertel:55};
function platzOben(q){var t=TIEF[art(q)[0]];if(typeof t==='object')t=t[q.id];return Math.max(10,q.h-22-t)}
function kiste(g,q,d,n){var w=84,h=26,x=MITTE-w/2,y=q.h-h-1,rand=y+5,st=H.stufeKiste(n),s=q.id.length*13+q.x,i,L=(d.wand||[]).filter(function(e){return e&&!e.pid&&H.teil(e)}),A=L.slice(-3).reverse(),l=art(q)[0]==='gabel'?0:art(q)[2][0].l,hoch=platzOben(q);
 function leg(t,cx,oben,dr){var hh=l===2?t.w:t.h,ww=l===2?t.h:t.w;g.save();g.translate(Math.round(cx),Math.round(oben+hh/2));g.rotate(dr);teilMalen(g,t,null,-ww/2,-hh/2,l);g.restore()}
 if(st&&A.length){var t0=H.teil(A[0]),lang=(l===2?t0.w:t0.h)>=16,zahl=[0,3,6,9,12,15][st];g.save();g.beginPath();g.rect(x-10,rand-hoch-3,w+20,hoch+5);g.clip();
  if(lang)for(i=0;i<zahl;i++){var t=H.teil(A[i%A.length]),hh=l===2?t.w:t.h,vis=Math.min(hh-4,hoch*(.5+.1*st)*(.72+.28*hs(i,2,s)));leg(t,x+9+((i+.5)/zahl+(hs(i,1,s)-.5)*.08)*(w-18),rand-vis,(hs(i,3,s)-.5)*.42)}
  else{var lagen=[0,1,2,2,3,4][st],hub=Math.min(5,Math.max(1,(hoch-7)/Math.max(1,lagen-1)));for(var e=lagen-1;e>=0;e--){var m=[0,3,5,7,7,8][st]-e;for(i=0;i<m;i++){t=H.teil(A[(i+e)%A.length]);hh=t.h;leg(t,x+9+e*4+((i+.5)/m+(hs(i,e+4,s)-.5)*.06)*(w-18-e*8),rand-Math.min(hh*.62,hoch)-e*hub,(hs(i,e+9,s)-.5)*.9)}}}
  g.restore()}
 R(g,x+2,y+h-1,w-2,3,'rgba(0,0,0,.4)');if(!st){R(g,x+4,y+2,w-8,4,'#140c06');R(g,x+4,y+2,w-8,1,HOLZ[2])}
 R(g,x,rand,w,h-5,'#1f140b');for(i=0;i<3;i++){R(g,x+1,rand+1+i*7,w-2,6,HOLZ[i&1?0:1]);R(g,x+1,rand+1+i*7,w-2,1,'rgba(255,225,170,.15)')}
 R(g,x+1,rand,w-2,2,HOLZ[3]);[x,x+w-5].forEach(function(ex){R(g,ex,rand,5,h-5,EISEN[0]);R(g,ex+1,rand+1,3,h-7,EISEN[1]);R(g,ex+2,rand+3,1,1,EISEN[2]);R(g,ex+2,y+h-4,1,1,EISEN[2])});
 R(g,x+8,rand+8,6,1,'#8d7443');R(g,x+7,rand+9,1,3,'#8d7443');R(g,x+14,rand+9,1,3,'#8d7443');
 var zt=String(n),zw=Math.max(20,zt.length*6+8),zx=MITTE-(zw>>1);R(g,zx+1,rand+6,zw,12,'rgba(0,0,0,.35)');R(g,zx,rand+5,zw,12,'#e3d3a6');R(g,zx,rand+5,zw,1,'#f2e6c4');R(g,MITTE-1,rand+4,2,2,EISEN[1]);H.zeilen(g,[zt],MITTE,rand+7,9,9,n?'#2a1a10':'#8a7a5a');
 if(!st)spinnweb(g,x+5,rand+1,9,1,1,.4);
 if(d.getragen){var ot=F(T('draussen'),{n:d.getragen});g.font='7px "AT3 Text",monospace';var ow=Math.min(26,Math.ceil(g.measureText(ot).width)+4),ox=x+w-6-ow;R(g,ox+1,rand+8,ow,9,'rgba(0,0,0,.35)');R(g,ox,rand+7,ow,9,'#c9b684');R(g,ox,rand+7,ow,1,'#e6d6a6');H.zeilen(g,[ot],ox+ow/2,rand+8,7,7,'#7d1f1a')}
 if(st===5&&A.length){t=H.teil(A[0]);hh=l===2?t.w:t.h;var quer=hh>=16?1.35:.5;leg(t,x-8,y+h-3-(hh>=16?hh/2+3:hh),-quer);leg(H.teil(A[A.length-1]),x+w+8,y+h-3-(hh>=16?hh/2+3:hh),quer)}}

// ══════ Das ganze Regal ══════
// Reihenfolge: Schatten, Pfosten, Brett, Schild mit Namen, Halterung hinten, Stücke, Halterung vorn, Zettel, zuletzt die Kiste davor.
function belegt(d){var a=(d.wand||[]).slice(0,JE).filter(Boolean),r=(d.raus||[]).filter(Boolean);while(a.length<JE&&r.length)a.push(r.shift());return a}
function name1(pid){if(typeof pid==='string'&&!/^\d+$/.test(pid))return pid.split(' ')[0];var G=root.AT3SPIEL&&root.AT3SPIEL.glad,p=G&&G.per&&G.per[pid];return p&&p.name?String(p.name).split(' ')[0]:''}
function malen(g,q,d){var A=art(q),a=A[0],yb=A[1],P=A[2],i,w=W,h=q.h,y0=8,s=hs(q.id.length,3,7)*99|0,S=belegt(d),B=[],leer=!S.length&&!inKiste(d,0);
 R(g,6,h-3,w-12,3,'rgba(0,0,0,.35)');
 if(q.reihe===1){[10,w-14].forEach(function(x){R(g,x,y0+6,4,h-y0-8,TINTE);R(g,x+1,y0+6,2,h-y0-9,HOLZ[1]);R(g,x-5,h-6,14,4,TINTE);R(g,x-4,h-6,12,3,HOLZ[2])});R(g,14,yb+4,w-28,3,TINTE);R(g,14,yb+4,w-28,2,HOLZ[1])}
 R(g,4,y0,w-8,yb-y0,TINTE);R(g,5,y0+1,w-10,yb-y0-2,EICHE[1]);for(i=0;i<(yb-y0)/6;i++)R(g,5,y0+2+i*6,w-10,1,'rgba(0,0,0,.18)');for(i=0;i<14;i++)R(g,7+(hs(i,1,s)*(w-24)|0),y0+3+(hs(i,2,s)*(yb-y0-6)|0),6+(hs(i,3,s)*10|0),1,'rgba(255,220,170,.06)');
 R(g,4,y0,w-8,2,EICHE[3]);R(g,4,y0,2,yb-y0,EICHE[3]);R(g,w-6,y0,2,yb-y0,EICHE[2]);R(g,4,yb-2,w-8,2,EICHE[2]);
 H.messingSchild(g,w/2-36,y0-6,72,12,H.regalName(q.id).toUpperCase(),9);
 HINTEN[a]&&HINTEN[a](g,P);for(i=0;i<S.length;i++)B[i]=stueck(g,S[i],P[i],a);VORN[a]&&VORN[a](g,P);
 for(i=0;i<S.length;i++)if(B[i])zeichen(g,S[i],B[i],P[i]);
 if(leer)traurig(g,q,yb);else{var fr=S.filter(function(e){return !e.pid}).length,ra=S.filter(function(e){return e.pid}),nm=ra.length&&name1(ra[0].pid);
  if(nm&&fr<=3){var t=F(T('mit'),{n:nm})+((d.getragen|0)>1?' +'+(d.getragen-1):'');g.font='8px "AT3 Text",monospace';var tw=Math.min(W-16,Math.ceil(g.measureText(t).width)+10),tx=W-8-tw,ty=yb-2;R(g,tx+1,ty+1,tw,11,'rgba(0,0,0,.4)');R(g,tx,ty,tw,11,'#e3d3a6');R(g,tx,ty,tw,1,'#f2e6c4');R(g,tx+3,ty+2,1,1,EISEN[0]);H.zeilen(g,[t],tx+tw/2,ty+2,8,8,'#3a2616')}}
 kiste(g,q,d,inKiste(d,VIT[q.id]))}

// ══════ Karten zum Antippen ══════
function beschreibe(q,d){var w=(d.wand||[]).filter(function(s){return s&&!s.pid}),k=inKiste(d,VIT[q.id]);if(!d.n)return T('karte.leer')||'';
 var t=F(T('karte.zahlen'),{w:w.length,k:k,t:d.getragen|0}),b=w[0],G=T('guete');if(b)t+=' '+F(T('karte.best'),{g:(G&&G[Math.min(G.length-1,b.q|0)])||'',p:b.power|0});
 var na=[];(d.raus||[]).concat((d.wand||[]).filter(function(s){return s&&s.pid})).forEach(function(s){var n=name1(s.pid);if(n&&na.indexOf(n)<0)na.push(n)});
 if(na.length){var z=na.slice(0,3),m=Math.max(0,(d.getragen|0)-z.length);t+=' '+F(T(m?'karte.mitMehr':'karte.mit'),{n:z.join(', '),m:m})}return t}
function ortNeu(q,d){var o=K&&K.ortVon('wk-regal-'+q.id);if(o)o.sub=beschreibe(q,d)+(H.daten().muster&&q.id==='gladius'?' · '+H.text('regal.muster'):'')}
function raumNeu(){var D2=H.daten();if(!K||D2.muster)return;var Z={};H.REGALE.forEach(function(q){Z[q.raum]=(Z[q.raum]||0)+((D2.regale[q.id]||{}).n|0)});
 Object.keys(Z).forEach(function(r){var o=K.ortVon('wk-'+r);if(o)o.sub=(H.text('ort.'+r).sub||'')+' '+F(T(Z[r]===1?'raum.eins':Z[r]?'raum.zahl':'raum.leer'),{n:Z[r]})})}

// ══════ Stand aus dem Weltkern ══════
var STAND=null,VIT={},KENN={},VKENN=[],LKENN="",MAL=[],LAUF=0,UNTERWEGS=false,SEIT=0;
function kern(){var S=root.AT3SPIEL,k=S&&typeof S.kern==='function'&&S.kern();return k&&k.glaDaten?k:null}
function imSpiel(){return !!root.AT3SPIEL}
function norm(s){if(!s)return null;var o={};for(var k in s)o[k]=s[k];o.zustand=(s.zustand==null?100:s.zustand)/100;o.pid=s.pid||null;return o}      // Weltkern: Zustand in Prozent, KK.waffenbild: 0 bis 1
function umformen(u){var o={regale:{},vitrinen:(u&&u.vitrinen||[]).map(norm),verloren:(u&&u.verloren||[]).slice(0,2),ehre:(u&&u.ehre||[]).map(norm),muster:false};(u&&u.regale||[]).forEach(function(r){o.regale[r.id]={n:r.n|0,frei:r.frei|0,getragen:r.getragen|0,ehre:r.ehre|0,wand:(r.wand||[]).map(norm),raus:(r.raus||[]).map(norm)}});return o}
function vitZahl(D2){var v={};(D2.vitrinen||[]).forEach(function(s){if(s&&!s.pid){var id=H.regalVon(s);if(id)v[id]=(v[id]||0)+1}});for(var k in D2.regale)if(D2.regale[k].ehre)v[k]=(v[k]||0)+D2.regale[k].ehre;return v}      // liegt in der Vitrine, also nicht in der Kiste; ehre (NG8): steht auf dem Ehrenplatz
function kennTeil(s){return s?[H.schluessel(s),s.id,s.pid||'',s.pid?name1(s.pid):'',s.src==='loot'?1:0,Math.min(11,s.kills|0),s.power|0].join(','):''}
function kennung(id,d,v){return [d.n|0,d.frei|0,d.getragen|0,v|0].concat((d.wand||[]).map(kennTeil),'/',(d.raus||[]).map(kennTeil)).join(';')}
function vKenn(s){return s?kennTeil(s)+','+(s.kills|0)+','+(s.name||'')+','+(s.marke||'')+','+(s.stufe|0):''}
function lKenn(D2){return (D2.verloren||[]).map(function(e){return e.id+':'+e.tag}).join(';')}      // WK6: Schilder verlorener Legenden
function merken(){var D2=H.daten();VIT=vitZahl(D2);KENN={};H.REGALE.forEach(function(q){KENN[q.id]=kennung(q.id,D2.regale[q.id]||{},VIT[q.id])});VKENN=H.VITRINEN.map(function(v){return vKenn(D2.vitrinen[v.nr])});LKENN=lKenn(D2)}
// neuen Stand anwenden: nur geänderte Regale und Vitrinen, erst fehlende Waffenbilder holen, dann malen
function anwenden(N){if(!K||!H.offen())return Promise.resolve([]);var D2=H.daten(),v=vitZahl(N),neu=[],vit=[],zahl=false;
 H.REGALE.forEach(function(q){var d=N.regale[q.id]||{n:0,wand:[]},k=kennung(q.id,d,v[q.id]);if(k!==KENN[q.id]||D2.muster)neu.push(q.id)});
 H.VITRINEN.forEach(function(p){if(vKenn(N.vitrinen[p.nr])!==VKENN[p.nr]||D2.muster)vit.push(p.nr)});if(!vit.length&&lKenn(N)!==LKENN)vit.push(0);
 D2.ehre=N.ehre||[];if(root.AT3ARSENALBUCH)root.AT3ARSENALBUCH.setzen(D2.ehre);
 if(!neu.length&&!vit.length){M.letzte=[];return Promise.resolve([])}
 var stk=[];neu.forEach(function(id){var d=N.regale[id]||{};stk=stk.concat(d.wand||[],d.raus||[])});vit.forEach(function(nr){stk.push(N.vitrinen[nr])});
 var lauf=++LAUF,kk=K;return H.bilderHolen(stk.filter(Boolean)).catch(function(e){if(root.console)console.warn('WK3 pictures:',e)}).then(function(){if(lauf!==LAUF||K!==kk||!K)return [];
  D2.muster=false;D2.regale=N.regale;D2.vitrinen=N.vitrinen;D2.verloren=N.verloren||[];merken();neu.forEach(function(id){planen('r',id);ortNeu(H.REG[id],N.regale[id]||{n:0,wand:[]})});vit.forEach(function(nr){planen('v',nr)});raumNeu();M.letzte=neu.slice();return neu})}
function planen(a,id){for(var i=0;i<MAL.length;i++)if(MAL[i][0]===a&&MAL[i][1]===id)return;MAL.push([a,id])}
function abarbeiten(ms){var t0=jetzt();while(MAL.length&&K){var m=MAL.shift(),t1=jetzt();if(m[0]==='r')H.regalNeu(m[1]);else H.vitrineSetzen(m[1]);var dt=jetzt()-t1;M.neu++;M.maxMs=Math.max(M.maxMs,dt);if(jetzt()-t0>=ms)break}}
function alle(){H.REGALE.forEach(function(q){planen('r',q.id)});H.VITRINEN.forEach(function(v){planen('v',v.nr)})}
function frage(){var k=kern();if(!k||UNTERWEGS||!H)return Promise.resolve(null);UNTERWEGS=true;M.abfragen++;SEIT=0;
 return k.glaDaten({kammer:{was:'uebersicht'}}).then(function(u){UNTERWEGS=false;if(!u||!u.regale)return null;M.geholt++;STAND=u;return anwenden(umformen(u))},function(e){UNTERWEGS=false;if(root.console)console.warn('WK3 stock:',e);return null})}
// Quelle für L4KAMMER beim Öffnen: letzter bekannter Stand; im Spiel nie das erfundene Musterstück
function daten(){if(STAND)return umformen(STAND);return imSpiel()?{regale:{},vitrinen:[],muster:false}:null}
['at3:waffenstand','at3:schmied'].forEach(function(n){if(root.addEventListener)root.addEventListener(n,function(){if(K)SEIT=Math.max(SEIT,1.7)})});      // gleich nach Verkauf oder Kauf

// ══════ Kamerafahrt ══════
var FAHRT=null;
function weich(u){return u*u*(3-2*u)}
function fahre(x,y,z){if(!K)return false;var c=K.kamera();z=Math.max(c.zmin,Math.min(c.zmax,z));var bw=c.cw/z/2,bh=c.ch/z/2;x=bw*2>=K.W?K.W/2:Math.max(bw,Math.min(K.W-bw,x));y=bh*2>=K.H?K.H/2:Math.max(bh,Math.min(K.H-bh,y));      // Ziel schon innerhalb der Karte, sonst ruckt das Ende
 if(Math.abs(c.z/z-1)<.02&&Math.hypot(c.x-x,c.y-y)*z<12)return false;      // schon da
 FAHRT={t:0,d:.45,a:[c.x,c.y,c.z],b:[x,y,z]};return true}
function fahrtSchritt(dt){if(!FAHRT||!K)return;FAHRT.t+=dt;var u=Math.min(1,FAHRT.t/FAHRT.d),e=weich(u),a=FAHRT.a,b=FAHRT.b,z=a[2]*Math.pow(b[2]/a[2],e),k=Math.abs(1/b[2]-1/a[2])<1e-4?e:(1/z-1/a[2])/(1/b[2]-1/a[2]);      // Mitte läuft im gleichen Maß wie der Ausschnitt
 K.kamera({x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,z:z});if(u>=1)FAHRT=null}
function zuRaum(id){var r=H.RAEUME[id]&&H.rect(id),c;if(!K||!r)return false;c=K.kamera();var z=Math.max(.7,Math.min(2.2,c.cw/(r.w+12),c.ch/(H.WAND+r.h)*1.25)),drin=Math.abs(c.x-r.x-r.w/2)<r.w/2&&c.y>r.y-H.WAND&&c.y<r.y+r.h;
 if(drin&&c.z>z*1.25)return false;return fahre(r.x+r.w/2,r.y+24,z)}      // steht man schon nah im Raum, bleibt die Kamera
function zuRegal(id){var q=H.REG[id],c;if(!K||!q)return false;c=K.kamera();if(c.z>=1.9&&Math.abs(c.x-q.x-q.w/2)<c.cw/c.z/3&&Math.abs(c.y-q.fy+q.h/2)<c.ch/c.z/3)return false;return fahre(q.x+q.w/2,q.fy-q.h/2+16,Math.max(c.z,Math.min(2.6,c.cw/(q.w+24))))}
if(root.addEventListener)root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{};if(!K||d.karte!=='waffenkammer')return;var m=/^wk-regal-(.+)$/.exec(d.id);if(m){zuRegal(m[1]);return}m=/^wk-([a-z]+)$/.exec(d.id);if(m&&H.RAEUME[m[1]]&&zuRaum(m[1])){if(ev.preventDefault)ev.preventDefault();var e=D.querySelector('.l4u .l4karte');if(e)e.hidden=true}});

// ══════ Anschluss an L4KAMMER ══════
function mit(h){H=h;R=h.R;hs=h.hs}
function auf(k,takt){K=k;MAL=[];FAHRT=null;SEIT=0;merken();var D2=H.daten();H.REGALE.forEach(function(q){ortNeu(q,D2.regale[q.id]||{n:0,wand:[]})});raumNeu();
 var cv=K._cv&&K._cv(),stopp=function(){FAHRT=null};if(cv&&cv.addEventListener){cv.addEventListener('pointerdown',stopp);cv.addEventListener('wheel',stopp,{passive:true})}
 takt(function(dt){if(!K)return;fahrtSchritt(dt);if(MAL.length)abarbeiten(3);SEIT+=dt;if(SEIT>=2&&!MAL.length)frage()});frage()}
function zu(){LAUF++;K=null;MAL=[];FAHRT=null}
root.L4REGALE={mit:mit,auf:auf,zu:zu,malen:malen,alle:alle,daten:daten,anwenden:function(u){STAND=u;return anwenden(umformen(u))},ruhig:function(){return !MAL.length},fertig:function(){abarbeiten(1e9)},frage:frage,
 zuRaum:zuRaum,zuRegal:zuRegal,faehrt:function(){return !!FAHRT},inKiste:inKiste,belegt:belegt,kasten:kasten,ART:ART,umformen:umformen,mess:M,
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/waffen-regale-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('texts '+r.status);return r.json()}).then(function(t){TX=t}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('WK3 texts:',e)})};
})(typeof self!=='undefined'?self:this);
