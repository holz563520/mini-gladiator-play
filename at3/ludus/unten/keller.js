// WAS DIE DATEI TUT: Untergrund-Trainingsgelände unter dem Trainingskeller (UNTERGRUND_FAHRPLAN.md, Schritt UG1): self.L4KELLER. Karte 'keller' am Ort training-cellar:
// Treppe und neun Hallen (zusammen 100 Plätze) mit Gewölben, Gängen, Fackeln, Schildern; noch nicht gebaute Bereiche sind abgesperrt. Dazu das Musterstück:
// eine Haupuppe in Endqualität, an der ein echter Gladiator übt (Maßstab für UG3a bis UG4b).
// · Lage: BEREICHE in Feldern (Lageplan im Fahrplan), drei Reihen; nebeneinander verbindet ein krummer Gang, untereinander eine Treppe durch einen Bogen in der Rückwand
//   (Rahmen 'sortiert' auf der Wandlinie: wer dahinter geht, verschwindet und kommt im Bogen heraus). NETZ = Wegnetz. Karte 1472 × 1024, damit der Boden 6 Kacheln braucht.
// · Boden: Platten aus L4UBAU, darüber je Halle ein eigener Grund (Sandgrube, Matsch, Schießbahnen, Bretter …), dunkle Ecken. Alles einmal gebacken.
// · Schnittstelle für die nächsten Schritte: bereich(), pendel(art), teile (Vorrat 60), treffer(), schlag()/schlagfolge() (12 Bilder, Treffer genau einmal), sage() (eine
//   wiederverwendete Sprechblase), streifen(b) (Übungsstreifen). szene() (UG6) sammelt nur.
// · Musterstück: ausholen, treffen, stehen bleiben, zurückfedern. Im Trefferbild kippt die Puppe (Bildstreifen mit einem Punkt Abstand, Ausschlag aus der Tabelle), Kopf, Orden
//   und Seilenden schwingen nach, Stroh fliegt. Ab und zu fällt der Kopf ab; er holt ihn und setzt ihn verkehrt herum auf. Die Strichliste zählt das für die Puppe.
// · Kosten: je Bild nur drawImage und kleine Rechtecke, alles Bewegte hat kleine Kästen, außerhalb des Ausschnitts steht es still. Freigabe beim Verlassen (L4U.leinwand).
// · UG3a: wer wo übt, kommt aus L4KPLAN.verteile (verteilen() unten): beim Öffnen stehen alle an ihrem Platz, bei jedem Schichtwechsel (neuer Abschnitt, frühestens nach 30 s)
//   bekommt jeder Bereich seine Leute über wechsel(K, liste, {sofort, alle}); wer in eine noch gesperrte Halle gehört, übt an einer offenen (umsetzen). Mit ?ug3a=0 wie UG1.
// · UG7: 'stairs' darf auch ein Bereich sein (keller-tafel.js: Tafel und Drillglocke). Läutet die Glocke (L4LEUTE.glocke), sind alle unten, die sie ruft; verteilt wird sofort und
//   bis zum Ende mit dem Abschnitt des Läutens, danach gilt sofort wieder der Tagesplan. neuVerteilen() = jetzt nachsehen statt erst beim nächsten halben Sekundenschritt.
// · UG8: Sind mehr unten, als L4LEUTE.andrang erlaubt, bekommen die Hallen nur eine Auswahl (auswahl(): Paare bleiben zusammen, jede Halle behält Leute, zuerst wer auf Befehl übt). Alle anderen üben
//   „hinten“: Sie stehen weiter in schicht() und auf der Tafel und lernen wie immer, nur gezeichnet werden sie nicht. zuSehen() = die Auswahl, hinten(id), vorziehen(id) holt einen nach vorn.
// · NA4: links neben der Treppe die verschlossene Tür zur Nachtschule (nachtschule.js, tuer(K)); wer laut Plan dort übt (nlocks, nfloor, nbeds, nroof), fehlt hier.
// · KM4: zwischen Treppe und Glocke steht das Podest der Kellerband (keller-band.js, podest(g) im Boden); solange sie über einen Mann singt (haelt), wird niemand umverteilt.
// Texte sprache/unten-keller-en.json. Notausschalter ?ug=0 (alles) und ?ug1=0: Abgang zeigt wieder den Spruch aus SF8.
(function(root){
'use strict';
var L4=root.L4,U=root.L4U,B=root.L4UBAU,D=root.document;if(!L4||!U||!B)return;
if(/[?&](ug|ug1)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var F=32,MASS=L4.MASS,KW=1472,KH=1024,WAND=Math.round(MASS*2.1)+26,hs=B.hs,TX=null;
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX&&TX[k]!=null?TX[k]:k}

// ══════ Lage ══════
function L(x,y,b,h,p){return{x:x,y:y,b:b,h:h,plaetze:p}}
var BEREICHE={stairs:L(1,4,8,6,0),dummies:L(10,4,14,6,12),range:L(25,4,20,6,8),strength:L(1,14.5,12,6,10),pit:L(14,14.5,18,6,24),wall:L(33,14.5,12,6,12),
 course:L(1,25,15,6,8),beam:L(17,25,8,6,4),fists:L(26,25,10,6,6),benches:L(37,25,8,6,16)},IDS=Object.keys(BEREICHE);
function rect(id){var b=BEREICHE[id];return{x:b.x*F,y:b.y*F,w:b.b*F,h:b.h*F}}
var BW=60,BOGEN={strength:['stairs',64],course:['strength',64],pit:['dummies',480],beam:['pit',560],wall:['range',1088],benches:['wall',1200]};   // Halle: [Halle darüber, linke Kante]
var REIHEN=[['stairs','dummies','range'],['strength','pit','wall'],['course','beam','fists','benches']];
function laneY(id){return rect(id).y+136+Math.round((hs(IDS.indexOf(id),3,91)-.5)*22)}
var NETZ={knoten:[{id:'treppe',x:128,y:rect('stairs').y+22}],kanten:[['treppe','m-stairs']]},GAENGE=[];
(function(){REIHEN.forEach(function(z){var p=[];z.forEach(function(id,i){var r=rect(id),y=laneY(id),o=Object.keys(BOGEN).filter(function(k){return BOGEN[k][0]===id}),xs=[{id:'m-'+id,x:id==='stairs'?128:r.x+Math.round(r.w/2)}];
   if(BOGEN[id])xs.push({id:'u-'+id,x:BOGEN[id][1]+BW/2});o.forEach(function(k){xs.push({id:'o-'+k,x:BOGEN[k][1]+BW/2})});xs.sort(function(a,b){return a.x-b.x});
   if(i)xs.unshift({id:'l-'+id,x:r.x+26});if(i<z.length-1)xs.push({id:'r-'+id,x:r.x+r.w-26});
   if(id==='range')xs.push({id:'s-range',x:r.x+44,y:r.y+172});xs.sort(function(a,b){return a.x-b.x});
   xs.forEach(function(q,j){q.gy=q.y=y+(j&1?5:-4);if(id==='range'&&q.x>r.x+40)q.y=r.y+172;   // UG3b: auf der Schießbahn geht man hinter den Bahnen, der Gang selbst bleibt
   NETZ.knoten.push(q);if(p.length)NETZ.kanten.push([p[p.length-1][2],q.id]);p.push([q.x,q.gy,q.id])})});
  GAENGE.push({p:p.map(function(q){return[q[0],q[1]]}),b:Math.round(MASS*1.7)})});
 Object.keys(BOGEN).forEach(function(id){var x=BOGEN[id][1]+BW/2,y0=laneY(BOGEN[id][0]),fy=rect(id).y;NETZ.knoten.push({id:'b-'+id,x:x,y:fy+20});NETZ.kanten.push(['o-'+id,'b-'+id],['b-'+id,'u-'+id]);
  GAENGE.push({p:[[x,y0],[x,laneY(id)]],b:BW})});
 GAENGE.push({p:[[128,rect('stairs').y+16],[128,laneY('stairs')]],b:64})})();
var G=B.grundriss({w:KW,h:KH,seed:77,hallen:IDS.map(rect),gaenge:GAENGE});

// ══════ Grund der Hallen (einmal gebacken) ══════
var SAND=['#8c7443','#957c49','#82693b','#9d8450'],MATSCH=['#3f2d1c','#48341f','#36261a','#553e26'],BRETT=['#6b4d2c','#5f4326','#76562f','#543a20'],BLUT='#4a1f17',KREIDE='#cfc9ba',STROH=['#e2c56a','#c9a24a','#a47d34','#7d5c26'];
// gesprenkelte Fläche in 4 × 2-Punkten mit ausgefranstem Rand; form(x,y) → 0 außen … 1 innen
function flaeche(g,x0,y0,x1,y1,s,farben,form,b){var ax=Math.max(x0,b[0])&~3,ay=Math.max(y0,b[1])&~1,ex=Math.min(x1,b[2]),ey=Math.min(y1,b[3]);
 for(var y=ay;y<ey;y+=2){var lauf=-1,lf=null;for(var x=ax;x<ex+4;x+=4){var c=null;if(x<ex){var v=form(x+2,y+1),z=hs(x>>2,y>>1,s);if(v>z*.22)c=farben[(hs(x>>4,y>>3,s+1)*2+z*2.2|0)%farben.length]}
   if(c!==lf){if(lf)R(g,lauf,y,x-lauf,2,lf);lauf=x;lf=c}}}}
function oval(cx,cy,rx,ry){return function(x,y){var a=(x-cx)/rx,b=(y-cy)/ry;return(1-Math.sqrt(a*a+b*b))*3}}
function kasten(x,y,w,h){return function(px,py){return Math.min(px-x,x+w-px,(py-y)*1.4,(y+h-py)*1.4)/14}}
function fleck(g,x,y,r,s,c){for(var d=-r;d<=r;d+=2){var w=Math.round(r*1.6*Math.sqrt(Math.max(0,1-d*d/(r*r)))*(.7+hs(d,s,5)*.5));if(w>0)R(g,x-w+Math.round(hs(d,s,6)*3),y+(d*.6|0),2*w,1+(d&2?1:0),c)}}
function linie(g,x0,y0,x1,y1,c,d,s){var n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/2);for(var i=0;i<=n;i++)if(hs(i,s|0,8)>.13)R(g,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),d||2,d||2,c)}
function umriss(g,x,y,c,pfahl){var p=pfahl?[[0,-26],[6,-22],[6,-15],[3,-12],[22,-11],[22,-5],[6,-4],[7,12],[2,14],[2,24],[-2,24],[-2,14],[-7,12],[-6,-4],[-22,-5],[-22,-11],[-3,-12],[-6,-15],[-6,-22],[0,-26]]
  :[[-30,0],[-24,-6],[-17,-4],[-15,-8],[2,-15],[6,-11],[-6,-5],[8,-6],[28,-12],[31,-8],[14,0],[30,9],[26,13],[6,6],[-9,6],[-2,16],[-6,18],[-17,6],[-24,6],[-30,0]];
 for(var i=0;i+1<p.length;i++)linie(g,x+p[i][0],y+p[i][1]*.8,x+p[i+1][0],y+p[i+1][1]*.8,c,2,i+x)}
