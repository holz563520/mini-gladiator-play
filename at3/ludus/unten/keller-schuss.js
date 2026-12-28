// WAS DIE DATEI TUT: Schießbahn „The Long Regret“ im Untergrund-Trainingsgelände (UNTERGRUND_FAHRPLAN.md, Schritt UG3b): meldet den Bereich 'range' bei L4KELLER an.
// · Sechs Bahnen hintereinander: I–IV Bogen, V–VI Armbrust (Plätze 0–5 wie L4KPLAN), Plätze 6–7 warten. Ziele auf drei Entfernungen: Strohscheiben (I, IV, VI), Pendelsack (II),
//   Holzschild (III), eiserner Drehschild (V). Dahinter je Bahn ein Pfeilfang. Schützen sind die echten Gladiatoren mit den Übungsstreifen 'bogen'/'armbrust' (UG0).
// · Schuss: der Pfeil verlässt die Sehne genau im Trefferbild an der echten Pfeilspitze (einmal je Streifen ausgemessen), fliegt, steckt, zittert. Wohin: ziel, fang (daneben,
//   Pfeilfang), boden, wand, decke. Höchstens MAX (60) bewegliche Pfeile, davon DECKE an der Decke; kommt einer dazu, fällt dort der älteste herunter.
// · Ab SAMMELN steckenden Pfeilen (oder wenn eine Scheibe liegt) ist Feuerpause: einer läuft vor, zieht die Pfeile, stellt die Scheibe auf, wirft das Bündel ins Fass.
//   Mancher schießt trotzdem (nie ein Treffer, nur ein Pfeil vor die Füße). Scheiben fallen nur, wenn ihr Schütze sich weggedreht hat.
// · Kosten: alles vorgezeichnet (Pfeile in 19 Winkeln), Pendeln aus L4KELLER.pendel, Stehendes mit 0,2 Bildern je Sekunde, außerhalb des Ausschnitts ruht alles (takt).
// Texte sprache/unten-keller-schuss-en.json. Notausschalter ?ug3b=0 oder ?ug3=0 (Halle bleibt abgesperrt), ?ug=0 (alles).
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,B=root.L4UBAU,D=root.document;if(!KE||!U||!B)return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
if(/[?&](ug|ug1|ug3|ug3b)=0\b/.test(root.location&&root.location.search||''))return;
var hs=B.hs,r=KE.rect('range'),TX={},MAX=60,DECKE=14,SAMMELN=40,P2=Math.PI/2;
var STROH=['#e2c56a','#c9a24a','#a47d34','#7d5c26'],HOLZ=['#94693b','#7a5630','#5c3e21','#33220f'],KREIDE='#cfc9ba';
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX[k]!=null?TX[k]:''}
var zn=0;function zuf(){zn=(zn+1)%1e6;return hs(zn,zn>>7,311)}
function von(a,b){return a+(b-a)*zuf()}

// ══════ Lage ══════
function bahnY(i){return r.y+28+i*27}                                   // Fußlinie der Bahn
var ZIEL=[['scheibe',590],['sack',490],['holz',390],['scheibe',535],['eisen',330],['scheibe',466]].map(function(z,i){return{typ:z[0],x:r.x+z[1],fy:bahnY(i)}}),FANG=r.x+612;
var PLATZ=[0,1,2,3,4,5].map(function(i){return[r.x+(i&1?86:126),bahnY(i),0]}).concat([[r.x+28,r.y+46,0],[r.x+50,r.y+74,0]]),FASS=[r.x+62,r.y+20];
// Gewölbelinie an der Rückwand (Pfeiler alle 128 Punkte): dort bleiben die Pfeile in der Decke stecken
function deckeY(x){var u=((x-r.x)%128-64)/64;return r.y-108+13*u*u}

// ══════ Pfeile und Bolzen: 19 Winkel (−90° … 90°), Reihen: Pfeil rot/hell, steckend rot/hell, Bolzen, Bolzen steckend ══════
var ZP=28,NW=19,LANG=[23,23,18,18,12,9],PF=null;
function pfeilBild(){var c=U.leinwand(ZP*NW,ZP*6),g=c.getContext('2d');for(var q=0;q<6;q++)for(var w=0;w<NW;w++){var a=(w-9)*Math.PI/18,cx=Math.cos(a),cy=Math.sin(a),L=LANG[q],ox=w*ZP+14,oy=q*ZP+14,st=q===2||q===3||q===5,bo=q>3,i;
  function pkt(s,n,c2,d){R(g,Math.round(ox+cx*s-cy*n),Math.round(oy+cy*s+cx*n),d||1,d||1,c2)}
  for(i=-L/2;i<=L/2;i+=.5){pkt(i,1,'#2f1e10');if(bo)pkt(i,-1,'#8a6338')}
  for(i=-L/2;i<=L/2;i+=.5)pkt(i,0,bo?'#6b4827':'#d2ab72');
  var fe=bo?'#b8b09c':q&1?'#efe6cf':'#b23c2a',fd=bo?'#7d776a':q&1?'#b9ae92':'#74231a',fl=bo?3:6;
  for(i=0;i<fl;i+=.5){pkt(-L/2+i+.5,-1-(i<fl*.35?1:0),fe);pkt(-L/2+i+.5,-1,fe);pkt(-L/2+i+.5,1+(i<fl*.35?1:0),fd);pkt(-L/2+i+.5,1,fd)}
  if(!st){for(i=0;i<4;i+=.5)pkt(L/2+i-2,0,i<3?'#c9ccd0':'#fff');pkt(L/2-2,-1,'#8f9398');pkt(L/2-2,1,'#55585c');if(bo)pkt(L/2-1,1,'#55585c')}}
 return c}
// Pfeil zeichnen: x, y = Spitze bzw. Eintrittsstelle, a = Winkel im Bogenmaß
// grob = Übersicht (kleiner Zoom): Bewegtes läuft mit 10 statt 30 Bildern je Sekunde
var GROB=false;
function pfeil(g,q,x,y,a){var w=Math.max(0,Math.min(NW-1,Math.round(a*18/Math.PI)+9)),b=(w-9)*Math.PI/18,h=LANG[q]/2;g.drawImage(PF,w*ZP,q*ZP,ZP,ZP,Math.round(x-Math.cos(b)*h)-14,Math.round(y-Math.sin(b)*h)-14,ZP,ZP)}
function steck(art){return art>3?5:art+2}
function zittern(s){return s<.5?Math.sin(s*62)*.2*(1-s*2):0}

