// WAS DIE DATEI TUT: Das neue Haus Bowyer (GEBAEUDE_FAHRPLAN.md, Schritt GB7): das meistgetroffene Haus der Welt. Ein blauer Schindelbuckel voller Pfeile, darüber ein riesiger gespannter Bogen.
// · raum = offener Laden (Rückwand mit Bögen und Armbrüsten wie in bogner-laden.js, Schildchen mit echten Pfund und echten Preisen aus L4BOGNER.preis, Kundenumriss aus Pfeilen). vorn = Dach, Pfeile, Bogen, Schilder.
//   Beides liegt hinter Orontes (Fußlinie 335). bilder: gb7-laden (Markise, Pfeiler, Theke, rechte Wand) liegt vor ihm (Fußlinie 370); das Loch in der rechten Wand ist seine Schussbahn zur Scheibe (npc.js schuss).
// · Groß (auch in der Übersicht): nur Pfeil und Sehne auf dem Dach. Er dreht sich im Wind, spannt, hüpft und fällt zurück; dann zittern die Pfeile im Dach. Klein: neue Pfeile schlagen links ein, zittern nach,
//   lösen sich, rutschen vom Dach und fallen in den Eimer „Used Arrows“; Ladenschild, ängstliche Zielscheibe (klappt auch bei jedem echten Schuss von Orontes zu), Köcher, Strichliste, Apfel, Laterne, Nistkasten.
// · Nachts: Licht scheint durch die Löcher in Dach und Markise, neue Pfeile brennen. Texte sprache/geb-bogner-en.json. Nichts im Spielstand, kein Spielzufall. Notausschalter ?gb7=0.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4,Z=G&&G.werk;if(!G||!Z)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,schatten=Z.schatten,shade=Z.shade,hs=Z.hs,O='#1f1710',TAU=Math.PI*2;
var M={x:1219,y:20,w:296,h:326,fy:335,fuss:{x:1219,y:266,w:267,h:69}},VM={x:1219,y:248,w:268,h:124,fy:370};
var CX=1353,TRAUF=262,DA=126,DB=114,BLAU='#41629f',GOLD=['#d9ab3c','#8e6a22','#fbe39a'],STAHL=['#97a4a8','#5d6a70','#dfe9ea','#3c464b'],FED=['#d8402f','#f0e6cc','#e8b43a','#d8402f','#f0e6cc','#6fae5a'];
var TH=344,TX0=1268,WX=1436,WE=1481;      // Oberkante der Theke, ihr linkes Ende, rechte Wand
var BASIS=null,BASISV=null,BASISR=null;
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function buckel(y){return DA*Math.sqrt(Math.max(0,1-Math.pow((TRAUF-y)/DB,2)))}
function tafel(g,cx,y,Zl,F,c,s){var w=0;Zl.forEach(function(z){w=Math.max(w,kleinB(z))});w+=8;brett(g,Math.round(cx-w/2),y,w,Zl.length*7+3,c,s);Zl.forEach(function(z,i){klein(g,z,cx,y+2+i*7,F[i])});return w}

// ── Pfeil: Spitze steckt bei x, y; a = Richtung nach außen, l = sichtbare Länge ──
function pfeil(g,x,y,a,l,c,o){o=o||{};var ux=Math.cos(a),uy=Math.sin(a),nx=-uy,ny=ux,i,j,F=Math.min(8,l*.4);
 for(i=0;i<=l;i++)R(g,x+ux*i-1,y+uy*i-1,3,3,O);
 for(i=l-F;i<=l;i++)for(j=-2;j<=2;j++){R(g,x+ux*(i+Math.abs(j)*.6)+nx*j-1,y+uy*(i+Math.abs(j)*.6)+ny*j-1,3,3,O)}
 for(i=0;i<=l;i+=.7)R(g,x+ux*i,y+uy*i,1,1,i<3?'#8a6840':'#dcb878');
 for(i=l-F;i<=l;i+=.6)for(j=-2;j<=2;j+=.7)if(Math.abs(j)>.4)R(g,x+ux*(i+Math.abs(j)*.6)+nx*j,y+uy*(i+Math.abs(j)*.6)+ny*j,1,1,j<0?shade(c,1.15):shade(c,.78));
 if(o.spitze){for(i=0;i<5;i++)for(j=-i/2;j<=i/2;j+=.7)R(g,x+ux*(i-4)+nx*j,y+uy*(i-4)+ny*j,1,1,STAHL[j<0?2:1])}}
// Von vorn getroffen: man sieht nur Federn und Kerbe
function steck(g,x,y,c){R(g,x-3,y-1,7,3,O);R(g,x-1,y-3,3,7,O);R(g,x-2,y,5,1,c);R(g,x,y-2,1,5,shade(c,.8));R(g,x,y,1,1,'#f5ecd0')}
function loch(g,x,y,r){oval(g,x,y,r+1,r+1,shade('#6a4a30',.8));oval(g,x,y,r,r,'#100b08')}

// ══════ Raum: der offene Laden ══════
function bogenHaengt(g,x,y,h,q){var i,f=[['#7a5a34','#5a4226'],['#9a6a3a','#6d4826'],['#8c4a2a','#5e2e1a'],['#a86a2c','#74451a'],['#6a3a26','#45241a'],['#3a2c4a','#241a30'],['#d4dcec','#8f9ab8']][q],w=8;
 function bx(i){var t=i/h;return x+Math.sin(Math.PI*t)*w-(t<.1?(.1-t)*30:t>.9?(t-.9)*30:0)}
 linie(g,x+1,y+3,x+1,y+h-3,'#efe6cc',1);for(i=0;i<=h;i++)R(g,bx(i)-1,y+i-1,5,3,O);for(i=0;i<=h;i++){R(g,bx(i),y+i,3,1,f[0]);R(g,bx(i)+2,y+i,1,1,f[1]);if(q>=4&&(i===6||i===h-6))R(g,bx(i)-1,y+i,5,2,GOLD[0])}
 for(i=h/2-3;i<h/2+4;i++)R(g,bx(i),y+i,3,1,(i&1)?'#a8281e':'#6e1812');if(q===0){R(g,x+9,y+7,4,2,'#6f9a3a');R(g,x+11,y+5,2,2,'#8cba4c')}if(q===6){oval(g,x+4,y+h/2,3,3,'#f7f2d8');oval(g,x+5,y+h/2-1,2,2,'#3a3048')}}
function armbrust(g,x,y,q){var i,c=q>3?'#74451a':'#8c6740';R(g,x-2,y+4,5,31,O);R(g,x-1,y+5,3,29,c);R(g,x-1,y+5,1,29,shade(c,1.4));R(g,x-1,y+20,5,2,O);R(g,x+2,y+22,2,5,STAHL[1]);
 for(i=-11;i<=11;i++){var yy=y+5+Math.round(i*i*.045);R(g,x+i,yy-1,1,5,O)}for(i=-11;i<=11;i++){yy=y+5+Math.round(i*i*.045);R(g,x+i,yy,1,3,STAHL[q>3?0:1]);R(g,x+i,yy,1,1,STAHL[2])}
 linie(g,x-11,y+11,x,y+17,'#efe6cc',1);linie(g,x+11,y+11,x,y+17,'#efe6cc',1);R(g,x-3,y+1,7,4,O);R(g,x-2,y+2,5,2,STAHL[0]);if(q>3){R(g,x-1,y+26,3,2,GOLD[0]);R(g,x-1,y+12,3,1,GOLD[0])}}