function schrift(g,t,x,y,px,c,al){g.font=px+'px "AT3 Text",monospace';g.textAlign=al||'left';g.textBaseline='top';g.fillStyle=c;g.fillText(t,x,y)}
var DX=446,DY=206,GX=DX-50;   // Standplatz der Musterpuppe und des Übenden
var GRUND={
 stairs:function(g,r){if(root.L4KELLERBAND)root.L4KELLERBAND.podest(g);fleck(g,r.x+204,r.y+150,9,3,'rgba(0,0,0,.22)')},
 dummies:function(g,r,b){flaeche(g,DX-96,DY-40,DX+90,DY+42,31,['#5d5140','#665945','#54493a'],oval(DX-6,DY+2,84,34),b);
  var i;for(i=0;i<90;i++){var a=hs(i,1,41)*6.28,q=hs(i,2,41);R(g,Math.round(DX+6+Math.cos(a)*q*78),Math.round(DY+4+Math.sin(a)*q*30),3+(i&3),1,STROH[1+i%3])}
  for(i=0;i<9;i++)R(g,GX-7+i%3*6,DY-3+(i/3|0)*4,5,2,'rgba(30,20,12,.35)');          // ausgetretener Stand
  umriss(g,r.x+344,r.y+92,KREIDE,true);schrift(g,'No. 7',r.x+372,r.y+98,9,KREIDE);fleck(g,r.x+344,r.y+92,6,9,'rgba(201,162,74,.4)');   // hier fiel Puppe Nr. 7
  for(i=0;i<6;i++)R(g,r.x+300+i*9,r.y+150+(i&1)*5,5,2,'rgba(0,0,0,.2)')},
 range:function(g,r,b){for(var i=0;i<6;i++){var y=r.y+14+i*27;flaeche(g,r.x+176,y,r.x+r.w-10,y+21,50+i,SAND,kasten(r.x+176,y,r.w-186,21),b);R(g,r.x+172,y+23,r.w-186,2,'#3a2a1a');R(g,r.x+172,y+23,r.w-186,1,BRETT[i%4]);
   schrift(g,['I','II','III','IV','V','VI'][i],r.x+152,y+6,9,KREIDE)}
  linie(g,r.x+142,r.y+6,r.x+146,r.y+176,'#8e2a1c',4,3);linie(g,r.x+143,r.y+6,r.x+147,r.y+176,'#a93a26',2,9);
  umriss(g,r.x+476,r.y+82,KREIDE);fleck(g,r.x+470,r.y+82,7,4,BLUT);[290,410,520,566].forEach(function(x,i){R(g,r.x+x,r.y+40+i*31,9,1,'#b08a50');R(g,r.x+x-2,r.y+39+i*31,3,3,'#b9b2a0')})},
 strength:function(g,r,b){for(var j=0;j<6;j++)for(var x=r.x+120,k=0;x<r.x+340;k++){var w=Math.min(34+(hs(j,k,61)*30|0),r.x+340-x),y=r.y+20+j*13;R(g,x,y,w,13,'#2c1d10');R(g,x,y,w-1,12,BRETT[hs(j,k,62)*4|0]);R(g,x+3,y+3+(k&1)*4,w-8,1,'rgba(0,0,0,.2)');R(g,x+2,y+2,1,1,'#8f8f92');x+=w}
  [[160,44],[238,70],[300,36]].forEach(function(p,i){fleck(g,r.x+p[0],r.y+p[1],9,i+70,'#2a1b10');for(var k=0;k<7;k++)linie(g,r.x+p[0],r.y+p[1],r.x+p[0]+Math.round(Math.cos(k*.9+i)*20),r.y+p[1]+Math.round(Math.sin(k*.9+i)*11),'#24170d',1,k)})},
 pit:function(g,r,b){var cx=r.x+334,cy=r.y+92;flaeche(g,cx-222,cy-84,cx+222,cy+84,71,['#4a3a28','#3f3122'],oval(cx,cy,222,84),b);flaeche(g,cx-212,cy-77,cx+212,cy+77,72,SAND,oval(cx,cy,212,77),b);
  [[-120,-20,10],[40,26,13],[110,-34,8],[-40,44,7],[150,20,9]].forEach(function(p,i){fleck(g,cx+p[0],cy+p[1],p[2],i+80,BLUT);R(g,cx+p[0]+p[2],cy+p[1]+5,3,1,BLUT)});
  for(var i=0;i<46;i++)R(g,Math.round(cx+(hs(i,1,83)-.5)*340),Math.round(cy+(hs(i,2,83)-.5)*110),2+(i&3),1,i%4?'#b9925a':'#5b452a');R(g,cx-66,cy-6,2,3,'#efe6cf');R(g,cx+84,cy+44,2,3,'#efe6cf')},
 wall:function(g,r,b){flaeche(g,r.x+104,r.y+16,r.x+r.w-14,r.y+164,91,SAND,kasten(r.x+104,r.y+16,r.w-118,148),b);
  for(var i=0;i<12;i++){var y=r.y+30+i*11;linie(g,r.x+150+(hs(i,1,92)*20|0),y,r.x+318+(hs(i,2,92)*20|0),y+2,'#6d5832',2,i);}
  for(i=0;i<16;i++){var fx=r.x+150+i*11,fy=r.y+60+(i&1)*7+(i/8|0)*36;R(g,fx,fy,6,3,'#5c4a2a');R(g,fx-2,fy,1,3,'#5c4a2a')}},
 course:function(g,r,b){flaeche(g,r.x+104,r.y+20,r.x+r.w-12,r.y+92,101,['#5b4d38','#655640','#51442f'],kasten(r.x+104,r.y+20,r.w-116,72),b);
  linie(g,r.x+112,r.y+22,r.x+112,r.y+90,KREIDE,3,1);schrift(g,'START',r.x+118,r.y+26,9,KREIDE);var x=r.x+r.w-52;
  for(var i=0;i<14;i++)for(var j=0;j<3;j++)R(g,x+j*5,r.y+22+i*5,5,5,(i+j)&1?'#cfc9ba':'#2c2520');schrift(g,'FINISH?',x-50,r.y+26,9,KREIDE);
  for(i=0;i<7;i++){linie(g,x-4,r.y+30,x+26-i*2,r.y+34+i*8,'rgba(225,225,220,.5)',1,i);linie(g,x+2+i*3,r.y+30+i*2,x+i,r.y+42+i*4,'rgba(225,225,220,.4)',1,i+9)}},
 beam:function(g,r,b){var cx=r.x+140,cy=r.y+84;flaeche(g,cx-112,cy-66,cx+112,cy+66,111,['#2a1d12','#332315'],oval(cx,cy,110,66),b);flaeche(g,cx-104,cy-60,cx+104,cy+60,112,MATSCH,oval(cx,cy,102,59),b);
  [[-54,-14],[20,22],[52,-22],[-12,36],[-76,14]].forEach(function(p,i){fleck(g,cx+p[0],cy+p[1],8,i+115,'#2b1d11');R(g,cx+p[0]-5,cy+p[1]-4,6,1,'#8a6c49')});
  umriss(g,cx-30,cy+8,'#2a1b10');schrift(g,'LUCIUS',cx-12,cy+26,9,'#9c7f57')},
 fists:function(g,r,b){var x=r.x+92,y=r.y+14,w=172,h=106;R(g,x-3,y-3,w+6,h+6,'#20150c');for(var j=0;j<9;j++)for(var xx=x,k=0;xx<x+w;k++){var bw=Math.min(40+(hs(j,k,121)*40|0),x+w-xx);R(g,xx,y+j*12,bw-1,11,BRETT[hs(j,k,122)*4|0]);R(g,xx+2,y+j*12+3,bw-7,1,'rgba(0,0,0,.18)');xx+=bw}
  [[50,40,11],[118,66,14],[88,24,6]].forEach(function(p,i){fleck(g,x+p[0],y+p[1],p[2],i+125,BLUT)});[[30,80],[76,52],[132,30],[140,88],[98,91]].forEach(function(p){R(g,x+p[0],y+p[1],2,3,'#efe6cf');R(g,x+p[0],y+p[1]+3,2,1,'#7c6a50')})},
 benches:function(g,r,b){flaeche(g,r.x+86,r.y+18,r.x+r.w-14,r.y+110,131,['#7d6a3e','#8a7646','#6f5d35'],kasten(r.x+86,r.y+18,r.w-100,92),b);for(var i=0;i<60;i++)R(g,r.x+92+(hs(i,1,132)*140|0),r.y+22+(hs(i,2,132)*82|0),4+(i&3),1,STROH[i%4]);
  fleck(g,r.x+176,r.y+140,9,6,'#a89c7c');fleck(g,r.x+180,r.y+141,4,7,'#c2b694')}};
function grundMaler(g,x0,y0,w,h){var b=[x0,y0,x0+w,y0+h];IDS.forEach(function(id){var r=rect(id);if(r.x>=b[2]||r.x+r.w<=b[0]||r.y>=b[3]||r.y+r.h<=b[1])return;(DEF[id]&&DEF[id].grund||GRUND[id])(g,r,b);
  for(var i=0;i<6;i++){var q=12+i*12;R(g,r.x,r.y,q,r.h,'rgba(8,5,3,.07)');R(g,r.x+r.w-q,r.y,q,r.h,'rgba(8,5,3,.07)');R(g,r.x,r.y+r.h-q*.7,r.w,q*.7,'rgba(8,5,3,.06)')}});   // dunkle Ecken
 Object.keys(BOGEN).forEach(function(id){var o=rect(BOGEN[id][0]),x=BOGEN[id][1],y=o.y+o.h-22;if(y>b[3]||y+36<b[1])return;   // Stufen hinab am Südrand der oberen Halle
  for(var i=0;i<6;i++){var h2=1-i/6;R(g,x+i,y+i*6,BW-2*i,6,'#15100d');R(g,x+i+1,y+i*6,BW-2*i-2,4,'rgb('+Math.round(24+74*h2)+','+Math.round(20+64*h2)+','+Math.round(17+52*h2)+')')}})}

// ══════ Wände, Schilder, Absperrungen ══════
function umbruch(g,t,mx){var w=t.split(' '),z=[''];w.forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(g.measureText(v).width>mx&&z[z.length-1])z.push(x);else z[z.length-1]=v});return z}
function brett(g,x,y,w,h,s,fugen){var f=[0].concat(fugen||[],[h]);for(var i=0;i+1<f.length;i++){var y0=y+f[i],bh=f[i+1]-f[i],l=hs(i,s,141)*4|0,q=hs(i,s,142)*4|0;   // waagrechte Bretter, ungleiche Enden; Fugen nur zwischen den Zeilen
  R(g,x+l,y0,w-l-q,bh,'#2a1a0e');R(g,x+l+1,y0+(i?0:1),w-l-q-2,bh-1-(i?0:1),['#94703f','#8c6939','#9c7845'][(i+s)%3]);R(g,x+l+1,y0+(i?0:1),w-l-q-2,1,'rgba(255,225,170,.2)');R(g,x+l+1,y0+bh-2,w-l-q-2,1,'rgba(40,22,10,.25)');
  R(g,x+l,y0+3+(hs(i,s,143)*4|0),2,2,'#2a1a0e');R(g,x+w-q-2,y0+2+(hs(i,s,144)*4|0),2,3,'#2a1a0e');for(var k=0;k<3;k++)R(g,x+l+5+(hs(i,k,s+145)*(w-30)|0),y0+(k&1?1:bh-3),8+(hs(k,i,s)*9|0),1,'rgba(40,22,10,.28)')}}
