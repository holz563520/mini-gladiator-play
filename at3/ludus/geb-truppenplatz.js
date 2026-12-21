// WAS DIE DATEI TUT: Das neue Haus Troop Yard (GEBAEUDE_FAHRPLAN.md, Schritt GB11): das Hauptquartier der schlechten Pläne. Offener Platz ohne Tür und ohne Innenraum.
// · Hausbild (Fußlinie 1028 wie die alten Feldzeichen): unterer Teil des Turms aus erbeuteten Schilden (Leiter, Stützspeer, Tafel), dazu zwei Feldzeichen: das mittlere fast nur Flicken und mit
//   den drei Tafeln LESSONS, das rechte hängt verkehrt herum unter der leeren Tafel VICTORIES. Der Turm steht auf dem Platz des linken Feldzeichens, dessen Fahne er oben trägt.
// · bilder: gb11-tisch (Kartentisch, Fußlinie 1118) und gb11-schild (Wegweiser, Fußlinie 1146), wie die alten Teile, damit Figuren hinter und vor ihnen richtig stehen.
// · Groß (auch in der Übersicht): der obere Turm (Tellerstapel aus Schilden, Ausguck mit Speergeländer, Mast mit Fahne) wackelt, alle 23 s schwankt er heftig, dann staubt es, ein Schild
//   rutscht herunter, rollt weg und wird später am Seil wieder hochgezogen. Klein: Holzfiguren auf der Karte fallen nacheinander um, die letzte wehrt sich · Fernrohr dreht sich zum Medicus ·
//   PLAN B fliegt weg und kommt zurück · Dolch zittert, wenn die Figuren fallen · Feldzeichen wehen · Helm pendelt an der Leiter. Nachts brennen Laterne und Kerze.
// · Texte sprache/geb-truppenplatz-en.json. Nichts im Spielstand, kein Spielzufall. Sperrflächen, Wege und Aufstellungsplätze bleiben die alten. Notausschalter ?gb11=0.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4,Z=G&&G.werk;if(!G||!Z)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,schatten=Z.schatten,shade=Z.shade,hs=Z.hs,O='#1f1710',TAU=Math.PI*2;
var M={x:590,y:770,w:312,h:266,fy:1028,fuss:{x:622,y:1010,w:274,h:18}};
var TM={x:700,y:1032,w:192,h:90,fy:1118,fuss:{x:706,y:1094,w:182,h:24}};
var SM={x:612,y:1040,w:108,h:110,fy:1146,fuss:{x:618,y:1138,w:96,h:8}};
var OB={x:584,y:772,w:136,h:176},J=944;          // oberer Turm (groß, wackelt); unterhalb J steht er fest
var BR=['#c9a24a','#8a6a2e','#f1d68a'],STAHL=['#a7b0b4','#5d6a70','#e4ecee'],HOLZ='#7a5836',PERG='#e2d2a8',TINTE='#3a2818',ROT='#a02a1c';
var X1=762,X2=856;                                  // die beiden freistehenden Feldzeichen (alte Stellen)

// ── kleine Hilfen ──
function tafel(g,cx,y,Zl,F,c,s){var w=0;Zl.forEach(function(z){w=Math.max(w,kleinB(z))});w+=8;brett(g,Math.round(cx-w/2),y,w,Zl.length*7+3,c,s);Zl.forEach(function(z,i){klein(g,z,cx,y+2+i*7,F[i]||TINTE)});return w}
function zettel(g,cx,y,Zl,F,f){var w=0;Zl.forEach(function(z){w=Math.max(w,kleinB(z))});w+=6;var x=Math.round(cx-w/2),h=Zl.length*7+2;R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,f||PERG);R(g,x,y,w,1,'#f8efd2');
 R(g,x+w-3,y+h-3,3,3,'#b9a878');Zl.forEach(function(z,i){klein(g,z,cx,y+2+i*7,F[i]||TINTE)});R(g,cx-1,y-1,2,2,'#8a2a1e');return w}
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function form(g,cx,y0,h,wf,c,o){var i,w;if(o)for(i=-1;i<=h;i++){w=wf(Math.max(0,Math.min(h-1,i))/h)+1;R(g,Math.round(cx-w),y0+i,Math.round(2*w),1,O)}for(i=0;i<h;i++){w=wf(i/h);R(g,Math.round(cx-w),y0+i,Math.round(2*w),1,typeof c==='function'?c(i/h):c)}}
function beulen(g,x,y,w,h,c,s,n){for(var k=0;k<n;k++){var a=x+2+hs(s+k*1.3)*(w-4),b=y+2+hs(s*3.1+k)*(h-4);R(g,a,b,1,1,shade(c,.5));R(g,a+1,b,1,1,shade(c,1.3))}}
function speer(g,x0,y0,x1,y1,kopf){linie(g,x0,y0,x1,y1,O,3);linie(g,x0+.5,y0+.5,x1+.5,y1+.5,'#8a6a44',1);if(kopf){var a=Math.atan2(y1-y0,x1-x0),ux=Math.cos(a),uy=Math.sin(a);
 for(var i=0;i<7;i++){var b=(7-i)*.45;R(g,x1+ux*i-b-1,y1+uy*i-1,b*2+3,2,O)}for(i=0;i<6;i++){var b2=(6-i)*.4;R(g,x1+ux*i-b2,y1+uy*i,b2*2+1,1,i<2?STAHL[1]:STAHL[0])}}}

