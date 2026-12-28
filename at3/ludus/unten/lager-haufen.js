// WAS DIE DATEI TUT: Alles, was in der Lagerhalle nicht ins Regal passt (LAGERHALLE_FAHRPLAN.md, Schritte LH2 und LH4): self.L4LAGERHAUFEN. Geladen von lagerhalle.js im Spiel und von lagerhalle/probe.html.
// · Haufen im Gang nur aus Ware, die wirklich da ist: Stufe 5 (plaetze[i][2]) große Haufen, Stufe 4 je drei Stücke, die größten Mengen zuerst: Fässer als Pyramide, Zerbrechliches in Kisten mit Stroh, höchstens fünf Haufen. Stufe 4 und 5 stellt dazu erste Stücke vor das Regal.
// · Wahrzeichen des Weinkellers: zwei Riesenfässer, deren Kreide, Spinnweben, Pfützen und Lecks sich nach der Stufe des Gewölbes richten (0 leer, 1 bewohnt, 2 voll, 3 platzt). Dazu Schild, Probiertisch, Schiefertafel, Rinne mit Gully und der Kram am Rand.
// · Leben (Eigenbewegung, je ein kleines Rechteck): Kerze, Tropfen am Zapfen, Leck, Spinne am Faden, Spinnwebe im Zug, Staub im Licht, Ratte, Laterne, Gärblasen, Lethe-Schimmer. Steht ohne Ausschnitt still, bei „Bewegung reduzieren“ ganz.
// · baue(K, {id, x0, fy, G}) legt alles an, daten(id, G) malt nur, was sich geändert hat (über L4LAGERREGAL.neu in Häppchen). Der Gang zwischen Pritsche und Haufen bleibt frei.
// · LH4: die sieben anderen Gewölbe (baueRaum): je ein Wahrzeichen in vier Stufen (Kornkasten, Hackklotz, Schneiderpuppe, Amboss, Säulen, Marmorfuß, Käfig), Schiefertafel, Kram, Haufen. Texte sprache/unten-lager-en.json (raum), gesetzt mit texte().
(function(root){
'use strict';
if(!root.L4LAGERREGAL){root.L4LAGERHAUFEN_WARTET=laden;return}laden();      // Werkzeuge laden nach dem Alphabet: dann ruft lager-regale.js hier an
function laden(){
var L4=root.L4,L4U=root.L4U,WZ=root.L4MARKT&&root.L4MARKT.werk,Q=root.L4LAGERREGAL;if(!L4||!L4U||!WZ||!Q)return;
var R=WZ.R,al=WZ.al,oval=WZ.oval,linie=WZ.linie,shade=WZ.shade,brett=WZ.brett,hs=WZ.hs,ih=WZ.ih,O=WZ.O,kl=root.L4MARKT.klein,kb=root.L4MARKT.kleinB,setze=Q.setze,TAU=Math.PI*2,S=Math.sin;
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kb(s)*f/2),y);g.scale(f,f);kl(g,s,0,0,c,'left');g.restore()}
function kreide(g,s,cx,y,c){kl(g,s,cx+1,y+1,'rgba(20,10,5,.7)');kl(g,s,cx,y,c||'#f1e6cc')}

// ══════ Haufen ══════
function kiste(g,x,b,id,s,ton){var i,c=['#a87c48','#96693a','#b88c54'][s%3],w=30;al(g,.35,function(){R(g,x-15,b-1,32,3,'#0c0705')});
 for(i=0;i<3;i++)setze(g,id,x-9+i*9,b-6+(i&1),(ton||1)*(i&1?1:.84),s+i);for(i=0;i<16;i++)linie(g,x-14+hs(i+s)*28,b-13,x-15+hs(i*3+s)*30,b-16-hs(i*7+s)*4,i%2?'#d8bc62':'#a88a3e',1);
 R(g,x-w/2-1,b-14,w+2,15,O);for(i=0;i<3;i++){R(g,x-w/2,b-13+i*4.6,w,4,shade(c,(ton||1)*(1-.07*i)));R(g,x-w/2,b-13+i*4.6,w,1,shade(c,(ton||1)*1.3));R(g,x-w/2+hs(s+i)*20,b-11+i*4.6,7,1,shade(c,.72))}
 [-w/2,w/2-4].forEach(function(q){R(g,x+q,b-13,4,13,shade(c,.82*(ton||1)));R(g,x+q,b-13,1,13,shade(c,1.2));R(g,x+q+1,b-11,1,1,'#1d1a17');R(g,x+q+1,b-3,1,1,'#1d1a17')});
 if(s%3===0)kl(g,'NOT WATER',x,b-8,'#4a2c14');else if(s%3===1)kl(g,'THIS WAY',x,b-8,'#4a2c14');else{R(g,x-3,b-10,6,6,'#7a2018');R(g,x-2,b-9,4,4,c)}}
// Schwerpunkt x, Standlinie b, unterste Reihe n
function*haufen(g,x,b,id,n,s){var d=Q.art(id),K=d.kiste,dx=K?29:d.w*(d.liegt?.97:.94),dy=K?14:d.liegt||Math.round(d.h*.62),r,i,w=n*dx/2;al(g,.42,function(){oval(g,x,b+1,w+8,5,'#0c0705');oval(g,x+4,b+2,w+2,4,'#0c0705')});
 if(!K)for(i=0;i<n-1;i++)setze(g,id,x+(i-(n-2)/2)*dx+3,b-6,.55,s+i);
 for(r=0;r<n;r++)for(i=0;i<n-r;i++){yield;var X=x+(i-(n-r-1)/2)*dx+(hs(r*7+i+s)-.5)*(d.liegt?1.5:3),Y=b-r*dy+(d.liegt?0:Math.round((hs(r*3+i+s)-.5)*2)),t=(r===0&&i===n-r-1)?.86:1;if(K)kiste(g,Math.round(X),Math.round(Y),id,s+r*3+i,t);else setze(g,id,X,Y,t,s+r*5+i)}
 // was heruntergerollt ist
 for(i=0;i<2;i++)if(hs(i*5+s)>.3)setze(g,id,x+(i?1:-1)*(w+5+hs(i+s)*5),b+3+i,1,s+i+3)}

// ══════ Riesenfässer ══════
var RF=37;      // Halbmesser
function*riese(g,x,b,k,st){var cy=b-RF-3,r=RF,i,y,x1,q;al(g,.45,function(){oval(g,x+3,b+1,r+4,6,'#0c0705')});
 // Bock aus Balken
 R(g,x-r-1,b-6,2*r+3,8,O);Q.planke(g,x-r,b-5,2*r+1,6,'#6d4a2a',k*7);[-r+3,r-11].forEach(function(p){R(g,x+p-1,b-16,10,11,O);Q.planke(g,x+p,b-15,8,10,'#7d5632',p+k);R(g,x+p+3,b-11,2,2,'#1d1a17')});
 // Rand der Dauben, dann der Boden, je Bildpunkt beleuchtet
 for(y=-r;y<=r;y++){if(y%5===0)yield;x1=Math.round(Math.sqrt(r*r-y*y));for(i=-x1;i<=x1;i++){var e=Math.sqrt(i*i+y*y)/r,l,c;
   if(e>.965)c=O;else if(e>.86){var a=Math.atan2(y,i),dz=Math.floor((a+Math.PI)/TAU*34);c=shade(dz%2?'#8a5a32':'#7a4c28',(1.16-.5*(i+y+r)/(2*r))*(.92+hs(dz+k)*.2));if(Math.abs((a+Math.PI)/TAU*34-dz)<.13)c='#3a2212'}
   else if(e>.825)c='#2a180c';else{var d=Math.floor((i+r+2)/9);q=(i+r+2)%9;l=1.2-.42*(i+r)/(2*r)-.2*(y+r)/(2*r)+(ih(i*3+d*7,Math.floor(y/5)+d*11)-.5)*.2+(ih(i,y)-.5)*.05;c=q===0?'#4e2f18':shade(['#a26a3a','#95602f','#ab7342'][(d+k)%3],l)}
   R(g,x+i,cy+y,1,1,c)}}
 yield;// Eisenreif mit Nieten, Querriegel
 for(i=0;i<72;i++){var a2=i/72*TAU,rx=Math.round(Math.cos(a2)*(r-3)),ry=Math.round(S(a2)*(r-3));R(g,x+rx,cy+ry,2,2,i%9===0?'#a7a294':'#4b4843')}
 R(g,x-23,cy+9,47,7,O);Q.planke(g,x-22,cy+10,45,5,'#7d5230',k*3+1);[-19,18].forEach(function(p){R(g,x+p,cy+12,2,2,'#c9b06a');R(g,x+p,cy+12,1,1,'#fff0b0')});
 // Trauben als Schnitzwerk
 [[-3,-24],[1,-24],[5,-24],[-1,-21],[3,-21],[1,-18]].forEach(function(p){oval(g,x+p[0],cy+p[1],2,2,'#5a3518');R(g,x+p[0]-1,cy+p[1]-1,2,1,'#c99258')});linie(g,x+1,cy-27,x+3,cy-29,'#5a3518',2);[[-8,-25],[9,-26]].forEach(function(p){oval(g,x+p[0],cy+p[1],3,2,'#6a4220');R(g,x+p[0]-1,cy+p[1]-1,3,1,'#b9844c')});
 // Kreide
 var T=[[['EMPTY'],['ALSO','EMPTY']],[['OURS'],['MOSTLY','OURS']],[['HALF MINE'],['MINE']],[['MINE TOO'],['MINE!','HANDS OFF']]][st][k];T.forEach(function(t,j){kreide(g,t,x,cy-10+j*8+(T.length<2?3:0))});
 if(st===3&&!k){for(i=0;i<9;i++)if(i!==4)R(g,x-12+i*3,cy+1,1,6,'#f1e6cc');linie(g,x-14,cy+5,x-1,cy+3,'#f1e6cc',1);linie(g,x+1,cy+5,x+14,cy+3,'#f1e6cc',1)}
 // Messinghahn
 R(g,x-3,b-15,8,6,O);R(g,x-2,b-14,6,4,'#d8a93c');R(g,x-2,b-14,6,1,'#fff0a8');R(g,x-1,b-10,4,5,O);R(g,x,b-10,2,4,'#b98a2c');R(g,x-1,b-20,4,6,O);R(g,x,b-19,2,5,'#e8c04e');R(g,x-3,b-21,8,3,O);R(g,x-2,b-20,6,1,'#f6d878')
 // Weinspuren
 if(st>0)for(i=0;i<st*3;i++){var wx=x-20+hs(i*3+k)*40,wh=6+hs(i+k)*10;R(g,wx,cy+16,1,wh,'#6a1828');R(g,wx,cy+16+wh,1,2,'#a83248')}
 if(!st)Q.web(g,x-28,cy-20,1,22)}