function schildAn(K,id,x,mx){var t=T('ort.'+id),c=D&&D.createElement('canvas'),g=c&&c.getContext('2d'),z=[t.sign],w=140,n=1;
 if(g){g.font='9px "AT3 Text",monospace';z=umbruch(g,t.sign,mx-18);z.forEach(function(q){w=Math.max(w,g.measureText(q).width+18)});g.font='14px "AT3 Text",monospace';w=Math.ceil(Math.max(w,g.measureText(t.name).width+22))}n=z.length;
 var h=22+n*11+3,fy=rect(id).y,y=fy-Math.round(MASS*1.72);x=Math.round(x-w/2);
 K.bild({id:'ug1-schild-'+id,x:x,y:y-12,w:w,h:h+16,ebene:'hinten',flach:true,male:function(g){[12,w-14].forEach(function(k,j){for(var i=0;i<12;i+=3)R(g,k+(i&1),i,2,2,j?'#55565c':'#6a6b71')});R(g,2,14+h,w-4,2,'rgba(0,0,0,.35)');brett(g,0,12,w,h,IDS.indexOf(id)+3,[20]);
  g.textAlign='center';g.textBaseline='top';g.font='14px "AT3 Text",monospace';g.fillStyle='#3a1f0e';g.fillText(t.name,w/2+1,17);g.fillStyle='#fbe9bd';g.fillText(t.name,w/2,16);g.font='9px "AT3 Text",monospace';g.fillStyle='#1a0d05';z.forEach(function(q,i){g.fillText(q,w/2,33+i*11)});
  R(g,3,15,2,2,'#b9b2a0');R(g,w-5,15,2,2,'#b9b2a0')}})}
function waende(K){IDS.forEach(function(id,i){var r=rect(id),bo=BOGEN[id],tx=id==='stairs'?96:bo?bo[1]:null,tb=id==='stairs'?64:BW,fa=[];
  if(r.w<300&&bo)fa.push(r.x+r.w-13);else{fa.push(id==='stairs'?202:tx!=null?tx+tb+30:r.x+30);if(id!=='stairs')fa.push(r.x+r.w-26)}
  var P=Object.create(K);P.bild=function(b){if(id!=='stairs'&&/-nische$/.test(b.id))b.id=b.id.replace('-nische','-bogen');return K.bild(b)};   // nur die Treppe nach oben heißt Nische
  B.gewoelbe(P,{id:'ug1-wand-'+id,x:r.x,w:r.w,fy:r.y,seed:11+i*3,treppe:tx!=null?{x:tx,w:tb,hoehe:Math.round(MASS*(id==='stairs'?1.55:1.5)),stufen:id==='stairs'?9:6}:null,fackeln:fa,
   schild:null,kreide:id==='range'||id==='pit'?[r.x+r.w-96]:[],loecher:[r.x+r.w-9]});
  if(id!=='stairs'){var eng=fa.length<2,li=id==='dummies'?DX+26:eng?tx+tb+13:fa[0]+16,re=fa[fa.length-1]-(eng?10:16);schildAn(K,id,(li+re)/2,re-li)}
  K.ort({id:'ug-'+id,name:T('ort.'+id).name,sub:T('ort.'+id).sub,sign:T('ort.'+id).sign,tafel:id==='stairs'||DEF[id]?null:T('zu.karte'),flach:true,platzhalter:false,rect:{x:r.x,y:r.y-WAND+26,w:r.w,h:r.h+WAND-26},tuer:{x:r.x+r.w/2,y:laneY(id)},anker:{x:r.x+r.w/2,y:r.y-60}})})}
function sperrBild(g,w,h,s){var t=T('zu'),y=h-4;[[14,0],[w-20,1]].forEach(function(b){var x=b[0];R(g,x-8,y,24,3,'rgba(0,0,0,.4)');for(var i=0;i<30;i++){R(g,x-5+(i*.28|0),y-i,3,1,'#3a2616');R(g,x+11-(i*.28|0),y-i,3,1,'#5e4426')}R(g,x-2,y-12,12,2,'#4a331c');R(g,x-3,y-32,15,4,'#7a5a34');R(g,x-3,y-32,15,1,'#a27c4a')});
 for(var x=18;x<w-18;x++){var u=(x-18)/(w-36),d=Math.round(4*u*(1-u)*7);R(g,x,y-30+d,1,3,x%5<2?'#8a7446':'#b59a62');if(x%26===s%26){R(g,x,y-27+d,5,7+(x%3),'#8e2a1c');R(g,x+1,y-20+d,3,3,'#6d1f15')}}   // durchhängendes Seil mit roten Lappen
 g.font='9px "AT3 Text",monospace';var z=t,bw=112,bh=28,bx=Math.round(w/2-bw/2),by=y-21;R(g,bx+16,by-5,1,6,'#8a7446');R(g,bx+bw-18,by-5,1,6,'#8a7446');brett(g,bx,by,bw,bh,s+20,[14]);g.textAlign='center';g.textBaseline='top';g.fillStyle='#24140a';z.forEach(function(q,i){g.fillText(q,w/2,by+3+i*13)})}
function sperrTeil(g,x,y,s){if(s%3===0){R(g,x,y-12,13,12,'#3a2616');R(g,x+1,y-11,11,10,'#6e5030');R(g,x+1,y-8,11,1,'#55565c');R(g,x+2,y-12,9,2,'#26303a');for(var i=0;i<34;i++)R(g,x+9+(i>>2),y-8-i,2,1,'#8a6338');R(g,x+14,y-46,9,5,'#8f8a7c');R(g,x+15,y-42,8,4,'#6f6a5e')}   // Eimer und Wischmopp
 else if(s%3===1){for(i=0;i<26;i++)R(g,x+4+(i>>3),y-10-i,2,1,'#8a6338');R(g,x,y-10,12,4,'#5e4426');for(i=0;i<6;i++)R(g,x+i*2,y-6,1,5+(i&1),STROH[i%4]);R(g,x+14,y-3,9,2,'#6d1f15');R(g,x+17,y-4,4,1,'#8e2a1c')}        // Besen, und was er nicht wegbekam
 else{R(g,x,y-15,18,15,'#3a2616');R(g,x+1,y-14,16,13,'#7a5a34');R(g,x+1,y-10,16,1,'#4a331c');R(g,x+1,y-5,16,1,'#4a331c');R(g,x+4,y-19,9,4,'#c9b48c');R(g,x+5,y-20,3,1,'#c9b48c');R(g,x+6,y-18,1,1,'#2a1a10');R(g,x+10,y-18,1,1,'#2a1a10')}}                            // Kiste, darauf etwas, das einmal zugesehen hat
function sperre(K,id){var r=rect(id),s=IDS.indexOf(id),w=158,h=64,x=Math.round(r.x+(BOGEN[id]?r.w/2+34:r.w/2)-w/2),fy=r.y+100;
 K.bild({id:'ug1-sperre-'+id,x:x,y:fy-h+4,w:w,h:h,fy:fy,fuss:{x:x+6,y:fy-8,w:w-12,h:8},male:function(g){sperrTeil(g,w-46,h-9,s);sperrBild(g,w,h-4,s)}});K.gehkarte.setze({x:x-L4.RAND,y:fy-16,w:w+2*L4.RAND,h:22},2)}
function eingang(K){var r=rect('stairs'),z=T('tafel'),x=r.x+182,y=r.y-92,c=D.createElement('canvas').getContext('2d');c.font='9px "AT3 Text",monospace';var zs=umbruch(c,T('spruch'),122);
 K.bild({id:'ug1-spruch',x:62,y:r.y-118,w:132,h:40,fy:r.y+.2,fuss:{x:62,y:r.y-4,w:2,h:2},male:function(g){[14,116].forEach(function(k){for(var i=0;i<12;i+=3)R(g,k+(i&1),i,2,2,'#55565c')});brett(g,0,10,132,28,31,[14]);g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle='#1a0d05';zs.forEach(function(q,i){g.fillText(q,66,13+i*13)})}});
 K.bild({id:'ug1-tafel',x:x,y:y,w:74,h:84,ebene:'hinten',flach:true,male:function(g){brett(g,0,3,74,78,9,[26,52]);R(g,5,8,64,68,'#2a1a0e');R(g,6,9,62,66,'#e3d3a6');R(g,60,67,8,8,'#c4b182');R(g,6,40,62,1,'#cdbb8c');R(g,34,6,4,4,'#8e2a1c');
  g.textAlign='left';g.textBaseline='top';g.font='9px "AT3 Text",monospace';z.forEach(function(q,i){g.fillStyle=i?'#3a2616':'#6d1f15';g.fillText(q,9,12+i*10,57)})}})}

// ══════ Anmelden von Bereichen, Pendel, lose Teile, Treffer, Schlagfolge ══════
var DEF={},SZENEN=[],PT={};
function bereich(d){if(!d||!BEREICHE[d.id])throw new Error('L4KELLER.bereich: Kennung unbekannt: '+(d&&d.id));d.geraete=d.geraete||[];d.plaetze=d.plaetze||[];DEF[d.id]=d;return d}
// Ausschlag je 1/30 s: sofort da, kurz oben stehen bleiben, dann ausklingend pendeln
var ART={puppe:[.62,3,1.95,3.1],kopf:[.5,2,2.7,2.5],sack:[.5,2,.75,1.05],kette:[.55,1,1.5,1.5],brett:[.7,1,3.6,5]};
function pendel(a){if(PT[a])return PT[a];var p=ART[a]||ART.puppe,n=Math.ceil(4.2/p[3]*30)+p[1]+1,t=new Float32Array(n);for(var i=0;i<n;i++){if(i===0)t[i]=p[0];else if(i<=p[1])t[i]=1;else{var s=(i-p[1])/30;t[i]=Math.cos(s*p[2]*6.2832)*Math.exp(-s*p[3])}}t[n-1]=0;return PT[a]=t}
function ausschlag(tab,seit){var i=seit*30,k=i|0;if(i<0||k>=tab.length-1)return 0;return tab[k]+(tab[k+1]-tab[k])*(i-k)}
var TM=60,te={x:new Float32Array(TM),y:new Float32Array(TM),vx:new Float32Array(TM),vy:new Float32Array(TM),bo:new Float32Array(TM),le:new Float32Array(TM),art:new Uint8Array(TM),be:new Uint8Array(TM),s:new Uint8Array(TM)},tn=0;
var TA={stroh:0,splitter:1,staub:2,spritzer:3,sand:4,schweiss:5,scherbe:6};
var teile={MAX:TM,zahl:function(){return tn},
 wirf:function(o){var b=IDS.indexOf(o.bereich);for(var i=0;i<(o.n||1);i++){if(tn>=TM)return;var k=tn++,q=hs(k,(o.x*7+tn*13)|0,(zufall+=1)),z=hs(zufall,3,5),ri=o.richtung||0,st=o.staerke||1;
   te.x[k]=o.x+(q-.5)*8;te.y[k]=o.y+(z-.5)*10;te.bo[k]=o.boden+(hs(zufall,5,7)-.35)*16;te.art[k]=TA[o.art]|0;te.be[k]=b;te.s[k]=q*255;
   if(te.art[k]===2){te.vx[k]=(q-.5)*26+ri*8;te.vy[k]=-6-z*8;te.le[k]=.45+z*.35}else{te.vx[k]=(ri*(25+q*75)+(z-.5)*50)*st;te.vy[k]=-(35+z*95)*st;te.le[k]=4+q*4}}},
 takt:function(dt){for(var k=0;k<tn;k++){te.le[k]-=dt;if(te.le[k]<=0){tn--;for(var f in te)te[f][k]=te[f][tn];k--;continue}var a=te.art[k];
   if(a===2){te.x[k]+=te.vx[k]*dt;te.y[k]+=te.vy[k]*dt;continue}if(te.y[k]>=te.bo[k]&&te.vy[k]>=0)continue;
   te.vy[k]+=(a===0?170:330)*dt;if(a===0){te.vx[k]*=1-1.6*dt;if(te.vy[k]>46)te.vy[k]=46}te.x[k]+=te.vx[k]*dt;te.y[k]+=te.vy[k]*dt;if(te.y[k]>=te.bo[k]){te.y[k]=te.bo[k];te.vx[k]=0;te.vy[k]=0}}},
 leeren:function(){tn=0}},zufall=1;
