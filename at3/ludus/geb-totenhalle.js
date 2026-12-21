// WAS DIE DATEI TUT: Das neue Haus Hall of the Dead (GEBAEUDE_FAHRPLAN.md, Schritt GB1): „Rest Inn Peace“, ein Luxushotel für Tote. Marmortempel vor dem Hügel, im gesprengten Giebel dreht sich eine riesige Sanduhr.
// · raum: Empfangshalle hinter den Säulen (dieselben Steine, Fackeln und Holzschilder wie Etage 1 in unten/totenhalle.js): Treppe hinab, Empfang mit Klingel, Schlüsselbrett, Gästeliste, Retirement Plan, Opferstock.
//   vorn: Hügel mit Leuchtschrift, Baum und Schildern, Tempel, Giebel. Der Hügel gehört zu vorn, weil er bei einem Innenraum oben wegfällt.
// · Bewegt: Sanduhr (groß, auch in der Übersicht: läuft 20 s, kippt mit Schwung um), Geist (KK.geisterbild, der zuletzt Gefallene, sonst der Tote des Mustergrabs) kommt die Treppe herauf, schaut sich um und wird mit
//   einem Krückstock zurückgezogen, Klingel, Schreibfeder, Schlüssel, Teppichende, Krähe mit Zimmerschlüssel, Zähltafel, zwei Anhänger, Vorhang, Dampf, Asche, Kerzen. Nachts: Leuchtschrift, in der ein N ausfällt,
//   Geisterlicht auf der Treppe, Irrlichter über den Gräbern. Deckende Streifen liegen auf dem fertigen Haus ohne Kleinteile (GRUND), durchsichtige werden einfach darübergemalt.
// · „Now Serving“ zeigt die echte Zahl der Gefallenen (Frage 'toten' an den Weltkern, höchstens alle 20 s und nur, wenn die Tafel im Bild ist). Der Geist wird erst geholt, wenn man nah genug ist.
// · self.L4GB1 = {liste, laeufer, t, zahl}: Gästeliste und Teppichende in derselben Zeichnung für die Treppe im Untergeschoss.
// Gräber, Feuerschalen, Marmorstufen, Sperrflächen und Tür kommen weiter aus haeuser-west.js. Texte sprache/geb-totenhalle-en.json. Notausschalter ?gb1=0.
(function(root){
'use strict';
var G0=root.L4GEB,Z=G0&&G0.werk,L4=root.L4,D=root.document;if(!G0||!Z)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,seil=Z.seil,shade=Z.shade,hs=Z.hs,O='#24170c',TAU=Math.PI*2;
// ══════ Maße (Weltpunkte) ══════ Bild und Fußlinie wie das alte Haus, zwischen den Gräbern bleibt x 244–428
var M={x:128,y:83,w:363,h:305,fy:388,fuss:{x:128,y:145,w:363,h:243}},CX=338,PL=370,HA=262,GB=235,UY=180,UR=51;      // Mitte, Plattform, Hallendecke, Giebelfuß, Sanduhr (Mitte, Radius der Nische)
var MAR='#e8e1d0',GOLD='#d9a93a',GOLDH='#fbe490',VIOL='#70509a',ROT='#a3262a',STEIN=['#6e604f','#5e5247','#7a6a5a','#665747'],HB='#735532';
var BO={x:312,w:52,r:26,o:284,u:352};      // Bogen zur Treppe
function T(H,k){var s=H.t(k);return s?s.split('|'):[]}
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function zeilen(g,L,cx,y,c,c2){L.forEach(function(s,i){klein(g,s,cx,y+i*6,c2&&i===L.length-1?c2:c)})}
function breite(L){return L.reduce(function(m,s){return Math.max(m,kleinB(s))},0)}
function rausch(x,y,s){var a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);function q(i,j){return hs(i*17.3+j*71.9+s)}var o=q(a,b),p=q(a+1,b),r=q(a,b+1),t=q(a+1,b+1);return o+(p-o)*u+(r-o)*v+(o-p-r+t)*u*v}

// ══════ Dinge, die es auch unten gibt ══════
// Gästeliste: Pergament mit Kopf, je Zeile ein Gast (Tinte), Haken in Rot. Die letzte Zeile bleibt frei
function liste(g,x,y,w,h,kopf,s){R(g,x-1,y,w+2,h,'#3a2a18');R(g,x,y,w,h-1,'#e9dcb6');R(g,x,y,1,h-1,'#f8efd2');R(g,x+w-1,y,1,h-1,'#b9a878');R(g,x-2,y-2,w+4,4,'#3a2a18');R(g,x-1,y-1,w+2,2,'#c9b57e');klein(g,kopf,x+w/2,y+4,'#8e2a1c');R(g,x+3,y+11,w-6,1,'#8e2a1c');
 for(var i=0,yy=y+15;yy<y+h-7;i++,yy+=4){var l=(w-11)*(.5+.5*hs(i*3.1+s));R(g,x+3,yy,l,1,'#4a3828');if(hs(i+s)>.6)R(g,x+3+l*.4,yy,2,1,'#e9dcb6');R(g,x+w-6,yy,1,1,'#c0392b');R(g,x+w-5,yy+1,1,1,'#c0392b');R(g,x+w-4,yy-1,1,2,'#c0392b')}
 R(g,x-1,y+h-4,w+2,4,'#3a2a18');R(g,x,y+h-4,w,3,'#cdb98a');R(g,x,y+h-4,w,1,'#f3e8c6')}
// Teppichläufer mit Goldkante; reste = zerfetztes Ende (unten)
function laeufer(g,x,y,w,h,s,reste){for(var i=0;i<h;i++){var c=shade(ROT,.92+.16*hs(i*1.7+s));R(g,x,y+i,w,1,c)}for(i=0;i<w*h/22;i++)R(g,x+hs(i+s)*w,y+hs(i*3+s)*h,2,1,hs(i*7+s)>.5?'#b93a38':'#86191f');R(g,x+2,y,1,h,GOLD);R(g,x+w-3,y,1,h,GOLD);R(g,x,y,1,h,'#6d1418');R(g,x+w-1,y,1,h,'#6d1418');
 if(reste)for(i=0;i<w;i++){var l=hs(i*2.3+s)*8|0;R(g,x+i,y+h,1,l,i%5?ROT:GOLD)}}
// Mauer aus den Steinen der Etage 1
function mauer(g,x0,x1,y0,y1,s){R(g,x0,y0,x1-x0,y1-y0,'#2a211a');for(var r=0,y=y0;y<y1;r++,y+=8)for(var x=x0-(r&1)*7,k=0;x<x1;k++){var w=11+(hs(r*13+k*3+s)*8|0),a=Math.max(x,x0),e=Math.min(x+w-1,x1),h=Math.min(7,y1-y);if(e>a){var c=shade(STEIN[(hs(r*7+k+s)*4)|0],.86+.26*hs(r+k*5+s));R(g,a,y,e-a,h,c);R(g,a,y,e-a,1,shade(c,1.25));if(hs(r*3+k*11+s)>.75)R(g,a+2,y+4,Math.min(4,e-a-2),1,shade(c,.7))}x+=w}}
function holzschild(g,x,y,w,h,L,c,s){R(g,x+1,y+h+1,w,1,'rgba(0,0,0,.45)');brett(g,x,y,w,h,HB,s);zeilen(g,L,x+w/2,y+Math.round((h-L.length*6+1)/2),c||'#f0dca6')}
function fackel(g,x,y){for(var r=4;r>0;r--)al(g,.07,function(){oval(g,x,y,r*6,r*5,'#ffaa50')});R(g,x-2,y+3,5,2,O);R(g,x-1,y+4,3,9,O);R(g,x,y+4,1,8,HB);R(g,x-2,y-1,5,4,'#e8862c');R(g,x-1,y-4,3,6,'#f7c64a');R(g,x,y-2,1,4,'#fff0b0')}

// ══════ Raum: die Empfangshalle ══════
function treppeTief(g){var i,cx=CX;
 for(i=0;i<BO.w;i++){var d=(i+.5-BO.r)/BO.r,h=Math.round(BO.r-BO.r*Math.sqrt(1-d*d));R(g,BO.x+i,BO.o+h,1,BO.u-BO.o-h,'#0b0808')}
 for(i=0;i<22;i++)R(g,cx-15,312-i,30,1,'rgba(70,110,150,'+(.3*(1-i/22)).toFixed(2)+')');      // unten wartet etwas mit Licht
}
function treppe(a,e){return function(g){var i,x,y=BO.u,cx=CX;for(i=0;i<e;i++){var ho=[7,7,6,6,5,4,4,3][i],w=25-i*1.7,l=1-i*.105;y-=ho;if(i<a)continue;R(g,BO.x,y,26-w,ho,shade('#4a3f34',l));R(g,cx+w,y,26-w,ho,shade('#3c332a',l));R(g,cx-w,y,w*2,ho,shade('#8a7b68',l));R(g,cx-w,y,w*2,1,shade('#b8a88e',l));R(g,cx-w,y+ho-2,w*2,2,shade('#3a3028',l));
  var b=13-i*.9;R(g,cx-b,y,b*2,ho,shade(ROT,l*(i>4?.75:1)));R(g,cx-b,y,b*2,1,shade('#d0484a',l));R(g,cx-b,y+ho-1,b*2,1,shade('#5d1216',l));if(i<5){R(g,cx-b+1,y,1,ho,shade(GOLD,l));R(g,cx+b-2,y,1,ho,shade(GOLD,l))}
  if(i>3)for(x=0;x<i;x++)R(g,cx-b+hs(i*5+x)*(b*2-2),y,2,ho-1,shade('#6b5f50',l))}}}      // je tiefer, desto weniger Teppich
function kerzen(g){for(var i=0;i<4;i++)[-1,1].forEach(function(s){var x=CX+s*(23-i*3)-(s<0?1:0),y=[345,332,320,310][i],h=7-i;R(g,x-1,y,4,1,O);R(g,x,y-h,2,h,'#efe6cc');R(g,x+(s>0?1:0),y-h+2,1,h-2,'#c4b48e');R(g,x,y-h-2,2,2,'#ffd25a')})}
function bogenRand(g){for(var i=0;i<=12;i++){var a=Math.PI*i/12,x=CX-Math.cos(a)*29,y=310-Math.sin(a)*29,c=shade('#8a7b68',.85+.3*hs(i*3));oval(g,x,y,4,4,O);oval(g,x,y,3,3,c);R(g,x-2,y-3,4,1,shade(c,1.3))}
 for(i=0;i<6;i++)[BO.x-6,BO.x+BO.w].forEach(function(x,s){var c=shade('#8a7b68',.82+.3*hs(i*5+s));R(g,x-1,312+i*7,8,7,O);R(g,x,312+i*7,6,6,c);R(g,x,312+i*7,6,1,shade(c,1.25))})}
// Tapete über den alten Steinen: oben Luxus, darunter ist alles wie unten
function tapete(g,x0,x1,s){for(var x=x0;x<x1;x++){var in0=s<0?x1-x:x-x0,e=in0<9?Math.round(hs(x*1.3)*14*(1-in0/9)):0,c=((x-x0)>>2)&1?'#1d4a4a':'#235654';R(g,x,HA+e,1,66-2*e,c)}
 for(var r=0;r<7;r++)for(var k=0;k<5;k++){var px=x0+4+k*9+(r&1)*4,py=HA+14+r*8;if(px>x1-6||s<0&&px>x1-9||s>0&&px<x0+7)continue;R(g,px,py,3,2,'#b8923c');R(g,px,py+2,1,1,'#b8923c');R(g,px+2,py+2,1,1,'#b8923c');R(g,px+1,py,1,1,'#235654')}}      // Muster: kleine Schädel
var RAUM=[
 function(g){mauer(g,248,428,HA-4,282,3)},function(g){mauer(g,248,428,282,300,5)},function(g){mauer(g,248,428,300,342,9)},
 function(g){tapete(g,262,309,-1);tapete(g,370,416,1);R(g,262,328,46,14,O);R(g,370,328,46,14,O);for(var x=263;x<415;x+=6){if(x>304&&x<370)continue;R(g,x,329,5,12,shade('#5a3420',.9+.25*hs(x)));R(g,x,329,5,1,'#8f5a34')}},
 function(g){var y=342,i=0;[4,6,8,12].forEach(function(h,r){for(var k=-9;k<9;k++){var b=9+r*2.6,x=CX+k*b,e=Math.min(x+b,428);if(x<248)x=248;if(e<=x)continue;var hell=(k+r)&1,c=shade(hell?'#d8cfb8':'#3c3a3e',.82+.14*r*.5+.1*hs(k*3+r));R(g,x,y,e-x,h,c);R(g,x,y,e-x,1,shade(c,1.18))}y+=h});R(g,248,341,180,1,O)},
 treppeTief,treppe(0,4),treppe(4,8),function(g){bogenRand(g);kerzen(g)},
 function(g){fackel(g,309,298)},function(g){fackel(g,368,298)},function(g,H){laeufer(g,CX-15,352,30,18,3);klein(g,H.t('teppich'),CX,358,GOLDH)},
 function(g,H){var L=T(H,'eingang');R(g,CX-19,HA,1,14,'#6a6b71');R(g,CX+18,HA,1,14,'#6a6b71');holzschild(g,CX-22,275,44,14,L,'#f0dca6',3)},
 function(g,H){      // Empfang: Schild, Schlüsselbrett, Zettel an der Klingel
  R(g,276,279,34,9,O);R(g,277,280,32,7,'#7a1d22');R(g,277,280,32,1,'#b8423e');klein(g,H.t('empfang'),293,281,GOLDH);
  brett(g,278,291,28,21,'#6b4024',5);for(var i=0;i<8;i++){var x=281+(i&3)*7,y=294+(i>>2)*9;R(g,x,y,1,1,GOLDH)}
  Z.zettel(g,277,315,T(H,'klingel'),5,{rot:1})},
 function(g,H){var i;      // Tresen, darüber fällt die Gästeliste bis auf die Stufen
  R(g,277,336,34,27,O);for(i=0;i<5;i++){R(g,278+i*7,341,6,20,shade('#6a3424',.9+.2*hs(i)));R(g,278+i*7,341,1,20,'#955038')}R(g,278,346,32,1,GOLD);R(g,278,359,32,2,'#3a1a12');R(g,275,336,38,4,O);R(g,276,336,36,3,'#d9d0bc');R(g,276,336,36,1,'#fbf6e8');for(i=0;i<5;i++)R(g,278+i*7,338,3,1,'#a89e8a');
  R(g,279,334,9,2,O);oval(g,283,333,3,3,O);oval(g,283,333,2,2,GOLD);R(g,282,331,1,2,GOLDH);R(g,283,329,1,1,O)},
 function(g,H){var L=T(H,'plan'),i;      // Retirement Plan mit Siegel wie unten
  R(g,369,282,31,37,'rgba(0,0,0,.4)');for(i=0;i<36;i++){var a=hs(i*3)*2|0,b=hs(i*5)*2|0;R(g,368+a,281+i,31-a-b,1,i%9===8?'#c9b98d':'#d9caa0')}R(g,382,280,3,3,'#6a6b71');zeilen(g,L.slice(0,3),383,284,'#6d1f15');zeilen(g,L.slice(3),383,304,'#2a1a10');R(g,391,303,6,5,'#8e2a1c');R(g,392,304,3,2,'#c84a38')},
 function(g,H){var x=381,y=338;      // Opferstock mit Schloss größer als der Schlitz
  R(g,x,y,18,23,O);R(g,x+1,y+1,16,21,'#7a5a34');R(g,x+1,y+1,16,2,'#a07c48');R(g,x+3,y+1,2,21,'#6a6b71');R(g,x+13,y+1,2,21,'#6a6b71');R(g,x+5,y+2,8,1,'#080504');R(g,x+4,y+7,10,10,'#3a3a3e');R(g,x+5,y+8,8,8,'#8f9096');R(g,x+5,y+8,8,1,'#c9cad0');R(g,x+8,y+11,2,3,'#1a1412');
  holzschild(g,367,321,33,14,T(H,'opferstock'),'#f0dca6',8)},
 function(g){var i;      // Tote Palme im Helm, Hotelschlappen: der letzte Gast brauchte nur einen
  R(g,370,351,10,9,O);R(g,371,352,8,7,'#8b979b');R(g,371,352,8,1,'#d3dcdc');R(g,372,355,6,1,'#1a1412');R(g,374,356,2,3,'#1a1412');linie(g,375,351,374,343,'#7a6236',1);[[-4,-1],[-2,-4],[2,-4],[4,-1]].forEach(function(p){linie(g,374,343,374+p[0],343+p[1],'#a8984e',1);R(g,374+p[0],343+p[1],1,4,'#776a36')});
  for(i=0;i<5;i++){var x=357+(i>>1)*8+(i&1)*3,y=363;R(g,x-1,y-1,4,6,O);R(g,x,y,2,4,'#f1ead8');R(g,x,y,2,2,'#c94a4a')}}
];

// ══════ Vorn: Hügel ══════
var KANTE=[[0,233],[4,190],[14,150],[34,110],[62,72],[98,40],[140,20],[185,9],[230,13],[272,30],[306,58],[334,96],[352,142],[361,190],[363,236]],SOHLE=[[0,239],[62,252],[74,301],[290,301],[302,254],[330,246],[363,238]];
function auf(P,x){for(var i=0;i<P.length-2&&x>P[i+1][0];)i++;var a=P[i],b=P[i+1];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))}
function oben(x){return Math.round(auf(KANTE,x-M.x)+M.y+(hs(x>>1)*3-1))}
function sohle(x){return Math.round(auf(SOHLE,x-M.x)+M.y+hs(x*1.7)*5-2)}
var GRAS=['#4f6a2c','#5c6832','#6c7939','#7a8640','#889248','#98a054'],FELS=['#6b6353','#7d7462','#8f8672','#a39a85','#bbb19a'];
function huegel(x0,x1){return function(g){for(var x=x0;x<x1;x+=2){var a=oben(x),e=sohle(x);for(var y=a;y<e;y+=2){if(x>262&&x<414&&y>250)break;
  var n=rausch(x/19,y/15,3),m=rausch(x/7,y/6,8),k=hs(x*3.7+y*9.1),licht=(330-x)/520-(y-a)/520,st=((y-a*.55+n*26)/37)%1,fels=st<.3+.12*m&&n>.36&&y-a>10,c;
  if(fels)c=st<.05?'#4a4234':FELS[Math.max(0,Math.min(4,Math.round(2.6-st*7+licht*2+k*1.4)))];else c=GRAS[Math.max(0,Math.min(5,Math.round(1.6+n*2.2+m*1.3+licht*2+(k-.5)*1.3-(st>.92?1.6:0))))];R(g,x,y,2,Math.min(2,e-y),c)}
  if(hs(x*5.1)>.35)R(g,x,a-2-(hs(x)*3|0),1,4,hs(x*3)>.5?'#7a8a3c':'#4f6a2c')}}}