var WARE=[[1287,'bow',0,30],[1312,'bow',6,100],[1339,'crossbow',1,150],[1364,'crossbow',4,400]];
function preisschild(g,H,p,d){var B=root.L4BOGNER,a=H.t('pfund',{lb:p[3]}),b=B&&B.preis?H.t('preis',{g:B.preis(p[1],p[2],p[3])}):'',w=Math.max(kleinB(a),kleinB(b))+4,x=Math.round(p[0]+3-w/2)+d;
 linie(g,p[0]+3,318,p[0]+3+d,321,'#cdb27a',1);R(g,x-1,321,w+2,b?16:9,O);R(g,x,322,w,b?14:7,'#efe2bc');R(g,x,322,w,1,'#fffbe6');klein(g,a,p[0]+3+d,323,'#a02a1c');if(b)klein(g,b,p[0]+3+d,330,'#3a2818')}
var RAUM=[
 function(g){R(g,1229,258,242,88,'#2a1c12');for(var x=1230,i=0;x<1470;i++){var w=9+hs(i*3)*5|0,c=shade('#96704a',.8+.3*hs(i*7));R(g,x,262,w-1,64,c);R(g,x,262,1,64,shade(c,1.2));for(var k=0;k<4;k++)R(g,x+1+hs(i+k)*(w-3),266+hs(i*5+k)*54,1,4+hs(k+i)*8,shade(c,.75));x+=w}},
 function(g){al(g,.45,function(){R(g,1229,262,242,16,'#1a100a')});R(g,1229,326,242,2,O);for(var y=328,r=0;y<346;y+=6,r++){for(var x=1229-(r*17%30),i=0;x<1471;i++){var w=26+hs(i+r*9)*20|0,a=Math.max(1229,x),e=Math.min(1471,x+w-1);if(e>a){var c=shade('#7a5434',.85+.3*hs(i*3+r*5));R(g,a,y,e-a,5,c);R(g,a,y,e-a,1,shade(c,1.25))}x+=w}}},
 function(g){R(g,1244,279,134,4,O);R(g,1244,280,134,2,'#b98a54');WARE.slice(0,2).forEach(function(p){R(g,p[0]+3,279,2,5,O);bogenHaengt(g,p[0],283,35,p[2])})},
 function(g){WARE.slice(2).forEach(function(p){armbrust(g,p[0]+3,282,p[2])})},
 function(g){      // Hier stand ein Kunde ganz still. Der Umriss besteht aus Pfeilen, einer ging ins Schwarze
  var U=[[1392,280,-1.57],[1399,284,-.6],[1385,284,-2.5],[1401,291,-.1],[1383,291,3.2],[1407,299,-.7],[1377,299,-2.4],[1410,309,0],[1374,309,3.14],[1408,320,.3],[1376,320,2.8],[1402,328,.2],[1382,328,2.9]];
  al(g,.4,function(){oval(g,1392,289,5,6,'#efe6cc');R(g,1384,296,17,18,'#efe6cc');R(g,1385,314,6,17,'#efe6cc');R(g,1394,314,6,17,'#efe6cc')});U.forEach(function(p,i){pfeil(g,p[0],p[1],p[2],6,FED[i%6])});R(g,1389,302,7,5,'#6e1812');R(g,1391,307,1,8,'#6e1812');R(g,1394,307,1,5,'#6e1812');steck(g,1392,303,'#e8b43a')},
 function(g,H){var s=H.t('umriss'),w=kleinB(s)+4;R(g,1392-w/2-1,331,w+2,9,O);R(g,1392-w/2,332,w,7,'#efe2bc');klein(g,s,1392,333,'#3a2818')},
 function(g){R(g,1290,331,17,4,O);R(g,1291,332,15,2,'#b98a54');R(g,1292,335,2,9,'#5a3e26');R(g,1303,335,2,9,'#5a3e26');for(var i=0;i<14;i++)R(g,1410+hs(i)*50,335+hs(i*3)*9,2+hs(i*7)*3,1,'#d8b878');      // Hocker, Späne
  for(i=0;i<9;i++)loch(g,1240+hs(i*11+2)*225,268+hs(i*5)*50,1)},
 function(g,H){var c=BASISR=L4._leinwand(136,20);c.getContext('2d').drawImage(g.canvas,1246-M.x,318-M.y,136,20,0,0,136,20);WARE.forEach(function(p){preisschild(g,H,p,0)})}
];

// ══════ Dach ══════
function schindeln(a,b){return function(g){for(var r=a;r<b;r++){var y=149+r*7,w=buckel(y+5);for(var x=CX-w-2-(r&1)*4;x<CX+w;x+=9){var s=r*37+x,k=hs(s),q=(x-CX)/DA,c=shade(BLAU,(.8+.3*k)*(1.16-.3*q-.16*q*q)),l=7+(hs(s*2.1)*3|0);if(k<.04){R(g,x,y,9,7,'#120e14');R(g,x+1,y+5,7,1,'#4a3524');continue}if(hs(s*1.7)>.93)c=shade('#a87a4a',.8+.3*k);R(g,x-1,y,11,l+1,shade(c,.4));R(g,x,y,8,l,c);R(g,x,y,8,1,shade(c,1.35));R(g,x,y+l-1,8,1,shade(c,.7));if(hs(s*3.3)>.7)R(g,x+2+k*4,y+2,1,l-3,shade(c,.75))}}}}
var EIN=[[1262,205],[1284,186],[1272,228]];      // hier schlägt es ein
var FREI=[[1296,200,1410,262],[1394,170,1456,196],[1412,226,1486,250],[1255,193,1270,207],[1462,180,1506,232],[1277,174,1302,204],[1264,217,1280,231]];
var STACHEL=(function(){var L=[],i;for(i=0;i<460;i++){var th=-Math.PI*(.015+.97*hs(i*1.37+4)),r=.42+.56*Math.sqrt(hs(i*2.91+7)),x=CX+DA*r*Math.cos(th),y=TRAUF+DB*r*Math.sin(th),a=Math.atan2(Math.sin(th)*1.05-.4,Math.cos(th))+(hs(i*4.3)-.5)*.5,l=15+hs(i*5.1)*11;
  if(FREI.some(function(f,k){var p=k>2?1:-1;if(k===4){var ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l;if(ex>f[0]-4&&ey<f[3]&&ey>f[1])return true}return x>f[0]-p&&x<f[2]+p&&y>f[1]-p&&y<f[3]+p+6}))continue;if(x+Math.cos(a)*l<1225||x+Math.cos(a)*l>1500)continue;
  if(L.some(function(q){return Math.abs(q[0]-x)<5&&Math.abs(q[1]-y)<4}))continue;L.push([x,y,a,l,FED[i%6]])}return L.sort(function(a,b){return a[1]-b[1]})})();