// ── Schilde, alle erbeutet ──
function scutum(g,x,y,w,h,c,s,o){o=o||{};R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c);R(g,x,y,2,h,shade(c,1.22));R(g,x+w-3,y,3,h,shade(c,.72));R(g,x,y,w,1,shade(c,1.3));
 R(g,x+1,y+1,w-2,1,BR[1]);R(g,x+1,y+h-2,w-2,1,BR[1]);var cx=Math.round(x+w/2),cy=Math.round(y+h/2),q=w>h;
 if(q){R(g,x+2,cy-1,w-4,2,shade(c,.78))}else R(g,cx-1,y+2,2,h-4,shade(c,.78));
 var E=o.em||BR[0];if(q){linie(g,cx-4,cy-2,x+3,y+2,E);linie(g,cx+4,cy-2,x+w-4,y+2,E);linie(g,cx-4,cy+2,x+3,y+h-3,E);linie(g,cx+4,cy+2,x+w-4,y+h-3,E)}
 else{linie(g,cx-2,cy-4,x+3,y+3,E);linie(g,cx+2,cy-4,x+w-4,y+3,E);linie(g,cx-2,cy+4,x+3,y+h-4,E);linie(g,cx+2,cy+4,x+w-4,y+h-4,E);linie(g,cx-3,cy-1,x+2,cy-6,E);linie(g,cx+3,cy-1,x+w-3,cy-6,E)}
 oval(g,cx,cy,3,3,O);oval(g,cx,cy,2,2,BR[0]);R(g,cx-1,cy-1,1,1,BR[2]);beulen(g,x,y,w,h,c,s,4);
 if(o.kerbe){R(g,x+w-4,y-1,5,3,O);R(g,x+w-3,y-1,3,1,O)}if(o.loch)oval(g,x+o.loch[0],y+o.loch[1],1,1,'#100b08')}
function rund(g,cx,cy,r,c,s,em){oval(g,cx,cy,r+1,r+1,O);oval(g,cx,cy,r,r,BR[1]);oval(g,cx,cy,r-1.5,r-1.5,c);al(g,.35,function(){oval(g,cx-r*.3,cy-r*.35,r*.45,r*.3,'#ffffff')});
 var i,E=shade(c,em===1?.6:1.6);if(em===0)for(i=0;i<8;i++){var a=i*TAU/8+s;linie(g,cx+Math.cos(a)*3,cy+Math.sin(a)*3,cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2),E)}
 else if(em===1){oval(g,cx,cy,r*.62,r*.62,E);oval(g,cx,cy,r*.62-1,r*.62-1,c)}
 else if(em===2){oval(g,cx,cy,r*.6,r*.36,'#efe6cc');oval(g,cx,cy,r*.24,r*.3,'#2a1c12');R(g,cx-1,cy-1,1,1,'#ffffff')}
 else for(i=0;i<10;i++){var b=i*.9+s,rr=2+i*.75;R(g,cx+Math.cos(b)*rr,cy+Math.sin(b)*rr,1,1,E)}
 if(em!==2){oval(g,cx,cy,2.5,2.5,O);oval(g,cx,cy,1.5,1.5,BR[0])}beulen(g,cx-r,cy-r,2*r,2*r,c,s,3)}
function kante(g,cx,y,w,c){oval(g,cx,y+1,w/2+1,3,O);oval(g,cx,y+1,w/2,2,c);R(g,cx-w/2+2,y,w-4,1,shade(c,1.35));R(g,cx-w/2+1,y+2,w-2,1,shade(c,.62));R(g,cx-w/2,y+1,1,1,BR[0]);R(g,cx+w/2-1,y+1,1,1,BR[0])}
function hexa(g,cx,y0,w,h,c,s){form(g,cx,y0,h,function(q){return w/2*(q<.25?.55+1.8*q:q>.75?.55+1.8*(1-q):1)},function(q){return q<.1?shade(c,1.25):c},true);
 R(g,cx-1,y0+2,2,h-4,shade(c,.7));oval(g,cx,y0+h/2,2.5,2.5,O);oval(g,cx,y0+h/2,1.5,1.5,BR[0]);linie(g,cx-w/2+3,y0+h/2,cx+w/2-3,y0+h/2,shade(c,1.5));beulen(g,cx-w/2,y0,w,h,c,s,3)}
function kite(g,cx,y0,w,h,c,s){form(g,cx,y0,h,function(q){return w/2*(q<.3?Math.sqrt(q/.3):(1-q)/.7)},function(q){return q<.08?shade(c,1.3):c},true);
 form(g,cx,y0+4,h-9,function(q){return(q<.3?Math.sqrt(q/.3):(1-q)/.7)*2},BR[0],false);beulen(g,cx-w/2,y0,w,h,c,s,3)}
function ovalS(g,cx,cy,rx,ry,c,s){oval(g,cx,cy,rx+1,ry+1,O);oval(g,cx,cy,rx,ry,c);oval(g,cx-2,cy-3,rx*.5,ry*.35,shade(c,1.18));R(g,cx-1,cy-ry+1,2,2*ry-2,shade(c,.75));oval(g,cx,cy,3,2.5,O);oval(g,cx,cy,2,1.5,BR[0]);beulen(g,cx-rx,cy-ry,2*rx,2*ry,c,s,3)}
function pfeil(g,x,y,a,l,f){var ux=Math.cos(a),uy=Math.sin(a);linie(g,x,y,x+ux*l,y+uy*l,O,2);linie(g,x,y,x+ux*l,y+uy*l,'#cdb07a');R(g,x+ux*l-1,y+uy*l-1,3,3,f);R(g,x+ux*(l-2)-1,y+uy*(l-2),3,2,shade(f,.8))}
function seilQuer(g,x0,x1,y){for(var x=x0;x<=x1;x++){R(g,x,y-1+((x>>1)&1),1,2,'#5d4a2a');if(!(x&1))R(g,x,y,1,1,'#cdb27a')}}

