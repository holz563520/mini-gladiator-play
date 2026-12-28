// WAS DIE DATEI TUT: Der Goldhaufen der Schatzkammer (AT3 Schritte SC1 und SC3, SCHATZKAMMER_FAHRPLAN.md, Schnittstelle Teil 2): alle zehn Stufen und der Übergang zwischen ihnen. self.AT3HAUFEN, nur Hauptkern.
// Der Haufen ist ein Höhenfeld: Jede Münze liegt auf der Oberfläche, ihr Ton kommt aus Neigung, Mulde und dem Schein der vier Fackeln. Gemalt wird von hinten nach vorn in einen eigenen Punktspeicher (kein Canvas-Aufruf je Münze),
// daneben steht je Bildpunkt die Bodentiefe. Aus ihr schneidet „vorn“ das Gold, das vor einem Ding oder einer Figur liegt: So steckt alles richtig darin, auch was sich bewegt, ohne den Haufen neu zu malen.
//  AT3HAUFEN.male(stufe, 'hinten'|'vorn'|'schein') → Erzeuger, gibt nach höchstens 4 ms ab. Ergebnis (return):
//    hinten: {bild, x, y, w, h, muenzen}, in Stufe 1 bild null (kein Haufen, das Mosaik bleibt frei) und boden {bild, x, y, w, h} = Fundstücke auf dem Boden · vorn: {schnitt(v, x, y, w, h) → Leinwand oder null} (braucht hinten derselben Stufe) · schein: {bilder:[3], x, y, z} Goldglut in Viertelgröße
//  AT3HAUFEN.hoehe(stufe, x, y) → Goldhöhe in Weltpunkten an einer Bodenstelle · glanz(stufe) → feste Plätze für Funken [[x, y], …] in Bildpunkten · frei(stufe) gibt Speicher ab
//  AT3HAUFEN.ort(stufe) → feste Plätze der Stufe in Bildpunkten: alltag, kippen, bad, wanne (0–4 Füllung, null = keine Wanne mehr), sinkBad, sinkBob, sinkAt, amph, wein, maus [x, v, Dicke], bob, at, pfahl [[x, v, Zeilen]], kiste(Goldhöhe, id) = wie tief ein Behälter einsinkt, abfluss 0|1
//  AT3HAUFEN.uebergang(von, nach) → Erzeuger, malt beide Stufen in Häppchen (falls nötig), Ergebnis: das Bild dazwischen, auch über mehrere Stufen und in beide Richtungen
//    {dauer (s), bild, x, y, w, h · vor(u) u 0–1 deckt weiter auf, gibt [x, y, w, h] der geänderten Stelle oder null · muenzen(u) → [[x, y, v, Lage 0–3], …] höchstens 44 rutschende Münzen · anteil(u, x, y) 0–1 wie weit das neue Bild an dieser Bodenstelle schon da ist · hoehe(u, x, y) Goldhöhe dazwischen in Weltpunkten,
//     damit Leute und Behälter mitsteigen · schnitt(v, x, y, w, h) wie bei vorn · ende() springt ans Ziel · frei()}. Mit der Rückgabe ist das Bild der alten Stufe schon abgegeben, am Schluss ende(), frei() und AT3HAUFEN.frei(von).
//  AT3HAUFEN.Pinsel(w, h) → kleiner Punktmaler für alle Dinge der Kammer (truhen.js, zahlen.js, licht.js): r, p, zyl, dreh, kugel, viel, li, stoff, rand, bild
// GRAFIKSTIL (Thomas, 28.12.2026, Regel oben in KOEPFE_FAHRPLAN.md): ein Punkt der Zeichnung = ein Weltpunkt = ein Figurenpunkt, also immer 2 × 2 Bildpunkte. Wenige klare Flächen, höchstens sieben Töne je Material, kein Punktraster zwischen den Tönen, kein Rauschen.
// Maße werden überall in Bildpunkten angegeben (780 × 1580 = 390 × 790 Weltpunkte), der Pinsel legt sie auf ganze Weltpunkte. GRENZE: Über Zeile 600 liegt nie Gold, dort stehen Zählbrett (bis 596) und Zahlenwand.
(function(root){
'use strict';
var D=root.document,B=780,H=1580,OBEN=590,GRENZE=600,O='#22150c';
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:Date.now;
function hs(n){var x=Math.imul((n*977.13+7.7)|0,0x9E3779B1);x^=x>>>15;x=Math.imul(x,0x85EBCA6B);x^=x>>>13;x=Math.imul(x,0xC2B2AE35);x^=x>>>16;return(x>>>0)/4294967296}   /* fester Zufall, viel schneller als über den Sinus */
var FARBE={};function F(c){var k=FARBE[c];if(k!==undefined)return k;var a=255,s=c;if(c[0]==='#'){if(c.length===4)s=c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];if(c.length===9){a=parseInt(c.slice(7),16);s=c.slice(0,7)}var n=parseInt(s.slice(1),16);k=((a<<24)|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0}else k=0;return FARBE[c]=k}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}

// ══════ Pinsel: ein Punkt = ein Weltpunkt, klare Flächen, dunkler Umriss von selbst ══════
function Pinsel(w,h){this.w=Math.ceil(w/2);this.h=Math.ceil(h/2);this.d=new Uint32Array(this.w*this.h)}
var Q=Pinsel.prototype;
Q.p=function(x,y,c){x=Math.floor(x/2);y=Math.floor(y/2);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=F(c);return this};
Q.r=function(x,y,w,h,c){var a=Math.round(x/2),j=Math.round(y/2),b=Math.max(a+1,Math.round((x+w)/2)),e=Math.max(j+1,Math.round((y+h)/2)),k=F(c);a=Math.max(0,a);b=Math.min(this.w,b);for(j=Math.max(0,j);j<Math.min(this.h,e);j++)this.d.fill(k,j*this.w+a,j*this.w+Math.max(a,b));return this};
Q.zelle=function(x,y,R,t){if(x<0||y<0||x>=this.w||y>=this.h)return;var n=R.length-1;this.d[y*this.w+x]=(R.f||(R.f=R.map(F)))[Math.round((t<0?0:t>1?1:t)*n)]};
Q.ton=function(x,y,R,t){this.zelle(Math.floor(x/2),Math.floor(y/2),R,t)};
// Körper aus Zeilen: halbe Breite b(u) von oben (u 0) nach unten (1); Licht von links oben in drei bis fünf klaren Streifen
Q.dreh=function(cx,y,h,b,R,o){o=o||{};var li=o.licht==null?-.42:o.licht,y0=Math.round(y/2),n=Math.max(1,Math.round(h/2)),c=cx/2;for(var j=0;j<n;j++){var q=b(n>1?j/(n-1):.5)/2;for(var x=Math.round(c-q);x<Math.max(Math.round(c-q)+1,Math.round(c+q));x++){var u=(x+.5-c)/(q||1);this.zelle(x,y0+j,R,.88-Math.pow(Math.abs(u-li)/1.42,1.3)*.9-(o.unten||0)*(j/n))}}return this};
Q.zyl=function(x,y,w,h,R,o){return this.dreh(x+w/2,y,h,function(){return w/2},R,o)};
Q.kugel=function(cx,cy,rx,ry,R,o){return this.dreh(cx,cy-ry,ry*2,function(u){var v=(u*2-1)*.96;return rx*Math.sqrt(Math.max(0,1-v*v))},R,Object.assign({unten:.35},o))};
// Vieleck, Farbe oder Farbreihe mit Tonfunktion t(x, y)
Q.viel=function(L,R,t){var y0=1e9,y1=-1e9,i;for(i=0;i<L.length;i++){y0=Math.min(y0,L[i][1]/2);y1=Math.max(y1,L[i][1]/2)}for(var y=Math.max(0,Math.floor(y0));y<=Math.min(this.h-1,y1);y++){var X=[],yy=y+.5;for(i=0;i<L.length;i++){var a=L[i],b=L[(i+1)%L.length],ay=a[1]/2,by=b[1]/2;if((ay<=yy)!==(by<=yy))X.push(a[0]/2+(yy-ay)/(by-ay)*(b[0]-a[0])/2)}X.sort(function(m,n){return m-n});
  for(i=0;i+1<X.length;i+=2)for(var x=Math.max(0,Math.round(X[i]));x<Math.min(this.w,Math.round(X[i+1]));x++)if(typeof R==='string')this.d[y*this.w+x]=F(R);else this.zelle(x,y,R,t?t(x*2,y*2):.6)}return this};
Q.li=function(x0,y0,x1,y1,c,w){w=Math.max(2,w||2);var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),2)/2,o=(w-2)/2;for(var i=0;i<=n;i++)this.r(x0+(x1-x0)*i/n-o,y0+(y1-y0)*i/n-o,w,w,c);return this};
// Fläche: Grundton, helle Kante oben links, dunkle unten rechts, dazu wenige klare Spuren: holz (kurze Fasern), stein (Kerben), metall (ein Glanzstreifen), papier (Knick)
Q.stoff=function(x,y,w,h,R,art,s){s=s||1;var a=Math.round(x/2),j=Math.round(y/2),b=Math.max(a+1,Math.round((x+w)/2)),e=Math.max(j+1,Math.round((y+h)/2)),n=R.length-1,B2=b-a,H2=e-j,g=Math.round(n*.55),i,k,q=this;
 function z(u,v,t){if(u>=0&&v>=0&&u<B2&&v<H2)q.zelle(a+u,j+v,R,Math.max(0,Math.min(n,t))/n)}
 for(k=0;k<H2;k++)for(i=0;i<B2;i++)z(i,k,g+(H2>2&&k===0?1:0)-(H2>3&&k===H2-1?1:0)-(H2>1&&B2>3&&i===B2-1?1:0));
 if(art==='metall'&&B2>5){var gl=Math.max(1,Math.round(B2*.2));for(k=0;k<H2-1;k++){z(gl,k,g+1);if(B2>14)z(gl+1,k,g+1)}}
 else if(art==='holz')for(i=0;i<B2*H2/46;i++){var u=hs(s*31+i*7)*B2|0,v=1+(hs(s*17+i*13)*(H2-2)|0),l=3+hs(i*5+s)*5|0;if(H2>3||B2>12)for(k=0;k<l;k++)z(B2>=H2?u+k:u,B2>=H2?v:v+k,g-1)}
 else if(art==='stein')for(i=0;i<B2*H2/130;i++){u=2+hs(s*31+i*7)*(B2-5)|0;v=1+(hs(s*17+i*13)*(H2-3)|0);z(u,v,g-1);z(u+1,v,g-1);z(u+1,v+1,g-1)}return this};