var ZITTER=[{q:[1300,146,52,44]},{q:[1430,196,46,30]}];
function imKasten(p,q){var x=p[0]+Math.cos(p[2])*p[3],y=p[1]+Math.sin(p[2])*p[3];return Math.min(p[0],x)>q[0]+4&&Math.max(p[0],x)<q[0]+q[2]-4&&Math.min(p[1],y)>q[1]+4&&Math.max(p[1],y)<q[1]+q[3]-4}
ZITTER.forEach(function(z){z.L=STACHEL.filter(function(p){return imKasten(p,z.q)})});
var FEST=STACHEL.filter(function(p){return !ZITTER.some(function(z){return z.L.indexOf(p)>=0})});
function stachelTeil(k){return function(g){for(var i=Math.floor(FEST.length*k/20);i<Math.floor(FEST.length*(k+1)/20);i++){var p=FEST[i];R(g,p[0]-2,p[1]-1,5,3,shade(BLAU,.35));pfeil(g,p[0],p[1],p[2],p[3],p[4])}}}
function zitterMalen(z,k){return function(g){z.L.forEach(function(p,i){pfeil(g,p[0],p[1],p[2]+[0,.13,-.13][(k+(k?i&1:0)-1+3)%3*(k?1:0)],p[3],p[4])})}}

// ══════ Der große Bogen ══════
var BX=112;function bogenY(dx){var u=Math.abs(dx)/BX;return 62+64*Math.pow(u,1.9)-(u>.86?(u-.86)*110:0)}
var KERBE=104,SY=bogenY(KERBE);
function grosserBogen(g){var dx,y,t,s;for(dx=-BX;dx<=BX;dx++){s=(bogenY(dx+1)-bogenY(dx-1))/2;t=(4.6-Math.abs(dx)/BX*2.3)*Math.sqrt(1+s*s);y=bogenY(dx);R(g,CX+dx-1,y-t-1,3,2*t+3,O)}
 for(dx=-BX;dx<=BX;dx++){s=(bogenY(dx+1)-bogenY(dx-1))/2;t=(4.6-Math.abs(dx)/BX*2.3)*Math.sqrt(1+s*s);y=bogenY(dx);var u=Math.abs(dx),c=u>98?'#efe2bc':'#a8602c';if([22,24,48,50,74,76,97].indexOf(u)>=0)c=GOLD[0];R(g,CX+dx,y-t,1,2*t+1,c);R(g,CX+dx,y-t,1,Math.max(1,t*.5),shade(c,1.35));R(g,CX+dx,y+t*.4,1,Math.max(1,t*.6),shade(c,.68))}
 for(dx=-11;dx<=11;dx++){R(g,CX+dx,55,1,14,O);R(g,CX+dx,56,1,12,(dx+22)%4<2?'#b8322a':'#7a1d16');R(g,CX+dx,56,1,2,(dx+22)%4<2?'#e8705c':'#a8382c')}
 [[-34,'#d8402f'],[62,'#e8b43a'],[-86,'#f0e6cc']].forEach(function(p){pfeil(g,CX+p[0],bogenY(p[0])-1,-1.57+p[0]*.006,13,p[1])})}
function gestell(g,H){[-46,46].forEach(function(d,k){var x0=CX+d,x1=CX+d*.8,y0=bogenY(d)+3,y1=172,y;for(y=y0;y<y1;y++){var x=x0+(x1-x0)*(y-y0)/(y1-y0);R(g,x-3,y,8,1,O);R(g,x-2,y,6,1,hs(y+k)>.8?'#6d4a2a':'#8c6740');R(g,x-2,y,1,1,'#c09258')}for(y=0;y<4;y++){R(g,x0-5,y0+4+y*2,11,2,'#5d4a2a');for(var j=-4;j<5;j+=2)R(g,x0+j,y0+4+y*2+(j&2?1:0),1,1,'#cdb27a')}
   var s=H.t(k?'ost':'west'),w=kleinB(s)*2,lx=k?x0+13:x0-13-w,yy=102;R(g,k?x0+3:lx+w,yy+4,11,3,O);R(g,k?x0+3:lx+w,yy+5,11,1,GOLD[0]);[[-1,0],[1,0],[0,-1],[0,1],[1,1]].forEach(function(o){gross(g,s,lx+w/2+o[0],yy+o[1],2,O)});gross(g,s,lx+w/2,yy,2,GOLD[0])});
 linie(g,CX-41,130,CX+39,130,O,5);linie(g,CX-41,131,CX+39,131,'#7d5834',3)}
// Pfeil und Sehne: a = Drehung um den Griff, d = tiefer gezogen, b = Schwingung der Sehne
function sehne(g,a,d,b){var L=126+d,nx=CX-Math.sin(a)*L,ny=66+Math.cos(a)*L;[[CX-KERBE,1],[CX+KERBE,-1]].forEach(function(p){var n=Math.ceil(Math.abs(nx-p[0])),i,s,y;for(var k=0;k<2;k++)for(i=0;i<=n;i++){s=i/n;y=SY+(ny-SY)*s+Math.sin(s*Math.PI*3)*b*p[1];R(g,p[0]+(nx-p[0])*s,y-(k?0:1),1,k?2:4,k?'#f5ecd0':O)}});return[nx,ny]}
function riesenpfeil(g,a,d,teil){var L=126+d,ux=-Math.sin(a),uy=Math.cos(a),nx=uy,ny=-ux,x0=CX,y0=66,i,j;function P(i,j,c,w){R(g,x0+ux*i+nx*j,y0+uy*i+ny*j,w||1,w||1,c)}
 var o=-(38-d);if(teil===0){for(i=o+14;i<=L;i++)for(j=-3;j<=3;j++)P(i,j,O);for(i=o+14;i<=L;i+=.7)for(j=-2;j<=2;j+=.8)P(i,j,j<-1?'#f0d49a':j>1?'#a07842':'#d4a864');return}
 if(teil===1){for(i=0;i<20;i++){var w=Math.min(8,i*.62);for(j=-w-1.5;j<=w+1.5;j+=.7)P(o+i,j,O,2)}for(i=1.5;i<18;i+=.6){w=Math.min(7,i*.56);for(j=-w;j<=w;j+=.6)P(o+i,j,j<0?STAHL[2]:STAHL[0])}for(i=8;i<18;i+=.7)P(o+i,0,STAHL[1]);return}
 if(teil===2){for(i=0;i<38;i++){var w=i<9?i:i>32?10-(i-32)*.6:10;for(j=-w-3;j<=w+3;j+=.8)P(L-44+i+Math.abs(j)*.45,j,O,2)}return}
 for(i=1;i<37;i+=.6){w=i<9?i:i>32?10-(i-32)*.6:10;for(j=2;j<=w+1.5;j+=.7){var c=(i>14&&i<20)?'#f5ecd0':'#d8402f',z=(Math.floor(i+j*.4)%6)?1:.72;P(L-44+i+j*.45,j,shade(c,.82*z));P(L-44+i+j*.45,-j,shade(c,1.08*z))}}
 for(i=L-44;i<=L-2;i+=.7)for(j=-1.5;j<=1.5;j+=.8)P(i,j,j<0?'#f0d49a':'#b88a50')}
