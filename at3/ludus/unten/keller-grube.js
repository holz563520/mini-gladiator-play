// WAS DIE DATEI TUT: Untergrund-Trainingsgelände, Schritt UG3a (UNTERGRUND_FAHRPLAN.md): Haupuppen (dummies) und Grube (pit) mit Leuten. self.L4KGRUBE, hängt an L4KELLER (UG1).
// · Haupuppen: zwölf Plätze, sechs Arten je zweimal und nie gleich: Drehpuppe, gerüstete Puppe, Holzpfahl, Wendebrett mit zwei aufgemalten Gesichtern, Strohmann, Hängesack.
//   Jede Puppe ist ein Objekt {platz, art, x, y, hx, treffer(staerke, richtung), takt(dt), attacke}: sie antwortet im Trefferbild und schwingt nach der Tabelle L4KELLER.pendel aus.
//   Gebogen wird ohne Bildstreifen: das eine Rohbild in waagrechten Scheiben mit ganzen Punkten Versatz (gleiches Aussehen wie das Musterstück, 28 KB statt 900 KB je Puppe).
//   Strohmänner und Gerüstete verlieren ab und zu den Kopf; der Übende holt ihn und setzt ihn verkehrt herum wieder auf. Das Musterstück aus UG1 (Gaius) ist Platz 4.
// · Attacken: alle zwölf üben mit L4ATTACKEN (UG3c, keller-attacken.js): 18 Attacken und Combos, je nach Waffe, Schild und Klasse; die Puppe antwortet je Attacke anders
//   (L4ATTACKEN.antwort, je Art gedämpft: der Pfahl zittert nur, Drehpuppe und Wendebrett drehen sich). Ohne UG3c (?ug3c=0) der eine Schlag aus L4LEUTE.uebung(id, 'hauen', 0).
// · Grube: acht Paare. Lauern, angreifen (Schritt nach vorn, Klinge endet am Gegner, aus der gemessenen Reichweite), der andere pariert, weicht aus oder wird getroffen; nach drei
//   Treffern setzt er sich in den Sand, der Sieger jubelt. Der Angreifer wird immer vor dem Verteidiger gezeichnet. Ab und zu fliegt ein Zahn in den Eimer, die Tafel klappt auf 0.
//   Acht Zuschauer (Plätze 16–23) auf zwei Bänken und am Rand.
// · Leute kommen und gehen zu Fuß (Treppe, Gang, Bogen hinter der Wand), bei Schichtwechsel und nur im Bild; außerhalb stehen sie sofort am neuen Platz.
// · Kosten: je Figur ein bis zwei drawImage, je ruhende Puppe eines (2 Bilder je Sekunde), je schwingende so viele Scheiben, wie der Ausschlag Punkte hat. Kein Objekt je Bild.
// Texte sprache/unten-keller-grube-en.json. Notausschalter ?ug3a=0 (auch ?ug3=0, ?ug=0): Musterstück und wartende Leute wie UG1.
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,L4=root.L4,D=root.document;if(!KE||!U||!KE.malen)return;
if(/[?&](ug|ug3|ug3a)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Z=KE.malen,R=Z.R,hs=Z.hs,STROH=Z.STROH,teile=KE.teile,O='#33220f',MASS=L4.MASS,TX=null,uhr=0,nr=0;
function T(k){return TX&&TX[k]!=null?TX[k]:k}
var zuletzt={};function aus(k){var a=T(k);if(!Array.isArray(a))return a;var i=hs(nr++,k.length,371)*a.length|0;if(i===zuletzt[k])i=(i+1)%a.length;zuletzt[k]=i;return a[i]}      // nie zweimal hintereinander dasselbe
function zf(){return hs(nr++,7,372)}      // nur fürs Bild, kein Spielzufall
var LU=function(){return root.L4LEUTE||null};
var tab={};['puppe','kopf','sack','kette','brett'].forEach(function(a){tab[a]=KE.pendel(a)});
// Sprechblase: nur eine für alle, mit Pause dazwischen
var redePause=0;function sage(m,k,immer){if(!m.sicht||redePause>0&&!immer)return;redePause=6.5+zf()*5;KE.sage(m.f.x,m.f.yy-MASS-10,aus(k),2.7,KE.kopfVon(m))}

// ══════ Boden der Puppenhalle ══════
// Plätze: [Puppe x, y, Art, Variante]. Gang (Mittellinie y 266) und Bogen nach unten (x 480–540) bleiben frei.
var PUPPEN=[[398,160,'dreh',0],[508,163,'ruest',0],[618,159,'pfahl',0],[725,161,'sack',0],[424,214,'stroh',0],[531,212,'dreh',1],[638,215,'stroh',1],[742,212,'brett',0],[386,296,'pfahl',1],[449,303,'brett',1],[624,302,'sack',1],[729,299,'ruest',1]];
var P_TREPPE=[128,100],GANG=266,BOGEN=510;
function grundPuppen(g,r,b){Z.flaeche(g,r.x+6,GANG-19,r.x+r.w-4,GANG+19,331,['#574c40','#5d5245','#51463b'],function(x,y){return(1-Math.abs(y-GANG-Math.sin(x*.02)*3)/19)*1.1},b);      // ausgetretener Gang
 PUPPEN.forEach(function(p,k){Z.flaeche(g,p[0]-78,p[1]-21,p[0]+46,p[1]+21,340+k,['#5d5140','#665945','#54493a'],Z.oval(p[0]-16,p[1]+1,58,18),b);
  for(var i=0;i<26;i++){var a=hs(i,k,341)*6.28,q=Math.sqrt(hs(i,k,342));R(g,Math.round(p[0]-10+Math.cos(a)*q*54),Math.round(p[1]+2+Math.sin(a)*q*17),2+(i&3),1,p[2]==='pfahl'||p[2]==='brett'?['#8a6338','#b08a55','#5e4426'][i%3]:p[2]==='sack'?Z.SAND[i&3]:STROH[1+i%3])}
  for(i=0;i<8;i++)R(g,p[0]-57+i%4*6,p[1]-2+(i>>2)*4,5,2,'rgba(30,20,12,.35)');if(k%5===1)Z.fleck(g,p[0]-30,p[1]+9,5,k,Z.BLUT)});      // ausgetretener Stand, alte Flecken
 Z.umriss(g,512,GANG-4,Z.KREIDE,true);Z.schrift(g,T('nr7'),538,GANG+2,9,Z.KREIDE);Z.fleck(g,512,GANG-4,6,9,'rgba(201,162,74,.4)');for(var i=0;i<6;i++)R(g,452+i*7,GANG-12+(i&1)*5,5,2,'rgba(0,0,0,.2)')}

// ══════ Puppen: Zeichnung ══════
var PW=96,PH=104,FX=48,FY=96;   // Rohbild: Fußpunkt 48/96
function neu(w,h){var c=U.leinwand(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]}
function kreuz(g,art){var x=FX,y=FY;R(g,x-24,y-1,50,5,'rgba(0,0,0,.3)');R(g,x-19,y+2,40,3,'rgba(0,0,0,.2)');R(g,x-21,y-7,42,6,O);R(g,x-20,y-6,40,4,'#6e4c2a');R(g,x-20,y-6,40,1,'#94693b');R(g,x-4,y-13,8,17,O);R(g,x-3,y-13,6,16,'#5c3e21');R(g,x-3,y-13,1,16,'#94693b');
 [[-24,-5,9],[-14,-3,8],[5,-3,9],[14,-5,9]].forEach(function(q,j){if(art&&j===art)return;R(g,x+q[0],y+q[1],q[2],6,'#2c2520');R(g,x+q[0]+1,y+q[1],q[2]-2,5,['#7a6a5a','#6e604f','#857463','#655848'][(j+(art||0))&3]);R(g,x+q[0]+2,y+q[1],q[2]-5,1,'#9b8a76')})}   // Fußkreuz mit Steinen
function musterRumpf(g){g.save();g.translate(FX-38,FY-76);Z.rumpf(g);g.restore()}
function binde(g,x0,y0,x1,y1,b){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(var i=0;i<=n;i++){var x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);R(g,x,y,2,b,i%5?'#efe8d6':'#d3cab2');R(g,x,y+b,2,1,'#a89f88')}}
var ROH={
 stroh:function(g,v){musterRumpf(g);if(!v)return;      // Saint Rags: rundum sauber verbunden, Arm in der Schlinge
  binde(g,FX-11,FY-46,FX+10,FY-30,5);binde(g,FX+10,FY-46,FX-11,FY-30,5);binde(g,FX-12,FY-27,FX+11,FY-25,4);R(g,FX-3,FY-41,7,7,'#8a7a5a');R(g,FX-2,FY-40,5,5,'#b9512e');R(g,FX-1,FY-39,3,1,'#f3d9a0');      // Siegel des Medicus (geborgt)
  binde(g,FX+13,FY-43,FX+25,FY-42,5);binde(g,FX+24,FY-38,FX+12,FY-22,3);R(g,FX+9,FY-24,7,5,'#efe8d6');R(g,FX+9,FY-19,7,1,'#a89f88');R(g,FX+12,FY-18,2,5,'#e3dac4')},
 ruest:function(g,v){musterRumpf(g);var x=FX,y=FY,i,k,M=v?['#8f7a55','#75613f','#a8946c','#4b3c24']:['#8d9096','#6f7278','#b4b8be','#42444a'];
  for(k=0;k<21;k++){var b=k<4?11:k<14?13:12;R(g,x-b-1,y-49+k,2*b+2,1,'#1d1a18');R(g,x-b,y-49+k,2*b,1,M[0]);R(g,x-b,y-49+k,4,1,M[2]);R(g,x+b-6,y-49+k,6,1,M[1])}
  if(v){for(i=0;i<5;i++)for(k=0;k<7;k++){R(g,x-12+k*4-(i&1),y-47+i*4,3,3,k&1?'#7c6844':'#9b875e');R(g,x-12+k*4-(i&1),y-44+i*4,3,1,'#4b3c24')}}      // Schuppen aus Bratpfannenblech
  else{for(i=0;i<4;i++){R(g,x-12,y-46+i*5,24,1,M[3]);R(g,x-12,y-45+i*5,24,1,M[2])}R(g,x-1,y-49,2,20,M[3]);[[-7,-41],[5,-35],[-5,-32]].forEach(function(q){R(g,x+q[0],y+q[1],4,3,M[3]);R(g,x+q[0]+1,y+q[1]+2,4,1,M[2])})}      // Schienen mit Beulen
  for(i=0;i<7;i++){R(g,x-12+i*4,y-28,3,9-(i===4?5:0),'#4a2c18');R(g,x-12+i*4,y-28,1,9-(i===4?5:0),'#7a4a28');R(g,x-12+i*4,y-21,3,1,i===4?'#4a2c18':'#b9934a')}      // Lederstreifen, einer fehlt
  [[-19,1],[11,0]].forEach(function(q){R(g,x+q[0],y-50,9,9,'#1d1a18');R(g,x+q[0]+1,y-49,7,7,M[0]);R(g,x+q[0]+1,y-49,7,2,M[2]);R(g,x+q[0]+1,y-45,7,1,M[3])});R(g,x-11,y-38,3,1,'#1d1a18');R(g,x-9,y-39,5,1,'#1d1a18');R(g,x-4,y-40,4,1,'#1d1a18');
  if(v){R(g,x+22,y-52,11,24,O);R(g,x+23,y-51,9,22,'#7a3a24');R(g,x+23,y-51,9,2,'#a3573a');R(g,x+25,y-42,5,5,'#c9a24a');R(g,x+26,y-41,3,3,'#8a6a24');R(g,x+30,y-33,2,4,O)}},      // angeknabberter Schild
 pfahl:function(g,v){var x=FX,y=FY,i,k,h=v?66:62;R(g,x-13,y-1,27,4,'rgba(0,0,0,.3)');
  for(k=0;k<h;k++){var b=k<3?5:7,kerbe=0,yy=y-h+k;[[18,5],[24,7],[31,6],[38,3]].forEach(function(q){kerbe=Math.max(kerbe,q[1]-Math.abs(k-q[0])*1.6)});kerbe=Math.max(0,Math.round(kerbe*(v?.6:1)));
   R(g,x-b-1+kerbe,yy,2*b+2-kerbe,1,O);R(g,x-b+kerbe,yy,2*b-kerbe,1,'#6e4c2a');R(g,x-b+kerbe,yy,2,1,kerbe?'#c79a5c':'#94693b');if(kerbe>1)R(g,x-b+kerbe+2,yy,2,1,'#b08a55');R(g,x+b-4,yy,4,1,'#543a20');if(hs(k,v,351)>.55)R(g,x-3+(hs(k,2,351)*7|0),yy,1,2,'#4a3018')}      // Stamm, links mürbe geschlagen
  R(g,x-5,y-h-1,10,2,O);R(g,x-4,y-h-1,8,2,'#b08a55');R(g,x-2,y-h,4,1,'#8a6338');
  [v?12:8,h-14].forEach(function(k2){R(g,x-8,y-h+k2,16,4,'#24252a');R(g,x-8,y-h+k2,16,1,'#6a6b71');R(g,x-5,y-h+k2+1,2,2,'#8f9096');R(g,x+3,y-h+k2+1,2,2,'#8f9096')});
  if(!v){R(g,x+3,y-47,16,4,O);R(g,x+4,y-46,14,2,'#8a6338');R(g,x+1,y-51,6,11,'#24252a');R(g,x+2,y-50,4,9,'#8d9096');R(g,x+2,y-50,1,9,'#c4c8cc');      // die Axt bekam niemand mehr heraus
   for(i=0;i<9;i++)R(g,x-1+i%5*2,y-25+(i/5|0)*6,1,5,'#d9c9a0');R(g,x-2,y-22,10,1,'#d9c9a0')}
  else{[[0,1],[1,0],[2,0],[3,1],[4,0],[5,0],[6,1]].forEach(function(q){R(g,x-2+q[0],y-38+q[1],1,2,'#e0b88a')});for(i=0;i<4;i++)R(g,x-2+i,y-36+i,7-2*i,1,'#e0b88a');R(g,x+1,y-35,1,1,'#6e4c2a');R(g,x-2,y-28,7,1,'#e0b88a');R(g,x-1,y-30,1,2,'#e0b88a');R(g,x+3,y-30,1,2,'#e0b88a')}
  for(i=0;i<5;i++)R(g,x-12+i*5,y-4+(i&1),6,5,'#2c2520'),R(g,x-11+i*5,y-4+(i&1),4,3,['#7a6a5a','#6e604f','#857463'][i%3])},
 galgen:function(g,v){var x=FX,y=FY,i;R(g,x+10,y-1,28,4,'rgba(0,0,0,.3)');R(g,x-12,y,24,3,'rgba(0,0,0,.18)');      // Schatten des Sacks
  R(g,x+21,y-90,9,90,O);R(g,x+22,y-89,7,89,'#6e4c2a');R(g,x+22,y-89,2,89,'#94693b');R(g,x+27,y-89,2,89,'#543a20');R(g,x-8,y-93,42,7,O);R(g,x-7,y-92,40,5,'#7a5630');R(g,x-7,y-92,40,1,'#a98048');for(i=0;i<16;i++)R(g,x+20-i,y-71-i,3,3,'#5c3e21');
  R(g,x+14,y-4,24,5,O);R(g,x+15,y-3,22,3,'#5c3e21');R(g,x+20,y-92,11,2,'#8f9096');R(g,x-3,y-94,6,9,'#8d7443');R(g,x-3,y-92,6,1,'#c8ad74');R(g,x-3,y-89,6,1,'#c8ad74');
  if(v){R(g,x+23,y-60,5,14,'#d8cba8');R(g,x+24,y-58,3,1,'#3a2616');R(g,x+24,y-55,3,1,'#3a2616');R(g,x+24,y-52,2,1,'#3a2616')}else{R(g,x+19,y-62,13,11,O);R(g,x+20,y-61,11,9,'#cbb98a');R(g,x+22,y-59,7,1,'#6d1f15');R(g,x+22,y-57,5,1,'#3a2616');R(g,x+22,y-55,7,1,'#3a2616')}},      // Steuerbescheid
 sack:function(g,v){var x=FX,y=FY,i,k,J=v?['#5fa39a','#4b8880','#3a6c66','#2a504c']:['#a8703e','#8a5a30','#6e4524','#4d2f17'];      // hängt an 48/4, Höhe über dem Boden wie gezeichnet
  for(k=0;k<26;k++)R(g,x-1+((k>>1)&1),y-86+k,2,1,k&1?'#c8ad74':'#8d7443');R(g,x-4,y-62,8,4,'#c8ad74');R(g,x-4,y-60,8,1,'#8d7443');
  for(k=0;k<36;k++){var b=k<5?6+k:k<24?11:k<31?12:12-(k-30)*1.5|0,yy=y-58+k;R(g,x-b-1,yy,2*b+2,1,O);R(g,x-b,yy,2*b,1,J[1]);R(g,x-b,yy,4,1,J[0]);R(g,x+b-6,yy,4,1,J[2]);R(g,x+b-2,yy,2,1,J[3])}
  if(!v){for(i=0;i<3;i++){R(g,x-11,y-50+i*10,22,1,J[3]);R(g,x-10,y-49+i*10,20,1,J[0])}for(i=0;i<5;i++)R(g,x-1,y-56+i*7,2,4,'#d9c9a0');R(g,x-8,y-44,9,7,'#4d2f17');R(g,x-7,y-43,7,5,'#c9a24a');R(g,x-6,y-42,2,3,'#7c5a14');R(g,x-3,y-42,2,3,'#7c5a14');      // Münzen aufgenäht, zum Zielen
   [[-9,-34],[-6,-31],[-9,-29]].forEach(function(q){R(g,x+q[0],y+q[1],5,1,'#2a1a0c')});R(g,x-9,y-27,3,3,STROH[1])}
  else{[[-11,-52,10,12,'#7a8f58'],[0,-47,11,13,'#b08a55'],[-10,-38,11,12,'#8e4a3a'],[2,-33,9,9,'#5d6f8a']].forEach(function(q){R(g,x+q[0],y+q[1],q[2],q[3],q[4]);R(g,x+q[0],y+q[1],q[2],1,'rgba(255,240,200,.25)');for(var j=0;j<q[2];j+=3){R(g,x+q[0]+j,y+q[1]-1,1,2,'#e8dcb8');R(g,x+q[0]+j,y+q[1]+q[3]-1,1,2,'#2a1a0c')}});
   R(g,x+4,y-24,11,4,'#3d2413');R(g,x+5,y-25,9,2,'#8a5a30');R(g,x+12,y-28,2,4,'#8a5a30');R(g,x+7,y-28,2,4,'#8a5a30');R(g,x+14,y-24,2,2,'#c79a5c')}},      // eine Sandale schaut heraus
 steher:function(g,v){var x=FX,y=FY;kreuz(g,v?2:0);R(g,x-3,y-34,6,26,O);R(g,x-2,y-34,4,26,'#6e4c2a');R(g,x-2,y-34,1,26,'#94693b');R(g,x-5,y-34,10,4,'#24252a');R(g,x-5,y-34,10,1,'#8f9096')},
 drehrumpf:function(g,v){var x=FX,y=FY,i,k,J=v?['#b9745a','#9c5b44','#7c4433','#5a3024']:['#b5925e','#a17f4e','#8b6b40','#6e5231'];for(i=0;i<22;i++)R(g,x-10+i*20/22|0,y-31,1,5+(hs(i,v,353)*7|0),STROH[hs(i,2,353)*4|0]);
  for(k=0;k<25;k++){var b=k<3?7+k:k<20?10:10-((k-18)>>1),yy=y-53+k;R(g,x-b-1,yy,2*b+2,1,O);R(g,x-b,yy,2*b,1,J[1]);R(g,x-b,yy,3,1,J[0]);R(g,x+b-5,yy,3,1,J[2]);R(g,x+b-2,yy,2,1,J[3]);if(k%2)R(g,x-b+2+(hs(k,v,354)*(2*b-4)|0),yy,1,1,J[0])}
  R(g,x-11,y-34,22,3,'#3d2413');R(g,x-11,y-34,22,1,'#7a4a28');R(g,x-2,y-35,5,5,v?'#8f9096':'#c9a24a');R(g,x-1,y-34,3,3,'#3d2413');for(i=0;i<7;i++)R(g,x-7+i,y-49+i,2,1,'#2a1a0c');
  R(g,x-7,y-68,14,16,O);for(k=0;k<14;k++){b=k<2?4+k:k<11?6:5-(k-11);R(g,x-b,y-67+k,2*b,1,J[0]);R(g,x+b-3,y-67+k,3,1,J[2])}R(g,x-8,y-53,16,2,'#8d7443');
  if(v){R(g,x-8,y-69,16,4,'#3a3a3e');R(g,x-8,y-69,16,1,'#8f9096');R(g,x-1,y-73,3,5,'#8e2a1c')}else for(i=0;i<9;i++)R(g,x-5+i*1.2|0,y-71+(hs(i,1,355)*3|0),1,5,STROH[i&3])}};