Q.rand=function(c){var w=this.w,h=this.h,d=this.d,e=new Uint32Array(d),k=F(c||O);for(var y=0;y<h;y++)for(var x=0;x<w;x++){var i=y*w+x;if(d[i])continue;if(x&&d[i-1]||x<w-1&&d[i+1]||y&&d[i-w]||y<h-1&&d[i+w])e[i]=k}this.d=e;return this};
Q.klein=function(){var c=leinwand(this.w,this.h),g=c.getContext('2d'),I=new ImageData(this.w,this.h);new Uint32Array(I.data.buffer).set(this.d);g.putImageData(I,0,0);return c};
Q.bild=function(){return gross(this.klein())};
function gross(c){var C=leinwand(c.width*2,c.height*2),g=C.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,C.width,C.height);return C}

// ══════ Farben ══════
var AU=['#3b200b','#6f4410','#a06a18','#c88e29','#e6b642','#f8da76','#fff4bc'],AG=['#24262c','#454952','#6b717c','#9197a1','#b7bdc8','#d8dadb','#f3f2ea'],CU=['#321409','#5c2a14','#8a4522','#b26234','#d08650','#e8ad7c','#fbdcb8'];
var RM={gold:AU.slice(1),silber:AG.slice(1),kupfer:CU.slice(0,6),knochen:['#6b5f47','#8f8264','#b3a684','#d2c6a4','#e8dfc2','#f8f2dc'],marmor:['#5d584e','#7d776a','#a09a8b','#beb8a8','#d8d3c4','#ece8dc','#fbf9f0'],holz:['#38210f','#50301a','#6b4524','#86592f','#a3743f','#bf9054'],rot:['#4c0d16','#701621','#96222d','#b93a40','#d65f5c'],blau:['#12323e','#1c4c5c','#2f7284','#4b9cac','#83cad2'],gruen:['#123622','#1d5233','#2f7a4a','#4ea56a','#8bd09a'],lila:['#271430','#3f2150','#5c3474','#7e5098','#a67fc0'],papier:['#a8966c','#c8b88e','#e0d3ac','#f0e6c6','#fbf5de']};
var AU32=AU.map(F),AG32=AG.map(F),CU32=CU.map(F);