// ══════ Unterer Turm (fest) ══════
var TURM=[
 function(g){schatten(g,666,1029,26,4,.32);[[642,1001,22,27,'#a8322a',1,{kerbe:1}],[665,1003,22,25,'#3d5f9a',3,{em:'#e8d9a8',loch:[5,19]}]].forEach(function(p){scutum(g,p[0],p[1],p[2],p[3],p[4],p[5],p[6])})},
 function(g){rund(g,653,990,10,'#4f7a3a',.3,0);rund(g,675,991,9,'#6a3a5a',0,2);seilQuer(g,641,688,1001)},
 function(g){scutum(g,639,967,31,14,'#2f6a6a',4,{em:'#d8c27a'});scutum(g,669,969,21,13,'#c08a2a',5,{kerbe:1});seilQuer(g,640,690,981);
  linie(g,654,965,654,982,'#5d4a2a',2);linie(g,679,967,679,983,'#5d4a2a',2)},
 function(g){hexa(g,643,943,20,21,'#6a3f78',6);ovalS(g,660,952,10,11,'#c9932e',7);kite(g,681,942,17,23,'#b8473a',8);seilQuer(g,630,690,963)},
 function(g){speer(g,694,975,640,990,false);R(g,694,973,3,3,O);R(g,637,988,6,4,O);R(g,638,989,4,2,STAHL[0]);          // Speer quer durch die Schilde
  pfeil(g,648,1008,-2.2,8,'#e8b43a');pfeil(g,684,974,-.5,6,'#d8402f');pfeil(g,661,946,-1.9,8,'#f0e6cc');pfeil(g,656,985,-2.6,6,'#6fae5a')},
 function(g,H){var i,l0=[645,1028,640,946],l1=[654,1028,649,946];[l0,l1].forEach(function(l){linie(g,l[0],l[1],l[2],l[3],O,3);linie(g,l[0]+.5,l[1],l[2]+.5,l[3],'#8c6740',1)});   // Leiter, oben fehlen Sprossen
  for(i=0;i<11;i++){var y=1022-i*7.5,f=(1028-y)/82,a=645-5*f,b=654-5*f;if(i<8){R(g,a,y-1,b-a+2,3,O);R(g,a+1,y,b-a,1,'#a8824e')}else{R(g,a,y-1,3,3,O);R(g,a+1,y,2,1,'#a8824e')}}},
 function(g,H){tafel(g,666,1012,[H.t('beute1'),H.t('beute2')],[TINTE,ROT],'#d6c49a',31)}
];

// ══════ Feldzeichen ══════
var FLICK=['#9e2b22','#7a2a20','#b8473a','#6a3a5a','#3d5f9a','#8a6a3a','#5a6a3a','#c9932e'];
function fahne(g,cx,ph,art){var x0=cx-13,j,i,L=[];for(j=0;j<26;j++)L.push(24+Math.round(2*Math.sin(j*.45+ph)+(art===2?(j>13?1:0):0)));
 for(j=0;j<26;j++)R(g,x0+j,913,1,L[j]+2,O);R(g,x0-1,914,1,L[0],O);R(g,x0+26,914,1,L[25],O);
 for(j=0;j<26;j++){var sh=.84+.22*Math.sin(j*.5+ph*1.3);for(i=0;i<L[j];i++){var y=914+i,c;
   if(art===1){c=FLICK[(hs(Math.floor(j/7)*7.3+Math.floor((i+(j>12?3:0))/8)*3.1)*FLICK.length)|0];if(j%7===0&&i%2===0||(i+(j>12?3:0))%8===0&&j%2===0)c='#e9dcb6'}
   else{c='#9e2b22';if(i<3)c='#c9a24a'}
   if(art!==2&&i>=L[j]-3)c=j%3===0?null:'#c9a24a';if(art===2&&i>=L[j]-2)c=shade('#9e2b22',.8);
   if(c)R(g,x0+j,y,1,1,shade(c,sh))}}
 if(art===2){var mx=cx,my=934,k,a;for(k=0;k<9;k++){a=Math.PI*(.15+.7*k/8);R(g,mx+Math.cos(a)*7-1,my-Math.sin(a)*7-1,4,4,O)}
  for(k=0;k<9;k++){a=Math.PI*(.15+.7*k/8);R(g,mx+Math.cos(a)*7,my-Math.sin(a)*7,2,2,'#c9a24a');if(k%2)R(g,mx+Math.cos(a)*7+(k<4?2:-1),my-Math.sin(a)*7+2,2,1,'#e8c86a')}}   // Kranz verkehrt: ein Mund nach unten
 if(art===1){R(g,cx+4,924,7,6,O);R(g,cx+5,925,5,4,'#e9dcb6');R(g,cx+6,926,3,1,'#9e2b22')}}
function stange(g,x){R(g,x-2,893,5,135,O);R(g,x-1,894,3,134,'#6e5434');R(g,x-1,894,1,134,'#8a6a44');for(var y=900;y<1024;y+=11)R(g,x,y,1,2,'#5a4026');
 R(g,x-7,1022,14,7,O);R(g,x-6,1023,12,5,'#8a8572');R(g,x-6,1023,12,1,'#aaa592');R(g,x-16,910,32,5,O);R(g,x-15,911,30,3,'#7a5a2a');R(g,x-15,911,30,1,'#9a7a4a')}