function pfuetze(g,x,b,rx,ry,s,c1,c2,c3){for(var dy=-ry;dy<=ry;dy++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)))+(hs(dy+s)-.5)*5);if(w>0){R(g,x-w,b+dy,2*w,1,c1);if(dy>-ry+1&&w>6)R(g,x-w+3,b+dy,2*w-7,1,c2)}}for(var i=0;i<4;i++)R(g,x-rx*.6+hs(i+s)*rx*1.1,b-ry*.5+hs(i*3+s)*ry,3+hs(i)*5,1,c3)}
function flaschenrest(g,x,b,c){R(g,x,b-3,9,4,O);R(g,x+1,b-2,7,2,c);R(g,x+1,b-2,6,1,shade(c,1.6));R(g,x+8,b-2,4,2,O);R(g,x+8,b-2,3,1,shade(c,1.2))}
var FASS={};
// Bilder des Weinkellers: Schild, Bogenkram, Tafel, Tisch, Riesenfässer
function schild(g,x,y){var i;[-62,62].forEach(function(q){for(i=0;i<5;i++)R(g,x+q-(i&1),y-10+i*2,2+(i&1),2,i&1?'#8d8a80':'#5a574f')});R(g,x-72,y-1,145,29,O);Q.planke(g,x-71,y,143,9,'#6d4526',5);Q.planke(g,x-71,y+9,143,9,'#5f3b20',9);Q.planke(g,x-71,y+18,143,9,'#683f22',13);
 for(i=0;i<9;i++){R(g,x-71+hs(i)*60*(i&1)+(i&1?0:140-hs(i)*4),y+27+0,1+hs(i*3)*3,1,O)}[-71,64].forEach(function(q,j){R(g,x+q,y,8,27,'#8e2f3a');R(g,x+q,y,1,27,'#c85a60');R(g,x+q+7,y,1,27,'#561820');R(g,x+q+3,y+2,2,2,'#e8c04e');R(g,x+q+3,y+23,2,2,'#e8c04e');[[2,9],[5,9],[3,12],[2,15],[4,15]].forEach(function(e){R(g,x+q+e[0],y+e[1],2,2,'#e0a0b8')})});
 gross(g,'WINE CELLAR',x+1,y+5,2,'#1d120a');gross(g,'WINE CELLAR',x,y+4,2,'#f7e4b2');kl(g,'ANYTHING THAT LEAKS',x+1,y+19,'#2a180c');kl(g,'ANYTHING THAT LEAKS',x,y+18,'#e8bd52');R(g,x-40,y+27,2,2,'#7a2030');R(g,x-40,y+29,1,2,'#a83248')}
function regalkram(g,x,b){var i;      // auf dem obersten Brett: was keiner vermisst
 R(g,x,b-8,5,8,O);R(g,x+1,b-7,3,7,'#efe2b8');R(g,x+1,b-7,1,7,'#fffbe0');R(g,x-1,b-3,2,3,'#efe2b8');
 oval(g,x+24,b-7,5,4,O);oval(g,x+24,b-7,4,3,'#c9b06a');R(g,x+21,b-9,3,1,'#f6e6a8');R(g,x+23,b-4,3,3,O);R(g,x+21,b-1,7,1,'#a88a3e');
 [[0,'#c9a468'],[4,'#b98a50'],[2,'#d8b47a'],[8,'#c9a468'],[6,'#b98a50'],[11,'#8a2a30']].forEach(function(q,j){R(g,x+44+q[0],b-3-(j===2||j===4?3:0),4,3,O);R(g,x+45+q[0],b-3-(j===2||j===4?3:0),2,2,q[1])});
 R(g,x+286,b-10,8,10,O);R(g,x+287,b-9,6,1,'#c79a58');R(g,x+287,b-1,6,1,'#c79a58');R(g,x+288,b-8,4,3,'#bfe0e8');R(g,x+289,b-5,2,1,'#e8c878');R(g,x+288,b-4,4,3,'#e8c878');
 linie(g,x+322,b-7,x+332,b-7,O,3);R(g,x+322,b-7,11,2,'#8d9a9c');R(g,x+325,b-5,4,5,O);R(g,x+326,b-5,2,5,'#8d9a9c');flaschenrest(g,x+352,b-1,'#3f7a4e')}
function tafel(g,x,b,st){linie(g,x-13,b,x-8,b-34,O,4);linie(g,x+13,b,x+8,b-34,O,4);linie(g,x-12,b,x-7,b-34,'#8a6236',2);linie(g,x+14,b,x+9,b-34,'#6d4a28',2);R(g,x-24,b-41,49,31,O);R(g,x-23,b-40,47,29,'#8a6236');R(g,x-23,b-40,47,1,'#c99a5c');R(g,x-21,b-38,43,25,'#26302b');for(var i=0;i<34;i++)R(g,x-21+hs(i)*40,b-38+hs(i*3)*24,3,1,'rgba(214,226,214,.07)');
 kl(g,'LEAKS',x,b-36,'#e8e6d6');R(g,x-10,b-30,21,1,'#a8b0a4');gross(g,['NONE','ONE','SOME','YES'][st],x,b-27,2,['#a8b0a4','#f2cf5a','#f0a052','#f07058'][st]);R(g,x+12,b-12,5,1,'#f4f0e2');R(g,x-18,b-12,4,1,'#e8a0a0')}
function tisch(g,x,b,st){var i;al(g,.42,function(){oval(g,x+2,b+1,18,4,'#0c0705')});      // Probiertisch aus einem Fass
 for(var y=0;y<21;y++){var w=Math.round(12+S(y/20*Math.PI)*2.4);R(g,x-w-1,b-20+y,2*w+3,1,O);for(i=-w;i<=w;i++)R(g,x+i,b-20+y,1,1,shade((i+40)%6===0?'#4e2f18':'#8a5c34',1.25-.6*(i+w)/(2*w)+(ih(i,y*3)-.5)*.14))}[4,15].forEach(function(q){R(g,x-14,b-20+q,29,2,'#3f3c37');R(g,x-13,b-20+q,5,1,'#98938a')});
 R(g,x-18,b-24,37,5,O);Q.planke(g,x-17,b-23,35,3,'#a87848',4);R(g,x-17,b-23,35,1,'#dcae70');
 R(g,x-12,b-32,4,8,O);R(g,x-11,b-31,2,8,'#efe2b8');R(g,x-13,b-25,6,1,'#efe2b8');R(g,x-14,b-24,8,1,'#8d8a80');      // Kerze (Flamme lebt)
 R(g,x+3,b-29,6,5,O);R(g,x+4,b-28,4,3,st?'#c9ccc8':'#8d8a80');if(st)R(g,x+4,b-28,4,1,'#a83248');R(g,x+5,b-25,2,1,'#8d8a80');if(st>1){R(g,x+10,b-28,6,4,O);R(g,x+11,b-27,4,3,'#c08844');R(g,x+11,b-27,3,1,'#ecc080')}else R(g,x+11,b-25,2,1,'#c08844');
 R(g,x-9,b-18,19,16,'#33241a');R(g,x-8,b-17,17,14,'#e9dcb6');R(g,x-8,b-17,17,1,'#fff3cf');kl(g,'ONE',x+1,b-15,'#33221a');kl(g,'SIP',x+1,b-9,'#9a2a1c');if(st>1)for(i=0;i<9;i++)R(g,x-16+hs(i)*34,b-22+hs(i*7)*20,1,2,'#8e2338')}
function rinne(g,x,y,w,st){var i;R(g,x,y,w,6,'#1c1512');R(g,x,y,w,1,'#7a6a58');R(g,x,y+5,w,1,'#6a5c4c');if(st)for(i=0;i<w;i+=2)R(g,x+i,y+2+(hs(i)>.6?1:0),2,st>1?2:1,i%6?'#6a1828':'#a03048');else for(i=0;i<w;i+=7)R(g,x+i+hs(i)*4,y+3,2,1,'#3a3028');for(i=0;i<w;i+=26)R(g,x+i,y,1,6,'#2c241e');
 R(g,x-20,y-3,21,12,O);R(g,x-19,y-2,19,10,'#4b4843');for(i=0;i<5;i++)R(g,x-17+i*4,y-1,2,8,'#0a0705');R(g,x-19,y-2,19,1,'#8d8a80')}
function letzter(g,x,b){      // was vom Vorgänger übrig ist
 [[0,0],[11,2]].forEach(function(q){R(g,x+q[0]-1,b+q[1]-4,11,5,O);R(g,x+q[0],b+q[1]-1,9,1,'#6a4322');R(g,x+q[0],b+q[1]-3,3,2,'#a8743c');R(g,x+q[0]+5,b+q[1]-3,2,2,'#a8743c')});R(g,x+4,b-10,9,2,O);R(g,x+4,b-10,8,1,'#efe6d0');R(g,x+3,b-12,2,4,'#efe6d0');R(g,x+11,b-12,2,4,'#d8ccb0');
 R(g,x-2,b-31,46,16,'#33241a');R(g,x-1,b-30,44,14,'#e0d2aa');R(g,x-1,b-30,44,1,'#fff3cf');kl(g,'LAST KEEPER',x+21,b-28,'#33221a');kl(g,'AGED WELL',x+21,b-22,'#9a2a1c');R(g,x+20,b-15,3,16,O);R(g,x+21,b-15,1,15,'#8a6236')}
function rattenbar(g,x,b){oval(g,x,b-3,5,5,O);oval(g,x,b-3,4,4,'#0a0605');R(g,x-5,b,11,2,'#4a4038');R(g,x-8,b-16,17,8,'#33241a');R(g,x-7,b-15,15,6,'#c99a5c');kl(g,'BAR',x+1,b-14,'#33221a')}
function eimer(g,x,b){linie(g,x+4,b-9,x+15,b-44,O,3);linie(g,x+5,b-9,x+15,b-44,'#b98a52',1);for(var i=0;i<9;i++)linie(g,x+3,b-9,x-4+i*1.6,b-15-(i%3),i%2?'#b8ab90':'#8d8168',1);for(var y=0;y<10;y++){var w=7-Math.round(y*.2);R(g,x-w-1,b-10+y,2*w+3,1,O);R(g,x-w,b-10+y,2*w+1,1,shade('#7f8688',1.2-y*.05))}R(g,x-7,b-7,15,1,'#4b4f50')}