var BUSCH=[[186,170,11],[214,142,8],[160,262,9],[178,268,12],[236,262,10],[238,284,8],[442,254,10],[466,250,7],[404,120,7],[300,108,9],[150,248,7]];
function busch(g,x,y,r,s){oval(g,x+1,y+1,r+1,r*.8+1,'#26361a');oval(g,x,y,r,r*.8,'#4a612c');for(var i=0;i<r*5;i++){var a=hs(i+s)*TAU,q=Math.sqrt(hs(i*3+s))*r*.95,px=Math.cos(a)*q,py=Math.sin(a)*q*.8;R(g,x+px,y+py,2,1,px+py<0?(hs(i*7)>.5?'#86993f':'#6f8a42'):'#3a4f24')}if(s%2)for(i=0;i<5;i++)R(g,x+(hs(i*9+s)-.5)*r*1.5,y+(hs(i*4+s)-.6)*r,2,2,'#e9e2d2')}
function brocken(g,x,y,w,h,s){R(g,x-1,y-1,w+2,h+2,'#3a3328');R(g,x,y,w,h,FELS[2]);R(g,x,y,w,2,FELS[4]);R(g,x,y,2,h,FELS[3]);R(g,x+w-2,y+2,2,h-2,FELS[0]);R(g,x+2,y+h-2,w-2,2,FELS[0]);for(var i=0;i<3;i++)R(g,x+3+hs(i+s)*(w-7),y+3+hs(i*3+s)*(h-6),4,1,FELS[1]);R(g,x+hs(s)*w*.6,y-1,5,2,'#6f8a42')}
function schaedel(g,x,y,f){R(g,x-5*f,y-9*f,10*f,8*f,O);R(g,x-4*f,y-8*f,8*f,6*f,'#d9cfb4');R(g,x-4*f,y-8*f,8*f,f,'#f4ecd6');R(g,x-2*f,y-3*f,5*f,3*f,'#c4b894');R(g,x-3*f,y-6*f,2*f,2*f,'#1a120c');R(g,x+f,y-6*f,2*f,2*f,'#1a120c');R(g,x-f,y-2*f,f,2*f,'#1a120c');R(g,x+f,y-2*f,f,2*f,'#1a120c')}
function knochen(g,x,y,l){R(g,x-2,y-2,l+4,5,O);R(g,x,y,l,2,'#d9cfb4');R(g,x-1,y-1,2,4,'#f4ecd6');R(g,x+l-1,y-1,2,4,'#c4b894')}
function baum(g){var i;      // toter Baum auf dem Kamm, Rastplatz der Krähe
 for(i=0;i<52;i++){var w=7-i*.09,x=448+Math.sin(i*.09)*3;R(g,x-1,172-i,w+2,1,O);R(g,x,172-i,w,1,hs(i*3)>.7?'#4a3a2c':'#64523f');R(g,x,172-i,1,1,'#8f7a60')}
 [[450,140,428,122],[428,122,420,124],[436,128,432,112],[452,132,472,116],[472,116,478,118],[464,122,466,106],[450,122,446,104],[449,112,455,102]].forEach(function(p,j){linie(g,p[0]-1,p[1]-1,p[2]-1,p[3]-1,O,j<4&&!(j&1)?5:3)});
 [[450,140,428,122],[428,122,420,124],[436,128,432,112],[452,132,472,116],[472,116,478,118],[464,122,466,106],[450,122,446,104],[449,112,455,102]].forEach(function(p,j){linie(g,p[0],p[1],p[2],p[3],'#6b5845',j<4&&!(j&1)?3:1)});R(g,442,170,20,3,'#4a4234')}
