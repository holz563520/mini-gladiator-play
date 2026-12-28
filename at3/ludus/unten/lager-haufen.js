// WAS DIE DATEI TUT: Alles, was in der Lagerhalle nicht ins Regal passt (LAGERHALLE_FAHRPLAN.md, Schritt LH2, Musterstück Weinkeller): self.L4LAGERHAUFEN. Noch nicht im Spiel, geladen nur von lagerhalle/probe.html, bis LH4 es einbindet.
// · Haufen im Gang nur aus Ware, die wirklich da ist: Stufe 5 (plaetze[i][2]) große Haufen, Stufe 4 je drei Stücke, die größten Mengen zuerst: Fässer als Pyramide, Zerbrechliches in Kisten mit Stroh, höchstens fünf Haufen. Stufe 4 und 5 stellt dazu erste Stücke vor das Regal.
// · Wahrzeichen des Weinkellers: zwei Riesenfässer, deren Kreide, Spinnweben, Pfützen und Lecks sich nach der Stufe des Gewölbes richten (0 leer, 1 bewohnt, 2 voll, 3 platzt). Dazu Schild, Probiertisch, Schiefertafel, Rinne mit Gully und der Kram am Rand.
// · Leben (Eigenbewegung, je ein kleines Rechteck): Kerze, Tropfen am Zapfen, Leck, Spinne am Faden, Spinnwebe im Zug, Staub im Licht, Ratte, Laterne, Gärblasen, Lethe-Schimmer. Steht ohne Ausschnitt still, bei „Bewegung reduzieren“ ganz.
// · baue(K, {id, x0, fy, G}) legt alles an, daten(id, G) malt nur, was sich geändert hat (über L4LAGERREGAL.neu in Häppchen). Der Gang zwischen Pritsche und Haufen bleibt frei.
(function(root){
'use strict';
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
 B.bilder.vor=bild('vor',x0+18,fy+4,410,42,fy+36,function*(g){var n=0,i;for(i=0;i<9;i++){var e=B.G.plaetze[9+i],u=B.G.plaetze[i],w=e[2]>3?e:u[2]>3?u:null;if(!w||(i===4||i===7||i===8))continue;yield;var X=x0+48+i*46,d=Q.art(w[0]),k;al(g,.4,function(){oval(g,X,fy+33,18,3,'#0c0705')});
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
root.L4LAGERHAUFEN={haufen:haufen,kiste:kiste,baue:baue,daten:daten,gross:gross};
})(typeof self!=='undefined'?self:this);