// ══════ Aufbau und Leben ══════
var BAU={};
function passt(e){if(!e||e[2]<4)return false;var d=Q.art(e[0]);return d.h<=(d.kiste?21:27)}      // vor das Regal kommt nur, was keinen Zettel verdeckt
function baue(K,o){var x0=o.x0,fy=o.fy,B=BAU[o.id]={K:K,id:o.id,x0:x0,fy:fy,G:o.G,leise:!!o.leise},st=function(){return B.G.stufe};
 function bild(id,x,y,w,h,fuss,male,e){var b={id:'lh-'+o.id+'-'+id,x:x,y:y,w:w,h:h,fy:fuss,ebene:e||'sortiert',male:function(g){g.translate(-x,-y);return male(g)}};K.bild(b);return b}
 B.bilder={};
 bild('schild',x0+155,fy-142,154,46,fy,function(g){schild(g,x0+232,fy-133)},'hinten');
 bild('kram',x0+36,fy-106,376,14,fy,function(g){regalkram(g,x0+42,fy-93)},'hinten');
 // platzt das Gewölbe, stehen die größten Bestände auch auf dem obersten Brett, bis unter den Bogen
 B.bilder.oben=bild('oben',x0+100,fy-122,340,32,fy,function(g){if(st()<3)return;var L=B.G.plaetze.filter(function(e){return e[2]>4&&Q.art(e[0]).h<22}).sort(function(a,b){return b[1]-a[1]}).slice(0,4),i,k,X=x0+114;if(!L.length)return;for(i=0;i<12&&X<x0+404;i++){var w=L[i%L.length][0],d=Q.art(w),n=2+(i&1);for(k=0;k<n&&X<x0+410;k++){if(X>x0+150&&X<x0+318)X=x0+318;setze(g,w,X,fy-93,.86,i+k);X+=d.w*.97}X+=3}},'hinten');
 B.bilder.rinne=bild('rinne',x0+214,fy+150,244,26,fy+1,function(g){rinne(g,x0+238,fy+160,216,st())},'hinten');
 B.bilder.tafel=bild('tafel',x0+218,fy+20,56,46,fy+62,function(g){tafel(g,x0+246,fy+62,st())});
 B.bilder.tisch=bild('tisch',x0+278,fy+80,46,42,fy+118,function(g){tisch(g,x0+300,fy+116,st())});
 B.bilder.riese=bild('riese',x0+314,fy+62,152,100,fy+146,function*(g){yield*riese(g,x0+355,fy+146,0,st());yield*riese(g,x0+425,fy+146,1,st())});
 B.bilder.nass=bild('nass',x0+262,fy+128,196,62,fy+1,function(g){var s=st();if(s>0)pfuetze(g,x0+357,fy+156,10+s*10,2+s*2,3,'#3a0c18','#6a1828','#b04a60');if(s>1)pfuetze(g,x0+425,fy+158,12+s*6,2+s,8,'#3a0c18','#6a1828','#b04a60');if(s>2){pfuetze(g,x0+300,fy+172,30,6,5,'#3a0c18','#7a2034','#c8607a');for(var i=0;i<5;i++){var px=x0+280+i*13,py=fy+180+(i&1)*4;R(g,px,py,5,2,'#7a2034');R(g,px+6,py,2,2,'#7a2034')}}},'hinten');
 bild('keeper',x0+412,fy+158,54,40,fy+192,function(g){letzter(g,x0+416,fy+190)});bild('bar',x0+438,fy+26,22,20,fy+27,function(g){rattenbar(g,x0+449,fy+44)},'hinten');bild('mopp',x0+378,fy+6,34,52,fy+56,function(g){eimer(g,x0+390,fy+54)});
 // Haufen: vor dem Regal, zwischen Pritsche und Fass, im Gang
 B.bilder.vor=bild('vor',x0+18,fy+4,410,42,fy+36,function*(g){var n=0,i;for(i=0;i<9;i++){var e=B.G.plaetze[9+i],u=B.G.plaetze[i],w=passt(e)?e:passt(u)?u:null;if(!w||(i===4||i===7||i===8))continue;yield;var X=x0+48+i*46,d=Q.art(w[0]),k;al(g,.4,function(){oval(g,X,fy+33,18,3,'#0c0705')});
   if(d.kiste)kiste(g,X,fy+33,w[0],i+n++,1);else for(k=0;k<(w[2]>4?3:2);k++)setze(g,w[0],X+(k-.6)*d.w*.96,fy+32+(k&1)*3,1,i+k)}});
 var PL=[[122,177,6],[202,188,4],[44,188,4],[184,150,4],[66,150,4]];      // Mitte, Standlinie, unterste Reihe
 B.bilder.gang=bild('gang',x0+2,fy+70,262,122,fy+186,function*(g){var L=B.G.plaetze.filter(function(e){return e[2]>3}).sort(function(a,b){return b[1]-a[1]}).slice(0,5),i;for(i=L.length-1;i>=0;i--){var p=PL[i],k=Q.art(L[i][0]).kiste;yield*haufen(g,x0+p[0],fy+p[1]-(L[i][2]<5&&p[1]>170?16:0),L[i][0],L[i][2]<5?2:k?Math.max(2,p[2]-2):p[2],i*7+3);yield}});
 B.wort=kennung(B);if(!o.leise)leben(B);return B}
function kennung(B){var P=B.G.plaetze;return{st:B.G.stufe,vor:P.map(function(e){return Math.max(3,e[2])}).join(''),gang:P.filter(function(e){return e[2]>3}).sort(function(a,b){return b[1]-a[1]}).slice(0,5).map(function(e){return e[0]+e[2]}).join()}}
function daten(id,G){var B=BAU[id],a,b;if(!B)return;a=B.wort;B.G=G;b=B.wort=kennung(B);if(a.vor!==b.vor)Q.neu(B.K,B.bilder.vor);if(a.gang!==b.gang)Q.neu(B.K,B.bilder.gang);if(a.st!==b.st)['oben','riese','nass','rinne','tafel','tisch'].forEach(function(k){Q.neu(B.K,B.bilder[k])})}

function leben(B){var K=B.K,x0=B.x0,fy=B.fy,st=function(){return B.G.stufe},hat=function(id){var P=B.G.plaetze;for(var i=0;i<P.length;i++)if(P[i][0]===id&&P[i][2])return i;return -1};
 function L(id,x,y,w,h,fps,fuss,male,e){K.leben({id:'lh-'+B.id+'-l-'+id,rect:{x:x,y:y,w:w,h:h},fps:fps,ebene:e||'sortiert',fy:fuss,male:male})}
 function flamme(g,x,y,t,s){var i=Math.floor(t*8+s)%4,h=[4,6,5,4][i],w=[0,1,0,-1][i];al(g,.12,function(){oval(g,x,y-3,9+i%2,8,'#ffb050');oval(g,x,y-3,5,5,'#ffd080')});R(g,x-1,y-3,3,3,'#e8681c');R(g,x+w,y-h,1,h,'#f6c24a');R(g,x,y-2,1,2,'#fff4c0')}
 L('kerze',x0+280,fy+70,20,22,8,fy+118.5,function(g,t){flamme(g,x0+290,fy+84,t,1)});
 L('kerze2',x0+34,fy-114,20,18,8,fy-90,function(g,t){flamme(g,x0+44,fy-101,t,3)},'oben');
 // Tropfen an beiden Hähnen: leer ein einsamer im Eimerton, sonst schneller; Ring in der Pfütze
 [[355,0],[425,1]].forEach(function(q){L('tropf'+q[1],x0+q[0]-9,fy+136,22,26,12,fy+147,function(g,t){var s=st();if(!s&&q[1])return;var P=[5.2,2.2,1.3,.7][s],u=((t+q[1]*.6)%P)/P*P,x=x0+q[0]+1,y=fy+142;if(u<.5){R(g,x,y,1,1+Math.floor(u*4),s?'#d04a62':'#8aa0a8')}else if(u<.85){var d=(u-.5)/.35;R(g,x,y+2+d*d*10,1,2,s?'#e0607a':'#a8c0c8')}else if(u<1.15&&u<P){var r=2+(u-.85)*18;al(g,.7,function(){R(g,x-r,y+13,2,1,'#e8a0b0');R(g,x+r,y+13,2,1,'#e8a0b0');R(g,x-1,y+10,1,1,'#e8a0b0');R(g,x+2,y+11,1,1,'#e8a0b0')})}})});
 // Leck: ein Strahl aus der Daube in einen alten Helm, ab „voll“
 L('leck',x0+308,fy+96,34,60,12,fy+147.2,function(g,t){if(st()<2)return;var i,x=x0+326,y=fy+112;for(i=0;i<9;i++){var u=(i+((t*9)%1))/9;R(g,x-u*11,y+u*u*32,st()>2?2:1,2,i%3?'#b83a54':'#f08aa0')}var hx=x0+315,hy=fy+150;R(g,hx-7,hy-6,14,7,O);R(g,hx-6,hy-5,12,5,'#8d9a9c');R(g,hx-6,hy-5,12,1,'#c83a56');R(g,hx-6,hy-4,2,3,'#c9d4d4');var j=Math.floor(t*12)%3;R(g,hx-3+j*2,hy-8+(j&1),1,1,'#f08aa0');R(g,hx+3-j,hy-7,1,1,'#f08aa0')});
 // Spinne am Faden vom Riesenfass, solange der Keller fast leer ist
 L('spinne',x0+376,fy+58,20,50,10,fy+147.4,function(g,t){if(st()>1)return;var u=.5+.5*S(t*.55)+.08*S(t*3.1),x=x0+386+Math.round(S(t*.9)*1.4),y=fy+64+u*30;linie(g,x0+386,fy+58,x,y,'rgba(222,220,210,.55)',1);R(g,x-1,y,3,3,O);R(g,x,y+3,1,1,'#b0242e');var b=Math.floor(t*5)&1;R(g,x-3,y+b,2,1,O);R(g,x+2,y+1-b,2,1,O);R(g,x-3,y+3-b,2,1,O);R(g,x+2,y+2+b,2,1,O)});
 // Spinnwebe im Zug unter dem Bogen rechts
 var WB=L4U.leinwand(30,30);Q.web(WB.getContext('2d'),29,0,-1,28);L('webe',x0+426,fy-94,34,34,6,fy,function(g,t){if(st()>2)return;var z=Math.round(S(t*1.1)*1.4);for(var y=0;y<30;y+=3)g.drawImage(WB,0,y,30,3,x0+428+Math.round(z*y/30),fy-92+y,30,3)},'oben');
 // Staub im Lichtkegel
 L('staub',x0+60,fy+10,340,150,10,0,function(g,t){for(var i=0;i<16;i++){var u=(t*.028*(1+hs(i))+hs(i*7))%1,x=x0+66+hs(i*3)*326+S(t*.7+i)*7,y=fy+156-u*140;al(g,.55*S(u*Math.PI),function(){R(g,x,y,1,1,i%3?'#ffdca0':'#fff4d8')})}},'oben');
 // Gärblasen über dem Most, Schimmer der Lethe
 L('most',x0+296,fy-94,50,36,6,0,function(g,t){if(hat('must')!==6)return;for(var i=0;i<4;i++){var u=(t*.5+i*.27)%1,x=x0+308+i*8;al(g,1-u,function(){oval(g,x+S(t*2+i)*1.5,fy-74-u*14,1.6,1.6,'#c88ab8');R(g,x-1,fy-75-u*14,1,1,'#ffe0f4')})}},'oben');
 L('lethe',x0+146,fy+24,48,44,5,fy+66.4,function(g,t){if(hat('lethe-spring-water')<0)return;var a=.1+.07*S(t*1.6);al(g,a,function(){oval(g,x0+170,fy+50,19,13,'#58f0e8');oval(g,x0+170,fy+50,11,8,'#b0fff8')});for(var i=0;i<3;i++){var u=(t*.35+i/3)%1;al(g,.9*(1-u),function(){R(g,x0+160+i*9+S(t+i)*2,fy+48-u*20,1,1,'#d0fffa')})}});
 // Ratte: kommt aus der BAR, huscht über den Hof und zurück; voll läuft sie nicht mehr gerade
 var RB=ratte();L('ratte',x0+206,fy+36,250,34,10,fy+60,function(g,t){var P=11,p=(t+4)%P,her;if(p>6.4)return;her=p<2.8;if(p>=2.8&&p<3.6){g.drawImage(RB,(Math.floor(t*3)&1)*14,8,14,8,x0+214,fy+58,14,8);return}var u=her?p/2.8:1-(p-3.6)/2.8,s=st(),x=x0+446-u*230,y=fy+46+u*12+(s>1?S(u*22)*(s>2?5:3):0);if(u<.02)return;g.drawImage(RB,(Math.floor(t*10)&1)*14,her?8:0,14,8,Math.round(x)-7,Math.round(y),14,8)})
 // Laterne an der Kette zwischen Tafel und Fass
 L('laterne',x0+276,fy-90,52,128,8,0,function(g,t){var a=S(t*1.25)*.03,x=x0+303,i,n=33;for(i=0;i<n;i++)R(g,x+S(a)*i*3,fy-90+i*3,1+(i&1),2,i&1?'#8d8a80':'#5a574f');var lx=Math.round(x+S(a)*99),ly=fy+9,f=Math.floor(t*8)%3;al(g,.1,function(){oval(g,lx,ly+7,20+f,18,'#ffb050');oval(g,lx,ly+7,12,11,'#ffd080')});R(g,lx-4,ly,9,3,O);R(g,lx-5,ly+3,11,12,O);R(g,lx-4,ly+4,9,10,'#7a4a1a');R(g,lx-3,ly+4,7,10,'#e89a34');R(g,lx-1,ly+6-f%2,3,7,'#ffe08a');R(g,lx,ly+8,1,4,'#fffbe0');R(g,lx-4,ly+8,9,1,O);R(g,lx-5,ly+14,11,3,O);R(g,lx-4,ly+15,9,1,'#8d8a80')},'oben')}