// Buchstaben auf Stelzen wie am Berg einer Filmstadt, nur für Tote. an = nachts beleuchtet; dann fällt das zweite N aus: Rest In Peace
var LX=[];
function buchstabe(g,c,x,y,f,an,aus,s){var b=kleinB(c)*f,o=an?(aus?'#4a4a50':'#dff4ff'):'#f4efe2';if(!an){for(var i=1;i<b-1;i+=Math.max(3,b-4)){R(g,x+i,y+5*f,2,9+hs(s+i)*4,O);R(g,x+i,y+5*f,1,8,'#7d5834')}g.save();g.translate(x+1,y+1);g.scale(f,f);klein(g,c,0,0,'#2e271c','left');g.restore();g.save();g.translate(x-1,y);g.scale(f,f);klein(g,c,0,0,'#2e271c','left');g.restore()}
 g.save();g.translate(x,y);g.scale(f,f);klein(g,c,0,0,o,'left');g.restore();if(!an&&hs(s*7)>.4)R(g,x+hs(s)*(b-2),y+3*f,2,2,'#b0502c')}
function hotel(g,H,an){var A=H.t('hotel1'),B=H.t('hotel2'),x=156,i;for(i=0;i<A.length;i++){if(A[i]!==' ')buchstabe(g,A[i],x,197+(hs(i*3)*3|0),2,an,i===A.length-1,i+2);x+=(kleinB(A[i])+1)*2+1}x=151;for(i=0;i<B.length;i++){buchstabe(g,B[i],x,217+(i===B.length-1?3:hs(i*5)*2|0),3,an,false,i+20);x+=(kleinB(B[i])+1)*3+1}}
function pfosten(g,x,y0,y1){R(g,x-1,y0,5,y1-y0,O);R(g,x,y0,3,y1-y0,'#7d5834');R(g,x,y0,1,y1-y0,'#a87c4c')}

// ══════ Vorn: Tempel ══════
function saeule(g,x,w,s){var y,h=PL-HA;R(g,x-1,HA,w+2,h,'#4a4234');for(var i=0;i<w;i++){var u=i/(w-1),c=shade(MAR,(1.06-.42*u*u)*(i%3===2?.84:1));R(g,x+i,HA+8,1,h-14,c)}for(i=0;i<7;i++)R(g,x+1+hs(s+i)*(w-4),HA+12+hs(s+i*3)*(h-24),2+hs(i)*3,1,'#b4aa94');
 R(g,x-3,HA,w+6,9,'#4a4234');R(g,x-2,HA+1,w+4,3,'#fbf6e8');R(g,x-2,HA+4,w+4,1,'#a89e8a');oval(g,x,HA+6,2,2,GOLD);oval(g,x+w-1,HA+6,2,2,GOLD);R(g,x+2,HA+5,w-4,3,shade(MAR,.9));R(g,x-3,PL-7,w+6,8,'#4a4234');R(g,x-2,PL-6,w+4,6,shade(MAR,.95));R(g,x-2,PL-6,w+4,1,'#fbf6e8');R(g,x-1,PL-9,w+2,2,GOLD);
 if(s%2){linie(g,x+3,318,x+w-3,328,'#d9a93a',1);linie(g,x+w-4,328,x+4,339,'#d9a93a',1)}}      // Sprünge mit Gold geflickt