// Wendebrett: zwei Seiten, aufgemalt (Kinderzeichnung auf Brettern, kein Bild eines Menschen)
function brettSeite(g,v,hinten){var x=16,i,k,F=v?['#8a6338','#9c7845','#77552f']:['#a08254','#ae9062','#8f7246'];
 for(k=0;k<62;k++){var b=k<3?5+k:k<19?9:k<22?5:k<30?11+(k-22>>2):13;R(g,x-b-1,k,2*b+2,1,O);for(i=0;i<3;i++){var l=Math.max(-b,-14+i*9.4|0),r=Math.min(b,-14+(i+1)*9.4|0);if(r>l)R(g,x+l,k,r-l,1,F[(i+(hinten?1:0))%3])}if(k%7===3)R(g,x-b+2+(hs(k,v,361)*b|0),k,5,1,'rgba(40,22,10,.3)')}
 for(i=0;i<3;i++)R(g,x-14+i*9.4|0,24,1,36,'rgba(30,16,8,.5)');R(g,x-13,60,27,2,O);
 var S='#1d120a',W='#efe6cf',ro='#b23c2a';
 if(!hinten){R(g,x-6,7,4,4,W);R(g,x+2,7,4,4,W);R(g,x-5,8,2,2,S);R(g,x+3,8,2,2,S);R(g,x-5,13,1,2,ro);R(g,x+5,13,1,2,ro);R(g,x-5,13,11,1,S);R(g,x-4,14,9,2,W);R(g,x-3,16,7,1,S);if(v){R(g,x-7,5,5,1,S);R(g,x+2,5,5,1,S)}else R(g,x-7,2,14,2,'#6b4423');      // vorn lächelt er
  R(g,x-11,29,23,3,v?'#7a3a6a':'#3f7a72');R(g,x-11,36,23,2,v?'#7a3a6a':'#3f7a72');for(i=0;i<4;i++)R(g,x-1,42+i*4,2,2,W);}
 else{R(g,x-7,5,5,2,S);R(g,x-3,7,2,2,S);R(g,x+3,5,5,2,S);R(g,x+2,7,2,2,S);R(g,x-5,9,3,2,ro);R(g,x+3,9,3,2,ro);R(g,x-5,14,11,3,S);for(i=0;i<5;i++)R(g,x-4+i*2,14+(i&1),1,2,W);      // hinten nicht
  [0,1].forEach(function(j){for(i=0;i<16;i++){R(g,x-8+i,30+(j?15-i:i),2,2,ro)}});R(g,x-9,50,18,1,W);R(g,x-6,53,12,1,W)}
 [[-10,26],[6,44],[-9,48],[4,33]].forEach(function(q,j){R(g,x+q[0],q[1],6,1,'#2a1a0c');R(g,x+q[0]+1,q[1]+1,5,1,'#c79a5c')})}