// ══════ Fundstücke: was zwischen den Münzen steckt ══════
var DING={
 kelch:function(){var q=new Pinsel(30,42);q.dreh(15,2,17,function(u){return 12.5-u*u*7},RM.gold);q.r(3,2,24,2,'#f8da76');q.r(5,4,20,2,'#6f4410');q.zyl(13,19,4,12,RM.gold);q.kugel(15,24,4,3,RM.gold);q.dreh(15,31,8,function(u){return 4+u*7},RM.gold);[[7,'#b93a40'],[14,'#4b9cac'],[21,'#4ea56a']].forEach(function(a){q.r(a[0],9,4,5,'#6f4410');q.r(a[0],9,3,4,a[1]);q.p(a[0],9,'#fff')});return q.rand()},
 krone:function(){var q=new Pinsel(46,36);for(var i=0;i<5;i++){var x=3+i*10;q.viel([[x-3,22],[x,5],[x+3,22]],RM.gold,function(a,b){return .9-b/40});q.kugel(x,5,3,3,i%2?RM.silber:RM.rot)}q.dreh(22,19,14,function(){return 21},RM.gold);q.r(2,19,41,2,'#f8da76');q.r(2,30,41,2,'#a06a18');for(i=0;i<5;i++){q.r(5+i*8,23,5,5,'#6f4410');q.r(5+i*8,23,4,4,['#b93a40','#4b9cac','#4ea56a','#7e5098','#b93a40'][i]);q.p(5+i*8,23,'#fff')}return q.rand()},
 hand:function(){var q=new Pinsel(26,46);q.zyl(9,24,8,22,RM.knochen);q.r(11,30,1,16,'#8f8264');[[3,8,17],[8,3,20],[13,2,21],[18,6,17]].forEach(function(a,i){q.zyl(a[0],a[1],4,a[2],RM.knochen);[.34,.66].forEach(function(u){q.r(a[0],a[1]+a[2]*u,4,1,'#6b5f47')})});q.li(8,25,2,19,'#d2c6a4',3);q.r(12,15,6,4,'#e6b642');q.r(13,11,4,4,'#b93a40');q.p(13,11,'#fff');return q.rand()},
 leuchter:function(){var q=new Pinsel(52,62);q.zyl(24,14,4,38,RM.silber);q.kugel(26,30,5,4,RM.silber);q.dreh(26,52,8,function(u){return 5+u*9},RM.silber);for(var i=0;i<=20;i++){var u=i/20*Math.PI;q.r(26-Math.sin(u/2)*20-1,24+Math.sin(u)*7,3,3,i%4?'#92969e':'#ccd0d4');q.r(26+Math.sin(u/2)*20-1,24+Math.sin(u)*7,3,3,i%4?'#70737c':'#b2b6bc')}[6,26,46].forEach(function(x,i){q.r(x-5,14+(i===1?-4:4),10,3,'#e2e5e6');q.zyl(x-2,(i===1?0:6),5,i===1?10:12,RM.papier);q.r(x+2,(i===1?5:12),2,6,'#e0d3ac')});return q.rand()},
 lyra:function(){var q=new Pinsel(44,54);for(var i=0;i<=30;i++){var u=i/30,a=Math.sin(u*3)*7;q.r(8-a+u*4,4+u*34,4,3,AU[4+(i%3?0:1)]);q.r(33+a-u*4,4+u*34,4,3,AU[3+(i%4?0:1)])}q.r(4,8,37,4,'#c88e29');q.r(4,8,37,1,'#f8da76');q.dreh(22,34,17,function(u){return 15*Math.sin(.6+u*2.2)},RM.holz);for(i=0;i<6;i++)if(i!==3)q.r(13+i*3.6,12,1,26,'#f0e6c6');q.li(24,12,30,22,'#f0e6c6');return q.rand()},
 vase:function(){var q=new Pinsel(38,56);q.dreh(19,4,50,function(u){return u<.16?8-u*20:5+Math.sin((u-.16)*3.5)*13},RM.kupfer);q.r(9,2,20,3,'#ebb57a');q.dreh(19,23,12,function(){return 15},['#1c1210','#2c1c16','#3e2a20']);for(var i=0;i<6;i++){q.r(6+i*5,26,3,2,'#dd9858');q.r(7+i*5,28,1,4,'#dd9858');q.r(6+i*5,32,3,1,'#dd9858')}return q.rand()},
 truhe:function(){var q=new Pinsel(62,50);q.stoff(4,24,54,24,RM.holz,'holz',4);q.viel([[4,20],[10,4],[52,4],[58,20]],RM.holz,function(x,y){return .3+y/60});for(var i=0;i<40;i++)q.r(7+hs(i)*44,18+hs(i*3)*6,6,2,AU[3+(i%3)]);[4,28,53].forEach(function(x){q.r(x,24,5,24,'#50515a');q.r(x,24,1,24,'#92969e');q.p(x+2,28,'#ccd0d4');q.p(x+2,44,'#ccd0d4')});q.r(26,28,10,11,O);q.r(27,29,8,9,'#c88e29');q.r(30,32,2,4,O);return q.rand()},
 barren:function(){var q=new Pinsel(56,30);[[2,17],[28,17],[15,5]].forEach(function(a){q.viel([[a[0]+4,a[1]],[a[0]+22,a[1]],[a[0]+26,a[1]+11],[a[0],a[1]+11]],RM.gold,function(x,y){return .95-(y-a[1])/22-(x-a[0])/60});q.r(a[0]+4,a[1],18,2,'#f8da76');q.r(a[0]+8,a[1]+5,9,3,'#a06a18');q.r(a[0],a[1]+10,26,1,'#6f4410')});return q.rand()},
 perlen:function(){var q=new Pinsel(52,34);for(var i=0;i<22;i++){var u=i/21;q.kugel(4+u*43,5+Math.sin(u*9)*6+u*18,2.6,2.6,RM.marmor)}q.kugel(47,27,4,4,RM.blau);return q.rand()},
 schaedel:function(){var q=new Pinsel(36,46);q.kugel(18,24,14,13,RM.knochen);q.dreh(19,33,10,function(u){return 9-u*2},RM.knochen);q.r(9,22,8,7,'#2c1c10');q.r(20,22,8,7,'#2c1c10');q.r(11,24,3,3,'#e6b642');q.r(16,30,4,4,'#2c1c10');for(var i=0;i<5;i++)q.r(11+i*3.4,37,1,5,'#6b5f47');q.r(18,37,3,4,'#f8da76');for(i=0;i<4;i++)q.viel([[6+i*7,12],[9+i*7,2],[12+i*7,12]],RM.gold,function(){return .8});q.r(5,10,27,5,'#c88e29');q.r(5,10,27,1,'#f8da76');q.r(16,11,4,3,'#b93a40');return q.rand()},
 bueste:function(){var q=new Pinsel(66,92);q.dreh(33,62,30,function(u){return 12+u*20},RM.marmor);q.zyl(23,48,20,20,RM.marmor);q.kugel(33,32,19,24,RM.marmor);for(var i=0;i<26;i++){var u=i/25*Math.PI;q.kugel(33-Math.cos(u)*19,24-Math.sin(u)*17+(i%2)*3,4.4,4,RM.marmor)}q.r(20,28,10,3,'#a09a8b');q.r(36,28,10,3,'#a09a8b');q.r(21,32,8,4,'#5d584e');q.r(37,32,8,4,'#5d584e');q.r(22,32,6,2,'#d8d3c4');q.r(38,32,6,2,'#d8d3c4');q.viel([[31,30],[35,30],[39,44],[29,44]],RM.marmor,function(x){return .95-(x-29)/16});q.r(26,49,14,2,'#7d776a');q.r(29,52,8,1,'#a09a8b');q.li(44,12,48,26,'#7d776a');q.li(48,26,45,36,'#7d776a');for(i=0;i<8;i++){q.r(14+i*5,14-Math.sin(i/7*3.14)*6,5,3,'#4ea56a');q.r(15+i*5,12-Math.sin(i/7*3.14)*6,3,2,'#2f7a4a')}return q.rand()},
 teller:function(){var q=new Pinsel(48,34);q.kugel(24,17,22,14,RM.silber,{unten:.1});for(var i=0;i<40;i++){var a=i/40*6.28;q.p(24+Math.cos(a)*14,17+Math.sin(a)*8,i<20?'#d8dadb':'#6b717c')}q.li(20,14,30,18,'#50515a');q.r(26,20,8,2,'#701621');return q.rand()},
 gebiss:function(){var q=new Pinsel(30,24);q.viel([[2,4],[27,2],[28,11],[2,12]],RM.rot,function(x,y){return .8-y/30});q.viel([[2,14],[28,15],[26,22],[4,22]],RM.rot,function(x,y){return .9-y/40});for(var i=0;i<6;i++){q.r(4+i*4,8,3,4,i===4?'#e6b642':'#f8f2dc');q.r(4+i*4,13,3,4,i===1?'#e6b642':'#e8dfc2')}return q.rand()},
 loeffel:function(){var q=new Pinsel(20,44);q.kugel(10,9,7,8,RM.silber);q.kugel(10,10,4,5,['#50515a','#70737c','#92969e'],{licht:.4});q.zyl(8,16,4,27,RM.silber);q.r(6,38,8,4,'#b2b6bc');return q.rand()},
 quittung:function(){var q=new Pinsel(34,40);q.viel([[4,4],[29,1],[32,30],[24,34],[6,38]],RM.papier,function(x,y){return .8-(x+y)/140});for(var i=0;i<6;i++)q.li(8,9+i*4,8+[16,12,18,10,15,9][i],8+i*4,'#8f7c58');q.li(10,33,22,31,'#b93a40',2);q.kugel(25,31,4,4,RM.rot);return q.rand()},
 amulett:function(){var q=new Pinsel(40,40);for(var i=0;i<18;i++){var a=i/17*3.14;q.r(20-Math.cos(a)*16,18-Math.sin(a)*15,3,3,i%2?'#c88e29':'#f8da76')}q.kugel(20,28,9,9,RM.gold);q.kugel(20,28,5,5,RM.gruen);q.r(17,25,2,2,'#fff');return q.rand()},
 // ── SC3: eigene Fundstücke je Stufe ──
 // 1 The mouse has offered a loan
 kreide:function(){var q=new Pinsel(150,104),c='#ded4be96',L=[[8,96],[24,74],[40,66],[56,34],[74,12],[88,30],[104,58],[122,70],[142,96]];for(var i=1;i<L.length;i++)q.li(L[i-1][0],L[i-1][1],L[i][0],L[i][1],c,2);for(i=0;i<9;i++)q.r(12+i*15,96,9,2,c);q.li(66,62,84,80,c);q.li(84,62,66,80,c);return q},
 knopf:function(){var q=new Pinsel(20,16);q.kugel(10,8,8,6,RM.kupfer);q.r(6,6,2,2,O);q.r(10,6,2,2,O);q.r(6,10,2,2,O);q.r(10,10,2,2,O);return q.rand()},
 kaese:function(){var q=new Pinsel(36,28);q.viel([[4,14],[28,4],[32,14]],['#b8862c','#dcb04a','#f2d47a','#fbeab0'],function(){return .9});q.r(4,14,28,10,'#dcb04a');q.r(4,22,28,2,'#b8862c');[[8,16],[18,18],[26,16]].forEach(function(a){q.r(a[0],a[1],4,4,'#8f6420')});q.r(20,8,4,2,'#b8862c');q.r(30,14,2,6,'#f8f2dc');return q.rand()},
 iou:function(){var q=new Pinsel(66,44);q.viel([[4,6],[60,2],[62,38],[6,42]],RM.papier,function(x,y){return .85-(x+y)/300});if(q.text)q.text('IOU',32,26,'#7a4a24');q.li(12,32,40,30,'#8f7c58');q.r(46,28,8,6,'#8f7c72');[[44,24],[50,22],[56,26]].forEach(function(a){q.r(a[0],a[1],2,4,'#8f7c72')});return q.rand()},
 // 2 Somebody went fishing in a puddle
 schiffchen:function(){var q=new Pinsel(52,40);q.viel([[14,24],[26,2],[38,24]],RM.papier,function(x){return x<26?.95:.4});q.viel([[2,20],[50,20],[40,34],[12,34]],RM.papier,function(x,y){return .8-(y-20)/30});q.li(26,4,26,24,'#a8966c');q.r(16,26,18,2,'#8f7c58');q.r(20,30,10,2,'#b93a40');return q.rand()},
 angel:function(){var q=new Pinsel(112,104);q.li(6,98,84,10,'#50301a',4);q.li(6,96,84,8,'#a3743f',2);for(var i=0;i<5;i++)q.r(10+i*5,90-i*6,6,4,'#701621');q.li(84,8,100,30,'#d8d3c4');q.li(100,30,100,84,'#d8d3c4');q.kugel(100,86,5,5,RM.rot);q.r(96,88,10,4,'#f8f2dc');return q.rand()},
 graete:function(){var q=new Pinsel(56,28);q.viel([[2,14],[14,5],[18,14],[14,23]],RM.knochen,function(){return .8});q.r(8,10,3,3,O);q.r(16,13,28,2,'#e8dfc2');for(var i=0;i<5;i++)q.r(20+i*5,7+i%2*2,2,14-i%2*4,'#d2c6a4');q.viel([[42,14],[53,4],[50,14],[53,24]],RM.knochen,function(){return .6});return q.rand()},
 wuerfel:function(){var q=new Pinsel(44,24);[[4,6],[24,3]].forEach(function(a,i){q.r(a[0],a[1],16,16,'#e8dfc2');q.r(a[0],a[1],16,2,'#f8f2dc');q.r(a[0]+14,a[1],2,16,'#b3a684');q.r(a[0],a[1]+14,16,2,'#8f8264');(i?[[7,7]]:[[2,4],[10,4],[2,10],[10,10]]).forEach(function(p){q.r(a[0]+p[0],a[1]+p[1],2+i,2+i,'#701621')})});return q.rand()},
 // 3 Everybody slipped
 sandale:function(){var q=new Pinsel(56,30);q.viel([[4,16],[20,12],[46,14],[52,20],[46,26],[8,26]],RM.holz,function(x,y){return .8-(y-12)/24});q.r(6,24,42,2,'#38210f');[[14,6],[24,4],[36,8]].forEach(function(a){q.li(a[0],20,a[0]+6,a[1],'#701621',4);q.li(a[0]+6,a[1],a[0]+12,20,'#96222d',4)});q.r(24,8,4,4,'#e6b642');return q.rand()},
 kruecke:function(){var q=new Pinsel(56,108);q.li(28,14,24,104,'#50301a',6);q.li(27,14,23,104,'#a3743f',2);q.li(8,12,48,6,'#50301a',8);q.li(8,10,48,4,'#bf9054',2);for(var i=0;i<4;i++)q.r(14+i*8,6+(3-i),6,8,i%2?'#e8dfc2':'#d2c6a4');q.r(18,54,14,4,'#e8dfc2');q.r(18,60,14,4,'#d2c6a4');q.r(22,58,6,2,'#b93a40');return q.rand()},
 scherbe:function(){var q=new Pinsel(72,54);q.dreh(30,14,36,function(u){return 13+Math.sin(u*2.7)*12},RM.kupfer);q.viel([[4,2],[56,2],[56,24],[46,16],[40,26],[32,14],[24,28],[16,18],[4,30]],'#00000000');q.viel([[18,26],[24,30],[32,20],[40,28],[42,32],[18,32]],['#1c1210','#3e2a20'],function(){return .2});q.r(8,36,44,2,'#2c1c16');for(var i=0;i<7;i++)q.r(9+i*6,40,4,2,'#eebb80');q.viel([[52,46],[62,32],[70,48]],RM.kupfer,function(){return .75});q.viel([[4,50],[10,42],[16,50]],RM.kupfer,function(){return .5});return q.rand()},
 zahn:function(){var q=new Pinsel(24,26);q.dreh(12,2,12,function(){return 8},RM.knochen);q.r(4,12,6,10,'#d2c6a4');q.r(14,12,6,10,'#b3a684');q.r(4,20,4,2,'#b93a40');q.r(16,20,4,2,'#b93a40');q.r(6,4,4,2,'#fffdf2');return q.rand()},
 // 4 Every sin has a receipt
 apfel:function(){var q=new Pinsel(38,40);q.kugel(18,24,14,13,RM.rot);q.viel([[26,14],[38,14],[38,32],[28,32],[24,23]],'#00000000');q.r(24,16,2,14,'#f6ecd0');q.r(22,20,2,8,'#f0e0a0');q.li(18,12,20,4,'#50301a',2);q.viel([[20,8],[32,2],[28,12]],RM.gruen,function(){return .6});q.r(10,16,4,4,'#f6a8a0');return q.rand()},
 schlange:function(){var q=new Pinsel(70,60);[[34,46,28,9],[34,36,22,8],[34,27,16,7]].forEach(function(a){q.kugel(a[0],a[1],a[2],a[3],RM.gruen);for(var i=0;i<a[2]/4;i++)q.r(a[0]-a[2]+6+i*8,a[1]-2,4,2,'#e6b642')});q.li(42,24,50,10,'#2f7a4a',6);q.kugel(54,10,9,6,RM.gruen);q.r(54,6,4,4,'#b93a40');q.li(62,12,68,14,'#b93a40');q.p(68,12,'#b93a40');return q.rand()},
 ehering:function(){var q=new Pinsel(40,34),i,a;[[12,20],[24,18]].forEach(function(m,k){for(i=0;i<26;i++){a=i/26*6.28;q.r(m[0]+Math.cos(a)*9,m[1]+Math.sin(a)*9,3,3,a>3.1&&a<5?'#f8da76':k?'#a06a18':'#c88e29')}});q.viel([[20,8],[24,2],[30,8],[25,13]],RM.blau,function(x){return x<25?1:.5});return q.rand()},
 beichte:function(){var q=new Pinsel(56,64);q.stoff(8,8,40,48,RM.papier,'papier',3);q.zyl(4,2,48,8,RM.papier);q.zyl(4,54,48,8,RM.papier);for(var i=0;i<8;i++)q.r(14,15+i*4,[26,22,28,18,26,28,20,12][i],2,i%3===2?'#b93a40':'#8f7c58');q.kugel(38,50,7,6,RM.rot);q.r(36,48,2,2,'#f6a8a0');return q.rand()},
 // 6 Base camp
 leiter:function(){var q=new Pinsel(96,220);for(var i=0;i<9;i++){var y=16+i*22,x=60-i*5.2;q.r(x-4,y,32,6,'#50301a');q.r(x-4,y,32,2,'#bf9054');if(i===5){q.r(x+8,y,20,6,'#00000000');q.r(x+8,y+2,4,8,'#86592f')}}q.li(60,4,12,214,'#50301a',6);q.li(59,4,11,214,'#a3743f',2);q.li(86,4,40,214,'#38210f',6);q.li(85,4,39,214,'#86592f',2);q.r(48,58,12,6,'#e8dfc2');q.r(50,64,3,8,'#d2c6a4');return q.rand()},
 fahne:function(){var q=new Pinsel(74,96);q.r(8,4,4,90,'#50301a');q.r(8,4,2,90,'#bf9054');q.kugel(10,5,5,4,RM.gold);q.viel([[12,10],[40,14],[70,8],[62,24],[70,38],[40,42],[12,38]],RM.rot,function(x,y){return .45+Math.sin(x*.16)*.16});if(q.text)q.text('WHY',38,34,'#f8da76');return q.rand()},
 pickel:function(){var q=new Pinsel(68,72);q.li(12,68,46,12,'#50301a',6);q.li(11,66,45,10,'#a3743f',2);q.viel([[18,8],[40,4],[66,28],[62,30],[44,16],[20,14]],['#33373d','#4e545b','#6e757d','#939aa1','#bcc2c7'],function(x,y){return .95-y/40});return q.rand()},
 seil:function(){var q=new Pinsel(56,36);[[28,24,24,9],[28,17,21,8],[28,11,17,7]].forEach(function(a,k){q.kugel(a[0],a[1],a[2],a[3],['#4c321a','#6b4826','#8a6036','#a87a4a','#c4985f']);for(var i=0;i<a[2]/3;i++)q.r(a[0]-a[2]+4+i*6,a[1]+(i%2)*2,2,3,'#4c321a')});q.kugel(28,9,8,3,[O,O]);q.li(44,28,54,32,'#a87a4a',4);return q.rand()},
 wannenfuss:function(){var q=new Pinsel(52,52);q.dreh(26,2,18,function(u){return 24-u*8},['#7c725f','#a09580','#c0b69e','#dbd2ba','#efe8d4']);q.dreh(26,20,16,function(u){return 9-u*3},RM.gold);q.dreh(26,34,10,function(u){return 6+u*8},RM.gold);[14,22,30].forEach(function(x){q.r(x,42,4,6,'#f8f2dc')});return q.rand()},
 // 7 Building site
 kelle:function(){var q=new Pinsel(60,30);q.viel([[2,18],[26,4],[32,16],[26,26]],RM.silber,function(x,y){return .95-(y)/34});q.li(30,16,40,12,'#50515a',4);q.zyl(38,8,18,8,RM.holz);q.r(8,14,12,4,'#beb8a8');return q.rand()},
 lot:function(){var q=new Pinsel(56,92);q.li(6,88,28,4,'#50301a',6);q.li(50,88,28,4,'#38210f',6);q.r(14,52,28,6,'#86592f');q.r(14,52,28,2,'#bf9054');q.li(28,8,34,66,'#e8dfc2');q.kugel(34,68,6,8,RM.kupfer);q.r(33,76,3,5,'#8a4522');return q.rand()},
 hammer:function(){var q=new Pinsel(60,64);q.li(10,60,38,18,'#50301a',6);q.li(9,58,37,16,'#a3743f',2);q.viel([[24,12],[38,2],[56,22],[42,32]],['#33373d','#4e545b','#6e757d','#939aa1','#bcc2c7'],function(x,y){return .95-(x-24)/40});return q.rand()},
 saeule:function(){var q=new Pinsel(150,66);for(var i=0;i<8;i++){q.li(8,14+i*4,122,6+i*4,RM.marmor[[5,6,4,5,3,4,2,1][i]],4)}q.viel([[118,0],[146,4],[146,50],[122,44]],RM.marmor,function(x,y){return .9-y/70});q.r(122,8,22,4,'#fbf9f0');q.r(124,24,18,4,'#7d776a');q.li(56,12,64,42,'#5d584e',2);q.li(64,42,58,50,'#5d584e',2);q.viel([[4,16],[12,10],[8,24],[14,34],[6,44]],RM.marmor,function(){return .25});q.r(80,40,12,6,'#4ea56a');q.r(86,44,4,8,'#2f7a4a');return q.rand()},
 zettel:function(){var q=new Pinsel(46,50);q.stoff(4,4,38,42,RM.papier,'papier',5);q.li(12,34,20,14,'#2f7284',2);q.li(20,14,28,34,'#2f7284',2);q.li(30,34,34,26,'#2f7284',2);q.r(10,36,26,2,'#8f7c58');q.li(10,42,34,10,'#b93a40',2);return q.rand()},
 // 8 The neighbours have noticed
 statue:function(){var q=new Pinsel(116,150);q.dreh(58,100,48,function(u){return 26+u*28},RM.marmor);q.zyl(40,84,36,24,RM.marmor);q.kugel(58,58,32,40,RM.marmor);q.dreh(58,10,44,function(u){return 34*Math.sin(.45+u*1.12)},RM.marmor);q.r(22,50,72,6,'#a09a8b');q.r(22,50,72,2,'#fbf9f0');for(var i=0;i<13;i++)q.r(30+i*4,4+Math.abs(i-6)*1.6,4,18,i%2?'#d8d3c4':'#a09a8b');
  q.r(34,60,18,4,'#7d776a');q.r(64,60,18,4,'#7d776a');q.r(36,64,14,8,'#fbf9f0');q.r(66,64,14,8,'#fbf9f0');q.r(44,66,4,6,'#5d584e');q.r(74,66,4,6,'#5d584e');q.viel([[54,58],[62,58],[70,84],[50,84]],RM.marmor,function(x){return .98-(x-50)/26});q.r(50,82,20,2,'#7d776a');q.r(46,92,24,4,'#5d584e');q.li(82,20,76,40,'#7d776a');q.li(76,40,84,52,'#7d776a');q.r(28,34,6,10,'#4ea56a');q.r(26,44,4,6,'#2f7a4a');return q.rand()},
 hoerrohr:function(){var q=new Pinsel(66,48);q.viel([[4,40],[10,44],[44,24],[62,30],[58,2],[40,14]],RM.gold,function(x,y){return .95-y/50});q.kugel(56,16,6,13,['#3b200b','#6f4410']);q.r(2,40,8,6,'#e8dfc2');q.r(24,26,4,10,'#6f4410');return q.rand()},
 blumen:function(){var q=new Pinsel(56,72);q.viel([[16,34],[42,34],[32,68],[26,68]],RM.papier,function(x){return .9-(x-16)/40});q.r(22,50,16,4,'#b93a40');[[16,22,0],[28,12,1],[40,22,0],[22,30,2],[36,32,1]].forEach(function(a){q.r(a[0]-2,a[1],4,16,'#2f7a4a');q.kugel(a[0],a[1],8,7,[RM.rot,RM.lila,RM.papier][a[2]]);q.r(a[0]-2,a[1]-2,4,4,'#e6b642')});return q.rand()},
 kuchen:function(){var q=new Pinsel(66,54);q.kugel(33,42,30,8,RM.silber);q.zyl(12,22,42,20,RM.holz);q.r(12,20,42,8,'#f0e6c6');[14,24,36,46].forEach(function(x,i){q.r(x,26,4,4+i%2*4,'#f0e6c6')});q.r(26,2,4,20,'#6e757d');q.r(26,2,2,20,'#bcc2c7');q.r(25,16,6,4,'#50301a');[[16,17],[40,16],[48,18]].forEach(function(a){q.r(a[0],a[1],5,5,'#b93a40')});return q.rand()},
 brief:function(){var q=new Pinsel(60,42);q.stoff(4,4,52,34,RM.papier,'papier',7);q.li(4,4,30,22,'#a8966c',2);q.li(30,22,54,4,'#a8966c',2);q.kugel(30,24,7,6,RM.lila);q.r(28,22,2,2,'#e8d0f0');return q.rand()},
 // 9 Bad taste, solid
 thron:function(){var q=new Pinsel(116,150);q.stoff(22,20,72,84,RM.rot,'papier',3);[[16,10],[90,10]].forEach(function(a){q.zyl(a[0],a[1],10,132,RM.gold);q.kugel(a[0]+5,a[1]-2,8,7,RM.gold)});q.viel([[22,24],[36,8],[58,2],[80,8],[94,24]],RM.gold,function(x,y){return .95-y/40});q.kugel(58,14,7,6,RM.rot);for(var y=0;y<3;y++)for(var x=0;x<3;x++){q.r(36+x*20,40+y*20,6,4,'#e6b642');q.r(36+x*20,44+y*20,6,2,'#4c0d16')}q.stoff(10,100,96,12,RM.gold,'metall',4);q.stoff(14,112,88,22,RM.gold,'metall',7);[[8,72],[92,72]].forEach(function(a){q.zyl(a[0],a[1],16,8,RM.gold);q.zyl(a[0]+4,a[1]+8,8,22,RM.gold)});q.r(48,94,20,6,'#f8f2dc');return q.rand()},
 latrine:function(){var q=new Pinsel(104,74);q.stoff(6,20,92,46,RM.gold,'metall',3);q.viel([[6,20],[16,8],[88,8],[98,20]],RM.gold,function(){return .95});q.kugel(52,14,19,5,['#22150c','#3b200b']);q.r(42,32,20,34,'#22150c');q.r(40,30,24,4,'#f8da76');[[14,30],[76,30]].forEach(function(a){q.r(a[0],a[1],14,14,'#a06a18');q.r(a[0]+2,a[1]+2,10,10,'#2f7284');q.r(a[0]+2,a[1]+2,4,4,'#83cad2')});q.li(78,14,100,2,'#a3743f',4);q.kugel(98,6,7,6,RM.marmor);return q.rand()},
 schwein:function(){var q=new Pinsel(112,68);q.kugel(52,52,50,12,RM.silber);q.kugel(50,34,34,20,RM.gold);q.kugel(84,30,15,14,RM.gold);q.viel([[74,20],[78,6],[88,18]],RM.gold,function(){return .4});q.kugel(98,34,6,6,RM.gold);q.r(97,32,2,4,'#6f4410');q.kugel(98,44,7,6,RM.rot);q.r(97,36,3,4,'#2f7a4a');q.r(86,24,4,4,O);[[26,44],[62,46]].forEach(function(a){q.zyl(a[0],a[1],10,12,RM.gold)});q.li(18,28,10,20,'#c88e29',4);for(var i=0;i<5;i++)q.li(34+i*9,18,30+i*9,34,'#a06a18');return q.rand()},
 rad:function(){var q=new Pinsel(92,92),i,a;for(i=0;i<100;i++){a=i/100*6.283;q.r(46+Math.cos(a)*38-4,46+Math.sin(a)*38-4,8,8,a>3.4&&a<5.6?'#f8da76':a>.4&&a<2.4?'#a06a18':'#e6b642')}for(i=0;i<8;i++){a=i*.785+.2;q.li(46,46,46+Math.cos(a)*34,46+Math.sin(a)*34,i%2?'#c88e29':'#a06a18',4)}q.kugel(46,46,10,10,RM.gold);q.kugel(46,46,5,5,RM.rot);return q.rand()},
 pfau:function(){var q=new Pinsel(84,96);for(var i=0;i<5;i++){var a=-2.4+i*.42,x=42+Math.cos(a)*36,y=52+Math.sin(a)*44;q.li(42,92,x,y,'#1d5233',2);q.kugel(x,y,9,11,RM.gruen);q.kugel(x,y,5,6,RM.blau);q.r(x-2,y-2,4,4,'#e6b642')}q.r(36,84,14,8,'#c88e29');return q.rand()},
 // 10 We lost two
 sandalen:function(){var q=new Pinsel(84,40),s=DING.sandale();[[0,2],[12,5]].forEach(function(a){for(var j=0;j<s.h;j++)for(var i=0;i<s.w;i++){var f=s.d[j*s.w+i];if(f&&(j+a[1])<q.h)q.d[(j+a[1])*q.w+i+a[0]]=f}});return q},
 balken:function(){var q=new Pinsel(60,84);q.li(12,82,38,16,'#38210f',14);q.li(10,82,36,16,'#86592f',6);q.li(8,82,34,16,'#bf9054',2);q.viel([[26,20],[30,2],[36,12],[42,4],[48,22]],RM.holz,function(x){return .95-(x-26)/40});q.r(18,46,20,6,'#4e545b');q.r(18,46,20,2,'#939aa1');return q.rand()},
 rubin:function(){return stein(RM.rot)},saphir:function(){return stein(RM.blau)},smaragd:function(){return stein(RM.gruen)},amethyst:function(){return stein(RM.lila)}
};
function stein(R){var q=new Pinsel(22,18);q.viel([[5,2],[16,2],[20,7],[11,16],[1,7]],R,function(x,y){return y<7?(x<8?1:x<14?.75:.5):(x<8?.6:x<13?.4:.15)});q.r(5,2,11,1,R[4]);q.li(1,7,20,7,R[1]);q.li(7,7,11,16,R[1]);q.li(14,7,11,16,R[0]);q.r(6,3,3,2,'#ffffff');return q.rand()}
var dingBild={};function ding(n){return dingBild[n]||(dingBild[n]=DING[n]())}