function gy(x){return GB+3-(112-Math.abs(x-CX))}      // Dachschräge
function kachel(g,x,s){var y=gy(x)-4,k=hs(s*3.3),c=shade(VIOL,(x<CX?1.12:.86)*(.86+.3*k));if(k<.05)return;var l=13+(hs(s)*4|0);R(g,x-1,y-1,8,l+3,'#1e1430');R(g,x,y,6,l,c);R(g,x,y,6,1,shade(c,1.45));R(g,x+5,y+1,1,l-1,shade(c,.7));if(k>.72)R(g,x+1,y+4,3,3,GOLD);if(k<.3)R(g,x+2,y+2,2,5,shade(c,1.25))}
function dach(a,b){return function(g){for(var i=a;i<b;i++){var x=CX-116+i*6;kachel(g,x,i);kachel(g,2*CX-x-6,i+50)}}}
function nische(g){oval(g,CX,UY,UR,UR,'#1b1c3a');oval(g,CX,UY+3,UR-4,UR-6,'#232650');for(var i=0;i<26;i++){var a=hs(i*3)*TAU,q=20+hs(i*5)*27;R(g,CX+Math.cos(a)*q,UY+Math.sin(a)*q,1,1,i%4?'#8f93c8':GOLDH)}}
function ringTeil(a,e){return function(g){for(var y=a;y<e;y++)for(var x=-57,x0=x,f=null;x<=58;x++){var d=x*x+y*y,q=Math.sqrt(d),c=x>57||d<=UR*UR+UR||d>57*57?null:q<52.2||q>56?'#4a3412':q<53.4?GOLDH:x+y<0?GOLD:'#a87a24';if(c!==f){if(f)R(g,CX+x0,UY+y,x-x0,1,f);f=c;x0=x}}}}
function ringNaegel(g){var i,a; for(i=0;i<12;i++){a=i*TAU/12;oval(g,CX+Math.cos(a)*54,UY+Math.sin(a)*54,2,2,O);R(g,CX+Math.cos(a)*54-1,UY+Math.sin(a)*54-1,2,2,'#f4ecd6')}}
var VORN=[];for(var hx=M.x;hx<M.x+M.w;hx+=8)VORN.push(huegel(hx,Math.min(hx+8,M.x+M.w)));
VORN.push(
 function(g){BUSCH.forEach(function(b,i){busch(g,b[0],b[1],b[2],i+3)})},
 function(g){[[250,112,20,11],[196,186,14,8],[370,104,16,9],[418,150,15,10],[146,276,16,9],[440,180,13,9],[222,118,12,8],[474,268,12,8]].forEach(function(b,i){brocken(g,b[0],b[1],b[2],b[3],i)});schaedel(g,276,146,1);knochen(g,255,150,9);knochen(g,176,242,8);schaedel(g,422,194,1);knochen(g,392,112,10);R(g,204,152,8,14,O);R(g,205,153,6,12,'#a8623c');R(g,205,153,2,12,'#d08a5c');R(g,203,150,10,4,O);R(g,204,151,8,2,'#c87a4e')},
 baum,
 function(g,H){hotel(g,H,false)},
 function(g,H){var L=T(H,'spa'),w=breite(L)+7;pfosten(g,452,208,222);pfosten(g,466,208,222);holzschild(g,478-w,195,w,15,L,'#f5e3b4',21);
  L=T(H,'seite');w=breite(L)+7;pfosten(g,438,280,302);pfosten(g,478,280,302);holzschild(g,460-w/2,264,w,21,L,'#f5e3b4',23);R(g,457,286,7,9,O);R(g,453,294,15,2,O);R(g,458,286,5,9,'#c23a2c');[13,9,5,1].forEach(function(b,i){R(g,460.5-b/2-1,295+i*2,b+2,2,O);R(g,460.5-b/2,294+i*2,b,2,'#c23a2c')});      // Pfeil zeigt auf das offene Grab
  pfosten(g,196,292,306);pfosten(g,234,292,306)},
 // Plattform mit Messingtafel
 function(g,H){var i,x;R(g,246,PL-1,184,19,'#4a4234');R(g,247,PL,182,18,'#bdb4a0');R(g,247,PL,182,3,'#fbf6e8');R(g,247,PL+9,182,1,'#7e7666');R(g,247,PL+10,182,1,'#efe8d8');for(i=0;i<13;i++){x=252+i*14;R(g,x+(i&1)*5,PL+3+(i&1)*8,1,6,'#8e8574')}R(g,247,PL+15,182,3,'#8e8574');for(i=0;i<16;i++)R(g,250+hs(i)*172,PL+4+hs(i*3)*10,3,1,'#a39a86');
  for(i=0;i<18;i++)R(g,CX-15,PL+i,30,1,i===0?'#d0484a':i<3?'#bb3336':i>7&&i<10?'#6d1418':shade(ROT,.8+.1*hs(i)));R(g,CX-13,PL,1,18,GOLD);R(g,CX+12,PL,1,18,GOLD);
  var L=T(H,'raus');R(g,355,PL+3,42,14,O);R(g,356,PL+4,40,12,GOLD);R(g,356,PL+4,40,1,GOLDH);zeilen(g,L,376,PL+5,'#3a240c','#8e1d16')},
 function(g){saeule(g,249,12,2);saeule(g,263,11,5)},function(g){saeule(g,402,11,7);saeule(g,415,12,4)},
 // Gebälk: Name in Gold auf dunklem Grund
 function(g,H){var i;R(g,230,GB-1,216,29,'#4a4234');R(g,231,GB,214,27,MAR);R(g,231,GB,214,2,'#fffaf0');R(g,231,GB+24,214,3,'#a89e8a');for(i=0;i<27;i++)R(g,233+i*8,GB+22,4,2,'#c4baa4');for(i=0;i<40;i++)R(g,233+hs(i)*208,GB+4+hs(i*3)*17,3+hs(i*5)*5,1,i&1?'#d2c9b4':'#f6f0e2');
  R(g,270,GB+3,136,19,O);R(g,271,GB+4,134,17,'#3a1420');R(g,271,GB+4,134,1,GOLD);R(g,271,GB+20,134,1,GOLD);gross(g,H.t('name'),CX+1,GB+7,2,'#1a080c');gross(g,H.t('name'),CX,GB+6,2,GOLDH);
  [[251,GB+17],[425,GB+17]].forEach(function(p){schaedel(g,p[0],p[1],1);linie(g,p[0]-9,p[1]-1,p[0]-6,p[1]-3,'#b8923c',1);linie(g,p[0]+8,p[1]-1,p[0]+5,p[1]-3,'#b8923c',1)})},
 // Giebelfeld
 function(g){for(var x=232;x<444;x++){var y=Math.max(gy(x)+4,120);if(y<GB)R(g,x,y,1,GB-y,'#cfc6b2')}for(var r=0;r<14;r++)for(x=232;x<444;x+=18){var yy=GB-8-r*8,xx=x+(r&1)*9;if(yy>gy(xx)+8&&yy>gy(xx+16)+8)R(g,xx,yy,16,1,'#a89e8a'),R(g,xx,yy+1,16,1,'#e6dfcd'),R(g,xx,yy,1,7,'#b4aa94')}},
 function(g,H){[['zeit1',274],['zeit2',402]].forEach(function(e){gross(g,H.t(e[0]),e[1]+1,GB-13,2,'#fbf6e8');gross(g,H.t(e[0]),e[1],GB-14,2,'#7a5a1c')})},
 dach(0,5),dach(5,10),dach(10,15),dach(15,20),nische,ringTeil(-57,-30),ringTeil(-30,0),ringTeil(0,30),ringTeil(30,58),ringNaegel,
 function(g){var i;      // Akroterien: goldener Schädel links, umgekippte Urne rechts, oben die Krone des Hauses
  schaedel(g,231,GB-2,1.5);R(g,225,GB-2,13,3,O);R(g,226,GB-2,11,2,GOLD);
  R(g,438,GB-14,12,10,O);oval(g,443,GB-9,5,4,'#a8623c');R(g,439,GB-11,8,1,'#d99a6a');R(g,448,GB-13,4,8,O);R(g,449,GB-12,2,6,'#c87a4e');R(g,436,GB-5,14,4,O);R(g,437,GB-4,12,2,GOLD);
  R(g,CX-9,UY-64,19,9,O);R(g,CX-8,UY-60,17,4,GOLD);R(g,CX-8,UY-60,17,1,GOLDH);for(i=0;i<5;i++){R(g,CX-9+i*4,UY-67+(i&1)*2,3,8,O);R(g,CX-8+i*4,UY-65+(i&1)*2,1,6,GOLDH)}R(g,CX,UY-58,1,1,'#c0392b')},
 function(g){for(var i=0;i<30;i++){var x=240+hs(i)*196,l=2+hs(i*3)*4;if(Math.abs(x-CX)<60)continue;R(g,x,GB+26,2,l,i%3?'#5c7a38':'#7a9a48')}},      // Moos am Gebälk
 function(g){zwischen(g);GRUND.getContext('2d').clearRect(0,0,M.w,M.h)},function(g){GRUND.getContext('2d').drawImage(g.canvas,0,0)}
);
// Der Browser malt Gesammeltes erst beim Kopieren: alle paar Schritte ein Punkt kopiert, damit nicht alles in einem Häppchen anfällt
function zwischen(g){if(!GRUND)GRUND=Z.leinwand(M.w,M.h);GRUND.getContext('2d').drawImage(g.canvas,0,0,1,1,0,0,1,1)}
for(var zi=VORN.length-6;zi>0;zi-=9)VORN.splice(zi,0,zwischen);
var GRUND=null;