function kopfBild(g,art,v){if(art==='stroh'){Z.kopf(g);if(v){R(g,3,11,20,5,'#efe8d6');R(g,3,15,20,1,'#c9c0a8');R(g,13,4,3,18,'#e3dac4');R(g,16,12,3,2,'#b23c2a')}return}
 if(!v){R(g,5,5,16,19,'#1d1a18');for(var y=0;y<17;y++){var b=y<4?4+y:7;R(g,13-b,6+y,2*b,1,'#8d9096');R(g,13-b,6+y,4,1,'#c4c8cc');R(g,13+b-4,6+y,4,1,'#66696f')}R(g,7,13,12,3,'#0f0c0a');R(g,12,13,2,10,'#0f0c0a');R(g,8,14,2,1,'#e0c060');R(g,16,14,2,1,'#e0c060');
  R(g,5,11,16,1,'#42444a');R(g,16,8,3,3,'#42444a');R(g,17,10,3,1,'#c4c8cc');for(y=0;y<12;y++)R(g,6+y,2-(y>3&&y<9?1:0),1,5,y&1?'#a3301f':'#7c2115');R(g,6,6,12,1,'#c9a24a')}      // Schlitzaugen, Busch, Beule
 else{R(g,4,6,18,15,'#1d1a18');for(y=0;y<13;y++){b=y<9?8:8-(y-8);R(g,13-b,7+y,2*b,1,'#4d4a48');R(g,13-b,7+y,3,1,'#7d7a76');R(g,13+b-4,7+y,4,1,'#34312f')}R(g,3,5,20,3,'#1d1a18');R(g,4,5,18,1,'#8a8783');R(g,1,9,3,4,'#8a8783');R(g,22,9,3,4,'#5d5a58');R(g,8,11,3,3,'#f3e2b8');R(g,15,11,3,3,'#f3e2b8');R(g,9,12,1,1,'#0f0c0a');R(g,16,12,1,1,'#0f0c0a');R(g,9,17,8,1,'#f3e2b8');R(g,9,16,1,1,'#f3e2b8');R(g,17,5,2,-5,'#8a6338');for(y=0;y<9;y++)R(g,17+(y>>1),4-y*.6|0,2,1,'#8a6338');R(g,9,21,8,3,'#b5925e')}}      // Suppentopf, der Löffel steckt noch

function scheiben(g,c,w,h,x,y,fuss,a,fn){var y0=0,d0=Math.round(a*fn(fuss)),yy,d;for(yy=1;yy<=h;yy++){if(FPS<30&&yy<h&&yy%12)continue;d=yy<h?Math.round(a*fn(fuss-yy)):1e9;if(d!==d0){g.drawImage(c,0,y0,w,yy-y0,x+d0,y+y0,w,yy-y0);y0=yy;d0=d}}}
function haengt(h){return Math.max(0,86-h)/62}      // Sack: Ausschlag wächst nach unten
function starr(h){return Math.max(0,h)/62}