// ══════ Stufen: Hügel [Mitte x, Tiefe, Breite, Tiefe, Höhe], Grundschicht g in m = [links, hinten, rechts, vorn], t = Fundstücke [Name, x, Tiefe, versenkt] ══════
var ST={
 1:{b:[],t:[['kreide',560,1000,0],['knopf',300,1112,0],['iou',500,1262,0],['kaese',548,1240,0]]},
 2:{f:1,b:[[384,1070,186,78,14],[286,1096,92,40,13],[492,1050,100,46,13],[420,1132,90,34,13]],
  t:[['angel',246,1060,2],['schiffchen',470,1078,5],['graete',330,1112,2],['wuerfel',420,1130,3]]},
 3:{b:[[312,1000,118,74,40],[470,1012,116,70,42],[392,1070,142,62,36]],
  t:[['kruecke',506,990,14],['scherbe',300,1044,8],['sandale',446,1078,5],['zahn',378,1102,3],['wuerfel',342,1092,3]]},
 4:{b:[[306,994,122,88,76],[478,998,126,90,80],[392,1074,146,68,52],[400,982,96,56,50],[390,896,124,64,62]],
  t:[['schlange',502,1010,8],['beichte',284,1022,10],['apfel',436,1088,6],['ehering',340,1100,3],['kelch',544,1030,10],['rubin',396,1112,2]]},
 5:{alt:1,b:[[404,968,212,128,176],[286,1040,128,74,78],[520,1050,120,70,66],[430,1106,110,48,34],[330,948,120,70,96]],
  t:[['leuchter',470,900,14],['krone',446,960,8],['kelch',476,1046,8],['truhe',344,1004,12],['teller',540,1056,12],['rubin',420,1086,2],['quittung',400,1122,10],['saphir',330,1072,3],['loeffel',560,1078,16],['barren',300,1090,6],['perlen',440,1030,8],['smaragd',500,1100,2],['amulett',372,962,10]]},
 6:{b:[[392,950,236,176,268],[262,1066,140,100,112],[528,1070,140,96,104],[400,1156,166,66,56]],
  t:[['fahne',396,936,24],['leiter',524,1078,26],['pickel',296,1010,14],['krone',352,1020,8],['seil',456,1140,8],['wannenfuss',250,1106,12],['kelch',470,1030,10],['krone',328,1128,8],['kelch',382,1176,10],['saphir',430,1096,2],['rubin',300,1150,2]]},
 7:{b:[[264,950,176,150,206],[522,930,186,150,268],[392,1090,214,136,176],[250,1160,130,70,62],[540,1160,130,72,66]],
  t:[['lot',262,944,14],['saeule',540,1056,22],['hammer',330,1080,14],['kelle',430,1140,6],['zettel',482,1176,10],['krone',250,1070,8],['kelch',360,1184,10],['amulett',580,1140,8],['smaragd',300,1190,2]]},
 8:{b:[[390,960,352,310,322],[214,1130,196,180,176],[574,1120,198,190,170],[390,1236,270,130,128]],
  t:[['statue',528,1040,10,80],['blumen',300,1010,14],['hoerrohr',250,1130,8],['kuchen',382,1200,8],['brief',470,1236,8],['brief',330,1262,8],['leuchter',300,860,16],['krone',420,1130,8],['kelch',560,1200,10],['teller',250,1240,12],['amethyst',430,1310,2],['rubin',300,1310,2],['blumen',600,1270,16]]},
 9:{b:[[236,930,226,180,128],[568,980,220,190,146],[330,1190,240,150,96],[580,1300,170,100,72],[250,1340,150,80,58]],g:38,m:[22,700,758,1440],
  t:[['rad',330,880,34],['thron',516,1000,12,122],['pfau',280,1016,10,72],['latrine',330,1130,14],['schwein',520,1210,12],['vase',610,1090,20],['truhe',300,1390,18],['krone',420,1050,8],['barren',420,1220,6],['barren',220,1240,6],['perlen',470,1310,6],['kelch',400,1330,10],['lyra',620,1330,16],['saphir',360,1280,2],['amethyst',560,1370,2],['gebiss',240,1300,6]]},
 10:{alt:1,b:[[372,850,250,230,236],[540,1000,170,170,176],[232,1046,160,170,166],[486,1196,180,110,150],[268,1284,180,100,134],[560,1346,150,84,120]],g:86,m:[22,600,758,1446],
  t:[['leuchter',300,830,16],['bueste',246,1180,46],['krone',512,980,8],['kelch',330,1006,8],['lyra',588,1130,16],['vase',420,940,20],['truhe',424,1424,18],['schaedel',560,1240,10],['hand',282,1220,8],['teller',470,1090,12],['barren',250,1040,6],['barren',590,960,6],['perlen',440,1160,6],['gebiss',214,1290,6],['rubin',372,1130,2],['saphir',520,1330,2],['smaragd',300,1120,2],['amethyst',470,1300,2],['rubin',640,1220,2],['saphir',180,1010,2],['quittung',300,1400,12],['loeffel',600,1390,18],['amulett',380,1250,8],['kelch',470,1386,10],['krone',220,1380,10],['sandalen',396,1376,4],['balken',196,1160,16],['balken',622,1330,20]]}};