var BB=[[-.13,0,0],[-.065,0,0],[0,0,0],[.065,0,0],[.13,0,0],[0,7,0],[.02,-13,3],[-.03,-8,-3],[.03,0,2]];
var SPRUNG=15.4;function sprung(t){return t%SPRUNG-11.4}      // Sekunden seit dem Abrutschen der Sehne
function bogenBild(t){var u=sprung(t);if(u>=0&&u<1.7){return u<.12?6:u<.3?7:u<.42?6:(Math.floor(u*10)&1)?8:2}if(u>-1.6&&u<0)return u>-1?((Math.floor(u*9)&1)?5:5):2;return Math.max(0,Math.min(4,Math.round(2+1.5*Math.sin(t*.8)+.9*Math.sin(t*2.1+1))))}

// ══════ Kleinkram am Dach ══════
function nistkasten(g,k,H){var x=1470,y=182;if(k==null){R(g,x+5,y+24,3,40,O);R(g,x+6,y+24,1,40,'#8c6740');var s=H.t('kasten'),w=kleinB(s)+4;R(g,x+6-w/2-1,y+27,w+2,9,O);R(g,x+6-w/2,y+28,w,7,'#efe2bc');klein(g,s,x+6,y+29,'#a02a1c');for(var i=0;i<9;i++)R(g,x+6-i-2,y-4+i,2*i+5,2,O);for(i=0;i<7;i++)R(g,x+6-i-1,y-2+i,2*i+3,1,i%3?'#d8402f':'#9a2a1e');R(g,x-1,y+5,15,20,O);R(g,x,y+6,13,18,'#e8b43a');R(g,x,y+6,1,18,'#fbe39a');R(g,x+12,y+6,1,18,'#a87a22');pfeil(g,x+1,y+20,2.7,9,'#f0e6cc');pfeil(g,x+11,y+9,-.5,11,'#d8402f');k=0}
 oval(g,x+6,y+13,4,4,O);oval(g,x+6,y+13,3,3,k?'#a87a22':'#0d0806');if(k)R(g,x+4,y+13,5,1,'#5d4028');R(g,x+4,y+19,5,2,O)}
function hut(g,k){var x=1300,y=196,i;for(i=0;i<20;i++){var yy=y+7+Math.round(Math.sin(i*.4+k*1.57)*(i>9?(i-9)*.22:0));R(g,x-20+i,yy-1,1,5,O);R(g,x-20+i,yy,1,3,i%5?'#7a4a8a':'#5a3268')}for(i=0;i<10;i++){R(g,x-14+i,y-3,1,11,O);R(g,x-14+i,y-2,1,9,i<3?'#a06ab4':'#7a4a8a')}R(g,x-14,y+4,10,2,GOLD[0]);pfeil(g,x-9,y+1,-1.9,14,'#6fae5a')}
function ringe(g,x,y,rx,ry){[['#1f1710',1,1],['#efe6cc',0,0],['#d8402f',-2,-2],['#efe6cc',-4,-4],['#e8b43a',-6,-6]].forEach(function(p){if(rx+p[1]>0)oval(g,x,y,Math.max(0,rx+(rx<8?p[1]*rx/10:p[1])),ry+p[2],p[0])})}
// Zielscheibe mit Selbsterhaltungstrieb: 0 offen, 1 und 2 klappt, 3 zu mit weißer Fahne, 4 linst heraus
function scheibe(g,k,H){var x=1498,y=250;if(k<3){ringe(g,x,y,[10,6,3][k],10);if(!k){steck(g,x+4,y-5,'#e8b43a');steck(g,x-5,y+4,'#6fae5a')}}
 else{var w=k===3?15:11;R(g,x-9,y-10,19,21,O);R(g,x-8,y-9,17,19,'#8c6740');R(g,x-8,y-9,17,1,'#c09258');for(var i=0;i<4;i++)R(g,x-8,y-5+i*4,17,1,'#6d4a2a');klein(g,H.t('angst'),x+1,y-2,'#f5ecd0');R(g,x+5,y-22,2,13,O);R(g,x+5,y-22,1,12,'#cdb27a');for(i=0;i<9;i++){var o=Math.round(Math.sin(i*.8+k*2)*1.2);R(g,x+6-i-2,y-23+o,1,9,O);R(g,x+6-i-2,y-22+o,1,7,'#f8f4e6')}}}
var VORN=[schindeln(0,5),schindeln(5,9),schindeln(9,13),schindeln(13,17),
 function(g){      // Flicken: ein Brett, eine bemalte Zielscheibe (seitdem trifft man es öfter), Risse
  brett(g,1308,176,20,8,'#b98a54',12);brett(g,1392,206,16,9,'#a0683a',18);ringe(g,1441,214,9,9);al(g,.35,function(){for(var y=250;y<263;y++)R(g,CX-buckel(y),y,2*buckel(y),1,'#0d1020')})},
 stachelTeil(0),stachelTeil(1),stachelTeil(2),stachelTeil(3),stachelTeil(4),stachelTeil(5),stachelTeil(6),stachelTeil(7),stachelTeil(8),stachelTeil(9),stachelTeil(10),stachelTeil(11),stachelTeil(12),stachelTeil(13),stachelTeil(14),stachelTeil(15),stachelTeil(16),stachelTeil(17),stachelTeil(18),stachelTeil(19),
 function(g,H){gestell(g,H)},function(g){grosserBogen(g)},
 function(g,H){nistkasten(g,null,H)},
 function(g,H){tafel(g,1425,176,[H.t('hoch1'),H.t('hoch2')],['#2f1c0e','#a02a1c'],'#d2ae70',51);var w=tafel(g,1452,233,[H.t('igel')],['#f5ecd0'],'#7a4a2e',33);R(g,1452-w/2+4,230,2,4,O);R(g,1452+w/2-6,230,2,4,O)},
 function(g,H){      // Namensbrett, das O ist eine Zielscheibe
  tafel(g,CX,206,[H.t('gesicht1'),H.t('gesicht2')],['#2f1c0e','#a02a1c'],'#e4cfa0',71);brett(g,1291,226,125,27,'#efe2bc',81);R(g,1293,228,121,1,'#b8322a');R(g,1293,250,121,1,'#b8322a');var s=H.t('name'),x=1297,i;for(i=0;i<s.length;i++){if(s[i]==='O'){ringe(g,x+9,239,9,9);x+=23;continue}gross(g,s[i],x+kleinB(s[i])*2+1,230,4,'#c9b480');gross(g,s[i],x+kleinB(s[i])*2,229,4,'#8e231d');x+=kleinB(s[i])*4+4}
  pfeil(g,1312,236,-1.25,14,'#e8b43a');pfeil(g,1411,248,.1,12,'#d8402f');pfeil(g,1293,231,-2.7,13,'#6fae5a')},
 function(g){R(g,1478,258,22,5,O);R(g,1478,259,21,3,'#7d5834');linie(g,1482,270,1494,260,O,3)},
 function basis(g){var c=L4._leinwand(M.w,M.h);c.getContext('2d').drawImage(g.canvas,0,0);BASIS=c},
 function(g,H){hut(g,0);scheibe(g,0,H)},zitterMalen(ZITTER[0],0),zitterMalen(ZITTER[1],0)
];