// ══════ Ziele ══════
function ellipse(g,cx,cy,rx,ry,c){for(var d=-ry;d<=ry;d++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-d*d/(ry*ry+.5))));if(w>0)R(g,cx-w,cy+d,2*w,1,c)}}
function loecher(g,cx,cy,rx,ry,n,s){for(var i=0;i<n;i++){var a=hs(i,s,321)*6.28,q=.35+hs(i,s,322)*.6,x=Math.round(cx+Math.cos(a)*rx*q),y=Math.round(cy+Math.sin(a)*ry*q);R(g,x,y,2,1,'#1d120a');R(g,x-1,y+1,1,1,STROH[i&3])}}
// Strohscheibe auf drei Beinen, schräg von vorn: Fläche links, Strohwulst nach rechts. Fuß bei 26/58. art 0: Mitte unberührt, 1: geflickt, 2: Ringe dorthin gemalt, wo die Pfeile landen
function scheibeMalen(g,art){var i,y,cx=21,cy=25;
 for(i=0;i<40;i++){R(g,17-(i>>3),18+i,3,1,HOLZ[3]);R(g,18-(i>>3),18+i,1,1,HOLZ[0]);R(g,30+(i>>2),18+i,3,1,HOLZ[3]);R(g,31+(i>>2),18+i,1,1,HOLZ[2])}                // Beine
 R(g,12,46,26,3,HOLZ[3]);R(g,13,46,24,1,HOLZ[0]);
 for(i=10;i>=0;i--)ellipse(g,cx+i,cy,10,20,i===10?'#33220f':STROH[(i*7+art)%3+1]);                                                                              // Wulst, Lage für Lage
 for(y=-18;y<19;y+=4)for(i=0;i<9;i+=2){var w=Math.round(10*Math.sqrt(Math.max(0,1-y*y/400)));R(g,cx+w+i,cy+y+(i&1),1,3,'#6b4a1e')}                                 // Naht
 for(i=0;i<16;i++){var a=i/16*6.28;R(g,Math.round(cx+10+Math.cos(a)*10),Math.round(cy+Math.sin(a)*20),2+(i&1),1,STROH[i&3])}                                    // ausgefranst
 ellipse(g,cx,cy,11,20,'#33220f');ellipse(g,cx,cy,10,19,'#d8c487');for(i=0;i<40;i++){var b=hs(i,art,331)*6.28,q=hs(i,art,332);R(g,Math.round(cx+Math.cos(b)*q*8),Math.round(cy+Math.sin(b)*q*17),2,1,i&1?'#c0a866':'#eadba6')}
 var mx=art===2?cx+2:cx,my=art===2?cy+8:cy,k=art===2?.6:1;if(art===2){ellipse(g,cx-1,cy-6,4,7,'#c7b274');R(g,cx-4,cy-9,7,1,'#8e2a1c');R(g,cx-4,cy-3,7,1,'#8e2a1c');for(i=0;i<9;i++){R(g,cx-5+i,cy-11+i,1,2,'#3a2616');R(g,cx+3-i,cy-11+i,1,2,'#3a2616')}}   // alte Mitte durchgestrichen
 ellipse(g,mx,my,Math.round(8*k),Math.round(15*k),'#8e2a1c');ellipse(g,mx,my,Math.round(6*k),Math.round(11*k),'#e3d3a6');ellipse(g,mx,my,Math.round(4*k),Math.round(7*k),'#a93a26');ellipse(g,mx,my,2,Math.round(4*k),'#f3dfa8');
 if(art===0)loecher(g,cx,cy,10,18,15,art);else if(art===1){loecher(g,cx,cy,9,17,9,art);R(g,cx-7,cy+6,8,8,'#4a2d16');R(g,cx-6,cy+7,6,6,'#8a5a33');for(i=0;i<4;i++){R(g,cx-8,cy+7+i*2,2,1,'#e9e2cf');R(g,cx,cy+7+i*2,2,1,'#e9e2cf')}}else{loecher(g,mx,my,5,8,8,art);R(g,mx+1,my+9,1,5,'#a93a26');R(g,mx-2,my+10,1,3,'#a93a26')}}   // noch feuchte Farbe
function sackMalen(g){var i,y,cx=18;R(g,cx-1,0,2,7,'#8d7443');R(g,cx-4,5,8,3,'#5e4426');                                                                        // 36 × 46, Aufhängung oben Mitte
 for(y=0;y<33;y++){var w=y<4?6+y*2:y<24?13:13-((y-24)>>1),yy=7+y;R(g,cx-w-1,yy,2*w+2,1,'#33220f');R(g,cx-w,yy,2*w,1,'#a17f4e');R(g,cx-w,yy,5,1,'#b5925e');R(g,cx+w-6,yy,4,1,'#8b6b40');R(g,cx+w-2,yy,2,1,'#6e5231');if(y%2)for(i=0;i<4;i++)R(g,cx-w+2+(hs(y,i,341)*(2*w-4)|0),yy,1,1,i&1?'#8b6b40':'#c4a26c')}
 R(g,cx-9,40,18,1,'#33220f');ellipse(g,cx-4,22,6,9,'#8e2a1c');ellipse(g,cx-4,22,4,6,'#d8c487');ellipse(g,cx-4,22,2,3,'#8e2a1c');
 R(g,cx+3,12,7,6,'#3d2413');R(g,cx+4,13,5,4,'#74482a');R(g,cx+2,30,6,1,'#2a1a0c');for(i=0;i<3;i++)R(g,cx+2+i*2,29,1,3,'#d9c9a0');loecher(g,cx-3,22,8,13,7,5)}
function galgenMalen(g){var i;R(g,2,60,74,3,'rgba(0,0,0,.32)');[4,68].forEach(function(p){R(g,p-3,57,12,5,HOLZ[3]);R(g,p-2,57,10,2,HOLZ[1]);R(g,p,4,6,55,HOLZ[3]);R(g,p+1,4,4,55,HOLZ[1]);R(g,p+1,4,1,55,HOLZ[0]);for(i=0;i<5;i++)R(g,p+1+(i&1),12+i*9,3,1,HOLZ[3])});   // breit genug: der Sack schwingt frei zwischen den Pfosten
 R(g,0,2,78,6,HOLZ[3]);R(g,1,3,76,4,HOLZ[1]);R(g,1,3,76,1,HOLZ[0]);R(g,36,1,7,8,'#3a3a3e');R(g,37,1,5,1,'#77787f');for(i=0;i<7;i++){R(g,10+i,14-i,2,2,HOLZ[2]);R(g,67-i,14-i,2,2,HOLZ[2])}}
function holzschildMalen(g){var i,cx=17,cy=24;R(g,20,24,5,34,HOLZ[3]);R(g,21,24,3,34,HOLZ[1]);R(g,21,24,1,34,HOLZ[0]);R(g,10,55,26,5,HOLZ[3]);R(g,11,55,24,3,HOLZ[1]);R(g,11,55,24,1,HOLZ[0]);   // Pfosten und Kreuz
 for(i=4;i>=0;i--)ellipse(g,cx+i,cy,12,20,i===4?'#1d150d':'#4a331c');ellipse(g,cx,cy,12,20,'#2a1a0e');ellipse(g,cx,cy,11,19,'#3f6b66');
 for(i=-18;i<19;i++){var w=Math.round(11*Math.sqrt(Math.max(0,1-i*i/362)));[-5,1,6].forEach(function(x){if(Math.abs(x)<w)R(g,cx+x,cy+i,1,1,'#24413e')});if(i<-9&&w>3)R(g,cx-w+1,cy+i,2*w-3,1,'#4f827c');if(i>-6&&i<6)R(g,cx-w,cy+i,2*w,1,i&1?'#c9b26a':'#b89f58')}
 ellipse(g,cx,cy,4,6,'#2c2d30');ellipse(g,cx-1,cy-1,3,4,'#8b8f96');R(g,cx-3,cy-4,2,2,'#c7cad0');
 [[-7,-9],[5,-13],[-5,11],[6,9],[2,14],[-9,4]].forEach(function(p,j){R(g,cx+p[0],cy+p[1],2,2,'#15100c');R(g,cx+p[0]+2,cy+p[1],2+(j&1),1,'#c79a5c')});R(g,cx+7,cy-19,6,9,'rgba(0,0,0,0)');g.clearRect(cx+8,cy-17,5,7)}                // angebissene Kante
// Drehschild: Breite folgt der Drehung (cos), hinten rohes Holz mit Riemen. Zelle 44 × 60, Achse bei 22
function eisenMalen(g,c){var vorn=c>=0,w=Math.max(2,Math.round(13*Math.abs(c))),cx=22,y,i;R(g,20,44,5,14,'#1b1c1f');R(g,21,44,2,14,'#6a6b71');R(g,9,55,27,5,HOLZ[3]);R(g,10,55,25,3,HOLZ[1]);R(g,10,55,25,1,HOLZ[0]);R(g,21,2,3,4,'#6a6b71');
 for(y=0;y<40;y++){var e=y<2||y>37?1:0,yy=5+y;R(g,cx-w-1+e,yy,2*w+3-2*e,1,'#17181a');R(g,cx-w+e,yy,2*w+1-2*e,1,vorn?(y<3||y>36?'#8b8f96':'#6d2a20'):(y%9===0?'#4a331c':'#7a5630'))}
 if(w>4&&vorn){R(g,cx-w,5,2,40,'#9a9ea6');R(g,cx+w-1,5,2,40,'#55585e');for(y=8;y<42;y+=6){R(g,cx-w,yy=y,1,1,'#2a2b2e');R(g,cx+w,y,1,1,'#2a2b2e')}var q=w/13;
  R(g,cx-Math.round(7*q),12,Math.max(1,Math.round(3*q)),9,'#d9b24a');R(g,cx+Math.round(5*q),12,Math.max(1,Math.round(3*q)),9,'#d9b24a');R(g,cx-Math.round(7*q),33,Math.round(15*q),2,'#d9b24a');R(g,cx-Math.round(9*q),30,Math.max(1,Math.round(2*q)),4,'#d9b24a');R(g,cx+Math.round(8*q),36,Math.max(1,Math.round(2*q)),3,'#d9b24a');   // gemaltes Gesicht, schief lächelnd
  ellipse(g,cx,25,Math.max(1,Math.round(5*q)),5,'#2c2d30');ellipse(g,cx-1,24,Math.max(1,Math.round(4*q)),4,'#a2a6ad');
  for(i=0;i<9;i++)R(g,cx+Math.round((hs(i,1,351)-.5)*22*q),9+(hs(i,2,351)*32|0),2,2,i%3?'#3c1712':'#0f0a08')}
 else if(w>4){R(g,cx-Math.round(w*.6),16,Math.round(w*1.2),2,'#2c1d12');R(g,cx-Math.round(w*.6),31,Math.round(w*1.2),2,'#2c1d12');R(g,cx-1,20,2,10,'#a8703e')}}
