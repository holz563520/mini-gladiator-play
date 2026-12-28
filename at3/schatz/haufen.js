// WAS DIE DATEI TUT: Der Goldhaufen der Schatzkammer (AT3 Schritt SC1, SCHATZKAMMER_FAHRPLAN.md, Schnittstelle Teil 2). self.AT3HAUFEN, nur Hauptkern. Vom Spiel noch nicht geladen, bis Thomas SC1 freigibt (Prüfseite schatz/probe.html).
// Der Haufen ist ein Höhenfeld: Jede Münze liegt auf der Oberfläche, ihr Ton kommt aus Neigung, Mulde und dem Schein der vier Fackeln. Gemalt wird von hinten nach vorn in einen eigenen Punktspeicher (kein Canvas-Aufruf je Münze),
// daneben steht je Bildpunkt die Bodentiefe. Aus ihr schneidet „vorn“ das Gold, das vor einem Ding oder einer Figur liegt: So steckt alles richtig darin, auch was sich bewegt, ohne den Haufen neu zu malen.
//  AT3HAUFEN.male(stufe, 'hinten'|'vorn'|'schein') → Erzeuger, gibt nach höchstens 4 ms ab. Ergebnis (return):
//    hinten: {bild, x, y, w, h, muenzen} · vorn: {schnitt(v, x, y, w, h) → Leinwand oder null} (braucht hinten derselben Stufe) · schein: {bilder:[3], x, y, z} Goldglut in Viertelgröße
//  AT3HAUFEN.hoehe(stufe, x, y) → Goldhöhe in Weltpunkten an einer Bodenstelle · glanz(stufe) → feste Plätze für Funken [[x, y], …] in Bildpunkten · frei(stufe) gibt Speicher ab
//  AT3HAUFEN.Pinsel(w, h) → kleiner Punktmaler für alle Dinge der Kammer (truhen.js, zahlen.js, licht.js): r, p, zyl, dreh, kugel, viel, li, stoff, rand, bild
// GRAFIKSTIL (Thomas, 28.12.2026, Regel oben in KOEPFE_FAHRPLAN.md): ein Punkt der Zeichnung = ein Weltpunkt = ein Figurenpunkt, also immer 2 × 2 Bildpunkte. Wenige klare Flächen, höchstens sieben Töne je Material, kein Punktraster zwischen den Tönen, kein Rauschen.
// Maße werden überall in Bildpunkten angegeben (780 × 1580 = 390 × 790 Weltpunkte), der Pinsel legt sie auf ganze Weltpunkte. Stufen 1, 5 und 10 (SC1); die übrigen kommen mit SC3 in ST.
(function(root){
'use strict';
var D=root.document,B=780,H=1580,OBEN=590,O='#22150c';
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
 rubin:function(){return stein(RM.rot)},saphir:function(){return stein(RM.blau)},smaragd:function(){return stein(RM.gruen)},amethyst:function(){return stein(RM.lila)}
};
function stein(R){var q=new Pinsel(22,18);q.viel([[5,2],[16,2],[20,7],[11,16],[1,7]],R,function(x,y){return y<7?(x<8?1:x<14?.75:.5):(x<8?.6:x<13?.4:.15)});q.r(5,2,11,1,R[4]);q.li(1,7,20,7,R[1]);q.li(7,7,11,16,R[1]);q.li(14,7,11,16,R[0]);q.r(6,3,3,2,'#ffffff');return q.rand()}
var dingBild={};function ding(n){return dingBild[n]||(dingBild[n]=DING[n]())}

// ══════ Stufen: Hügel [Mitte x, Tiefe, Breite, Tiefe, Höhe], Grundschicht g in m = [links, hinten, rechts, vorn], t = Fundstücke [Name, x, Tiefe, versenkt] ══════
var ST={1:{b:[]},
 5:{b:[[404,968,212,128,176],[286,1040,128,74,78],[520,1050,120,70,66],[430,1106,110,48,34],[330,948,120,70,96]],
  t:[['leuchter',470,900,14],['krone',446,960,8],['kelch',476,1046,8],['truhe',344,1004,12],['teller',540,1056,12],['rubin',420,1086,2],['quittung',400,1122,10],['saphir',330,1072,3],['loeffel',560,1078,16],['barren',300,1090,6],['perlen',440,1030,8],['smaragd',500,1100,2],['amulett',372,962,10]]},
 10:{b:[[372,850,250,230,236],[540,1000,170,170,176],[232,1046,160,170,166],[486,1196,180,110,150],[268,1284,180,100,134],[560,1346,150,84,120]],g:86,m:[22,600,758,1446],
  t:[['leuchter',300,830,16],['bueste',246,1180,46],['krone',512,980,8],['kelch',330,1006,8],['lyra',588,1130,16],['vase',420,940,20],['truhe',424,1424,18],['schaedel',560,1240,10],['hand',282,1220,8],['teller',470,1090,12],['barren',250,1040,6],['barren',590,960,6],['perlen',440,1160,6],['gebiss',214,1290,6],['rubin',372,1130,2],['saphir',520,1330,2],['smaragd',300,1120,2],['amethyst',470,1300,2],['rubin',640,1220,2],['saphir',180,1010,2],['quittung',300,1400,12],['loeffel',600,1390,18],['amulett',380,1250,8],['kelch',470,1386,10],['krone',220,1380,10]]}};
var R4=4,GB=Math.ceil(B/R4)+1,GH=Math.ceil((1470-560)/R4)+1,V0=560,FELD={};
function rausch(x,v){return Math.sin(x*.043+v*.031)*.5+Math.sin(x*.021-v*.057+1.7)*.5+Math.sin(x*.097+v*.083+4)*.22+Math.sin(x*.13-v*.11)*.14}
function roh(s,x,v){var S=ST[s],z=0,i;if(!S)return 0;
 if(S.g){var m=S.m,j=Math.sin(x*.021+1)*13+Math.sin(x*.047)*6,r=Math.min(1,Math.max(0,Math.min((x-m[0]-Math.sin(v*.07)*3)/54,(m[2]-x+Math.sin(v*.06)*3)/54,(v-m[1]-34-Math.sin(x*.0125+1.1)*26-Math.sin(x*.031)*14)/150,(m[3]+j-v)/96)));z=S.g*Math.pow(r,.62)}
 for(i=0;i<S.b.length;i++){var b=S.b[i],dx=(x-b[0])/b[2],dv=(v-b[1])/b[3],w=Math.atan2(dv,dx),d=Math.hypot(dx,dv)/(1+.07*Math.sin(w*3+i*2)+.045*Math.sin(w*7+i)+.02*Math.sin(w*13+i*3)),h=0;if(d<1){h=b[4]*(d<.1?1-d*.62-.0*d:Math.pow(1-d,1.12)*1.055);if(h>z-26){var q=Math.max(0,1-Math.abs(h-z)/26);z=Math.max(z,h)+q*q*6.5}}}   /* weiche Kehle, wo zwei Hügel ineinanderrutschen */
 if(z>0){z+=rausch(x,v)*Math.min(5.5,z*.09);z=Math.min(z,Math.max(0,(v-OBEN)*.9))}return z>0?z:0}
function* feld(s){if(FELD[s])return FELD[s];var f={z:new Float32Array(GB*GH),x0:B,x1:0,y0:H,y1:0},t0=jetzt();for(var j=0;j<GH;j++){for(var i=0;i<GB;i++){var v=V0+j*R4,z=ST[s].b.length?roh(s,i*R4,v):0;f.z[j*GB+i]=z;if(z>1){f.x0=Math.min(f.x0,i*R4);f.x1=Math.max(f.x1,i*R4);f.y0=Math.min(f.y0,v-z);f.y1=Math.max(f.y1,v)}}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}return FELD[s]=f}
function hz(f,x,v){var a=x/R4,b=(v-V0)/R4,i=a|0,j=b|0;if(a<0||b<0||i>=GB-1||j>=GH-1)return 0;a-=i;b-=j;var k=j*GB+i,z=f.z;return(z[k]*(1-a)+z[k+1]*a)*(1-b)+(z[k+GB]*(1-a)+z[k+GB+1]*a)*b}

// ══════ Münzen: acht Lagen aus wenigen Weltpunkten [dx, dy, Ton]: helle Oberkante, Fläche, dunkle Unterkante ══════
var MZ=['.221.|10--m|.ddd.','.22 .|1 0-m|dddd.','.2211|10--m|.dddd','221.|0--m|ddd.','.21|1-0|0m-|ddd','.22.|1--0|0m--|.dd.','2211.|.10-m|..ddd','.1122|10--.|ddd..'].map(function(z){var L=[],r=z.split('|');r.forEach(function(q,y){for(var x=0;x<q.length;x++){var c=q[x];if(c!=='.')L.push([x-2,y-1,c==='2'?1:c==='1'||c===' '?1:c==='0'?0:c==='-'?0:c==='m'?-1:-3])}});return L});

// ══════ Licht: vier Fackeln und das Tor, dazu Grundlicht ══════
var LICHT=[[34,468,150,430,1.5],[746,468,150,430,1.35],[26,1176,130,290,.8],[754,1176,130,290,.72],[390,1500,170,360,.7],[390,560,330,560,.75]];
var HAPPEN=.8;   // Prüfabstand in ms: mit dem längsten Einzelstück bleibt jedes Häppchen auch bei CPU 4× klein
var FERTIG={},NT=AU.length-1;
function tq(v){return Math.max(1,Math.min(255,Math.round((v-V0)/4)))}
function* hinten(s){var f=yield* feld(s),S=ST[s],t0=jetzt(),n=0,i,j,x,y;
 if(!S.b.length){FERTIG[s]={leer:1};return{bild:null,x:0,y:0,w:0,h:0,muenzen:0}}
 var X0=Math.max(0,f.x0-34)&~1,X1=Math.min(B,f.x1+36),Y0=Math.max(0,Math.floor(f.y0)-70)&~1,Y1=Math.min(H,f.y1+30),W=(X1-X0)>>1,Hh=(Y1-Y0)>>1;yield;
 var I=new ImageData(W,Hh),d=new Uint32Array(I.data.buffer),T=new Uint8Array(W*Hh);yield;t0=jetzt();   // ein Eintrag = ein Weltpunkt
 // Schlagschatten des Haufens auf dem Boden, eine klare Fläche
 for(y=0;y<Hh;y++){for(x=0;x<W;x++){var gx=x*2+X0,gv=y*2+Y0;if(gv<OBEN||hz(f,gx,gv)>1)continue;if(hz(f,gx-12,gv-8)>1||hz(f,gx,gv-12)>1||hz(f,gx+8,gv-4)>1)d[y*W+x]=0x7a060a10}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
 function lege(cx,cy,ton,art,v,p){var L=MZ[art],P=p||AU32;cx=Math.round((cx-X0)/2);cy=Math.round((cy-Y0)/2);for(var i=0;i<L.length;i++){var a=cx+L[i][0],b=cy+L[i][1];if(a<0||b<0||a>=W||b>=Hh)continue;var t=ton+L[i][2];d[b*W+a]=P[t<0?0:t>NT?NT:t];T[b*W+a]=v}n++}
 function licht(x,v,z,nx,nv){var l=.3,i,nn=Math.sqrt(nx*nx+nv*nv+1);for(i=0;i<LICHT.length;i++){var L=LICHT[i],a=L[0]-x,b=L[1]-v,c=L[2]-z*.6,e=Math.sqrt(a*a+b*b+c*c),k=1-e/(L[3]*1.75);if(k<=0)continue;var m=(a*nx+b*nv+c)/(e*nn);if(m>0)l+=L[4]*m*k*k*(3-2*k)*.92}return Math.min(1.42,l)}
 var TE=(S.t||[]).slice().sort(function(a,b){return a[2]-b[2]}),ti=0;
 for(i=0;i<TE.length;i++)if(!dingBild[TE[i][0]]){ding(TE[i][0]);yield}t0=jetzt();
 for(var v=OBEN-4;v<1470;v+=5){
  while(ti<TE.length&&TE[ti][2]<=v){var e=TE[ti++],bi=ding(e[0]),bx=Math.round((e[1]-X0)/2-bi.w/2),by=Math.round((e[2]-hz(f,e[1],e[2])+(e[3]||0)-Y0)/2-bi.h);for(j=0;j<bi.h;j++)for(i=0;i<bi.w;i++){var fa=bi.d[j*bi.w+i];if(fa&&bx+i>=0&&bx+i<W&&by+j>=0&&by+j<Hh){d[(by+j)*W+bx+i]=fa;T[(by+j)*W+bx+i]=tq(e[2])}}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
  for(var xx=Math.max(14,X0+20)+((v/5&1)?4:0);xx<Math.min(B-14,X1-16);xx+=8){var h1=hs(xx*1.31+v*7.71),h2=hs(xx*3.17+v*2.33),px=xx+h1*6-3,pv=v+h2*4-2,z=hz(f,px,pv);if(z<=1.4)continue;
   var zx=(hz(f,px+8,pv)-hz(f,px-8,pv))/16,zv=(hz(f,px,pv+8)-hz(f,px,pv-8))/16;if(zv>1.15&&hz(f,px,pv+14)-z>12)continue;   /* abgewandte Seite, liegt ohnehin verdeckt */
   var la=px<390?-1:1,sh=Math.max(hz(f,px+la*26,pv-22)-z-16,hz(f,px+la*58,pv-46)-z-34,0),mu=(hz(f,px-22,pv)+hz(f,px+22,pv)+hz(f,px,pv-22)+hz(f,px,pv+22))/4-z,l=licht(px,pv,z,-zx*1.25,-zv*1.05),n1=Math.max(1,Math.min(3,Math.ceil((1-zv)*5/6.4)));
   for(var q2=0;q2<n1;q2++){var a1=hs(h1*91+q2*3.7+v),a2=hs(h2*57+q2*5.1+xx),K=.55+l*3-Math.min(1.5,sh*.036)-Math.max(-.9,Math.min(1.5,mu*.11));if(z<10)K-=.9;K=Math.round(K+(a1>.86?.8:a1<.16?-.8:0));   /* klare Flächen: nur jede dritte Münze weicht um einen Ton ab */
    var pal=a1<.012?AG32:a1>.985?CU32:null;lege(px+(q2?a1*6-3:0),pv-z+q2*(1-zv)*5/n1,K,a2<.62?(a2*6.4|0):4+((a2-.62)*10.5|0),tq(pv),pal)}}
  if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
 // verstreute Münzen um den Fuß
 for(i=0;i<(S.g?18:90);i++){var b0=S.b[i%S.b.length],w=hs(i*5.3+s)*6.283,o=1+Math.pow(hs(i*2.9+s),2.2)*.42,ax=b0[0]+Math.cos(w)*b0[2]*o,av=b0[1]+Math.sin(w)*b0[3]*o;if(ax<X0+12||ax>X1-12||av<OBEN+40||av>Math.min(1440,Y1-10)||hz(f,ax,av)>1.4)continue;x=Math.round((ax-X0)/2);y=Math.round((av-Y0)/2);for(var u=-2;u<4;u++)if(!T[(y+2)*W+x+u])d[(y+2)*W+x+u]=0x8c060a10;lege(ax,av,3,i%4,tq(av),null)}
 // fertigen Speicher in Streifen übergeben
 yield;var c=leinwand(W,Hh);yield;var g=c.getContext('2d');yield;for(y=0;y<Hh;y+=32){g.putImageData(I,0,0,0,y,W,Math.min(32,Hh-y));yield}
 FERTIG[s]={x:X0,y:Y0,w:W,h:Hh,T:T,bild:c};return{bild:c,x:X0,y:Y0,w:W*2,h:Hh*2,muenzen:n}}
function* vorn(s){if(!FERTIG[s])yield* hinten(s);var A=FERTIG[s];return{schnitt:function(v,x,y,w,h){if(A.leer)return null;x=Math.round((x-A.x)/2);y=Math.round((y-A.y)/2);w=Math.ceil(w/2);h=Math.ceil(h/2);var a0=Math.max(x,0),b0=Math.max(y,0),a1=Math.min(x+w,A.w),b1=Math.min(y+h,A.h);if(a1<=a0||b1<=b0)return null;
  var I=null,o=null,T=A.T,q=tq(v);for(var b=b0;b<b1;b++){var k=b*A.w+a0,m=(b-y)*w+a0-x;for(var a=a0;a<a1;a++,k++,m++)if(T[k]>q){if(!I){I=new ImageData(w,h);o=new Uint32Array(I.data.buffer)}o[m]=0xff000000}}if(!I)return null;
  var c=leinwand(w,h),g=c.getContext('2d');g.putImageData(I,0,0);g.globalCompositeOperation='source-in';g.drawImage(A.bild,-x,-y);return gross(c)}}}
// Goldglut um jede Fackel, drei Bilder: nur wo Gold liegt, in drei klaren Stufen
function* schein(s){if(!FERTIG[s])yield* hinten(s);var A=FERTIG[s];if(A.leer)return{bilder:[],x:0,y:0,z:4};var w=Math.ceil(A.w/2),h=Math.ceil(A.h/2),L=[],t0=jetzt();yield;
 for(var n=0;n<3;n++){var I=new ImageData(w,h),d=new Uint32Array(I.data.buffer);for(var y=0;y<h;y++){for(var x=0;x<w;x++){if(!A.T[Math.min(A.h-1,y*2)*A.w+Math.min(A.w-1,x*2)])continue;var l=0;for(var i=0;i<4;i++){var F0=LICHT[i],q=1-Math.hypot(x*4+A.x-F0[0]-(n-1)*6,(y*4+A.y-F0[1]-40)*.9)/(190+n*16);if(q>0)l+=q*q*(3-2*q)}var st=Math.min(3,Math.floor(l*4.4));if(st)d[y*w+x]=(st*(9+n*2)<<24|0x003c96ff)>>>0}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}var c=leinwand(w,h);c.getContext('2d').putImageData(I,0,0);L.push(c);yield;t0=jetzt()}
 return{bilder:L,x:A.x,y:A.y,z:4}}
function glanz(s){var f=FELD[s],L=[];if(!f||!ST[s].b.length)return L;for(var i=0;i<400&&L.length<46;i++){var b=ST[s].b[i%ST[s].b.length],w=hs(i*9.1)*6.28,e=Math.sqrt(hs(i*4.7))*.92,x=b[0]+Math.cos(w)*b[2]*e,v=b[1]+Math.sin(w)*b[3]*e;if(x<40||x>740)continue;var z=hz(f,x,v),y=Math.round(v-z-3);if(z<4)continue;var A=FERTIG[s],k=((y-A.y)>>1)*A.w+((Math.round(x)-A.x)>>1);if(Math.abs((A.T[k]||0)-tq(v))>3)continue;L.push([Math.round(x/2)*2,Math.round(y/2)*2,Math.round(v)])}return L}

root.AT3HAUFEN={male:function(s,schicht){return schicht==='vorn'?vorn(s):schicht==='schein'?schein(s):hinten(s)},hoehe:function(s,x,y){var f=FELD[s];return(f?hz(f,x*2,y*2):ST[s]?roh(s,x*2,y*2):0)/2},glanz:glanz,
 frei:function(s){var A=FERTIG[s];if(A&&A.bild)A.bild.width=A.bild.height=0;delete FERTIG[s];delete FELD[s]},stufen:function(){return Object.keys(ST).map(Number)},Pinsel:Pinsel,RAMPE:RM,ding:ding,hs:hs,O:O,AU:AU,leinwand:leinwand,gross:gross,speicher:function(){var b=0;for(var k in FERTIG){var A=FERTIG[k];if(!A.leer)b+=A.w*A.h*5}return b}};
})(self);