// ══════ Vorderer Teil (vor Orontes) ══════
var LOCHZ=[];(function(){for(var y=299;y<323;y++){var a=1444+Math.round(hs(y*3.1)*6+Math.abs(y-311)*.55);LOCHZ.push([y,a])}})();
var ML=[[1249,268],[1277,263],[1318,271],[1352,264],[1383,270],[1421,266]];
function markise(g){for(var x=1222;x<1437;x++){var st=Math.floor((x-1222)/14),c=st&1?'#8e3b2e':'#e0b040',l=24+Math.round(Math.sin((x-1222)%14/14*Math.PI)*4)+(hs(st*3)>.8?-3:0)+(hs(x)>.9?1:0),b=Math.round(Math.sin((x-1222)/218*Math.PI)*2);R(g,x,253+b,1,l+2,O);R(g,x,254+b,1,l,shade(c,1.05-(x-1222)%14/14*.2));R(g,x,254+b,1,2,shade(c,1.4));R(g,x,254+b+l-5,1,1,shade(c,.7))}
 ML.forEach(function(p,i){loch(g,p[0],p[1],i%3?1:2)});R(g,1296,266,13,9,'#5a7a9a');for(x=0;x<13;x+=3){R(g,1296+x,265,1,1,'#efe6cc');R(g,1296+x,275,1,1,'#efe6cc')}}
function kisteEimer(g){R(g,1225,346,28,4,O);oval(g,1238,350,14,4,'#1a120c');var L=[[1230,-1.9,26,0],[1234,-1.7,31,1],[1238,-1.55,28,2],[1242,-1.4,33,4],[1246,-1.2,25,5]];L.forEach(function(p){pfeil(g,p[0],348,p[1],p[2],FED[p[3]])});for(var y=347;y<370;y++){var w=13-Math.round((y-347)*.12);R(g,1238-w-1,y,2*w+3,1,O);R(g,1238-w,y,2*w+1,1,y===351||y===352?STAHL[1]:'#8c6740');for(var i=0;i<5;i++)R(g,1238-w+i*6,y,1,1,'#5d4028')}}
function helm(g){var x=1271,y=TH;R(g,x-8,y-15,17,14,O);oval(g,x,y-13,8,6,O);oval(g,x,y-13,7,5,STAHL[0]);R(g,x-7,y-13,15,11,STAHL[0]);R(g,x-7,y-13,2,11,STAHL[2]);R(g,x+6,y-13,2,11,STAHL[1]);R(g,x-5,y-10,11,3,'#0d0806');R(g,x-1,y-7,3,5,'#0d0806');R(g,x-8,y-5,17,1,GOLD[0]);R(g,x-3,y-9,2,1,'#6e1812');pfeil(g,x+3,y-9,-.1,8,'#d8402f');R(g,x+2,y-6,2,6,'#8e1a14');R(g,x+3,y,1,4,'#8e1a14')}
function apfel(g,k){var x=1271+[0,1,0,-1][k],y=TH-23;oval(g,x,y,4,4,O);oval(g,x,y,3,3,'#6fae3a');R(g,x-2,y-2,2,2,'#b4e07a');R(g,x+[0,1,0,-1][k],y-6,1,3,O);R(g,x+1,y-6,3,1,'#4a7a2a')}
function strich(g,n,wisch){R(g,1441,281,39,11,'#24302c');if(wisch){al(g,.35,function(){for(var i=0;i<9;i++)R(g,1442+i*4,283+hs(i)*5,5,2,'#cfd6c4')});return}for(var i=0;i<n;i++){var x=1443+i*4;if(i%5===4){for(var j=0;j<17;j++)R(g,x-17+j,289-j*.35,1,1,'#f0a090')}else{R(g,x,283,1,8,'#f0ead8');R(g,x-1,283,3,1,'#d8402f');R(g,x-1,284,1,1,'#d8402f');R(g,x+1,284,1,1,'#d8402f')}}}
function laterne(g){R(g,1224,284,12,2,O);R(g,1229,286,2,4,O);R(g,1224,289,13,17,O);R(g,1225,290,11,2,STAHL[1]);R(g,1225,303,11,2,STAHL[1]);R(g,1226,292,9,11,'#6a4a18');R(g,1230,292,1,11,O)}
function laternenLicht(g,k){R(g,1226,292,9,11,'#a86a1c');var h=[7,8,6,7][k];R(g,1228,302-h,5,h,'#f09a2c');R(g,1229+[0,1,0,-1][k],303-h,3,h-1,'#fff0b0');pfeil(g,1233,298,.5,8,'#f0e6cc')}
function ladenschild(g,k,H){var x=1261,y=283,w=[17,11,4,4,11,17,17][k],s=k<3?H.t('offen'):H.t('ducken'),c=k<3?'#4e8a4a':'#b8322a',sch=k===6?1:0;R(g,x-9,y,1,4,'#cdb27a');R(g,x+9,y,1,4,'#cdb27a');for(var i=-w;i<=w;i++){var o=sch?Math.round(i*.14):0;R(g,x+i,y+3+o,1,14,O);if(Math.abs(i)<w){R(g,x+i,y+4+o,1,12,c);R(g,x+i,y+4+o,1,1,shade(c,1.4))}}
 if(w>9){if(w===17)gross(g,s,x+1,y+5,2,'#f8f0d8');else klein(g,s,x+1,y+8,'#f8f0d8')}if(k>2)pfeil(g,x+Math.round(w*.7),y+13,.45,8,'#e8b43a')}
function koecher(g,a){var x0=1424,y0=281,i,j,ux=Math.sin(a),uy=Math.cos(a),nx=uy,ny=-ux;function P(i,j,c,w){R(g,x0+ux*i+nx*j,y0+uy*i+ny*j,w||1,w||1,c)}for(i=0;i<9;i++)P(i,0,'#cdb27a');[-3,0,3].forEach(function(j,k){for(i=5;i<12;i++){P(i,j-1.5,O,4)}for(i=6;i<12;i++){P(i,j-1,FED[k],2);P(i,j,'#f5ecd0')}});
 for(i=11;i<33;i+=.8)for(j=-6;j<=6;j+=.8){var w=6-(i-11)*.1;if(Math.abs(j)<=w)P(i,j,O,1.6)}for(i=12;i<32;i+=.7)for(j=-5;j<=5;j+=.7){w=5-(i-11)*.1;if(Math.abs(j)<=w)P(i,j,i<15||i>29?GOLD[0]:j<-2?'#b0643a':j>2?'#5e2e1a':'#8c4a2a')}}