// ══════ Sanduhr ══════
function hw(y){var u=Math.max(0,(Math.abs(y)-2)/33);return 2+14.5*Math.sqrt(Math.max(0,1-Math.pow(1-u,2.4)))-(u>.88?2:0)}
// s = Sand oben (1 voll … 0 leer); Mitte bei 0, 0
function sanduhr(g,s){var y,x,w,b=1-s;
 [-22,19].forEach(function(p){R(g,p-1,-37,5,74,O);R(g,p,-37,3,74,'#8a5a1e');R(g,p,-37,1,74,GOLDH);R(g,p-1,-14,5,3,GOLD);R(g,p-1,11,5,3,GOLD)});
 for(y=-35;y<=35;y++){w=Math.round(hw(y));R(g,-w-1,y,2*w+2,1,'#dff2ee');R(g,-w,y,2*w,1,y<0?'#456a80':'#3c5c74')}
 for(y=-35;y<0;y++){w=Math.round(hw(y))-1;var o=2+33*Math.pow(s,.55);if(s>0&&-y<o)for(x=-w;x<w;x++){if(-y>o-4*(1-Math.abs(x)/16)&&s<.98)continue;R(g,x,y,1,1,hs(x*3+y*7)>.75?'#f8dc8a':x<-w/3?'#eebd52':x>w/2?'#a87424':'#d9a03a')}}
 for(y=0;y<=34;y++){w=Math.round(hw(y))-1;var h=31*Math.pow(b,.62);for(x=-w;x<w;x++){if(b>.01&&35-y<h-Math.abs(x)*.5*(1-b*.5)+4*b)R(g,x,y,1,1,hs(x*3+y*7)>.75?'#f8dc8a':x<-w/3?'#eebd52':x>w/2?'#a87424':'#d9a03a')}}
 if(b>.72){al(g,Math.min(1,(b-.72)*4),function(){oval(g,-6,17,3,4,'#5a3210');oval(g,5,17,3,4,'#5a3210');R(g,-1,22,2,3,'#5a3210');R(g,-7,28,14,1,'#5a3210');for(x=-6;x<7;x+=3)R(g,x,26,1,5,'#5a3210')})}      // der Sand häuft sich zum Schädel
 for(y=-33;y<=33;y++){w=Math.round(hw(y));if(Math.abs(y)>8)R(g,-w+2,y,Math.abs(y)>14&&Math.abs(y)<28?2:1,1,'rgba(240,255,252,.75)');R(g,w-1,y,1,1,'#9cc4c0')}
 [-45,36].forEach(function(q){R(g,-26,q,52,10,O);R(g,-25,q+1,50,8,'#b8822c');R(g,-25,q+1,50,2,GOLDH);R(g,-25,q+7,50,2,'#7a5216');for(x=-20;x<21;x+=10){R(g,x-2,q+3,4,3,'#f4ecd6');R(g,x-1,q+4,1,1,O);R(g,x+1,q+4,1,1,O)}});
 R(g,-6,-4,12,8,O);R(g,-5,-3,10,6,GOLD);R(g,-5,-3,10,1,GOLDH);R(g,-1,-1,2,2,'#5a3a10')}
function uhrRuhe(g){g.save();g.translate(CX,UY);sanduhr(g,.45);g.restore()}
var UQ=[CX-52,UY-52,105,105],GQ=[CX-19,UY-36,38,72],STAND=16,LAUF=20,UMLAUF=26,WINKEL=[-9,0,12,30,50,70,90,110,130,150,168,180,191];
// Uhr eines Umlaufs → {s Stand 0…15 | -1, w Winkelbild | -1, n Sekunden nach dem Aufschlag}
var UA={t:-1,s:0,w:-1,n:9};
function lage(t){if(UA.t===t)return UA;UA.t=t;var u=(t+7)%UMLAUF;UA.n=9;UA.w=-1;UA.s=-1;if(u<LAUF)UA.s=Math.min(STAND-1,Math.floor(u/LAUF*STAND));else if(u<22)UA.s=STAND-1;else if(u<24.6){var v=u-22,a;if(v<.45)a=-9*Math.sin(v/.45*Math.PI/2);else if(v<1.35){var q=(v-.45)/.9;a=-9+200*q*q*(3-2*q)}else{var d=v-1.35;a=180+11*Math.exp(-d*3)*Math.cos(d*11);UA.n=v-1.35}
  var b=0,m=1e9;for(var i=0;i<WINKEL.length;i++){var e=Math.abs(WINKEL[i]-a);if(e<m){m=e;b=i}}UA.w=b}else{UA.s=0;UA.n=u-23.35}return UA}
function drehbild(g,roh,grad,ox,ya,ye){var a=grad*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),w=UQ[2],h=ye-ya,c=Z.leinwand(w,h),q=c.getContext('2d'),id=q.createImageData(w,h),d=id.data,s=roh.data;
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){var dx=x-52,dy=y+ya-52,u=Math.round(dx*ca+dy*sa)+28,v=Math.round(-dx*sa+dy*ca)+48;if(u<0||v<0||u>=56||v>=96)continue;var i=(v*56+u)*4,o=(y*w+x)*4;if(s[i+3]<9)continue;d[o]=s[i];d[o+1]=s[i+1];d[o+2]=s[i+2];d[o+3]=255}
 q.putImageData(id,0,0);g.drawImage(c,ox,ya);c.width=0}

// ══════ Kleine bewegte Teile (Ruhelage k = 0 steckt im festen Bild) ══════ q Rechteck, n Bilder, deckend mit GRUND dahinter
function neig(k,n,a){return Math.sin(k/n*TAU)*a}
function haengend(g,H,key,x,y,k,c,rot,s){var L=T(H,key),w=breite(L)+5,h=L.length*6+4,d=neig(k,8,2.2),i;R(g,x,y,2,2,'#1d1a17');linie(g,x,y+1,x-w/2+4+d,y+6,'#c9b98d',1);linie(g,x,y+1,x+w/2-4+d,y+6,'#c9b98d',1);var x0=Math.round(x-w/2+d),dy=neig(k,8,1);
 for(i=0;i<2;i++){var a=i?w/2:0,yy=Math.round(y+6+(i?dy:-dy)*.5);R(g,x0+a-1,yy-1,w/2+2,h+2,O)}for(i=0;i<2;i++){a=i?w/2:0;yy=Math.round(y+6+(i?dy:-dy)*.5);R(g,x0+a,yy,w/2+(i?0:1),h,c);R(g,x0+a,yy,w/2+(i?0:1),1,shade(c,1.25))}zeilen(g,L,x0+w/2,Math.round(y+8),s,rot)}