function leinen(w,h,m){var c=D.createElement('canvas');c.width=w;c.height=h;m(c.getContext('2d'));return c}

var WINKEL=[0,.1,.38,.8,1.22,P2];   // Lagen der fallenden Scheibe
function zielBauen(K,i){var o=ZIEL[i],z={i:i,typ:o.typ,x:o.x,fy:o.fy,pf:[],a:0,t0:-99,zeit:0,lage:'steht',fz:0,wi:0,treffer:0,seit:0,dreh:0,dv:0,rinnt:0,wach:0,kippt:i>0&&o.typ==='scheibe'},bx,by,bw,bh,bild,n=0;
 if(o.typ==='scheibe'){var art=i===0?0:i===3?1:2,roh=leinen(48,60,function(g){scheibeMalen(g,art)}),Z=92,H=70,NL=z.kippt?6:2;bild=U.leinwand(Z*NL,H);var g=bild.getContext('2d');g.imageSmoothingEnabled=false;
  WINKEL.slice(0,NL).forEach(function(a,k){g.save();g.beginPath();g.rect(k*Z,0,Z,H);g.clip();g.translate(k*Z+38,62);g.rotate(a);g.drawImage(roh,-34,-58);g.restore()});bx=-38;by=-62;bw=Z;bh=H;
  z.male=function(g){R(g,z.x-18,z.fy-2,z.wi>3?58:36,4,'rgba(0,0,0,.3)');g.drawImage(bild,z.wi*Z,0,Z,H,z.x-38,z.fy-62,Z,H)};
  // Eintrittsstellen relativ zum Fuß, gedreht mit der Lage der Scheibe (Drehpunkt = hinterer Fuß, 8 rechts der Mitte)
  z.ort=function(p){var a=WINKEL[z.wi],x=p.x-0,y=p.y;return{x:z.x+x*Math.cos(a)-y*Math.sin(a),y:z.fy+x*Math.sin(a)+y*Math.cos(a),a:p.a+a}};
  z.punkt=function(){var a=zuf()*6.28,q=art===0?.45+zuf()*.5:Math.sqrt(zuf())*.9;return{x:-13+Math.cos(a)*q*5,y:-33+Math.sin(a)*q*16}}}
 else if(o.typ==='sack'){var ro=leinen(36,46,sackMalen),N=25;bild=U.leinwand(64*N,46);var s=bild.getContext('2d');for(var k=0;k<N;k++)for(var y=0;y<46;y++)s.drawImage(ro,0,y,36,1,k*64+14+Math.round((k-12)*y/40),y,36,1);var ga=leinen(78,64,galgenMalen);
  K.bild({id:'ug3b-galgen',x:z.x-39,y:z.fy-62,w:78,h:64,fy:z.fy-.4,fuss:{x:z.x-36,y:z.fy-6,w:72,h:6},img:ga});bx=-32;by=-55;bw=64;bh=56;
  z.aus=function(){return Math.max(-12,Math.min(12,z.a*KE.ausschlag(KE.pendel('sack'),z.zeit-z.t0)))};
  z.male=function(g){var a=Math.round(z.aus());R(g,z.x-12+a,z.fy-3,24,3,'rgba(0,0,0,.28)');if(z.haufen>0)R(g,z.x-5-(z.haufen>>1),z.fy-1,10+z.haufen,2,'#b99a5c');g.drawImage(bild,(a+12)*64,0,64,46,z.x-32,z.fy-55,64,46);
   if(z.rinnt>0)for(var q=0;q<5;q++){var v=(z.zeit*2.2+q*.2)%1;R(g,z.x-3+Math.round(a*.9),z.fy-19+Math.round(v*17),1,2,q&1?'#d8b878':'#b99a5c')}};
  z.haufen=0;z.ort=function(p){var a=z.aus(),h=(55+p.y)/40;return{x:z.x+p.x+a*h,y:z.fy+p.y,a:p.a-a*.012}};z.punkt=function(){return{x:-11+zuf()*3,y:-33+(zuf()-.5)*20}}}
 else if(o.typ==='holz'){var rh=leinen(44,62,holzschildMalen);bild=U.leinwand(56*5,62);var h=bild.getContext('2d');h.imageSmoothingEnabled=false;for(var j=0;j<5;j++){h.save();h.translate(j*56+28,58);h.rotate((j-2)*.045);h.drawImage(rh,-22,-58);h.restore()}bx=-28;by=-58;bw=56;bh=62;
  z.aus=function(){return Math.max(-2,Math.min(2,z.a*KE.ausschlag(KE.pendel('brett'),z.zeit-z.t0)))};
  z.male=function(g){R(g,z.x-14,z.fy-2,30,4,'rgba(0,0,0,.3)');g.drawImage(bild,(Math.round(z.aus())+2)*56,0,56,62,z.x-28,z.fy-58,56,62)};
  z.ort=function(p){var a=Math.round(z.aus())*.045;return{x:z.x+p.x-p.y*a,y:z.fy+p.y+p.x*a,a:p.a+a}};z.punkt=function(){return{x:-11+zuf()*5,y:-34+(zuf()-.5)*28}}}
 else{var C=[1,.82,.5,.12,-.12,-.5,-.82,-1];bild=U.leinwand(44*8,62);var e=bild.getContext('2d');C.forEach(function(c,q){e.save();e.beginPath();e.rect(q*44,0,44,62);e.clip();e.translate(q*44,0);eisenMalen(e,c);e.restore()});bx=-30;by=-58;bw=60;bh=62;
  z.male=function(g){var c=Math.cos(z.dreh),b=0,d=9;for(var q=0;q<8;q++)if(Math.abs(C[q]-c)<d){d=Math.abs(C[q]-c);b=q}R(g,z.x-14,z.fy-2,30,4,'rgba(0,0,0,.3)');g.drawImage(bild,b*44,0,44,62,z.x-22,z.fy-58,44,62)};
  z.ort=function(p){var c=Math.cos(z.dreh);return c<.25?null:{x:z.x+p.x*c,y:z.fy+p.y,a:p.a}};z.punkt=function(){return{x:-9+zuf()*8,y:-33+(zuf()-.5)*26}}}
 z.l=K.leben({id:'ug3b-ziel-'+i,rect:{x:z.x+bx-24,y:z.fy+by,w:bw+24,h:bh+2},fps:.2,ebene:'sortiert',fy:z.fy,male:function(g){z.male(g);for(var q=0;q<z.pf.length;q++){var p=z.pf[q],w=z.ort(p);if(w)pfeil(g,steck(p.art),w.x,w.y,w.a+zittern(z.zeit-p.t))}}});
 z.hit=function(p,st){z.treffer++;z.seit++;z.wach=3;p.t=z.zeit;z.pf.push(p);if(z.pf.length>9)z.pf.shift();
  var w=z.ort(p)||{x:z.x,y:z.fy-33};
  if(z.typ==='scheibe'){KE.teile.wirf({bereich:'range',art:'stroh',x:w.x,y:w.y,boden:z.fy+3,n:3+(zuf()*3|0),richtung:-1,staerke:.55});if(z.lage==='steht'){z.fz=.16;z.wi=1}}
  else if(z.typ==='sack'){z.a=z.a*.3*(z.zeit-z.t0<1?1:0)+8+st*5;z.t0=z.zeit;z.rinnt=3.5;z.wach=6;z.haufen=Math.min(14,z.haufen+1);KE.teile.wirf({bereich:'range',art:'staub',x:w.x,y:w.y,boden:z.fy,n:2,richtung:-1})}
  else if(z.typ==='holz'){z.a=2;z.t0=z.zeit;KE.teile.wirf({bereich:'range',art:'splitter',x:w.x,y:w.y,boden:z.fy+4,n:3,richtung:-1,staerke:.7})}
  else{z.von=z.dreh%6.2832;z.dz=0;z.dreht=true;z.wach=4;KE.teile.wirf({bereich:'range',art:'splitter',x:w.x,y:w.y,boden:z.fy+4,n:2,richtung:-1,staerke:.8})}};
 z.takt=function(dt){z.zeit+=dt;if(z.rinnt>0)z.rinnt-=dt;if(z.wach>0){z.wach-=dt;}
  if(z.typ==='scheibe'){if(z.lage==='steht'&&z.fz>0){z.fz-=dt;if(z.fz<=0)z.wi=0}
   else if(z.lage==='faellt'){z.fz+=dt;z.wach=2;var k=z.fz<.5?1:z.fz<.66?2:z.fz<.76?3:z.fz<.82?4:5;if(k!==z.wi){z.wi=k;if(k===5){z.lage='liegt';KE.teile.wirf({bereich:'range',art:'staub',x:z.x+30,y:z.fy-2,boden:z.fy,n:5});KE.teile.wirf({bereich:'range',art:'stroh',x:z.x+34,y:z.fy-12,boden:z.fy+4,n:7,richtung:1,staerke:.5})}}}
   else if(z.lage==='auf'){z.fz+=dt;z.wach=2;z.wi=Math.max(0,5-(z.fz/.11|0));if(!z.wi){z.lage='steht';z.fz=0;z.seit=0}}}
  if(z.dreht){z.dz+=dt;var u=Math.min(1,z.dz/1.5);z.dreh=z.von+(6.2832*2-z.von)*(1-Math.pow(1-u,2.4));if(u>=1){z.dreht=false;z.dreh=0}}
  var f=z.wach>0?GROB?10:30:.2;if(z.l.fps!==f)z.l.fps=f};
 z.um=function(){if(z.lage==='steht'){z.lage='faellt';z.fz=0}};z.auf=function(){if(z.lage==='liegt'){z.lage='auf';z.fz=0}};
 var hb=z.typ==='sack'?52:34;K.gehkarte.setze({x:z.x-hb,y:z.fy-8,w:2*hb,h:12},2);
 K.ort({id:'ug3b-ziel-'+i,name:T('ziel')[i]&&T('ziel')[i][0]||'Target',sub:T('ziel')[i]&&T('ziel')[i][1]||'',platzhalter:false,rect:{x:z.x-18,y:z.fy-54,w:38,h:56},tuer:{x:z.x,y:z.fy+8},anker:{x:z.x,y:z.fy-58}});
 return z}