function liegt(k){return te.art[k]!==2&&te.vy[k]===0&&te.y[k]>=te.bo[k]}
function teilMalen(g,k,t){var x=Math.round(te.x[k]),y=Math.round(te.y[k]),a=te.art[k],s=te.s[k],w=liegt(k)?0:(t*14+s|0)&3,c;
 if(a===0){c=STROH[s&3];if(w===0)R(g,x-2,y,5+(s&1),1,c);else if(w===1){R(g,x-1,y-1,2,1,c);R(g,x+1,y,2,1,c)}else if(w===2)R(g,x,y-2,1,5,c);else{R(g,x-1,y+1,2,1,c);R(g,x+1,y,2,1,c)}}
 else if(a===1){c=s&1?'#c79a5c':'#8a6338';R(g,x,y,w&1?1:3,w&1?3:1,c)}
 else if(a===2){var r=te.le[k]>.4?3:te.le[k]>.2?4:5;R(g,x-r,y-1,2*r,2,'rgba(190,165,120,'+(te.le[k]>.4?.3:te.le[k]>.2?.2:.1)+')');R(g,x-r+2,y-2,2*r-4,4,'rgba(190,165,120,.14)')}
 else if(a===4)R(g,x,y,2,s&4?1:2,s&1?'#d6bd88':s&2?'#bd9d67':'#e7cc97')
 else if(a===5)R(g,x,y,liegt(k)?2:1,liegt(k)?1:2,s&1?'#d8ecf0':'#9cc3cc')      // UG4a: Schweiß, Tonscherben
 else if(a===6){R(g,x-1,y-1,3+(s&1),2+(w&1),'#5e2c14');R(g,x-1,y-1,2+(s&1),1,'#c9764a')}
 else R(g,x,y,2+(s&1),2,s&2?'#553e26':'#2b1d11')}
// je Bereich ein Kasten für Fliegendes ('oben') und einer für Liegendes (unter allen Figuren); leer = außerhalb der Karte, dann kostet es nichts
function teileAn(K){Object.keys(DEF).forEach(function(id){var b=IDS.indexOf(id),r=rect(id);[0,1].forEach(function(lg){var q={x:-99,y:-99,w:0,h:0},l=K.leben({id:'ug1-teile-'+id+lg,rect:q,fps:lg?3:30,ebene:lg?'sortiert':'oben',fy:r.y+2,
  male:function(g,t){for(var k=0;k<tn;k++)if(te.be[k]===b&&(liegt(k)?1:0)===lg)teilMalen(g,k,t)}});KAESTEN.push([l.rect,b,lg])})})}
var KAESTEN=[];
function kaestenSetzen(){for(var i=0;i<KAESTEN.length;i++){var q=KAESTEN[i],x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var k=0;k<tn;k++)if(te.be[k]===q[1]&&(liegt(k)?1:0)===q[2]){x0=Math.min(x0,te.x[k]);x1=Math.max(x1,te.x[k]);y0=Math.min(y0,te.y[k]);y1=Math.max(y1,te.y[k])}
  var r=q[0];if(x1<x0){r.x=r.y=-99;r.w=r.h=0}else{r.x=x0-7;r.y=y0-7;r.w=x1-x0+14;r.h=y1-y0+14}}}
function treffer(o){var d=DEF[o.bereich],ge=d&&d.geraete[o.platz];if(ge&&ge.treffer)ge.treffer(o.staerke==null?1:o.staerke,o.richtung==null?1:o.richtung,o.art)}   // art: Attacke aus UG3c, darf fehlen
// Zwölf Bilder mit Gewicht: lange ausholen, schnell treffen, stehen bleiben, zurück. l.tempo streut je Figur.
var DAUER=[.1,.12,.12,.12,.15,.2,.045,.15,.09,.08,.1,.14];
function schlag(l){l.bi=0;l.bz=0;l.col=0;l.an=true}
function schlagfolge(l,dt){if(!l.an)return'ende';l.bz+=dt*(l.tempo||1);var n=l.streifen.n||12,h=l.streifen.treffer==null?7:l.streifen.treffer,m=null,E=l.streifen.fs46?l.streifen.dauer:null/* FS46: natürliche Bewegungen bringen ihre Zeiten mit */;
 while(l.bz>=(E?E[l.bi]/1000:dauerVon(l.bi,h))){l.bz-=E?E[l.bi]/1000:dauerVon(l.bi,h);if(l.bi+1>=n){l.an=false;return m||'ende'}l.bi++;if(l.bi===h){m='treffer';l.bz=0;break}}
 l.col=l.bi;return m}
function dauerVon(i,h){var k=i<h?Math.min(6,Math.round(i*6/Math.max(1,h-1))):7+i-h;return DAUER[Math.min(11,k)]}

// ══════ Übungsstreifen ══════
// Aus dem vorhandenen SF5-Streifen (12 Deckung, 13 Schlag, 14 ausgeholt): zwölf Bilder nach rechts mit Neigung, Ausfallschritt, Schwungspur und ganzer Klinge.
// UG0: zugeschnittener Sparrenstreifen zurück in das alte Maß (Zellen 68 × 92, Fuß 34/86, Spalten 12–15), damit streifen() unverändert rechnet
function altesMass(b){var c=D.createElement('canvas');c.width=68*16;c.height=92;var g=c.getContext('2d');for(var i=0;i<4;i++)g.drawImage(b.bild,(b.fs46?[0,3,5,7][i]:i)*b.cw,0,b.cw,b.ch,(12+i)*68+34-b.ax,86-b.ay,b.cw,b.ch);return{bild:c,cw:68,ch:92,ax:34,ay:86,n:16}}
function streifen(b){var cw=118,ch=b.ch+12,ax=48,ay=b.ay+10,c=U.leinwand(cw*12,ch),g=c.getContext('2d'),W=b.cw,H=b.ch,t=D.createElement('canvas');t.width=W;t.height=H;var k=t.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 var px=null;k.drawImage(b.bild,13*W,0,W,H,0,0,W,H);try{px=k.getImageData(0,0,W,H).data}catch(e){}
 // [Spalte, Schritt, Neigung am Kopf]
 [[12,0,0],[12,-1,-2],[14,-2,-2],[14,-3,-4],[14,-4,-6],[14,-4,-7],[14,2,3],[13,7,3],[13,8,4],[13,6,2],[12,4,2],[12,1,0]].forEach(function(q,i){
  for(var y=0;y<H;y++){var u=Math.max(0,(b.ay-8-y)/46),dx=Math.round(q[1]*Math.min(1,.35+u)+q[2]*u*u);g.drawImage(b.bild,q[0]*W,y,W,1,i*cw+ax-b.ax+dx,y+ay-b.ay,W,1)}
  var ox=i*cw+ax,oy=ay;
  if(q[0]===13&&px){var y0=-1,y1=-1;for(y=10;y<H-20;y++)if(px[(y*W+W-1)*4+3]>120){if(y0<0)y0=y;y1=y}   // Klinge endet am Zellenrand: ausziehen
   if(y0>=0&&y1-y0<14){var m=(y0+y1)>>1,fa='#8f7850',u2=(b.ay-8-m)/46,d2=Math.round(q[1]*Math.min(1,.35+u2)+q[2]*u2*u2);var kx=ox-b.ax+d2+W-3,ky=m+ay-b.ay;for(var j=0;j<27;j++){var dy=-(j/9|0);R(g,kx+j,ky+dy,1,j>24?1:2,fa);if(j<24){R(g,kx+j,ky+dy,1,1,j%6===4?'#7d6844':'#b39a6b');R(g,kx+j,ky+dy+2,1,1,'rgba(40,24,12,.75)')}}}}
  if(i===6||i===7)for(var a=0;a<26;a++){var w=-1.75+a*(i===6?.034:.066),rr=38+(a%3);var sx=Math.round(ox+6+Math.cos(w)*rr*.95),sy=Math.round(oy-44+Math.sin(w)*rr*.8);R(g,sx,sy,3,2,'rgba(240,215,160,'+(.12+a*.016)+')');if(a>9)R(g,sx-3,sy+3,3,2,'rgba(240,215,160,'+(a*.011)+')')}});
 return{bild:c,cw:cw,ch:ch,ax:ax,ay:ay,n:12,treffer:7}}

// ══════ Sprechblase (eine, wiederverwendet) ══════
// SPR4a: neue Blase (L4U.ruf). wer = Funktion → Scheitel, dann hängt der Zipfel an der Figur; ohne wer an der Stelle der Aufrufer. Notausschalter ?spr4a=0
var BLASE=null;
// Scheitel einer Kellerfigur m {f,hoch,rot,pf,sitz,tief,links,sp}, auch wenn sie liegt, sitzt, klettert oder kopfüber hängt (gedreht wird wie in den male-Funktionen der Hallen); weg → null
function scheitel(x,y,rot,pf,tiefer){var mi=0,s=0;if(Math.abs(rot)>.015){mi=pf*24;s=Math.min(1,Math.abs(rot)/(Math.PI/2))*pf*15}var h=MASS-mi-8;return{x:x+Math.sin(rot)*h,y:y-mi+s-Math.cos(rot)*h-8+(tiefer||0)}}
function kopfVon(m){return m._kopf||(m._kopf=function(){var f=m.f;if(!f||f.aus||f.x<-5000)return null;return scheitel(f.x,(f.yy!=null?f.yy:f.fy)-(m.hoch||0),(m.rot||0)*(m.links&&!m.sp?-1:1),m.pf||0,(m.sitz||0)*13+Math.max(0,m.tief||0))})}
function blaseAn(K){if(U.blaseNeu&&U.blaseNeu('spr4a')){BLASE={neu:true,h:null,bis:0,rect:{x:-99,y:-99,w:0,h:0}};return}
 var c=U.leinwand(330,110);BLASE={c:c,bis:0,rect:{x:-99,y:-99,w:0,h:0}};BLASE.l=K.leben({id:'ug1-blase',rect:BLASE.rect,fps:4,ebene:'oben',male:function(g){var r=BLASE.rect;if(r.w)g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}})}
function sage(x,y,text,s,wer){if(!BLASE||!text)return;if(BLASE.neu){if(BLASE.h)BLASE.h.zu();BLASE.h=U.ruf(wer||{x:x,y:y+10},text,{ms:(s||2.6)*1000});BLASE.bis=uhr+(s||2.6);return}
 var S=2,g=BLASE.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,330,110);g.font=(9*S)+'px "AT3 Text",monospace';var z=umbruch(g,text,140*S).slice(0,3),mx=0;z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});
 var w=Math.ceil(mx/S)+12,h=z.length*11+8,t=w>>1;g.scale(S,S);R(g,1,0,w-2,h,'#3a2616');R(g,0,1,w,h-2,'#3a2616');R(g,2,1,w-4,h-2,'#f3e2b8');R(g,1,2,w-2,h-4,'#f3e2b8');R(g,t-3,h-1,6,2,'#3a2616');R(g,t-2,h+1,4,2,'#3a2616');R(g,t-1,h+3,2,1,'#3a2616');R(g,t-2,h-2,4,2,'#f3e2b8');R(g,t-1,h,2,2,'#f3e2b8');
 g.setTransform(1,0,0,1,0,0);g.font=(9*S)+'px "AT3 Text",monospace';g.textBaseline='top';g.textAlign='left';g.fillStyle='#2a1a10';z.forEach(function(q,i){g.fillText(q,6*S,(4+i*11)*S)});
 var r=BLASE.rect;r.x=Math.max(2,Math.round(x-t));r.y=Math.max(2,Math.round(y-h-5));r.w=w;r.h=h+5;BLASE.bis=uhr+(s||2.6);BLASE.l._fi=-1}