var ZEICHEN=[
 function(g){schatten(g,X1,1027,10,3,.3);schatten(g,X2,1027,10,3,.3);stange(g,X1);stange(g,X2)},
 function(g){var x=X1;oval(g,x,898,8,8,O);oval(g,x,898,7,7,'#5f8a3a');oval(g,x,898,4,4,O);for(var k=0;k<10;k++){var a=k*TAU/10;R(g,x+Math.cos(a)*6-1,898+Math.sin(a)*6-1,2,2,k%2?'#8aa852':'#c9a24a')}  // Kranz
  x=X2;R(g,x-5,883,11,12,O);R(g,x-4,884,9,10,BR[0]);for(var f=0;f<4;f++){R(g,x-5+f*3,876,3,9,O);R(g,x-4+f*3,877,1,7,BR[0])}R(g,x+5,887,4,6,O);R(g,x+5,888,2,4,BR[0]);R(g,x-3,885,1,8,BR[2])},
 function(g){fahne(g,X1,0,1)},function(g){fahne(g,X2,0,2)},
 function(g,H){var x=X1;tafel(g,x,944,[H.t('lehren')],['#f1d68a'],'#5a3a22',41);
  [[H.t('lehre1'),954],[H.t('lehre2'),963],[H.t('lehre3'),972]].forEach(function(p,i){linie(g,x,p[1]-1,x+(i-1)*2,p[1],'#cdb27a');var w=kleinB(p[0])+6,xx=Math.round(x+(i-1)*2-w/2);R(g,xx-1,p[1]-1,w+2,9,O);R(g,xx,p[1],w,7,i===1?'#e9d3a0':'#e2d2a8');klein(g,p[0],x+(i-1)*2,p[1]+1,i===1?ROT:TINTE)});
  zettel(g,x,994,[H.t('original1'),H.t('original2')],[TINTE,ROT],'#d8c8a0')},
 function(g,H){var x=X2;tafel(g,x,944,[H.t('siege')],['#f1d68a'],'#5a3a22',43);
  [x-8,x+8].forEach(function(h){R(g,h-1,953,3,4,O);R(g,h,953,1,3,STAHL[0])});al(g,.6,function(){linie(g,x-8,956,x+8,956,'#e8e8e8');linie(g,x-8,956,x,968,'#e8e8e8');linie(g,x+8,956,x,968,'#e8e8e8');linie(g,x-4,962,x+4,962,'#e8e8e8')});   // leere Haken, Spinnennetz
  zettel(g,x,992,[H.t('wind1'),H.t('wind2')],[TINTE,ROT])}
];

// ══════ Oberer Turm (wird verschoben gezeichnet) ══════
var OBEN=[
 function(g){var P=['#a8322a','#3d5f9a','#c9932e','#4f7a3a','#6a3f78','#d9cfb4','#9e2b22','#2f6a6a'],D=[0,3,-2,4,-3,2,-1,1];for(var k=0;k<8;k++)kante(g,656+D[k],941-k*3.4,50-(k%3)*5+(k===3?6:0),P[k]);
  seilQuer(g,630,682,931)},
 function(g){rund(g,641,907,10,'#b98a3e',1.1,3);for(var x=657;x<678;x+=3){R(g,x-1,896,4,23,O);R(g,x,897,2,21,shade('#8c6740',.85+.3*hs(x)));R(g,x,897,1,21,'#a8824e')}
  R(g,656,901,22,2,O);R(g,656,913,22,2,O);R(g,657,901,20,1,STAHL[1]);R(g,657,913,20,1,STAHL[1]);klein(g,'?',667,905,'#efe6cc')},
 function(g){linie(g,690,944,712,940,O,3);linie(g,690,944,712,940,'#7a5a34');R(g,709,944,3,4,O);R(g,710,945,1,3,STAHL[0]);linie(g,612,898,634,918,O,3);linie(g,612,898,634,918,'#7a5a34');linie(g,702,898,680,918,O,3);linie(g,702,898,680,918,'#7a5a34');
  brett(g,602,889,98,5,HOLZ,51);brett(g,608,894,100,5,shade(HOLZ,.86),53);R(g,700,888,4,2,O)},
 function(g){[604,640,704].forEach(function(x,i){var t=846+(i%2)*3;R(g,x-1,t+6,3,890-t-6,O);R(g,x,t+7,1,890-t-7,'#8a6a44');for(var k=0;k<7;k++){var b=k*.5;R(g,x-b-1,t+k-1,2*b+3,2,O)}for(k=0;k<6;k++){b=k*.45;R(g,x-b,t+k,2*b+1,1,k<2?STAHL[2]:STAHL[0])}});
  R(g,602,863,106,3,O);R(g,603,864,104,1,'#9a7a4a');seilQuer(g,603,606,865);seilQuer(g,638,642,865);seilQuer(g,702,706,865)},
 function(g){R(g,663,796,5,94,O);R(g,664,797,3,92,'#6e5434');R(g,664,797,1,92,'#8a6a44');R(g,648,806,42,5,O);R(g,649,807,40,3,'#7a5a2a');
  for(var d=0;d<3;d++){oval(g,665,801-d*6,4,3,O);oval(g,665,801-d*6,3,2,BR[d?0:1])}R(g,660,780,11,4,O);R(g,661,781,9,2,BR[0]);R(g,659,777,3,4,O);R(g,669,777,3,4,O);R(g,660,778,1,2,BR[2]);R(g,670,778,1,2,BR[0]);
  for(var j=0;j<20;j++){var h=Math.max(1,6-j*.28|0);R(g,668+j,786+Math.round(Math.sin(j*.4)),1,h+1,O);if(h>1)R(g,668+j,787+Math.round(Math.sin(j*.4)),1,h-1,j%5<3?'#e9dcb6':'#9e2b22')}},
 function(g){var x0=652,j,i;for(j=0;j<26;j++){var L=21+Math.round(1.5*Math.sin(j*.5));R(g,x0+j,808,1,L+2,O)}for(j=0;j<26;j++){L=21+Math.round(1.5*Math.sin(j*.5));for(i=0;i<L;i++){var c=i>=L-3?(j%3?'#c9a24a':null):'#9e2b22';if(c)R(g,x0+j,809+i,1,1,shade(c,.86+.2*Math.sin(j*.5)))}}
  oval(g,665,820,6,6,O);oval(g,665,820,5,5,'#c9a24a');oval(g,665,820,3,3,'#9e2b22');R(g,654,812,5,4,'#d6b47a');R(g,654,812,5,1,O);R(g,673,825,4,5,'#3d5f9a')},
 function(g){linie(g,686,810,686,813,'#3a2a18');R(g,682,813,9,10,O);R(g,683,814,7,8,'#3a2e22');R(g,684,815,5,6,'#6e5426');R(g,685,814,3,1,'#5a4a3a');R(g,683,822,7,1,'#1a120c')},
 function(g){[[616,889],[628,889],[622,890]].forEach(function(p){linie(g,622,876,p[0],p[1],O,2)});linie(g,622,876,616,889,'#5a4026');linie(g,622,876,628,889,'#7a5a34')},
 function(g,H){tafel(g,624,928,[H.t('leiter1'),H.t('leiter2')],[TINTE,ROT],'#c9b48a',21);linie(g,630,928,640,921,'#cdb27a');tafel(g,673,867,[H.t('ausguck1'),H.t('ausguck2')],[TINTE,ROT],'#c9b48a',61);linie(g,606,899,600,902,'#cdb27a');linie(g,618,899,622,902,'#cdb27a');
  zettel(g,609,902,[H.t('medicus1'),H.t('medicus2')],[TINTE,ROT])}
];