// ══════ Pfeilfang, Rückwand, Geräte am Stand ══════
function fangMalen(g,i){var y,k;R(g,2,50,24,3,'rgba(0,0,0,.35)');for(k=0;k<22;k++)R(g,17+(k>>2),28+k,3,1,HOLZ[3]);                                            // Strebe nach hinten
 R(g,9,2,9,49,HOLZ[3]);for(y=0;y<6;y++){R(g,10,3+y*8,7,7,[HOLZ[1],HOLZ[0],'#6b4a29'][(y+i)%3]);R(g,10,3+y*8,7,1,'rgba(255,225,170,.18)');R(g,12+(hs(y,i,361)*3|0),5+y*8,3,1,HOLZ[2])}
 for(y=0;y<46;y++){var b=5+(hs(y,i,362)*4|0);R(g,10-b,4+y,b,1,STROH[(y+(hs(y,i,363)*3|0))%4])}R(g,3,14,8,2,'#6b4a1e');R(g,3,33,8,2,'#6b4a1e');                       // Strohpolster, gebunden
 for(k=0;k<5;k++)R(g,4+(k&1)*2,8+k*8+(hs(k,i,364)*4|0),2,2,'#1d120a')}
function brettchen(g,x,y,w,h,zl,s){R(g,x,y+1,w,h,'rgba(0,0,0,.4)');R(g,x,y,w,h,'#2a1a0e');R(g,x+1,y+1,w-2,h-2,'#94703f');R(g,x+1,y+1,w-2,1,'rgba(255,225,170,.25)');R(g,x+1,y+h-3,w-2,1,'rgba(40,22,10,.3)');for(var k=0;k<4;k++)R(g,x+2+(hs(k,s,371)*(w-13)|0),k&1?y+2:y+h-4,9,1,'rgba(40,22,10,.25)');
 g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle='#1a0d05';(zl||[]).forEach(function(q,i){g.fillText(q,x+w/2,y+2+i*10,w-4)})}
function bogenMalen(g,x,y,ab){for(var i=-15;i<=15;i++){var d=Math.round(6*(1-i*i/240));R(g,x+d-1,y+i,3,1,'#2a1a0e');R(g,x+d,y+i,1,1,i&3?'#8a5a30':'#b98b55');if(!ab)R(g,x-1,y+i,1,1,'#cbbf9f')}R(g,x+5,y-3,3,7,'#4a2418');if(ab){for(i=0;i<9;i++)R(g,x-1+(i&3?0:1),y-15+i,1,1,'#cbbf9f');R(g,x+2,y+3,6,3,'#e9e2cf');R(g,x+2,y+5,6,1,'#b9ae92')}}   // ab: gerissene Sehne, Verband am Griff
function armbrustMalen(g,x,y){R(g,x-2,y-12,5,27,'#24170d');R(g,x-1,y-11,3,25,'#6f4826');R(g,x-1,y-11,1,25,'#946539');for(var i=-11;i<=11;i++){var d=Math.round(i*i/26);R(g,x+i,y-9+d,1,3,'#2b2c2f');R(g,x+i,y-9+d,1,1,'#8b8f96')}R(g,x-10,y-3,21,1,'#cbbf9f');R(g,x-2,y-16,5,4,'#3a3a3e');R(g,x-1,y-15,3,2,'#17120e')}
function gestellMalen(g){R(g,0,20,80,4,HOLZ[3]);R(g,1,20,78,2,HOLZ[0]);R(g,0,49,80,4,HOLZ[3]);R(g,1,49,78,2,HOLZ[0]);[9,24].forEach(function(x,i){bogenMalen(g,x,36,i===1)});[46,68].forEach(function(x){armbrustMalen(g,x,38)});[11,26,46,68].forEach(function(x){R(g,x-1,21,3,3,'#8f8f92')});brettchen(g,0,0,80,15,[T('leih')],3)}
function helmMalen(g){R(g,13,0,2,4,'#8f8f92');R(g,14,3,1,5,'#8d7443');for(var y=0;y<20;y++){var w=y<5?5+y:y<14?10:10-(y-14)*.4|0;R(g,14-w-1,8+y,2*w+2,1,'#1b1c1f');R(g,14-w,8+y,2*w,1,'#7d7a74');R(g,14-w,8+y,4,1,'#a5a29a');R(g,14+w-3,8+y,3,1,'#55565c')}R(g,4,17,21,2,'#b08a3c');R(g,12,5,4,5,'#8e2a1c');R(g,9,20,10,3,'#15100c');
 R(g,15,11,5,5,'#0c0908');R(g,14,12,1,3,'#c7cad0');R(g,16,10,3,1,'#c7cad0');R(g,20,12,1,2,'#3a3a3e');R(g,17,13,2,2,'#5a3a24')}                                                // Loch, durch das man den Mörtel sieht
function spannbankMalen(g){R(g,2,33,50,4,'rgba(0,0,0,.35)');[5,44].forEach(function(x){R(g,x,18,5,18,HOLZ[3]);R(g,x+1,18,3,17,HOLZ[1])});R(g,0,12,54,8,HOLZ[3]);R(g,1,13,52,3,HOLZ[0]);R(g,1,16,52,3,HOLZ[1]);for(var i=0;i<6;i++)R(g,5+i*8,17,5,1,HOLZ[2]);
 R(g,8,8,30,5,'#24170d');R(g,9,9,28,3,'#6f4826');for(i=-7;i<=7;i++)R(g,34-Math.round(i*i/14),10+i,2,1,i&1?'#8b8f96':'#55585e');R(g,26,4,1,13,'#cbbf9f');                             // Armbrust in der Spannlade
 R(g,40,3,10,10,'#2b2c2f');R(g,41,4,8,8,'#6a6b71');R(g,44,7,2,2,'#17120e');R(g,48,0,2,9,HOLZ[0]);R(g,47,0,5,2,HOLZ[0]);R(g,27,10,14,1,'#b59a62');R(g,14,14,4,3,'#4a1f17');R(g,15,17,2,5,'#4a1f17')}   // Kurbel, Seil, und ein Finger Pech