function wandReihen(a,b){return function(g){for(var y=a;y<b;y++){var e=WE;LOCHZ.forEach(function(p){if(p[0]===y)e=p[1]});R(g,WX-1,y,e-WX+1,1,O);if(y>258&&y<370)for(var x=WX;x<e-1;x+=11){var i=(x-WX)/11,c=shade(hs(i*7)>.7?'#8a4a30':'#a8482f',.88+.2*hs(i*3)),w=Math.min(10,e-1-x);R(g,x,y,w,1,hs(y*2.3+i*17)>.93?shade(c,.75):c);R(g,x,y,1,1,shade(c,1.3))}}}}
var LADEN=[
 function(g){      // Pfeiler links, voller Schrammen
  R(g,1226,262,14,108,O);for(var y=263;y<370;y++){var c=shade('#a0643a',.88+.2*hs(y*.7|0));R(g,1227,y,12,1,c);R(g,1227,y,2,1,shade(c,1.3));R(g,1237,y,2,1,shade(c,.7))}for(var i=0;i<12;i++)R(g,1229+hs(i)*8,268+hs(i*3)*76,1,2+hs(i*7)*5,'#4a2c18');laterne(g);steck(g,1233,322,'#e8b43a');steck(g,1231,275,'#d8402f')},
 wandReihen(258,296),wandReihen(296,334),wandReihen(334,371),
 function(g){      // Rechte Wand; das Loch zeigt nach rechts ins Freie, Bretter sind weggesplittert
  for(var k=0;k<LOCHZ.length;k+=3){var p=LOCHZ[k];R(g,p[1]-3,p[0],2+hs(k)*3,2,'#d0a068');R(g,p[1]-3,p[0]+2,4,1,O)}R(g,1450,297,30,2,O);R(g,1450,323,30,2,O)},
 function(g){R(g,WX-2,254,48,7,O);for(var x=WX-1;x<WE+3;x+=8){var c=shade(BLAU,.85+.3*hs(x));R(g,x,253,8,8+(hs(x*3)*3|0),O);R(g,x,254,7,6+(hs(x*3)*3|0),c);R(g,x,254,7,1,shade(c,1.4))}},
 function(g,H){tafel(g,1460,327,[H.t('fenster1'),H.t('fenster2')],['#2f1c0e','#a02a1c'],'#d2ae70',55);
  var x=1441;R(g,x-1,347,36,21,O);R(g,x,348,34,19,'#e9dcb6');R(g,x,348,34,1,'#fff6da');linie(g,x,348,x+17,356,'#b9a878',1);linie(g,x+33,348,x+17,356,'#b9a878',1);klein(g,H.t('post1'),x+17,354,'#3a2818');klein(g,H.t('post2'),x+17,361,'#a02a1c');pfeil(g,x+30,352,-.6,13,'#d8402f')},
 function(g){      // Theke
  R(g,TX0-1,TH-1,WX-TX0+3,27,O);for(var x=TX0,i=0;x<WX;i++){var w=Math.min(10+hs(i*5)*6|0,WX-x),c=shade('#8a5a34',.85+.28*hs(i*3));R(g,x,TH+5,w-1,21,c);R(g,x,TH+5,1,21,shade(c,1.25));x+=w}R(g,TX0-4,TH-1,WX-TX0+5,7,O);R(g,TX0-3,TH,WX-TX0+4,5,'#c08a52');R(g,TX0-3,TH,WX-TX0+4,1,'#eec48a');for(i=0;i<16;i++)R(g,TX0+hs(i)*160,TH+1+hs(i*3)*3,3+hs(i*7)*7,1,'#96683a');al(g,.35,function(){R(g,TX0,TH+6,WX-TX0,2,O)})},
 function(g,H){var s=H.t('daneben2'),w=kleinB(s)+8,x=1273;brett(g,x,352,w,16,'#efe2bc',41);klein(g,H.t('daneben1'),x+w/2,354,'#2f1c0e');klein(g,s,x+w/2,361,'#a02a1c');w=kleinB(H.t('probe1'))+6;brett(g,1385,352,w,16,'#3f5a78',44);klein(g,H.t('probe1'),1385+w/2,354,'#f5ecd0');klein(g,H.t('probe2'),1385+w/2,361,'#f3c95a')},
 function(g,H){helm(g);var s=H.t('apfel'),w=kleinB(s)+4;R(g,1284,TH-3,w+2,9,O);R(g,1285,TH-2,w,7,'#efe2bc');klein(g,s,1285+w/2,TH-1,'#3a6a24');pfeil(g,1427,TH+1,-1.2,14,'#6fae5a');pfeil(g,1355,TH+2,-1.6,8,'#e8b43a');R(g,1400,TH-3,12,4,O);R(g,1401,TH-2,10,2,'#d8b878');steck(g,1380,360,'#d8402f');steck(g,1431,357,'#f0e6cc')},
 function(g){markise(g)},function(g){[[1249,268,-2.2,15,0],[1318,271,-1.2,16,2],[1383,270,-1.8,15,5],[1421,266,-.9,17,1]].forEach(function(p){pfeil(g,p[0],p[1],p[2],p[3],FED[p[4]])});al(g,.25,function(){R(g,1240,283,196,3,'#1a100a')})},
 function(g,H){R(g,WX-2,263,54,32,O);R(g,WX-1,264,52,30,'#8a6236');R(g,WX-1,264,52,1,'#c09258');R(g,WX+1,266,48,27,'#24302c');klein(g,H.t('treffer1'),1461,267,'#f0ead8');var s=H.t('treffer2');klein(g,s,1461,274,'#f3c95a')},
 function(g){kisteEimer(g)},
 function(g,H){var w=0,L=['alt1','alt2','alt3'].map(H.t);L.forEach(function(s){w=Math.max(w,kleinB(s))});w+=5;var x=1221,y=347;R(g,x-1,y,w+2,25,O);R(g,x,y+1,w,22,'#d2ae70');R(g,x,y+1,w,1,'#f5dca4');L.forEach(function(s,i){klein(g,s,x+w/2,y+3+i*7,i===2?'#a02a1c':'#2f1c0e')})},
 function basis(g){var c=L4._leinwand(VM.w,VM.h);c.getContext('2d').drawImage(g.canvas,0,0);BASISV=c},
 function(g){strich(g,6);laternenLicht(g,0)}      // Ladenschild, Köcher und Apfel hängen frei vor dem Raum: nur als bewegte Teile, sonst stünden sie doppelt
];

