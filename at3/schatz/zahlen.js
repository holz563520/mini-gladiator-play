// WAS DIE DATEI TUT: Zahlenwand, Zählbrett und Nischen der Schatzkammer (AT3 Schritt SC1, SCHATZKAMMER_FAHRPLAN.md). self.AT3ZAHLEN, nur Hauptkern, braucht schatz/haufen.js (Pinsel) und die geladene Schrift „AT3 Text“. Vom Spiel noch nicht geladen.
// Alle Zahlen kommen aus bild (AT3SCHATZ.bild, Schnittstelle Teil 1), hier wird nichts gezählt. Gleiche Werte malen nichts neu.
//  punkte(text, größe) → {w, d} Schrift im Punktraster (VT323, 20 = ihr eigenes Raster) · Pinsel.text(s, x, Grundlinie, Farbe, Vergrößerung, 'l'|'m'|'r', größe)
//  wand(g, bild) malt Rahmen (einmal vorgezeichnet) und Zahlen: Kasse, unterwegs, heute, höchstens 14 Tage als Münzsäulen, heute hell, Achse bei null · WAND = Lage in Bildpunkten
//  brett(g, bild) Zähltisch: je Stelle ein Turm aus null bis neun Münzen (zehn Turmbilder, einmal vorgezeichnet) und die Ziffer darunter · BRETT = Lage
//  bereite(bild) → Erzeuger, zeichnet Rahmen, Türme und Tisch in Häppchen vor
//  nische(i, stück) → Bild einer Nische (coin, mistake, tooth, best, low, null = Vorhang bzw. leer) · NISCHEN = Lage
(function(root){
'use strict';
var A=root.AT3HAUFEN;if(!A)return;var D=root.document,P=A.Pinsel,RM=A.RAMPE,O=A.O,hs=A.hs,TX={};
function punkte(s,gr){gr=gr||20;var k=gr+'|'+s;if(TX[k])return TX[k];var c=A.leinwand(Math.ceil(s.length*gr*.4)+6,gr+6),g=c.getContext('2d',{willReadFrequently:true});g.font=gr+'px "AT3 Text",monospace';g.fillStyle='#fff';g.fillText(s,2,gr);var w=Math.round(g.measureText(s).width),d=g.getImageData(0,0,c.width,c.height).data,L=[];
 for(var y=0;y<c.height;y++)for(var x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>(gr>=20&&/[WM]/.test(s[Math.floor((x-2)/(gr*.4))]||'')?170:118))L.push(x-2,y-gr)   /* W und M laufen im kleinen Raster sonst zu */;
 return TX[k]={w:w,d:L}}
P.prototype.text=function(s,x,y,c,al){var T=punkte(String(s)),x0=Math.round((al==='l'?x:al==='r'?x-T.w*2:x-T.w)/2)*2,y0=Math.round(y/2)*2;for(var i=0;i<T.d.length;i+=2)this.p(x0+T.d[i]*2,y0+T.d[i+1]*2,c);return this};   // immer im eigenen Raster der Schrift: ein Punkt = ein Weltpunkt
function schreibe(g,s,x,y,c,z,al,gr){var T=punkte(String(s),gr),x0=Math.round((al==='l'?x:al==='r'?x-T.w*z:x-T.w*z/2)/2)*2;y=Math.round(y/2)*2;g.fillStyle=c;for(var i=0;i<T.d.length;i+=2)g.fillRect(x0+T.d[i]*z,y+T.d[i+1]*z,z,z);return T.w*z}
function zahl(n){return Math.round(n).toLocaleString('en')}

// ══════ Zahlenwand ══════
var WAND={x:116,y:62,w:548,h:350},rahmen=null;
function* maleRahmen(){var W=WAND.w,H=WAND.h,q=new P(W,H),i;
 // Schiefertafel mit Kratzern und verwischter alter Rechnung
 var SF=['#17120f','#1f1915','#28211b','#322923','#3d332b'],x,y;for(y=34;y<H-22;y++){for(x=22;x<W-22;x++)q.ton(x,y,SF,.25);if(y%5===0)yield}
 for(i=0;i<16;i++){x=30+hs(i)*(W-90),y=44+hs(i*3)*(H-90);q.li(x,y,x+12+hs(i*7)*22,y,'#28211b')}
 // geschnitzter Goldrahmen: Eierstab, abgegriffene Stellen, eine Ecke geflickt
 var G=['#3a1f08','#6b400f','#9a6416','#c48a26','#e2b040','#f7d777'];
 for(i=0;i<16;i++){;var t=[.2,.5,.9,.8,.6,.45,.3,.55,.85,.95,.7,.5,.35,.6,.4,.15][i];for(x=6+i;x<W-6-i;x++){q.ton(x,18+i,G,t);q.ton(x,H-7-i,G,t*.72)}for(y=18+i;y<H-6-i;y++){q.ton(6+i,y,G,t*.95);q.ton(W-7-i,y,G,t*.62)}yield}
 for(x=30;x<W-34;x+=14){q.r(x,24,8,5,'#6b400f');q.r(x+1,24,6,4,'#e2b040');q.r(x+2,24,2,2,'#fdf0b8');q.r(x,H-17,8,5,'#3a1f08');q.r(x+1,H-17,6,4,'#c48a26')}
 for(y=48;y<H-34;y+=14){q.r(11,y,5,8,'#6b400f');q.r(11,y+1,4,6,'#e2b040');q.r(W-16,y,5,8,'#3a1f08');q.r(W-15,y+1,4,6,'#c48a26')}
 yield;[[17,29],[W-18,29],[17,H-18],[W-18,H-18]].forEach(function(c,j){q.kugel(c[0],c[1],12,12,G);q.kugel(c[0],c[1],6,6,j===3?RM.kupfer:RM.rot);q.r(c[0]-3,c[1]-4,2,2,'#fff')});
 q.r(W-60,H-24,24,18,'#6b4524');q.r(W-58,H-22,20,14,'#86592f');[[-57,-21],[-41,-21],[-57,-11],[-41,-11]].forEach(function(c){q.r(W+c[0],H+c[1],2,2,'#1c1c20')});
 // Wappen oben: eine Hand, die nichts wieder hergibt, zwischen Lorbeer
 yield;q.dreh(W/2,0,48,function(u){return 34*Math.sin(.5+u*2.3)},G);q.dreh(W/2,5,36,function(u){return 25*Math.sin(.5+u*2.3)},['#3a0d14','#5c1620','#7e2430','#98343e']);
 q.r(W/2-9,16,19,16,O);q.r(W/2-8,17,17,14,'#e2b040');[0,1,2,3].forEach(function(j){q.r(W/2-8+j*4.4,12,4,9,O);q.r(W/2-7+j*4.4,13,3,8,j%2?'#e2b040':'#f7d777')});q.r(W/2-11,22,5,8,O);q.r(W/2-10,23,4,6,'#f7d777');q.r(W/2-6,24,13,2,'#9a6416');q.r(W/2-3,31,8,5,'#9a6416');
 for(i=0;i<9;i++){[-1,1].forEach(function(s){var a=W/2+s*(40+i*9),b=22-Math.sin(i/8*3.1)*9;q.viel([[a,b],[a+s*7,b-6],[a+s*10,b],[a+s*4,b+3]],i%2?RM.gruen:['#3a1f08','#9a6416','#e2b040','#f7d777'],function(u,v){return .8-(v-b)*.08})})}
 yield;q.rand();yield;return q.bild()}
function wand(g,b){if(!rahmen){var it=maleRahmen(),e;do e=it.next();while(!e.done);rahmen=e.value}g.drawImage(rahmen,WAND.x,WAND.y);var x=WAND.x+36,y=WAND.y,w=WAND.w-72,m=WAND.x+WAND.w/2,s=zahl(b.gold),z=Math.max(2,Math.min(6,Math.floor(w/(s.length*8))))&~1;
 schreibe(g,'YOU OWN',x,y+72,'#d8b468',2,'l');schreibe(g,'DAY '+b.tag,x+w,y+72,'#9a8866',2,'r');
 var gy=y+158-(6-z)*4;schreibe(g,s,m+4,gy+4,'#4a2a08',z);schreibe(g,s,m,gy,'#ffd860',z);var T=punkte(s),x0=Math.round((m-T.w*z/2)/2)*2,i;gy=Math.round(gy/2)*2;g.fillStyle='#fff4c0';for(i=0;i<T.d.length;i+=2)if(T.d[i+1]<-9)g.fillRect(x0+T.d[i]*z,gy+T.d[i+1]*z,z,z);g.fillStyle='#d8962a';for(i=0;i<T.d.length;i+=2)if(T.d[i+1]>-4)g.fillRect(x0+T.d[i]*z,gy+T.d[i+1]*z,z,z);
 var r=b.heute.rest,ty=y+204;schreibe(g,'TODAY',x,ty,'#d8b468',2,'l');schreibe(g,(r<0?'-':'+')+zahl(Math.abs(r)),x+94,ty,r<0?'#8cc4f0':'#ffc25a',2,'l');
 if(b.unterwegs>0)schreibe(g,'ON ITS WAY '+zahl(b.unterwegs),x+w,ty,'#d8c8a0',2,'r');
 // Verlauf: Münzsäulen, heute hell, Achse beginnt bei null
 var V=b.verlauf.slice(-14),ma=1,n=V.length,bw=Math.min(54,Math.floor(w/Math.max(n,1))),fy=y+292,bx=x+Math.floor((w-bw*n)/2);V.forEach(function(e){ma=Math.max(ma,e[1])});
 V.forEach(function(e,i){var hoch=Math.round(e[1]/ma*76/6),l=i===n-1,X=Math.round((bx+i*bw+3)/2)*2,k,W=Math.floor((bw-6)/2)*2,C=l?['#fff4bc','#e6b642','#a06a18']:['#c88e29','#a06a18','#5a3610'];for(k=0;k<hoch;k++){var j=(k*5+i*3)%7===0?2:0,Y=fy-6-k*6;for(var c=0;c<3;c++){g.fillStyle=C[c];g.fillRect(X+j,Y+c*2,W,2)}}
  if(!hoch){g.fillStyle=e[1]>0?'#a8701c':'#5a4a38';g.fillRect(X,fy-2,W,2)}});
 g.fillStyle='#8a6a3a';g.fillRect(x,fy,w,3);g.fillStyle='#4a3820';g.fillRect(x,fy+3,w,2);
 schreibe(g,n<14?'SINCE DAY '+(V[0]?V[0][0]:b.tag):'14 DAYS',x,y+322,'#9a8866',2,'l');schreibe(g,'NOW',x+w,y+322,'#9a8866',2,'r')}

// ══════ Zähltisch ══════
var BRETT={x:200,y:424,w:380,h:172},tisch={},turm=null,TW=54;
function tuerme(){var it=tuermeG(),e;do e=it.next();while(!e.done);return turm}
function* tuermeG(){if(turm&&turm.length===10)return;turm=[];for(var n=0;n<10;n++){var q=new P(48,n*8+8);for(var k=0;k<n;k++){var j=(k*7%3)*2-2,y=q.h*2-12-k*8;q.r(6+j,y,36,8,'#c88e29');q.r(6+j,y,36,2,k===n-1?'#fff4bc':'#e6b642');q.r(6+j,y+6,36,2,'#6f4410');for(var i=0;i<4;i++)q.r(12+j+i*8,y+2,2,4,'#a06a18');q.r(38+j,y+2,4,4,'#a06a18')}if(n)q.rand();turm.push(q.bild());yield}}
function* bereite(b){var TT=[zahl(b.gold),'YOU OWN','TODAY','DAY '+b.tag,(b.heute.rest<0?'-':'+')+zahl(Math.abs(b.heute.rest)),'ON ITS WAY '+zahl(b.unterwegs),'14 DAYS','NOW'].concat(String(Math.round(b.gold)).split(''));for(var j=0;j<TT.length;j++)if(!TX['20|'+TT[j]]){punkte(TT[j]);yield}
 if(!rahmen)rahmen=yield* maleRahmen();yield;yield* tuermeG();var N=Math.max(5,String(Math.round(b.gold)).length);if(!tisch[N]){tisch[N]=yield* maleTischG(N);yield}for(var i=0;i<6;i++){var k=i+(b.stuecke[i]?b.stuecke[i].id:'');if(!NB[k]){NB[k]=yield* maleNische(i,b.stuecke[i]);yield}}}
function maleTisch(N){var it=maleTischG(N),e;do e=it.next();while(!e.done);return e.value}
function* maleTischG(N){var W=N*TW+76,q=new P(W+8,BRETT.h),i,x=4,y=84;
 [[x+10,44],[x+W-24,44]].forEach(function(a,k){q.stoff(a[0],y+34,16,46,RM.holz,'holz',k+3);q.r(a[0]-3,y+72,22,9,'#50301a');q.r(a[0]-3,y+72,22,2,'#86592f');q.r(a[0]+3,y+46,10,3,'#38210f')});q.stoff(x+26,y+58,W-52,6,RM.holz,'holz',8);
 yield;q.stoff(x,y,W,10,['#50301a','#6b4524','#86592f','#a3743f','#bf9054','#d8b074'],'holz',2);q.stoff(x+4,y+10,W-8,32,RM.holz,'holz',6);q.r(x+4,y+10,W-8,3,'#2a170a');
 for(i=0;i<N;i++){var X=x+38+i*TW;q.r(X+3,y+14,TW-6,26,'#38210f');q.r(X+4,y+15,TW-8,24,'#1f140b')}
 [x+12,x+W-22].forEach(function(a){q.kugel(a+5,y+26,6,6,RM.gold);q.kugel(a+5,y+26,3,3,RM.holz)});
 yield;
 // Kerze auf einem Schädelstück, Abakus mit fehlender Perle, Tintenfass
 q.kugel(x+16,y-5,11,5,RM.knochen);q.zyl(x+12,y-24,8,18,RM.papier);q.r(x+18,y-20,3,9,'#e0d3ac');q.r(x+15,y-27,2,4,'#1c1208');
 var ax=x+W-34;q.stoff(ax,y-30,32,4,RM.holz,'holz',3);q.stoff(ax,y-4,32,4,RM.holz,'holz',4);q.r(ax,y-30,3,30,'#86592f');q.r(ax+29,y-30,3,30,'#50301a');for(i=0;i<3;i++){q.r(ax+3,y-23+i*7,26,1,'#92969e');for(var j=0;j<4-i%2;j++)q.r(ax+5+j*4+(j>1?8:0),y-25+i*7,3,5,['#b93a40','#4b9cac','#c88e29'][i])}
 yield;q.rand();yield;return q.bild()}
function brett(g,b){var st=String(Math.max(0,Math.round(b.gold))),N=Math.max(5,st.length),t=tuerme(),T=tisch[N]||(tisch[N]=maleTisch(N)),x=Math.round(390-T.width/2),y=BRETT.y,i;g.fillStyle='rgba(8,4,2,.5)';g.fillRect(x+10,y+160,T.width-20,8);g.drawImage(T,x,y);
 for(i=0;i<N;i++){var d=st[st.length-N+i],X=x+4+38+i*TW+TW/2;if(d>0){var c=t[+d];g.drawImage(c,Math.round((X-24)/2)*2,y+90-c.height)}schreibe(g,d==null?'-':d,X,y+120,d==null?'#7a5c3a':'#ffe9b0',2)}}
function brettBreite(b){return Math.max(5,String(Math.round(b.gold)).length)*TW+84}

// ══════ Nischen: Things Money Did ══════
var NISCHEN=[[60,132],[60,246],[60,360],[720,132],[720,246],[720,360]];
var NB={};function nische(i,s){var k=i+(s?s.id:'');if(NB[k])return NB[k];var it=maleNische(i,s),e;do e=it.next();while(!e.done);return NB[k]=e.value}
function* maleNische(i,s){var q=new P(84,104),x,y,k;
 q.viel([[2,30],[10,10],[26,1],[58,1],[74,10],[82,30],[82,102],[2,102]],['#3f362d','#5a4e42','#736556','#8a7b69','#a39380'],function(a,b){return .62-(a>62?.2:0)+(b<10?.2:0)});
 for(k=0;k<7;k++){var w=Math.PI*(k/6);q.li(42-Math.cos(w)*28,34-Math.sin(w)*24,42-Math.cos(w)*40,34-Math.sin(w)*34,'#2c2520',2)}q.r(2,56,12,2,'#2c2520');q.r(70,62,12,2,'#2c2520');q.r(2,78,12,2,'#2c2520');
 yield;q.viel([[13,34],[20,18],[34,10],[50,10],[64,18],[71,34],[71,88],[13,88]],['#070504','#0e0a08','#17110d','#211912'],function(a,b){return (b/104)*.8-(Math.abs(a-42)<18?0:.2)});yield;
 q.stoff(8,86,68,12,['#4a4036','#6e604f','#8f7f69','#aa9a82','#c4b498'],'stein',i+2);q.r(8,96,68,3,'#3a3128');
 if(!s&&i<5){q.li(16,30,34,14,'#4a443e');q.li(16,44,48,12,'#3c3732');q.li(20,24,30,34,'#4a443e');q.li(26,18,42,28,'#3c3732');q.r(28,84,26,2,'#3a332c');q.r(37,80,3,3,'#0a0706');q.r(35,79,2,2,'#2a231e')}
 else if(i===5){for(x=14;x<70;x++){var f=Math.sin(x*.55)*.3+.5;for(y=16+Math.abs(x-42)*.16;y<86-(x%7<2?3:0);y++)q.ton(x,y|0,['#2c0a10','#4c1019','#701a25','#943040','#b85060'],f+(y<24?-.2:0))}q.r(12,16,60,3,'#c88e29');q.r(12,19,60,1,'#6f4410');[18,30,42,54,64].forEach(function(a){q.r(a,13,3,5,'#f7d777')});q.r(14,34,56,52,O);q.r(16,36,52,48,'#e0d3ac');q.text('NOT',42,56,'#5a3018');q.text('YET',42,80,'#96222d')}
 else if(s.id==='coin'){q.viel([[24,86],[28,70],[56,70],[60,86]],RM.rot,function(a,b){return .8-(b-70)/26+Math.sin(a*.7)*.1});q.kugel(42,58,12,12,RM.gold);q.kugel(42,58,8,8,['#6f4410','#a06a18','#c88e29'],{licht:.5});q.r(39,52,6,12,'#f8da76');q.r(38,53,2,3,'#fff');q.r(56,46,1,7,'#fff4bc');q.r(53,49,7,1,'#fff4bc')}
 else if(s.id==='mistake'){q.stoff(22,24,40,56,RM.holz,'holz',4);q.stoff(26,28,32,48,RM.papier,'papier',3);for(k=0;k<6;k++)q.r(29,34+k*6,[22,26,16,24,20,12][k],2,'#8f7c58');q.r(29,68,24,3,'#b93a40');q.kugel(50,70,5,5,RM.rot);q.r(40,20,4,5,'#92969e')}
 else if(s.id==='tooth'){q.kugel(42,50,20,14,RM.gold);q.dreh(33,54,30,function(u){return 9-u*6},RM.gold);q.dreh(52,54,26,function(u){return 8-u*5},RM.gold);q.r(36,38,8,3,'#fff4bc');q.r(30,43,3,6,'#f8da76');q.li(42,56,42,64,'#6f4410',2)}
 else if(s.id==='best'){for(k=0;k<9;k++){var j=(k*7%3)-1;q.r(28+j,78-k*6,28,7,'#6f4410');q.r(28+j,78-k*6,28,4,k===8?'#f8da76':'#c88e29');q.r(30+j,78-k*6,8,1,'#fff4bc')}q.r(54,28,10,8,'#4ea56a');q.r(53,24,1,24,'#86592f')}
 else if(s.id==='low'){q.kugel(42,80,17,6,RM.papier);q.zyl(36,62,13,18,RM.papier);q.r(47,66,4,12,'#f0e6c6');q.r(41,57,2,6,'#1c1208');q.r(24,82,8,3,'#e8dfc2');q.r(37,66,4,3,'#a8966c');q.r(38,72,5,2,'#a8966c')}
 yield;q.rand();yield;return q.bild()}

root.AT3ZAHLEN={bereite:bereite,punkte:punkte,schreibe:schreibe,zahl:zahl,wand:wand,WAND:WAND,brett:brett,BRETT:BRETT,brettBreite:brettBreite,nische:nische,NISCHEN:NISCHEN};
})(self);