function schluessel(g,H,k){for(var i=0;i<8;i++){if(i===5&&(k===3||k===4||k===5))continue;var x=281+(i&3)*7,y=295+(i>>2)*9,d=Math.round(neig(k+i*3,8,i===6?1.6:.8));R(g,x,y,1,2,GOLDH);R(g,x-1+d,y+2,3,4,i===6?'#c23a2c':['#e9dcb6','#d9a93a','#b8bdb8'][i%3]);R(g,x+d,y+3,1,1,O)}}
function vorhang(g,H,k){for(var x=276;x<400;x++){var p=(x-276)%31,b=Math.sin(p/31*Math.PI),h=5+Math.round(b*7+Math.sin(k/6*TAU+x*.05)*1.1);var c=shade('#8e1f2c',.78+.4*Math.abs(Math.sin(x*.55+b*2)));R(g,x,HA,1,h,c);R(g,x,HA+h,1,2,(x&1)?GOLD:GOLDH);if(!((x-276)%31))R(g,x,HA,2,10,GOLD)}R(g,276,HA,124,1,O)}
function kraehe(g,H,k){var x=466,y=106,hop=k===3?-2:0,kopf=k===1||k===2?1:0;y+=hop;R(g,x-5,y-7,10,6,'#0d0c10');R(g,x-4,y-6,8,4,'#26262e');R(g,x-8,y-4,5,2,'#16161b');R(g,x+2,y-10+kopf,6,5,'#0d0c10');R(g,x+3,y-9+kopf,3,2,'#33333e');R(g,x+5,y-9+kopf,1,1,'#f4ecd6');R(g,x+8,y-8+kopf,3,1,'#8a7a5a');R(g,x-1,y-1,1,2,'#6a5a3a');R(g,x+2,y-1,1,2,'#6a5a3a');
 var d=[0,1,1,0,-1,-1][k],q=y-7+kopf;R(g,x+10,q,1,4,'#c9b98d');R(g,x+9+d,q+4,3,3,GOLD);R(g,x+10+d,q+5,1,1,O);R(g,x+10+d,q+7,1,4,GOLD);R(g,x+11+d,q+9,1,2,GOLD)}
function rolle(g,H,k){var b=[0,2,5,9,5,2][k],y=446-b,i;R(g,CX-14,432,28,Math.max(1,y-432),ROT);R(g,CX-12,432,1,Math.max(1,y-432),GOLD);R(g,CX+11,432,1,Math.max(1,y-432),GOLD);if(!b){for(i=0;i<14;i++)R(g,CX-14+i*2,446,1,2,GOLD);return}var r=2+b*.35;al(g,.35,function(){R(g,CX-15,y+r,31,3,'#1d160c')});R(g,CX-16,y-r-1,32,2*r+2,O);R(g,CX-15,y-r,30,2*r,'#7d1a1e');R(g,CX-15,y-r,30,1,'#c84446');for(i=0;i<2;i++){oval(g,i?CX+14:CX-15,y,1,r-1,'#c9b57e');R(g,i?CX+14:CX-15,y,1,1,O)}}
function pend(n,f,ph){return function(t){return Math.floor(t*f+ph)%n}}
var KLEIN=[
 {id:'preis',q:[242,284,36,42],n:8,fps:4,rang:3,male:function(g,H,k){haengend(g,H,'preis',260,287,k,'#e9dcb6','#9a2a1c','#3a2818')},folge:pend(8,3,2)},
 {id:'stoer',q:[395,284,40,42],n:8,fps:5,rang:1,male:function(g,H,k){haengend(g,H,'stoer',415,287,k,'#2f6b57',GOLDH,'#f4efe0')},folge:pend(8,4,5)},
 {id:'schluessel',q:[278,291,28,21],n:8,fps:5,rang:3,male:schluessel,folge:function(t){var u=t%13;return u<9?[0,1,0,7][Math.floor(t*3)%4]:Math.min(7,Math.floor((u-9)*2))}},
 {id:'vorhang',q:[275,262,126,16],n:6,fps:5,rang:4,male:function(g,H,k){vorhang(g,H,k);if(H)holzschild(g,CX-22,275,44,14,T(H,'eingang'),'#f0dca6',3)},folge:pend(6,3.4,1)},
 {id:'kraehe',q:[456,92,24,28],n:6,fps:6,rang:1,male:kraehe,folge:function(t){var u=t%7.3;return u<3?0:u<3.4?1:u<4?2:u<5.6?0:u<5.8?3:u<6.6?[4,5,4,0][Math.floor((u-5.8)*5)%4]:0}},
 {id:'teppich',eigen:1,q:[CX-17,431,35,22],fy:387.5,n:6,fps:9,rang:1,male:rolle,folge:function(t){var u=t%10.5;return u<6?0:u<6.9?Math.min(3,1+Math.floor((u-6)*3.4)):u<8.8?(Math.floor(t*2)&1?3:2):u<9.3?[4,5,0,5,0][Math.min(4,Math.floor((u-8.8)*10))]:0}}
];
KLEIN.forEach(function(k){if(!k.eigen)VORN.push(function(g,H){k.male(g,H,0)})});
VORN.push(uhrRuhe,function(g,H){liste(g,288,341,23,46,H.t('liste'),4)},function(g,H){tafel(g,H,false,1)});

// Zähltafel: Zahl der Gefallenen, zwischendurch der Nächste
var ZQ=[188,262,58,34];
function tafel(g,H,zahl,auf){brett(g,190,264,54,30,'#4a2e1c',33);R(g,192,266,50,26,'#1f2a26');klein(g,H.t('dran'),217,268,'#e8dcc0');var L=zahl===0?T(H,'niemand'):zahl===false?T(H,'naechster'):[String(zahl)];
 if(auf<1){R(g,194,282,46,Math.max(1,Math.round(14*auf)-6),GOLD);return}R(g,194,276,46,14,O);R(g,195,277,44,12,'#e9dcb6');R(g,195,283,44,1,'#c4b48a');if(zahl)gross(g,L[0],217,278,2,'#9a2a1c');else zeilen(g,L,217,L.length>1?278:281,'#3a2818','#9a2a1c')}
var ZAHL=0,frageT=-99,frageLauf=false,TOTER=null;
function kern(){var S=root.AT3SPIEL;try{return S&&S.kern?S.kern():null}catch(e){return null}}
function zahlHolen(t){if(frageLauf||t-frageT<20&&t>=frageT)return;frageT=t;var k=kern();if(!k||!k.leute){var U=root.L4TOTE;ZAHL=U&&U.zahl?U.zahl():1;return}frageLauf=true;
 k.leute({frage:'toten',nr:0}).then(function(a){var z=a&&a.toten;frageLauf=false;if(z)ZAHL=z.zahl|0},function(){frageLauf=false})}

// ══════ Der Geist ══════ erst holen, wenn man ihn sehen kann; bis dahin (oder ohne Kampfkern) bleibt die Treppe leer
var GEIST=null,geistLauf=0,AN=null;
function skript(url,da){return new Promise(function(ok,no){if(da())return ok();var s=D.createElement('script'),b=(BASIS||'')+'../'+url+(V?'?v='+V:'');s.src=b;s.onload=ok;s.onerror=function(){no(new Error(url))};D.head.appendChild(s)})}
var SK=D&&D.currentScript&&D.currentScript.src||'',BASIS=SK.replace(/[^/?#]*([?#].*)?$/,''),V=(SK.match(/[?&]v=([^&#]+)/)||[])[1]||'';
function anschluss(){if(AN)return AN;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);return AN=A?A().then(function(k){return{k:k,b:''}}):skript('kampfanschluss.js',function(){return root.AT3Kampf}).then(function(){return{k:root.AT3Kampf,b:BASIS+'../'}})}
function werIst(){var k=kern();if(!k||!k.leute)return Promise.resolve(null);
 return k.leute({frage:'toten',nr:0}).then(function(a){var n=a&&a.toten?a.toten.zahl|0:0;return n?Promise.all([k.leute({frage:'toten',ab:n-1,n:1}),skript('totenbuch.js',function(){return root.AT3TOTENBUCH})]).then(function(r){var L=r[0]&&r[0].toten&&r[0].toten.L;return L&&L[0]||null}):null})}
function geistHolen(H){geistLauf=1;werIst().catch(function(){return null}).then(function(e){var w={id:'gb1',art:'geist',look:null,saat:902,zeug:['gladius','roundshield',['helm','leftshoulder','rightshoulder','leftarm']]},B=root.AT3TOTENBUCH;      // 902 = der Tote des Mustergrabs
  if(e){w={id:'gb1',art:'geist',look:null,saat:e.saat,zeug:e.zeug};if(e.a&&e.a.v){var f=B&&B.figur(e);if(f)w.g=f}else w.look=e.a||null}TOTER=e?e.n||'':'';
  return anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:'geisterbild',nr:nr,wunsch:{gs:[w]}})})})})
 }).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(!b)throw new Error(r&&r.fehler||'kein Bild');H.bau(function(){var n=b.n||1,c=H.blatt(b.cw*n,b.ch),g=c.getContext('2d');g.drawImage(b.bild,0,0,b.cw*n,b.ch,0,0,b.cw*n,b.ch);if(b.bild.close)b.bild.close();GEIST={c:c,w:b.cw,h:b.ch,ax:b.ax,ay:b.ay,n:n}})}).catch(function(x){geistLauf=2;if(root.console)console.warn('GB1 ghost:',x&&x.message||x)})}