// ══════ Musterstück: die Haupuppe „Gaius“ ══════
var PW=84,PH=84,PX=38,PY=76,N0=-12,N1=19,HK=26;   // Zelle, Fußpunkt, Ausschlag am Scheitel in Punkten, Kopfzelle
function biege(h){return Math.pow(Math.max(0,h-6)/50,1.25)}   // Anteil des Ausschlags in der Höhe h über dem Boden
function rumpfMalen(g){var i,y,J=['#b5925e','#a17f4e','#8b6b40','#6e5231'],O='#33220f';
 R(g,PX-3,PY-60,6,56,O);R(g,PX-2,PY-60,4,56,'#6e4c2a');R(g,PX-2,PY-60,1,56,'#94693b');R(g,PX+1,PY-58,1,54,'#4c3219');                                              // Pfahl
 for(i=0;i<5;i++)R(g,PX-3+(i&1)*3,PY-22+i*4,3,1,'#33220f');                                                                                                    // Kerben
 R(g,PX-25,PY-42,50,5,O);R(g,PX-24,PY-41,48,3,'#7a5630');R(g,PX-24,PY-41,48,1,'#a07844');                                                                          // Querholz
 [[-1,-30],[1,21]].forEach(function(a){var x=PX+a[1];for(i=0;i<11;i++){var l=6+(hs(i,a[0]+3,151)*6|0);R(g,a[0]<0?x-l+6:x+3,PY-45+i,l,1,STROH[(i+(hs(i,2,152)*3|0))%4])}R(g,x+(a[0]<0?4:1),PY-46,4,12,'#5e4426');R(g,x+(a[0]<0?5:2),PY-46,1,12,'#a98c57')});   // Strohhände, abgebunden
 for(i=0;i<26;i++){var sx=PX-11+i*22/26|0,sl=6+(hs(i,1,153)*9|0);R(g,sx,PY-20,1,sl,STROH[(hs(i,2,153)*4)|0])}                                                        // Stroh unten heraus
 for(y=0;y<30;y++){var b=y<3?8+y:y<14?12:12-((y-14)>>3)+(y>24?1:0),fr=y>26?(hs(y,3,154)*3|0):0,yy=PY-48+y;R(g,PX-b-1,yy,2*b+2-fr,1,O);R(g,PX-b,yy,2*b-fr,1,J[1]);R(g,PX-b,yy,4,1,J[0]);R(g,PX+b-6-fr,yy,4,1,J[2]);R(g,PX+b-2-fr,yy,2,1,J[3]);
  if(y%2)for(i=0;i<4;i++)R(g,PX-b+2+(hs(y,i,155)*(2*b-4)|0),yy,1,1,i&1?'#8b6b40':'#c4a26c')}                                                                       // Sackleinen mit Gewebe
 R(g,PX-12,PY-49,24,1,O);[[-38,2],[-27,-1]].forEach(function(q){for(i=0;i<24;i++){var d=q[1]>0?i>>3:-(i>>3);R(g,PX-12+i,PY+q[0]+d,1,3,i%4<2?'#c8ad74':'#8d7443');R(g,PX-12+i,PY+q[0]+d+3,1,1,'rgba(30,18,8,.45)')}});   // Seile
 R(g,PX+2,PY-33,8,7,'#3d2413');R(g,PX+3,PY-32,6,5,'#74482a');for(i=0;i<4;i++){R(g,PX+1+i*3,PY-34,1,2,'#d9c9a0');R(g,PX+1+i*3,PY-26,1,2,'#d9c9a0')}                    // Lederflicken
 for(i=0;i<9;i++){R(g,PX-9+i,PY-25+(i*.7|0),2,1,'#2a1a0c');if(i%3===1)R(g,PX-8+i,PY-24+(i*.7|0),1,3+(i&1),STROH[i%3])}                                                  // Hiebspuren, Stroh quillt
 for(i=0;i<6;i++)R(g,PX-10+i,PY-44+i,2,1,'#2a1a0c');R(g,PX-5,PY-40,2,2,STROH[0]);R(g,PX+3,PY-44,5,1,'#2a1a0c');
 R(g,PX-10,PY-31,5,3,'#4a2418');R(g,PX-9,PY-28,2,4,'#4a2418');R(g,PX-6,PY-28,1,2,'#4a2418');                                                                       // alter Fleck (nicht seiner)
 for(i=0;i<9;i++)R(g,PX+4+i,PY-47+i,3,2,i%3?'#e9e2cf':'#c9c0a8');R(g,PX+10,PY-40,3,3,'#e9e2cf')}                                                                 // tadelloser Verband
function kopfMalen(g,o){var J=['#c9a873','#b5925e','#977546','#73562f'],O='#33220f',i,y;   // Mitte 13,13 in 26 × 26
 for(i=0;i<9;i++)R(g,8+i+(i>4?1:0),1+(hs(i,1,161)*3|0),1,5,STROH[i%4]);
 for(y=0;y<18;y++){var b=y<2?5+y*2:y<14?9:9-(y-13);R(g,13-b-1,4+y,2*b+2,1,O);R(g,13-b,4+y,2*b,1,J[1]);R(g,13-b,4+y,4,1,J[0]);R(g,13+b-5,4+y,3,1,J[2]);R(g,13+b-2,4+y,2,1,J[3]);if(y%2)R(g,13-b+2+(hs(y,2,162)*(2*b-4)|0),4+y,1,1,'#a3814f')}
 R(g,7,22,12,2,'#8d7443');R(g,8,22,10,1,'#c8ad74');for(i=0;i<6;i++)R(g,8+i*2,24,1,1+(i&1),STROH[i%3]);
 R(g,4,7,18,3,'#efe8d6');R(g,4,9,18,1,'#c9c0a8');R(g,17,6,3,5,'#efe8d6');R(g,18,7,1,3,'#b9ae92');                                                                     // Stirnverband mit Schleife
 R(g,8,12,3,3,'#1d120a');R(g,8,12,1,1,'#f3e2b8');[[14,11],[15,12],[16,13],[16,11],[14,13]].forEach(function(p){R(g,p[0],p[1],1,1,'#1d120a')});                       // ein Auge, ein Kreuz
 R(g,8,18,2,1,'#1d120a');R(g,10,19,5,1,'#1d120a');R(g,15,18,1,1,'#1d120a');R(g,16,17,1,1,'#1d120a');[10,12,14].forEach(function(x){R(g,x,18,1,3,'#4a331c')});            // genähtes Lächeln
 R(g,6,15,2,1,'#a8604a');R(g,12,15,1,2,'#73562f')}
function puppeAn(K){
 var DX0=DX,DY0=DY,n=N1-N0+1,roh=D.createElement('canvas'),st=U.leinwand(PW*n,PH),g=st.getContext('2d'),i,y;roh.width=PW;roh.height=PH;rumpfMalen(roh.getContext('2d'));g.imageSmoothingEnabled=false;
 for(i=0;i<n;i++)for(y=0;y<PH;y++){var h=PY-y,d=Math.round((N0+i)*biege(h)),s=h>30&&Math.abs(N0+i)>11?1:0;g.drawImage(roh,0,y,PW,1,i*PW+d,y+s,PW,1)}
 // Kopf: 16 Drehungen zum Rollen, 2 × 5 Neigungen auf dem Pfahl (richtig und verkehrt herum)
 var kr=D.createElement('canvas'),ko=U.leinwand(HK*26,HK),k=ko.getContext('2d');kr.width=kr.height=26;kopfMalen(kr.getContext('2d'));k.imageSmoothingEnabled=false;
 for(i=0;i<26;i++){k.save();k.translate(i*HK+13,13);k.rotate(i<16?i*Math.PI/8:(i-(i<21?18:23))*.13+(i<21?0:Math.PI));k.drawImage(kr,-13,-13);k.restore()}
 var fu=U.leinwand(56,22),f=fu.getContext('2d');R(f,4,15,50,5,'rgba(0,0,0,.3)');R(f,9,18,40,3,'rgba(0,0,0,.2)');R(f,7,9,42,6,'#33220f');R(f,8,10,40,4,'#6e4c2a');R(f,8,10,40,1,'#94693b');R(f,24,3,8,17,'#33220f');R(f,25,3,6,16,'#5c3e21');R(f,25,3,1,16,'#94693b');
 [[4,11,9,6],[14,13,8,6],[33,13,9,6],[42,11,9,5]].forEach(function(q,j){R(f,q[0],q[1],q[2],q[3],'#2c2520');R(f,q[0]+1,q[1],q[2]-2,q[3]-1,['#7a6a5a','#6e604f','#857463','#655848'][j]);R(f,q[0]+2,q[1],q[2]-5,1,'#9b8a76')});R(f,21,6,14,3,'#3a3a3e');R(f,21,6,14,1,'#77787f');   // Fußkreuz mit Steinen und Eisenring
 var P={a0:0,t0:-99,a1:0,t1:-99,kopf:'drauf',falsch:false,zeit:0,aus:0,ko:0,or:0,kx:DX,ky:DY-58,kvx:0,kvy:0,dreh:0,zahl:0,letzt:-99,dr:0,st:0,A:root.L4ATTACKEN?root.L4ATTACKEN.antwort():null};   // A, dr, st: UG3c (Antwort je Attacke, gedrückt, gestoßen)
 function amt(tab,v){return P.a0*ausschlag(tab,P.zeit-P.t0-v)+P.a1*.5*ausschlag(tab,P.zeit-P.t1-v)}
 P.treffer=function(s,ri,art){if(art&&P.A){P.A.treffer(s,ri,art);if(art!=='zug'){P.zahl++;P.letzt=P.zeit}P.art=art;P.rechne();P.lage()}else{P.a1=P.a0*Math.max(0,1-(P.zeit-P.t0));P.t1=P.t0;P.a0=s*ri*17;P.t0=P.zeit;P.letzt=P.zeit;P.zahl++;P.rechne()}if(art==='sand')return;if(art==='zug')ri=-ri;
  teile.wirf({bereich:'dummies',art:'stroh',x:DX-6,y:DY-36,boden:DY+8,n:Math.round(4+s*5),richtung:ri,staerke:.6+s*.5});teile.wirf({bereich:'dummies',art:'staub',x:DX-9,y:DY-35,boden:DY,n:2,richtung:-ri});teile.wirf({bereich:'dummies',art:'splitter',x:DX-10,y:DY-34,boden:DY+10,n:s>.8?2:1,richtung:-ri,staerke:.6})};
 P.rechne=function(){P.aus=Math.max(N0,Math.min(N1,amt(pendel('puppe'),0)));P.ko=amt(pendel('kopf'),.05);P.or=amt(pendel('kette'),.03);
  if(P.A){P.aus=Math.max(N0,Math.min(N1,P.aus+P.A.kipp));P.ko+=P.A.kopf;P.or+=P.A.kopf*.7;P.dr=Math.round(P.A.druck);P.st=Math.round(P.A.stoss)}};
 P.abschlagen=function(){P.kopf='flug';P.kx=DX+P.aus;P.ky=DY-62;P.boden=DY+13;P.kvx=60;P.kvy=-120;P.dreh=P.falsch?8:0;teile.wirf({bereich:'dummies',art:'stroh',x:DX+4,y:DY-52,boden:DY+10,n:12,richtung:1,staerke:1.1})};
 P.takt=function(dt){P.zeit+=dt;if(P.A)P.A.takt(dt);P.rechne();
  if(P.kopf==='flug'){P.kvy+=360*dt;P.kx+=P.kvx*dt;P.ky+=P.kvy*dt;P.dreh+=P.kvx*dt/4.6;if(P.ky>P.boden-9){P.ky=P.boden-9;if(P.kvy>60){P.kvy*=-.42;P.kvx*=.8;teile.wirf({bereich:'dummies',art:'staub',x:P.kx,y:P.boden-2,boden:P.boden,n:2})}else{P.kvy=0;P.kvx-=P.kvx*2.1*dt;if(P.kvx<5){P.kvx=0;P.kopf='liegt'}}}}
  P.lage()};
 P.lage=function(){var q=KL.rect;if(P.kopf==='drauf'){var b=biege(58);P.kx=DX+P.st+P.aus*b+P.ko*.18;P.ky=DY-59+P.dr+(Math.abs(P.aus)>11?1:0);KL.fy=DY+.3}else if(P.kopf!=='hand')KL.fy=P.boden;
  q.x=Math.round(P.kx)-14;q.y=Math.round(P.ky)-14;q.w=28;q.h=28};
 K.leben({id:'ug1-puppe',rect:{x:DX-PX-14,y:DY-PY,w:PW+28,h:PH+8},fps:30,ebene:'sortiert',fy:DY,male:function(g){var DX=DX0+P.st,DY=DY0;g.drawImage(fu,DX-28,DY-16);
  var a=Math.round(P.aus),i=Math.max(0,Math.min(n-1,a-N0));g.drawImage(st,i*PW,0,PW,PH,DX-PX,DY-PY+P.dr,PW,PH-P.dr);DY+=P.dr;   // gedrückt: Fuß bleibt stehen
  var hx=DX-6+Math.round(a*biege(36)),s=Math.max(-4,Math.min(4,Math.round(P.or*.3)));   // Orden am Band und Seilenden schwingen nach
  R(g,hx-1,DY-44,2,3,'#8e2a1c');R(g,hx+1,DY-44,2,3,'#c8b48a');R(g,hx+(s>>1),DY-41,2,2,'#8e2a1c');R(g,hx-2+s,DY-39,5,5,'#7c5a14');R(g,hx-1+s,DY-40,3,7,'#7c5a14');R(g,hx-1+s,DY-39,3,5,'#e0b23c');R(g,hx-1+s,DY-38,1,2,'#fbe7a0');
  for(var e=0;e<2;e++){var ex=DX+(e?22:-22)+Math.round(a*biege(38));for(var u=0;u<9;u++)R(g,ex+Math.round(s*(e?.8:1)*u*u/50),DY-34+u,u>6?2:1,1,u&1?'#8d7443':'#c8ad74')}}});
 var KL=K.leben({id:'ug1-kopf',rect:{x:DX-14,y:DY-73,w:28,h:28},fps:30,ebene:'sortiert',fy:DY+.3,male:function(g){var i;
  if(P.kopf==='drauf')i=(P.falsch?23:18)+Math.max(-2,Math.min(2,Math.round((P.ko*.8+P.aus*.2)/5)));else{i=((Math.round(P.dreh)%16)+16)%16;if(P.kopf!=='hand'){var sb=Math.max(2,9-(P.boden-9-P.ky>>3));R(g,Math.round(P.kx)-sb,P.boden-1,2*sb,2,'rgba(0,0,0,.3)')}}
  g.drawImage(ko,i*HK,0,HK,HK,Math.round(P.kx)-13,Math.round(P.ky)-13,HK,HK)}});
 P.KL=KL;K.gehkarte.setze({x:DX-20,y:DY-10,w:40,h:16},2);
 K.ort({id:'ug-puppe',name:T('ort.puppe').name,sub:T('ort.puppe').sub,platzhalter:false,rect:{x:DX-24,y:DY-72,w:48,h:78},tuer:{x:DX,y:DY+30},anker:{x:DX,y:DY-76}});
 return P}