// t auch [Name, x, Tiefe, versenkt, Höhe]: nur so viele Bildpunkte von oben schauen heraus
// Feste Plätze je Stufe in Bildpunkten: Die Texte der Schilder sind die aus sprache/schatz-en.json (SC5, von Thomas abgenommen). Die Plätze hängen an der Form des Haufens und stehen darum hier (SC5 und SC7 lesen sie, die Prüfseite von SC1 hat für 1, 5 und 10 dieselben)
var TIEF0=function(){return 0},ORT={
 1:{kippen:[262,1150],bad:[390,930],wanne:0,maus:[450,1236,0],pfahl:[[232,1262,['DO NOT','COUNT ALOUD']]]},
 2:{kippen:[236,1172],bad:[390,930],wanne:1,maus:[486,1226,0],pfahl:[[516,1186,['MIND','THE PUDDLE']]]},
 3:{kippen:[226,1130],bad:[390,930],wanne:2,maus:[486,1226,1],pfahl:[[496,1180,['IF YOU TRIP','YOU PAY']]]},
 4:{kippen:[230,1140],bad:[390,930],wanne:3,maus:[486,1236,1],pfahl:[[524,1206,['DO NOT','FEED IT']]]},
 5:{kippen:[266,1042],bad:[400,1078],sinkBad:62,maus:[486,1226,2],pfahl:[[532,1172,['NO LICKING']]]},
 6:{alltag:[[250,1306],[470,1310]],kippen:[232,1140],bad:[404,1090],sinkBad:62,maus:[372,1276,2],pfahl:[[478,1234,['NO GOATS','PAST HERE']]]},
 7:{alltag:[[270,1370],[440,1376]],kippen:[214,1130],bad:[392,1110],sinkBad:62,kiste:function(h){return h*.7},maus:[372,1300,3],pfahl:[[392,1290,['FLOOR SOLD','SEPARATELY']]],amph:[362,1386],wein:[306,1380]},
 8:{alltag:[[270,1396],[440,1400]],kippen:[230,1180],bad:[404,1090],sinkBad:62,maus:[400,1372,4],pfahl:[[440,1300,['WHISPER','THEY COUNT']]],amph:[362,1404],wein:[306,1398],kiste:function(h){return Math.min(h,34+h*.3)}},
 9:{alltag:[[270,1320],[430,1316]],kippen:[262,1200],bad:[410,1104],sinkBad:60,sinkBob:40,sinkAt:26,amph:[356,1340],wein:[304,1334],maus:[372,1424,5],bob:[560,1416],at:[[642,1410],[708,1418]],pfahl:[[420,1290,['AVERT','YOUR EYES']]],kiste:function(h,id){return id==='reste'?36:12},abfluss:0},
 10:{alltag:[[270,1306],[430,1300]],kippen:[286,1140],bad:[398,1140],sinkBad:60,sinkBob:74,sinkAt:50,amph:[356,1326],wein:[304,1320],maus:[330,1424,5],bob:[560,1412],at:[[642,1404],[708,1414]],pfahl:[[534,1262,['NO DIVING','WE LOST TWO']]],kiste:function(){return 12},abfluss:0}};