var GZ=17;function geistUhr(t){return(t+1)%GZ}
var GQR=[296,276,86,92];
function stock(g,x,y){      // Krückstock wie im Varieté: Schaft links neben dem Gast, der Haken greift um den Hals
 for(var k=0;k<2;k++){g.fillStyle=k?'#b9783a':O;var d=k?0:1;g.fillRect(x-12-d,y-4,3+2*d,Math.max(1,BO.u+3-y));for(var i=0;i<=16;i++){var a=Math.PI*(1+i/16*1.25);g.fillRect(Math.round(x-1+Math.cos(a)*10)-1-d,Math.round(y-4+Math.sin(a)*9)-1-d,3+2*d,3+2*d)}}g.fillStyle='#e8b878';g.fillRect(x-12,y-4,1,Math.max(1,BO.u+3-y))}
function geistMalen(g,t,nacht){if(!GEIST)return;var u=geistUhr(t),b=GEIST,fuss=354,dx=0,dy=0,links=false,st=-1;if(u<4.5)return;
 if(u<6.3){var v=(u-4.5)/1.8;dy=62*(1-v)*(1-v)}else if(u<11.6){v=u-6.3;dx=Math.round(Math.sin(v*1.18)*13);links=Math.cos(v*1.18)<0;dy=Math.sin(v*3)*1.6-3;if(u>10.6){st=Math.min(1,(u-10.6)/.7);dx*=1-st}}else if(u<12){v=(u-11.6)/.4;dy=-4*Math.sin(Math.min(1,v*3)*Math.PI)+66*v*v;st=1}else if(u<14){v=u-12;for(var i=0;i<6;i++){g.globalAlpha=Math.max(0,.7-v*.36);g.fillStyle=i&1?'#c4e4ff':'#8cb4e8';g.fillRect(Math.round(CX+(hs(i)-.5)*(18+v*16)),Math.round(344-hs(i*3)*8-v*(8+i*2)),3-(v>1?1:0),2)}g.globalAlpha=1;return}else return;
 g.save();g.beginPath();g.rect(GQR[0],GQR[1],GQR[2],fuss-GQR[1]);g.clip();var x=CX+Math.round(dx),y=Math.round(fuss+dy),f=Math.floor(t*5)%b.n,kopf=y-b.ay+20;
 g.save();if(links){g.translate(2*x,0);g.scale(-1,1)}g.drawImage(b.c,f*b.w,0,b.w,b.h,x-b.ax,y-b.ay,b.w,b.h);g.restore();if(st>=0)stock(g,x,Math.round(kopf+(1-st)*52));g.restore()}