// Wand hinter der Puppe: Strichliste (zählt wirklich), Regal mit Ersatzköpfen
function dekoAn(K){var fy=rect('dummies').y,c=U.leinwand(104,58),z={p:214,g:9};
 z.neu=function(){var g=c.getContext('2d'),t=T('strich');g.clearRect(0,0,104,58);R(g,0,2,104,55,'#3a2616');R(g,1,3,102,53,'#7a5a34');R(g,4,6,96,47,'#20211f');R(g,4,6,96,1,'#0f100e');fleck(g,60,40,9,3,'rgba(207,201,186,.1)');g.textBaseline='top';g.font='9px "AT3 Text",monospace';g.fillStyle=KREIDE;g.textAlign='left';g.fillText(t[0],8,10);g.fillText(t[1],8,23,64);g.textAlign='right';g.fillText(String(z.p),97,10);g.fillText(String(z.g),97,23);g.textAlign='left';g.fillStyle='#9d988b';g.fillText(t[2],8,39,90);R(g,8,34,88,1,'#77736a');R(g,86,52,8,2,'#e8e2d2');K.neuStelle('ug1-strichliste')};
 K.bild({id:'ug1-strichliste',x:DX-83,y:fy-66,w:104,h:58,ebene:'hinten',flach:true,img:c});z.neu();return z}
function regalAn(K){var fy=rect('dummies').y,x=DX+96;K.bild({id:'ug1-regal',x:x,y:fy-50,w:112,h:48,ebene:'hinten',flach:true,male:function(g){R(g,0,34,112,5,'#2a1a0e');R(g,1,34,110,3,'#8a6338');R(g,1,34,110,1,'#b08a55');R(g,10,39,4,7,'#4a331c');R(g,98,39,4,7,'#4a331c');R(g,0,39,112,2,'rgba(0,0,0,.3)');
  [0,1,2,3].forEach(function(i){g.save();g.beginPath();g.rect(i*27,0,27,34);g.clip();g.translate(i*27+1,8);if(i===1){g.translate(26,0);g.scale(-1,1)}if(i===3){R(g,5,6,16,20,'#33220f');R(g,6,7,14,19,'#7d7a74');R(g,6,7,4,19,'#a5a29a');R(g,7,14,11,3,'#15100c');R(g,12,14,2,10,'#15100c');R(g,11,0,4,7,'#8e2a1c');R(g,10,2,1,4,'#b23c12')}else{kopfMalen(g);if(i===2){R(g,7,11,11,3,'#1d120a');R(g,11,12,4,1,'#c9a873')}if(i===1)R(g,9,17,7,4,'#1d120a')}g.restore()});   // der Zweite schreit, der Dritte trägt Balken, der Vierte ist nur ein Helm
  schrift(g,T('koepfe'),56,40,9,KREIDE,'center')}})}

// Der Übende: schlagen, verschnaufen, dem Kopf nachlaufen
function uebender(K,w,P,Z){var f=U.figur({id:'ug1-uebt',name:w.name,bild:w.bild,x:GX,fy:DY+1,tippen:function(){U.hinweis(w.name+' '+T(S.z==='schlagen'||S.z==='pause'||S.z==='attacke'?(w.extra?'figur.extra':'figur.uebt'):'figur.kopf'))}});f.bw=72;f.bh=100;
 var S={z:'pause',warte:.6,rest:3,bisKopf:5,nr:0,l:{tempo:1,streifen:{n:12,treffer:7}},st:null,b:null,ziel:null,weg:0};
 function bild(){var LL=root.L4LEUTE;if(!S.b)S.b=LL&&LL.bild?LL.bild(w.id)||w.bild:w.bild;if(!S.b||S.st)return;var b=S.b;
  if(!(b.n>=16)){b=LL&&LL.uebung?LL.uebung(w.id,'sparren'):null;if(!b)return;b=altesMass(b);LL.uebungFrei(w.id)}      // UG0: die Schlagbilder 12–15 sind ein eigener Streifen
  S.st=streifen(b);S.l.streifen=S.st}
 function steh(col,row){f.b=S.b;f.row=row||0;f.col=col==null?8:col}
 function geh(x,y,dann){S.z='geht';S.ziel=[x,y];S.dann=dann}
 function text(k){var a=T(k);if(Array.isArray(a))sage(S.z==='aufsetzen'?f.x-34:f.x,S.z==='aufsetzen'?DY-64:f.fy-MASS-12,a[hs(S.nr,k.length,171)*a.length|0],2.6,S.z==='aufsetzen'?null:kopfVon({f:f}))}
 f.zustand=S;
 // UG3c: alle Attacken (keller-attacken.js). Der Kopf fällt nur beim letzten Treffer einer Attacke oder Combo ab, dann hört er auf und holt ihn
 var A=root.L4ATTACKEN&&root.L4LEUTE&&root.L4LEUTE.uebung?root.L4ATTACKEN.neu({id:w.id,seed:U.seed|0,bereich:'dummies',platz:0,richtung:0,anlauf:40,ort:function(){return[f.x,f.fy]},
  ab:function(h){S.nr++;S.bisKopf-=h.n;if(S.bisKopf>0||!h.kopf||P.kopf!=='drauf')return false;P.abschlagen();return true}}):null;
 if(A){S.A=A;S.z='attacke';S.bisKopf=16}
 function attacke(){if(!A.b){steh(8);return}
  if(A.z!=='schlag'&&Math.abs(f.xf-DX+A.stand)>1){geh(DX-A.stand,DY+5,'attacke');return}      // Abstand passend zu seiner Waffe
  if(A.z==='still'){if(P.kopf!=='drauf'){S.z='staunt';S.warte=1.5;Z.p++;Z.neu();steh(11);f.x=Math.round(f.xf);text('kopf.ab');return}A.weiter()}
  f.b=A.b;f.row=0;f.col=A.col;f.x=Math.round(f.xf)+A.vor;f.bw=Math.max(A.b.ax,A.b.cw-A.b.ax)*(A.b.k||1);f.bh=A.b.ay*(A.b.k||1)+4}
 f.takt=function(dt){if(A){if(!S.b)S.b=root.L4LEUTE.bild(w.id)||w.bild;A.takt(S.z==='attacke'?dt:0);if(S.z==='attacke'){attacke();return}f.bw=72;f.bh=100}else bild();var l=S.l;
  if(S.z==='schlagen'){if(S.st){f.b=S.st;f.row=0}var e=schlagfolge(l,dt);f.col=S.st?l.col:8;
   if(e==='treffer'){S.nr++;S.bisKopf--;S.staerke=.55+hs(S.nr,2,172)*.35;var ab=S.bisKopf<=0;treffer({bereich:'dummies',platz:0,staerke:ab?1:S.staerke,richtung:1});if(ab)P.abschlagen()}
   else if(e==='ende'){if(P.kopf!=='drauf'){S.z='staunt';S.warte=1.5;Z.p++;Z.neu();steh(11);text('kopf.ab')}else if(--S.rest>0){l.tempo=.92+hs(S.nr,4,173)*.22;schlag(l)}else{S.z='pause';S.warte=.5+hs(S.nr,5,174)*1.1}}return}
  if(S.z==='pause'){S.warte-=dt;if(S.st){f.b=S.st;f.row=0;f.col=(P.zeit*1.6|0)&1&&S.warte<.8?1:0}else steh(8);if(S.warte<=0&&S.st){S.z='schlagen';S.rest=2+(hs(S.nr,6,175)*3|0);schlag(l)}return}
  if(S.z==='staunt'){S.warte-=dt;steh(S.warte>.7?11:10);if(S.warte<=0&&P.kopf==='liegt')geh(P.kx-11,P.boden+3,'buecken');return}
  if(S.z==='geht'){var dx=S.ziel[0]-f.xf,dy=S.ziel[1]-f.yf,d=Math.hypot(dx,dy),v=46*dt;if(d<=v){f.xf=S.ziel[0];f.yf=S.ziel[1];S.z=S.dann;S.warte=S.dann==='buecken'?.7:S.dann==='aufsetzen'?1.1:0}else{f.xf+=dx/d*v;f.yf+=dy/d*v;S.weg+=v;f.b=S.b;f.row=dx<0?1:0;f.col=Math.floor(S.weg/4.2)&7}lage();return}
  if(S.z==='buecken'){S.warte-=dt;steh(9,0);if(S.warte<.35&&P.kopf==='liegt'){P.kopf='hand';P.dreh=P.falsch?0:8}lage();if(S.warte<=0)geh(DX-13,DY+9,'aufsetzen');return}
  if(S.z==='aufsetzen'){S.warte-=dt;steh(8,0);if(S.warte<.75&&P.kopf==='hand'){P.kopf='drauf';P.falsch=!P.falsch;P.a0=4;P.t0=P.zeit;text(P.falsch?'kopf.falsch':'kopf.richtig')}lage();if(S.warte<=0)geh(A?DX-A.stand:GX,A?DY+5:DY+1,'zurueck');return}
  if(S.z==='zurueck'){if(A){S.z='attacke';S.bisKopf=14+(hs(S.nr,7,176)*12|0);A.weiter();lage();return}S.z='pause';S.warte=1.2;S.bisKopf=5+(hs(S.nr,7,176)*5|0);lage()}};
 f.xf=GX;f.yf=DY+1;
 function lage(){f.x=Math.round(f.xf);f.y=f.fy=Math.round(f.yf);if(P.kopf==='hand'){var heb=S.z==='aufsetzen'?Math.min(1,(1.1-S.warte)/.35):S.z==='buecken'?-.5:0;P.kx=f.x+(f.row?-13:13);P.ky=f.fy-27-heb*28;P.KL.fy=f.fy+.4}}
 return f}