// ══════ Bewegtes ══════
// Einschläge: alle 3,7 s ein neuer; der vorige löst sich dabei, rutscht zur Traufe und fällt in den Eimer
var TK=3.7,NA=9;function schlag(t){var n=Math.floor(t/TK);return{n:n,u:t-n*TK}}
function rutschWeg(p,s){var T=[1236,258];return s<1?[p[0]+(T[0]-p[0])*s,p[1]+(T[1]-p[1])*s*s*(1.6-.6*s)]:T}
function leben(H){var jobs=[];
 function streifen(q,n,male,B,BM){var c=H.blatt(q[2]*n,q[3]);for(var k=0;k<n;k++)(function(k){[].concat(male).forEach(function(mal,i){H.bau(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);if(B&&!i){var b=B();if(b)g.drawImage(b,BM.x,BM.y)};mal(g,k,H);g.restore()})})})(k);return c}
 function teil(id,q,n,fps,rang,male,folge,o){o=o||{};var c=streifen(q,n,male,o.auf===1?function(){return BASIS}:o.auf===2?function(){return BASISV}:o.auf===3?function(){return BASISR}:null,o.auf===2?VM:o.auf===3?{x:1246,y:318}:M);jobs.push(function(){var d={id:id,gross:!!o.gross,rang:rang,fps:fps,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){var k=folge(t);if(k>=0)g.drawImage(c,k*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3])}};if(o.fy)d.fy=o.fy;H.teil(d)})}
 var F=VM.fy;
 teil('bogen',[CX-106,22,214,190],BB.length,8,0,[function(g,k){sehne(g,BB[k][0],BB[k][1],BB[k][2])},function(g,k){riesenpfeil(g,BB[k][0],BB[k][1],0)},function(g,k){riesenpfeil(g,BB[k][0],BB[k][1],1)},function(g,k){riesenpfeil(g,BB[k][0],BB[k][1],2)},function(g,k){riesenpfeil(g,BB[k][0],BB[k][1],3)}],bogenBild,{gross:true,fy:M.fy+.5});
 ZITTER.forEach(function(z,i){teil('zitter'+i,z.q,3,12,2+i,function(g,k){zitterMalen(z,k)(g)},function(t){var u=sprung(t)-.3,s=schlag(t).u-.12,b=u>0&&u<1.3||!i&&s>0&&s<.6||(t+i*3)%7.3<.5;return b?1+(Math.floor(t*12)&1):0},{auf:1})});
 teil('hut',[1278,178,24,32],4,6,6,hut,function(t){return(t%9<5)?Math.floor(t*6)%4:Math.floor(t*2)%4},{auf:1});
 teil('angst',[1485,226,28,36],5,8,2,scheibe,function(t){var echt=L4.lebendes().some(function(l){return l.id==='sf6-pfeil'}),u=(t+2)%10.7;if(echt)return 3;return u<6?0:u<6.15?1:u<6.3?2:u<9?3:u<9.6?4:u<10?3:u<10.2?2:u<10.4?1:0},{auf:1});
 teil('kasten',[1470,190,13,14],2,4,9,function(g,k){nistkasten(g,k)},function(t){var u=t%8.3;return sprung(t)>0&&sprung(t)<2||u<.3||u>.6&&u<1.1?1:0},{auf:1});
 teil('schild',[1240,282,42,24],7,10,1,ladenschild,function(t){var u=t%13.1;if(u<6)return 0;if(u<7.4){var v=u-6;return[0,1,2,3,4,5,4,3,2,3,4,5,6,6][Math.min(13,Math.floor(v*10))]}if(u<7.8)return 6;if(u<12.4)return 5;return[4,3,2,1,0,0,0][Math.min(6,Math.floor((u-12.4)*10))]},{fy:F+.02});
 var KW=[-.24,-.15,-.05,.05,.15,.24];teil('koecher',[1410,280,26,38],6,8,3,function(g,k){koecher(g,KW[k])},function(t){return Math.max(0,Math.min(5,Math.round(2.5+2.6*Math.sin(t*2.2)*(.55+.45*Math.sin(t*.37)))))},{fy:F+.03});
 teil('apfel',[1264,314,14,12],4,6,5,apfel,function(t){var u=(t+3)%6.1;return u<1.6?Math.floor(u*7)%4:0},{fy:F+.04});
 teil('laterne',[1224,286,26,20],4,8,4,laternenLicht,function(t){return[0,1,3,2,1,0,2,3,1][Math.floor(t*8)%9]},{fy:F+.05,auf:2});
 teil('preise',[1246,318,136,20],3,5,7,function(g,k,H){WARE.forEach(function(p,i){preisschild(g,H,p,(k+(k?i&1:0))%3-(k&&(k+(i&1))%3===2?3:0))})},function(t){var u=(t+1)%6.7;return u<1.2?1+(Math.floor(u*5)&1):0},{auf:3});
 // Neuer Pfeil: neun Winkel zum Nachzittern, acht Drehungen zum Fallen
 var ZW=-1.95,q1=44,c1=H.blatt(q1*NA,q1),c2=H.blatt(36*8,36);
 for(var k=0;k<NA;k++)(function(k){H.bau(function(){var g=c1.getContext('2d');g.save();g.translate(k*q1,0);pfeil(g,28,38,ZW+(k-4)*.085,26,'#e8b43a');g.restore()});if(k<8)H.bau(function(){var g=c2.getContext('2d'),a=ZW+k/8*TAU;g.save();g.translate(k*36,0);pfeil(g,18-Math.cos(a)*12,18-Math.sin(a)*12,a,22,'#e8b43a',{spitze:true});g.restore()})})(k);
 function flamme(g,x,y,t){var k=Math.floor(t*10)%3;g.fillStyle='#c8541a';g.fillRect(x-3,y-6,6,8);g.fillStyle='#f09a2c';g.fillRect(x-2+(k&1),y-8-k,4,9);g.fillStyle='#fff0b0';g.fillRect(x-1,y-4,2,5)}
 jobs.push(function(){H.teil({id:'einschlag',rang:0,fps:20,rect:{x:1222,y:120,w:76,h:142},male:function(g,t){var s=schlag(t),p=EIN[s.n%3],v=EIN[(s.n+2)%3],u=s.u,n=H.nacht(),i;g.save();g.beginPath();g.rect(1222,120,76,142);g.clip();
   // Der vorige sitzt noch, löst sich nach dem Einschlag und rutscht
   if(u<.5)g.drawImage(c1,(4+(u>.12?(Math.floor(u*20)&1?1:-1):0))*q1,0,q1,q1,v[0]-28,v[1]-38,q1,q1);else if(u<1.15){var w=rutschWeg(v,(u-.5)/.65);g.drawImage(c2,(Math.floor((u-.5)*12)%8)*36,0,36,36,Math.round(w[0])-14,Math.round(w[1])-24,36,36)}
   if(u<.12){var f=1-u/.12,x=Math.round(p[0]-28*f),y=Math.round(p[1]-70*f);g.drawImage(c1,4*q1,0,q1,q1,x-28,y-38,q1,q1);if(n)flamme(g,x,y-4,t);g.restore();return}
   var d=u-.12,z=Math.round(4+4*Math.cos(d*34)*Math.exp(-d*2.6));g.drawImage(c1,z*q1,0,q1,q1,p[0]-28,p[1]-38,q1,q1);
   if(n&&d<2.2)flamme(g,p[0]-4,p[1]-12,t);else if(n&&d<3.3){g.fillStyle='#8d8a88';for(i=0;i<4;i++)g.fillRect(p[0]-4+Math.round(Math.sin(t*3+i)*2),p[1]-16-i*6-Math.floor(d*9)%6,2,2)}
   if(d<.7)for(i=0;i<9;i++){var a=-2.9+i*.33,r=d*(38+hs(i)*30);g.fillStyle=i%3===0?'#c9b48c':i%3===1?'#7a9ad4':'#2c4474';g.fillRect(Math.max(1222,Math.min(1295,Math.round(p[0]+Math.cos(a)*r))),Math.max(120,Math.min(259,Math.round(p[1]+Math.sin(a)*r+d*d*70))),i%2?2:3,2)}g.restore()}});
  // Fall von der Traufe in den Eimer
  H.teil({id:'fall',rang:1,fps:20,fy:F+.06,rect:{x:1221,y:252,w:38,h:100},male:function(g,t){var u=schlag(t).u-1.15;if(u<0||u>.75)return;if(u<.5){var y=258+u*u*330;g.save();g.beginPath();g.rect(1221,252,38,96);g.clip();g.drawImage(c2,(Math.floor(u*16)%8)*36,0,36,36,1222,Math.round(y)-22,36,36);g.restore()}else{g.fillStyle='#d8b878';for(var i=0;i<4;i++)g.fillRect(1231+i*5,Math.round(343-Math.sin((u-.5)*12)*(4+i%2*4)),2,1)}}})});
 // Strichliste: jeder Treffer ein Strich, bei zwölf beginnt eine neue Woche; sie ist nur eine Kreidezeichnung und zählt nichts Echtes
 var c3=H.blatt(39*8,11);for(k=0;k<8;k++)(function(k){H.bau(function(){var g=c3.getContext('2d');g.save();g.beginPath();g.rect(k*39,0,39,11);g.clip();g.translate(k*39-1441,-281);strich(g,k===7?0:3+k,k===7);g.restore()})})(k);
 jobs.push(function(){H.teil({id:'striche',rang:8,fps:3,fy:F+.07,rect:{x:1441,y:281,w:39,h:11},male:function(g,t){var n=Math.floor((t-.12)/TK),k=((n%8)+8)%8;g.drawImage(c3,k*39,0,39,11,1441,281,39,11)}})});
 // Sägespäne und Staub, wenn der große Pfeil zurückfällt
 jobs.push(function(){H.teil({id:'staub',rang:6,fps:12,rect:{x:1316,y:176,w:74,h:30},male:function(g,t){var u=sprung(t)-.35;if(u<0||u>1)return;for(var i=0;i<14;i++){var s=i%2?1:-1,r=u*(14+hs(i)*20);g.fillStyle=i%3?'#d8cbb0':'#9a8a70';g.fillRect(Math.round(1353+s*(3+r)),Math.round(197-Math.sin(u*3)*(4+hs(i*3)*9)),u<.5?3:2,u<.5?2:1)}}})});
 // Nacht: Licht durch die Löcher im Dach und in der Markise
 var nd=H.blatt(236,96),nv=H.blatt(220,36),NL=[];for(k=0;k<22;k++){var th=-Math.PI*(.06+.88*hs(k*3.7)),r=.45+.48*hs(k*1.9),nx=CX+DA*r*Math.cos(th),ny=TRAUF+DB*r*Math.sin(th);if(ny>170&&!FREI.some(function(f,i){return i<3&&nx>f[0]-4&&nx<f[2]+4&&ny>f[1]-4&&ny<f[3]+4}))NL.push([nx,ny])}
 function stern(g,x,y,a){al(g,.4,function(){oval(g,x,y,5,5,'#f09a2c')});al(g,.55,function(){for(var i=3;i<15&&a!=null;i++)R(g,x+Math.cos(a)*i-1,y+Math.sin(a)*i-1,i>8?3:2,i>8?3:2,i>10?'#c8823a':'#ffcf60')});oval(g,x,y,2,2,'#ffd870');R(g,x-1,y-1,2,2,'#fffbe6')}
 H.bau(function(){var g=nd.getContext('2d');g.save();g.translate(-1235,-166);al(g,.38,function(){for(var y=166;y<258;y++){var w=Math.min(117,Math.round(buckel(y+3)));R(g,CX-w,y,2*w,1,'#0c1230')}});[[1290,225,127,29],[1307,205,92,18],[1396,175,58,18],[1417,232,68,11]].forEach(function(b){g.clearRect(b[0],b[1],b[2],b[3])});g.restore()});[0,1].forEach(function(h){H.bau(function(){var g=nd.getContext('2d');g.save();g.translate(-1235,-166);NL.forEach(function(p,i){if((i&1)===h)stern(g,Math.round(p[0]),Math.round(p[1]),Math.atan2(p[1]-TRAUF,p[0]-CX))});g.restore()})});H.bau(function(){var g=nv.getContext('2d');g.translate(-1221,-252);ML.forEach(function(p){stern(g,p[0],p[1],1.57)});for(var i=5;i>0;i--)al(g,.05,function(){oval(g,1231,284,i*2,3,'#f0a040')})});
 jobs.push(function(){[['nachtdach',nd,1235,166,236,96,null],['nachtlaube',nv,1221,252,220,36,F+.01]].forEach(function(p,i){var o={id:p[0],rang:1,fps:4,rect:{x:p[2],y:p[3],w:p[4],h:p[5]},male:function(g,t){if(!H.nacht())return;var a=g.globalAlpha;g.globalAlpha=a*(.78+.22*Math.sin(t*2.7+i)*Math.sin(t*5.1));g.drawImage(p[1],p[2],p[3]);g.globalAlpha=a}};if(p[6])o.fy=p[6];H.teil(o)})});
 H.bau(function(){jobs.forEach(function(f){f()});[BASIS,BASISV,BASISR].forEach(function(c){if(c)c.width=0});BASIS=BASISV=BASISR=null})}