// ══════ Anmelden ══════
function tempo(id,f){for(var L=G0.teile(),i=0;i<L.length;i++)if(L[i].id==='gb1-'+id){L[i].fps=f;if(L[i].zu===2)L[i].l.fps=f;return}}
function leben(H){var roh=null,dreh=H.blatt(UQ[2]*WINKEL.length,UQ[3]),glas=H.blatt(GQ[2]*STAND,GQ[3]);
 function kasten(c,q,k,f){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);f(g);g.restore()}
 function hinter(g){g.drawImage(GRUND,M.x,M.y)}
 var rc=null;H.bau(function(){rc=Z.leinwand(56,96);var g=rc.getContext('2d',{willReadFrequently:true});g.translate(28,48);sanduhr(g,0)});H.bau(function(){var c=rc,g=c.getContext('2d');roh=g.getImageData(0,0,56,96);c.width=0});
 WINKEL.forEach(function(a,k){H.bau(function(){kasten(dreh,UQ,k,nische)});[0,35,70].forEach(function(y){H.bau(function(){drehbild(dreh.getContext('2d'),roh,a,k*UQ[2],y,y+35);if(k===WINKEL.length-1&&y===70)roh=null})})});
 for(var s=0;s<STAND;s++)(function(k){H.bau(function(){kasten(glas,GQ,k,nische)});H.bau(function(){kasten(glas,GQ,k,function(g){g.translate(CX,UY);sanduhr(g,1-k/(STAND-1))})})})(s);
 var schnell=0;
 H.teil({id:'sanduhr',gross:true,rang:0,rect:{x:UQ[0],y:UQ[1],w:UQ[2],h:UQ[3]},fps:4,male:function(g,t){var a=lage(t),u=(t+7)%UMLAUF,f=u>21.8&&u<24.7?24:4;if(f!==schnell){schnell=f;tempo('sanduhr',f)}
  if(a.w>=0){g.drawImage(dreh,a.w*UQ[2],0,UQ[2],UQ[3],UQ[0],UQ[1],UQ[2],UQ[3]);return}
  if(a.s===0||a.s===STAND-1){var k=a.s?1:11;g.drawImage(dreh,k*UQ[2],0,UQ[2],UQ[3],UQ[0],UQ[1],UQ[2],UQ[3]);if(a.s)return}
  g.drawImage(glas,a.s*GQ[2],0,GQ[2],GQ[3],GQ[0],GQ[1],GQ[2],GQ[3]);
  var tief=UY+35-31*Math.pow(a.s/(STAND-1),.62)-3*a.s/(STAND-1);if(tief>UY+5){g.fillStyle='#f3cf70';g.fillRect(CX-1,UY+4,1,tief-UY-4);g.fillStyle='#d9a03a';for(var i=(Math.floor(t*8)%3);i<tief-UY-5;i+=3)g.fillRect(CX,UY+4+i,1,1)}}});
 KLEIN.forEach(function(K){var q=K.q,c=H.blatt(q[2]*K.n,q[3]);for(var k=0;k<K.n;k++)(function(k){H.bau(function(){kasten(c,q,k,function(g){if(!K.eigen)hinter(g);K.male(g,H,k)})})})(k);
  H.teil({id:K.id,rang:K.rang,fps:K.fps,fy:K.fy,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){g.drawImage(c,K.folge(t)*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3])}})});
 // Zähltafel
 var zc=H.blatt(ZQ[2]*4,ZQ[3]),zz=null;function zahlBild(){zz=ZAHL;[[ZAHL,1],[ZAHL,.7],[false,.7],[false,1]].forEach(function(e,k){zc.getContext('2d').clearRect(k*ZQ[2],0,ZQ[2],ZQ[3]);kasten(zc,ZQ,k,function(g){tafel(g,H,e[0],e[1])})})}
 H.bau(zahlBild);
 H.teil({id:'zahl',rang:1,fps:6,rect:{x:ZQ[0],y:ZQ[1],w:ZQ[2],h:ZQ[3]},male:function(g,t){zahlHolen(t);if(zz!==ZAHL)zahlBild();var u=t%12,k=u<8.6?0:u<8.8?1:u<8.95?2:u<11.7?3:u<11.85?2:1;g.drawImage(zc,k*ZQ[2],0,ZQ[2],ZQ[3],ZQ[0],ZQ[1],ZQ[2],ZQ[3])}});
 // Klingel läutet ohne Hand, Feder schreibt den Nächsten ein
 H.teil({id:'klingel',rang:2,fps:8,rect:{x:275,y:324,w:17,h:12},male:function(g,t){var u=geistUhr(t);if(!(u>3.4&&u<4.4||u>12.1&&u<12.9))return;var k=Math.floor(t*8)&1;g.fillStyle=GOLDH;g.fillRect(283,k?328:327,1,2);g.fillRect(k?277:276,329,2,1);g.fillRect(k?288:289,329,2,1);g.fillRect(k?279:278,325,1,2);g.fillRect(k?287:288,325,1,2)}});
 H.teil({id:'feder',rang:2,fps:7,rect:{x:288,y:326,w:35,h:54},male:function(g,t){var u=t%15,z=Math.floor(u/3),v=(u%3)/3,y=356+z*4,x=291+Math.min(1,v*1.25)*12;if(v>.8)y-=2;y+=(Math.floor(t*7)&1);g.fillStyle=O;for(var i=0;i<11;i++)g.fillRect(Math.round(x+i*.8),y-1-i*2,3,3);g.fillStyle='#f4efe2';for(i=2;i<11;i++)g.fillRect(Math.round(x+i*.8)+1,y-1-i*2,2,2);g.fillStyle='#8c7448';g.fillRect(Math.round(x),y,1,1)}});
 // Kerzen und Fackeln; nachts Geisterlicht aus der Tiefe
 var licht=null;H.bau(function(){licht=H.blatt(BO.w,BO.u-BO.o);var g=licht.getContext('2d');for(var y=6;y<BO.u-BO.o;y++){var d=y<BO.r?(BO.r-y)/BO.r:0,w=Math.round(BO.r*Math.sqrt(1-d*d));R(g,BO.r-w,y,2*w,1,'rgba(110,190,255,'+(.62*Math.exp(-Math.pow((y-24)/21,2))).toFixed(3)+')')}});
 H.teil({id:'kerzen',rang:1,fps:7,rect:{x:300,y:280,w:78,h:74},male:function(g,t){var i,s,n=H.nacht();if(n&&licht){g.globalAlpha=.7+.3*Math.sin(t*1.7);g.drawImage(licht,BO.x,BO.o);g.globalAlpha=1}
  for(i=0;i<4;i++)for(s=-1;s<2;s+=2){var x=CX+s*(23-i*3)-(s<0?1:0),y=[345,332,320,310][i]-7+i,k=hs(Math.floor(t*7)*3.1+i*5+s);g.fillStyle=n?'#a8dcff':'#ffb83c';g.fillRect(x,y-(k>.5?4:3),2,3);g.fillStyle=n?'#f0fbff':'#fff3bc';g.fillRect(x+(k>.7?1:0),y-2,1,2)}
  for(s=0;s<2;s++){x=s?368:309;k=hs(Math.floor(t*7)*2.3+s*9);g.fillStyle='#f0962e';g.fillRect(x-2,294,5,5);g.fillStyle='#ffd25a';g.fillRect(x-1+(k>.66?1:k<.33?-1:0),289+(k*3|0),3,8);g.fillStyle='#fff6d0';g.fillRect(x,295,1,3)}}});
 H.teil({id:'geist',rang:0,fps:16,rect:{x:GQR[0],y:GQR[1],w:GQR[2],h:GQR[3]},male:function(g,t){if(!geistLauf)geistHolen(H);geistMalen(g,t)}});
 // Aufschlag der Sanduhr: Staub rieselt vom Giebel
 H.teil({id:'staub',rang:3,fps:12,rect:{x:276,y:224,w:124,h:50},male:function(g,t){var n=lage(t).n;if(n>1.6||n<0)return;g.globalAlpha=Math.max(0,.95-n*.55);for(var i=0;i<20;i++){var y=226+hs(i*3)*6+n*n*(20+hs(i)*20);if(y>271)continue;g.fillStyle=i%3?'#f4ecd6':'#b8aa8a';g.fillRect(Math.round(280+hs(i*7)*116),Math.round(y),i&1?2:1,2)}g.globalAlpha=1}});
 // Asche rinnt aus der Urne
 H.teil({id:'asche',rang:4,fps:6,rect:{x:447,y:228,w:8,h:36},male:function(g,t){for(var i=0;i<5;i++){var v=(t*.9+i*.2)%1;g.globalAlpha=1-v*.7;g.fillStyle=i&1?'#d8d2c4':'#9c958a';g.fillRect(Math.round(451+Math.sin(i*4+v*3)*1.5),Math.round(229+v*v*32),1,2)}g.globalAlpha=1}});
 // Dampf aus dem Rohr der Küche
 var dc=null,DN=10;H.bau(function(){dc=H.blatt(24*DN,36)});for(var dk=0;dk<DN;dk++)(function(k){H.bau(function(){kasten(dc,[0,0,24,36],k,function(g){for(var i=0;i<4;i++){var p=(k/DN+i)/4,r=1.6+p*4;g.globalAlpha=.75*(1-p);oval(g,9+Math.sin(p*7)*3*p+p*5,33-p*28,r,r,'#a9b7c4');oval(g,8+Math.sin(p*7)*3*p+p*5,32-p*28,r*.5,r*.5,'#e6eef4');if(i===3){g.fillStyle='#4a5a6a';g.fillRect(12,10,1,1);g.fillRect(15,10,1,1)}}g.globalAlpha=1})})})(dk);
 H.teil({id:'dampf',rang:3,fps:6,rect:{x:199,y:114,w:24,h:36},male:function(g,t){if(dc)g.drawImage(dc,Math.floor(t*6)%DN*24,0,24,36,199,114,24,36)}});
 // Nacht: Leuchtschrift und Irrlichter über den Gräbern
 var LQ=[158,192,78,44],lc=null;H.bau(function(){lc=H.blatt(LQ[2],LQ[3]);kasten(lc,LQ,0,function(g){hotel(g,H,true)})});
 H.teil({id:'schrift',rang:1,fps:5,rect:{x:LQ[0],y:LQ[1],w:LQ[2],h:LQ[3]},male:function(g,t){if(!H.nacht()||!lc)return;var k=hs(Math.floor(t*5));g.globalAlpha=k>.93?.35:.92;g.drawImage(lc,LQ[0],LQ[1]);g.globalAlpha=1}});
 H.teil({id:'irrlicht',rang:2,fps:8,rect:{x:136,y:290,w:106,h:92},male:function(g,t){if(!H.nacht())return;for(var i=0;i<4;i++){var x=Math.round(188+Math.sin(t*(.31+i*.07)+i*2.1)*46),y=Math.round(338+Math.sin(t*(.47+i*.05)+i*1.3)*36);g.globalAlpha=.28;g.fillStyle='#6fb8ff';g.fillRect(x-3,y-4,7,8);g.globalAlpha=.95;g.fillStyle='#bfe6ff';g.fillRect(x-1,y-2,3,4);g.fillStyle='#fff';g.fillRect(x,y,1,2)}g.globalAlpha=1}});
 H.bau(function(){GRUND.width=0;GRUND=null})}

// Teppich auf den Marmorstufen: flach im Boden, mit der Umrisslinie des letzten Gasts, der die Stufe nicht sah
var STUFE=386;
function teppichBoden(g){for(var s=0;s<5;s++){var y=STUFE+s*9,h=s===4?10:9;laeufer(g,CX-14,y,28,h,s*3);R(g,CX-14,y,28,2,'#cf4a4a');R(g,CX-14,y+7,28,2,'#6d1418');R(g,CX-12,y,1,h,GOLD);R(g,CX+11,y,1,h,GOLD);R(g,CX-16,y+6,3,2,O);R(g,CX+13,y+6,3,2,O);R(g,CX-16,y+6,2,1,GOLDH);R(g,CX+14,y+6,2,1,GOLDH)}
 var P=[[0,-19],[3,-17],[3,-13],[6,-11],[10,-15],[11,-13],[6,-6],[4,2],[8,12],[5,13],[1,4],[-3,8],[-8,9],[-8,6],[-3,1],[-4,-6],[-9,-3],[-10,-6],[-4,-11],[-3,-13],[-3,-17],[0,-19]];for(var i=0;i<P.length-1;i++)linie(g,CX+P[i][0]*.95,414+P[i][1],CX+P[i+1][0]*.95,414+P[i+1][1],'#f4efe2',1)}

var da=G0.melde({id:'hall-of-dead',masse:M,raum:RAUM,vorn:VORN,leben:leben,
 bilder:function(){return[{id:'teppich-stufen',x:CX-17,y:STUFE,w:34,h:47,ebene:'boden',male:teppichBoden}]},
 schilder:['name','hotel1','hotel2','zeit1','zeit2','eingang','empfang','klingel','plan','opferstock','teppich','raus','spa','seite','dran','naechster','niemand','preis','stoer','liste']});
if(da)root.L4GB1={liste:liste,laeufer:laeufer,klein:klein,t:function(k){var d=G0.haus('hall-of-dead');return d&&d.tx&&d.tx[k]||''},zahl:function(){return ZAHL},lage:function(t){UA.t=-1;var a=lage(t);return{s:a.s,w:a.w,n:a.n}},geist:function(){return{da:!!GEIST,lauf:geistLauf,wer:TOTER}}};
})(typeof self!=='undefined'?self:this);