// Ratte in vier Bildern (Blick rechts oben, links unten), 14 × 8
function ratte(){var c=L4U.leinwand(28,16),g=c.getContext('2d');for(var f=0;f<2;f++)for(var k=0;k<2;k++){g.save();g.translate(f*14+(k?14:0),k*8);if(k)g.scale(-1,1);R(g,3,2,8,5,O);R(g,4,3,6,3,'#5a4c46');R(g,4,3,4,1,'#8a7a70');R(g,9,2,4,4,O);R(g,9,3,3,2,'#6a5a52');R(g,9,1,2,2,O);R(g,9,2,1,1,'#c08a80');R(g,11,3,1,1,'#ffdc70');R(g,13,4,1,1,'#d88a80');R(g,0,4-f,2,1,'#b07a70');R(g,2,5-f,2,1,'#b07a70');R(g,4+f,7,1,1,'#b07a70');R(g,8-f,7,1,1,'#b07a70');g.restore()}return c}

// ══════ LH4: die übrigen sieben Gewölbe ══════ je ein Wahrzeichen in vier Stufen, Schiefertafel, Kram auf dem Regal, eine kleine Geschichte am Rand. Alles aus dem Bestand: Kornberg, Schinken, Barren und Sandberg nur, wenn es die Ware gibt
var TE=null;      // Texte der Schilder: sprache/unten-lager-en.json → raum
function tx(id,k){var a=TE&&TE[id];return a&&a[k]||[]}
function holz(g,x,y,w,h,c,s){R(g,x-1,y-1,w+2,h+2,O);Q.planke(g,x,y,w,h,c,s)}
function fleck(g,x,y,w,h,c,s,k){for(var yy=0;yy<h;yy++)for(var xx=0;xx<w;xx+=2)R(g,x+xx,y+yy,Math.min(2,w-xx),1,shade(c,1.18-.34*yy/h-.2*xx/w+(ih(x+xx+s,y+yy*3)-.5)*(k||.2)))}
function stein(g,x,y,w,h,c,s){R(g,x-1,y-1,w+2,h+2,O);fleck(g,x,y,w,h,c,s);R(g,x,y,w,1,shade(c,1.4));R(g,x,y+h-1,w,1,shade(c,.6))}
function schatten(g,x,b,w){al(g,.42,function(){oval(g,x,b,w,5,'#0c0705');oval(g,x+3,b+1,w-4,3,'#0c0705')})}
function pergament(g,x,y,Z,rot){var w=0,h=Z.length*6+3;Z.forEach(function(z){w=Math.max(w,kb(z))});w+=6;x=Math.round(x-w/2);R(g,x-1,y-1,w+2,h+2,'#33241a');R(g,x,y,w,h,'#e6d8ae');R(g,x,y,w,1,'#fff3cf');R(g,x,y+h-1,w,1,'#b5a57c');R(g,x+w-3,y+h-3,3,3,'#a8976c');Z.forEach(function(z,i){kl(g,z,x+w/2,y+2+i*6,i===(rot==null?Z.length-1:rot)?'#9a2a1c':'#33221a')});return w}
function stab(g,x,b,Z){R(g,x-1,b-17,3,18,O);R(g,x,b-17,1,17,'#8a6236');pergament(g,x,b-31,Z)}
// Schüttberg, je Bildpunkt gekörnt, mit Rutschen an den Seiten
function*berg(g,x,b,w,h,c,s){for(var i=-w;i<=w;i++){if((i+w)%14===13)yield;var u=Math.abs(i)/w,q=Math.round(h*(1-Math.pow(u,1.3))*(1+.07*S(i*.31+s))+hs(i+s)*2);if(q<1)continue;R(g,x+i,b-q-1,1,q+1,O);for(var y=0;y<q;y++)R(g,x+i,b-q+y,1,1,shade(c,(y<2?1.35:1.14)-.42*(y/h)-.26*(i+w)/(2*w)+(ih(i+99,y*3+s)-.5)*.2))}
 for(i=0;i<w;i++)R(g,x+(hs(i+s)-.5)*w*2.5,b-1+hs(i*3)*4,1+(i&1),1,shade(c,.7+hs(i)*.6))}
function beste(B,re){var b=null;B.G.plaetze.forEach(function(e){if(re.test(e[0])&&e[2]&&(!b||e[1]>b[1]))b=e});return b}
var KORNF={wheat:'#d8aa48',barley:'#cdb06a',oats:'#d8c48c',flour:'#e8dfc4',malt:'#b07c3a',puls:'#cfae66',meal:'#c4a062',salt:'#e6e6de',sawdust:'#cfa468'},SANDF={sand:'#dcb878','arena-sand':'#d49a5a','volcanic-ash':'#8a857c',lime:'#e4e0d2'},METF={'gold-bars':'#f0b828','silver-bars':'#c4ced2',bronze:'#c08a38',copper:'#cc7a44','iron-bars':'#8b9498'};

