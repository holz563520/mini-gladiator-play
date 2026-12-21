// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, SF3): Häuser Nord und Ost als echte, vorgezeichnete Gebäude statt der Platzhalter aus orte.js:
// Schmiede als Hülle (Esse, Schornstein, Vordach; die beweglichen Teile bringt SF4 in den Schmiedehof), Waffenkammer (Kellerabgang), Bogner (offener Laden mit Bögen
// an der Wand, Theke, Platz für Orontes), Beastrium (vergitterte Fenster, Abgang zu den Käfigen), Trainingskeller (Gewölbeeingang mit Fackeln), Ludus-Haus (Strohdach,
// Laubengang mit Bank), Lagerhaus (Heu, Kisten, Säcke, Karren) und Marktstand an der Mauer.
// · Pixelstil wie das 1.0-Spielfeld (Zeichenhilfen nach LA in ludus.js: Ziegelreihen, Putz mit Rissen, Bruchsteinsockel, Fenster mit Läden), volle Farben, Dächer immer
//   ausgefranst (Regel 23), keine gemalten Menschen oder Tiere (Regel 22: Ratten, Orontes und Wachen kommen als echte Figuren in SF6/SF7).
// · Größen in Figurenhöhen M = L4.MASS (Regel 9): Wand bis zur Traufe 1,9–2,2, Tür 1,4, Fenster Unterkante 0,6 / Höhe 0,4, Theke 0,5, Langbogen 1,05, Kurzbogen 0,75,
//   Reiterbogen 0,6, Pfeil 0,42, Köcher 0,35, Fass 0,45, Kiste 0,35, Heuballen 0,4, Wagenrad 0,45, Bank 0,25, Fackelflamme auf 1,3.
// · Überlappung (Regel 6): jedes Gebäude ist ein Bild mit ebene 'sortiert' und fy = Fuß der Vorderwand. Wo man unter oder hinter etwas stehen kann, ist es geteilt:
//   hinterer Teil mit fy = Fuß der Rückwand, vorderer Teil (Vordach, Pfeiler, Theke, Laubengang) mit fy = vordere Fußlinie. Schmiede (Vordach), Bogner (Laden),
//   Ludus (Laubengang). Kisten, Fässer, Heu und Karren vor dem Lagerhaus sind eigene kleine Bilder mit eigener Fußlinie. Sperrflächen je Teil mit L4.RAND zur Seite.
// · Leistung (Regel 5, 13): alles einmal vorgezeichnet über L4.bild(male), je Bild nur drawImage. Kein Leben, keine Figuren hier (Fackeln und Glut bewegt SF7).
// Notausschalter: ?sf3=0 (dann bleiben die Platzhalter aus orte.js).
(function(root){
'use strict';
var L4=root.L4;if(!L4||!L4.ortVon)return;
if(/[?&]sf3=0\b/.test(root.location&&root.location.search||''))return;
var M=L4.MASS,RAND=L4.RAND,FONT='"AT3 Text",monospace';
function m(f){return Math.round(f*M)}

// ── Zeichenhilfen (nur beim Vorzeichnen) ──
function hs(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
var BAND=null;   // Vorzeichnen in Streifen (siehe unten): Zeichnungen außerhalb des Streifens werden übersprungen
function R(g,x,y,w,h,c){if(BAND&&(y+h<BAND[0]||y>BAND[1]))return;if(c)g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function hex(a){return'#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16)}).join('')}
var FC={};   // Farben zwischenspeichern (Stufen zu 1/64), das Umrechnen war der größte Teil der Vorzeichenzeit
function sh(c,k){k=Math.round(k*64);var s=c+k;return FC[s]||(FC[s]=hex(rgb(c).map(function(v){return v*k/64})))}
function mx(a,b,t){t=Math.round(Math.max(0,Math.min(1,t))*64);var s=a+b+t;return FC[s]||(FC[s]=hex(rgb(a).map(function(v,i){return(v*(64-t)+rgb(b)[i]*t)/64})))}
function al(g,a,f){var o=g.globalAlpha;g.globalAlpha=a;f();g.globalAlpha=o}
function disc(g,x,y,r,c){if(BAND&&(y+r<BAND[0]||y-r>BAND[1]))return;g.fillStyle=c;var ri=Math.round(r);for(var dy=-ri;dy<=ri;dy++){var w=Math.round(Math.sqrt(Math.max(0,r*r-dy*dy)));g.fillRect(Math.round(x)-w,Math.round(y)+dy,w*2+1,1)}}
function oval(g,x,y,rx,ry,c){if(BAND&&(y+ry<BAND[0]||y-ry>BAND[1]))return;g.fillStyle=c;var ri=Math.round(ry);for(var dy=-ri;dy<=ri;dy++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));g.fillRect(Math.round(x)-w,Math.round(y)+dy,w*2+1,1)}}
function linie(g,x0,y0,x1,y1,c,d){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)R(g,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,d||1,d||1,c)}
function schatten(g,x,y,w,h){al(g,.26,function(){R(g,x,y,w,h,'#231d14')})}

// Wand: 'putz' (Verlauf links hell, Flecken, Risse, abgeplatzte Stellen mit Ziegeln), 'stein' (Quader), 'holz' (Bretter), 'bruch' (Bruchstein). o.russ, o.feucht, o.sockel.
function wand(g,o){var x=o.x,y=o.y,w=o.w,h=o.h,c=o.farbe,s=o.seed||1,i,yy,xx;
 if(o.art==='stein'||o.art==='bruch'){var br=o.art==='bruch';R(g,x,y,w,h,sh(c,.6));
  for(var row=0,yy0=y;yy0<y+h;row++){var rh=Math.min((br?7:8)+(hs(s+row)*4|0),y+h-yy0);
   if(!BAND||(yy0+rh>=BAND[0]&&yy0<=BAND[1]))for(xx=x-((row%2)*7)-(br?hs(s+row*3)*6|0:0);xx<x+w;){var bw=(br?8:12)+(hs(s+row*17+xx)*(br?10:9)|0),t=hs(s+row*31+xx*.7),cc=sh(c,.84+t*.28-.14*((xx-x)/w));
    var a0=Math.max(x,xx+1),a1=Math.min(x+w,xx+bw-1);if(a1>a0){R(g,a0,yy0+1,a1-a0,rh-2,cc);R(g,a0,yy0+1,a1-a0,1,sh(cc,1.13));if(br&&t>.5)R(g,a0,yy0+rh-2,a1-a0,1,sh(cc,.8));if(t>.92)R(g,a0+2,yy0+3,2,1,sh(cc,.72))}xx+=bw}yy0+=rh}}
 else if(o.art==='holz'){for(xx=x;xx<x+w;){var pw=Math.min(7+(hs(s+xx)*4|0),x+w-xx),t2=hs(s+xx*3.3),pc=sh(c,.85+t2*.28-.15*((xx-x)/w));
   R(g,xx,y,pw,h,pc);R(g,xx,y,1,h,sh(pc,1.15));R(g,xx+pw-1,y,1,h,sh(pc,.6));for(i=0;i<h/9;i++)if(hs(s+xx+i*7)>.6)R(g,xx+2,y+i*9+(hs(i+xx)*6|0),pw-4,1,sh(pc,.82));
   if(t2>.8)disc(g,xx+pw/2,y+h*hs(xx),1.5,sh(pc,.55));xx+=pw}
  R(g,x,y+4,w,4,sh(c,.62));R(g,x,y+4,w,1,sh(c,1.1));R(g,x,y+h-14,w,4,sh(c,.62));R(g,x,y+h-14,w,1,sh(c,1.1))}
 else{for(i=0;i<w;i++)R(g,x+i,y,1,h,mx(c,sh(c,.78),i/w*.55));
  for(i=0;i<w*h/80;i++){var px=x+2+hs(s+i)*(w-4),py=y+2+hs(s+i+50)*(h-4);R(g,px,py,2+hs(s+i+9)*5,1+hs(s+i+3)*2,hs(s+i+7)>.5?sh(c,.9):sh(c,1.06))}
  for(var k=0;k<(o.risse==null?2:o.risse);k++){var cx=x+10+hs(s+k+90)*(w-20),cy=y+3;for(i=0;i<12+hs(k)*16;i++){R(g,cx,cy,1,2,sh(c,.6));cx+=Math.round((hs(s+k*20+i)-.5)*3);cy+=2;if(cy>y+h-4)break}}
  (o.platzt||[]).forEach(function(p,j){var px2=x+p[0],py2=y+p[1];for(var r2=0;r2<p[3];r2+=4)for(var c2=0;c2<p[2];c2+=8){var ed=hs(s+j*9+r2+c2*.3);if((r2===0||r2>=p[3]-4||c2===0||c2>=p[2]-8)&&ed>.55)continue;R(g,px2+c2+((r2/4)%2)*4,py2+r2,7,3,ed>.5?'#a8644a':'#94543c');R(g,px2+c2+((r2/4)%2)*4,py2+r2,7,1,'#c08060')}
   R(g,px2-1,py2-1,p[2]+2,1,sh(c,.7))})}
 if(o.feucht)al(g,.22,function(){for(var i=0;i<w;i+=2)R(g,x+i,y+h-o.feucht-hs(s+i)*8,2,o.feucht+8,'#4e4632')});
 if(o.russ){var ga=g.globalAlpha;o.russ.forEach(function(r3){if(BAND&&(y+r3[1]>BAND[1]||y+r3[1]+r3[3]<BAND[0]))return;for(var i=0;i<r3[2]*r3[3]/7;i++){var a=hs(s+i*1.7),b=hs(s+i*2.9);g.globalAlpha=.25+.5*(1-b);R(g,x+r3[0]+a*r3[2],y+r3[1]+b*b*r3[3],2+hs(i)*3,2,'#1f1a16')}});g.globalAlpha=ga}
 if(o.sockel){var sh0=o.sockel;R(g,x,y+h-sh0,w,sh0,'#5e5a4c');for(var rw=0;rw*5<sh0;rw++)for(xx=x+(rw%2)*5,i=0;xx<x+w;i++){var sw=7+(hs(s+rw*40+i)*8|0),cc2=['#9b9682','#8a8572','#a7a28c','#7f7b68'][hs(s+rw*7+i*3)*4|0];R(g,xx+1,y+h-sh0+1+rw*5,Math.min(sw-1,x+w-xx-1),4,cc2);R(g,xx+1,y+h-sh0+1+rw*5,Math.min(sw-1,x+w-xx-1),1,sh(cc2,1.15));xx+=sw}}}

// Dach in Schrägsicht: Trapez (Walmdach) von yT bis yB, seitlich um ein eingezogen. art 'ziegel' | 'stroh' | 'brett'. Traufe und Ortgang ausgefranst (Regel 23:
// ungleiche Enden, mal ein fehlender Ziegel, Schattenreihe unter der Kante). sag: Durchhang in der Mitte. flicken: [x,y,w,h,'farbe'|'brett'], loch: [x,y,r], moos, russ.
function dach(g,o){var x0=o.x0,x1=o.x1,yT=o.yT,yB=o.yB,Hd=yB-yT,ein=o.ein!=null?o.ein:Math.round(Hd*.28),s=o.seed||1,c=o.farbe,art=o.art||'ziegel',sag=o.sag||0,i,xx;
 var bot=function(x){return yB+(sag?Math.round(Math.sin(Math.PI*Math.max(0,Math.min(1,(x-x0)/(x1-x0))))*sag):0)};
 var off=function(x,y){return sag?Math.round(Math.sin(Math.PI*Math.max(0,Math.min(1,(x-x0)/(x1-x0))))*sag*(y-yT)/Hd):0};
 if(o.schatten!==false)al(g,.3,function(){for(var x=x0;x<x1;x+=2)R(g,x,bot(x),2,6,'#231d14')});
 g.save();g.beginPath();g.moveTo(x0+ein,yT);g.lineTo(x1-ein,yT);if(sag)for(var x=x1;x>=x0;x-=6)g.lineTo(x,bot(x)+1);else{g.lineTo(x1,yB+1);g.lineTo(x0,yB+1)}g.closePath();g.fillStyle=sh(c,.55);g.fill();g.clip();
 var tw=art==='ziegel'?9:art==='brett'?14:3,th=art==='ziegel'?5:art==='brett'?6:3;
for(var row=0,yy=yT;yy<yB+sag+4;row++,yy+=th)if(!BAND||(yy+th+sag+4>=BAND[0]&&yy-2<=BAND[1]))for(xx=x0-((row%2)*Math.round(tw/2))-(art==='brett'?hs(s+row)*8|0:0);xx<x1;xx+=tw){var t=(xx-x0)/(x1-x0),r=hs(s+row*91+xx*1.3),yo=yy+off(xx,yy);
  if(art==='ziegel'){var cc=sh(c,(t<.12?1.16:t>.85?.74:1-.24*t+.07)*(.92+r*.16));R(g,xx,yo,tw,th,sh(cc,.78));R(g,xx,yo,tw-1,th-1,cc);R(g,xx+1,yo,tw-3,1,sh(cc,1.2));if(r>.965)R(g,xx+1,yo+1,tw-3,3,sh(c,.5))}
  else if(art==='brett'){var cb=sh(c,(1-.22*t)*(.88+r*.22));R(g,xx,yo,tw,th,sh(cb,.7));R(g,xx,yo,tw-1,th-1,cb);R(g,xx,yo,tw-1,1,sh(cb,1.18));if(r>.8)R(g,xx+3,yo+2,1,1,'#2a2420')}
  else{var st=['#c9a65a','#b8944a','#d6b96e','#a98440','#9c7a3e'][r*5|0];R(g,xx,yo,2,th+1+(r*3|0),sh(st,1-.2*t));if(r>.86)R(g,xx,yo+1,1,2,'#7a5e30')}}
 if(o.flicken)o.flicken.forEach(function(p,j){if(p[4]==='brett'){for(var b=0;b<p[3];b+=6){R(g,p[0],p[1]+b,p[2],5,'#7a5c3e');R(g,p[0],p[1]+b,p[2],1,'#9a7a54');R(g,p[0]+2,p[1]+b+2,1,1,'#2a2420');R(g,p[0]+p[2]-3,p[1]+b+2,1,1,'#2a2420')}}
  else for(var yy2=p[1];yy2<p[1]+p[3];yy2+=th)for(var xx2=p[0];xx2<p[0]+p[2];xx2+=tw){var r4=hs(j*7+xx2+yy2);R(g,xx2,yy2,tw-1,th-1,sh(p[4],.9+r4*.2));R(g,xx2+1,yy2,tw-3,1,sh(p[4],1.2))}});
 if(o.loch)o.loch.forEach(function(l){disc(g,l[0],l[1],l[2]+3,'#2a2420');disc(g,l[0],l[1],l[2],'#120e0b');R(g,l[0]-l[2],l[1]-1,l[2]*2,2,'#6a4a2e');R(g,l[0]-1,l[1]-l[2],2,l[2]*2,'#5a3e26');
  for(i=0;i<14;i++){var a=i/14*Math.PI*2;R(g,l[0]+Math.cos(a)*(l[2]+3),l[1]+Math.sin(a)*(l[2]+3),2,2,i%2?'#1a1410':'#3a2a1e')}});
 if(o.moos)for(i=0;i<(x1-x0)*Hd/260;i++)if(hs(s+i*3.7)<.5)R(g,x0+hs(s+i)*(x1-x0),yT+hs(s+i*1.9)*Hd,2+hs(i)*3,2,hs(i*5)>.5?'#6d7d48':'#566638');
 if(o.russ)al(g,.35,function(){for(i=0;i<140;i++)R(g,o.russ[0]+(hs(s+i)-.5)*o.russ[2],o.russ[1]+(hs(s+i*2.1)-.5)*o.russ[3],3,2,'#1a1614')});
 g.restore();
 // First und Gratlinien
 if(ein>4){R(g,x0+ein,yT-2,x1-x0-2*ein,4,sh(c,.5));for(xx=x0+ein+2;xx<x1-ein-2;xx+=7)R(g,xx,yT-1+(hs(s+xx)>.8?1:0),5,2,sh(c,art==='stroh'?.85:1.12));
  linie(g,x0+ein,yT,x0+2,yB-2,sh(c,.5),2);linie(g,x1-ein,yT,x1-2,yB-2,sh(c,.45),2)}
 // ausgefranster Ortgang
 for(var y3=yT+2;y3<yB;y3+=art==='ziegel'?5:3){var f=1-(y3-yT)/Hd,l0=x0+ein*f,r0=x1-ein*f,n=hs(s+y3);R(g,l0-1-(n*3|0),y3+off(l0,y3),2+(n*3|0),3,sh(c,.62));R(g,r0-1,y3+off(r0,y3),2+(hs(s+y3*3)*3|0),3,sh(c,.48))}
 // ausgefranste Traufe: ungleiche Enden, Lücken, Schattenreihe
 for(xx=x0-1;xx<x1+1;xx+=tw){var yb=bot(xx),r5=hs(s+xx*.77),len=art==='stroh'?2+(r5*6|0):1+(r5*3|0),cl=art==='stroh'?['#b8944a','#a98440','#c9a65a'][r5*3|0]:sh(c,.82+r5*.2);
  if(r5>.94&&art!=='stroh'){R(g,xx,yb-th,tw-1,th,'#3a2a1e');R(g,xx+1,yb-th+2,tw-3,1,'#6a4a2e');continue}
  R(g,xx,yb-1,art==='stroh'?2:tw-1,len,cl);if(art==='stroh'&&r5>.5)R(g,xx+1,yb,1,len+2,'#9c7a3e');R(g,xx,yb-1+len,art==='stroh'?2:tw-1,1,sh(c,.4))}}

// Tür: o {cx,fy,w,h,art:'holz'|'abgang'|'offen'|'tor', bogen, rahmen:'stein'|'holz', farbe, schloss, griff:'schwert', kratz, seed}
function tuer(g,o){var w=o.w,h=o.h,x=Math.round(o.cx-w/2),y=o.fy-h,s=o.seed||3,c=o.farbe||'#5a3e26',i;
 if(o.rahmen==='stein'){for(i=0;i<9;i++){var a=Math.PI+i/8*Math.PI,ax=o.cx+Math.cos(a)*(w/2+4),ay=y+w/2+Math.sin(a)*(w/2+4);if(o.bogen){R(g,ax-4,ay-4,8,7,i%2?'#a9a58e':'#958f78');R(g,ax-4,ay-4,8,1,'#c4c0a6')}}
  for(var yy=o.bogen?y+w/2:y-4;yy<o.fy;yy+=7){R(g,x-6,yy,6,6,yy%14?'#a39d86':'#8f8a74');R(g,x+w,yy,6,6,yy%14?'#8f8a74':'#a39d86')}if(!o.bogen)R(g,x-6,y-6,w+12,6,'#9b9680')}
 else{R(g,x-4,y-4,w+8,h+4,'#4a3424');R(g,x-4,y-4,w+8,2,'#6e5034');R(g,x-4,y-4,2,h+4,'#6e5034')}
 g.save();g.beginPath();if(o.bogen){g.moveTo(x,o.fy);g.lineTo(x,y+w/2);g.arc(o.cx,y+w/2,w/2,Math.PI,0);g.lineTo(x+w,o.fy)}else g.rect(x,y,w,h);g.closePath();g.clip();
 if(o.art==='abgang'||o.art==='offen'){R(g,x,y,w,h,'#0d0a08');if(o.art==='abgang'){var n=7;for(i=0;i<n;i++){var sy=o.fy-4-i*7,sw=w-4-i*2,lt=1-i/n;R(g,o.cx-sw/2,sy,sw,4,mx('#0d0a08','#8a8474',lt*.85));R(g,o.cx-sw/2,sy,sw,1,mx('#0d0a08','#b8b29c',lt*.9))}}
  else{al(g,.5,function(){R(g,x,o.fy-10,w,10,'#3a2e22')})}}
 else{var pl=o.art==='tor'?10:6;for(var xx=x;xx<x+w;xx+=pl){var pc=sh(c,.88+hs(s+xx)*.25);R(g,xx,y,pl-1,h,pc);R(g,xx,y,1,h,sh(pc,1.2));R(g,xx+pl-1,y,1,h,sh(c,.55))}
  [.22,.72].forEach(function(f){R(g,x,y+h*f,w,3,'#3a3430');R(g,x,y+h*f,w,1,'#6a6460');for(var b=x+3;b<x+w;b+=8)R(g,b,y+h*f+1,1,1,'#9a948c')});
  if(o.kratz)for(i=0;i<9;i++){var kx=x+3+hs(s+i)*(w-8),ky=y+h*.35+hs(s+i*3)*h*.5;linie(g,kx,ky,kx+3+hs(i)*3,ky+8+hs(i*2)*6,sh(c,1.5),1)}}
 g.restore();
 if(o.art==='holz'||o.art==='tor'){if(o.griff==='schwert'){linie(g,x+w-9,y+h*.42,x+w-6,y+h*.55,'#b8c0bc',2);linie(g,x+w-6,y+h*.55,x+w-9,y+h*.66,'#9aa2a0',2);R(g,x+w-12,y+h*.42-2,7,2,'#6a4a2e');R(g,x+w-10,y+h*.38,3,4,'#4a3424')}
  else{disc(g,x+w-8,y+h*.5,3,'#3a3430');disc(g,x+w-8,y+h*.5,1.5,'#8a847c')}
  if(o.schloss){R(g,x+w/2-3,y+h*.5-4,7,9,'#c9a640');R(g,x+w/2-3,y+h*.5-4,7,1,'#f0d878');R(g,x+w/2-1,y+h*.5-8,3,4,'#8a8a86');R(g,x+w/2,y+h*.5,1,2,'#3a2e1a')}}
 R(g,x-6,o.fy-2,w+12,3,'#8a8472');R(g,x-6,o.fy-2,w+12,1,'#aaa48e')}

// Fenster: o {x,y,w,h,art:'laden'|'gitter'|'bretter', bogen, verbogen, draht, haengt, licht, rahmen}
function fenster(g,o){var x=o.x,y=o.y,w=o.w,h=o.h,i;R(g,x-2,y-2,w+4,h+4,o.rahmen||'#8a8268');
 R(g,x,y,w,h,'#1e1c18');if(o.licht)al(g,.5,function(){R(g,x+1,y+h*.45,w-2,h*.5,'#e0a650')});else R(g,x+1,y+1,w-2,h*.4,'#3d3a2a');
 if(o.bogen){disc(g,x+w/2,y,w/2+2,o.rahmen||'#8a8268');disc(g,x+w/2,y+1,w/2,'#1e1c18')}
 if(o.art==='gitter'){for(i=0;i<4;i++){var bx=x+2+i*(w-4)/3;if(o.verbogen&&i===1){linie(g,bx,y-(o.bogen?w/2-2:0),bx-3,y+h*.5,'#55524c',2);linie(g,bx-3,y+h*.5,bx,y+h,'#55524c',2)}else R(g,bx-1,y-(o.bogen?w/2-3:0),2,h+(o.bogen?w/2-3:0),'#55524c')}
  R(g,x,y+h*.3,w,2,'#4a4844');if(o.draht)for(i=0;i<6;i++){linie(g,x+2+i*2,y+h*.45+i,x+w-4-i,y+h*.55-i,'#b0aa96',1)}}
 else if(o.art==='bretter'){for(i=0;i<3;i++){var by=y+2+i*(h-4)/3,ang=(hs(x+i)-.5)*6;linie(g,x-4,by+ang,x+w+4,by-ang,'#7a5c3e',4);linie(g,x-4,by+ang,x+w+4,by-ang,'#9a7a54',1);R(g,x-2,by+ang+1,1,1,'#2a2420');R(g,x+w+1,by-ang+1,1,1,'#2a2420')}}
 else{R(g,x+w/2-1,y,2,h,'#5b4330');R(g,x,y+h/2-1,w,2,'#5b4330');
  [[x-9,0],[x+w+1,1]].forEach(function(p){if(o.haengt&&p[1]){var B=BAND;BAND=null;g.save();g.translate(p[0],y+2);g.rotate(.5);R(g,0,0,8,h,'#5a4330');for(var k=1;k<8;k+=2)R(g,k,1,1,h-2,'#6f5238');R(g,0,h*.3,8,1,'#3e2e20');g.restore();BAND=B}
   else{R(g,p[0],y-1,8,h+2,'#5a4330');for(var k=1;k<8;k+=2)R(g,p[0]+k,y,1,h,'#6f5238');R(g,p[0],y+h*.3,8,1,'#3e2e20');R(g,p[0],y+h*.75,8,1,'#3e2e20')}})}
 R(g,x-3,y+h+1,w+6,3,'#a8a28a');R(g,x-3,y+h+1,w+6,1,'#cfc8ad')}

// Schild: Holzbrett mit Text (Spiel englisch), o {px, farbe, schief, pfeil, ketten, hell}
function schild(g,cx,y,text,o){o=o||{};var px=o.px||11;g.font=px+'px '+FONT;var w=Math.ceil(g.measureText(text).width)+14,h=px+9,x=-w/2,B=BAND;
 if(B&&(y+h+8<B[0]||y-(o.ketten||0)-14>B[1]))return{x:cx+x,y:y,w:w,h:h};BAND=null;
 g.save();g.translate(Math.round(cx),Math.round(y));if(o.schief)g.rotate(o.schief);
 if(o.ketten){R(g,x+5,-o.ketten,1,o.ketten,'#3a3430');R(g,-x-6,-o.ketten,1,o.ketten,'#3a3430')}
 var c=o.farbe||'#6e4a2a';R(g,x,0,w,h,sh(c,.6));R(g,x+1,1,w-2,h-2,c);R(g,x+1,Math.round(h/2),w-2,1,sh(c,.82));R(g,x+1,1,w-2,1,sh(c,1.3));
 R(g,x+2,2,1,1,'#2a2420');R(g,-x-3,2,1,1,'#2a2420');R(g,x+2,h-3,1,1,'#2a2420');R(g,-x-3,h-3,1,1,'#2a2420');
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a1c10';g.fillText(text,1,Math.round(h/2)+1);g.fillStyle=o.hell||'#f3e2b8';g.fillText(text,0,Math.round(h/2));
 if(o.pfeil){var ax=-x-10;linie(g,ax,h/2,ax+14,h/2-9,'#8a6c48',1);R(g,ax-1,h/2-1,3,3,'#55524c');R(g,ax+12,h/2-12,4,2,'#d9d2bb');R(g,ax+14,h/2-10,3,2,'#b84a3a')}
 g.restore();BAND=B;return{x:cx+x,y:y,w:w,h:h}}
// Kleiner Zettel oder Kreide: zeilen (englisch), o {kreide, px}
function zettel(g,x,y,zeilen,o){o=o||{};var px=o.px||7;g.font=px+'px '+FONT;var w=0;zeilen.forEach(function(z){w=Math.max(w,g.measureText(z).width)});w=Math.ceil(w)+6;var h=zeilen.length*(px+1)+4;
 if(!o.kreide){R(g,x+1,y+1,w,h,'#4a3a26');R(g,x,y,w,h,'#e6dcbc');R(g,x,y,w,1,'#f6eed4');R(g,x+w/2-1,y+1,2,2,'#5a5048')}
 g.textAlign='left';g.textBaseline='top';zeilen.forEach(function(z,i){g.fillStyle=o.kreide?'rgba(236,232,220,.85)':'#3a2e22';g.fillText(z,x+3,y+2+i*(px+1))});
 if(o.strich)o.strich.forEach(function(i){R(g,x+2,y+2+i*(px+1)+px/2,w-4,1,o.kreide?'#ece8dc':'#8a2a1e')});return{w:w,h:h}}

// Kleinzeug (Größen in Figurenhöhen, Regel 9)
function fass(g,x,fy,o){o=o||{};var h=m(.45),w=m(.32),c=o.farbe||'#7a5534';schatten(g,x-w/2+3,fy-2,w+4,4);
 for(var i=0;i<h;i++){var t=i/h,bw=w/2*(.86+.14*Math.sin(Math.PI*t));R(g,x-bw,fy-h+i,bw*2,1,mx(c,sh(c,.7),(i%5===0?.4:0)));R(g,x-bw,fy-h+i,2,1,sh(c,1.2));R(g,x+bw-2,fy-h+i,2,1,sh(c,.6))}
 [.15,.5,.85].forEach(function(f){R(g,x-w/2,fy-h*f-1,w,2,'#3a3430')});oval(g,x,fy-h,w/2-1,3,sh(c,.85));oval(g,x,fy-h,w/2-3,2,o.wasser?'#4a6a78':sh(c,.65));if(o.wasser)R(g,x-3,fy-h-1,3,1,'#9ac0cc')}
function kiste(g,x,fy,w,h,c){c=c||'#8a6a44';h=h||m(.35);w=w||m(.42);schatten(g,x+3,fy-2,w,4);R(g,x,fy-h,w,h,sh(c,.6));R(g,x+1,fy-h+1,w-2,h-2,c);
 for(var yy=fy-h+5;yy<fy-1;yy+=5)R(g,x+1,yy,w-2,1,sh(c,.75));linie(g,x+2,fy-3,x+w-3,fy-h+2,sh(c,.62),2);R(g,x,fy-h,w,2,sh(c,1.25));R(g,x,fy-h,2,h,sh(c,.7));R(g,x+w-2,fy-h,2,h,sh(c,.7))}
function heu(g,x,fy,w,h){h=h||m(.4);w=w||m(.62);schatten(g,x+3,fy-2,w,4);R(g,x,fy-h,w,h,'#a88a42');
 for(var i=0;i<w*h/3;i++){var px=x+hs(x+i)*w,py=fy-h+hs(fy+i*1.7)*h;R(g,px,py,1,2+(hs(i)*3|0),['#d6b96e','#c9a65a','#b8944a','#e2c87e'][hs(i*3)*4|0])}
 R(g,x,fy-h,w,3,'#dcc47c');R(g,x+w*.3,fy-h,2,h,'#7a5a30');R(g,x+w*.7,fy-h,2,h,'#7a5a30');for(var j=0;j<6;j++)R(g,x+hs(j+x)*w,fy-h-2,1,3,'#d6b96e')}
function sack(g,x,fy,o){o=o||{};var w=m(.3),h=m(.32);schatten(g,x-w/2+2,fy-2,w+3,3);oval(g,x,fy-h/2,w/2,h/2,'#b8a47a');oval(g,x-2,fy-h/2-2,w/2-3,h/2-4,'#ccb88c');R(g,x-3,fy-h-2,6,4,'#a89468');R(g,x-4,fy-h+1,8,1,'#6a5a3a');
 if(o.loch){disc(g,x+w/4,fy-h/3,2,'#4a3a26');for(var i=0;i<9;i++)R(g,x+w/4+2+hs(i+x)*10,fy-1-hs(i*2)*2,1,1,'#e0c870')}}
function eimer(g,x,fy,o){o=o||{};var w=m(.22),h=m(.25);schatten(g,x-w/2+2,fy-2,w+3,3);for(var i=0;i<h;i++){var bw=w/2*(.8+.2*i/h);R(g,x-bw,fy-h+i,bw*2,1,i%6<1?'#3a3430':'#7a6a54');R(g,x-bw,fy-h+i,1,1,'#9a8a70')}
 oval(g,x,fy-h,w/2,2,'#4a6a78');if(o.zerbissen){R(g,x+w/2-4,fy-h-1,4,4,'#2a241c');R(g,x-w/2,fy-h,3,3,'#2a241c');R(g,x+1,fy-h+2,2,5,'#2a241c');R(g,x-2,fy-h+6,1,2,'#2a241c')}
 linie(g,x-w/2,fy-h,x,fy-h-6,'#55524c',1);linie(g,x,fy-h-6,x+w/2,fy-h,'#55524c',1)}
function rad(g,x,y,r){disc(g,x,y,r,'#4a3424');disc(g,x,y,r-2,'#2a1e14');for(var i=0;i<8;i++){var a=i/8*Math.PI*2;linie(g,x,y,x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2),'#7a5a3a',1)}disc(g,x,y,2,'#3a3430');for(var k=0;k<16;k++){var b=k/16*Math.PI*2;R(g,x+Math.cos(b)*r-1,y+Math.sin(b)*r-1,2,2,'#6a4a2e')}}
function karren(g,x,fy){var r=m(.225),bh=m(.2),bw=m(.85);schatten(g,x+4,fy-3,bw+6,5);
 R(g,x,fy-r-bh-4,bw,bh,'#7a5a3a');for(var xx=x;xx<x+bw;xx+=6)R(g,xx,fy-r-bh-4,1,bh,'#5a3e26');R(g,x,fy-r-bh-4,bw,2,'#9a7a54');R(g,x,fy-r-5,bw,2,'#4a3424');
 linie(g,x+bw,fy-r-6,x+bw+m(.45),fy-r+2,'#6a4a2e',2);kiste(g,x+4,fy-r-bh-4,m(.32),m(.22),'#9a7a50');sack(g,x+bw-12,fy-r-bh-4,{});rad(g,x+bw*.45,fy-r,r)}
function fackel(g,x,fy,o){o=o||{};var ft=fy-m(1.3);R(g,x-1,ft+6,3,16,'#4a3424');R(g,x-4,ft+18,9,2,'#3a3430');R(g,x-1,ft+20,3,6,'#3a3430');
 disc(g,x,ft+2,4,'#c0502a');disc(g,x,ft,3,'#f0a030');disc(g,x,ft-1,1.5,'#ffe890');R(g,x,ft-6,1,3,'#f0a030');
 if(o.russ)al(g,.35,function(){for(var i=0;i<40;i++)R(g,x-6+hs(i+x)*12,ft-10-hs(i*3)*hs(i*3)*28,3,2,'#1a1614')})}
function bogen(g,x,y,art){var h=art==='lang'?m(1.05):art==='kurz'?m(.75):m(.6),b=art==='reiter'?5:art==='kurz'?6:7;
 for(var i=0;i<=h;i++){var t=i/h,dx=Math.sin(Math.PI*t)*b;if(art==='reiter'){dx=Math.sin(Math.PI*t)*b-(t<.12||t>.88?3*Math.sin(Math.PI*(t<.5?t/.12:(1-t)/.12)):0)}R(g,x+dx,y+i,2,1,i>h*.45&&i<h*.55?'#3a2a1a':'#8a5a2e');R(g,x+dx,y+i,1,1,'#b07a44')}
 R(g,x,y,1,h,'#e6dcbc')}
function koecher(g,x,y){var h=m(.35);R(g,x,y,7,h,'#6a3a22');R(g,x+1,y,2,h,'#8a5432');R(g,x,y+3,7,1,'#c9a640');for(var i=0;i<4;i++){R(g,x+i*2,y-7+(i%2)*2,1,7,'#a88c60');R(g,x+i*2-1,y-9+(i%2)*2,3,3,['#d9d2bb','#b84a3a','#d9d2bb','#3a5a6a'][i])}}
function pfeil(g,x,y,len){linie(g,x,y,x+len,y,'#a88c60',1);R(g,x+len,y-1,3,3,'#8a8a86');R(g,x-2,y-2,3,2,'#d9d2bb');R(g,x-2,y+1,3,2,'#d9d2bb')}

// ── Anmelden: Teile, Sperrflächen ──
var MA=L4.mauer,sperr=[];
function sperre(r){L4.gehkarte.setze(r,2);sperr.push(r)}
function frei(r){L4.gehkarte.setze(r,0)}
// Vorzeichnen in Häppchen (Regel 13, AT3-Regel 20): L4.bild malt ein Bild in einem Zug, das kostet bei großen Häusern gedrosselt über 4 ms. Darum malt diese Datei
// selbst in Streifen zu STR Weltpunkten (je Streifen Zuschnitt und Überspringen von allem außerhalb), höchstens ARB ms am Stück, und meldet das fertige Bild dann
// mit img an. Bis dahin zeigt der Kern die Grundfläche als Ersatz. L4._offen und L4._allesVorzeichnen zählen diese Arbeit mit (für die Werkzeuge).
var jobs=[],uhr=0,STR=12,ARB=3,jetzt=root.performance?function(){return root.performance.now()}:Date.now,stat={max:0,schritte:0,ms:0};
function teil(id,ort,b){if(root.L4GEB&&L4GEB.statt(id))return b;/* GB0: neues Haus an derselben Stelle */b.id=id;b.ort=ort;b.ebene='sortiert';b.x=Math.round(b.x);b.y=Math.round(b.y);b.w=Math.round(b.w);b.h=Math.round(b.h);var male=b.male;delete b.male;
 L4.bild(b);jobs.push({b:b,male:male,y:b.y});planen();return b}   // male in Weltpunkten
function schritt(){var j=jobs[0],b=j.b,t0=jetzt();if(!j.c){j.c=L4._leinwand(b.w,b.h);j.g=j.c.getContext('2d');j.g.imageSmoothingEnabled=false}
 var g=j.g,y0=j.y,y1=Math.min(b.y+b.h,y0+STR);g.save();g.translate(-b.x,-b.y);g.beginPath();g.rect(b.x,y0,b.w,y1-y0);g.clip();BAND=[y0,y1];
 try{j.male(g)}finally{BAND=null;g.restore()}
 j.y=y1;if(y1>=b.y+b.h){jobs.shift();b.img=j.c;L4.bild(b)}var d=jetzt()-t0;stat.max=Math.max(stat.max,d);stat.ms+=d;stat.schritte++}
function lauf(){uhr=0;var t0=jetzt();do schritt();while(jobs.length&&jetzt()-t0<ARB);planen()}
function planen(){if(!uhr&&jobs.length)uhr=setTimeout(lauf,0)}
var offen0=L4._offen,alles0=L4._allesVorzeichnen;
L4._offen=function(){return offen0()+jobs.length};
L4._allesVorzeichnen=function(){alles0();while(jobs.length)schritt();alles0()};
var ROT='#a84c32',ROT2='#b85a36',BRAUN='#8a5a3a';

// ── Schmiede (Hülle): Haupthaus mit Esse und Schornstein, Anbau rechts, Vordach links über dem Werkzeugplatz (vorderer Teil) ──
(function(){var o=L4.ortVon('forge');if(!o)return;var r=o.rect,X=r.x,Y=r.y,W=r.w,FY=r.y+r.h,TX=o.tuer.x,WH=m(2.2),WA=m(1.7),AX=X+W-104,VD=m(.72),VW=128;
 var top=Y-46;
 teil('sf3-forge','forge',{x:X-6,y:top,w:W+12,h:FY-top,fy:FY,fuss:{x:X-6,y:FY-(r.h-WH),w:W+12,h:r.h-WH},male:function(g){
  // Anbau rechts (niedriger, Blasebalg-Schuppen), dahinter Haupthaus
  wand(g,{x:AX,y:FY-WA,w:X+W-AX,h:WA,art:'bruch',farbe:'#a3927a',seed:41,sockel:0,russ:[[0,0,40,30]]});
  dach(g,{x0:AX-4,x1:X+W+5,yT:FY-WA-58,yB:FY-WA+2,farbe:ROT,seed:42,ein:18,flicken:[[AX+40,FY-WA-30,20,12,'brett']]});
  wand(g,{x:X+4,y:FY-WH,w:AX-X-4,h:WH,art:'bruch',farbe:'#a89a82',seed:43,sockel:12,feucht:6,russ:[[TX-X-30,0,150,70],[0,0,80,40]]});
  // Esse: offener Herd unter einer Steinhaube, rußig, geflickt (Ziegel in anderer Farbe)
  var EX=TX+40,EW=78,EH=m(.85);R(g,EX,FY-WH+6,EW,WH-6,'#6e6656');for(var i=0;i<8;i++)R(g,EX+4+i*9,FY-WH+8+(i%3)*3,6,WH-EH-24,i%2?'#5e574a':'#776e5e');
  R(g,EX-6,FY-EH-14,EW+12,8,'#8a8472');R(g,EX-6,FY-EH-14,EW+12,1,'#b0aa94');R(g,EX+6,FY-EH-6,EW-12,EH+6,'#1a120c');
  disc(g,EX+EW/2,FY-12,16,'#5a1e10');disc(g,EX+EW/2,FY-12,11,'#b8401c');disc(g,EX+EW/2-3,FY-14,6,'#f08a30');disc(g,EX+EW/2-4,FY-15,2.5,'#ffd870');
  for(i=0;i<9;i++)R(g,EX+12+hs(i+3)*(EW-24),FY-6-hs(i*2)*10,3,2,hs(i)>.5?'#f0a030':'#c0502a');R(g,EX+4,FY-6,EW-8,6,'#8a8472');R(g,EX+4,FY-6,EW-8,1,'#b0aa94');
  R(g,EX+EW-22,FY-EH-12,14,10,'#9a5a3e');R(g,EX+EW-22,FY-EH-12,14,1,'#c07a5a');   // Flicken aus Ziegeln
  al(g,.55,function(){for(var k=0;k<60;k++)R(g,EX+hs(k)*EW,FY-WH+hs(k*1.3)*(WH-EH-14),3,2,'#14100c')});
  // Tür mit krummem Schwert als Griff, Fenster verrußt
  tuer(g,{cx:TX,fy:FY,w:m(.82),h:m(1.4),art:'holz',rahmen:'holz',farbe:'#4e3624',griff:'schwert',seed:44});
  fenster(g,{x:X+150,y:FY-m(.6)-m(.4),w:24,h:m(.4),art:'laden',rahmen:'#6e6656'});al(g,.5,function(){R(g,X+146,FY-m(1)-14,32,12,'#1a1614')});
  // Dach Haupthaus mit Brandloch und Brettflicken; Schornstein mit Rußkrone
  dach(g,{x0:X-5,x1:AX+8,yT:Y+4,yB:FY-WH+2,farbe:'#9a4a30',seed:45,ein:34,loch:[[X+108,Y+40,7]],flicken:[[X+180,Y+20,26,18,'brett'],[X+60,Y+70,18,10,'#b86a48']],russ:[EX+EW/2-X+X,Y+44,120,60],moos:true});
  var CX=EX+EW/2-14;R(g,CX+4,top+6,30,Y+40-top,'#3f3c33');R(g,CX,top+4,28,Y+40-top,'#7b7a68');for(var rr=0;rr*6<Y+36-top;rr++)for(var kk=0;kk<3;kk++)R(g,CX+1+kk*9-(rr%2)*4,top+5+rr*6,8,5,rr%2?'#8e8c78':'#a3a18a');
  R(g,CX-3,top,34,6,'#9b9b7e');R(g,CX-3,top,34,1,'#c4c4a6');R(g,CX+3,top+2,22,3,'#1a1614');al(g,.6,function(){for(var k=0;k<40;k++)R(g,CX+hs(k*7)*28,top+6+hs(k*3)*hs(k*3)*30,3,2,'#1a1614')});
  // Schilder und Kerbholz am Anbau („Repairs: 47 · Survivors: 3“)
  schild(g,TX-40,FY-WH+6,o.name.toUpperCase(),{px:13,ketten:0});schild(g,TX-40,FY-WH+28,o.sign,{px:7,farbe:'#5a3a22',schief:-.03});
  R(g,AX+12,FY-WA+16,4,46,'#8a6a44');for(i=0;i<16;i++)R(g,AX+11,FY-WA+18+i*2.6,i%5===4?6:3,1,'#3a2414');zettel(g,AX+22,FY-WA+18,['Repairs: 47','Survivors: 3'],{px:7});
  R(g,AX+30,FY-m(.35)-2,40,m(.35),'#3a2a1e');R(g,AX+31,FY-m(.35)-1,38,4,'#2a2420');for(i=0;i<5;i++)linie(g,AX+33+i*7,FY-m(.35),AX+31+i*7,FY-m(.35)-12-(i%2)*4,'#9aa2a0',1);   // Kiste mit zerbrochenen Klingen
 }});
 // Vordach (vorderer Teil): Bretterdach auf zwei Pfosten, Figuren darunter liegen dahinter
 var VF=FY+VD,vt=FY-m(1.8)-4;
 teil('sf3-forge-vordach','forge',{x:X-4,y:vt,w:VW+8,h:VF-vt+2,fy:VF,fuss:{x:X-4,y:VF-8,w:VW+8,h:8},male:function(g){var pt=VF-m(1.5);
  g.save();g.beginPath();g.moveTo(X-4,FY-m(1.8));g.lineTo(X+VW+4,FY-m(1.8));g.lineTo(X+VW+4,pt+2);g.lineTo(X-4,pt+2);g.closePath();g.clip();
  for(var yy=FY-m(1.8);yy<pt+2;yy+=5)for(var xx=X-4-(yy%10?5:0);xx<X+VW+4;xx+=12){var c=sh('#7a5c3e',.85+hs(xx+yy)*.3);R(g,xx,yy,12,5,sh(c,.7));R(g,xx,yy,11,4,c);R(g,xx,yy,11,1,sh(c,1.2))}
  R(g,X+30,FY-m(1.8)+8,22,10,'#a08060');g.restore();
  for(var x2=X-4;x2<X+VW+4;x2+=6){var l=1+(hs(x2)*4|0);R(g,x2,pt+1,5,l,'#6a4c30');R(g,x2,pt+1+l,5,1,'#2a2018')}
  al(g,.25,function(){R(g,X,pt+4+3,VW,5,'#231d14')});
  [X,X+VW-6].forEach(function(px){R(g,px,pt,6,VF-pt,'#5b4330');R(g,px,pt,2,VF-pt,'#7a5c40');R(g,px-2,VF-3,10,3,'#4a3424')});linie(g,X+6,pt+12,X+20,pt,'#5b4330',3);linie(g,X+VW-6,pt+12,X+VW-20,pt,'#5b4330',3)}});
 sperre({x:X-6-RAND,y:FY-(r.h-WH)-8,w:W+12+2*RAND,h:r.h-WH+12});
 sperre({x:X-6-RAND,y:FY,w:RAND+14,h:VD+6});sperre({x:X+VW-10,y:VF-14,w:34,h:20})})();

// ── Waffenkammer: sauber, frisch gestrichen, neues Schloss, Inventarliste ohne Gladiatoren, Fahnen, Kellerabgang rechts ──
(function(){var o=L4.ortVon('armoury');if(!o)return;var r=o.rect,X=r.x,Y=r.y,W=r.w,FY=r.y+r.h,TX=o.tuer.x,WH=m(2.0);
 teil('sf3-armoury','armoury',{x:X-6,y:Y-4,w:W+12,h:r.h+4,fy:FY,fuss:{x:X-6,y:FY-(r.h-WH),w:W+12,h:r.h-WH},male:function(g){
  wand(g,{x:X,y:FY-WH,w:W,h:WH,art:'stein',farbe:'#d8c8a2',seed:51,sockel:10});
  // Giebel über der Tür
  var gx=TX,gy=FY-WH;g.fillStyle='#d2c29c';g.beginPath();g.moveTo(gx-52,gy+2);g.lineTo(gx,gy-40);g.lineTo(gx+52,gy+2);g.closePath();g.fill();
  dach(g,{x0:X-6,x1:X+W+6,yT:Y,yB:FY-WH+2,farbe:'#b8503a',seed:52,ein:30});
  for(var i=0;i<=60;i+=2){var t=i/60;R(g,gx-55+t*55,gy-1-t*42,6,4,'#9a3e2a');R(g,gx+55-t*55-6,gy-1-t*42,6,4,'#8a3424')}
  g.save();g.beginPath();g.moveTo(gx-46,gy+1);g.lineTo(gx,gy-34);g.lineTo(gx+46,gy+1);g.closePath();g.clip();wand(g,{x:gx-48,y:gy-36,w:96,h:38,art:'putz',farbe:'#e4d6b2',seed:53,risse:0});g.restore();
  disc(g,gx,gy-12,7,'#8a8268');disc(g,gx,gy-12,5,'#2b2a22');R(g,gx-1,gy-17,2,10,'#6b5236');
  tuer(g,{cx:TX,fy:FY,w:m(1.0),h:m(1.45),art:'tor',bogen:true,rahmen:'stein',farbe:'#3e5a44',schloss:true,seed:54});
  zettel(g,TX+8,FY-m(1.05),['INVENTORY','Gladii 14','Shields 9','Helmets 6','Spears 11','People: n/a'],{px:5});
  [[TX-58,'#9a2a24'],[TX+42,'#9a2a24']].forEach(function(f){var fx=f[0];R(g,fx+7,FY-WH+2,2,6,'#3a3430');R(g,fx-1,FY-WH+6,18,3,'#6b5236');R(g,fx,FY-WH+8,16,46,f[1]);R(g,fx,FY-WH+8,3,46,sh(f[1],1.25));
   for(var k=0;k<8;k++){R(g,fx+k*2,FY-WH+54,2,4-(k%2)*3,f[1])}R(g,fx+5,FY-WH+18,6,14,'#d8b040');R(g,fx+3,FY-WH+28,10,2,'#d8b040');R(g,fx+7,FY-WH+32,2,6,'#a88030')});
  fenster(g,{x:X+18,y:FY-m(.6)-m(.4),w:18,h:m(.4),art:'gitter',bogen:true,rahmen:'#b0a68a'});fenster(g,{x:X+W-36,y:FY-m(.6)-m(.4)-8,w:18,h:m(.4),art:'gitter',bogen:true,rahmen:'#b0a68a'});
  // Kellerabgang rechts der Tür: niedriger Bogen im Sockel, Gitter offen, Stufen nach unten
  var KX=TX+64;tuer(g,{cx:KX,fy:FY,w:24,h:m(.62),art:'abgang',bogen:true,rahmen:'stein',seed:55});R(g,KX+14,FY-m(.62)+4,2,m(.62)-6,'#55524c');for(var j=0;j<3;j++)R(g,KX+14,FY-m(.55)+j*9,6,1,'#55524c');
  schild(g,TX-6,FY-WH+18,o.name.toUpperCase(),{px:12,farbe:'#5a3a22',ketten:6});schild(g,TX-6,FY-WH+36,o.sign,{px:6,farbe:'#4a3020'});
  R(g,X+W-14,FY-WH-2,8,4,'#c9a640');   // frische Farbe: Topf vergessen
 }});
 sperre({x:X-6-RAND,y:FY-(r.h-WH)-8,w:W+12+2*RAND,h:r.h-WH+12})})();

// ── Bogner: offener Laden. Hinterer Teil (Dach, Rückwand mit Bögen in echter Größe, Boden), vorderer Teil (Pfeiler, Markise, Theke, vernageltes Fenster) ──
(function(){var o=L4.ortVon('bowyer');if(!o)return;var r=o.rect,X=r.x,Y=r.y,W=r.w,FY=r.y+r.h,TF=m(.68),FB=FY-TF,WH=m(2.0),EV=FY-WH,PL=14,RW=44;   // FB: Fuß der Rückwand, EV: vordere Traufe
 teil('sf3-bowyer','bowyer',{x:X-6,y:Y-2,w:W+12,h:FB-Y+2,fy:FB,fuss:{x:X-6,y:FB-(FB-EV),w:W+12,h:FB-EV},male:function(g){
  wand(g,{x:X+4,y:EV,w:W-8,h:FB-EV,art:'holz',farbe:'#7a5a3a',seed:61});R(g,X+4,EV,W-8,8,'#3a2a1e');
  // Wand mit Bögen in echter Größe: Lang 1,05, Kurz 0,75, Reiter 0,6; Köcher, Pfeile, Sehnen
  var by=EV+10;bogen(g,X+PL+12,by,'lang');bogen(g,X+PL+26,by,'lang');bogen(g,X+PL+42,by+4,'kurz');bogen(g,X+PL+56,by+4,'kurz');bogen(g,X+PL+70,by+6,'reiter');
  R(g,X+PL+90,by+2,3,40,'#5a3e26');for(var i=0;i<6;i++)pfeil(g,X+PL+94,by+6+i*5,m(.42));koecher(g,X+PL+130,by+18);koecher(g,X+PL+140,by+20);
  for(i=0;i<5;i++)linie(g,X+PL+154+i*4,by+4,X+PL+156+i*4,by+30,'#e6dcbc',1);R(g,X+PL+150,by+2,26,2,'#5a3e26');
  R(g,X+4,FB-14,W-8,14,'#6a4c30');for(var xx=X+4;xx<X+W-4;xx+=9)R(g,xx,FB-14,1,14,'#4a3424');R(g,X+4,FB-14,W-8,1,'#8a6c48');   // Boden
  R(g,X+W-RW-32,FB-m(.45),16,3,'#6a4c30');R(g,X+W-RW-30,FB-m(.45)+3,2,m(.45)-3,'#4a3424');R(g,X+W-RW-20,FB-m(.45)+3,2,m(.45)-3,'#4a3424');   // Hocker für Orontes
  dach(g,{x0:X-6,x1:X+W+6,yT:Y,yB:EV+2,farbe:'#b4603a',seed:62,ein:26,flicken:[[X+60,Y+16,16,10,'#c47a50']]});
  schild(g,X+W/2-20,Y+12,o.name.toUpperCase(),{px:12,farbe:'#5a3a22',pfeil:true,schief:.04});schild(g,X+W/2-20,Y+33,o.sign,{px:6,farbe:'#4a3020'})}});
 // Vorderer Teil: Pfeiler, gestreifte Markise mit ausgefranstem Saum, Theke 0,5 hoch, rechts geschlossene Ecke mit vernageltem Fenster
 teil('sf3-bowyer-vorn','bowyer',{x:X-4,y:EV-4,w:W+8,h:FY-EV+4,fy:FY,fuss:{x:X-4,y:FY-8,w:W+8,h:8},male:function(g){
  wand(g,{x:X+W-RW,y:EV,w:RW,h:WH,art:'holz',farbe:'#8a6440',seed:63});fenster(g,{x:X+W-RW+10,y:FY-m(.6)-m(.4),w:22,h:m(.4),art:'bretter',rahmen:'#5a4030'});
  R(g,X,EV,PL,WH,'#7b7a68');for(var yy=EV;yy<FY;yy+=7)R(g,X+1,yy+1,PL-2,5,yy%14?'#a3a18a':'#8e8c78');
  for(var xx=X+PL;xx<X+W-RW;xx+=12){var c=(xx/12|0)%2?'#d8cbb0':'#b8473a';R(g,xx,EV,12,14,c);R(g,xx,EV,12,1,sh(c,1.2));R(g,xx,EV+14,12,2+(hs(xx)*4|0),sh(c,.85))}
  al(g,.25,function(){R(g,X+PL,EV+18,W-RW-PL,4,'#231d14')});R(g,X+PL+60,EV+3,10,8,'#c9b890');
  var TH=m(.5),tx0=X+PL,tx1=X+W-RW;R(g,tx0,FY-TH,tx1-tx0,TH,'#6a4c30');for(xx=tx0;xx<tx1;xx+=8)R(g,xx,FY-TH+4,1,TH-4,'#4a3424');R(g,tx0-2,FY-TH-3,tx1-tx0+4,4,'#8a6a44');R(g,tx0-2,FY-TH-3,tx1-tx0+4,1,'#b08a5a');
  pfeil(g,tx0+20,FY-TH-5,m(.42));pfeil(g,tx0+34,FY-TH-6,m(.42));koecher(g,tx0+70,FY-TH-m(.35)-3);zettel(g,tx0+96,FY-TH+4,['NO REFUNDS','ON MISSES'],{px:5})}});
 // Schießscheibe neben dem Laden, voller Löcher (eigenes Bild)
 var SX=X+W+8,SF=FB+10,SX1=Math.min(MA.x1-MA.d-4,SX+40);
 if(SX1-SX>=26)teil('sf3-bowyer-scheibe','bowyer',{x:SX,y:SF-m(1.05),w:SX1-SX,h:m(1.05)+2,fy:SF,fuss:{x:SX,y:SF-8,w:SX1-SX,h:8},male:function(g){var cx=SX+(SX1-SX)/2,cy=SF-m(.62);
  schatten(g,cx-10,SF-2,26,4);R(g,cx-10,SF-m(.5),3,m(.5),'#5b4430');R(g,cx+8,SF-m(.5),3,m(.5),'#5b4430');oval(g,cx,cy,12,15,'#c7a660');oval(g,cx,cy,10,12,'#efe6cc');oval(g,cx,cy,7,9,'#2f4f5a');oval(g,cx,cy,4,5,'#a8402f');oval(g,cx,cy,2,2,'#f0c84e');
  for(var i=0;i<26;i++)R(g,cx-11+hs(i+7)*22,cy-13+hs(i*3)*26,1,1,'#2a1e14');pfeil(g,cx-14,cy-6,9);pfeil(g,cx+4,cy+9,9)}});
 sperre({x:X-6-RAND,y:FB-(FB-EV)-8,w:W+12+2*RAND,h:FY-EV+12});
 frei({x:X+PL+10,y:FB+4,w:W-RW-PL-20,h:TF-16});   // Platz im Laden (für Orontes, SF6), nur durch die Theke getrennt
 if(SX1-SX>=26)sperre({x:SX-4,y:SF-24,w:MA.x1-MA.d-SX+4,h:28})})();

// ── Beastrium: Gitter verbogen und mit Draht geflickt, Kratzspuren an der Tür, Kreidezahlen der Wärter, zerbissener Eimer, Abgang zu den Käfigen ──
(function(){var o=L4.ortVon('beastrium');if(!o)return;var r=o.rect,X=r.x,Y=r.y,W=r.w,FY=r.y+r.h,TX=o.tuer.x,WH=m(2.0);
 teil('sf3-beastrium','beastrium',{x:X-6,y:Y,w:W+12,h:r.h,fy:FY,fuss:{x:X-6,y:FY-(r.h-WH),w:W+12,h:r.h-WH},male:function(g){
  wand(g,{x:X,y:FY-WH,w:W,h:WH,art:'putz',farbe:'#c8b894',seed:71,risse:4,sockel:12,feucht:10,platzt:[[20,14,30,16],[W-70,40,24,12]]});
  dach(g,{x0:X-6,x1:X+W+6,yT:Y+2,yB:FY-WH+2,farbe:'#a85232',seed:72,ein:30,flicken:[[X+40,Y+30,24,14,'brett'],[X+W-90,Y+50,20,10,'#7a8a8a']],moos:true});
  var wy=FY-m(.6)-m(.5);[X+22,X+70].forEach(function(fx,i){fenster(g,{x:fx,y:wy,w:24,h:m(.5),art:'gitter',bogen:true,verbogen:i===0,draht:i===0,rahmen:'#8e8a74'})});
  fenster(g,{x:X+W-46,y:wy,w:24,h:m(.5),art:'gitter',bogen:true,verbogen:true,rahmen:'#8e8a74'});
  tuer(g,{cx:TX,fy:FY,w:m(.95),h:m(1.42),art:'abgang',bogen:true,rahmen:'stein',seed:73});
  for(var i=0;i<4;i++)linie(g,TX-m(.47)-8+i*3,FY-60+i*2,TX-m(.47)-2+i*3,FY-40+i*2,'#5a4a38',1);for(i=0;i<4;i++)linie(g,TX+m(.47)+3+i*3,FY-56,TX+m(.47)+8+i*3,FY-36,'#5a4a38',1);   // Kratzspuren
  zettel(g,X+100,FY-m(1.25),['Keepers','this month:','4, 3, 2'],{kreide:true,px:6});
  for(i=0;i<5;i++){var vx=X+4+i*3;linie(g,vx,FY-12,vx+(hs(i)-.5)*8,FY-WH+10,i%2?'#4e6a3e':'#5f7a48',2)}for(i=0;i<20;i++)R(g,X+hs(i*3)*18,FY-WH+12+hs(i)*(WH-24),3,2,hs(i*7)>.5?'#6d8a4e':'#4e6a3e');   // Ranken
  eimer(g,TX-m(.47)-20,FY+0,{zerbissen:true});
  schild(g,X+W/2-40,FY-WH+8,o.name.toUpperCase(),{px:12,farbe:'#5a3a22',ketten:0});schild(g,X+W/2-40,FY-WH+29,o.sign,{px:7,farbe:'#4a3020',schief:.03})}});
 sperre({x:X-6-RAND,y:FY-(r.h-WH)-8,w:W+12+2*RAND,h:r.h-WH+12})})();

// ── Trainingskeller: Gewölbeeingang im bewachsenen Hügel, Fackeln (Flamme auf 1,3), feucht und verrußt, Strichliste, die aufhört; Schild auf Holzrahmen ──
(function(){var o=L4.ortVon('training-cellar');if(!o)return;var r=o.rect,X=r.x,Y=r.y,FY=r.y+r.h,TX=o.tuer.x,X1=Math.min(r.x+r.w,MA.x1-MA.d-2),W=X1-X,FH=m(1.75),FW=118;
 teil('sf3-training-cellar','training-cellar',{x:X,y:Y,w:W,h:r.h,fy:FY,fuss:{x:X,y:FY-(r.h-FH),w:W,h:r.h-FH},male:function(g){var i;
  // Hügel aus Erde und Gras
  for(var xx=X;xx<X1;xx++){var t=(xx-X)/W,ht=Y+40+(1-Math.sin(Math.PI*t))*60+hs(xx)*3;R(g,xx,ht,1,FY-ht,mx('#6f7a3e','#4e5a2e',t*.6));if(hs(xx*1.7)>.7)R(g,xx,ht-1-(hs(xx)*3|0),1,3,'#8b9450')}
  for(i=0;i<160;i++){var px=X+hs(i)*W,py=Y+60+hs(i*2.3)*(FY-Y-60);R(g,px,py,2,2,['#5f6a33','#9aa356','#7f8a46','#8a8572'][hs(i*5)*4|0])}
  for(i=0;i<8;i++){var sx=X+10+hs(i*9)*(W-20),sy=Y+90+hs(i*4)*(FY-Y-120);oval(g,sx,sy,6,4,'#8a8572');oval(g,sx-1,sy-1,5,3,'#a7a28c')}
  // Fassade aus Bruchstein mit Gewölbebogen
  var fx=TX-FW/2;wand(g,{x:fx,y:FY-FH,w:FW,h:FH,art:'bruch',farbe:'#9e9584',seed:81,feucht:14,russ:[[6,10,20,40],[FW-26,10,20,40]]});
  for(i=0;i<FW;i+=6)R(g,fx+i,FY-FH-3-(hs(i)*4|0),6,4,'#7f7b68');
  for(i=0;i<11;i++){var a=Math.PI+i/10*Math.PI,ax=TX+Math.cos(a)*36,ay=FY-m(1.0)+Math.sin(a)*30;R(g,ax-5,ay-5,10,9,i%2?'#a9a58e':'#958f78');R(g,ax-5,ay-5,10,1,'#c4c0a6')}
  tuer(g,{cx:TX,fy:FY,w:m(1.05),h:m(1.5),art:'abgang',bogen:true,rahmen:'holz',seed:82});
  al(g,.35,function(){for(var k=0;k<30;k++)R(g,fx+hs(k)*FW,FY-FH+hs(k*3)*FH,2,4+hs(k)*8,'#3e5a3a')});   // feucht, grün
  // Strichliste: 23 Striche in Fünfergruppen, dann nichts mehr
  al(g,.7,function(){for(i=0;i<23;i++){var gx=fx+5+Math.floor(i/5)*12+(i%5)*2;if(i%5===4)linie(g,gx-9,FY-37,gx,FY-43,'#cfc9b8',1);else R(g,gx,FY-45,1,8,'#cfc9b8')}});
  fackel(g,TX-46,FY,{russ:true});fackel(g,TX+46,FY,{russ:true});
  // Holzrahmen mit Schild oben auf dem Hügel
  var sy0=Y+16;[TX-70,TX+66].forEach(function(px){R(g,px,sy0,5,FY-FH-sy0+6,'#5b4330');R(g,px,sy0,2,FY-FH-sy0+6,'#7a5c40')});R(g,TX-74,sy0+2,148,4,'#6b4f30');
  schild(g,TX,sy0+6,o.name.toUpperCase(),{px:11,farbe:'#5a3a22'});schild(g,TX,sy0+26,o.sign,{px:7,farbe:'#4a3020',schief:-.04})}});
 sperre({x:X-RAND,y:FY-(r.h-FH)-8,w:W+2*RAND,h:r.h-FH+12})})();

// ── Ludus (Wohnhaus): billigste Bauweise, Strohdach hängt durch, Laden an einer Angel, Zettel „Rooms available“; Laubengang mit Bank (vorderer Teil) ──
(function(){var o=L4.ortVon('ludus');if(!o)return;var r=o.rect,X=r.x,Y=r.y,X1=Math.min(r.x+r.w,MA.x1-MA.d-3),W=X1-X,FY=r.y+r.h,TX=o.tuer.x,LG=m(.5),FB=FY-LG,WH=m(2.0);
 teil('sf3-ludus','ludus',{x:X-6,y:Y,w:W+12,h:FB-Y,fy:FB,fuss:{x:X-6,y:FB-(FB-Y-WH),w:W+12,h:FB-Y-WH},male:function(g){
  wand(g,{x:X,y:FB-WH,w:W,h:WH,art:'putz',farbe:'#d8c8a0',seed:91,risse:5,feucht:8,sockel:8,platzt:[[30,30,40,20],[W-120,20,30,24],[W/2+40,50,22,12]]});
  var wy=FB-m(.6)-m(.4);[X+40,X+110,X+W-140,X+W-70].forEach(function(fx,i){fenster(g,{x:fx,y:wy,w:22,h:m(.4),art:i===2?'bretter':'laden',haengt:i===1,licht:i===3})});
  tuer(g,{cx:TX,fy:FB,w:m(.8),h:m(1.4),art:'holz',rahmen:'holz',farbe:'#6a4a2e',seed:92});
  zettel(g,TX+m(.4)+6,FB-m(1.15),['ROOMS','AVAILABLE','(always)'],{px:6});
  R(g,X+150,FB-m(.25)-3,60,3,'#7a5a3a');R(g,X+150,FB-m(.25)-3,60,1,'#9a7a54');R(g,X+154,FB-m(.25),3,m(.25),'#5a3e26');R(g,X+203,FB-m(.25),3,m(.25),'#5a3e26');R(g,X+150,FB-m(.5),60,2,'#6a4a2e');   // Bank, Sitzhöhe 0,25
  fass(g,X+W-24,FB,{wasser:true});
  dach(g,{x0:X-6,x1:X1+6,yT:Y+2,yB:FB-WH+6,farbe:'#b8944a',art:'stroh',seed:93,ein:24,sag:7,flicken:[[X+90,Y+20,30,12,'brett']],moos:true});
  schild(g,X+W/2-60,Y+14,o.name.toUpperCase(),{px:12,farbe:'#5a3a22'});schild(g,X+W/2-60,Y+34,o.sign,{px:7,farbe:'#4a3020',schief:-.05})}});
 // Laubengang: Bretterdach auf Pfosten (vorderer Teil), darunter darf man stehen und sitzen
 var pt=FY-m(1.6),at=FB-m(1.9),posts=[X+2,X+Math.round(W*.36),X+Math.round(W*.68),X1-8];
 teil('sf3-ludus-laube','ludus',{x:X-4,y:at-2,w:W+8,h:FY-at+4,fy:FY,fuss:{x:X-4,y:FY-8,w:W+8,h:8},male:function(g){
  g.save();g.beginPath();g.rect(X-4,at,W+8,pt-at+2);g.clip();for(var yy=at;yy<pt+2;yy+=5)for(var xx=X-4-(yy%10?6:0);xx<X1+4;xx+=12){var c=sh('#8a6a44',.82+hs(xx*.3+yy)*.3);R(g,xx,yy,12,5,sh(c,.7));R(g,xx,yy,11,4,c);R(g,xx,yy,11,1,sh(c,1.2))}
  R(g,X+W*.5,at+6,18,8,'#5e4630');g.restore();
  for(var x2=X-4;x2<X1+4;x2+=6){var l=1+(hs(x2*1.3)*4|0);R(g,x2,pt+1,5,l,'#6a4c30');R(g,x2,pt+1+l,5,1,'#2a2018')}al(g,.25,function(){R(g,X,pt+6,W,5,'#231d14')});
  posts.forEach(function(px,i){var sch=i===2?2:0;R(g,px,pt,6,FY-pt,'#5b4330');R(g,px,pt,2,FY-pt,'#7a5c40');R(g,px-2,FY-3,10,3,'#4a3424');if(sch)linie(g,px+6,pt+10,px+16,pt+2,'#4a3424',2)});
  R(g,posts[1]+6,FY-m(.9),posts[2]-posts[1]-6,1,'#6a6050');for(var k=0;k<4;k++){var wx=posts[1]+16+k*22;R(g,wx,FY-m(.9),12,14+(k%2)*4,['#c8bca0','#a89880','#d4c8aa','#b0a088'][k]);R(g,wx+4,FY-m(.9)+6,3,3,'#2a241c')}   // Wäsche mit Löchern
 }});
 sperre({x:X-6-RAND,y:FB-(FB-Y-WH)-8,w:W+12+2*RAND,h:FB-Y-WH+10});
 sperre({x:X-6-RAND,y:FB,w:RAND+14,h:LG+6});sperre({x:X1-12,y:FB,w:RAND+16,h:LG+6});posts.slice(1,3).forEach(function(px){sperre({x:px-12,y:FY-10,w:30,h:16})})})();

// ── Lagerhaus: Holzscheune, undichtes Dach mit Eimer darunter, offenes Tor mit Heu, angenagte Kornsäcke (Ratten kommen echt mit SF7); Heu, Fässer und Karren davor ──
(function(){var o=L4.ortVon('warehouse');if(!o)return;var r=o.rect,X=r.x,Y=r.y,W=r.w,FY=r.y+r.h,TX=o.tuer.x,WH=m(2.1),BX=X+44,BW=W-108;
 teil('sf3-warehouse','warehouse',{x:BX-8,y:Y+6,w:BW+16,h:r.h-6,fy:FY,fuss:{x:BX-8,y:FY-(r.h-WH),w:BW+16,h:r.h-WH},male:function(g){
  wand(g,{x:BX,y:FY-WH,w:BW,h:WH,art:'holz',farbe:'#8a6440',seed:101});
  [BX,BX+BW-6,BX+BW*.5].forEach(function(px){R(g,px,FY-WH,6,WH,'#5b4330');R(g,px,FY-WH,2,WH,'#7a5c40')});
  // Tor: linker Flügel offen (Heu drinnen), rechter zu mit Andreaskreuz
  var TW=m(1.3),TH=m(1.5),tx=TX-TW/2;R(g,tx-4,FY-TH-4,TW+8,TH+4,'#4a3424');R(g,tx,FY-TH,TW/2,TH,'#1a140e');
  for(var i=0;i<3;i++)for(var j=0;j<2;j++)heu(g,tx+1+j*m(.32),FY-2-i*m(.38),m(.3),m(.36));
  tuer(g,{cx:tx+TW*.75,fy:FY,w:TW/2,h:TH,art:'tor',rahmen:'holz',farbe:'#7a5634',seed:102});linie(g,tx+TW/2+2,FY-3,tx+TW-3,FY-TH+3,'#5a3e26',3);linie(g,tx+TW/2+2,FY-TH+3,tx+TW-3,FY-3,'#5a3e26',3);
  R(g,tx-12,FY-TH+4,9,TH-4,'#7a5634');for(var k=0;k<TH-4;k+=6)R(g,tx-12,FY-TH+4+k,9,1,'#5a3e26');   // offener Flügel, zur Seite geklappt
  fenster(g,{x:BX+30,y:FY-m(.6)-m(.4),w:20,h:m(.4),art:'laden',rahmen:'#6a5038'});fenster(g,{x:BX+BW-56,y:FY-m(.6)-m(.4),w:20,h:m(.4),art:'bretter',rahmen:'#6a5038'});
  // Säcke am Tor, einer angenagt, Korn verstreut
  sack(g,tx+TW+14,FY,{loch:true});sack(g,tx+TW+26,FY-1,{});
  dach(g,{x0:BX-8,x1:BX+BW+8,yT:Y+8,yB:FY-WH+2,farbe:'#a8543a',seed:103,ein:34,loch:[[BX+BW*.72,FY-WH-26,4]],flicken:[[BX+50,Y+30,26,12,'brett'],[BX+BW-80,Y+40,18,10,'#8a8a7a']],moos:true});
  // Tropfen aus dem Loch in den Eimer
  var ex=BX+BW*.72;for(i=0;i<4;i++)R(g,ex,FY-WH+6+i*12,1,3,'#9ac0cc');eimer(g,ex,FY+2,{});
  schild(g,BX+BW/2-60,Y+22,o.name.toUpperCase(),{px:12,farbe:'#5a3a22',schief:-.02});schild(g,BX+BW/2-60,Y+42,o.sign,{px:7,farbe:'#4a3020'})}});
 sperre({x:BX-8-RAND,y:FY-(r.h-WH)-8,w:BW+16+2*RAND,h:r.h-WH+12});
 // Heu links (gestapelt), Fässer und Karren rechts: eigene Bilder mit eigener Fußlinie
 var HX=X+2,HF=FY+6;teil('sf3-warehouse-heu','warehouse',{x:HX-2,y:HF-m(.8)-4,w:m(.62)*2+8,h:m(.8)+10,fy:HF,fuss:{x:HX-2,y:HF-14,w:m(.62)*2+8,h:14},male:function(g){heu(g,HX,HF);heu(g,HX+m(.62)+2,HF-1);heu(g,HX+m(.31),HF-m(.4)-1)}});
 sperre({x:HX-RAND,y:HF-20,w:m(.62)*2+8+2*RAND,h:24});
 var FX=X+W-52,FF=FY+4;teil('sf3-warehouse-faesser','warehouse',{x:FX-12,y:FF-m(.45)-6,w:60,h:m(.45)+10,fy:FF,fuss:{x:FX-12,y:FF-12,w:60,h:12},male:function(g){fass(g,FX,FF-6);fass(g,FX+20,FF);kiste(g,FX+28,FF-1,m(.42),m(.35))}});
 sperre({x:FX-12-RAND,y:FF-16,w:60+2*RAND,h:20});
 var KX=X+W-20,KF=FY+24;teil('sf3-warehouse-karren','warehouse',{x:KX-4,y:KF-m(.75),w:m(.85)+m(.45)+10,h:m(.75)+6,fy:KF,fuss:{x:KX-4,y:KF-12,w:m(.85)+m(.45)+10,h:12},male:function(g){karren(g,KX,KF)}});
 sperre({x:KX-4-RAND,y:KF-18,w:m(.85)+m(.45)+10+2*RAND,h:22})})();

// ── Marktstand an der Mauer: geflickte Plane, Tisch mit Keil gerade gestellt, Ware von Gefallenen mit Schildchen „Barely Used“ ──
(function(){var o=L4.ortVon('market-stall');if(!o||L4.MV)return;   // MV0: steht vor dem Tor (ludus/markt.js)
 var r=o.rect,X=r.x+20,FY=r.y+r.h,W=r.w-40,TX=o.tuer.x,BH=m(2.0),FH=m(1.6),TT=m(.5),D=m(.62),Y=FY-D-BH-30;
 teil('sf3-market-stall','market-stall',{x:X-14,y:Y,w:W+28,h:FY-Y+2,fy:FY,fuss:{x:X-14,y:FY-D-8,w:W+28,h:D+8},male:function(g){var i;
  // Rückwand aus Brettern mit Regal, Pfosten hinten
  wand(g,{x:X,y:FY-D-BH+14,w:W,h:BH-14,art:'holz',farbe:'#7a5a3a',seed:111});R(g,X,FY-D-m(1.0),W,3,'#5a3e26');
  for(i=0;i<8;i++){var hx=X+16+i*(W-30)/8;oval(g,hx+6,FY-D-m(1.0)-6,6,5,i%2?'#8a949a':'#a0a8aa');R(g,hx,FY-D-m(1.0)-3,12,2,'#6a7276')}   // Helme
  // Plane, rot-weiß, geflickt, Saum ausgefranst
  var pt=FY-FH;g.save();g.beginPath();g.moveTo(X-10,FY-D-BH);g.lineTo(X+W+10,FY-D-BH);g.lineTo(X+W+14,pt);g.lineTo(X-14,pt);g.closePath();g.clip();
  for(var xx=X-14;xx<X+W+14;xx+=14){var c=(xx/14|0)%2?'#e6dcc4':'#b8473a';R(g,xx,FY-D-BH,14,BH,c);R(g,xx,FY-D-BH,1,BH,sh(c,1.1))}
  R(g,X+60,FY-D-BH+10,26,16,'#8a7a5a');R(g,X+60,FY-D-BH+10,26,1,'#a89a7a');for(i=0;i<6;i++)R(g,X+60+i*5,FY-D-BH+10+(i%2)*15,2,1,'#2a2420');R(g,X+W-100,FY-D-BH+20,20,12,'#4a6a8a');g.restore();
  for(xx=X-14;xx<X+W+14;xx+=7){var l=2+(hs(xx)*6|0);R(g,xx,pt,7,l,(xx/14|0)%2?'#d6ccb4':'#a43e32');if(hs(xx*3)>.7)R(g,xx+3,pt+l,1,3,'#d6ccb4')}
  al(g,.25,function(){R(g,X-10,pt+8,W+20,6,'#231d14')});
  [X-12,X+W+6].forEach(function(px){R(g,px,pt,6,FH,'#5b4330');R(g,px,pt,2,FH,'#7a5c40')});
  // Tisch 0,5 hoch mit Keil, Ware
  var ty=FY-TT;R(g,X+10,ty,W-20,4,'#9a7a50');R(g,X+10,ty,W-20,1,'#c0a070');R(g,X+12,ty+4,W-24,TT-10,'#6a4c30');R(g,X+14,ty+4,4,TT-4,'#4a3424');R(g,X+W-18,ty+4,4,TT-6,'#4a3424');
  R(g,X+W-22,FY-3,10,3,'#c0a070');R(g,X+W-20,FY-5,6,2,'#c0a070');   // Keil
  fass(g,X-24,FY+1);kiste(g,X+W+10,FY,m(.42),m(.35),'#9a7a50');fass(g,X+W+22,FY-m(.35)+1);
  schild(g,X+W/2,FY-D-BH+2,o.name.toUpperCase(),{px:12,farbe:'#5a3a22'});schild(g,X+W/2,FY-D-BH+22,o.sign,{px:6,farbe:'#4a3020',schief:.03})}});
 // WK5: Kram auf dem Tisch als eigenes Bild; liegt echte Ware aus der Waffenkammer da, nimmt ludus/kunden.js es weg und legt sie stattdessen hin
 teil('sf3-market-stall-deko','market-stall',{x:X+20,y:FY-TT-26,w:W-40,h:30,fy:FY+1,fuss:{x:X+20,y:FY-D-8,w:W-40,h:D+8},male:function(g){var ty=FY-TT;
  linie(g,X+30,ty-2,X+62,ty-6,'#b8c0bc',2);R(g,X+26,ty-4,6,3,'#6a4a2e');zettel(g,X+40,ty-16,['Barely used'],{px:5});
  oval(g,X+100,ty-6,9,6,'#8a949a');zettel(g,X+90,ty-22,['Barely used'],{px:5});
  R(g,X+140,ty-5,14,4,'#6a4a2e');R(g,X+158,ty-5,14,4,'#6a4a2e');zettel(g,X+144,ty-18,['Sandals, pair','(one owner)'],{px:5});
  disc(g,X+210,ty-8,8,'#8a5a3a');disc(g,X+210,ty-8,5,'#c9a640');zettel(g,X+222,ty-14,['Shield, 1 hole'],{px:5});
  R(g,X+260,ty-6,30,2,'#3a3430');zettel(g,X+262,ty-16,['Chain, used'],{px:5});}});
 sperre({x:X-24-RAND,y:FY-D-12,w:W+48+2*RAND,h:D+16})})();

// Mauerränder wieder sperren: das Entfernen der Platzhalter hat ihre Sperrflächen (die teils auf der Ostmauer lagen) freigegeben.
if(MA){[[MA.x0,MA.y0,MA.x1-MA.x0,MA.d],[MA.x1-MA.d,MA.y0,MA.d,MA.y1-MA.y0]].forEach(function(b){L4.gehkarte.setze({x:b[0],y:b[1],w:b[2],h:b[3]},2)})}
L4.sf3={sperren:sperr,stat:stat};
})(typeof self!=='undefined'?self:this);