// ══════ Puppen: Bewegung ══════
var KIPP={stroh:17,ruest:9,pfahl:2.4,sack:15,dreh:3,brett:5},HX={stroh:-9,ruest:-12,pfahl:-5,sack:-11,dreh:-20,brett:-11},PEN={stroh:'puppe',ruest:'brett',pfahl:'brett',sack:'sack',dreh:'brett',brett:'puppe'},HK=26;
function puppe(K,i){var q=PUPPEN[i],x=q[0],y=q[1],art=q[2],v=q[3],P={platz:i,art:art,v:v,x:x,y:y,hx:HX[art],dr:0,st:0,tl:-99,F:root.L4ATTACKEN?root.L4ATTACKEN.antwort():null,zeit:0,a0:0,t0:-99,a1:0,t1:-99,aus:0,zahl:0,w:art==='brett'?0:Math.PI,w0:Math.PI,wz:art==='brett'?0:Math.PI,tw:-99,blitz:0,kopf:null,ko:0,or:0,ws:0,tempo:0},te=tab[PEN[art]],lang=te.length/30;
 var c=neu(PW,PH),g0=c[1],c2=null,kb=null,n=function(k){return'ug3a-'+k+'-'+i};
 if(art==='stroh'||art==='ruest'){var f=neu(PW,24);f[1].translate(0,-(PH-24));kreuz(f[1],v?3:0);c2=f[0];ROH[art](g0,v);P.kopf='drauf';
  var kr=D.createElement('canvas'),ko=neu(HK*26,HK);kr.width=kr.height=HK;kopfBild(kr.getContext('2d'),art,v);for(var j=0;j<26;j++){var k=ko[1];k.save();k.translate(j*HK+13,13);k.rotate(j<16?j*Math.PI/8:(j-(j<21?18:23))*.13+(j<21?0:Math.PI));k.drawImage(kr,-13,-13);k.restore()}kb=ko[0]}
 else if(art==='pfahl')ROH.pfahl(g0,v);
 else if(art==='sack'){ROH.sack(g0,v);var ga=neu(PW,PH);ROH.galgen(ga[1],v);c2=ga[0]}
 else if(art==='dreh'){ROH.drehrumpf(g0,v);var s=neu(PW,44);s[1].translate(0,-(PH-44));ROH.steher(s[1],v);c2=s[0]}
 else{var b1=neu(32,62),b2=neu(32,62);brettSeite(b1[1],v,false);brettSeite(b2[1],v,true);P.seiten=[b1[0],b2[0]];ROH.steher(g0,v)}
 function amt(tb,vz){return P.a0*KE.ausschlag(tb,P.zeit-P.t0-vz)+P.a1*.5*KE.ausschlag(tb,P.zeit-P.t1-vz)}
 P.dreht=function(){return P.zeit-P.tw<2.4&&Math.abs(P.w-P.wz)>.12};
 P.treffer=function(st,ri,at){st=st==null?.7:st;ri=ri||1;if(at&&P.F)P.F.treffer(st,ri,at);else{P.a1=P.a0*Math.max(0,1-(P.zeit-P.t0));P.t1=P.t0;P.a0=st*ri*KIPP[art];P.t0=P.zeit}
  P.rechne();P.LB.fps=FPS;P.wach=lang+.2;ruht=false;if(at==='sand')return;if(at==='zug')ri=-ri;else{P.zahl++;P.tl=P.zeit}P.blitz=art==='ruest'?.1:0;
  var viel=KE.teile.zahl()>34?.5:1,o={bereich:'dummies',x:x+P.hx+2,y:y-36,boden:y+7,richtung:ri,staerke:.5+st*.45},wirf=function(a,m,r2){o.art=a;o.n=Math.max(1,Math.round(m*viel));o.richtung=r2||ri;teile.wirf(o)};
  if(art==='stroh'){wirf('stroh',3+st*5);wirf('staub',1,-ri)}else if(art==='ruest'){wirf('stroh',2);wirf('staub',1,-ri)}else if(art==='pfahl'){wirf('splitter',2+st*3,-ri)}else if(art==='sack'){wirf('staub',2);if(st>.6)wirf(v?'stroh':'splitter',1)}
  else if(at==='zug')wirf('splitter',1);else if(art==='dreh'){P.w0=P.w;P.wz=Math.PI+2*Math.PI*(Math.round((P.w-Math.PI)/(2*Math.PI))+(st>.75?3:2));P.tw=P.zeit;wirf('stroh',3)}
  else{P.w0=P.w;P.wz=Math.PI*(Math.round(P.w/Math.PI)+(st>.7?3:1));P.tw=P.zeit;wirf('splitter',2,-ri)}};
 P.rechne=function(){P.aus=amt(te,0);P.or=amt(tab.kette,.03)*(17/KIPP[art]);P.ko=amt(tab.kopf,.05)*(art==='ruest'?.7:1);
  if(P.F){var F=P.F,f=art==='sack'?.9:KIPP[art]/17;P.aus=Math.max(-14,Math.min(19,P.aus+(F.kipp+(art==='sack'?F.stoss*1.4:0))*f));P.ko+=F.kopf*(art==='ruest'?.7:1);P.or+=F.kopf*.7;P.dr=P.kopf?Math.round(Math.max(0,F.druck)*(art==='ruest'?.6:1)):0;P.st=P.kopf||art==='brett'?Math.round(F.stoss*(art==='stroh'?1:.6)):0}
  var u=P.zeit-P.tw;if(u<3){var e=art==='dreh'?1-Math.pow(Math.max(0,1-u/2.6),3):1-Math.pow(Math.max(0,1-u/1.1),2.4);P.ws=P.w;P.w=P.w0+(P.wz-P.w0)*e;P.tempo=(P.w-P.ws)*30}else{P.w=art==='dreh'?Math.PI:P.wz%(2*Math.PI);P.wz=P.w;P.tempo=0}};
 P.kx=x;P.ky=y-59;P.kvx=0;P.kvy=0;P.dreh=0;P.boden=y+13;P.falsch=false;
 P.abschlagen=function(){if(P.kopf!=='drauf')return;P.kopf='flug';P.kx=x+P.aus;P.ky=y-62;P.boden=y+13;P.kvx=x>700?13:42;P.kvy=-120;P.dreh=P.falsch?8:0;P.KL.fps=30;teile.wirf({bereich:'dummies',art:'stroh',x:x+4,y:y-52,boden:y+10,n:9,richtung:1,staerke:1})};
 P.takt=function(dt){P.zeit+=dt;if(P.F)P.F.takt(dt);if(P.blitz>0)P.blitz-=dt;if(P.wach>0){P.wach-=dt;P.rechne();P.LB.fps=FPS;if(P.wach<=0&&(art!=='dreh'&&art!=='brett'||P.zeit-P.tw>3)){P.aus=P.or=P.ko=P.dr=P.st=0;P.LB.fps=art==='sack'?3:1;P.LB._fi=-1;if(P.KL)P.KL._fi=-1}else if(P.wach<=0)P.wach=.5}
  if(!P.kopf)return;
  if(P.kopf==='flug'){P.kvy+=360*dt;P.kx+=P.kvx*dt;P.ky+=P.kvy*dt;P.dreh+=P.kvx*dt/4.6;if(P.ky>P.boden-9){P.ky=P.boden-9;if(P.kvy>60){P.kvy*=-.42;P.kvx*=.8;teile.wirf({bereich:'dummies',art:'staub',x:P.kx,y:P.boden-2,boden:P.boden,n:2})}else{P.kvy=0;P.kvx-=P.kvx*2.1*dt;if(P.kvx<4){P.kvx=0;P.kopf='liegt'}}}}
  if(P.kopf==='drauf'){P.kx=x+P.st+P.aus*Z.biege(58)+P.ko*.18;P.ky=y-59+P.dr+(Math.abs(P.aus)>11?1:0);P.KL.fy=y+.3;P.KL.fps=P.wach>0?FPS:1}else{P.KL.fps=30;if(P.kopf!=='hand')P.KL.fy=P.boden}
  var r=P.KL.rect;r.x=Math.round(P.kx)-14;r.y=Math.round(P.ky)-14;r.w=r.h=28;if(P.kopf!=='drauf'&&P.kopf!=='hand')r.h=Math.max(28,Math.ceil(P.boden)+2-r.y)};   // samt Schatten am Boden (UG8)
 function arm(g,hinten){if(FPS<30&&P.wach>0){for(var q=0;q<2;q++){var vv=q?-1:1,s1=Math.sin(P.w)*vv,c1=Math.cos(P.w)*vv;if((s1<-.02)!==hinten)continue;var ax=Math.round(x+c1*27),ah=Math.round(y-45+s1*8);R(g,Math.min(x,ax),Math.min(y-45,ah)-1,Math.abs(ax-x)+1,Math.abs(ah-y+45)+4,'#7a5630');if(q)R(g,ax-4,ah+12,9,8,v?'#7a5630':'#55565c');else{var bb=3+Math.round(Math.abs(s1)*7);R(g,ax-bb-1,ah-10,2*bb+2,21,O);R(g,ax-bb,ah-9,2*bb,19,v?'#8e2a1c':'#4b7a73')}}return}      // von weitem nur die Form
  var s=Math.sin(P.w),c3=Math.cos(P.w),ay=y-45,rr=27,k,e,ex,ey,d=Math.round(P.aus*.8);for(e=0;e<2;e++){var vz=e?-1:1;if((s*vz<-.02)!==hinten)continue;ex=x+d+c3*vz*rr;ey=ay+s*vz*8;
   for(k=1;k<=7;k++){var px=Math.round(x+d+(ex-x-d)*k/7),py=Math.round(ay+(ey-ay)*k/7);R(g,px-2,py-2,5,5,O)}for(k=1;k<=7;k++){px=Math.round(x+d+(ex-x-d)*k/7);py=Math.round(ay+(ey-ay)*k/7);R(g,px-2,py-1,5,3,'#7a5630');R(g,px-2,py-1,5,1,'#a98048')}
   ex=Math.round(ex);ey=Math.round(ey);
   if(!e){var b=3+Math.round(Math.abs(s)*7),F=v?['#8e2a1c','#b8452f','#5f1a11']:['#4b7a73','#6aa39a','#31544f'];R(g,ex-b-1,ey-10,2*b+2,21,O);R(g,ex-b,ey-9,2*b,19,F[0]);R(g,ex-b,ey-9,Math.max(1,b>>1),19,F[1]);R(g,ex+b-2,ey-9,2,19,F[2]);R(g,ex-(b>>1),ey-2,Math.max(2,b),5,'#c9a24a');R(g,ex-b+1,ey-6,2,1,'#1d120a');R(g,ex-b+1,ey+5,3,1,'#1d120a')}      // Schild
   else{var f=Math.max(-7,Math.min(7,P.tempo*.6))*(c3*vz>0?1:-1)*Math.abs(c3),l=11-Math.abs(f)*.6;for(k=0;k<4;k++)R(g,Math.round(ex+f*k/4),Math.round(ey+2+l*k/4),2,2,k&1?'#8f9096':'#42444a');var bx=Math.round(ex+f),by=Math.round(ey+2+l);      // Kugel an der Kette, fliegt mit dem Schwung nach außen
     if(v){R(g,bx-5,by,11,10,O);R(g,bx-4,by+1,9,8,'#7a5630');R(g,bx-4,by+1,3,8,'#a98048');R(g,bx-5,by+3,11,1,'#6a6b71');R(g,bx-5,by+7,11,1,'#6a6b71')}else{R(g,bx-4,by,9,9,'#1d1a18');R(g,bx-5,by+2,11,5,'#1d1a18');R(g,bx-3,by+1,7,7,'#55565c');R(g,bx-4,by+3,9,3,'#55565c');R(g,bx-3,by+2,3,2,'#a2a5aa');[[-6,4],[6,4],[0,-1],[0,9]].forEach(function(q){R(g,bx+q[0],by+q[1],1,1,'#8f9096')})}}}}
 function koerper(g){scheiben(g,c[0],PW,PH,x-FX,y-FY,FY,P.aus,Z.biege);if(FPS<30&&P.wach>0){if(art==='stroh'&&!v)R(g,x-8+Math.round(P.aus*.45),y-40,4,7,'#e0b23c');return}var a=Math.round(P.aus),s=Math.max(-4,Math.min(4,Math.round(P.or*.3)));
   if(art==='stroh'&&!v){var hx=x-6+Math.round(a*Z.biege(36));R(g,hx-1,y-44,2,3,'#8e2a1c');R(g,hx+1,y-44,2,3,'#c8b48a');R(g,hx+(s>>1),y-41,2,2,'#8e2a1c');R(g,hx-2+s,y-39,5,5,'#7c5a14');R(g,hx-1+s,y-40,3,7,'#7c5a14');R(g,hx-1+s,y-39,3,5,'#e0b23c');R(g,hx-1+s,y-38,1,2,'#fbe7a0')}      // der Orden
   for(var e=0;e<2;e++){if(v&&e)continue;var ex=x+(e?22:-22)+Math.round(a*Z.biege(38));for(var u=0;u<9;u++)R(g,ex+Math.round(s*(e?.8:1)*u*u/50),y-34+u,u>6?2:1,1,u&1?'#8d7443':'#c8ad74')}
   if(P.blitz>0){var fx=x+P.hx,fy=y-37;R(g,fx-6,fy,13,1,'#fff3c4');R(g,fx,fy-6,1,13,'#fff3c4');R(g,fx-3,fy-3,2,2,'#ffc850');R(g,fx+3,fy+2,2,2,'#ffc850');R(g,fx+3,fy-4,1,1,'#fff3c4');R(g,fx-2,fy-1,5,3,'#ffffff')}}
 function tafel(g){g.drawImage(c[0],x-FX,y-FY);var co=Math.cos(P.w),w=Math.max(3,Math.round(32*Math.abs(co))),d=Math.round(P.aus*.8),h=Math.round(Math.max(0,P.aus)*.3);if(w<6){R(g,x+d-1,y-72-h,4,62,O);R(g,x+d,y-71-h,2,60,'#6e4c2a')}else g.drawImage(P.seiten[co>0?0:1],0,0,32,62,x+d-(w>>1),y-72-h,w,62)}
 var MALE={
  gemein:function(g){g.translate(P.st,0);g.drawImage(c2,0,0,PW,24,x-FX,y-FY+PH-24,PW,24);g.translate(0,P.dr);koerper(g);g.translate(-P.st,-P.dr)},      // gestoßen: ganze Puppe samt Fuß, gedrückt: nur der Körper
  pfahl:function(g){scheiben(g,c[0],PW,PH,x-FX,y-FY,FY,P.aus,starr);var s=Math.round(Math.max(-5,Math.min(5,P.or*.35))),k;      // Schildchen bzw. Hut schwingen nach
   if(v){var hy=y-67-Math.round(Math.max(0,P.or)*.35),hx=x+(s>>1);R(g,hx-12,hy,24,3,O);R(g,hx-11,hy,22,2,STROH[1]);R(g,hx-11,hy,22,1,STROH[0]);R(g,hx-6,hy-6,12,7,O);R(g,hx-5,hy-5,10,5,STROH[1]);R(g,hx-5,hy-2,10,2,'#8e2a1c');R(g,hx-4,hy-5,4,1,STROH[0]);R(g,hx+9,hy+2,3,1,STROH[2])}
   else{for(k=0;k<7;k++)R(g,x-1+Math.round(s*k/9),y-53+k,1,1,'#c8ad74');var sx=x-8+s,sy=y-46;R(g,sx,sy,15,9,O);R(g,sx+1,sy+1,13,7,'#cbb98a');R(g,sx+4,sy+2,7,4,'#f3ead2');R(g,sx+5,sy+3,2,2,'#1d120a');R(g,sx+8,sy+3,2,2,'#1d120a');R(g,sx+6,sy+6,1,1,'#f3ead2');R(g,sx+8,sy+6,1,1,'#f3ead2')}},
  sack:function(g){g.drawImage(c2,x-FX,y-FY);var a=P.wach>0?P.aus:Math.sin(P.zeit*1.1+i)*1.1;scheiben(g,c[0],PW,PH,x-FX,y-FY,FY,a,haengt)},
  dreh:function(g){g.drawImage(c2,x-FX,y-FY+PH-44);arm(g,true);scheiben(g,c[0],PW,PH,x-FX,y-FY,FY,P.aus,starr);var d=Math.round(P.aus),c3=-Math.cos(P.w),s=Math.sin(P.w),ex=x+d-Math.round(c3*4);if(FPS<30&&P.wach>0){arm(g,false);return}      // das Gesicht dreht mit
   if(P.dreht()){var u=P.zeit*9;R(g,ex-4,y-62,3,3,'#f3e2b8');R(g,ex+1,y-62,3,3,'#f3e2b8');R(g,ex-3+Math.round(Math.cos(u)),y-61+Math.round(Math.sin(u)),1,1,'#1d120a');R(g,ex+2+Math.round(Math.cos(u+2)),y-61+Math.round(Math.sin(u+2)),1,1,'#1d120a');R(g,ex-2,y-57,4,3,'#1d120a')}
   else{R(g,ex-3,y-61,2,2,'#1d120a');R(g,ex+1,y-61,2,2,'#1d120a');R(g,ex-3,y-57,6,1,'#1d120a');R(g,ex-4,y-58,1,1,'#1d120a')}arm(g,false)},
  brett:function(g){g.translate(P.st,0);tafel(g);g.translate(-P.st,0)}};
 var malt=MALE[art==='stroh'||art==='ruest'?'gemein':art],ruhe=null,ruht=false;      // steht die Puppe still, genügt ein Bild (beim Schwingen nicht: ein frisch geändertes Bild zu zeigen kostet mehr als direkt zu zeichnen)
 var bo=art==='sack'?[40,96,84,102]:art==='dreh'?[46,78,92,86]:art==='brett'?[31,78,62,86]:[51,78,104,94];
 if(art!=='sack')ruhe=U.leinwand(bo[2],bo[3]);
 P.LB=K.leben({id:n('puppe'),rect:{x:x-bo[0],y:y-bo[1],w:bo[2],h:bo[3]},fps:1,ebene:'sortiert',fy:y,male:function(g){if(P.wach>0||!ruhe){malt(g);return}if(!ruht){var q=ruhe.getContext('2d');q.clearRect(0,0,bo[2],bo[3]);q.save();q.translate(bo[0]-x,bo[1]-y);malt(q);q.restore();ruht=true}g.drawImage(ruhe,x-bo[0],y-bo[1])}});P.wach=0;
 if(kb)P.KL=K.leben({id:n('kopf'),rect:{x:x-14,y:y-73,w:28,h:28},fps:1,ebene:'sortiert',fy:y+.3,male:function(g){var i2;
  if(P.kopf==='drauf')i2=(P.falsch?23:18)+Math.max(-2,Math.min(2,Math.round((P.ko*.8+P.aus*.2)/5)));else{i2=((Math.round(P.dreh)%16)+16)%16;if(P.kopf!=='hand'){var sb=Math.max(2,9-(P.boden-9-P.ky>>3));R(g,Math.round(P.kx)-sb,P.boden-1,2*sb,2,'rgba(0,0,0,.3)')}}
  g.drawImage(kb,i2*HK,0,HK,HK,Math.round(P.kx)-13,Math.round(P.ky)-13,HK,HK)}});
 K.gehkarte.setze({x:x-18,y:y-9,w:36,h:14},2);var t=T('puppen')[i]||{};
 K.ort({id:'ug3a-ort-'+i,name:t.name,sub:t.sub,platzhalter:false,rect:{x:x-18,y:y-72,w:38,h:76},tuer:{x:x-50,y:y+8},anker:{x:x,y:y-80}});return P}