var WAHR={
 granary:{box:[296,70,164,104],male:function*(g,X,F,st,B){var x=X+378,b=F+158,i,k=beste(B,/^(wheat|barley|oats|flour|malt|puls|meal|salt|sawdust)$/),c=k?KORNF[k[0]]:0,h=k?[0,13,34,62][Math.max(1,st)]:0;schatten(g,x,b+1,72);
   // Kornkasten: Rückwand, Berg, Vorderwand
   holz(g,x-58,b-38,116,36,'#5a3c22',3);for(i=0;i<4;i++)R(g,x-58,b-30+i*9,116,1,'#2a180c');al(g,.4,function(){R(g,x-58,b-38,116,14,'#0c0705')});yield;
   if(h)yield*berg(g,x,b-14,st>2?64:54,h+4,c,3);else{Q.web(g,x-57,b-37,1,22);R(g,x+18,b-24,2,1,'#e0c070')}
   [-60,54].forEach(function(q,j){R(g,x+q-1,b-46,8,48,O);Q.planke(g,x+q,b-45,6,46,'#8a6038',7+j);R(g,x+q,b-46,6,2,'#c79a58')});
   for(i=0;i<3;i++){holz(g,x-54,b-22+i*7+(i&1),108,6,['#94693c','#875d34','#9c7142'][i],11+i*5);R(g,x-50,b-20+i*7,1,1,'#1d1a17');R(g,x+48,b-20+i*7,1,1,'#1d1a17')}yield;
   kreide(g,tx('granary','kasten')[st]||'',x,b-13,'#f1e6cc');
   if(st>2){yield*berg(g,x-36,b+3,20,14,c,9);yield*berg(g,x+46,b+4,26,19,c,5)}
   if(h&&st>1){R(g,x+22,b-h-34,4,34,O);R(g,x+23,b-h-33,2,33,'#a87c48');R(g,x+18,b-h-36,12,3,O);R(g,x+19,b-h-35,10,1,'#c79a58');
    R(g,x-31,b-h*.55-28,2,20,'#7a5634');pergament(g,x-30,b-h*.55-42,tx('granary',k[0]==='salt'||k[0]==='flour'?'berg2':'berg'))}
   // Besen und das Glas
   linie(g,x+66,b-3,x+76,b-60,O,3);linie(g,x+67,b-3,x+76,b-59,'#b98a52',1);for(i=0;i<11;i++)linie(g,x+66,b-13,x+58+i*1.7,b+1-(i%3),i%2?'#d8b858':'#a88a3e',1);R(g,x+62,b-14,9,3,O);R(g,x+63,b-13,7,1,'#9a2f24');
   R(g,x-79,b-16,13,17,O);fleck(g,x-78,b-13,11,13,'#7fb0a8',4,.1);R(g,x-77,b-12,2,10,'#d8f4ee');R(g,x-78,b-16,11,3,'#b08a58');R(g,x-78,b-16,11,1,'#e0bc84');kreide(g,'HOPE',x-73,b+6);if(st)R(g,x-73,b-3,3,1,'#e0c070')},
  leben:function(L,X,F,st,B){L('rinnt',X+392,F+74,24,48,12,F+158.5,function(g,t){if(!beste(B,/^(wheat|barley|oats|flour|malt|puls|meal|salt|sawdust)$/))return;for(var i=0;i<12;i++){var u=(i/12+t*.9)%1;R(g,X+404+S(i*7)*1.4*u*2,F+92+u*[40,34,24,4][st()],1,2,i%3?'#e8c468':'#fff0b0')}sackLoch(g,X+404,F+86)});
   L('mehl',X+306,F+60,150,60,8,0,function(g,t){for(var i=0;i<9;i++){var u=(t*.05*(1+hs(i))+hs(i*7))%1;al(g,.6*S(u*Math.PI),function(){R(g,X+312+hs(i*3)*138+S(t*.6+i)*6,F+116-u*52,1,1,i%2?'#ffeec0':'#fff8e4')})}},'oben')}},

 larder:{box:[272,76,188,96],male:function*(g,X,F,st,B){var b=F+158,i,k,M=B.G.plaetze.filter(function(e){return e[2]&&/^(pork|beef|mutton|meat|bear-ham|beast-carcass|sausages|salted-rations)$/.test(e[0])}),n=M.length?Math.min(5,1+st+(M.length>3?1:0)):0;
   // Schlachterbalken mit Haken
   [278,450].forEach(function(q,j){R(g,X+q-1,F+80,9,72,O);Q.planke(g,X+q,F+81,7,70,'#7a5230',5+j);R(g,X+q-5,F+149,17,5,O);Q.planke(g,X+q-4,F+150,15,3,'#5f4026',j)});holz(g,X+273,F+81,184,7,'#94693c',8);R(g,X+273,F+81,184,1,'#d8a868');yield;
   for(i=0;i<5;i++){var hx=X+302+i*32;if(i===1)continue;R(g,hx,F+88,1,4,'#8d9a9c');R(g,hx,F+92,3,1,'#c9d4d4');R(g,hx+3,F+90,1,2,'#c9d4d4');if(i<n){if(i===3)wurstkette(g,hx+1,F+92);else schinken(g,hx+1,F+92,i);yield}}
   // Hackklotz: ein ganzer Stamm auf drei Beinen
   schatten(g,X+338,b+2,34);[-22,0,20].forEach(function(q){R(g,X+338+q-1,b-14,7,16,O);Q.planke(g,X+338+q,b-13,5,14,'#6a4628',q+30)});R(g,X+307,b-33,63,21,O);for(i=0;i<61;i++)R(g,X+308+i,b-32,1,19,shade(i%9===0?'#5a3a20':'#9a6c40',1.2-.55*i/61+(ih(i,3)-.5)*.2));
   oval(g,X+338,b-33,31,5,O);oval(g,X+338,b-33,30,4,'#d0a068');for(i=24;i>5;i-=6)[1].forEach(function(){for(var a=0;a<40;a++)R(g,X+338+Math.cos(a*.157)*i,b-33+S(a*.157)*i*.13,1,1,'#a87848')});for(i=0;i<5+st*5;i++)R(g,X+314+hs(i)*48,b-35+hs(i*3)*5,2+hs(i)*3,1,i%3?'#8e2a20':'#b8443a');for(i=0;i<st*4;i++)R(g,X+310+hs(i*5)*56,b-28,1,3+hs(i)*9,'#7a2018');yield;
   // Beil
   linie(g,X+352,b-38,X+366,b-50,O,4);linie(g,X+353,b-38,X+366,b-49,'#a87848',2);R(g,X+335,b-49,20,15,O);fleck(g,X+336,b-48,18,13,'#b4bec0',2,.12);R(g,X+336,b-36,18,1,'#f4fafa');R(g,X+350,b-46,2,2,O);if(st)R(g,X+336,b-38,9,2,'#a8302a');
   if(!M.length)pergament(g,X+338,b-24,tx('larder','klotz'));else{oval(g,X+322,b-38,8,5,O);oval(g,X+322,b-38,7,4,'#b4503e');oval(g,X+322,b-38,3,2,'#e8c4b0');R(g,X+321,b-39,2,2,'#f4ead4');R(g,X+316,b-41,6,1,'#dc8a74')}yield;
   // Pökelbottich, in dem etwas nach oben will
   schatten(g,X+424,b+2,28);Q.koerper(g,X+424,b-30,30,function(v){return 25-v*3},'#7d5836',{daube:6,s:3});[[-25,25],[-9,23]].forEach(function(q){R(g,X+424-q[1],b+q[0],2*q[1]+1,2,'#3f3c37');R(g,X+426-q[1],b+q[0],9,1,'#98938a')});oval(g,X+424,b-30,26,4,O);oval(g,X+424,b-30,24,3,M.length?'#6f7a68':'#2a1c12');yield;
   if(M.length){R(g,X+408,b-31,14,1,'#a8b49c');for(i=0;i<3+st;i++){k=X+408+i*7;oval(g,k,b-32,4,2,O);oval(g,k,b-32,3,1.4,i&1?'#c06a58':'#d88a78');R(g,k-2,b-33,2,1,'#f0c4b0')}}pergament(g,X+424,b-19,tx('larder','bottich'))},
  leben:function(L,X,F,st,B){L('haken',X+314,F+87,44,44,8,F+157.9,function(g,t){var a=S(t*1.3)*.1,x=X+335,M=beste(B,/^(pork|beef|mutton|meat|bear-ham|beast-carcass|sausages|salted-rations)$/),i;for(i=0;i<6;i++)R(g,x+S(a)*i,F+88+i,1,1,'#8d9a9c');if(M)schinken(g,x+S(a)*24,F+93,3);else{R(g,x+S(a)*7,F+94,3,1,'#c9d4d4');R(g,x+3+S(a)*7,F+91,1,3,'#c9d4d4')}});
   L('fliegen',X+306,F+84,140,60,12,0,function(g,t){for(var i=0;i<(st()?2+st()*2:1);i++){var a=t*(1.7+i*.31)+i*2.4;R(g,X+374+S(a)*S(t*.4+i)*56,F+112+S(a*1.7+i)*22,1,1,'#0a0705');R(g,X+375+S(a)*S(t*.4+i)*56,F+111+S(a*1.7+i)*22,1,1,'rgba(220,230,220,.7)')}},'oben')}},

 cloth:{box:[284,78,176,94],male:function*(g,X,F,st){var b=F+164,x=X+318,i,y,w,c;
   // Schneiderpuppe: nackt, Strick, Tunika, Purpurtoga mit allem
   schatten(g,x,b+1,20);oval(g,x,b-1,14,3.4,O);oval(g,x,b-2,13,2.6,'#7a5230');R(g,x-9,b-4,14,1,'#c79a58');R(g,x-2,b-26,5,24,O);R(g,x-1,b-26,3,23,'#8a6236');R(g,x-1,b-26,1,23,'#c99a5c');
   for(y=0;y<44;y++){var v=y/43;w=v<.12?5+v*70:v<.55?13.4-(v-.12)*11:8.7+(v-.55)*10;if(v<.12)w=Math.min(w,13);w=Math.round(w);R(g,x-w-1,b-68+y,2*w+3,1,O);for(i=-w;i<=w;i++){var l=1.18-.5*(i+w)/(2*w||1)+(ih(i+9,y*3)-.5)*.12,q=((i+40)*2+y)%14;
      c=st===0||y<4?(i===0?'#8a7450':'#cbb486'):st===1?(y%9===0?'#8a6a3a':y>14&&y<18?'#a88a4a':'#cbb486'):st===2?(q<2?'#7a6236':'#a88c56'):(Math.abs(i-y*.35+7)<4?'#f0c84a':q<2?'#4a1c5e':'#74308c');R(g,x+i,b-68+y,1,1,shade(c,l))}if(y%15===14)yield}
   R(g,x-4,b-73,9,6,O);R(g,x-3,b-72,7,5,'#a87c48');oval(g,x,b-76,5,4,O);oval(g,x,b-76,4,3,'#c99a5c');R(g,x-2,b-78,3,1,'#f0cc90');
   if(!st){[[-6,-52],[5,-44],[-3,-34]].forEach(function(p){linie(g,x+p[0]-2,b+p[1]-2,x+p[0]+2,b+p[1]+2,'#8a3a2a',1);linie(g,x+p[0]+2,b+p[1]-2,x+p[0]-2,b+p[1]+2,'#8a3a2a',1)})}
   if(st>1){for(i=0;i<7;i++)R(g,x-9+i*3,b-65+Math.round(3*S(i/6*Math.PI)),2,2,i%2?'#f2cf5a':'#c8404a')}if(st>2){R(g,x-6,b-81,13,4,O);for(i=0;i<6;i++){R(g,x-6+i*2,b-82-(i&1)*2,3,4,'#5f8a3a');R(g,x-6+i*2,b-82-(i&1)*2,1,1,'#a4cc68')}R(g,x-12,b-26,25,2,'#f0c84a')}
   pergament(g,x,b-14,tx('cloth','puppe'+st));yield;
   // Webstuhl: das Stück wächst mit dem Bestand
   x=X+404;schatten(g,x,b+2,48);[-44,38].forEach(function(p,j){R(g,x+p-1,b-83,9,85,O);Q.planke(g,x+p,b-82,7,83,'#8a6038',3+j*4);R(g,x+p-4,b-2,15,4,O);R(g,x+p-3,b-1,13,2,'#5f4026')});holz(g,x-50,b-82,102,7,'#a5764a',9);holz(g,x-40,b-60,80,3,'#7a5230',4);yield;
   for(i=0;i<25;i++){R(g,x-36+i*3,b-75,1,60,i%2?'#d8ccac':'#b8a884');if(i%5===4)yield}for(i=0;i<9;i++){oval(g,x-36+i*9,b-12,3,3,O);oval(g,x-36+i*9,b-12,2,2,'#b0683e');R(g,x-37+i*9,b-13,1,1,'#e8a478')}
   var hh=[4,14,28,40][st];for(y=0;y<hh;y++){c=['#a8302a','#e8d8a8','#74308c','#e8d8a8','#c8922e'][Math.floor(y/5)%5];for(i=-36;i<37;i+=2)R(g,x+i,b-75+y,2,1,shade(c,(((i>>1)+y)&1?1.12:.84)-.12*(i+36)/72));if(y%6===5)yield}if(st<1)Q.web(g,x+37,b-72,-1,24);
   R(g,x-12,b-75+hh,24,5,O);R(g,x-11,b-74+hh,22,3,'#d8a868');R(g,x-5,b-73+hh,10,1,'#a8302a');pergament(g,x,b-34,tx('cloth','stuhl'))},
  leben:function(L,X,F,st){L('motten',X+296,F+62,156,90,10,0,function(g,t){for(var i=0;i<2+st();i++){var a=t*(.7+i*.13)+i*1.9,x=X+372+S(a)*(30+i*8)+S(t*3+i)*3,y=F+104+S(a*1.6+i)*30,z=Math.floor(t*10+i)&1;R(g,x,y,1,2,'#6a5a44');R(g,x-(z?3:2),y-(z?1:0),z?3:2,z?1:2,'#e8dcc0');R(g,x+1,y-(z?1:0),z?3:2,z?1:2,'#c8b894')}},'oben');
   L('spule',X+446,F+88,16,40,8,F+158.3,function(g,t){var a=S(t*1.7)*.14,i,x=X+453;for(i=0;i<20;i++)R(g,x+S(a)*i,F+89+i,1,1,'#c8404a');x+=S(a)*21;R(g,x-3,F+109,7,9,O);R(g,x-2,F+110,5,7,'#a8302a');R(g,x-2,F+111+(Math.floor(t*6)%5),5,1,'#e88a80')})}},

 metal:{box:[276,80,184,92],male:function*(g,X,F,st,B){var b=F+158,x=X+312,i,k,m=beste(B,/^(gold-bars|silver-bars|bronze|copper|iron-bars)$/),G0=B.G.plaetze.filter(function(e){return e[0]==='gold-bars'&&e[2]>2})[0];m=G0||m;
   // Amboss auf dem Eichenklotz
   schatten(g,x,b+1,30);Q.koerper(g,x,b-20,20,function(v){return 17+v*2},'#6e4a2a',{daube:7,s:5});oval(g,x,b-20,18,3,O);oval(g,x,b-20,17,2,'#a87c48');R(g,x-17,b-12,35,2,'#4b4843');R(g,x-15,b-12,8,1,'#a7a294');yield;
   for(i=0;i<16;i++){var w=i<7?27:i<11?10-(i-7):8+(i-11)*3,sx=i<7&&i>0?Math.round((7-i)*1.6):0;R(g,x-w-sx-1,b-38+i,2*w+sx+3,1,O);for(k=-w-sx;k<=w;k++)R(g,x+k,b-38+i,1,1,shade(st?'#7d8a90':'#8a6048',(i===0?1.7:1.15)-.4*(k+w)/(2*w)+(ih(k+40,i*3)-.5)*(st?.14:.4)))}R(g,x+14,b-37,4,3,O);
   linie(g,x-4,b-41,x+18,b-54,O,4);linie(g,x-3,b-41,x+18,b-53,'#a87848',2);R(g,x-13,b-48,13,10,O);fleck(g,x-12,b-47,11,8,'#9aa6aa',3,.14);R(g,x-12,b-47,11,1,'#eef4f4');pergament(g,x,b-12,tx('metal','amboss'+(st?1:0)));yield;
   // Glutbecken
   x=X+360;[[-9,3],[8,-3]].forEach(function(q){linie(g,x+q[0],b-14,x+q[0]+q[1]*-1,b+1,O,3);linie(g,x+q[0]+1,b-14,x+q[0]+1-q[1],b,'#6a6660',1)});for(i=0;i<9;i++){k=13-Math.round(i*i*.09);R(g,x-k-1,b-22+i,2*k+3,1,O);R(g,x-k,b-22+i,2*k+1,1,shade('#5a5650',1.3-i*.08))}for(i=0;i<16;i++)R(g,x-11+hs(i)*20,b-24+hs(i*3)*3,3,2,['#3a2a22','#c8401a','#f08a2a','#2a1c16'][i%4]);yield;
   // Barrenpyramide aus dem Metall, das da ist
   x=X+420;schatten(g,x,b+2,40);holz(g,x-38,b-3,76,5,'#6d4a2a',6);if(m){var c=METF[m[0]],n=[0,2,3,4,5][Math.min(4,m[2])]+(st>2?1:0);for(var r=0;r<n;r++){for(i=0;i<n-r;i++)barren(g,x+(i-(n-r-1)/2)*(n>4?13:15),b-3-r*8,c,i+r*3);yield}if(/gold|silver/.test(m[0]))for(i=0;i<9;i++){k=x-38+hs(i+3)*76;oval(g,k,b+3+hs(i*5)*5,2,1.4,O);oval(g,k,b+2+hs(i*5)*5,1.6,1,c)}}
   else{al(g,.5,function(){for(i=0;i<4;i++)R(g,x-32+i*17,b-4,12,1,'#c9b890')});R(g,x-3,b-9,2,6,O);R(g,x-2,b-10,1,6,'#a8a294');R(g,x-4,b-11,5,2,'#c9c4b4')}
   pergament(g,x,b-(m?[0,30,38,46,54][Math.min(4,m[2])]+(st>2?8:0)+16:29),tx('metal',m?(m[0]==='gold-bars'?'gold':'barren'):'nagel'))},
  leben:function(L,X,F,st,B){L('glut',X+342,F+104,36,42,9,F+158.4,function(g,t){var i,x=X+360,y=F+134;al(g,.13,function(){oval(g,x,y-4,17,14,'#ff9030');oval(g,x,y-3,10,8,'#ffc060')});for(i=0;i<5;i++){var h=[7,11,14,10,6][i]-(Math.floor(t*8+i*2.3)%4)*2;R(g,x-8+i*4,y-h,3,h,'#e0601a');R(g,x-7+i*4,y-h+3,1,h-3,'#ffd060')}for(i=0;i<3;i++){var u=(t*.8+i*.37)%1;R(g,x-6+i*6+S(t*3+i)*2,y-10-u*18,1,1,u<.6?'#ffc050':'#c04a1a')}});
   L('glanz',X+384,F+100,74,58,8,F+158.5,function(g,t){if(!beste(B,/^(gold-bars|silver-bars|bronze|copper|iron-bars)$/))return;for(var i=0;i<3;i++){var u=(t*.45+i*.33)%1,n=Math.floor(t*.45+i*.33)+i*7;if(u>.3)continue;var x=X+396+hs(n)*48,y=F+134+hs(n*3)*20,r=u<.1||u>.2?1:3;R(g,x-r,y,2*r+1,1,'#fffbe0');R(g,x,y-r,1,2*r+1,'#fffbe0')}})}},

 yard:{box:[272,80,188,92],male:function*(g,X,F,st,B){var b=F+158,i,k=beste(B,/^(sand|arena-sand|volcanic-ash|lime)$/),n=[1,2,2,3][st];
   // Säulen: eine, oder ein Stapel ohne Tempel
   schatten(g,X+326,b+2,52);[[0,0],[7,-15],[-3,-30]].slice(0,n).forEach(function(q,j){saeuleLiegt(g,X+282+q[0],b+q[1],84-(j===2?18:0),j)});yield;
   if(st>2)for(i=0;i<2;i++)saeuleKopf(g,X+300+i*30,b+11-i*2,i);
   if(st<3)pergament(g,X+326,b-(n*15+20),tx('yard',st?'saeulen':'saeule'));else pergament(g,X+332,b-63,tx('yard','stapel'));yield;
   if(k){var h=[0,12,22,34,46,56][k[2]];yield*berg(g,X+420,b+1,[0,22,28,34,38,42][k[2]],h,SANDF[k[0]],5);var y0=b-h*.55;linie(g,X+428,y0,X+442,y0-34,O,4);linie(g,X+429,y0,X+442,y0-33,'#a87c48',2);R(g,X+438,y0-38,11,4,O);R(g,X+439,y0-37,9,2,'#c79a58');if(h>30){R(g,X+404,b-h*.6-14,2,20,'#7a5634');pergament(g,X+405,b-h*.6-26,tx('yard','sand'))}}
   else{// leere Schubkarre
    var x=X+420;schatten(g,x,b+1,34);oval(g,x-24,b-6,7,7,O);oval(g,x-24,b-6,5.6,5.6,'#8a6236');oval(g,x-24,b-6,4,4,'#2a1a10');linie(g,x-28,b-6,x-20,b-6,'#a87c48',1);linie(g,x-24,b-10,x-24,b-2,'#a87c48',1);for(i=0;i<14;i++){R(g,x-22+i*.5,b-25+i,44-i,1,O);if(i>0&&i<13)R(g,x-21+i*.5,b-25+i,42-i,1,shade('#94693c',(i%5===0?.7:1.15)-i*.02))}linie(g,x+16,b-14,x+38,b-20,O,4);linie(g,x+17,b-14,x+38,b-19,'#a87c48',2);R(g,x+14,b-12,4,13,O);R(g,x+15,b-12,2,12,'#7a5230');pergament(g,x,b-41,tx('yard','karre'))}},
  leben:function(L,X,F,st){L('lot',X+272,F+72,30,46,8,F+158.4,function(g,t){var a=S(t*1.15)*.12,i,x=X+286;for(i=0;i<20;i++)R(g,x+S(a)*i,F+73+i,1,1,'#d8ccac');x+=S(a)*20;R(g,x-3,F+93,7,8,O);R(g,x-2,F+94,5,5,'#b98a2c');R(g,x-2,F+94,2,4,'#f2d070');R(g,x-1,F+100,3,3,O);R(g,x,F+100,1,2,'#d8a93c')});
   L('riesel',X+368,F+30,22,128,12,F+158.6,function(g,t){var P=7,p=t%P,i;if(p>2.6)return;for(i=0;i<10;i++){var u=p*.62-i*.045;if(u<0||u>1)continue;R(g,X+378+S(i*5)*2,F+32+u*u*122,1+(i%3===0?1:0),2,i%2?'#c8b898':'#8a7c68')}if(p>1.7)al(g,.4*(2.6-p),function(){oval(g,X+379,F+154,3+(p-1.7)*7,2+(p-1.7)*2,'#c8b898')})})}},

 curio:{box:[274,80,186,94],male:function*(g,X,F,st){var b=F+158,x=X+290,i,y,M='#e4dfd4';
   // Sockel und Fuß: der Rest ragt oben durchs Dach
   schatten(g,X+338,b+2,58);stein(g,X+284,b-13,108,14,'#a59c88',7);R(g,X+280,b-1,116,4,O);R(g,X+281,b,114,2,'#8b8270');kl(g,tx('curio','sockel')[0]||'',X+338,b-9,'#3a3024');yield;
   var FO=function(j){return j<34?[8,33]:j<44?[6-(j-34)*.3,35+(j-34)*1.6]:j<52?[2,52+(j-44)*4.4]:[1,88+(j-52)*1.2]};
   for(y=0;y<62;y++){var q=FO(y),a=Math.round(q[0]),e=Math.round(q[1]);if(y<7){a+=Math.round(hs(y*3)*2);if(y<5)e-=Math.round((5-y)*3.4*hs(y+4))}R(g,x+a-1,b-75+y,e-a+3,1,O);for(i=a;i<=e;i++){var v=(i-a)/(e-a||1),l=v<.12?.98:v<.4?1.08:v<.7?.95:v<.9?.76:.62;if(Math.abs((i*1.3+y*.7+6*S(y*.17))%31)<.9)l*=.8;l+=(ih(i,y*3)-.5)*.07;R(g,x+i,b-75+y,1,1,shade(M,l))}if(y%9===8)yield}
   R(g,x+13,b-70,3,30,'#fffdf4');for(i=0;i<5;i++){var tx0=x+94-i*8,r=i?4:5.6;oval(g,tx0,b-18+(i?1:0),r+1,r,O);oval(g,tx0,b-18+(i?1:0),r,r-1,shade(M,.98-i*.05));R(g,tx0-1,b-21,3,2,'#fffdf4');R(g,tx0,b-19,3,3,'#c8b8a4')}
   // Sandalenriemen, Kritzelei
   for(i=0;i<34;i++){R(g,x+22+i,b-52+Math.round(i*.95),3,3,'#7a4a28');if(i%4===0)R(g,x+22+i,b-52+Math.round(i*.95),1,1,'#d8a868')}kl(g,'MAX',x+20,b-62,'#a89c88');yield;
   if(st>1){R(g,x+91,b-28,3,7,'#efe2b8')}pergament(g,X+354,b-(st>1?46:42),tx('curio','rest'));
   // Sarg, angelehnt
   x=X+430;schatten(g,x,b+2,24);for(y=0;y<72;y++){var w=y<16?10+y*.5:18-(y-16)*.13;w=Math.round(w);R(g,x-w-1,b-72+y,2*w+3,1,O);for(i=-w;i<=w;i++)R(g,x+i,b-72+y,1,1,shade(Math.abs(i)>w-3?'#5f3f24':(i+30)%8===0?'#4a2f18':'#86592f',1.16-.4*(i+w)/(2*w)+(ih(i*5,y>>2)-.5)*.2));if(y%14===13)yield}
   R(g,x-8,b-60,17,9,O);R(g,x-7,b-59,15,7,'#c9a04a');R(g,x-7,b-59,15,1,'#f6dc8a');kl(g,'NO.4',x+1,b-58,'#3a2410');R(g,x-4,b-46,9,5,O);R(g,x-3,b-45,7,3,'#120a06');R(g,x-3,b-41,7,1,'#c9a04a');[[-13,-50],[13,-50],[-10,-10],[10,-10]].forEach(function(p){R(g,x+p[0],b+p[1],2,2,'#1d1a17');R(g,x+p[0],b+p[1],1,1,'#a7a294')});pergament(g,x,b-32,tx('curio','sarg'+(st>1?1:0)))},
  leben:function(L,X,F,st){L('zeh',X+372,F+116,20,20,8,F+158.4,function(g,t){if(st()>1)flammeM(g,X+382,F+130,t,2)});
   L('deckel',X+410,F+84,42,74,6,F+158.6,function(g,t){var P=9,p=(t+2)%P,o=p<.8?p/.8:p<2.6?1:p<2.9?(2.9-p)/.3:0;if(!o)return;o=Math.round(o*3);var x=X+430;R(g,x+13,F+90,o+3,62,O);R(g,x+15,F+92,o,58,'#1a0d06');if(o>2&&(p<1.6||p>1.8)){R(g,x+15,F+106,2,2,'#f6e05a');R(g,x+15,F+112,2,2,'#f6e05a')}})}},

 bites:{box:[276,72,184,100],male:function*(g,X,F,st){var b=F+158,x=X+332,i,W=122;
   schatten(g,x+W/2,b+2,64);R(g,x-3,b-80,W+6,82,O);fleck(g,x,b-76,W,74,'#1c130d',3,.5);yield;for(i=0;i<46;i++)R(g,x+hs(i)*(W-8),b-7+hs(i*3)*7,4+hs(i)*5,1,['#d8bc62','#a88a3e','#e8d088'][i%3]);
   // was es übrig ließ: Knochen, Napf
   R(g,x+16,b-9,15,3,O);R(g,x+17,b-8,13,1,'#efe6d0');R(g,x+15,b-11,4,7,O);R(g,x+16,b-10,2,5,'#efe6d0');R(g,x+28,b-11,4,7,O);R(g,x+29,b-10,2,5,'#d8ccb0');R(g,x+76,b-11,26,9,O);R(g,x+77,b-10,24,7,'#7d6a52');R(g,x+77,b-10,24,1,'#b8a078');kl(g,tx('bites','napf')[0]||'',x+89,b-8,'#1d120a');
   // Kratzer an der Rückwand, je voller, desto mehr
   for(i=0;i<3+st*4;i++){var kx=x+10+hs(i*7)*98,ky=b-66+hs(i*3)*34;[0,3,6].forEach(function(q){linie(g,kx+q,ky,kx+q-4,ky+10,'#5a4636',1)})}yield;
   // Gitter: leer sind zwei Stäbe aufgebogen
   for(i=0;i<=15;i++){var gx=x-1+i*8;if(st<1&&(i===6||i===7||i===8)){if(i===7)continue;var d=i===6?-1:1;for(var y=0;y<76;y++){var o=Math.round(d*8*S(Math.max(0,Math.min(1,(y-14)/52))*Math.PI));R(g,gx+o-1,b-78+y,4,1,O);R(g,gx+o,b-78+y,2,1,y%2?'#7f8a8e':'#8d989c')}}else{R(g,gx-1,b-78,4,78,O);R(g,gx,b-78,2,78,'#7f8a8e');R(g,gx,b-78,1,78,'#bcc8ca');for(var ro=0;ro<4;ro++)R(g,gx,b-76+hs(i*5+ro)*70,2,3,'#8a5234')}if(i%5===4)yield}
   [[-81,7],[-44,4],[-3,5]].forEach(function(q){R(g,x-5,b+q[0]-1,W+10,q[1]+2,O);R(g,x-4,b+q[0],W+8,q[1],'#59656a');R(g,x-4,b+q[0],W+8,1,'#a8b6ba');for(var j=0;j<9;j++)R(g,x+2+j*14.4,b+q[0]+2,2,2,'#c9d4d4')});
   R(g,x+52,b-46,14,13,O);R(g,x+53,b-45,12,11,st?'#d8a93c':'#8a5234');R(g,x+53,b-45,12,1,'#fff0a8');R(g,x+58,b-42,2,5,O);R(g,x+55,b-51,8,6,O);R(g,x+57,b-49,4,4,'#59656a');yield;
   pergament(g,x+32,b-70,tx('bites','kaefig'+st));
   // Topf mit etwas Grünem
   x=X+300;schatten(g,x,b+1,20);[-11,9].forEach(function(q){R(g,x+q,b-5,4,7,O)});Q.koerper(g,x,b-24,22,function(v){return 11+6*S(v*2.7)},'#43434a',{s:4,korn:.12});oval(g,x,b-24,14,3,O);oval(g,x,b-24,12,2,st?'#5fa03a':'#1a1614');if(st)R(g,x-8,b-25,7,1,'#b8f078');pergament(g,x,b-14,tx('bites','topf'))},
  leben:function(L,X,F,st){L('augen',X+332,F+84,122,66,8,F+158.4,function(g,t){for(var i=0;i<[0,1,2,4][st()];i++){var a=[[72,14],[24,44],[104,6],[88,46]][i],q=(t*.9+i*1.7)%4.3,c=['#ffd040','#ff5a5a','#a8f060','#ffd040'][i],w=Math.round(S(t*.5+i*2)*1.4)*8,x=X+334+a[0]+w,y=F+84+a[1]+Math.round(S(t*.8+i));if(q<.18)continue;[[0],[8]].forEach(function(e){R(g,x+e[0],y,4,q<.3?1:3,c);if(q>=.3)R(g,x+1+e[0]+(w>0?1:0),y,1,3,'#1a0a04')})}});
   L('dampf',X+282,F+96,38,42,8,F+158.5,function(g,t){if(!st())return;for(var i=0;i<5;i++){var u=(t*.45+i*.2)%1;al(g,.75*(1-u),function(){oval(g,X+300+S(t*1.6+i*2)*(3+u*7),F+133-u*32,1.5+u*3,1.5+u*2.4,i%2?'#a8e060':'#78b848')})}var k=Math.floor(t*4)%5;R(g,X+292+k*3,F+133,2,1,'#e0ffa8')})}}
};
function barren(g,x,b,c,s){R(g,x-8,b-8,16,9,O);R(g,x-6,b-7,12,3,shade(c,1.35));R(g,x-6,b-7,12,1,shade(c,1.65));for(var i=0;i<4;i++)R(g,x-7,b-4+i,14,1,shade(c,1.02-.12*i));R(g,x+4,b-4,3,4,shade(c,.62));if(s%2)R(g,x-3,b-3,5,2,shade(c,.7));else R(g,x-5,b-4,2,1,'#fffbe0')}
function schinken(g,x,y,s){var i,w;R(g,x-2,y-1,4,5,O);R(g,x-1,y,2,4,'#efe6d0');for(i=0;i<25;i++){w=Math.round(2+7*S(Math.min(1,(i+2)/20)*2.2)*(i>20?.8:1));R(g,x-w-1,y+4+i,2*w+3,1,O);for(var j=-w;j<=w;j++)R(g,x+j,y+4+i,1,1,shade(j<-w+3?'#f0d0a8':['#a8483a','#8e3a30','#b85a44','#94402e'][s%4],1.2-.5*(j+w)/(2*w||1)+(ih(j+9,i*3+s)-.5)*.16))}R(g,x-3,y+13,1,8,'#f4d8b8');R(g,x-1,y+29,3,1,O)}
function wurstkette(g,x,y){for(var k=0;k<4;k++){var a=x+(k&1?4:-4),b=y+4+k*8;oval(g,a,b,5,4,O);oval(g,a,b,4,3,'#9a4430');R(g,a-3,b-2,4,1,'#dc8a68');R(g,x-1,b+4,2,1,'#e8d0a0')}}
function sackLoch(g,x,y){R(g,x-1,y-10,3,5,O);R(g,x,y-10,1,5,'#cdb27a');oval(g,x,y,8,6,O);oval(g,x,y,7,5,'#b89a62');R(g,x-5,y-3,5,1,'#e4cc94');R(g,x-1,y+4,3,2,'#2a180c')}
function saeuleLiegt(g,x,b,l,s){R(g,x,b-14,l+1,15,O);for(var y=0;y<13;y++){var f=[.8,1.15,1.2,.86,1.12,1.14,.8,1.05,1.05,.74,.92,.88,.62][y];for(var i=0;i<l;i+=3)R(g,x+i,b-13+y,3,1,shade('#dcd6c8',f+(ih(i+s*9,y*5)-.5)*.1))}for(i=0;i<3;i++){var kx=x+14+hs(i+s)*(l-26);linie(g,kx,b-13,kx+4,b-7,'#8f887a',1)}R(g,x-6,b-17,8,20,O);fleck(g,x-5,b-16,6,18,'#e4ded0',s,.12);R(g,x-5,b-16,1,18,'#fffdf4');oval(g,x+l,b-7,5,7,O);oval(g,x+l,b-7,4,6,'#c4bcaa');oval(g,x+l-1,b-7,2,3,'#a09884');if(s===1){R(g,x+26,b-11,18,8,'#c4bcaa');kl(g,'SOLD',x+35,b-10,'#9a2a1c')}}
function saeuleKopf(g,x,b,s){R(g,x-11,b-13,23,4,O);R(g,x-10,b-12,21,2,'#f0eadc');R(g,x-8,b-9,17,9,O);fleck(g,x-7,b-9,15,8,'#d0c8b6',s,.12);[-8,8].forEach(function(q){oval(g,x+q,b-6,4,4,O);oval(g,x+q,b-6,3,3,'#e4ded0');oval(g,x+q,b-6,1,1,'#8f887a')})}
function flammeM(g,x,y,t,s){var i=Math.floor(t*8+s)%4,h=[4,6,5,4][i],w=[0,1,0,-1][i];al(g,.12,function(){oval(g,x,y-3,9+i%2,8,'#ffb050');oval(g,x,y-3,5,5,'#ffd080')});R(g,x-1,y-3,3,3,'#e8681c');R(g,x+w,y-h,1,h,'#f6c24a');R(g,x,y-2,1,2,'#fff4c0')}