// ══════ Kartentisch ══════
var TISCH=[
 function(g){schatten(g,790,1117,88,5,.3);[[718,1092,4,12],[856,1092,4,12]].forEach(function(b){R(g,b[0]-1,b[1],b[2]+2,b[3]+1,O);R(g,b[0],b[1],b[2],b[3],'#4a3420')});
  [[714,1100,5,18],[859,1100,5,18]].forEach(function(b){R(g,b[0]-1,b[1],b[2]+2,b[3]+1,O);R(g,b[0],b[1],b[2],b[3],'#5a4026');R(g,b[0],b[1],1,b[3],'#7a5a36')});R(g,719,1109,40,3,O);R(g,719,1110,40,1,'#5a4026')},
 function(g){R(g,709,1049,160,44,O);R(g,710,1050,158,42,HOLZ);R(g,710,1050,158,1,'#9a7a4a');for(var k=0;k<26;k++){var x=712+hs(k*2.3)*152,y=k%2?1051:1090;R(g,x,y,1,1,O);R(g,x+1,y+(k%2?1:-1),1,1,O)}   // Messerkerben
  brett(g,709,1092,160,8,'#6e5032',11,{ohneNagel:1})},
 function(g){R(g,717,1054,145,36,'#3a2818');for(var y=1055;y<1089;y++){var a=717+Math.round(hs(y*1.7)*1.6),b=861-Math.round(hs(y*2.3)*1.6);R(g,a,y,b-a,1,y<1057||y>1086?'#cdbb8e':PERG)}
  for(var k=0;k<7;k++){R(g,851+k,1055+k,9-k,1,O)}al(g,.5,function(){oval(g,722,1086,7,4,'#6a4a2a')})},
 function(g){for(var y=1055;y<1089;y++){var x=801+Math.round(Math.sin(y*.45)*2+(y-1055)*.12);R(g,x,y,3,1,'#4a7ab0');if(y%3===0)R(g,x+1,y,1,1,'#a8c8e8')}      // Fluss
  [[724,1058],[731,1061],[736,1057],[812,1086],[818,1084],[822,1087],[851,1059],[856,1062]].forEach(function(p){R(g,p[0],p[1],3,2,'#4f7a3a');R(g,p[0]+1,p[1]-1,1,1,'#6f9a4a')});
  oval(g,830,1062,8,4,'#8a3a4a');oval(g,830,1062,6,2.5,'#cfb698');R(g,828,1061,3,1,'#b89070');R(g,821,1064,2,2,'#8a3a4a')},                                                   // Weinring = Berg
 function(g){var c='#b8473a';[[792,1073,838,1077],[770,1080,836,1081]].forEach(function(l,i){for(var k=0;k<=20;k+=2){var u=k/20,u2=(k+1)/20;linie(g,l[0]+(l[2]-l[0])*u,l[1]+(l[3]-l[1])*u-Math.sin(u*Math.PI)*(i?3:5),l[0]+(l[2]-l[0])*u2,l[1]+(l[3]-l[1])*u2-Math.sin(u2*Math.PI)*(i?3:5),c)}});
  [[843,1075],[849,1073],[855,1076]].forEach(function(p){R(g,p[0]-1,p[1]-1,6,10,O);R(g,p[0],p[1],4,8,'#a8322a');R(g,p[0],p[1],1,8,'#d05a48')})},     // THEM: rote Klötze, stehen immer
 function(g,H){klein(g,H.t('fluss'),798-kleinB(H.t('fluss')),1059,'#4a6a90','left');klein(g,H.t('berg'),830,1067,'#7a3a3a');klein(g,H.t('sie'),849,1083,ROT);klein(g,H.t('wir'),724,1082,'#2a4a80','left')},
 function(g,H){klein(g,H.t('ideen'),715,1094,'#e8d6a8','left');var x=716+kleinB(H.t('ideen'))+5;linie(g,x,1093,x+2,1098,'#2a1c12');linie(g,x-2,1097,x+4,1094,'#2a1c12');
  for(var k=0;k<18;k++){var a=772+k*2+((k/5)|0)*3;if(k%5===4)linie(g,a-8,1097,a,1094,'#2a1c12');else linie(g,a,1094,a,1098,'#2a1c12')}
  zettel(g,829,1095,[H.t('planb1'),H.t('planb2')],[ROT,TINTE])},
 function(g){R(g,861,1046,5,8,O);R(g,862,1047,3,7,'#efe6cc');R(g,862,1047,1,7,'#ffffff');R(g,863,1046,1,2,'#2a1c12');R(g,860,1053,7,2,'#e0d6c0');R(g,865,1050,1,3,'#efe6cc')},      // Kerze (aus)
 function(g,H){var x=856,y=1098,w=24,h=20;brett(g,x,y,w,h,'#8c6740',71,{ohneNagel:1});R(g,x+1,y+6,w-2,1,'#5a4026');R(g,x+1,y+13,w-2,1,'#5a4026');klein(g,H.t('moral'),x+w/2,y+8,'#2a190c');
  R(g,x,y-3,w,4,O);R(g,x+1,y-2,w-2,2,'#1a120c');linie(g,x+w-4,y-2,x+w-2,y-14,O,3);linie(g,x+w-4,y-2,x+w-2,y-14,'#a8824e');al(g,.5,function(){linie(g,x+3,y-2,x+10,y+1,'#e8e8e8')})}
];