bereich({id:'dummies',plaetze:[[GX,DY+1,0]],uebung:'hauen',geraete:[],male:function(K){var P=puppeAn(K);this.geraete=[P];this.P=P;this.Z=dekoAn(K);regalAn(K)},
 leute:function(K,l){this.f=l.length?uebender(K,l[0],this.P,this.Z):null},takt:function(dt){this.P.takt(dt);if(this.f)this.f.takt(dt)}});

// Wer laut Plan trainiert, für den aber noch keine Halle offen ist, wartet an der Treppe und schaut zu
var WARTE=[[232,212,0],[262,232,0],[206,238,0],[92,196,0],[176,222,0],[244,262,0],[356,284,0],[540,232,1],[572,214,1],[520,262,1]];
function wartende(K,l){return l.slice(0,WARTE.length).map(function(w,i){var p=WARTE[i],f=U.figur({id:'ug1-wartet-'+i,name:w.name,bild:w.bild,x:p[0],fy:p[1],text:T('figur.wartet')});f.row=p[2];
 f.takt=function(){if(!f.b&&root.L4LEUTE)f.b=root.L4LEUTE.bild(w.id);var h=Math.floor(uhr/2.1+i*.63);f.col=hs(i,h,181)<.3?(h&1?10:11):8};return f})}

// ══════ Karte ══════
var uhr=0,FIG=[];
// Übersicht: von weitem trägt jede Halle ihren Namen groß (Bild einmal gezeichnet, sichtbar nur bei kleinem Zoom)
function namenAn(K){var an=false;IDS.forEach(function(id){if(id==='stairs')return;var r=rect(id),c=U.leinwand(10,10),g=c.getContext('2d'),px=34;g.font=px+'px "AT3 Text",monospace';var z=umbruch(g,T('ort.'+id).name,r.w-24),mx=0;z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});
  var w=Math.min(r.w,Math.ceil(mx)+10),h=z.length*36+4,x=Math.round(r.x+r.w/2-w/2),y=Math.round(r.y-12-h/2);c.width=w;c.height=h;g=c.getContext('2d');g.font=px+'px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';z.forEach(function(q,i){g.fillStyle='#120b06';for(var a=0;a<8;a++)g.fillText(q,w/2+Math.round(Math.cos(a*.785)*3),2+i*36+Math.round(Math.sin(a*.785)*3));g.fillStyle='#f3dfa8';g.fillText(q,w/2,2+i*36)});
  K.leben({id:'ug1-name-'+id,rect:{x:x,y:y,w:w,h:h},fps:.2,ebene:'oben',male:function(g){if(an)g.drawImage(c,x,y)}})});
 return function(){var n=K.kamera().z<.55;if(n!==an){an=n;K.neuZeichnen()}}}
// Leute ohne UG3a (Notausschalter ?ug3a=0): wer laut Plan trainiert, auf die Plätze aus L4KPLAN (UG3b); ist gerade niemand dran, machen zwei Überstunden, damit an Puppe und Schießbahn etwas zu sehen ist
function musterLeute(K,off){var l=U.leute('keller').filter(function(e){return e.tat==='keller'}),LL=root.L4LEUTE;if(!l.length&&LL&&LL.liste){l=LL.liste().filter(function(q){return q.tat!=='medicus'}).slice(0,DEF.range?2:1).map(function(e){return{id:e.id,name:e.name,bild:LL.bild(e.id),extra:true}})}
 var VT=verteilt(l);
 off.forEach(function(id){var d=DEF[id];if(d.leute)d.leute(K,VT[id]||[])});FIG=wartende(K,VT.rest);UEBT=VT.dummies.length?VT.dummies[0].name:null;}
// UG3a: wer gerade unten ist (Tagesplan aus der laufenden Uhr, oben steht die Schleife still) und wo er übt
var WER={},SICHT={},HINTEN={},WUNSCH=0,SCHICHT={slot:-1,t:-99,da:false,ruf:0,max:0},SCHICHT_S=30,OFFENE=[];
function imKeller(){var LL=root.L4LEUTE,P=root.L4PLAN,q=LL&&LL.quelle?LL.quelle():null;if(!q||!P)return null;var L=[],id;for(id in q.per)L.push({id:+id,z:q.per[id]});
 var G=LL.glocke,ruf=G?G.nr():0;
 return{seed:q.seed,ruf:ruf,slot:ruf?G.slot():Math.floor(q.uhr/P.SLOT),leute:function(){var R=P.alle(q.seed,L,q.uhr);return L.filter(function(e){return R[e.id]&&R[e.id].tat==='keller'||ruf&&G.ruft(e.z)}).map(function(e){var z=e.z,K=root.L4KPLAN,p=K&&K.person&&z.ks?K.person(e.id,z,Math.floor(q.uhr/P.TAG)):z;      // UG2b: Klasse, Schwächen und Waffe vom Tagesanfang, dieselben wie beim Lernen
  return{id:e.id,name:z.name||('Gladiator '+e.id),klasse:p.klasse,hp:z.hp,befehl:z.tb||null,schwach:p.schwach,waffe:p.waffe||null,nacht:p.nacht,bild:LL.bild(e.id)}})}}}
// Wer laut L4KPLAN in eine noch gesperrte Halle gehört, übt an einer offenen: Fernkämpfer zuerst an der Schießbahn, Angeschlagene schauen zu, die übrigen in die Grube und an die Puppen
function umsetzen(V,L,slot){var O={},voll={},heim=[],rest=[];IDS.forEach(function(id){O[id]=[];voll[id]={}});
 function hin(e,b,p,x){voll[b][p]=1;O[b].push(Object.assign({},e,{bereich:b,platz:p,partner:null,seite:null},x))}
 function frei(b,von,n,e){if(!DEF[b])return-1;var st=hs(e.id,slot>>5,191)*n|0;for(var i=0;i<n;i++){var p=von+(st+i)%n;if(!voll[b][p])return p}return-1}
 function paar(e){if(!DEF.pit)return-1;var st=hs(e.id,slot>>5,192)*8|0;for(var i=0;i<8;i++){var p=(st+i)%8;if(!voll.pit[2*p]&&!voll.pit[2*p+1])return p}return-1}
 L.forEach(function(e){var v=V[e.id];if(v&&root.L4NACHTSCHULE&&root.L4NACHTSCHULE.BEREICHE[v.bereich])return;if(v&&DEF[v.bereich]&&v.platz>=0)hin(e,v.bereich,v.platz,v);else heim.push(e)});
 heim.sort(function(a,b){return hs(a.id,slot,193)-hs(b.id,slot,193)||a.id-b.id});var gast=0,k=0;
 while(heim.length){var e=heim.shift(),p=-1;k++;
  if(e.klasse==='Fernkämpfer'&&(p=e.waffe==='crossbow'?frei('range',4,2,e):frei('range',0,6,e))>=0){hin(e,'range',p);continue}
  if((e.hp!=null&&e.hp<70||L.length>7&&k%5===0)&&gast<8&&(p=frei('pit',16,8,e))>=0){gast++;hin(e,'pit',p,{zuschauer:true});continue}
  if(k%4===2&&L.length>4&&(p=frei('range',0,6,e))>=0){hin(e,'range',p);continue}      // damit auch dort jemand übt, einer von vieren
  var gegner=-1;for(var i=0;i<heim.length&&gegner<0;i++)if(!(heim[i].hp<70))gegner=i;
  p=gegner>=0?paar(e):-1;var d=frei('dummies',0,12,e);
  if(p>=0&&(d<0||O.pit.length<=O.dummies.length*1.3)){var g=heim.splice(gegner,1)[0];hin(e,'pit',2*p,{partner:g.id,seite:0});hin(g,'pit',2*p+1,{partner:e.id,seite:1})}
  else if(d>=0)hin(e,'dummies',d);else if((p=frei('pit',16,8,e))>=0){gast++;hin(e,'pit',p,{zuschauer:true})}else rest.push(e)}
 O.rest=rest;return O}
function auswahl(O,max,wunsch){var A=[],n=0,b,S={},H={};for(b in O)n+=O[b].length;if(n<=max)return{S:O,H:H};
 for(b in O){S[b]=[];var da={},G=[];O[b].forEach(function(e){if(da[e.id])return;var g=[e];da[e.id]=1;if(e.partner!=null)O[b].forEach(function(p){if(p.id===e.partner&&!da[p.id]){da[p.id]=1;g.push(p)}});
   G.push({b:b,L:g,r:g.some(function(x){return x.id===wunsch})?-2:g.some(function(x){return x.befehl===true})?-1:hs(Math.min.apply(null,g.map(function(x){return x.id})),7,194)})});
  G.sort(function(x,y){return x.r-y.r||x.L[0].id-y.L[0].id});G.forEach(function(g,i){g.k=g.r===-2?-9:b==='rest'?9+i:i?(i+.5)/G.length:-1;A.push(g)})}      // jede Halle zuerst eine Gruppe, dann alle anteilig
 A.sort(function(x,y){return x.k-y.k||x.r-y.r||x.L[0].id-y.L[0].id});n=0;A.forEach(function(g){if(n+g.L.length<=max){n+=g.L.length;g.an=true;g.L.forEach(function(e){S[g.b].push(e)})}else g.L.forEach(function(e){H[e.id]=1})});return{S:S,H:H}}