// Kram auf dem obersten Brett, je Gewölbe eine Auswahl
var DING={
 kerze:function(g,x,b){R(g,x,b-8,5,8,O);R(g,x+1,b-7,3,7,'#efe2b8');R(g,x+1,b-7,1,7,'#fffbe0');R(g,x-1,b-3,2,3,'#efe2b8')},
 schaedel:function(g,x,b){oval(g,x+5,b-7,6,5,O);oval(g,x+5,b-7,5,4,'#e6dcc0');R(g,x+2,b-10,4,1,'#fffbe8');R(g,x+2,b-7,2,2,O);R(g,x+7,b-7,2,2,O);R(g,x+2,b-3,7,3,O);R(g,x+3,b-3,5,2,'#cfc4a4');R(g,x+5,b-3,1,2,O)},
 buch:function(g,x,b){['#8a2a30','#3f5f7a','#7a5a2a','#4a6a3a'].forEach(function(c,i){R(g,x+i*5-1,b-11+(i&1),6,12-(i&1),O);R(g,x+i*5,b-10+(i&1),4,10-(i&1),c);R(g,x+i*5,b-10+(i&1),1,10-(i&1),shade(c,1.5));R(g,x+i*5+1,b-7,2,1,'#e8c86a')})},
 falle:function(g,x,b){R(g,x-1,b-4,19,4,O);R(g,x,b-3,17,2,'#b98a50');R(g,x+2,b-7,1,4,'#8d9a9c');R(g,x+2,b-7,8,1,'#c9d4d4');R(g,x+10,b-6,3,3,'#f0c84a')},
 huf:function(g,x,b){for(var i=0;i<=12;i++){var a=Math.PI*i/12;R(g,x+6-Math.cos(a)*6-1,b-4-S(a)*7-1,4,4,O)}for(i=0;i<=12;i++){a=Math.PI*i/12;R(g,x+6-Math.cos(a)*6,b-4-S(a)*7,2,3,i%4===2?'#3a3733':'#a0a8aa')}},
 helm:function(g,x,b){oval(g,x+6,b-6,7,6,O);oval(g,x+6,b-6,6,5,'#8d9a9c');R(g,x+2,b-10,4,1,'#e8f0f0');R(g,x-1,b-3,15,3,O);R(g,x,b-3,13,1,'#59656a');R(g,x+8,b-9,2,3,'#1a120c')},
 schere:function(g,x,b){linie(g,x,b-9,x+11,b-3,O,3);linie(g,x,b-3,x+11,b-9,O,3);linie(g,x+1,b-9,x+7,b-5,'#d8e0e0',1);linie(g,x+1,b-3,x+7,b-6,'#a0a8aa',1);oval(g,x+12,b-9,2.4,2,'#a8302a');oval(g,x+12,b-3,2.4,2,'#a8302a')},
 garn:function(g,x,b){[['#a8302a',0],['#3f6f8a',11],['#d8a83a',22]].forEach(function(q){oval(g,x+4+q[1],b-5,5,4.4,O);oval(g,x+4+q[1],b-5,4,3.4,q[0]);linie(g,x+1+q[1],b-6,x+6+q[1],b-4,shade(q[0],1.5),1);linie(g,x+3+q[1],b-8,x+7+q[1],b-6,shade(q[0],.6),1)})},
 krug:function(g,x,b){Q.koerper(g,x+6,b-10,10,function(v){return v<.25?2.4:2.4+3*S((v-.2)*3)},'#b8683a',{s:2});linie(g,x+10,b-8,x+13,b-5,O,2)},
 knochen:function(g,x,b){R(g,x,b-4,14,3,O);R(g,x+1,b-3,12,1,'#efe6d0');R(g,x-2,b-6,4,6,O);R(g,x-1,b-5,2,4,'#efe6d0');R(g,x+12,b-6,4,6,O);R(g,x+13,b-5,2,4,'#d8ccb0')},
 sanduhr:function(g,x,b){R(g,x,b-11,9,11,O);R(g,x+1,b-10,7,1,'#c79a58');R(g,x+1,b-1,7,1,'#c79a58');R(g,x+2,b-9,5,3,'#bfe0e8');R(g,x+3,b-6,3,1,'#e8c878');R(g,x+2,b-4,5,3,'#e8c878')},
 flasche:function(g,x,b){flaschenrest(g,x,b,'#3f7a4e')},
 ei:function(g,x,b){for(var i=0;i<6;i++)linie(g,x-1+i*2,b-1,x+2+i*2,b-4,i&1?'#a88a3e':'#d8bc62',1);oval(g,x+6,b-6,3,4,O);oval(g,x+6,b-6,2,3,'#8ac0a0');R(g,x+5,b-8,1,2,'#d8f4e0');R(g,x+7,b-5,1,1,'#3a6a50')},
 zahn:function(g,x,b){[0,5,10].forEach(function(q,i){R(g,x+q,b-8+i,4,8-i,O);R(g,x+q+1,b-7+i,2,6-i,'#f4ead0');R(g,x+q+1,b-2,1,1,'#b8a888')})}
};
var KRAM={granary:['falle','krug','sanduhr','flasche','ei'],larder:['knochen','flasche','krug','schaedel','falle'],cloth:['garn','schere','ei','buch','knochen'],metal:['huf','helm','zahn','huf','sanduhr'],yard:['schaedel','buch','krug','huf','flasche'],curio:['schaedel','sanduhr','ei','buch','zahn'],bites:['zahn','ei','knochen','schaedel','flasche']};
// kleine Geschichte unten rechts oder links vom Wahrzeichen: ein Ding und ein Schild am Stock
var RAND={
 granary:function(g,x,b){DING.falle(g,x-30,b)},larder:function(g,x,b){for(var y=0;y<10;y++){R(g,x-28,b-10+y,15,1,O);R(g,x-27,b-10+y,13,1,shade('#7f8688',1.25-y*.06))}R(g,x-27,b-10,13,2,'#7a2018')},
 cloth:function(g,x,b){R(g,x-28,b-13,7,13,O);R(g,x-28,b-6,15,6,O);R(g,x-27,b-12,5,11,'#c8a878');R(g,x-27,b-5,13,4,'#c8a878');R(g,x-27,b-9,5,2,'#a8302a');R(g,x-16,b-4,2,2,'#7a2018')},metal:function(g,x,b){DING.huf(g,x-29,b)},
 yard:function(g,x,b){[[0,0],[10,1],[4,-6]].forEach(function(q){R(g,x-32+q[0],b-6+q[1],11,7,O);fleck(g,x-31+q[0],b-5+q[1],9,5,'#b06a48',q[0],.3)})},
 curio:function(g,x,b){Q.koerper(g,x-21,b-15,15,function(v){return v<.2?3:3+5*S((v-.12)*3.1)},'#3f5f7a',{s:5});R(g,x-26,b-9,11,2,'#e8c86a');R(g,x-23,b-18,5,3,O);R(g,x-22,b-17,3,1,'#6f9ab8')},
 bites:function(g,x,b){R(g,x-28,b-17,9,17,O);R(g,x-28,b-6,17,6,O);R(g,x-27,b-16,7,15,'#6a4428');R(g,x-27,b-5,15,4,'#6a4428');R(g,x-27,b-16,2,15,'#a87848');R(g,x-27,b-1,15,1,'#2a180c');R(g,x-26,b-18,5,3,'#efe6d0');R(g,x-24,b-20,2,3,'#efe6d0')}
};
// Haufen im Gang: Mitte, Standlinie, unterste Reihe. Larder lässt links den Weg zum unteren Bogen frei
var PLAETZE={norm:[[122,177,6],[208,186,4],[44,188,4],[190,150,4],[66,150,4]],larder:[[166,177,5],[232,187,3],[214,150,4],[136,150,3]]};
function schildBild(g,cx,y,name,spruch,f){var w=2*Math.ceil((Math.max(kb(name)*2,kb(spruch))+30)/2),h=w/2,i;[-h+12,h-14].forEach(function(q){for(i=0;i<5;i++)R(g,cx+q-(i&1),y-10+i*2,2+(i&1),2,i&1?'#8d8a80':'#5a574f')});R(g,cx-h-1,y-1,w+2,29,O);[['#6d4526',5],['#5f3b20',9],['#683f22',13]].forEach(function(q,j){Q.planke(g,cx-h,y+j*9,w,9,q[0],q[1]+cx)});
 [-h,h-8].forEach(function(q){R(g,cx+q,y,8,27,f);R(g,cx+q,y,1,27,shade(f,1.5));R(g,cx+q+7,y,1,27,shade(f,.6));[2,11,22].forEach(function(p){R(g,cx+q+3,y+p,2,2,'#e8c04e');R(g,cx+q+3,y+p,1,1,'#fff0a8')})});
 gross(g,name,cx+1,y+5,2,'#1d120a');gross(g,name,cx,y+4,2,'#f7e4b2');kl(g,spruch,cx+1,y+19,'#2a180c');kl(g,spruch,cx,y+18,'#e8bd52');return w}