// ══════ Leute ══════
var FPS=30,M={},PU=[],ZL=null,PA=[],KK=null,mcv=null;
// Reichweite eines Schlagstreifens: wie weit die Waffe im Trefferbild vor dem Fußpunkt endet (einmal je Bild gemessen)
function reichweite(b,links){if(!b||!b.bild)return 46;if(b._rb===b.bild)return b._r;var w=b.cw,h=b.ch;b._rb=b.bild;b._r=46;try{if(!mcv){mcv=D.createElement('canvas');mcv.width=mcv.height=176}if(w>176||h>176)return 46;var g=mcv.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,176,176);g.drawImage(b.bild,(b.treffer==null?6:b.treffer)*w,0,w,h,0,0,w,h);
  var d=g.getImageData(0,0,w,h).data,bis=Math.floor(b.ay-8/(b.k||1)),m=0;for(var y=0;y<bis;y++)for(var x=0;x<w;x++)if(d[(y*w+x)*4+3]>120){var r=links?b.ax-x:x-b.ax;if(r>m)m=r}b._r=Math.max(24,Math.min(88,m*(b.k||1)))}catch(e){}return b._r}
function mann(e){var m=M[e.id];if(m){m.e=e;return m}
 var f=U.figur({id:'ug3a-m-'+e.id,name:e.name,bild:e.bild,x:-9999,fy:-9999});m=M[e.id]={id:e.id,e:e,f:f,x:-9999,y:-9999,dx:0,dz:0,sitz:0,sz:0,hoch:0,vor:0,weg:null,wi:0,lauf:0,l:{tempo:1,streifen:{n:12,treffer:6}},st:null,z:'weg',sicht:false,stern:0,spruch:hs(e.id,1,381),aufgabe:null,paar:null,links:false};
 var alt=f.male;f.pid=e.id;f.tippen=null;f.aus=true;f.yy=-9999;
 f.male=function(g,t){if(f.aus)return;var b=f.b;if(!b||!b.bild){f.fy=f.yy;alt(g);return}var k=b.k||1,x=f.x-b.ax*k,y=f.yy-b.ay*k-m.hoch,w=b.cw,h=b.ch;
  if(m.sitz>.05&&m.sitzbar){var hu=Math.round(17/k),s=Math.round(hu*k*(m.sand?.8:.66)*m.sitz),o=Math.floor(b.ay)-hu,z=f.row*h;g.drawImage(b.bild,f.col*w,z,w,o,x,y+s,w*k,o*k);g.drawImage(b.bild,f.col*w,z+o,w,h-o,x,y+o*k+s,w*k,(h-o)*k-s)}      // in die Knie oder in den Sand: Beine gestaucht
  else g.drawImage(b.bild,f.col*w,f.row*h,w,h,x,y,w*k,h*k);
  if(m.stern>0)for(var j=0;j<3;j++){var a=t*5+j*2.1,q=f.yy-b.ay*k+14+m.sitz*11;R(g,Math.round(f.x+Math.cos(a)*11),Math.round(q+Math.sin(a)*3),2,2,j?'#f0d878':'#fff6d0')}};
 f.antippen=function(){var h=e.hp==null?100:Math.round(m.e.hp),k=m.z==='raus'?'raus':m.z==='weg'?'geht':m.aufgabe==='gast'?'gast':m.aufgabe==='kampf'?(m.sz?'sitzt':'kampf'):m.kopfweg?'kopf':'uebt',a=T(k),s=Array.isArray(a)?a[m.spruch*a.length|0]:a;U.hinweis(m.e.name+' '+s+' '+T('gesund').replace('{n}',h)+'.')};
 return m}
function grundbild(m){return LU()&&LU().bild(m.id)||null}
function schlagbild(m,links){var b=LU()&&LU().uebung?LU().uebung(m.id,'hauen',links?1:0):null;if(b&&b.bild&&b.n===12){m.st=b;m.l.streifen=b;reichweite(b,links)}else m.st=null;return m.st}
function zeig(m){var f=m.f;f.aus=false;m.sicht=true;f.x=Math.round(m.x+(m.links?-m.dx:m.dx));f.yy=Math.round(m.y);f.y=f.yy;f.fy=m.y+m.vor;var b=f.b,k=b&&b.k||1;if(b&&b.bild&&m._bk!==b.bild){m._bk=b.bild;f.bw=Math.ceil(Math.max(b.ax,b.cw-b.ax)*k)+2;f.bh=Math.ceil(b.ay*k)+14}}
function park(m){loesen(m);m.f.aus=true;m.sicht=false;m.f.x=m.f.y=m.f.fy=m.f.yy=-9999;m.x=m.y=-9999;if(LU()&&LU().uebungFrei)LU().uebungFrei(m.id);m.st=null}
function stand(m,col,row){m.f.b=grundbild(m);m.f.col=col;m.f.row=row;m.sitzbar=m.sand=false}
function hieb(m,col){if(m.st){m.f.b=m.st;m.f.row=0;m.f.col=col;m.sitzbar=true;m.sand=false}else stand(m,8,m.links?1:0)}

// Wege: Treppe – Gang der Puppenhalle – Bogen – Grube; je Halle erst zum Gang, dann quer, dann zum Platz
function halle(y){return y<330?0:1}
var GG=592;
function aufGang(x,y,o){if(halle(y)===0){if(y<GANG-12){o.push([Math.max(332,x-25),y+6]);o.push([Math.max(332,x-25),GANG])}else o.push([x,GANG+4])}else{if(y<500&&x<700)return;if(y<500){o.push([1002,y+6]);o.push([1002,GG])}else if(y<530){o.push([x,y+10]);o.push([x,GG])}else o.push([x,GG])}}
function pfad(ax,ay,bx,by){var v=[],n=[];if(ax<300)v.push([128,180],[150,262],[300,272]);else aufGang(ax,ay,v);if(bx<300)n.push([128,180],[150,262],[300,272]);else aufGang(bx,by,n);n.reverse();
 var a=halle(ay),b=halle(by);function oben(y,x){return y<500&&x<700}if(a===0&&b===1)v.push([BOGEN,GANG+6],[BOGEN,488]);if(a===1&&b===0)v.push([BOGEN,488],[BOGEN,GANG+6]);
 if(a===1&&!(b===0)&&oben(ay,ax)&&!oben(by,bx))v.push([552,500],[560,GG]);var m=[];if(a===0&&b===1&&!oben(by,bx))m.push([545,540],[572,GG]);if(a===1&&b===0&&!oben(ay,ax)){v.splice(v.length-2,0,[572,GG],[545,540])}
 return v.concat(m,n,[[bx,by]])}
function geh(m,x,y,dann){m.weg=pfad(m.x,m.y,x,y);m.wi=0;m.dann=dann||null;m.dx=m.dz=0;m.sitz=m.sz=0;m.vor=0;m.hoch=0;m.stern=0;m.eile=84+hs(m.id,3,382)*34}
function laufe(m,dt){var w=m.weg[m.wi],v=(m.tempoWeg||m.eile)*dt,dx=w[0]-m.x,dy=w[1]-m.y,d=Math.hypot(dx,dy);while(d<=v){m.x=w[0];m.y=w[1];v-=d;m.wi++;if(m.wi>=m.weg.length){m.weg=null;m.tempoWeg=0;var f=m.dann;m.dann=null;if(f)f();return}w=m.weg[m.wi];dx=w[0]-m.x;dy=w[1]-m.y;d=Math.hypot(dx,dy)}
 m.x+=dx/d*v;m.y+=dy/d*v;m.lauf+=(m.tempoWeg||m.eile)*dt;if(Math.abs(dx)>2)m.blick=dx<0?1:0;stand(m,Math.floor(m.lauf/5)&7,m.blick|0);zeig(m)}