// ══════ Wegweiser ══════
var SCHILD=[
 function(g){schatten(g,668,1145,38,4,.28);[636,704].forEach(function(x,i){R(g,x-2,1046,6,100,O);R(g,x-1,1047,4,99,i?'#6e5434':'#7a5a38');R(g,x-1,1047,1,99,'#9a7a4a');R(g,x-4,1140,10,6,O);R(g,x-3,1141,8,4,'#8a8572')})},
 function(g,H){brett(g,616,1050,100,17,'#8a3a26',81);gross(g,H.t('name'),667,1053,2,'#2a110a');gross(g,H.t('name'),666,1052,2,'#f3e2b8');R(g,616,1049,6,3,O);R(g,710,1065,6,3,O)},
 function(g,H){var s=H.t('motto'),w=kleinB(s)+8;brett(g,Math.round(666-w/2),1070,w,9,'#c9b48a',83);klein(g,s,666,1072,TINTE)},
 function(g,H){var a=H.t('rueckzug1'),b=H.t('rueckzug2'),w=Math.max(kleinB(a),kleinB(b))+8;linie(g,638,1086,666-w/2+3,1094,'#cdb27a');linie(g,702,1086,666+w/2-3,1094,'#cdb27a');
  brett(g,Math.round(666-w/2),1094,w,17,'#d6c49a',85);klein(g,a,666,1096,TINTE);klein(g,b,666,1103,ROT);
  R(g,664,1111,5,18,O);R(g,665,1111,3,18,'#d6c49a');form(g,666.5,1127,10,function(q){return 6*(1-q)},'#d6c49a',true);al(g,.4,function(){oval(g,666,1139,5,2,'#2a1c12')})}   // Pfeil zeigt in den Boden
];

// ══════ Bewegung ══════
function schwank(t){var a=2.2*Math.sin(t*TAU/7.3)+.8*Math.sin(t*TAU/3.1+1),u=t%23;if(u<4)a+=5*Math.exp(-u*1.1)*Math.sin(u*4.2);return Math.max(-4,Math.min(4,Math.round(a)))}
function versatz(a,y){return y<J?Math.round(a*(J-y)/(J-OB.y)):0}
var PAWN=['..ooo..','.oHhHo.','.oHHHo.','..oHo..','.oBBBo.','.obBBo.','.obBBo.','.oBBBo.','oBBBBBo','oDDDDDo','ooooooo'];
var ANG=[-10,0,10,20,30,40,50,60,70,80,90];
function figurWinkel(i,u){var s,k;if(i<6){s=2+i*.5;var auf=12+(5-i)*.35;if(u<s||u>=auf+.25)return 0;if(u<s+.4){k=(u-s)/.4;return 90*k*k}if(u<s+.6)return 90-12*Math.sin((u-s-.4)/.2*Math.PI);if(u<auf)return 90;return 90*(1-(u-auf)/.25)}
 var KF=[[5,0],[5.35,38],[5.8,-8],[6.2,52],[6.7,-6],[7,8],[7.3,0]];if(u<=KF[0][0]||u>=KF[6][0])return 0;for(k=0;k<6;k++)if(u<KF[k+1][0]){var q=(u-KF[k][0])/(KF[k+1][0]-KF[k][0]);return KF[k][1]+(KF[k+1][1]-KF[k][1])*q}return 0}
function fernWinkel(t){var u=t%15,a=.35,b=Math.PI-.12;if(u<5)return a+.25*Math.sin(u*1.3);if(u<7){var q=(u-5)/2;q=q*q*(3-2*q);return a+.25*Math.sin(6.5)*(1-q)+(b-a)*q}if(u<14)return b+.06*Math.sin(u*2.1);var r=u-14;r=r*r*(3-2*r);return b*(1-r)+a*r}