function schildBreite(name,spruch){return 2*Math.ceil((Math.max(kb(name)*2,kb(spruch))+30)/2)}
function schiefer(g,x,b,titel,wort,st){linie(g,x-13,b,x-8,b-34,O,4);linie(g,x+13,b,x+8,b-34,O,4);linie(g,x-12,b,x-7,b-34,'#8a6236',2);linie(g,x+14,b,x+9,b-34,'#6d4a28',2);R(g,x-24,b-41,49,31,O);R(g,x-23,b-40,47,29,'#8a6236');R(g,x-23,b-40,47,1,'#c99a5c');R(g,x-21,b-38,43,25,'#26302b');for(var i=0;i<34;i++)R(g,x-21+hs(i+x)*40,b-38+hs(i*3)*24,3,1,'rgba(214,226,214,.07)');
 kl(g,titel,x,b-36,'#e8e6d6');R(g,x-10,b-30,21,1,'#a8b0a4');gross(g,wort,x,b-27,kb(wort)>20?1:2,['#a8b0a4','#f2cf5a','#f0a052','#f07058'][st]);R(g,x+12,b-12,5,1,'#f4f0e2')}

function baueRaum(K,o){var x0=o.x0,fy=o.fy,id=o.id,A=WAHR[id],B=BAU[id]={K:K,id:id,x0:x0,fy:fy,G:o.G,n:o.n,xs:o.xs,bw:o.bw,leise:!!o.leise,bilder:{},raum:1},st=function(){return B.G.stufe},cx=o.cx,sb=schildBreite(o.name,o.spruch),PL=PLAETZE[id]||PLAETZE.norm;
 function bild(k,x,y,w,h,fuss,male,e,f){var b={id:'lh-'+id+'-'+k,x:x,y:y,w:w,h:h,fy:fuss,ebene:e||'sortiert',male:function(g){g.translate(-x,-y);return male(g)}};if(f)b.fuss=f;K.bild(b);B.bilder[k]=b;return b}
 bild('schild',cx-sb/2-1,fy-144,sb+3,40,fy,function(g){schildBild(g,cx,fy-133,o.name,o.spruch,o.farbe)},'hinten');
 // oberstes Brett: Kram, den keiner vermisst; platzt das Gewölbe, stehen dort auch die größten Bestände
 bild('oben',o.xs-6,fy-122,o.bw+14,32,fy,function*(g){var L=KRAM[id],q=[.14,.24,.66,.76,.88],i,k,V;DING.kerze(g,o.xs+14,fy-93);yield;
   if(st()>2&&(V=B.G.plaetze.filter(function(e){return e[2]>4&&Q.art(e[0]).h<23}).sort(function(a,b){return b[1]-a[1]}).slice(0,4)).length){var X=o.xs+38,ab=cx-sb/2-8,bis=cx+sb/2+8;for(i=0;i<14&&X<o.xs+o.bw-14;i++){var w=V[i%V.length][0],d=Q.art(w);for(k=0;k<2+(i&1);k++){if(X>ab&&X<bis)X=bis+4;if(X>o.xs+o.bw-10)break;setze(g,w,X,fy-93,.86,i+k);X+=d.w*.97}X+=3;yield}}
   else L.forEach(function(n,i){DING[n](g,Math.round(o.xs+o.bw*q[i]),fy-93)});Q.genug()},'hinten');
 var tb=fy+128;bild('tafel',x0+248-27+8,tb-43,56,46,tb,function(g){var T=tx(id,'tafel');schiefer(g,x0+256,tb,T[0]||'',T[1+st()]||'',st())},null,{x:x0+243,y:tb-8,w:28,h:8});
 var W=A.box;bild('wahr',x0+W[0],fy+W[1],W[2],W[3],fy+158,function(g){return A.male(g,x0,fy,st(),B)},null,{x:x0+W[0]+4,y:fy+140,w:W[2]-6,h:20});
 var rx=x0+(id==='yard'?444:438);bild('rand',rx-34,fy+154,60,38,fy+191,function(g){RAND[id](g,rx,fy+189);stab(g,rx,fy+190,tx(id,'stab'))},null,{x:rx-32,y:fy+184,w:56,h:7});
 // vor dem Regal: der größere Bestand der zwei Bretter darüber
 bild('vor',o.xs-6,fy+2,o.bw+12,44,fy+36,function*(g){var n=o.n,dx=o.bw/n,i,z=0;for(i=0;i<n;i++){if(i%4===3)continue;var e=B.G.plaetze[n+i],u=B.G.plaetze[i],w=passt(e)?e:passt(u)?u:null;if(!w)continue;yield;var X=o.xs+dx*(i+.5),d=Q.art(w[0]),k,m=Math.min(w[2]>4?3:2,Math.max(1,Math.floor(44/d.w)));al(g,.4,function(){oval(g,X,fy+33,18,3,'#0c0705')});
   if(d.kiste)kiste(g,X,fy+33,w[0],i+z++,1);else for(k=0;k<m;k++)setze(g,w[0],X+(k-(m-1)/2)*d.w*.96,fy+32+(k&1)*3,1,i+k)}Q.genug()},null,{x:o.xs,y:fy+26,w:o.bw,h:12});
 bild('gang',x0+(id==='larder'?92:2),fy+70,id==='larder'?176:248,122,fy+186,function*(g){var L=groesste(B,PL.length),i;for(i=L.length-1;i>=0;i--){var p=PL[i],d=Q.art(L[i][0]),n=L[i][2]<5?2:p[2],br=d.kiste?29:d.w*.95;n=Math.max(2,Math.min(n,Math.floor((p[2]*15+18)/br)));if(!d.kiste&&!d.liegt)n=Math.min(n,Math.max(2,Math.floor((p[1]-74-d.h)/(d.h*.62))+1));yield*haufen(g,x0+p[0],fy+p[1]-(L[i][2]<5&&p[1]>170?14:0),L[i][0],n,i*7+3);Q.genug();yield}},null,{x:x0+(id==='larder'?110:14),y:fy+142,w:id==='larder'?150:216,h:44});
 B.wort=kennungRaum(B);if(!B.leise)lebenRaum(B,A);return B}
