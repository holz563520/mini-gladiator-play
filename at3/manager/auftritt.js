// WAS DIE DATEI TUT: Musterstück Meet Your Manager und The Inspection (AT3 Schritt MA13, MANAGER_FAHRPLAN.md): Quintus stellt sich vor und schreitet danach die Reihe der Männer ab. window.AT3AUFTRITT. Wartet auf Freigabe, vom Spiel noch nicht geladen (MA14).
//  hallo(ziel, {nur:[1…5]|null}, o)   fünf Sätze, je eine schmierige Geste. Wer ihn schon vom Komitee kennt, bekommt nur:[3,4].
//  reihe(ziel, {maenner:[{id, gruppe, spruch, klein}]}, o)   höchstens sechs Männer, je ein Satz; Supertalent goldener Rahmen und voller Name, Trash grauer Rahmen und Nummer, der Name steht immer am Rahmen (Regel 5)
//   → {weiter(), schritt(ms) (nur mit o.hand: die Uhr von Hand stellen, für Filme und Prüfungen), stand(), weg()}      am Ende und bei Skip: o.tu('fertig')
//  o = wie plan.js, dazu wer(id).figur → {bild, folgen:{stehen, schreck, stramm, kratzen: [[x, y, Breite, Höhe, Fuß x, Fuß y]]}, fps} (ohne Figur steht nur der Rahmen da), zeit 'tag'|'abend'|'nacht', hand, sofort
// Bilder: at3/komitee/synergus.* (stehen, reden, gehen, verbeugen, Marotten) und at3/manager/quintus-gesten.* (herz, zwinkern, schulter, sarg, schild), beide aus tools/ko-figuren.cjs, Blick nach rechts. Männer blicken gespiegelt zu ihm.
// Bühne: ein Stück Hofwand hinter der Unterkunft, 1 Bildpunkt der Figur = 2 Punkte auf dem Schirm, einmal vorgezeichnet; je Bild nur Figuren, Flammen, Rauch, Fliegen, Tropfen, Schilder und Tuch. Höchstens zehn Bilder je Sekunde, verdeckt steht sie still, bei „Bewegung reduzieren“ Standbild.
// Weiter geht es von selbst nach der Lesezeit (zusammen höchstens 40 Sekunden) oder mit einem Tipp; der letzte Satz bleibt stehen.
(function(root){
'use strict';
var D=root.document, Q=root.L4QUINTUS, _=Q._, el=_.el, dazu=_.dazu, t=_.t, knopf=_.knopf, O='#22150c', TAKT=100, ABST=120;
function hs(a,b){var q=Math.imul(a+1,374761393)^Math.imul((b||0)+7,668265263);q=Math.imul(q^q>>>13,1274126177);return((q^q>>>16)>>>0)/4294967296}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function rahmen(g,x,y,w,h,c){R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c)}
function wort(g,s,x,y,c,mitte){g.font='16px "AT3 Text","MQ Text",monospace';g.textBaseline='alphabetic';g.fillStyle=c;g.textAlign='left';if(mitte)x=Math.round(x-g.measureText(s).width/2);g.fillText(s,x,y)}
var HZ=['#6d4a2c','#7a5432','#5f4026','#86603a'], HD='#3c2716', HL='#9c7347';
function brett(g,x,y,w,h,n){rahmen(g,x,y,w,h,HZ[n%4]);R(g,x,y,w,1,HL);R(g,x,y+h-1,w,1,HD);for(var i=0;i<w/9;i++)R(g,x+2+hs(i,n)*(w-8),y+2+hs(i,n+9)*(h-4),3+hs(i,n+5)*6,1,hs(i,n+2)>.5?HD:HL)}
function sandale(g,x,y,c,n){R(g,x,y+3,10,2,O);R(g,x+1,y+2,8,1,c);R(g,x+6,y,2,2,c);R(g,x+2,y,1,2,c);R(g,x+3,y+1,3,1,n?'#c49a5e':'#8e1f2a')}
function sarg(g,x,y,w,h,s,auf){var i,k=Math.round(h*.3),b;for(i=-1;i<=h;i++){b=i<k?Math.round(w*(.62+.38*i/k)):Math.round(w*(1-.3*(i-k)/(h-k)));R(g,x+(w-b)/2-1,y+i,b+2,1,O);if(i>=0&&i<h)R(g,x+(w-b)/2,y+i,b,1,i%9===8?HD:HZ[(i/9|0)%4])}
 for(i=3;i<h-3;i++){b=i<k?Math.round(w*(.62+.38*i/k)):Math.round(w*(1-.3*(i-k)/(h-k)));R(g,x+(w-b)/2,y+i,1,1,HL);if(auf&&b>12)R(g,x+(w-b)/2+4,y+i,b-8,1,i<6?'#1a110b':(i*7+x)%5?'#2a1c12':'#322216')}
 if(auf){R(g,x+w/2-6,y+k-6,12,5,'#c7b896');R(g,x+w/2-6,y+k-6,12,1,'#efe0b6');for(i=0;i<4;i++)R(g,x+w-1,y+12+i*Math.round((h-20)/4),4,1,'#efe6cf')}
 if(s){wort(g,s,x+w/2,y+Math.round(h*.62),auf?'#d9c79a':'#2a1a10',1)}}
function schaedel(g,x,y){R(g,x,y,9,6,O);R(g,x+1,y-1,7,1,O);R(g,x+1,y,7,5,'#e6dcc0');R(g,x+1,y,7,1,'#fff8e2');R(g,x+2,y+2,2,2,O);R(g,x+5,y+2,2,2,O);R(g,x+2,y+6,5,2,'#cfc19c');R(g,x+3,y+6,1,2,O);R(g,x+5,y+6,1,2,O)}
function fass(g,x,y,w,h){for(var i=0;i<h;i++){var b=w-(i<3||i>h-4?2:0);R(g,x+(w-b)/2-1,y+i,b+2,1,O);R(g,x+(w-b)/2,y+i,b,1,'#7a4a2a')}for(i=0;i<w-2;i+=5)R(g,x+1+i,y+1,1,h-2,'#4b2b18');R(g,x+3,y+2,2,h-4,'#a06a3e');[4,h-6].forEach(function(k){R(g,x-1,y+k,w+2,2,'#4a4a4a');R(g,x+2,y+k,4,1,'#9a9a92')});R(g,x,y-1,w,2,O);R(g,x+1,y-1,w-2,1,'#2a1a12')}
function wurzelkranz(g,x,y,r){for(var i=0;i<26;i++){var a=i/26*6.283,c=['#3f6a2c','#5c8a3c','#2d4d22','#6fa04a'][i%4];R(g,x+Math.cos(a)*r-2,y+Math.sin(a)*r-1,4,3,O)}for(i=0;i<26;i++){a=i/26*6.283;R(g,x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,3,2,['#3f6a2c','#5c8a3c','#2d4d22','#6fa04a'][i%4])}[0,2,4].forEach(function(k){R(g,x+Math.cos(k)*r,y+Math.sin(k)*r,2,2,'#c8403a')})}
var HIMMEL={tag:['#6f9cc0','#86aecb','#9fc0d2','#bcd2d6','#d8e0d0'],abend:['#33264a','#573552','#8c4a4c','#c4743f','#e8a850'],nacht:['#0d1226','#141b34','#1c2542','#263050','#313c5c']};
// Wand, Himmel, Boden: B Weltbreite, H Höhe, G Fuß der Wand
function wand(g,B,H,G,zeit){var W0=Math.max(-6,G-168),x,y,i,k,h=HIMMEL[zeit]||HIMMEL.abend;
 for(y=0;y<Math.max(0,W0+12);y++){k=y/Math.max(1,W0+12)*4.99;i=k|0;R(g,0,y,B,1,h[i]);if(k-i>.6&&i<4)for(x=y%2*2;x<B;x+=k-i>.8?2:4)R(g,x,y,1,1,h[i+1])}
 if(W0>14){if(zeit==='nacht')for(i=0;i<B/9;i++)R(g,hs(i,1)*B,hs(i,2)*W0*.8,1,1,'#e8e6d0');var dk=zeit==='tag'?'#5f7480':zeit==='nacht'?'#0b0f1e':'#2a1c2e',d2=zeit==='tag'?'#71868f':zeit==='nacht'?'#11172b':'#3b2738';
  for(x=-20;x<B;x+=190){R(g,x+20,W0-26,100,40,dk);R(g,x+30,W0-32,64,8,dk);for(i=0;i<10;i++){R(g,x+24+i*10,W0-20,5,9,d2);R(g,x+25+i*10,W0-21,3,1,d2)}R(g,x+140,W0-14,34,30,dk);for(i=0;i<9;i++)R(g,x+140+i*2,W0-14-i,34-i*4,1,dk);R(g,x+152,W0-6,3,4,'#e8b04a')}}
 // senkrechte Bretter, ungleich hoch
 for(x=0,i=0;x<B;i++){var b=9+(hs(i,3)*6|0),o=W0+(hs(i,4)*7|0),c=HZ[hs(i,5)*4|0];R(g,x,o-1,b,G-o+1,O);R(g,x+1,o,b-2,G-o,c);R(g,x+1,o,1,G-o,HL);R(g,x+b-2,o,1,G-o,HD);
  for(k=0;k<13;k++){y=o+5+hs(i,k+20)*(G-o-12);R(g,x+2+hs(i,k+40)*(b-6),y,1,4+hs(i,k+60)*12,hs(i,k+80)>.45?HD:HL)}if(hs(i,6)>.6){y=o+20+hs(i,7)*90;R(g,x+3,y,4,3,HD);R(g,x+4,y+1,2,1,'#1f130a')}if(hs(i,8)>.82){y=o+30+hs(i,9)*70;R(g,x+1,y,b-2,10,'#8d6f47');R(g,x+2,y+1,1,1,O);R(g,x+b-4,y+8,1,1,O);R(g,x+1,y+9,b-2,1,HD)}if(hs(i,10)>.85)R(g,x+2,o+hs(i,11)*60+40,3,5,'#5a1512');x+=b}
 [W0+20,G-46].forEach(function(q,n){R(g,0,q-1,B,9,O);R(g,0,q,B,7,'#553820');R(g,0,q,B,1,HL);R(g,0,q+6,B,1,'#2d1b0e');for(i=0;i<B/8;i++)R(g,hs(i,n+30)*B,q+2+hs(i,n+31)*3,3+hs(i,n+32)*8,1,hs(i,n+33)>.5?'#3c2716':'#6e4b2c');for(i=6;i<B;i+=34){R(g,i,q+2,2,2,'#1a110a');R(g,i,q+2,1,1,'#9a9a92')}});
 // Steinsockel
 var ST=['#7b6f60','#6f6456','#85796a','#5f5548'];for(y=0;y<2;y++)for(x=-(y*9),i=0;x<B;i++){b=15+(hs(i,y+50)*12|0);R(g,x,G-14+y*7,b,7,'#3a3128');R(g,x,G-14+y*7,b-1,6,ST[hs(i,y+51)*4|0]);R(g,x,G-14+y*7,b-1,1,'#978a78');if(hs(i,y+52)>.6)R(g,x+3+hs(i,y+53)*6,G-11+y*7,3,1,'#4b4238');if(hs(i,y+54)>.72)R(g,x+1,G-10+y*7,5,3,'#55703a');x+=b}
 // Sandboden mit Schatten an der Wand, Fußspuren, Halmen, Flecken
 var SA=['#b08a55','#a57f4c','#bd9862','#977142','#c9a670'];R(g,0,G,B,H-G,SA[0]);for(i=0;i<B*(H-G)/9;i++)R(g,hs(i,60)*B,G+hs(i,61)*(H-G),1+hs(i,62)*2.4,1,SA[1+hs(i,63)*4|0]);R(g,0,G,B,3,'#6b4d2b');for(x=0;x<B;x+=2)R(g,x,G+3+(x/2%2),1,1,'#7d5c36');
 for(i=0;i<B/16;i++){x=hs(i,64)*B;y=G+8+hs(i,65)*(H-G-12);R(g,x,y,5,2,'#8d6a3d');R(g,x+6,y,2,2,'#8d6a3d')}for(i=0;i<B/26;i++){x=hs(i,66)*B;y=G+1+hs(i,67)*3;R(g,x,y-4,1,5,'#5c7a34');R(g,x+2,y-3,1,4,'#6f8a3a');R(g,x-2,y-2,1,3,'#4a642a')}
 for(i=0;i<B/70;i++){x=hs(i,68)*B;y=G+9+hs(i,69)*12;R(g,x,y,9,3,'#7a2a1e');R(g,x+2,y-1,5,5,'#7a2a1e');R(g,x+3,y,3,2,'#94372a');R(g,x+12,y+2,2,1,'#7a2a1e')}
 for(i=0;i<B/40;i++){x=hs(i,70)*B;y=G+6+hs(i,71)*(H-G-9);R(g,x,y,4,2,'#6f6456');R(g,x,y,3,1,'#978a78')}return W0}
function licht(g,x,y,r){for(var k=0;k<4;k++){var q=r*(1-k*.22);g.fillStyle='rgba(255,176,72,.075)';for(var dy=-q;dy<q;dy+=3){var b=Math.sqrt(q*q-dy*dy)|0;g.fillRect(x-b,y+dy|0,b*2,3)}}}
function nachtdecke(g,B,H,zeit){if(zeit!=='nacht')return;g.globalCompositeOperation='multiply';R(g,0,0,B,H,'#66709c');g.globalCompositeOperation='source-over'}
function fackelhalter(g,x,y){rahmen(g,x-1,y+4,4,15,'#4b2f1a');R(g,x,y+5,1,13,'#7a5432');R(g,x-3,y+2,8,4,O);R(g,x-2,y+3,6,2,'#5a5a56');R(g,x-1,y+19,4,2,'#8a8a82')}
// ── Kram: jede Funktion zeichnet Festes; was lebt, kommt in L {art, x, y}; TI sind die Stellen zum Antippen [x, y, b, h, Text]
function kramHallo(g,H,G,W0,L,TI){var y,i;
 // Schild am Balken
 y=W0+31;R(g,30,y-5,1,7,'#8a7a5a');R(g,104,y-5,1,7,'#8a7a5a');brett(g,22,y,92,20,2);wort(g,'WE CARE',68,y+14,'#f3e2b8',1);R(g,97,y+11,9,1,'#8e1f2a');TI.push([20,y-4,96,26,'schild.schild']);
 // Regal mit gebrauchten Schuhen
 y=G-104;brett(g,0,y,40,5,1);R(g,4,y+6,2,6,HD);R(g,33,y+6,2,6,HD);sandale(g,2,y-6,'#8a5a30');sandale(g,14,y-6,'#6e4526',1);sandale(g,27,y-6,'#a06a3a');R(g,16,y-13,9,7,O);R(g,17,y-12,7,6,'#7a5230');R(g,18,y-14,5,2,'#8a5f38');L.push({art:'preis',x:8,y:y+6},{art:'preis',x:21,y:y+6},{art:'preis',x:32,y:y+6});brett(g,0,y+20,34,17,3);wort(g,'USED',17,y+33,'#f3e2b8',1);TI.push([0,y-16,42,56,'schild.schuhe']);
 // Fass mit gebrauchten Schwertern
 for(i=0;i<4;i++){R(g,5+i*6,G-34-i%2*5,3,20,O);R(g,6+i*6,G-33-i%2*5,1,19,'#b9bec2');R(g,3+i*6,G-30-i%2*5,7,2,'#8a6a2a')}R(g,9,G-44,6,4,O);R(g,10,G-43,4,2,'#d9a27c');fass(g,2,G-18,26,27);TI.push([0,G-46,30,56,'schild.fass']);L.push({art:'tropf',x:27,y:G-4,b:G+8});
 // Urkunde
 y=G-138;rahmen(g,126,y,34,24,'#8a5a2e');R(g,127,y+1,32,1,'#c08a4a');R(g,129,y+3,28,18,'#efe0b6');R(g,132,y+6,22,2,'#8e1f2a');[10,13,16].forEach(function(q,n){R(g,132,y+q,[20,17,11][n],1,'#8a7a5a')});R(g,149,y+14,5,5,'#d8a634');R(g,150,y+19,1,3,'#8e1f2a');R(g,152,y+19,1,3,'#8e1f2a');TI.push([124,y-2,38,28,'schild.urkunde']);
 // Strichliste
 for(i=0;i<5;i++)R(g,128+i*3,G-104,1,8,'#d9cfb4');R(g,126,G-99,16,1,'#d9cfb4');for(i=0;i<3;i++)R(g,147+i*3,G-104,1,8,'#d9cfb4');TI.push([122,G-108,36,16,'schild.strich']);
 // Sarg zur Anprobe, mit Kreidemaß
 sarg(g,134,G-84,40,90,'TRY',1);R(g,126,G+7,54,2,'#6b4d2b');TI.push([130,G-86,48,92,'schild.sarg']);L.push({art:'fliege',x:154,y:G-60,n:0},{art:'fliege',x:160,y:G-40,n:1});
 // Kranz „SORRY“ an der Wand
 wurzelkranz(g,196,G-66,13);R(g,183,G-58,28,12,O);R(g,184,G-57,26,10,'#efe0b6');R(g,187,G-54,20,1,'#8e1f2a');R(g,187,G-51,14,1,'#8e1f2a');TI.push([180,G-82,34,38,'schild.kranz']);
 // Kiste mit Verträgen, Schädel mit Kerze, Trinkgeldtopf
 brett(g,180,G-18,30,22,0);for(i=0;i<4;i++){R(g,182+i*7,G-28+i%2*3,6,12,O);R(g,183+i*7,G-27+i%2*3,4,10,'#e6d6ac');R(g,183+i*7,G-22+i%2*3,4,1,'#8e1f2a')}TI.push([178,G-30,34,34,'schild.rolle']);
 schaedel(g,106,G-2);R(g,109,G-9,3,6,O);R(g,110,G-8,1,5,'#efe6cf');L.push({art:'kerze',x:110,y:G-10});R(g,105,G+6,12,1,'#7d5c36');TI.push([100,G-14,20,24,'schild.schaedel']);
 rahmen(g,186,G+10,15,12,'#a2583a');R(g,187,G+11,3,10,'#c87a52');R(g,184,G+8,19,3,O);R(g,185,G+9,17,1,'#d08a60');R(g,190,G+6,2,2,'#e8bd48');R(g,195,G+5,3,3,'#e8bd48');R(g,190,G+14,7,4,'#efe0b6');R(g,191,G+15,5,1,'#8e1f2a');TI.push([182,G+3,24,22,'schild.kasse']);
 // Teppich für ihn selbst
 R(g,34,G+9,78,14,O);R(g,35,G+10,76,12,'#7b1a24');R(g,35,G+12,76,1,'#d8a634');R(g,35,G+19,76,1,'#d8a634');for(i=0;i<9;i++)R(g,38+i*8,G+15,3,1,'#a83a42');R(g,90,G+16,9,4,'#5d0f18');for(i=0;i<6;i++){R(g,32,G+10+i*2,2,1,'#d8a634');R(g,112,G+10+i*2,2,1,'#d8a634')}
 fackelhalter(g,119,G-92);L.push({art:'flamme',x:120,y:G-90});L.push({art:'tuch',x:212,y:W0+28})}
function kramReihe(g,B,H,G,W0,L,TI,n){for(var i=0;i<n;i++){var X=150+i*ABST,k=i%6,a,j;
  // Nummer mit Kreide an der Wand und auf dem Boden, Strich, an dem er stehen soll
  R(g,X-22,G-3,44,1,'#e6dcc0');R(g,X-30,G+20,60,2,'#e6dcc0');for(j=0;j<7;j++)R(g,X-28+j*9,G+20,3,2,'#b99a68');
  R(g,X+20,G-104,1,58,'#d9cfb4');for(j=0;j<8;j++)R(g,X+20,G-104+j*8,j%2?3:5,1,'#d9cfb4');brett(g,X+27,G-96,15,18,i);wort(g,String(i+1),X+35,G-82,'#f3e2b8',1);
  a=X+54;if(k===0){sarg(g,a-6,G-62,28,66,'S',0);TI.push([a-8,G-64,32,70,'schild.sarg'])}
  if(k===1){fass(g,a-6,G-20,24,26);L.push({art:'tropf',x:a+17,y:G-6,b:G+6});schaedel(g,a+1,G-29);TI.push([a-8,G-32,30,40,'schild.schaedel'])}
  if(k===2){sarg(g,a-10,G-76,34,82,'M',0);TI.push([a-12,G-78,38,86,'schild.sarg'])}
  if(k===3){wurzelkranz(g,a+6,G-62,12);R(g,a-6,G-54,25,10,O);R(g,a-5,G-53,23,8,'#efe0b6');R(g,a-2,G-50,17,1,'#8e1f2a');brett(g,a-8,G-14,28,18,2);for(j=0;j<3;j++){R(g,a-5+j*8,G-23,6,11,O);R(g,a-4+j*8,G-22,4,9,'#e6d6ac')}TI.push([a-10,G-78,34,40,'schild.kranz'])}
  if(k===4){sarg(g,a-13,G-88,40,94,'L',1);L.push({art:'fliege',x:a+6,y:G-60,n:i});TI.push([a-15,G-90,46,98,'schild.sarg'])}
  if(k===5){brett(g,a-10,G-66,34,5,1);sandale(g,a-8,G-72,'#8a5a30');sandale(g,a+4,G-72,'#6e4526',1);L.push({art:'preis',x:a-2,y:G-60},{art:'preis',x:a+10,y:G-60});TI.push([a-12,G-76,38,30,'schild.schuhe'])}
  if(i%2===0){fackelhalter(g,X-34,G-92);L.push({art:'flamme',x:X-33,y:G-90})}else L.push({art:'tuch',x:X-46,y:W0+28})}
 fackelhalter(g,28,G-92);L.push({art:'flamme',x:29,y:G-90});fass(g,2,G-18,24,26);brett(g,8,W0+31,96,20,2);wort(g,'STAND STILL',56,W0+45,'#f3e2b8',1)}
// ── Was sich bewegt ──
function lebt(g,L,z,G,von,bis,still){L.forEach(function(e){if(e.x<von-30||e.x>bis+30)return;var x=e.x,y=e.y,n=still?1:Math.floor(z*9)+Math.round(x),a,i,h;
 if(e.art==='flamme'){h=[9,11,8,12,10][n%5];a=[0,1,0,-1][n%4];R(g,x-3,y-4,7,7,'#c23a1a');R(g,x-2+a,y-h+2,4,h-2,'#e8701f');R(g,x-1+a,y-h+4,3,h-4,'#f6b03a');R(g,x,y-4,1,5,'#fff2b8');R(g,x+a*2,y-h-2,1,2,'#f6b03a');for(i=0;i<3;i++){h=(z*14+i*13)%40;R(g,x+Math.sin(h/5+i)*3,y-14-h,h>22?1:2,h>22?1:2,h>22?'rgba(120,108,96,.35)':'rgba(120,108,96,.6)')}h=(z*22+x)%26;if(h<18)R(g,x+Math.sin(h+x)*4,y-10-h,1,1,'#ffb03a')}
 else if(e.art==='kerze'){a=n%3===1?1:0;R(g,x,y-3-a,1,3+a,'#f6b03a');R(g,x,y-1,1,1,'#fff2b8')}
 else if(e.art==='preis'){a=still?0:Math.sin(z*2.1+x)*2.2;for(i=0;i<5;i++)R(g,x+a*i/5,y+i,1,1,'#8a7a5a');R(g,x+a-3,y+5,7,6,O);R(g,x+a-2,y+6,5,4,'#efe0b6');R(g,x+a-1,y+7,3,1,'#8e1f2a')}
 else if(e.art==='tropf'){h=(z*.55+x*.13)%1;if(h<.7){i=h/.7;R(g,x,y+(e.b-y)*i*i,1,2,'#a83a42')}else R(g,x-2,e.b,5,1,'#a83a42')}
 else if(e.art==='fliege'){a=z*3.1+e.n*2;i=x+Math.sin(a*1.3)*13+Math.sin(a*2.9)*4;h=y+Math.cos(a)*9+Math.sin(a*3.3)*3;R(g,i,h,2,1,'#120c08');if(n%2)R(g,i,h-1,2,1,'#c9d6da')}
 else if(e.art==='tuch'){for(i=0;i<13;i++){h=still?0:Math.sin(z*2.4+i*.55+x)*1.6;R(g,x+i,y+h-1,1,36-(i%4===1?4:i%3),O);R(g,x+i,y+h,1,33-(i%4===1?4:i%3),i<1||i>11?'#5d0f18':h>0?'#8e1f2a':'#a83440');if(i>3&&i<9)R(g,x+i,y+h+10+Math.abs(i-6),1,3,'#d8a634')}R(g,x-2,y-3,17,2,O);R(g,x-1,y-3,15,1,'#a8763a')}})}

var LADE={};
function hole(o,f){var k=pfadOhne(o,f);return LADE[k]||(LADE[k]=Promise.all([new Promise(function(j,n){var i=new Image();i.onload=function(){j(i)};i.onerror=n;i.src=_.pfad(o,f+'.png')}),fetch(_.pfad(o,f+'.json')).then(function(r){return r.json()})]).then(function(r){return{i:r[0],j:r[1]}},function(e){delete LADE[k];throw e}))}
function pfadOhne(o,f){return o.wurzel+f}
function ruhig(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
var RUHE=['zaehne','orden','kranz','faltenwurf','schild','applaus'];

function auftritt(ziel,art,SEITEN,titel,o){var B=el('div','mq mp-auftritt mp-'+art),bu=el('div','mp-buehne'),cv=el('canvas'),karte=el('div','mp-karte'),blase=el('button','mp-blase'),re=el('div','mq-pap mp-rede'),fuss=el('div','mq-fuss'),nr=el('span','r'),st={i:0,zu:false,zeit:0,da:false,auf:0},still=ruhig(),raf=0,letzt=0,F=null,G2=null,S=null,sp={folge:'stehen',i:0,t:0,x:0,zx:0,plan:[],ruhe:0},mann=[],kam=0,n=SEITEN.length;
 blase.type='button';blase.hidden=true;blase.onclick=function(){blase.hidden=true};var satz=el('p','s'),klein=el('p','k');dazu(re,el('b','wer',t('rolle')),satz,klein);
 var bW=knopf('mq-k rot','',weiter);dazu(fuss,knopf('mq-k',t('h.ueber'),fertig),bW);dazu(bu,cv,blase);dazu(B,_.kopf(o,titel,nr,function(){if(st.i>0)seite(st.i-1);else o.tu('zurueck')}),dazu(el('div','mp-szene'),bu,re,karte),fuss);ziel.appendChild(B);
 var gC=cv.getContext('2d'),fest=el('canvas');
 function fertig(){if(!st.zu){o.tu('fertig')}}
 function weiter(){if(st.i<n-1)seite(st.i+1);else fertig()}
 function bauen(){var w=Math.max(150,Math.ceil(bu.clientWidth/2)),h=Math.max(110,Math.ceil(bu.clientHeight/2));if(S&&S.w===w&&S.h===h)return;var BW=art==='hallo'?Math.max(w,226):150+n*ABST+Math.max(0,w-190)+40,G=h-32,L=[],TI=[],g;
  cv.width=w;cv.height=h;cv.style.width=w*2+'px';cv.style.height=h*2+'px';fest.width=BW;fest.height=h;g=fest.getContext('2d');var W0=wand(g,BW,h,G,o.zeit);if(art==='hallo')kramHallo(g,h,G,W0,L,TI);else kramReihe(g,BW,h,G,W0,L,TI,n);nachtdecke(g,BW,h,o.zeit);if(o.zeit!=='tag')L.forEach(function(e){if(e.art==='flamme')licht(g,e.x,e.y-4,o.zeit==='nacht'?70:58);if(e.art==='kerze')licht(g,e.x,e.y,20)});
  B.classList.toggle('niedrig',h<215);S={w:w,h:h,B:BW,G:G,L:L,TI:TI};if(art==='hallo'){sp.x=sp.zx=74;kam=0}else{var q=ortVon(st.i);if(!st.da){sp.x=q-70;sp.zx=q}else sp.x=sp.zx=q;kam=kamZiel()}}
 function ortVon(i){return 150+i*ABST-(SEITEN[i].ab||66)}
 function kamZiel(){return Math.max(0,Math.min(S.B-S.w,150+st.i*ABST-Math.round(S.w*.68)))}
 function setze(f){sp.folge=f;sp.i=0;sp.t=0}
 function bogen(f){return G2&&G2.j.folgen[f]?G2:F}
 function seite(i){st.i=i;st.auf=0;var s=SEITEN[i];nr.textContent=(i+1)+' / '+n;satz.textContent='“'+s.satz+'”';klein.textContent=s.klein;bW.textContent=i<n-1?t(art==='hallo'?'h.weiter':'i.weiter'):t(art==='hallo'?'h.ende':'i.ende');karte.textContent='';karte.className='mp-karte '+(s.gruppe||'');if(s.karte)s.karte(karte);blase.hidden=true;sp.plan=s.gesten.slice();sp.ruhe=0;st.dauer=2200+(s.satz.length+s.klein.length*.6)*31;
  if(art==='reihe'&&S){sp.zx=ortVon(i);if(sp.zx-sp.x>ABST*1.5){sp.x=sp.zx-90;kam=Math.max(0,kamZiel()-90)}if(sp.zx<sp.x-2){sp.x=sp.zx;kam=kamZiel()}if(sp.x<sp.zx)setze('gehen');else naechste()}else naechste();if(still&&S){sp.x=sp.zx;kam=art==='reihe'?kamZiel():0;var f=s.gesten[0],b=bogen(f);if(b){sp.folge=f;sp.i=Math.min(4,b.j.folgen[f].b.length-1)}}if(S)male()}
 function naechste(){if(sp.plan.length)setze(sp.plan.shift());else if(sp.ruhe++%3===2)setze(RUHE[Math.floor(hs(sp.ruhe,st.i*7+3)*RUHE.length)]);else setze(sp.ruhe%3?'stehen':'reden')}
 function mannTut(k){var m=mann[st.i];if(m&&m.folge==='stehen'){m.folge=k;m.i=0;m.t=0}}
 function lauf(dt){st.zeit+=dt;if(!F||!S)return;var b=bogen(sp.folge),fo=b.j.folgen[sp.folge];
  if(sp.folge==='gehen'){sp.x=Math.min(sp.zx,sp.x+dt*.085);if(sp.x>=sp.zx){sp.x=sp.zx;naechste();b=bogen(sp.folge);fo=b.j.folgen[sp.folge]}}
  if(art==='reihe'){var z=kamZiel(),d=z-kam;kam+=Math.abs(d)<1?d:Math.sign(d)*Math.min(Math.abs(d),dt*.1)}
  karte.style.visibility=sp.folge==='gehen'&&sp.zx-sp.x>30?'hidden':''
  sp.t+=dt;while(sp.t>=1000/fo.fps){sp.t-=1000/fo.fps;sp.i++;if(sp.i>=fo.b.length){sp.i=0;if(sp.folge!=='gehen'){naechste();b=bogen(sp.folge);fo=b.j.folgen[sp.folge]}}if(art==='reihe'){if(sp.folge==='schulter'&&sp.i===1||sp.folge==='sarg'&&sp.i===5)mannTut('schreck');if(sp.folge==='sarg'&&sp.i===2)mannTut('kratzen');if((sp.folge==='herz'||sp.folge==='zwinkern')&&sp.i===2)mannTut('stramm')}}
  mann.forEach(function(m,i){if(!m)return;m.t+=dt;var f=1000/m.f.fps[m.folge];while(m.t>=f){m.t-=f;m.i++;if(m.i>=m.f.folgen[m.folge].length){m.i=0;m.runde++;m.folge=m.folge==='stehen'&&i!==st.i&&hs(m.runde,i)>.72?['kratzen','stramm'][m.runde%2]:'stehen'}}});
  if(sp.folge!=='gehen'&&st.i<n-1){st.auf+=dt;if(st.auf>=st.dauer)seite(st.i+1)}}
 function schatten(g,x,y,b){R(g,x-b,y-1,b*2,3,'rgba(30,16,6,.34)');R(g,x-b+4,y-2,b*2-8,5,'rgba(30,16,6,.34)')}
 function stern(g,x,y,k){R(g,x-k,y,k*2+1,1,'#fff');R(g,x,y-k,1,k*2+1,'#fff');if(k>4){R(g,x-2,y-2,5,5,'rgba(255,255,255,.55)');R(g,x-1,y-1,3,3,'#fff')}}
 function male(){if(!S||st.zu)return;var g=gC,z=st.zeit/1000,k=Math.round(kam),b,q,y=S.h-13;g.setTransform(1,0,0,1,0,0);g.drawImage(fest,k,0,S.w,S.h,0,0,S.w,S.h);g.setTransform(1,0,0,1,-k,0);lebt(g,S.L,z,S.G,k,k+S.w,still);
  mann.forEach(function(m,i){var x=150+i*ABST;if(!m||x<k-40||x>k+S.w+40)return;q=m.f.folgen[m.folge][m.i];schatten(g,x,y-3,24);g.save();g.translate(x,y-3);g.scale(-1,1);g.drawImage(m.f.bild,q[0],q[1],q[2],q[3],-q[4],-q[5],q[2],q[3]);g.restore()});
  if(F){b=bogen(sp.folge);q=b.j.b[b.j.folgen[sp.folge].b[sp.i]];var x=Math.round(sp.x);schatten(g,x+2,y,28);g.drawImage(b.i,q[0],q[1],q[2],q[3],x-q[4],y-q[5],q[2],q[3]);
   if(q[8]&&sp.folge==='zwinkern'&&sp.i>1&&sp.i<6)stern(g,x+q[8][0]+2,y+q[8][1]-1,[4,9,12,6][sp.i-2])}}
 function rahmenTakt(tm){if(st.zu)return;raf=requestAnimationFrame(rahmenTakt);if(!letzt)letzt=tm;var d=Math.min(250,tm-letzt);if(d<TAKT-4||D.hidden)return;letzt=tm;lauf(d);male()}
 // Antippen: Quintus, Männer und jedes Ding antworten
 cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/2+kam,y=(e.clientY-r.top)/2,s=null,i;if(!S)return;if(Math.abs(x-sp.x)<28&&y>S.h-122)s=t('schild.quintus');else for(i=S.TI.length-1;i>=0;i--){var q=S.TI[i];if(x>=q[0]&&x<=q[0]+q[2]&&y>=q[1]&&y<=q[1]+q[3]){s=t(q[4]);break}}if(!s)return;blase.textContent=s;blase.hidden=false;blase.bis=st.zeit+3200;if(sp.folge!=='gehen')setze('zwinkern')});
 function groesse(){if(st.zu)return;S=S&&(Math.ceil(bu.clientWidth/2)!==S.w||Math.ceil(bu.clientHeight/2)!==S.h)?null:S;bauen();male()}root.addEventListener('resize',groesse);
 seite(0);bauen();var fertigGeladen=Promise.all([hole(o,'komitee/synergus'),hole(o,'manager/quintus-gesten'),D.fonts.load('16px "AT3 Text"').catch(function(){})]).then(function(r){if(st.zu)return;F=r[0];G2=r[1];SEITEN.forEach(function(s,i){var f=s.id&&o.wer(s.id).figur;mann[i]=f?{f:f,folge:'stehen',i:i*3%8,t:0,runde:i}:null});S=null;bauen();seite(0);st.da=true;male();if(!still&&!o.hand)raf=requestAnimationFrame(rahmenTakt)});
 return{blatt:B,bereit:fertigGeladen,weiter:weiter,seite:seite,geste:function(f){sp.plan=[];setze(f)},schritt:function(ms){lauf(ms);if(blase.bis&&st.zeit>blase.bis)blase.hidden=true;male()},stand:function(){return{seite:st.i,folge:sp.folge,bild:sp.i,x:sp.x,zeit:st.zeit}},weg:function(){st.zu=true;cancelAnimationFrame(raf);root.removeEventListener('resize',groesse);cv.width=cv.height=fest.width=fest.height=0;if(B.parentNode)B.parentNode.removeChild(B)}}}