// ── Übender an der Puppe ──
function loesen(m){if(m.T){m.T.frei();m.T=null}}
function anPuppe(m,i,sofort){var P=PU[i];loesen(m);m.T=root.L4ATTACKEN?root.L4ATTACKEN.neu({id:m.id,seed:U.seed|0,bereich:'dummies',platz:i,richtung:0,anlauf:i===10?40:0,ort:function(){return[m.x,m.y]},      // nur vor Puppe 10 ist Platz zum Anlaufen
  ab:function(h){m.nr++;if(P.art==='dreh'&&zf()<.2)sage(m,'dreh');if(!P.kopf)return false;m.bis-=h.n;if(m.bis>0||!h.kopf||P.kopf!=='drauf')return false;P.abschlagen();return true}}):null;m.wartet=false;m.dy=m.T?5:1;
 m.aufgabe='puppe';m.puppe=P;m.links=false;m.paar=null;m.kopfweg=false;P.ueb=m;m.bis=m.T?5+(hs(m.id,i,383)*20|0):4+(hs(m.id,i,383)*13|0);m.nr=m.nr||0;
 var hin=function(){m.z='pause';m.warte=.2+hs(m.id,2,384)*1.1;m.an=true};if(sofort){m.weg=null;m.x=P.x-50;m.y=P.y+m.dy;hin()}else{m.z='weg';m.an=false;geh(m,P.x-50,P.y+m.dy,hin)}}
// so weit weg, wie die Waffe reicht, aber nie in der Wand oder in der Nachbarpuppe
function standort(m){var P=m.puppe,r=m.T?(m.T.b?m.T.stand-5:42):m.st?m.st._r:46,l=P.platz&3?PUPPEN[P.platz-1]:null,frei=l&&Math.abs(l[1]-P.y)<20?l[0]+(l[2]==='sack'?42:38):335;return Math.max(frei,P.x+P.hx-r+4)}
// UG3c: L4ATTACKEN führt Regie; hier nur Standplatz, Kopfholen und das Zurücklehnen, wenn die Kugel der Drehpuppe herumkommt
function uebeAlles(m,dt){var P=m.puppe,A=m.T,d;m.vor=.6;if(m.z==='holt'){hole(m,P,dt);if(m.z==='pause')A.weiter();m.dx=m.sitz=0;zeig(m);return}
 var kreist=P.art==='dreh'&&P.dreht();if(kreist&&!m.wartet){A.still();m.wartet=true}else if(!kreist&&m.wartet){m.wartet=false;A.weiter()}
 A.takt(dt);if(!A.b){stand(m,8,0);m.dx=0;zeig(m);return}
 if(A.z!=='schlag'&&Math.abs(d=standort(m)-m.x)>.6)m.x+=Math.max(-44*dt,Math.min(44*dt,d));
 if(A.z==='still'&&P.kopf&&P.kopf!=='drauf'){m.z='holt';m.hz=0;m.warte=1.4;m.kopfweg=true;m.bis=14+(zf()*12|0);ZL.p++;ZL.neu();sage(m,'kopf.ab',true);return}
 var nah=kreist&&A.z!=='schlag'&&Math.cos(P.w)>.55;m.dz=nah?-9:0;m.sz=nah?.4:0;m.lehn=(m.lehn||0)+(m.dz-(m.lehn||0))*Math.min(1,dt*14);m.sitz+=(m.sz-m.sitz)*Math.min(1,dt*9);
 m.f.b=A.b;m.f.row=0;m.f.col=A.col;m.sitzbar=true;m.sand=false;m.dx=A.vor+m.lehn;zeig(m)}
// Ohne UG3c: ein Schlag, zwei- bis viermal hintereinander
function uebe(m,dt){if(m.T){uebeAlles(m,dt);return}var P=m.puppe,S=schlagbild(m,false);m.vor=.6;
 if(m.z!=='holt'){var zx=standort(m),d=zx-m.x;if(Math.abs(d)>.6&&m.z!=='schlagen')m.x+=Math.max(-40*dt,Math.min(40*dt,d))}
 if(m.z==='schlagen'){var e=KE.schlagfolge(m.l,dt),c=m.l.col;hieb(m,c);m.dz=c<2?0:c<6?-3:c<9?4:0;      // Gewicht zurück, dann in den Schlag
  if(e==='treffer'){m.nr++;m.bis--;var st=.5+zf()*.42,ab=m.bis<=0&&P.kopf==='drauf';KE.treffer({bereich:'dummies',platz:P.platz,staerke:ab?1:st,richtung:1});if(ab)P.abschlagen();if(P.art==='dreh'&&st>.85)sage(m,'dreh')}
  else if(e==='ende'){if(P.kopf&&P.kopf!=='drauf'){m.z='holt';m.hz=0;m.warte=1.4;m.kopfweg=true;m.bis=7+(zf()*10|0);ZL.p++;ZL.neu();sage(m,'kopf.ab',true)}else if(--m.rest>0&&P.art!=='dreh'){m.l.tempo=.92+zf()*.24;KE.schlag(m.l)}else{m.z='pause';m.warte=(P.art==='dreh'?.9:.45)+zf()*1.2}}}
 else if(m.z==='pause'){m.warte-=dt;m.dz=0;if(m.st)hieb(m,(P.zeit*1.7|0)&1?11:0);else stand(m,8,0);
  if(P.art==='dreh'&&P.dreht()){var w=((P.w%(2*Math.PI))+2*Math.PI)%(2*Math.PI),nah=Math.cos(w)>.55;m.dz=nah?-9:-3;m.sz=nah?.4:0;m.warte=Math.max(m.warte,.25)}else m.sz=0;      // die Kugel kommt herum: zurücklehnen
  if(m.warte<=0){if(S){m.z='schlagen';m.rest=2+(zf()*3|0);KE.schlag(m.l)}}}
 else if(m.z==='holt')hole(m,P,dt);
 m.dx+=(m.dz-m.dx)*Math.min(1,dt*14);m.sitz+=(m.sz-m.sitz)*Math.min(1,dt*9);zeig(m)}
// dem Kopf nachlaufen: staunen, hingehen, bücken, aufsetzen, zurück (kurze gerade Wege vor der Puppe)
function hole(m,P,dt){m.dz=0;m.sz=0;function hin(x,y,w){var dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy),v=48*dt;if(d<=v){m.x=x;m.y=y;m.hz++;m.warte=w;return}m.x+=dx/d*v;m.y+=dy/d*v;m.lauf+=v;stand(m,Math.floor(m.lauf/4.2)&7,dx<0?1:0)}
 if(m.hz===0){m.warte-=dt;stand(m,m.warte>.7?11:10,0);if(m.warte<=0&&P.kopf==='liegt')m.hz=1}
 else if(m.hz===1)hin(P.kx-11,P.boden+3,.7);
 else if(m.hz===2){m.warte-=dt;stand(m,9,0);if(m.warte<.35&&P.kopf==='liegt'){P.kopf='hand';P.dreh=P.falsch?0:8}if(m.warte<=0)m.hz=3}
 else if(m.hz===3)hin(P.x-13,P.y+9,1.1);
 else if(m.hz===4){m.warte-=dt;stand(m,8,0);if(m.warte<.75&&P.kopf==='hand'){P.kopf='drauf';P.falsch=!P.falsch;P.a0=4;P.t0=P.zeit;P.wach=2;sage(m,P.falsch?'kopf.falsch':'kopf.richtig',true)}if(m.warte<=0)m.hz=5}
 else if(m.hz===5)hin(standort(m),P.y+m.dy,0);else{m.z='pause';m.warte=.8;m.kopfweg=false}
 if(P.kopf==='hand'){var heb=m.hz===4?Math.min(1,(1.1-m.warte)/.35):m.hz===2?-.5:0;P.kx=m.x+(m.f.row?-13:13);P.ky=m.y-27-heb*28;P.KL.fy=m.y+.9}}
function kopfZurueck(P){if(P.kopf&&P.kopf!=='drauf'){P.kopf='drauf';P.falsch=!P.falsch;P.wach=.1}}