function ort(s){var a=ORT[s];if(!a.fertig){var V={alltag:[[250,1290],[470,1296]],wanne:null,sinkBad:0,sinkBob:0,sinkAt:0,amph:[352,1296],wein:[300,1290],bob:[556,1436],at:[[640,1434],[708,1442]],kiste:TIEF0,abfluss:1,fertig:1};for(var k in V)if(a[k]===undefined)a[k]=V[k]}return a}
var R4=4,GB=Math.ceil(B/R4)+1,GH=Math.ceil((1470-560)/R4)+1,V0=560,FELD={};
function rausch(x,v){return Math.sin(x*.043+v*.031)*.5+Math.sin(x*.021-v*.057+1.7)*.5+Math.sin(x*.097+v*.083+4)*.22+Math.sin(x*.13-v*.11)*.14}
function roh(s,x,v){var S=ST[s],z=0,i;if(!S)return 0;
 if(S.g){var m=S.m,j=Math.sin(x*.021+1)*13+Math.sin(x*.047)*6,r=Math.min(1,Math.max(0,Math.min((x-m[0]-Math.sin(v*.07)*3)/54,(m[2]-x+Math.sin(v*.06)*3)/54,(v-m[1]-34-Math.sin(x*.0125+1.1)*26-Math.sin(x*.031)*14)/150,(m[3]+j-v)/96)));z=S.g*Math.pow(r,.62)}
 for(i=0;i<S.b.length;i++){var b=S.b[i],dx=(x-b[0])/b[2],dv=(v-b[1])/b[3],w=Math.atan2(dv,dx),d=Math.hypot(dx,dv)/(1+.07*Math.sin(w*3+i*2)+.045*Math.sin(w*7+i)+.02*Math.sin(w*13+i*3)),h=0;if(d<1){h=b[4]*(d<.1?1-d*.62-.0*d:Math.pow(1-d,1.12)*1.055);if(S.f)h=b[4]*Math.min(1,(1-d)*5);if(h>z-26){var q=Math.max(0,1-Math.abs(h-z)/26);z=Math.max(z,h)+q*q*6.5}}}   /* weiche Kehle, wo zwei Hügel ineinanderrutschen */
 if(z>0){z+=rausch(x,v)*Math.min(5.5,z*.09);z=Math.min(z,Math.max(0,(v-OBEN)*.9))}return z>0?z:0}