function groesste(B,n){return B.G.plaetze.filter(function(e){return e[2]>3}).sort(function(a,b){return b[1]-a[1]}).slice(0,n)}
function kennungRaum(B){var P=B.G.plaetze,n=B.n,z=groesste(B,5).map(function(e){return e[0]+e[2]}).join(),re={granary:/^(wheat|barley|oats|flour|malt|puls|meal|salt|sawdust)$/,metal:/bars$|^bronze$|^copper$/,yard:/sand$|^volcanic-ash$|^lime$/,larder:/^(pork|beef|mutton|meat|bear-ham|beast-carcass|sausages|salted-rations)$/}[B.id],w=re&&beste(B,re);
 return{st:B.G.stufe,oben:B.G.stufe>2?z:'',vor:P.slice(0,2*n).map(function(e){return Math.max(3,e[2])}).join(''),gang:z,wahr:B.G.stufe+(w?w[0]+w[2]+P.filter(function(e){return e[2]&&re.test(e[0])}).length:'')}}
function datenRaum(B,G){var a=B.wort,b,n=0;B.G=G;b=B.wort=kennungRaum(B);[['vor','vor'],['gang','gang'],['oben','oben'],['wahr','wahr'],['st','tafel']].forEach(function(q){if(a[q[0]]!==b[q[0]]){Q.neu(B.K,B.bilder[q[1]]);n++}});return n}
function lebenRaum(B,A){var K=B.K,x0=B.x0,fy=B.fy;function L(k,x,y,w,h,fps,fuss,male,e){K.leben({id:'lh-'+B.id+'-l-'+k,rect:{x:x,y:y,w:w,h:h},fps:fps,ebene:e||'sortiert',fy:fuss,male:male})}
 L('kerze',B.xs+6,fy-114,20,18,8,fy-90,function(g,t){flammeM(g,B.xs+16,fy-101,t,B.x0%4)},'oben');A.leben(L,x0,fy,function(){return B.G.stufe},B)}

root.L4LAGERHAUFEN={DING:DING,stab:stab,haufen:haufen,kiste:kiste,gross:gross,stein:stein,holz:holz,pergament:pergament,schatten:schatten,fleck:fleck,kreide:kreide,flamme:flammeM,WAHR:WAHR,PLAETZE:PLAETZE,bau:BAU,texte:function(t){TE=t},
 baue:function(K,o){return o.id==='cellar'?baue(K,o):baueRaum(K,o)},daten:function(id,G){var B=BAU[id];return !B?0:B.raum?datenRaum(B,G):daten(id,G)},leeren:function(){for(var k in BAU)delete BAU[k]}}}
})(typeof self!=='undefined'?self:this);