function fassMalen(g){R(g,1,31,24,4,'rgba(0,0,0,.35)');for(var i=0;i<9;i++){var x=5+i*2,h=8+(hs(i,1,381)*8|0);R(g,x,14-h+2,1,h,'#d2ab72');R(g,x-(i&1),14-h,2,4,i%3?'#b23c2a':'#efe6cf')}R(g,3,14,20,19,'#24170d');R(g,4,14,18,18,'#6a4a2a');R(g,4,14,4,18,'#8a6338');R(g,18,14,4,18,'#4f351c');R(g,3,17,20,2,'#55565c');R(g,3,27,20,2,'#55565c');R(g,5,13,16,2,'#17100a')}
function deko(K){var fy=r.y,i;
 for(i=0;i<6;i++)(function(i){K.bild({id:'ug3b-fang-'+i,x:FANG-6,y:bahnY(i)-50,w:26,h:54,fy:bahnY(i)-.5,fuss:{x:FANG,y:bahnY(i)-6,w:14,h:6},male:function(g){fangMalen(g,i)}});K.gehkarte.setze({x:FANG-24,y:bahnY(i)-8,w:46,h:12},2)})(i);
 K.bild({id:'ug3b-leihwaffen',x:r.x+46,y:fy-62,w:80,h:56,ebene:'hinten',flach:true,male:gestellMalen});
 K.bild({id:'ug3b-helm',x:r.x+146,y:fy-62,w:66,h:46,ebene:'hinten',flach:true,male:function(g){g.save();g.translate(19,0);helmMalen(g);g.restore();brettchen(g,0,31,66,14,[T('helm')],5)}});
 K.bild({id:'ug3b-aushang',x:r.x+278,y:fy-48,w:86,h:38,ebene:'hinten',flach:true,male:function(g){R(g,1,2,85,36,'rgba(0,0,0,.35)');R(g,0,0,84,35,'#cdb98a');R(g,1,1,82,33,'#e3d3a6');R(g,78,30,6,5,'#b8a673');R(g,40,0,4,4,'#8e2a1c');g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';(T('aushang')||[]).forEach(function(q,i){g.fillStyle=i?'#3a2616':'#6d1f15';g.fillText(q,42,3+i*10,78)})}});
 // Alte Pfeile: in der Decke (mehr als in jeder Scheibe), im Hallenschild, in den Aushängen
 var alt=[];for(i=0;i<22;i++){var x=r.x+150+hs(i,1,391)*470;alt.push([i&1,x,deckeY(x)+hs(i,2,391)*7,-1.5+hs(i,3,391)*.95])}
 function alte(id,x,y,w,h,l){K.bild({id:id,x:x,y:y,w:w,h:h,ebene:'hinten',flach:true,male:function(g){g.translate(-x,-y);l.forEach(function(p){R(g,Math.round(p[1])-1,Math.round(p[2])-1,3,2,'#0c0908');pfeil(g,steck(p[0]),p[1],p[2],p[3])})}})}
 alte('ug3b-altpfeile',r.x+126,fy-116,500,44,alt);[[4,r.x+419,fy-66,-.2],[0,r.x+232,fy-84,-.2],[1,r.x+284,fy-15,-.1],[4,r.x+51,fy-51,-.35]].forEach(function(p,i){alte('ug3b-altpfeil-'+i,p[1]-24,Math.round(p[2])-8,28,22,[p])});
 K.bild({id:'ug3b-spannbank',x:r.x+14,y:r.y+78,w:54,h:38,fy:r.y+114,fuss:{x:r.x+18,y:r.y+104,w:46,h:10},male:spannbankMalen});K.gehkarte.setze({x:r.x-8,y:r.y+104,w:98,h:10},2);
 K.bild({id:'ug3b-fass',x:FASS[0]-13,y:FASS[1]-33,w:26,h:36,fy:FASS[1],fuss:{x:FASS[0]-9,y:FASS[1]-8,w:18,h:8},male:fassMalen});K.gehkarte.setze({x:FASS[0]-34,y:FASS[1]-8,w:68,h:10},2);
 K.bild({id:'ug3b-kreide',x:r.x+198,y:r.y+172,w:84,h:14,ebene:'boden',male:function(g){g.font='9px "AT3 Text",monospace';g.textBaseline='top';g.fillStyle=KREIDE;g.fillText(T('duck'),2,2,80)}});
 // Zähltafel: zählt wirklich mit
 var c=U.leinwand(98,58),z={ziel:31,decke:212,hut:4};z.neu=function(){var g=c.getContext('2d'),t=T('tafel')||[];R(g,0,0,98,58,'#3a2616');R(g,1,1,96,55,'#7a5a34');R(g,4,4,90,49,'#20211f');R(g,4,4,90,1,'#0f100e');R(g,40,44,30,5,'rgba(207,201,186,.06)');g.textBaseline='top';g.font='9px "AT3 Text",monospace';
  [z.ziel,z.decke,z.hut].forEach(function(n,i){g.fillStyle=i===1?'#e8b7a4':KREIDE;g.textAlign='left';g.fillText(t[i]||'',8,8+i*12,62);g.textAlign='right';g.fillText(String(n),91,8+i*12)});R(g,8,44,82,1,'#77736a');R(g,76,52,9,2,'#e8e2d2');K.neuStelle('ug3b-tafel')};
 K.bild({id:'ug3b-tafel',x:r.x+436,y:fy-70,w:98,h:58,ebene:'hinten',flach:true,img:c});z.neu();return z}

// ══════ Spiel ══════
var S=null;
function neuS(){return{K:null,ziele:[],tafel:null,leute:[],flug:[],wand:[],boden:[[],[],[],[],[],[]],wl:null,bl:[],pause:false,ruhe:0,liegt:0,sag:0,uhr:0,last:0,nr:0}}
function steckend(){var n=S.wand.length;S.ziele.forEach(function(z){n+=z.pf.length});S.boden.forEach(function(b){n+=b.length});return n}
function fliegt(){var n=0;S.flug.forEach(function(f){if(f.an)n++});return n}
function sagen(wer,k,s){if(S.uhr<S.sag)return false;var a=T(k);if(!a||!a.length)return false;var t=typeof a==='string'?a:a[zuf()*a.length|0];KE.sage(wer.f.x,wer.f.fy-64,t.replace('{n}',wer.w.name),s||2.4,KE.kopfVon(wer));S.sag=S.uhr+6+zuf()*5;return true}
function flugAnlegen(K){for(var i=0;i<9;i++)(function(i){var o={an:false,rect:{x:-99,y:-99,w:0,h:0}};o.l=K.leben({id:'ug3b-flug-'+i,rect:o.rect,fps:30,ebene:'sortiert',fy:r.y+2,male:function(g){if(o.an)pfeil(g,o.steckt?steck(o.art):o.art,o.x,o.y,o.a+(o.steckt?zittern(o.s):0))}});S.flug.push(o)})(i)}
function kasten(o){var q=o.rect;if(!o.an){q.x=q.y=-99;q.w=q.h=0;return}q.x=Math.round(o.x)-30;q.y=Math.round(o.y)-30;q.w=60;q.h=60}
function frei(){for(var i=0;i<S.flug.length;i++)if(!S.flug[i].an)return S.flug[i];return null}
// Schuss: von (x,y) zum gewählten Ende; Höhe h des Bogens, Ebene wandert von der Bahn zur Rückwand, wenn der Pfeil dorthin fliegt
function schuss(i,x,y,art,wohin,ziel){var o=frei();if(!o)return;var z=S.ziele[i],v=art>3?760:600,zx,zy,h=.02,fy=bahnY(i)+.5;o.p=null;
 if(wohin==='ziel'&&z.lage!=='steht')wohin='fang';
 if(wohin==='ziel'){o.p=z.punkt();zx=z.x+o.p.x;zy=z.fy+o.p.y}
 else if(wohin==='fang'){zx=FANG+1;zy=bahnY(i)-24-zuf()*19}
 else if(wohin==='boden'){zx=ziel?ziel[0]:von(r.x+190,Math.min(z.x-30,r.x+560));zy=ziel?ziel[1]:bahnY(i)+von(-5,5);h=.07}
 else if(wohin==='wand'){do{zx=von(r.x+230,r.x+600)}while(zx>r.x+425&&zx<r.x+545);zy=r.y-von(14,44);fy=r.y+1}
 else{zx=von(r.x+200,r.x+600);zy=deckeY(zx)+zuf()*8;fy=r.y+1;v*=.9}
 var d=Math.hypot(zx-x,zy-y);o.an=true;o.steckt=false;o.faellt=false;o.art=art;o.x0=x;o.y0=y;o.zx=zx;o.zy=zy;o.h=d*h;o.u=0;o.dauer=d/v;o.s=0;o.i=i;o.wohin=wohin;o.fy0=bahnY(i)+.5;o.fy1=fy;o.x=x;o.y=y;o.l.fy=o.fy0;o.a=Math.atan2(zy-y-4*o.h,zx-x);kasten(o)}
function flugTakt(o,dt){if(!o.an)return;
 if(o.faellt){o.vy+=420*dt;o.y+=o.vy*dt;o.a=Math.min(P2,o.a+dt*9);if(o.y>=o.zy){o.y=o.zy;ablegen(o,{x:o.x,y:o.zy,a:zuf()<.5?.17:-.17,art:o.art,liegt:true});KE.teile.wirf({bereich:'range',art:'staub',x:o.x,y:o.y,boden:o.y,n:1})}kasten(o);return}
 if(o.steckt){o.s+=dt;if(o.s>.55)ablegen(o,{x:o.x,y:o.y,a:o.a,art:o.art});kasten(o);return}
 o.u=Math.min(1,o.u+dt/o.dauer);var u=o.u,dx=o.zx-o.x0,dy=o.zy-o.y0;o.x=o.x0+dx*u;o.y=o.y0+dy*u-4*o.h*u*(1-u);o.a=Math.atan2(dy-4*o.h*(1-2*u),dx);o.l.fy=o.fy0+(o.fy1-o.fy0)*u;
 if(u>=1){o.x=o.zx;o.y=o.zy;if(o.wohin==='ziel'){var z=S.ziele[o.i];o.an=false;if(z.lage==='steht'||z.typ!=='scheibe'){z.hit({x:o.p.x,y:o.p.y,a:o.a,art:o.art},o.art>3?1:.6);S.tafel.ziel++;S.tafel.neu()}}
  else{o.steckt=true;o.s=0;if(o.wohin==='decke'){S.tafel.decke++;S.tafel.neu()}KE.teile.wirf({bereich:'range',art:o.wohin==='boden'?'staub':o.wohin==='fang'?'stroh':'splitter',x:o.x,y:o.y,boden:o.wohin==='fang'||o.wohin==='boden'?bahnY(o.i)+2:r.y+6,n:o.wohin==='boden'?2:3,richtung:-1,staerke:.5})}}
 kasten(o)}
function ablegen(o,p){o.an=false;if(o.wohin==='wand'||o.wohin==='decke'){if(!p.liegt){p.decke=o.wohin==='decke';S.wand.push(p);S.wl._fi=-1;var n=0;S.wand.forEach(function(q){n+=q.decke?1:0});if(n>DECKE)herab();return}}
 var i=Math.max(0,Math.min(5,Math.round((p.y-bahnY(0))/27)));if(o.wohin==='fang')i=o.i;S.boden[i].push(p);S.bl[i]._fi=-1}
// Der älteste Pfeil in der Decke verliert den Halt
function herab(){var o=frei();if(!o)return;for(var k=0;k<S.wand.length;k++)if(S.wand[k].decke){var p=S.wand.splice(k,1)[0];S.wl._fi=-1;o.an=true;o.steckt=false;o.faellt=true;o.wohin='herab';o.art=p.art;o.x=p.x;o.y=p.y;o.a=p.a;o.vy=0;o.zy=r.y+von(12,150);o.l.fy=o.zy;kasten(o);return}}

// Spitze des aufgelegten Pfeils im Streifen suchen (einmal je Streifen): von dort fliegt er los
function spitze(b,armbrust){var c=D.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),w=b.cw,h=b.ch,x,y;c.width=w;c.height=h;try{g.drawImage(b.bild,(b.treffer-1)*w,0,w,h,0,0,w,h);var d=g.getImageData(0,0,w,h).data;for(x=w-1;x>b.ax;x--)for(y=0;y<h;y++)if(d[(y*w+x)*4+3]>120)return[(x-b.ax)*(b.k||1),(y-b.ay)*(b.k||1)]}catch(e){}return armbrust?[35,-35]:[41,-38]}
function wohin(s){var q=zuf(),t=s.gut;if(q<t)return'ziel';q=(q-t)/(1-t);return q<.36?'fang':q<.6?'boden':q<.75?'wand':'decke'}

function schuetze(K,w,platz){var p=PLATZ[platz],arm=platz>3,f=U.figur({id:'ug3b-schuetze-'+platz,name:w.name,bild:w.bild,x:p[0],fy:p[1],tippen:function(){U.hinweis((s.frei?T('tipp.sammelt').replace('{n}',w.name):!s.n?T('tipp.neu').replace('{n}',w.name):T('tipp.schuetze').replace('{n}',w.name).replace('{a}',s.tr).replace('{b}',s.n).replace('{c}',s.de))+(root.L4KSCHUSSTAFEL?root.L4KSCHUSSTAFEL.tipp(w.id):''))}});
 f.pid=w.id;var s={w:w,f:f,platz:platz,heim:p,z:'warten',t:.3+zuf()*2.5,bi:0,bz:0,tempo:.86+hs(w.id,platz,401)*.34,gut:(w.klasse==='Fernkämpfer'?.6:.4)+hs(w.id,3,402)*.14,n:0,tr:0,de:0,st:null,sp:null,weg:0,frei:false};
 f.bw=64;f.bh=92;f.zustand=s;var gerade=f.male;f.male=function(g){if(!f.links){gerade(g);return}g.save();g.translate(2*f.x,0);g.scale(-1,1);gerade(g);g.restore()};   // weggedreht: gespiegelt, die Waffe bleibt in der Hand
 s.haelt=function(links,col){if(!s.st){s.grund(8,links?1:0);return}f.b=s.st;f.row=0;f.col=col==null?11:col;f.links=!!links};
 s.grund=function(col,row){var L=root.L4LEUTE,b=L&&L.bild?L.bild(w.id)||w.bild:w.bild;f.b=b&&b.bild?b:null;f.col=col;f.row=row||0};
 s.streifen=function(){var L=root.L4LEUTE,b=L&&L.uebung?L.uebung(w.id,arm?'armbrust':'bogen',0):null;if(!b||!b.bild)return s.st=null;if(b.bild!==s.alt){s.alt=b.bild;s.sp=spitze(b,arm);f.bw=Math.ceil(Math.max(b.ax,b.cw-b.ax)*(b.k||1))+2;f.bh=Math.ceil(b.ay*(b.k||1))+2}return s.st=b};
 s.schiess=function(wo,ziel){var ar=arm?4:(w.id+s.n)&1;schuss(platz,f.x+s.sp[0],f.fy+s.sp[1],ar,wo,ziel);s.n++;s.letzt=wo;if(wo==='ziel')s.tr++;else if(wo==='decke')s.de++};
 s.takt=function(dt){f.links=false;if(s.frei)return;var b=s.streifen();
  if(!b){s.grund(8);s.t-=dt;return}
  if(s.z==='schuss'){s.bz+=dt*1000*s.tempo;var mal=arm&&s.bi<6?1.9:1,D2=b.dauer;while(s.bz>=D2[s.bi]*mal){s.bz-=D2[s.bi]*mal;if(s.bi===11){s.z='schaut';s.t=.5+zuf()*1.1;break}s.bi++;mal=arm&&s.bi<6?1.9:1;
     if(s.bi===b.treffer){if(S.pause&&!s.frech){s.bi=11;s.bz=0;break}s.schiess(s.frech?'boden':wohin(s),s.frech);s.frech=null;s.bz=0;break}}
    f.b=b;f.row=0;f.col=s.bi;return}
  if(s.z==='schaut'){f.b=b;f.row=0;f.col=11;s.t-=dt;if(s.t<=0){var q=zuf(),z=S.ziele[platz];s.z=z.kippt&&z.seit>=4&&z.lage==='steht'&&kippbar()?'dreht':q<.3?'dreht':q<.55?'kratzt':'warten';s.t=s.z==='dreht'?2.4+zuf()*1.4:s.z==='kratzt'?1.3+zuf():.3+zuf()*1.4;s.um=false;
     if(s.letzt==='decke'&&zuf()<.6)sagen(s,'decke');else if(s.letzt==='boden'&&zuf()<.35)sagen(s,'boden');else if(s.letzt==='ziel'&&zuf()<.25)sagen(s,'trifft')}return}
  if(s.z==='dreht'){s.haelt(1,(s.t*1.1|0)%3===1?10:11);s.t-=dt;var y=S.ziele[platz];if(!s.um&&s.t<1.7&&y.kippt&&y.seit>=4&&y.lage==='steht'&&kippbar()){y.um();s.um=true;s.t=2.1}if(s.t<=0){s.z='warten';s.t=s.um?1.6:.3;if(s.um){S.sag=0;sagen(s,'umgefallen',2.8)}}return}
  if(s.z==='kratzt'){s.haelt(0,(s.t*2.2|0)&1?11:10);s.t-=dt;if(s.t<=0){s.z='warten';s.t=.2}return}
  s.haelt(S.pause&&(S.uhr*.45+platz*.37|0)%3===0);s.t-=dt;if(s.t<=0&&(!S.pause||s.frech)&&(s.frech||steckend()+fliegt()<MAX-6)){s.z='schuss';s.bi=0;s.bz=0}};
 return s}
function kippbar(){return !S.pause&&S.uhr>S.ruhe+14&&!S.ziele.some(function(z){return z.lage!=='steht'})}

// Wartende: sitzen auf der Pfeilkiste oder stehen; einer von ihnen sammelt. Ist niemand da, geht der Schütze, der am wenigsten trifft
function wartender(K,w,platz){var p=PLATZ[platz]||PLATZ[7],f=U.figur({id:'ug3b-wartet-'+platz,name:w.name,bild:w.bild,x:p[0],fy:p[1],tippen:function(){U.hinweis(T(s.frei?'tipp.sammelt':'tipp.wartet').replace('{n}',w.name))}}),s={w:w,f:f,platz:platz,heim:p,wartet:true,frei:false,weg:0,n:0,tr:0,gut:0};f.zustand=s;
 s.grund=function(col,row){var L=root.L4LEUTE,b=L&&L.bild?L.bild(w.id)||w.bild:w.bild;f.b=b&&b.bild?b:null;f.col=col;f.row=row||0};
 s.takt=function(){if(s.frei)return;var h=Math.floor(S.uhr/2.3+platz*.63);s.grund(hs(w.id,h,411)<.35?(h&1?10:11):8)};return s}

// ── Pfeile einsammeln ──
function sammelnStart(){var w=S.leute.filter(function(s){return s.wartet&&!s.kommt});if(!w.length)w=S.leute.filter(function(s){return s.z!=='schuss'&&!s.kommt&&!s.geht}).sort(function(a,b){return a.tr/(a.n||1)-b.tr/(b.n||1)});if(!w.length)return;var s=w[zuf()*(w[0].wartet?w.length:1)|0];
 S.pause=true;S.samm={s:s,z:'ruf',t:1.1,halt:[],buendel:0,knapp:zuf()<.45,k:0};S.sag=0;sagen(s,'halt',2);s.grund(8)}
function wegPlan(){var a=[];S.ziele.forEach(function(z){if(z.pf.length||z.lage!=='steht')a.push({x:z.x-21,y:z.fy+1,ziel:z})});S.boden.forEach(function(b,i){if(b.some(function(p){return p.x>=FANG-4}))a.push({x:FANG-20,y:bahnY(i)+1,bahn:i,fang:true});if(b.some(function(p){return p.x<FANG-4})){var m=b.filter(function(p){return p.x<FANG-4});a.push({x:m[0].x-8,y:bahnY(i)+3,bahn:i})}});
 // Rundgang: hin durch die oberen drei Bahnen, zurück durch die unteren
 var o=a.filter(function(q){return q.y<bahnY(2)+14}).sort(function(p,q){return p.x-q.x}),u=a.filter(function(q){return q.y>=bahnY(2)+14}).sort(function(p,q){return q.x-p.x});return o.concat(u)}
function geh(s,x,y,v,dt){var f=s.f,dx=x-f.xf,dy=y-f.yf,d=Math.hypot(dx,dy),w=v*dt;if(d<=w){f.xf=x;f.yf=y}else{f.xf+=dx/d*w;f.yf+=dy/d*w;s.weg+=w;s.grund(Math.floor(s.weg/5.2)&7,dx<0?1:0)}f.x=Math.round(f.xf);f.y=f.fy=Math.round(f.yf);return d<=w}
function nimm(h){var n=0;if(h.ziel){n=h.ziel.pf.length;h.ziel.pf=[];h.ziel.wach=.3;h.ziel.auf();h.ziel.haufen=0}else{var b=S.boden[h.bahn],re=b.filter(function(p){return h.fang?p.x<FANG-4:p.x>=FANG-4});n=b.length-re.length;S.boden[h.bahn]=re;S.bl[h.bahn]._fi=-1}return n}
function sammelnTakt(dt){var q=S.samm,s=q.s,f=s.f,h;
 if(q.z==='ruf'){q.t-=dt;if(q.t<=0&&!fliegt()){S.leute.forEach(function(x){if(x!==s&&x.z==='schuss'&&!x.frech)x.z='schaut',x.t=.3});q.halt=wegPlan();s.frei=true;f.xf=f.x;f.yf=f.fy;q.z='geht'}return}
 if(q.z==='geht'){h=q.halt[q.k];if(!h){q.z='fass';return}
  if(q.knapp&&q.k>=1&&f.x>r.x+300){var m=S.leute.filter(function(x){return !x.wartet&&!x.kommt&&!x.geht&&x!==s&&x.platz<4&&x.st&&x.z!=='schuss'&&Math.abs(x.heim[1]-f.fy)<60})[0];if(m){q.knapp=false;var re=f.row?-1:1;m.frech=[f.x-16*re,f.fy+1];m.z='schuss';m.bi=4;m.bz=0;q.z='starr';q.t=2.1;s.grund(8,1);return}}
  if(geh(s,h.x,h.y,104,dt)){q.z='zieht';q.t=h.ziel&&h.ziel.lage==='liegt'?.9:.42;q.weg=false;s.grund(9,0)}return}
 if(q.z==='starr'){q.t-=dt;s.grund(q.t>1.2?8:q.t>.6?11:10,1);if(q.t<1.35&&!q.ruf){q.ruf=true;S.sag=0;sagen(s,'knapp',2.4)}if(q.t<=0)q.z='geht';return}
 if(q.z==='zieht'){q.t-=dt;s.grund(9,0);if(!q.weg&&q.t<.25){q.weg=true;q.buendel+=nimm(q.halt[q.k])}if(q.t<=0){q.k++;q.z='geht'}return}
 if(q.z==='fass'){if(geh(s,FASS[0]+16,FASS[1]+5,104,dt)){q.z='wirft';q.t=.6;s.grund(9,1)}return}
 if(q.z==='wirft'){q.t-=dt;if(q.t<.3&&q.buendel){q.buendel=0;KE.teile.wirf({bereich:'range',art:'staub',x:FASS[0],y:FASS[1]-20,boden:FASS[1],n:2})}if(q.t<=0){q.z='heim';S.sag=0;sagen(s,'fertig')}return}
 if(geh(s,s.heim[0],s.heim[1],70,dt)){s.frei=false;f.row=0;s.z='warten';s.t=1;S.pause=false;S.samm=null;S.ruhe=S.uhr+12}}
function buendelAn(K){S.bund={x:-99,y:-99,w:0,h:0};S.bul=K.leben({id:'ug3b-buendel',rect:S.bund,fps:30,ebene:'sortiert',fy:r.y,male:function(g){var q=S.samm;if(!q||!q.buendel)return;var f=q.s.f,l=f.row?-1:1,n=Math.min(9,2+(q.buendel>>2));for(var i=0;i<n;i++)pfeil(g,i%5===4?4:i&1,f.x+l*(9+(i%3)*2),f.fy-25-(i>>1)+(i&1)*2,l>0?-.17*(i%3):-.17-.17*(i%3));R(g,f.x-2,f.fy-28,3,6,'#5e4426')}})}

function leute(K,l){var besetzt={};l.forEach(function(w){if(w.platz>=0&&w.platz<8&&!besetzt[w.platz])besetzt[w.platz]=w});l.forEach(function(w){if(besetzt[w.platz]===w)return;for(var i=0;i<8;i++){var k=[1,4,0,3,5,2,6,7][i];if(!besetzt[k]){besetzt[k]=w;return}}});
 S.leute=Object.keys(besetzt).map(function(k){return +k<6?schuetze(K,besetzt[k],+k):wartender(K,besetzt[k],+k)});bs9('leute')}
// UG3a: Schichtwechsel (keller.js verteilen): wer bleibt, schießt weiter; die anderen gehen durch den Gang links hinaus, die Neuen kommen dort herein
var TUER=[r.x+14,r.y+145];
function wechsel(K,l,o){if(!S)return;if(S.samm){S.samm.s.frei=false;S.samm=null;S.pause=false;S.ruhe=S.uhr+4}var neu=[],da={};l.forEach(function(w){if(w.platz>=0&&w.platz<8)da[w.platz]=w});
 S.leute.forEach(function(s){var w=da[s.platz];if(w&&w.id===s.w.id&&!s.geht){delete da[s.platz];s.kommt=s.kommt||Math.abs(s.f.x-s.heim[0])>2;neu.push(s);return}if(!s.geht&&root.L4LEUTE&&root.L4LEUTE.uebungFrei)root.L4LEUTE.uebungFrei(s.w.id);K.entferne(s.f.id);
  if(o.sofort||s.geht)return;var g=U.figur({id:'ug3b-geht-'+s.platz,name:s.w.name,bild:s.w.bild,x:s.f.x,fy:s.f.fy});g.xf=g.x;g.yf=g.fy;var z={w:s.w,f:g,platz:-1-s.platz,heim:s.heim,geht:true,weg:0,n:0,tr:0};z.grund=function(c,q){var L=root.L4LEUTE,b=L&&L.bild(s.w.id);g.b=b&&b.bild?b:null;g.col=c;g.row=q||0};z.takt=function(dt){if(geh(z,TUER[0],TUER[1],92,dt))z.fort=true};neu.push(z)});
 Object.keys(da).forEach(function(k){var s=+k<6?schuetze(K,da[k],+k):wartender(K,da[k],+k);if(!o.sofort){s.kommt=true;s.f.x=s.f.xf=TUER[0];s.f.y=s.f.fy=s.f.yf=TUER[1];s.spaet=zuf()*2.5}neu.push(s)});S.leute=neu;bs9('leute')}
function ankunft(s,dt){if(s.kommt===true){if(s.f.xf==null){s.f.xf=s.f.x;s.f.yf=s.f.fy}if(s.spaet>0){s.spaet-=dt;return}s.f.links=false;if(geh(s,s.heim[0],s.heim[1],92,dt)){s.kommt=false;s.z='warten';s.t=.4}}else s.takt(dt)}
function male(K){S=neuS();S.K=K;zn=7;GROB=false;PF=pfeilBild();S.tafel=deko(K);S.ziele=ZIEL.map(function(z,i){return zielBauen(K,i)});
 S.wl=K.leben({id:'ug3b-wandpfeile',rect:{x:r.x+170,y:r.y-134,w:r.w-172,h:134},fps:.2,ebene:'sortiert',fy:r.y+.8,male:function(g){S.wand.forEach(function(p){pfeil(g,steck(p.art),p.x,p.y,p.a)})}});
 for(var i=0;i<6;i++)(function(i){S.bl.push(K.leben({id:'ug3b-pfeile-'+i,rect:{x:r.x+150,y:bahnY(i)-52,w:r.w-148,h:68},fps:.2,ebene:'sortiert',fy:bahnY(i)+.6,male:function(g){var b=S.boden[i];for(var k=0;k<b.length;k++){var p=b[k];if(p.liegt){R(g,Math.round(p.x)-24,Math.round(p.y)+2,22,1,'rgba(0,0,0,.3)');pfeil(g,p.art,p.x,p.y,p.a)}else{if(p.x<FANG-4)R(g,Math.round(p.x)-9,Math.round(p.y),11,2,'rgba(0,0,0,.3)');pfeil(g,steck(p.art),p.x,p.y,p.a)}}}}))})(i);
 flugAnlegen(K);buendelAn(K);
 // Ein paar Pfeile stecken schon: die Bahn ist nie frisch aufgeräumt
 S.ziele.forEach(function(z,i){for(var k=0;k<2+(i&1);k++){var p=z.punkt();p.a=.04+zuf()*.12;p.art=i>3?4:k&1;p.t=-9;z.pf.push(p)}});
 for(i=0;i<7;i++){var b=i%6;S.boden[b].push(i<3?{x:FANG+1,y:bahnY(b)-25-zuf()*16,a:.08,art:i&1}:{x:von(r.x+200,r.x+340),y:bahnY(b)+von(-4,4),a:.5+zuf()*.3,art:b>3?4:i&1})}bs9('male',K)}
// BS9 (keller-schuss-tafel.js): Zielwert, Übungsziel, Tafel und Andenken; nur Bild, fehlt die Datei oder ?bs9=0, bleibt alles wie vorher
function bs9(was,K){var X=root.L4KSCHUSSTAFEL;if(X)try{X[was](K)}catch(e){if(root.console)console.warn('BS9:',e)}}
function takt(dt){if(!S)return;S.uhr+=dt;var i;GROB=S.K.kamera().z<.55;for(i=0;i<S.ziele.length;i++)S.ziele[i].takt(dt);for(i=0;i<S.leute.length;i++){ankunft(S.leute[i],dt);if(S.leute[i].fort){S.K.entferne(S.leute[i].f.id);S.leute.splice(i--,1)}}for(i=0;i<S.flug.length;i++){S.flug[i].l.fps=GROB?10:30;flugTakt(S.flug[i],dt)}
 var gefallen=S.ziele.some(function(z){return z.lage==='liegt'});S.liegt=gefallen?S.liegt+dt:0;
 if(S.samm)sammelnTakt(dt);else if(S.leute.length&&S.uhr>S.ruhe&&(steckend()-S.wand.length>=SAMMELN||S.liegt>9))sammelnStart();
 var q=S.samm,u=S.bund;if(q&&q.buendel){u.x=q.s.f.x-34;u.y=q.s.f.fy-52;u.w=68;u.h=50;S.bul.fy=q.s.f.fy+.3}else if(u.w){u.x=u.y=-99;u.w=u.h=0}}

if(root.addEventListener)root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='keller'||!S)return;var K=U.instanz(),o=K&&K.ortVon(d.id),m;
 if(d.id==='ug-range'&&o){var n=S.leute.filter(function(s){return !s.geht}).map(function(s){return s.w.name});o.tafel=n.length?T('uebt').replace('{n}',n.join(', ')):T('leer')}
 else if(m=/^ug3b-ziel-(\d)$/.exec(d.id)){var z=S.ziele[+m[1]];z.wach=3;if(z.typ==='sack'){z.a=7;z.t0=z.zeit}else if(z.typ==='holz'){z.a=2;z.t0=z.zeit}else if(z.typ==='eisen'){z.von=z.dreh%6.2832;z.dz=0;z.dreht=true}else if(z.lage==='steht'){z.fz=.2;z.wi=1}}});