function* feld(s){if(FELD[s])return FELD[s];var f={z:new Float32Array(GB*GH),x0:B,x1:0,y0:H,y1:0},t0=jetzt();for(var j=0;j<GH;j++){for(var i=0;i<GB;i++){var v=V0+j*R4,z=ST[s].b.length?roh(s,i*R4,v):0;f.z[j*GB+i]=z;if(z>1){f.x0=Math.min(f.x0,i*R4);f.x1=Math.max(f.x1,i*R4);f.y0=Math.min(f.y0,v-z);f.y1=Math.max(f.y1,v)}}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
 if(!ST[s].b.length)(ST[s].t||[]).forEach(function(e){f.x0=Math.min(f.x0,e[1]-70);f.x1=Math.max(f.x1,e[1]+70);f.y0=Math.min(f.y0,e[2]-60);f.y1=Math.max(f.y1,e[2])});   /* Stufe 1: nur Dinge auf dem Boden */
 return FELD[s]=f}
function hz(f,x,v){var a=x/R4,b=(v-V0)/R4,i=a|0,j=b|0;if(a<0||b<0||i>=GB-1||j>=GH-1)return 0;a-=i;b-=j;var k=j*GB+i,z=f.z;return(z[k]*(1-a)+z[k+1]*a)*(1-b)+(z[k+GB]*(1-a)+z[k+GB+1]*a)*b}

// ══════ Münzen: acht Lagen aus wenigen Weltpunkten [dx, dy, Ton]: helle Oberkante, Fläche, dunkle Unterkante ══════
var MZ=['.221.|10--m|.ddd.','.22 .|1 0-m|dddd.','.2211|10--m|.dddd','221.|0--m|ddd.','.21|1-0|0m-|ddd','.22.|1--0|0m--|.dd.','2211.|.10-m|..ddd','.1122|10--.|ddd..'].map(function(z){var L=[],r=z.split('|');r.forEach(function(q,y){for(var x=0;x<q.length;x++){var c=q[x];if(c!=='.')L.push([x-2,y-1,c==='2'?1:c==='1'||c===' '?1:c==='0'?0:c==='-'?0:c==='m'?-1:-3])}});return L});

// ══════ Licht: vier Fackeln und das Tor, dazu Grundlicht ══════
var LICHT=[[34,468,150,430,1.5],[746,468,150,430,1.35],[26,1176,130,290,.8],[754,1176,130,290,.72],[390,1500,170,360,.7],[390,560,330,560,.75]];
var HAPPEN=.8;   // Prüfabstand in ms: mit dem längsten Einzelstück bleibt jedes Häppchen auch bei CPU 4× klein
var FERTIG={},NT=AU.length-1;
function tq(v){return Math.max(1,Math.min(255,Math.round((v-V0)/4)))}
function* hinten(s){var f=yield* feld(s),S=ST[s],t0=jetzt(),n=0,i,j,x,y;
 if(!S.b.length&&!S.t){FERTIG[s]={leer:1};return{bild:null,x:0,y:0,w:0,h:0,muenzen:0}}
 var X0=Math.max(0,f.x0-34)&~1,X1=Math.min(B,f.x1+36),Y0=Math.max(GRENZE-24,Math.floor(f.y0)-90)&~1,Y1=Math.min(H,f.y1+30),W=(X1-X0)>>1,Hh=(Y1-Y0)>>1;yield;
 var I=new ImageData(W,Hh),d=new Uint32Array(I.data.buffer),T=new Uint8Array(W*Hh);yield;t0=jetzt();   // ein Eintrag = ein Weltpunkt
 // Schlagschatten des Haufens auf dem Boden, eine klare Fläche
 for(y=0;y<Hh;y++){for(x=0;x<W;x++){var gx=x*2+X0,gv=y*2+Y0;if(gv<OBEN||hz(f,gx,gv)>1)continue;if(hz(f,gx-12,gv-8)>1||hz(f,gx,gv-12)>1||hz(f,gx+8,gv-4)>1)d[y*W+x]=0x7a060a10}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
 function lege(cx,cy,ton,art,v,p){var L=MZ[art],P=p||AU32;cx=Math.round((cx-X0)/2);cy=Math.round((cy-Y0)/2);for(var i=0;i<L.length;i++){var a=cx+L[i][0],b=cy+L[i][1];if(a<0||b<0||a>=W||b>=Hh||Y0+b*2<GRENZE)continue;var t=ton+L[i][2];d[b*W+a]=P[t<0?0:t>NT?NT:t];T[b*W+a]=v}n++}
 function grund(x,y,h){var a=Math.round((x-X0)/2)-3,b=Math.round((y-Y0)/2);for(var j=0;j<h*2+1;j++)for(var i=0;i<7;i++){var m=(b+j)*W+a+i;if(a+i>=0&&a+i<W&&b+j<Hh&&!T[m]){d[m]=AU32[0];T[m]=tq(v)}}}   // dunkles Gold in den Lücken statt durchscheinendem Mosaik (5 und 10 bleiben, wie Thomas sie freigegeben hat)
 function licht(x,v,z,nx,nv){var l=.3,i,nn=Math.sqrt(nx*nx+nv*nv+1);for(i=0;i<LICHT.length;i++){var L=LICHT[i],a=L[0]-x,b=L[1]-v,c=L[2]-z*.6,e=Math.sqrt(a*a+b*b+c*c),k=1-e/(L[3]*1.75);if(k<=0)continue;var m=(a*nx+b*nv+c)/(e*nn);if(m>0)l+=L[4]*m*k*k*(3-2*k)*.92}return Math.min(1.42,l)}
 var TE=(S.t||[]).slice().sort(function(a,b){return a[2]-b[2]}),ti=0;
 for(i=0;i<TE.length;i++)if(!dingBild[TE[i][0]]){ding(TE[i][0]);yield}t0=jetzt();
 for(var v=OBEN-4;v<1470;v+=5){
  while(ti<TE.length&&TE[ti][2]<=v){var e=TE[ti++],bi=ding(e[0]),bz=e[4]?e[4]>>1:bi.h,bx=Math.round((e[1]-X0)/2-bi.w/2),by=Math.round((e[2]-hz(f,e[1],e[2])+(e[3]||0)-Y0)/2-bz);for(j=0;j<bz;j++)for(i=0;i<bi.w;i++){var fa=bi.d[j*bi.w+i];if(fa&&bx+i>=0&&bx+i<W&&by+j>=0&&by+j<Hh&&Y0+(by+j)*2>=GRENZE){d[(by+j)*W+bx+i]=fa;T[(by+j)*W+bx+i]=tq(e[2])}}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
  for(var xx=Math.max(14,X0+20)+((v/5&1)?4:0);xx<Math.min(B-14,X1-16);xx+=8){var h1=hs(xx*1.31+v*7.71),h2=hs(xx*3.17+v*2.33),px=xx+h1*6-3,pv=v+h2*4-2,z=hz(f,px,pv);if(z<=1.4)continue;
   var zx=(hz(f,px+8,pv)-hz(f,px-8,pv))/16,zv=(hz(f,px,pv+8)-hz(f,px,pv-8))/16;if(zv>1.15&&hz(f,px,pv+14)-z>12)continue;   /* abgewandte Seite, liegt ohnehin verdeckt */
   var la=px<390?-1:1,sh=Math.max(hz(f,px+la*26,pv-22)-z-16,hz(f,px+la*58,pv-46)-z-34,0),mu=(hz(f,px-22,pv)+hz(f,px+22,pv)+hz(f,px,pv-22)+hz(f,px,pv+22))/4-z,l=licht(px,pv,z,-zx*1.25,-zv*1.05),n1=Math.max(1,Math.min(3,Math.ceil((1-zv)*5/6.4)));
   if(!S.alt)grund(px,pv-z,n1);
   for(var q2=0;q2<n1;q2++){var a1=hs(h1*91+q2*3.7+v),a2=hs(h2*57+q2*5.1+xx),K=.55+l*3-Math.min(1.5,sh*.036)-Math.max(-.9,Math.min(1.5,mu*.11));if(z<10&&!S.f)K-=.9;K=Math.round(K+(a1>.86?.8:a1<.16?-.8:0));   /* klare Flächen: nur jede dritte Münze weicht um einen Ton ab */
    var pal=a1<.012?AG32:a1>.985?CU32:null;lege(px+(q2?a1*6-3:0),pv-z+q2*(1-zv)*5/n1,K,a2<.62?(a2*6.4|0):4+((a2-.62)*10.5|0),tq(pv),pal)}}
  if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
 // verstreute Münzen um den Fuß
 for(i=0;i<(S.b.length?S.g?18:90:0);i++){var b0=S.b[i%S.b.length],w=hs(i*5.3+s)*6.283,o=1+Math.pow(hs(i*2.9+s),2.2)*.42,ax=b0[0]+Math.cos(w)*b0[2]*o,av=b0[1]+Math.sin(w)*b0[3]*o;if(ax<X0+12||ax>X1-12||av<OBEN+40||av>Math.min(1440,Y1-10)||hz(f,ax,av)>1.4)continue;x=Math.round((ax-X0)/2);y=Math.round((av-Y0)/2);for(var u=-2;u<4;u++)if(!T[(y+2)*W+x+u])d[(y+2)*W+x+u]=0x8c060a10;lege(ax,av,3,i%4,tq(av),null)}
 // fertigen Speicher in Streifen übergeben
 yield;var c=leinwand(W,Hh);yield;var g=c.getContext('2d');yield;for(y=0;y<Hh;y+=32){g.putImageData(I,0,0,0,y,W,Math.min(32,Hh-y));yield}
 FERTIG[s]={x:X0,y:Y0,w:W,h:Hh,T:T,bild:c};if(!S.b.length)return{bild:null,x:0,y:0,w:0,h:0,muenzen:0,boden:{bild:c,x:X0,y:Y0,w:W*2,h:Hh*2}};return{bild:c,x:X0,y:Y0,w:W*2,h:Hh*2,muenzen:n}}
function schneide(A,v,x,y,w,h){if(A.leer)return null;x=Math.round((x-A.x)/2);y=Math.round((y-A.y)/2);w=Math.ceil(w/2);h=Math.ceil(h/2);var a0=Math.max(x,0),b0=Math.max(y,0),a1=Math.min(x+w,A.w),b1=Math.min(y+h,A.h);if(a1<=a0||b1<=b0)return null;
  var I=null,o=null,T=A.T,q=tq(v);for(var b=b0;b<b1;b++){var k=b*A.w+a0,m=(b-y)*w+a0-x;for(var a=a0;a<a1;a++,k++,m++)if(T[k]>q){if(!I){I=new ImageData(w,h);o=new Uint32Array(I.data.buffer)}o[m]=0xff000000}}if(!I)return null;
  var c=leinwand(w,h),g=c.getContext('2d');g.putImageData(I,0,0);g.globalCompositeOperation='source-in';g.drawImage(A.bild,a0,b0,a1-a0,b1-b0,a0-x,b0-y,a1-a0,b1-b0);return gross(c)}
function* vorn(s){if(!FERTIG[s])yield* hinten(s);var A=ST[s].b.length?FERTIG[s]:{leer:1};return{schnitt:function(v,x,y,w,h){return schneide(A,v,x,y,w,h)}}}

// ══════ Übergang: Das neue Bild wird von der Mitte des Bodens her münzweise aufgedeckt (hinauf) oder von außen her (hinunter), an der Kante rutschen lose Münzen ab ══════
var MIX=0,STUECK=4,REIHEN=40;   // ein Stück = 4 × 4 Weltpunkte, also eine Münze
function* uebergang(von,nach){if(!FERTIG[von])yield* hinten(von);if(!FERTIG[nach])yield* hinten(nach);
 var A=FERTIG[von],N=FERTIG[nach],fa=FELD[von],fn=FELD[nach],auf=nach>von,gr=ST[Math.max(von,nach)],X0=Math.min(A.x,N.x),Y0=Math.min(A.y,N.y),W=Math.max(A.x/2+A.w,N.x/2+N.w)-X0/2,H2=Math.max(A.y/2+A.h,N.y/2+N.h)-Y0/2,t0=jetzt(),i,x,y;yield;
 var nx=(N.x-X0)/2,ny=(N.y-Y0)/2,ax=(A.x-X0)/2,ay=(A.y-Y0)/2;t0=jetzt();
 // Reihenfolge der Stücke: Abstand vom Mosaik in der Mitte, wo jeder Haufen steht (so schwebt nie Gold in der Luft), ausgefranst; je Reihe zusammenhängende Läufe
 var bw=Math.ceil(W/STUECK),bh=Math.ceil(H2/STUECK),cx=(390-X0)/2,cy=(1090-Y0)/2,rx=0,L=[],R=new Uint8Array(bw);for(i=0;i<=REIHEN;i++)L.push([]);
 rx=Math.max(Math.hypot(cx,cy*.9),Math.hypot(W-cx,cy*.9),Math.hypot(cx,(H2-cy)*.9),Math.hypot(W-cx,(H2-cy)*.9));
 function liegt(Q,ox,oy,x,y){x=x*STUECK+2-ox;y=y*STUECK+2-oy;return x>=0&&y>=0&&x<Q.w&&y<Q.h&&Q.T[y*Q.w+x]>0}   // was verschwindet, geht von außen her, was dazukommt, von innen: ein Gipfel bleibt nie in der Luft stehen
 for(y=0;y<bh;y++){for(x=0;x<bw;x++){var d=Math.hypot(x*STUECK+2-cx,(y*STUECK+2-cy)*.9)/rx;var hat=liegt(A,ax,ay,x,y),wird=liegt(N,nx,ny,x,y);d=(hat===wird?auf:wird)?d:1-d;d=d*.88+hs(x*7.3+y*131.7)*.07+hs((x>>2)*3.1+(y>>2)*57.3)*.05;R[x]=Math.min(REIHEN,1+(d*REIHEN|0))}
  for(x=0;x<bw;){var e=x+1;while(e<bw&&R[e]===R[x])e++;L[R[x]].push(x,y,e-x);x=e}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
 // Übernahme in einem Zug (nur Kopieren): Die alte Stufe geht im Zwischenbild auf und wird sofort abgegeben, so liegen nie drei Haufen im Speicher. Ab der Rückgabe nur noch bild von hier malen
 yield;var c=leinwand(W,H2),g=c.getContext('2d'),M={x:X0,y:Y0,w:W,h:H2,T:new Uint8Array(W*H2),bild:c};g.drawImage(A.bild,ax,ay);for(y=0;y<A.h;y++)M.T.set(A.T.subarray(y*A.w,(y+1)*A.w),(y+ay)*W+ax);A.bild.width=A.bild.height=0;delete FERTIG[von];
 MIX=W*H2*5;var stand=0,aus=0;
 function deck(x,y,w,h){w=Math.min(w,W-x);h=Math.min(h,H2-y);g.clearRect(x,y,w,h);var a=Math.max(x,nx),b=Math.max(y,ny),e=Math.min(x+w,nx+N.w),f=Math.min(y+h,ny+N.h);if(e>a&&f>b)g.drawImage(N.bild,a-nx,b-ny,e-a,f-b,a,b,e-a,f-b);for(var j=y;j<y+h;j++){var k=j*W;M.T.fill(0,k+x,k+x+w);if(j>=b&&j<f&&e>a)M.T.set(N.T.subarray((j-ny)*N.w+a-nx,(j-ny)*N.w+e-nx),k+a)}}
 function weich(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
 function anteil(u,x,v){var d=Math.hypot((x-X0)/2-cx,((v-(auf?hz(fn,x,v):hz(fa,x,v))-Y0)/2-cy)*.9)/rx;d=(auf?d:1-d)*.88+.06;return u<=0?0:u>=1?1:weich((u-Math.min(.8,Math.max(0,d-.1)))/.2)}
 function zw(u,x,v){var k=anteil(u,x,v);return hz(fa,x,v)*(1-k)+hz(fn,x,v)*k}
 return{dauer:Math.min(2.4,1.3+.13*Math.abs(nach-von)),x:X0,y:Y0,w:W*2,h:H2*2,bild:c,von:von,nach:nach,
  vor:function(u){var z=u>=1?REIHEN:Math.max(0,Math.floor(u*REIHEN));if(z<=stand||aus)return null;var x0=W,y0=H2,x1=0,y1=0;for(;stand<z;){var Q=L[++stand];for(var i=0;i<Q.length;i+=3){var x=Q[i]*STUECK,y=Q[i+1]*STUECK,w=Q[i+2]*STUECK;deck(x,y,w,STUECK);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+STUECK)}}return x1>x0?[X0+x0*2,Y0+y0*2,(x1-x0)*2,(y1-y0)*2]:null},
  muenzen:function(u){var O2=[];if(u<=0||u>=1||aus)return O2;for(var i=0;i<44;i++){var q=(u-hs(i*3.7+nach)*.62)/.38;if(q<=0||q>=1)continue;var b=gr.b[i%gr.b.length],w=.35+hs(i*5.1)*2.45,r=.12+hs(i*2.3)*.4,e=q*q*.45+q*.55;r+=(1.12-r)*e;var x=b[0]+Math.cos(w)*b[2]*r,v=Math.min(1440,b[1]+Math.sin(w)*b[3]*r),z=zw(u,x,v),y=v-z-Math.abs(Math.sin(q*8+i))*9*(1-q)-4;if(x<26||x>754||y<GRENZE+12)continue;O2.push([Math.round(x/2)*2,Math.round(y/2)*2,Math.round(v)+2,(i+(q*16|0))&3])}return O2},
  anteil:function(u,x,y){return anteil(u,x*2,y*2)},hoehe:function(u,x,y){return zw(u,x*2,y*2)/2},schnitt:function(v,x,y,w,h){return schneide(M,v,x,y,w,h)},
  ende:function(){if(!aus&&stand<REIHEN){deck(0,0,W,H2);stand=REIHEN}},frei:function(){aus=1;MIX=0;c.width=c.height=0;M.leer=1}}}
// Goldglut um jede Fackel, drei Bilder: nur wo Gold liegt, in drei klaren Stufen
function* schein(s){if(!FERTIG[s])yield* hinten(s);var A=FERTIG[s];if(A.leer||!ST[s].b.length)return{bilder:[],x:0,y:0,z:4};var w=Math.ceil(A.w/2),h=Math.ceil(A.h/2),L=[],t0=jetzt();yield;
 for(var n=0;n<3;n++){var I=new ImageData(w,h),d=new Uint32Array(I.data.buffer);for(var y=0;y<h;y++){for(var x=0;x<w;x++){if(!A.T[Math.min(A.h-1,y*2)*A.w+Math.min(A.w-1,x*2)])continue;var l=0;for(var i=0;i<4;i++){var F0=LICHT[i],q=1-Math.hypot(x*4+A.x-F0[0]-(n-1)*6,(y*4+A.y-F0[1]-40)*.9)/(190+n*16);if(q>0)l+=q*q*(3-2*q)}var st=Math.min(3,Math.floor(l*4.4));if(st)d[y*w+x]=(st*(9+n*2)<<24|0x003c96ff)>>>0}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}var c=leinwand(w,h);c.getContext('2d').putImageData(I,0,0);L.push(c);yield;t0=jetzt()}
 return{bilder:L,x:A.x,y:A.y,z:4}}
function glanz(s){var f=FELD[s],L=[];if(!f||!ST[s].b.length)return L;for(var i=0;i<400&&L.length<46;i++){var b=ST[s].b[i%ST[s].b.length],w=hs(i*9.1)*6.28,e=Math.sqrt(hs(i*4.7))*.92,x=b[0]+Math.cos(w)*b[2]*e,v=b[1]+Math.sin(w)*b[3]*e;if(x<40||x>740)continue;var z=hz(f,x,v),y=Math.round(v-z-3);if(z<4||y<GRENZE+14)continue;var A=FERTIG[s],k=((y-A.y)>>1)*A.w+((Math.round(x)-A.x)>>1);if(Math.abs((A.T[k]||0)-tq(v))>3)continue;L.push([Math.round(x/2)*2,Math.round(y/2)*2,Math.round(v)])}return L}

root.AT3HAUFEN={male:function(s,schicht){return schicht==='vorn'?vorn(s):schicht==='schein'?schein(s):hinten(s)},uebergang:uebergang,ort:ort,GRENZE:GRENZE,hoehe:function(s,x,y){var f=FELD[s];return(f?hz(f,x*2,y*2):ST[s]?roh(s,x*2,y*2):0)/2},glanz:glanz,
 frei:function(s){var A=FERTIG[s];if(A&&A.bild)A.bild.width=A.bild.height=0;delete FERTIG[s];delete FELD[s]},stufen:function(){return Object.keys(ST).map(Number)},Pinsel:Pinsel,RAMPE:RM,ding:ding,hs:hs,O:O,AU:AU,leinwand:leinwand,gross:gross,speicher:function(){var b=MIX+Object.keys(FELD).length*GB*GH*4;for(var k in FERTIG){var A=FERTIG[k];if(!A.leer)b+=A.w*A.h*5}return b}};
})(self);