var GESTE={1:['verbeugen','reden'],2:['zwinkern','reden'],3:['sarg','reden'],4:['herz','reden'],5:['schild','zwinkern']};
function hallo(ziel,d,o){var L=(d&&d.nur||[1,2,3,4,5]).map(function(i){return{satz:t('h.'+i),klein:t('h.'+i+'k'),gesten:GESTE[i],karte:function(k){k.className='mp-karte visite';dazu(k,el('b','',_.t('quintus').split(',')[0]),el('p','',t('h.karte')),el('p','motto','“'+t('h.motto')+'”'))}}});return auftritt(ziel,'hallo',L,t('h.titel'),o)}
function reihe(ziel,d,o){var L=d.maenner.slice(0,6).map(function(m,i){var g=m.gruppe,G={super:[['herz','reden'],['zwinkern','reden']],talent:[['zwinkern','reden'],['orden','reden']],muell:[['schulter','reden'],['sarg','reden'],['schild','reden']],offen:[['sarg','reden']]}[g],q=G[d.maenner.slice(0,i).filter(function(x){return x.gruppe===g}).length%G.length],fi=o.wer(m.id).figur;if(q[0]==='schulter'&&fi&&fi.folgen.stehen[0][3]<106)q=['sarg','reden'];      // bei Kleinen träfe die Hand das Gesicht
  
  return{id:m.id,gruppe:g,satz:m.spruch,klein:m.klein,gesten:q,ab:q[0]==='schulter'?58:q[0]==='sarg'?68:72,karte:function(k){var w=o.wer(m.id);dazu(k,w.bild('gross'),el('b','',g==='super'?w.name:_.kurz(w.name)),dazu(el('span','g'),_.zeichen(g,16),el('span','',t('gr.'+g))))}}});return auftritt(ziel,'reihe',L,t('i.titel'),o)}
root.AT3AUFTRITT={hallo:hallo,reihe:reihe};
})(typeof self!=='undefined'?self:this);