var da=G.melde({id:'bowyer',masse:M,raum:RAUM,vorn:VORN,leben:leben,
 bilder:function(){return[{id:'laden',x:VM.x,y:VM.y,w:VM.w,h:VM.h,fy:VM.fy,fuss:{x:1221,y:362,w:263,h:8},male:LADEN}]},
 schilder:['name','gesicht1','gesicht2','hoch1','hoch2','igel','west','ost','kasten','treffer1','treffer2','fenster1','fenster2','post1','post2','daneben1','daneben2','probe1','probe2','alt1','alt2','alt3','offen','ducken','apfel','umriss','angst','pfund','preis']});
// Antippfläche folgt dem Buckel und dem Bogen, der Anker (Name, Sprechblase) sitzt über der Pfeilspitze; Grundfläche, Tür und Wege bleiben
(function(){var o=da&&L4.ortVon('bowyer');if(!o)return;o.poly=[1225,370,1225,262,1236,214,1240,120,1300,66,1344,28,1362,28,1406,66,1466,120,1470,214,1481,262,1481,370];o.box={x:1225,y:28,w:256,h:342};o.anker={x:1353,y:60}})();
root.L4BOGNERHAUS={M:M,VM:VM,EIN:EIN,TK:TK,NA:NA,sprung:sprung,schlag:schlag,bogenBild:bogenBild,rutschWeg:rutschWeg,LOCHZ:LOCHZ,stacheln:STACHEL.length};      // Tests und Werkzeuge
})(typeof self!=='undefined'?self:this);