function leben(H){var jobs=[],k,ob=H.blatt(OB.w*9,OB.h),roh=L4._leinwand(OB.w,OB.h);
 OBEN.forEach(function(f){H.bau(function(){var g=roh.getContext('2d');g.save();g.translate(-OB.x,-OB.y);f(g,H);g.restore()})});
 for(k=0;k<9;k++)(function(k){H.bau(function(){var g=ob.getContext('2d'),a=k-4;g.save();g.beginPath();g.rect(k*OB.w,0,OB.w,OB.h);g.clip();for(var y=0;y<OB.h;y++)g.drawImage(roh,0,y,OB.w,1,k*OB.w+versatz(a,OB.y+y),y,OB.w,1);g.restore()})})(k);
 var glut=H.blatt(36,36);H.bau(function(){var g=glut.getContext('2d');for(var r=17;r>2;r-=2)al(g,.07,function(){oval(g,18,18,r,r*.9,'#ffc65a')})});
 jobs.push(function(){roh.width=0;H.teil({id:'turm',gross:true,rang:0,fps:8,rect:{x:OB.x,y:OB.y,w:OB.w,h:OB.h},fy:M.fy+.02,male:function(g,t){var a=schwank(t);g.drawImage(ob,(a+4)*OB.w,0,OB.w,OB.h,OB.x,OB.y,OB.w,OB.h);
  if(H.nacht()){var d=versatz(a,817),f=(t*7|0)%3;g.drawImage(glut,668+d,799);R(g,684+d,816,5,5,'#ffd77a');R(g,685+d,815+(f===1?-1:0),3,4,'#fff2c0');R(g,686+d,817,1,2,'#ffffff')}}})});

 // Holzfiguren: nacheinander um, die letzte wehrt sich
 var fig=H.blatt(20*ANG.length,32);
 [0,1].forEach(function(r){H.bau(function(){var g=fig.getContext('2d'),C={o:O,H:r?'#7aa2dc':'#6f9ad8',h:'#cfe0f4',B:'#3f6fb4',b:'#6f9ad8',D:'#2a4a80'};
  ANG.forEach(function(a,n){var w=a*Math.PI/180,cs=Math.cos(-w),sn=Math.sin(-w);for(var sy=0;sy<16;sy++)for(var sx=0;sx<20;sx++){var vx=sx+.5-8,vy=sy+.5-14,px=vx*cs-vy*sn+7,py=vx*sn+vy*cs+11,mx=Math.floor(px),my=Math.floor(py);
   if(mx<0||my<0||mx>6||my>10)continue;var ch=PAWN[my][mx];if(ch==='.')continue;R(g,n*20+sx,r*16+sy,1,1,C[ch])}
   if(r){var vx2=-3.5,vy2=-11.5;R(g,n*20+8+vx2*Math.cos(w)-vy2*Math.sin(w)-1,r*16+14+vx2*Math.sin(w)+vy2*Math.cos(w)-1,2,2,'#e8c040')}})})});
 jobs.push(function(){H.teil({id:'figuren',rang:0,fps:15,fy:TM.fy+.03,rect:{x:722,y:1062,w:84,h:20},male:function(g,t){var u=t%18;for(var i=0;i<7;i++){var a=figurWinkel(i,u),n=Math.max(0,Math.min(10,Math.round((a+10)/10)));
  g.drawImage(fig,n*20,(i===6?16:0),20,16,726+i*9+7-8,1078-14,20,16)}}})});

 // Dolch, der die Karte festhält: zittert, wenn die Figuren auf den Tisch schlagen
 jobs.push(function(){H.teil({id:'dolch',rang:5,fps:20,fy:TM.fy+.04,rect:{x:713,y:1040,w:18,h:28},male:function(g,t){var w=(t%18)-4.9,o=w>0&&w<1.4?2.2*Math.sin(w*38)*Math.exp(-w*3.5):0;
  for(var y=1048;y<1066;y++){var d=Math.round(o*(1065-y)/17),x=721+d;R(g,x-1,y,y<1050?4:3,1,O);R(g,x,y,y<1050?2:1,1,y<1050?BR[0]:y<1057?(y%2?'#6e3a22':'#8a4a2a'):y===1057||y===1058?BR[1]:STAHL[y<1062?2:0])}
  var d2=Math.round(o*7/17);R(g,716+d2,1057,11,3,O);R(g,717+d2,1058,9,1,BR[0]);R(g,719,1065,5,1,'#2a1c12')}})});

 // PLAN B fliegt weg und kommt zurück
 var zet=H.blatt(26*5,14);H.bau(function(){var g=zet.getContext('2d'),s=H.t('zettel');
  R(g,0,3,26,9,O);R(g,1,4,24,7,'#efe6cc');klein(g,s,13,5,ROT);
  R(g,27,0,24,14,O);R(g,28,1,22,12,'#efe6cc');klein(g,s,39,2,ROT);for(var k=0;k<3;k++)R(g,30+k*2,9+k%2,12+k*2,1,'#8a7a5a');
  for(k=0;k<14;k++){var w=16-Math.abs(k-7)*.5;R(g,52+(26-w)/2|0,k,w|0,1,O);if(k&&k<13)R(g,53+(26-w)/2|0,k,(w-2)|0,1,k%4?'#e2d6b8':'#a8987a')}
  R(g,78+11,0,4,14,O);R(g,78+12,1,2,12,'#efe6cc');
  for(k=0;k<14;k++){w=16-Math.abs(k-7)*.5;R(g,104+(26-w)/2|0,k,w|0,1,O);if(k&&k<13)R(g,105+(26-w)/2|0,k,(w-2)|0,1,k%4?'#d8ccae':'#a8987a')}});
 jobs.push(function(){H.teil({id:'plan',rang:2,fps:15,fy:TM.fy+.05,rect:{x:712,y:968,w:104,h:104},male:function(g,t){var u=(t+7)%26;if(u>=4){g.drawImage(zet,0,0,26,14,728,1050,26,14);return}
  var p=u/4,x=741+40*Math.sin(Math.PI*p)-16*Math.sin(TAU*p),y=1057-78*Math.sin(Math.PI*p),n=p>.94?0:1+(Math.floor(u*9)%4);g.drawImage(zet,n*26,0,26,14,Math.round(x-13),Math.round(y-8),26,14)}})});

 // Fernrohr: sucht, findet den Medicus und bleibt dort
 var fr=H.blatt(44*9,24);for(k=0;k<9;k++)(function(k){H.bau(function(){var g=fr.getContext('2d'),phi=k*Math.PI/8,c=Math.cos(phi),sn=Math.sin(phi),px=k*44+22,py=13,bx=px-5*c,by=py+(c<0?-1:1)*.5,fx=px+14*c,fy=py-1.5*sn+(c<0?2:0);
  if(Math.abs(c)>.25){linie(g,bx,by,fx,fy,O,5);linie(g,bx+.5,by+.5,fx+.5,fy+.5,'#b98a3e',3);linie(g,bx+.5,by,fx+.5,fy-1,'#f1d68a',1);for(var q=.3;q<1;q+=.35)R(g,bx+(fx-bx)*q,by+(fy-by)*q-1,2,4,'#6e4a1e');oval(g,fx+1*Math.sign(c),fy+.5,2.5,2.5,O);oval(g,fx+1*Math.sign(c),fy+.5,1.5,1.5,'#3a5a7a')}
  else{oval(g,px,py,4,4,O);oval(g,px,py,3,3,'#b98a3e');oval(g,px,py,2,2,'#3a5a7a');R(g,px-1,py-1,1,1,'#cfe6ff')}R(g,px-1,py+1,3,3,O);R(g,px,py+2,1,1,BR[0])})})(k);
 jobs.push(function(){H.teil({id:'fernrohr',rang:1,fps:10,fy:M.fy+.03,rect:{x:596,y:860,w:52,h:26},male:function(g,t){var a=schwank(t),d=versatz(a,876),n=Math.max(0,Math.min(8,Math.round(fernWinkel(t)/Math.PI*8)));g.drawImage(fr,n*44,0,44,24,622+d-22,875-13,44,24)}})});

 // Feldzeichen wehen
 [[X1,1],[X2,2]].forEach(function(f,i){var c=H.blatt(34*6,34);for(var k=0;k<6;k++)(function(k){H.bau(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*34,0,34,34);g.clip();g.translate(k*34-(f[0]-17),-910);fahne(g,f[0],k*TAU/6,f[1]);g.restore()})})(k);
  jobs.push(function(){H.teil({id:'fahne'+i,rang:3+i,fps:6,rect:{x:f[0]-17,y:910,w:34,h:34},male:function(g,t){var n=Math.floor(t*5+i*1.7)%6;g.drawImage(c,n*34,0,34,34,f[0]-17,910,34,34)}})})});

 // Helm pendelt an der Leiter, beim großen Schwanken stärker
 jobs.push(function(){H.teil({id:'helm',rang:6,fps:12,rect:{x:692,y:944,w:36,h:26},male:function(g,t){var u=t%23,th=.22*Math.sin(t*TAU/2.6)+(u<4?.5*Math.exp(-u)*Math.sin(u*5):0),hx=710+11*Math.sin(th),hy=948+11*Math.cos(th);
  linie(g,710,948,hx,hy-3,'#cdb27a');R(g,hx-5,hy-4,11,8,O);R(g,hx-4,hy-3,9,6,'#9a7a3a');R(g,hx-4,hy-3,9,1,'#c9a24a');R(g,hx-3,hy+1,2,2,'#2a1c12');R(g,hx+2,hy-2,1,1,'#2a1c12');R(g,hx-1,hy-6,3,3,O);R(g,hx,hy-5,1,1,'#b8473a')}})});

 // beim großen Schwanken: Staub und ein Schild, das herunterfällt, wegrollt und später am Seil wieder hochgeht
 jobs.push(function(){H.teil({id:'staub',rang:8,fps:15,rect:{x:604,y:1002,w:118,h:34},male:function(g,t){var u=t%23-.15;if(u<0||u>1.6)return;for(var i=0;i<16;i++){var s=i%2?1:-1,r=u*(8+hs(i)*20),x=665+s*(24+r),y=1026-u*(4+hs(i*3)*10)+u*u*4;
  al(g,Math.max(0,.75-u*.45),function(){R(g,x,y,2+(i%3),2,i%3?'#d8c8a0':'#a8987a')})}}})});
 jobs.push(function(){H.teil({id:'fallschild',rang:4,fps:15,rect:{x:684,y:896,w:68,h:140},male:function(g,t){var u=t%23,x,y,rx=5,ry=5;if(u<.25||u>22.6)return;
  if(u<.6){x=700+(u-.25)*24;y=918}else if(u<1.25){var q=(u-.6)/.65;x=708+q*8;y=918+q*q*104}else if(u<1.6){q=(u-1.25)/.35;x=716+q*4;y=1022-Math.sin(q*Math.PI)*8}
  else if(u<3){q=(u-1.6)/1.4;x=720+q*14;y=1022;rx=Math.max(1,5*Math.abs(Math.cos(q*q*14)));if(q>.85){rx=5;ry=2}}else if(u<19){x=734;y=1024;ry=2}
  else{q=(u-19)/3.6;x=734-q*30;y=1022-q*104;linie(g,700,900,x,y-5,'#cdb27a')}
  oval(g,x,y,rx+1,ry+1,O);oval(g,x,y,rx,ry,'#b98a3e');if(rx>2&&ry>2){oval(g,x,y,rx-2,ry-2,'#4f7a3a');R(g,x,y,1,1,BR[2])}else R(g,x-rx+1,y,2*rx-1,1,'#d8b878')}})});

 // nachts: Kerze am Kartentisch
 jobs.push(function(){H.teil({id:'kerze',rang:1,fps:8,fy:TM.fy+.06,rect:{x:852,y:1034,w:24,h:20},male:function(g,t){if(!H.nacht())return;var f=(t*8|0)%3;al(g,.22,function(){oval(g,863,1044,10,8,'#ffc65a')});R(g,862,1042-(f===2?1:0),3,4,'#ffd77a');R(g,863,1043,1,2,'#fff6d0')}})});

 H.bau(function(){jobs.forEach(function(f){f()})})}

G.melde({id:'troop-yard',masse:M,raum:ZEICHEN,vorn:TURM,leben:leben,
 bilder:function(){return[{id:'tisch',x:TM.x,y:TM.y,w:TM.w,h:TM.h,fy:TM.fy,fuss:TM.fuss,male:TISCH},{id:'schild',x:SM.x,y:SM.y,w:SM.w,h:SM.h,fy:SM.fy,fuss:SM.fuss,male:SCHILD}]},
 schilder:['name','motto','rueckzug1','rueckzug2','lehren','lehre1','lehre2','lehre3','siege','wind1','wind2','original1','original2','ausguck1','ausguck2','medicus1','medicus2','beute1','beute2',
  'leiter1','leiter2','planb1','planb2','zettel','wir','sie','berg','fluss','ideen','moral']});
if(root.L4TRUPP===undefined)root.L4TRUPP={schwank:schwank,figurWinkel:figurWinkel,fernWinkel:fernWinkel,versatz:versatz,J:J,OB:OB};
})(typeof self!=='undefined'?self:this);