// ══════ Grube ══════
var PAARE=[[676,512],[784,509],[892,513],[622,556],[731,552],[840,555],[947,553],[786,632]];
var GAESTE=[[636,484,1],[930,484,1],[608,484,1],[958,484,1],[692,486,0],[872,487,0],[664,484,1],[902,484,1]],EIMER=[566,487];
function grubeDinge(K){var fy=464;
 function bank(id,x,w){K.bild({id:id,x:x,y:462,w:w,h:24,fy:483.5,fuss:{x:x,y:472,w:w,h:11},male:function(g){R(g,2,20,w-4,3,'rgba(0,0,0,.3)');[6,w-12].forEach(function(q){R(g,q,8,6,14,O);R(g,q+1,8,4,13,'#5c3e21')});R(g,0,4,w,7,O);R(g,1,5,w-2,5,'#8a6338');R(g,1,5,w-2,1,'#b08a55');R(g,1,8,w-2,1,'#6b4a28');for(var i=0;i<5;i++)R(g,8+(hs(i,w,391)*(w-24)|0),6+(i&1)*2,5+(i&3),1,'#543a20');R(g,w-18,5,3,4,'#3a2616');R(g,14,6,1,3,'#d9c9a0');R(g,16,6,1,3,'#d9c9a0');R(g,18,6,1,3,'#d9c9a0')}});K.gehkarte.setze({x:x-L4.RAND,y:468,w:w+2*L4.RAND,h:21},2)}
 bank('ug3a-bank-l',594,84);bank('ug3a-bank-r',888,86);
 // Tafel: Tage seit dem letzten Zahn
 K.bild({id:'ug3a-tafel',x:592,y:350,w:108,h:44,ebene:'hinten',flach:true,male:function(g){[12,94].forEach(function(k){for(var i=0;i<8;i+=3)R(g,k+(i&1),i,2,2,'#55565c')});R(g,0,7,108,37,O);R(g,1,8,106,35,'#7a5a34');R(g,1,8,106,1,'#a98048');R(g,4,11,100,29,'#20211f');Z.schrift(g,T('tafel')[0],9,14,9,Z.KREIDE);Z.schrift(g,T('tafel')[1],9,26,9,Z.KREIDE);R(g,78,13,22,25,'#0f100e');R(g,86,9,6,4,'#8f9096')}});
 var zi=[0,1].map(function(n){var c=neu(18,21),g=c[1];g.font='18px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=n?'#2f5a34':'#8e2a1c';g.fillText(String(n),9,11);return c[0]});
 var ta={n:0,z:1,zeit:0,lang:22,neu:0};ta.l=K.leben({id:'ug3a-klappe',rect:{x:670,y:363,w:22,h:25},fps:2,ebene:'sortiert',fy:465,male:function(g){var h=Math.max(1,Math.round(21*Math.abs(ta.z))),y=375-(h>>1);R(g,672,y,18,h,'#cfc3a0');R(g,672,y,18,1,'#efe6cf');R(g,672,375,18,1,'#8a7f62');g.drawImage(zi[ta.n?1:0],672,y,18,h)}});
 ta.klapp=function(n){if(n===ta.n)return;ta.neu=n;ta.um=.5;ta.l.fps=30};
 ta.takt=function(dt){ta.zeit+=dt;if(ta.um>0){var v=ta.um;ta.um-=dt;if(v>.25&&ta.um<=.25)ta.n=ta.neu;ta.z=Math.cos((1-Math.max(0,ta.um)/.5)*Math.PI);if(ta.um<=0){ta.z=1;ta.l.fps=2}}else if(ta.n===0&&ta.zeit>ta.lang)ta.klapp(1)};
 // Eimer mit Zähnen
 var ei={ruck:0};var ec=neu(60,26);(function(g){Z.brett(g,0,2,60,23,17,[12]);Z.schrift(g,T('eimer')[0],30,4,9,'#24140a','center');Z.schrift(g,T('eimer')[1],30,15,9,'#24140a','center')})(ec[1]);var ek=neu(26,20);(function(g){R(g,2,2,22,17,O);for(var y=0;y<15;y++){var b=10-(y>>2);R(g,13-b,3+y,2*b,1,'#7a5630');R(g,13-b,3+y,3,1,'#a98048');R(g,13+b-4,3+y,4,1,'#543a20')}R(g,3,6,20,1,'#6a6b71');R(g,5,13,16,1,'#6a6b71');R(g,4,0,18,4,'#1d120a');for(var i=0;i<13;i++)R(g,4+i*1.4|0,(hs(i,2,392)*3|0),2,2+(i&1),i%4?'#efe6cf':'#c9b98a');R(g,17,0,2,2,'#e0b23c')})(ek[1]);      // einer ist aus Gold
 K.bild({id:'ug3a-eimerschild',x:EIMER[0]-28,y:EIMER[1]-50,w:60,h:26,ebene:'hinten',flach:true,male:function(g){g.drawImage(ec[0],0,0)}});
 ei.l=K.leben({id:'ug3a-eimer',rect:{x:EIMER[0]-14,y:EIMER[1]-24,w:28,h:28},fps:1,ebene:'sortiert',fy:EIMER[1],male:function(g){R(g,EIMER[0]-11,EIMER[1]-2,24,4,'rgba(0,0,0,.3)');g.drawImage(ek[0],EIMER[0]-13+(ei.ruck>0?Math.round(Math.sin(ei.ruck*50)*2):0),EIMER[1]-19)}});K.gehkarte.setze({x:EIMER[0]-10,y:EIMER[1]-9,w:20,h:10},2);
 ei.takt=function(dt){if(ei.ruck>0){ei.ruck-=dt;ei.l.fps=ei.ruck>0?30:1}};
 // der Zahn
 var za={an:false,x:0,y:0,s:0};za.l=K.leben({id:'ug3a-zahn',rect:{x:-99,y:-99,w:0,h:0},fps:30,ebene:'oben',male:function(g){if(!za.an)return;var x=Math.round(za.x),y=Math.round(za.y),q=(za.s*16|0)&3;if(q===0){R(g,x-1,y-2,3,3,'#fffbe8');R(g,x-1,y+1,1,2,'#efe6cf');R(g,x+1,y+1,1,2,'#efe6cf')}else if(q===2){R(g,x-1,y,3,3,'#fffbe8');R(g,x-1,y-2,1,2,'#efe6cf');R(g,x+1,y-2,1,2,'#efe6cf')}else{R(g,x-2,y-1,3,3,'#fffbe8');R(g,x+1,y-1,2,1,'#efe6cf');R(g,x+1,y+1,2,1,'#b4452f')}}});
 za.wirf=function(x,y){if(za.an)return false;za.an=true;za.s=0;za.x0=x;za.y0=y;za.d=.9+Math.abs(x-EIMER[0])/420;return true};
 za.takt=function(dt){if(!za.an)return;za.s+=dt;var u=za.s/za.d,r=za.l.rect;if(u>=1){za.an=false;r.x=r.y=-99;r.w=r.h=0;ei.ruck=.5;ta.zeit=0;ta.lang=16+zf()*14;if(ta.n)ta.klapp(0);else{ta.um=.5;ta.neu=0;ta.l.fps=30}return}za.x=za.x0+(EIMER[0]-za.x0)*u;za.y=za.y0+(EIMER[1]-18-za.y0)*u-Math.sin(u*Math.PI)*(52+za.d*26);r.x=za.x-5;r.y=za.y-5;r.w=r.h=11};
 // Ständer mit Holzwaffen an der Wand, Brennholz aus alten Schwertern vorn
 K.bild({id:'ug3a-staender',x:866,y:404,w:54,h:60,ebene:'hinten',flach:true,male:function(g){R(g,0,52,54,7,'rgba(0,0,0,.3)');[[5,6],[14,0],[23,9],[32,3],[41,8]].forEach(function(q,i){var x=q[0],y=q[1];R(g,x-1,y,5,48-y+6,O);R(g,x,y+1,3,46-y+6,['#8a6338','#a98048','#76562f','#b08a55','#8a6338'][i]);R(g,x,y+1,1,46-y+6,'#c79a5c');if(i!==1&&i!==3){R(g,x-4,38,11,3,O);R(g,x-3,38,9,2,'#6b4a28')}if(i===1){R(g,x-2,0,7,8,O);R(g,x-1,1,5,6,'#b9a472');R(g,x-1,3,5,1,'#7d3a2c')}if(i===3){R(g,x-3,2,9,12,O);R(g,x-2,3,7,10,'#76562f');R(g,x-2,3,7,2,'#a98048')}});
  R(g,47,10,6,48,O);R(g,48,11,4,46,'#6e4c2a');R(g,0,24,54,5,O);R(g,1,25,52,3,'#7a5630');R(g,1,25,52,1,'#a98048');R(g,0,48,54,6,O);R(g,1,49,52,4,'#7a5630');R(g,1,49,52,1,'#a98048')}});
 K.bild({id:'ug3a-brennholz',x:918,y:606,w:72,h:42,fy:643,fuss:{x:922,y:631,w:62,h:12},male:function(g){R(g,4,36,64,5,'rgba(0,0,0,.3)');for(var i=0;i<11;i++){var r=i<5?0:i<9?1:2,x=5+(i-(r?r===1?5:9:0))*12+r*6,y=32-r*7;R(g,x,y,20,7,O);R(g,x+1,y+1,18,5,['#8a6338','#76562f','#a98048','#6b4a28'][i&3]);R(g,x+1,y+1,18,1,'#c79a5c');R(g,x+(i&1?17:1),y+1,2,5,'#e0c08a');if(i%3===0)R(g,x+7,y-1,3,9,O),R(g,x+8,y,1,7,'#5e4426')}
  R(g,33,0,4,20,O);R(g,34,1,2,18,'#6e4c2a');Z.brett(g,9,2,52,13,23);Z.schrift(g,T('holz'),35,4,9,'#24140a','center')}});K.gehkarte.setze({x:918-L4.RAND,y:626,w:72+2*L4.RAND,h:22},2);
 ['eimer','zahn','holz'].forEach(function(k){var t=T('ort.'+k),r=k==='eimer'?{x:EIMER[0]-22,y:EIMER[1]-48,w:44,h:52}:k==='zahn'?{x:592,y:350,w:108,h:44}:{x:918,y:604,w:72,h:42};K.ort({id:'ug3a-'+k,name:t.name,sub:t.sub,platzhalter:false,rect:r,tuer:{x:r.x+r.w/2,y:r.y+r.h+20},anker:{x:r.x+r.w/2,y:r.y}})});
 DI={ta:ta,ei:ei,za:za}}
var DI=null,SAND=[];
// Sandalen: fliegen vom Fuß, wenn sich einer setzt, rutschen und bleiben liegen, bis er sie wieder anzieht (je Paar eine)
function sandale(K,p){var s={an:false,x:0,y:0,h:0,vx:0,vh:0};s.l=K.leben({id:'ug3a-sandale-'+p.n,rect:{x:-99,y:-99,w:0,h:0},fps:30,ebene:'sortiert',fy:p.y-6,male:function(g){if(!s.an)return;var x=Math.round(s.x),y=Math.round(s.y-s.h);if(s.h>1&&((uhr*12|0)&1)){R(g,x-2,y-6,4,9,O);R(g,x-1,y-5,2,7,'#8a5a30')}else{R(g,x-5,y-2,11,4,O);R(g,x-4,y-1,9,2,'#8a5a30');R(g,x-1,y-4,2,3,'#a8703e');R(g,x+2,y-3,1,2,'#a8703e')}}});
 s.los=function(x,y,ri){s.an=true;s.x=x;s.y=y;s.h=8;s.vx=ri*(52+zf()*30);s.vh=85;s.l.fy=y;s.l.fps=30};s.zu=function(){s.an=false;var r=s.l.rect;r.x=r.y=-99;r.w=r.h=0};
 s.takt=function(dt){if(!s.an||!s.vx)return;s.h+=s.vh*dt;s.vh-=330*dt;if(s.h<=0){s.h=0;s.vh=0;s.vx-=s.vx*4*dt;if(Math.abs(s.vx)<4){s.vx=0;s.l.fps=1}}s.x+=s.vx*dt;var r=s.l.rect;r.x=s.x-8;r.y=s.y-s.h-8;r.w=16;r.h=13};return s}

function inGrube(m,e,sofort){var p=e.platz;m.puppe=null;m.kopfweg=false;
 if(e.zuschauer||p>=16){var q=GAESTE[(p-16)&7];m.aufgabe='gast';m.platz=q;m.links=false;m.paar=null;var d=function(){m.z='da';m.x=q[0];m.y=q[1]};if(sofort){m.weg=null;d()}else{m.z='weg';geh(m,q[0],q[1]+(q[2]?5:0),d)}return}
 var c=PA[p>>1],s=p&1;m.aufgabe='kampf';m.paar=c;m.links=!!s;c.m[s]=m;var x=c.x+(s?30:-30),y=c.y+s*.2;if(sofort){m.weg=null;m.x=x;m.y=y;m.z='da'}else{m.z='weg';geh(m,x,y,function(){m.z='da'})}}
function ruhe(c){c.z='lauern';c.warte=.3+zf()*1.1;c.an=0;c.serie=0}
function kampf(c,dt){var a=c.m[0],b=c.m[1],i;c.s.takt(dt);for(i=0;i<2;i++){var m=c.m[i];if(!m||m.z!=='da')continue;schlagbild(m,i===1);if(c.z==='warten'||!c.m[1-i]||c.m[1-i].z!=='da'){m.dz=m.sz=0;m.dx*=.8;m.sitz*=.8;m.x+=(c.x+(i?30:-30)-m.x)*Math.min(1,dt*6);if(m.st)hieb(m,((uhr*1.4+m.id)|0)&1?11:0);else stand(m,8,i);zeig(m)}}
 if(!a||!b||a.z!=='da'||b.z!=='da'){if(c.z!=='warten'){c.z='warten';c.s.zu()}return}if(!a.st||!b.st)return;if(c.z==='warten'){a.herz=b.herz=0;a.stern=b.stern=0;ruhe(c)}
 c.zeit+=dt;var D0=Math.max(50,Math.min(84,Math.max(a.st._r,b.st._r)+5));c.D+=(D0-c.D)*Math.min(1,dt*5);      // Abstand nach der längeren Waffe
 var mx=c.x+Math.sin(c.zeit*.45+c.n)*4,my=Math.sin(c.zeit*.6+c.n*2)*1.6;a.x=mx-c.D/2;b.x=mx+c.D/2;a.y=c.y+my;b.y=c.y-my;
 var an=c.m[c.an],ab=c.m[1-c.an],grund=function(m,k){hieb(m,(((uhr*1.6+k*.7)|0)&1)?11:0)};
 if(c.z==='lauern'){grund(a,a.id%7);grund(b,b.id%7+1);a.dz=b.dz=0;a.sz=b.sz=0;a.vor=b.vor=0;c.warte-=dt;if(c.warte<=0){c.an=c.gleich!=null?c.gleich:zf()<.5?0:1;c.gleich=null;c.serie=1+(zf()*3|0);angriff(c)}}
 else if(c.z==='angriff'){var e=KE.schlagfolge(an.l,dt),k=an.l.col,r=an.st._r,ziel=c.D-8-r+(c.art===0?-5:c.art===1?3:5);hieb(an,k);an.vor=4;ab.vor=0;an.dz=k<2?0:k<5?-4:k<8?ziel:k<9?ziel*.6:0;
  var N46=ab.st.fs46&&ab.st.mehr,w46=N46&&(c.art===0?N46.block:c.art===1?N46.duck:N46.getroffen);      // FS46: wer einsteckt, blockt oder abtaucht, hat dafür eigene Bilder
  if(N46){hieb(ab,k<6?0:k<9||c.art===1&&k<10?w46[k<7?0:1]:k<11?11:0);ab.sz=0;ab.dz=k<6||k>10?0:c.art===0?-3:c.art===1?-2:-7}
  else if(c.art===0){hieb(ab,k<4?0:k<8?10:k<10?9:11);ab.dz=k===6||k===7?-4:0;ab.sz=k>=5&&k<8?.18:0}      // Parade: Waffe hoch
  else if(c.art===1){hieb(ab,k<4?11:0);ab.dz=k>=4&&k<9?-14:0;ab.sz=k>=4&&k<8?.42:0}      // ausweichen
  else if(k>=6){hieb(ab,k<9?7:11);ab.dz=k<9?-8:-3;ab.sz=k<9?.28:0}else{hieb(ab,0);ab.dz=0}
  if(e==='treffer'){var sx=an.x+(c.an?-1:1)*(r+ziel-3),ri=c.an?-1:1,o={bereich:'pit',x:sx,y:c.y-34,boden:c.y+5,n:2,richtung:ri,staerke:.6};
   if(c.art===0){o.art='splitter';o.n=KE.teile.zahl()>30?1:3;teile.wirf(o);c.klirr=.09}else if(c.art===1){o.art='staub';o.x=ab.x;o.y=c.y-1;o.richtung=ri;teile.wirf(o)}
   else{ab.herz++;o.art='staub';o.n=1;teile.wirf(o);o.art='splitter';o.n=1;teile.wirf(o);o.art='staub';o.n=2;o.x=ab.x;o.y=c.y-1;teile.wirf(o);c.zahl++;if(ab.herz>=3)c.ko=true}}
  if(e==='ende'){if(c.ko){c.ko=false;c.z='sitzt';c.warte=2.8+zf()*2.2;ab.sz=1;ab.stern=1;c.s.los(ab.x+(c.an?4:-4),c.y-3,c.an?-1:1);teile.wirf({bereich:'pit',art:'staub',x:ab.x,y:c.y-1,boden:c.y,n:4});var zahn=zf()<.45&&DI.za.wirf(ab.x,c.y-38);if(zahn)sage(ab,'zahn');else if(zf()<.6)sage(ab,'ko');else sage(an,'sieg');GEJOHLE=1.6}
   else if(--c.serie>0&&c.art!==1)angriff(c);else{if(c.art===0&&zf()<.55)c.gleich=1-c.an;ruhe(c);if(c.gleich!=null)c.warte=.05}}}
 else if(c.z==='sitzt'){c.warte-=dt;hieb(ab,ab.sitz>.7?11:7);ab.sand=true;      // sitzt im Sand, das Holzschwert noch in der Hand
  ab.dz=-6;ab.vor=0;an.vor=.5;an.dz=0;if(c.warte>.7){hieb(an,(uhr*3|0)&1?10:1);an.hoch=Math.round(Math.abs(Math.sin(uhr*6.5))*4);ab.sz=1}else{an.hoch=0;grund(an,1);ab.sz=0;ab.stern=0;hieb(ab,11);c.s.zu()}if(c.warte<=0){a.herz=b.herz=0;an.hoch=0;ruhe(c)}}
 if(c.klirr>0)c.klirr-=dt;
 for(i=0;i<2;i++){m=c.m[i];m.dx+=(m.dz-m.dx)*Math.min(1,dt*(m===an&&c.z==='angriff'?26:15));m.sitz+=(m.sz-m.sitz)*Math.min(1,dt*(m.sz>.9?8:12));zeig(m);if(c.klirr>0)m.f.x+=i?1:-1}}
function angriff(c){var r=zf();c.art=r<.4?0:r<.62?1:2;c.z='angriff';var m=c.m[c.an];m.vor=4;c.m[1-c.an].vor=0;m.l.tempo=.98+zf()*.36;KE.schlag(m.l)}
var GEJOHLE=0;
function schaut(m,dt){var q=m.platz,h=Math.floor(uhr/1.9+m.spruch*7),ruf=GEJOHLE>0&&hs(m.id,h,393)<.75;if(q[2]&&!ruf){stand(m,9,hs(m.id,h,394)<.5?0:1);var b=m.f.b;m.hoch=Math.max(0,20-(b&&b.sitz||10));m.y=q[1]}else{var c=hs(m.id,h,395);stand(m,ruf?8:c<.35?10:c<.6?11:8,m.x>784?1:0);m.y=q[1]+(q[2]?5:0);m.hoch=ruf?Math.round(Math.abs(Math.sin(uhr*8+m.id))*4):0}m.dx=0;m.vor=0;zeig(m);if(ruf&&zf()<.004)sage(m,'gastruf')}

// ══════ Anmelden ══════
function zuteilen(K,alle,sofort,vorher){var da={},k,i,bahn={};(vorher&&vorher.range||[]).forEach(function(e){bahn[e.id]=1});
 (alle.dummies||[]).forEach(function(e){da[e.id]=['dummies',e]});(alle.pit||[]).forEach(function(e){da[e.id]=['pit',e]});
 for(k in M){var m=M[k],d=da[k];if(d&&m.sicht&&m.auf===d[0]+d[1].platz)continue;if(m.puppe&&m.puppe.ueb===m){m.puppe.ueb=null;kopfZurueck(m.puppe)}loesen(m);for(i=0;i<PA.length;i++){if(PA[i].m[0]===m)PA[i].m[0]=null;if(PA[i].m[1]===m)PA[i].m[1]=null}m.auf=null;m.stern=0;m.hoch=0;m.sz=m.sitz=0;
  if(!d&&m.z!=='raus'){m.aufgabe=null;if(sofort||!m.sicht){park(m);m.z='fort'}else{m.z='raus';geh(m,P_TREPPE[0],P_TREPPE[1],(function(m){return function(){park(m);m.z='fort'}})(m))}}}
 for(k in da){d=da[k];m=mann(d[1]);var schl=d[0]+d[1].platz;if(m.auf===schl)continue;m.auf=schl;if(!sofort&&!m.sicht){m.x=P_TREPPE[0];m.y=P_TREPPE[1]-hs(+k,5,396)*8;m.spaet=hs(+k,6,397)*2.4+(bahn[k]?6:0)}if(d[0]==='dummies')anPuppe(m,d[1].platz,sofort);else inGrube(m,d[1],sofort);m.sicht=true}}
var letzt=-1;
function leuteTakt(dt,t){if(t===letzt)return;letzt=t;uhr=t;FPS=KK.kamera().z<.62?15:30;      // von weitem schwingen die Puppen mit halber Bildrate
 if(redePause>0)redePause-=dt;if(GEJOHLE>0)GEJOHLE-=dt;
 for(var k in M){var m=M[k];if(m.weg){if(m.spaet>0){m.spaet-=dt;continue}laufe(m,dt)}}}
KE.bereich({id:'dummies',plaetze:PUPPEN.map(function(p){return[p[0]-50,p[1]+1,0]}),uebung:'hauen',geraete:[],grund:grundPuppen,
 male:function(K){KK=K;M={};PA=[];letzt=-1;redePause=3;GEJOHLE=0;var o=Object.create(K);o.bild=function(b){if(b.id==='ug1-strichliste'){b.x=368;b.y=34}else b.y=78;return K.bild(b)};ZL=Z.strichliste(o);Z.regal(o);PU=this.geraete=PUPPEN.map(function(q,i){return puppe(K,i)});
  // Antippen: Figuren haben breite Zeichenkästen (Waffen), getroffen wird nur, wer wirklich unter dem Finger steht
  var alt=K.treffer;K.treffer=function(x,y){var best=null;for(var k in M){var f=M[k].f;if(f.aus||Math.abs(x-f.x)>13||y<f.yy-56||y>f.yy+5)continue;if(!best||f.fy>best.fy)best=f}return best?{figur:{id:best.id,tippen:best.antippen}}:alt(x,y)}},
 leute:function(K,l,o){if(o&&o.alle)this.offen=o.alle},wechsel:function(K,l,o){zuteilen(K,o.alle,o.sofort,o.vorher)},
 takt:function(dt,t){leuteTakt(dt,t);for(var i=0;i<PU.length;i++){var P=PU[i],m=P.ueb;P.takt(dt);if(m&&!m.weg&&m.an)uebe(m,dt)}}});
KE.bereich({id:'pit',plaetze:PAARE.reduce(function(a,p){a.push([p[0]-30,p[1],0],[p[0]+30,p[1],1]);return a},[]).concat(GAESTE.map(function(q){return[q[0],q[1],0]})),uebung:'hauen',geraete:[],
 male:function(K){grubeDinge(K);PA=PAARE.map(function(p,n){var c={n:n,x:p[0],y:p[1],m:[null,null],z:'warten',D:60,zeit:n*3.1,an:0,art:0,serie:0,warte:0,zahl:0,gleich:null,klirr:0};c.s=sandale(K,c);return c})},
 leute:function(K,l,o){if(o&&o.alle)zuteilen(K,o.alle,true)},      // dummies ist da schon gezeichnet (Reihenfolge der Anmeldung)
 takt:function(dt,t){leuteTakt(dt,t);DI.ta.takt(dt);DI.ei.takt(dt);DI.za.takt(dt);for(var i=0;i<PA.length;i++)kampf(PA[i],dt);for(var k in M){var m=M[k];if(m.aufgabe==='gast'&&!m.weg&&m.sicht)schaut(m,dt)}}});
if(root.addEventListener)root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{},r=d.karte==='keller'&&/^ug3a-ort-(\d+)$/.exec(d.id||'');if(r)KE.treffer({bereich:'dummies',platz:+r[1],staerke:.35,richtung:1})});

root.L4KGRUBE={PUPPEN:PUPPEN,PAARE:PAARE,GAESTE:GAESTE,puppen:function(){return PU},paare:function(){return PA},leute:function(){return M},dinge:function(){return DI},pfad:pfad,reichweite:reichweite,
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-keller-grube-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('UG3a texts:',e)})};
})(typeof self!=='undefined'?self:this);