if(root.addEventListener)root.addEventListener('ludus4u:zu',function(){S=null;PF=null});

root.L4KSCHUSS={PLATZ:PLATZ,ZIEL:ZIEL,MAX:MAX,DECKE:DECKE,SAMMELN:SAMMELN,bahnY:bahnY,stand:function(){return S},steckend:function(){return S?steckend():0},fliegt:function(){return S?fliegt():0},sammeln:function(){if(S&&!S.samm)sammelnStart()},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-keller-schuss-en.json'+(V?'?v='+V:'')).then(function(x){if(!x.ok)throw new Error(x.status);return x.json()}).then(function(j){TX=j;
  KE.bereich({id:'range',plaetze:PLATZ,uebung:'bogen',geraete:[],male:function(K){male(K);this.geraete=S.ziele.map(function(z){return{treffer:function(st){var p=z.punkt();p.a=.05;p.art=0;z.hit(p,st)}}})},leute:leute,wechsel:wechsel,takt:takt});
  if(D&&!/[?&](bs|bs9)=0\b/.test(root.location&&root.location.search||'')){var bs=D.createElement('script');bs.src=BASIS+'keller-schuss-tafel.js'+(V?'?v='+V:'');D.head.appendChild(bs)}}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('UG3b texts:',e)})};
})(typeof self!=='undefined'?self:this);