function verteilen(K,off,sofort){var q=imKeller();if(!q)return;if(!sofort&&root.L4KELLERBAND&&root.L4KELLERBAND.haelt(q.ruf!==SCHICHT.ruf))return;      /* KM4: wer gerade besungen wird, bleibt bis zum Ende des Lieds am Platz; die Glocke beendet das Lied am Taktende */var max=root.L4LEUTE.andrang?root.L4LEUTE.andrang.max():1e9,gleich=max===SCHICHT.max;if(!sofort&&!gleich&&SCHICHT.max>=0&&root.L4KSZENEN&&root.L4KSZENEN.haelt())return;
 if(!sofort&&gleich&&q.ruf===SCHICHT.ruf&&(q.slot===SCHICHT.slot||uhr-SCHICHT.t<SCHICHT_S||root.L4KSZENEN&&root.L4KSZENEN.haelt()))return;      /* UG6: eine laufende Szene spielt erst zu Ende; die Glocke wartet nicht */SCHICHT.slot=q.slot;SCHICHT.ruf=q.ruf;SCHICHT.t=uhr;SCHICHT.da=true;SCHICHT.max=max;
 var L=q.leute(),O=umsetzen(root.L4KPLAN.verteile(q.seed,q.slot,L),L,q.slot),alt=SICHT,W=auswahl(O,max,WUNSCH);WER=O;O=SICHT=W.S;HINTEN=W.H;
 off.forEach(function(id){var d=DEF[id];if(sofort&&d.leute)d.leute(K,O[id],{sofort:true,alle:O});else if(d.wechsel)d.wechsel(K,O[id],{sofort:!sichtbar(K,rect(id)),alle:O,vorher:alt})});
 FIG.forEach(function(f){K.entferne(f.id)});FIG=wartende(K,O.rest)}
// zweimal je Sekunde: wer der Bildmitte am nächsten steht, behält die volle Bildgröße (UG0)
function naheMelden(K){var LL=root.L4LEUTE,c=K.kamera();if(!LL||!LL.nahe)return;var a=K.figuren().filter(function(f){return f.pid!=null});a.forEach(function(f){f.fern=Math.abs(f.x-c.x)+Math.abs(f.fy-c.y)});LL.nahe(a.sort(function(x,y){return x.fern-y.fern}).map(function(f){return f.pid}))}
function anmelden(K){uhr=0;FIG=[];KAESTEN=[];teile.leeren();B.gehkarte(K,G,[{x:114,y:rect('stairs').y-58,w:28,h:66}]);
 Object.keys(BOGEN).forEach(function(id){var x=BOGEN[id][1],o=rect(BOGEN[id][0]),y=o.y+o.h-10,h=rect(id).y+4-y;K.gehkarte.setze({x:x-8,y:y,w:24,h:h},2);K.gehkarte.setze({x:x+BW-16,y:y,w:24,h:h},2)});   // im Bogen nur die Mitte: niemand steckt im Pfosten

 waende(K);eingang(K);if(root.L4NACHTSCHULE)root.L4NACHTSCHULE.tuer(K);var off=Object.keys(DEF);IDS.forEach(function(id){if(id!=='stairs'&&!DEF[id])sperre(K,id)});K.wegnetz(NETZ);B.ratte(K,{id:'ug1-ratte',x0:rect('range').x+16,x1:rect('range').x+600,fy:rect('range').y+1,seed:3});
 off.forEach(function(id){if(DEF[id].male)DEF[id].male(K,rect(id))});blaseAn(K);teileAn(K);var namen=namenAn(K);
 SCHICHT={slot:-1,t:-99,da:false,ruf:0,max:0};WER={};SICHT={};HINTEN={};WUNSCH=0;UEBT=null;OFFENE=off;
 if(root.L4KGRUBE&&root.L4KPLAN)verteilen(K,off,true);else musterLeute(K,off);
 var seit=9;U.takt(function(dt){uhr+=dt;seit+=dt;if(root.L4LEUTE&&root.L4LEUTE.andrang)root.L4LEUTE.andrang.bild('unten',root.performance.now()/1000);if(seit>.5){seit=0;namen();if(SCHICHT.da){verteilen(K,off,false);naheMelden(K)}}if(BLASE&&BLASE.rect.w&&uhr>BLASE.bis){BLASE.rect.x=-99;BLASE.rect.y=-99;BLASE.rect.w=BLASE.rect.h=0}
  for(var i=0;i<off.length;i++){var d=DEF[off[i]];if(d.takt&&sichtbar(K,rect(off[i])))d.takt(dt,uhr)}for(i=0;i<FIG.length;i++)FIG[i].takt();teile.takt(dt);kaestenSetzen()})}
var UEBT=null;
// UG3b: Verteilung auf die offenen Hallen. Platz und Bereich aus L4KPLAN.verteile (dieselbe Rechnung wie das Lernen). Wessen Halle noch abgesperrt ist, füllt Haupuppe (ein Platz im
// Musterstück) und freie Schießbahnen auf, der Rest wartet an der Treppe. Ohne kellerplan.js wie in UG1. Für Werkzeuge: L4KELLER.wer(id) → {klasse, hp, waffe}, L4KELLER.abschnitt.
function verteilt(l){var A=root.L4KELLER,P=root.L4KPLAN,S=root.AT3SPIEL,G=S&&S.glad,per=G&&G.per||{},V={},aus={dummies:[],rest:[]},belegt={},PL=root.L4PLAN;
 var ab=A.abschnitt!=null?A.abschnitt:Math.floor((PL&&S?PL.uhrVonTick(S.tick!=null?S.tick:(G&&G.heute|0)*12000):0)/45);
 if(P&&l.length&&!l[0].extra)try{V=P.verteile(U.seed!=null?U.seed:G?G.wseed|0:0,ab,l.map(function(w){var z=A.wer?A.wer(w.id):per[w.id]||{};w.klasse=z.klasse;if(!A.wer&&P.person&&per[w.id])return P.person(w.id,per[w.id],Math.floor(ab/32));      /* UG2b: Klasse und Schwächen vom Tagesanfang, wie beim Lernen */return{id:w.id,klasse:z.klasse,hp:z.hp,waffe:z.waffe}}))}catch(e){V={}}
 l.forEach(function(w){var v=V[w.id];if(v&&v.bereich==='range'&&DEF.range){w.platz=v.platz;belegt[v.platz]=1;(aus.range=aus.range||[]).push(w)}else if(v&&v.bereich==='dummies'&&!aus.dummies.length)aus.dummies.push(w);else aus.rest.push(w)});
 if(!aus.dummies.length&&aus.rest.length)aus.dummies.push(aus.rest.shift());
 if(DEF.range)[1,4,0,3,5,2].forEach(function(p){if(!belegt[p]&&aus.rest.length){var w=aus.rest.shift();w.platz=p;(aus.range=aus.range||[]).push(w)}});
 return aus}
function sichtbar(K,r){var a=K.welt(0,0),c=K.kamera(),b=K.welt(c.cw,c.ch);return r.x<b.x&&r.x+r.w>a.x&&r.y-WAND<b.y&&r.y+r.h>a.y}
if(root.addEventListener)root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='keller')return;var K=U.instanz(),o=K&&K.ortVon(d.id);if(o&&/^ug-/.test(d.id)&&d.id!=='ug-stairs'&&DEF[d.id.slice(3)]){var w=SCHICHT.da?(WER[d.id.slice(3)]||[]).filter(function(e){return !e.zuschauer}).map(function(e){return e.name}):UEBT?[UEBT]:[];
  o.tafel=w.length?T('uebt').replace('{n}',w.slice(0,6).join(', ')+(w.length>6?' +'+(w.length-6):'')):T(d.id==='ug-dummies'?'leer':'leer.sonst')}
 if(o&&/^ug-/.test(d.id)&&DEF[d.id.slice(3)]&&root.L4TIPPEN&&root.L4TIPPEN.einteilung)root.L4TIPPEN.einteilung().then(function(W){if(W)W.bereich(d.id.slice(3),D.querySelector('#ludus4 .l4u .l4karte'),d.id)}).catch(function(x){if(root.console)console.warn('UG5b:',x)});      // UG5b: Assign someone
 if(d.id==='ug-puppe')treffer({bereich:'dummies',platz:0,staerke:.35,richtung:1})});   // antippen: sie wackelt, sagt aber nichts
function karteAn(){var st=rect('stairs');U.karte({id:'keller',ort:'training-cellar',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:.95,fokus:{x:345,y:190},
 treppe:{rect:{x:96,y:st.y-80,w:64,h:92},tuer:{x:128,y:st.y+22},anker:{x:128,y:st.y-96},text:T('treppe')},
 boden:(function(){var li=[];IDS.forEach(function(id){var r=rect(id),a=id==='stairs'?202:BOGEN[id]?BOGEN[id][1]+BW+30:r.x+30;if(!(r.w<300&&BOGEN[id]))li.push([a,r.y+18,50]);if(id!=='stairs')li.push([r.x+r.w-(r.w<300&&BOGEN[id]?13:26),r.y+18,44])});li.push([DX-20,DY-4,84]);
  var platten=B.bodenMaler(G,{pfuetzen:[[250,290,7],[392,640,8],[1010,640,7],[486,960,8],[1130,958,9]],stufen:{x:96,w:64,y:st.y,n:3},knochen:[[1404,292],[58,628]]});
  return function(g,x,y,w,h){platten(g,x,y,w,h);grundMaler(g,x,y,w,h);li.forEach(function(l){var lx=l[0],ly=l[1],r=l[2];if(ly+r<y||ly-r>y+h||lx+r<x||lx-r>x+w)return;for(var s=4;s>=1;s--){var rr=r*s/4;for(var dy=-Math.round(rr*.55);dy<=rr*.55;dy+=2){var hw=Math.round(rr*Math.sqrt(Math.max(0,1-Math.pow(dy/(rr*.55),2))));if(hw>0)R(g,lx-hw,ly+dy,hw*2,2,'rgba(255,170,80,.055)')}}})}})(),
 anmelden:anmelden})}

root.L4KELLER={verteilt:verteilt,BEREICHE:BEREICHE,WAND:WAND,G:G,NETZ:NETZ,rect:rect,bereich:bereich,angemeldet:function(id){return !!DEF[id]},pendel:pendel,ausschlag:ausschlag,teile:teile,treffer:treffer,
 schlag:schlag,schlagfolge:schlagfolge,streifen:streifen,sage:sage,scheitel:scheitel,kopfVon:kopfVon,szene:function(s){SZENEN.push(s)},szenen:SZENEN,WARTE:WARTE,_def:DEF,umsetzen:umsetzen,schicht:function(){return WER},zuSehen:function(){return SICHT},hinten:function(id){return !!HINTEN[id]},auswahl:auswahl,vorziehen:function(id){var K=U.instanz();if(!K||U.offen()!=='keller'||!SCHICHT.da||!HINTEN[id])return false;WUNSCH=id;SCHICHT.max=-1;verteilen(K,OFFENE,false);return !HINTEN[id]},neuVerteilen:function(){var K=U.instanz();if(K&&U.offen()==='keller'&&SCHICHT.da)verteilen(K,OFFENE,false)},
 malen:{R:R,hs:hs,flaeche:flaeche,oval:oval,kasten:kasten,fleck:fleck,linie:linie,umriss:umriss,schrift:schrift,brett:brett,umbruch:umbruch,rumpf:rumpfMalen,kopf:kopfMalen,biege:biege,strichliste:dekoAn,regal:regalAn,STROH:STROH,SAND:SAND,BRETT:BRETT,BLUT:BLUT,KREIDE:KREIDE},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-keller-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;karteAn()}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('UG1 texts:',e)})};
})(typeof self!=='undefined'?self:this);
