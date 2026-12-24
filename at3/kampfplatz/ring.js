// WAS DIE DATEI TUT: Kampfplatz „Blood Ring“ (KP4, KAMPFPLATZ_FAHRPLAN.md): das Haus für Stammgäste. Hohes Oval mit rotem Ziegelkranz, Zinnen, Balkon des Veranstalters und zwei Fallgittern.
// Läuft nur im Hintergrundkern von kampfplatz.js (melde). Außen (x 0…2080, y −260…1680) wird alles einmal vorgezeichnet; Texte: sprache/kampfplatz-ring-en.json.
// Aufbau: drei Ellipsenscharen. E(v) = Innenwand (v 0 Fuß … 1 Krone), T(s) = Sitzreihen (s 0…9), dahinter Bogengang und Dach. Jeder Bildpunkt sucht sein v oder s selbst (loese), darum folgen Steine, Bögen und Ziegel der Rundung.
// Sandfarben bewusst hell: frische Spritzer aus 1.0 sind nur zu gut einem Drittel deckend (#803e33) und gehen auf dunklem Rot unter.
// Boden: rostroter Sand in fünf Schichten, dunkler zur Mitte, Ringrinne mit Gittern, halb verschüttete Rinnen zum Abfluss. Berühmte Flecken mit Messingtafel am Rand.
// Echos vom Weltkartenbild: Ziegeldachkranz, Balkon mit rotem Dach und Goldstuhl, rote Polster der ersten Reihe, zwei Tore, blutbespritzter Wandfuß, Stapel Särge mit Schild NEXT, Ecktürme.
(function(){
'use strict';
var CX=1040,CY=784,FX=904,FY=516,PI=Math.PI,TAU=PI*2;
var W0={rx:926,ry:534,cy:784,dx:36,dy:62,dc:-56},T0={rx:986,ry:644,cy:748,dx:34,dy:33.5,dc:2.5};
var REIHEN=9,RINNE=.905,GITTER=[-2.52,-1.95,-1.19,-.62,.35,1.05,2.09,2.79],STRAHL=[-2.52,-.62,.35,2.79,1.57],GANG=[-2.86,-2.45,-1.93,-1.21,-.69,-.28,.12,.5,.93,1.3,1.84,2.21,2.64,3.02];
var TORE=[540,1540],KLOTZ={x:1688,y:0};
var O=[0,0,0],basis=null,schnapp={},P,LUT,GL,GK=2048/TAU;// GL: nächster Treppengang je Winkel
function hyp(a,b){return Math.sqrt(a*a+b*b)}
function hex(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function set(c,k){O[0]=Math.min(255,c[0]*k)|0;O[1]=Math.min(255,c[1]*k)|0;O[2]=Math.min(255,c[2]*k)|0;return O}
function misch(c,t){O[0]+=(c[0]-O[0])*t|0;O[1]+=(c[1]-O[1])*t|0;O[2]+=(c[2]-O[2])*t|0;return O}
function mal(k){return set(O,k)}
// s der Ellipse aus der Schar E, auf der der Punkt liegt (Newton; F fällt streng, vier Schritte reichen)
function loese(E,x,y,s){var X=(x-CX)*(x-CX);for(var i=0;i<5;i++){var a=E.rx+E.dx*s,b=E.ry+E.dy*s,Y=y-E.cy-E.dc*s,p=X/(a*a),q=Y*Y/(b*b),F=p+q-1,D=-2*(p*E.dx/a+q*E.dy/b+Y*E.dc/(b*b));if(!D)break;s-=F/D;if(s<-8)s=-8;if(F<2e-6&&F>-2e-6)break}return s}
function winkel(E,x,y,s){return Math.atan2((y-E.cy-E.dc*s)/(E.ry+E.dy*s),(x-CX)/(E.rx+E.dx*s))}
function bogen(a){var t=(a+PI)/TAU*2048,i=t|0;return LUT[i]+(LUT[Math.min(2048,i+1)]-LUT[i])*(t-i)}
function fuss(x){var q=(x-CX)/W0.rx;return W0.cy-W0.ry*Math.sqrt(Math.max(0,1-q*q))}
function ring(E,s,a){return[CX+Math.cos(a)*(E.rx+E.dx*s),E.cy+E.dc*s+Math.sin(a)*(E.ry+E.dy*s)]}
function amBoden(a,r){return[CX+Math.cos(a)*FX*r,CY+Math.sin(a)*FY*r]}
var FARBEN={
 stein:{sand:['#d6ae8e','#cda181','#c49575','#bb8a6b','#b28062'],block:['#8d887f','#a39d93','#b6b0a5','#c8c2b6'],fuge:'#645e57',stufe:['#a8a298','#b9b3a8','#c7c1b5'],setz:'#77716a',rot:['#7e1c14','#9c2618','#b5331f','#cb4a2c'],dunkel:'#2a0d0b',holz:['#5a3a22','#7a5230','#9a6d40'],gras:['#4f6a2a','#5d7a32','#6c8a3b'],kante:'#ddd7ca'},
 lehm:{sand:['#dbb285','#d2a578','#c9996d','#c08e63','#b7845a'],block:['#ab8157','#bb9064','#c89f72','#d5ae80'],fuge:'#8a6442',stufe:['#b8905f','#c69e6d','#d2ac7b'],setz:'#8d6845',rot:['#8a2a18','#a5361e','#bd4527','#d05c36'],dunkel:'#33130c',holz:['#5e4026','#805a34','#a07645'],gras:['#b0905c','#bb9b66','#c6a771'],kante:'#e6c79a'},
 holz:{sand:['#d0a786','#c79b7a','#be906f','#b58566','#ac7b5d'],block:['#5f4129','#735031','#876039','#997145'],fuge:'#3b2718',stufe:['#80592f','#92693a','#a47a47'],setz:'#573a21',rot:['#74201a','#922a1e','#ab3a26','#c04f32'],dunkel:'#22100b',holz:['#4c311d','#6b4729','#8a6038'],gras:['#45602a','#526e30','#607d39'],kante:'#bb9259'}};
function start(H){P={};var F=FARBEN[H.stil]||FARBEN.stein;for(var k in F)P[k]=Array.isArray(F[k])?F[k].map(hex):hex(F[k]);P.h=F;P.stil=H.stil;
 GL=new Float64Array(2050);for(var j=0;j<2050;j++){var w=j/GK-PI;GL[j]=GANG.reduce(function(m,q){return Math.abs(q-w)<Math.abs(m-w)?q:m},9)}
 LUT=new Float32Array(2049);for(var i=1;i<=2048;i++){var a=-PI+(i-.5)/2048*TAU;LUT[i]=LUT[i-1]+hyp(W0.rx*Math.sin(a),W0.ry*Math.cos(a))*TAU/2048}}

// ── Baustoffe: Farbe eines Punkts, u waagrecht, h Höhe in Punkten ──
function mauer(H,u,h){var c,r,o,b,m,k;
 if(P.stil==='holz'){c=Math.floor(u/15);o=u-c*15;k=.94+H.hs(c,1,31)*.12;if(o<1.5)return set(P.fuge,1);m=H.rau(u/2.2,h/26+c*7,33);set(P.block[(H.hs(c,2,32)*3.4)|0],k*(m>.66?.88:1));if(o<3)mal(1.13);if(h%34<4&&o>6&&o<9)set(P.fuge,1.2);return O}
 if(P.stil==='lehm'){m=H.rau(u/46,h/30,34);set(P.block[Math.min(3,(m*2.6+H.hs(u>>1,h>>1,35)*.9+.3)|0)],1);k=H.rau(u/7,h/11,36);if(k>.47&&k<.5&&m>.55)mal(.8);
  if(m<.27){r=Math.floor(h/9);o=(u+(r&1)*11)%22;if(h%9<1.5||o<1.5)set(P.fuge,1);else set(P.block[(H.hs((u+(r&1)*11)/22|0,r,37)*2)|0],.93)}return O}
 r=Math.floor(h/17);b=Math.floor((u+(r&1)*21+H.hs(r,3,38)*9)/42);o=(u+(r&1)*21+H.hs(r,3,38)*9)-b*42;c=h-r*17;if(c<1.6||o<1.6)return set(P.fuge,1);
 set(P.block[(H.hs(b,r,39)*3.99)|0],.97+H.hs(u>>1,h>>1,40)*.06);if(c>15||o<3.2)mal(1.1);else if(c<3.4||o>40)mal(.87);if(H.hs(u/3|0,h/3|0,41)<.03)mal(.84);return O}
function ziegel(H,u,h,s){if(P.stil==='holz'){var p=Math.floor(u/12),q=u-p*12;if(q<1.4)return set(P.dunkel,1.3);set(P.rot[(H.hs(p,s,44)*3.9)|0],H.rau(u/2,h/20+p*5,45)>.68?.84:1);if(q<3)mal(1.12);return O}
 var r=Math.floor(h/7),o=u+(r&1)*8,b=Math.floor(o/16);o-=b*16;if(h-r*7<1.3||o<1.3)return set(P.dunkel,2.1);set(P.rot[(H.hs(b,r,s)*3.99)|0],1);if(h-r*7>5.6)mal(1.12);return O}

// ── Ränge, Bogengang, Dach, Draußen ──
function raenge(g,H){start(H);basis=g;
 H.flaeche(g,0,-260,2080,1940,function(x,y){
  var A=(x-CX)/955,B=(y-730)/588;if(A*A+B*B<1)return null;
  var s=loese(T0,x,y,1),a=winkel(T0,x,y,s),n=-Math.sin(a),u=bogen(a),li=1+.09*Math.cos(a);
  if(s<0){// Rückseite der vorderen Mauer und Umgang
   if(n>0)return set(P.kante,.86*li);var t=(s+1.4)/1.4;ziegel(H,u,(-s)*34,47);return mal(.62+.1*Math.max(0,t))}
  if(s<REIHEN){var r=Math.floor(s),f=s-r,rf=Math.max(0,n)*.42,gang=0,R=hyp((T0.rx+T0.dx*s)*n,(T0.ry+T0.dy*s)*Math.cos(a));
   var d=Math.abs(a-GL[(a+PI)*GK|0])*R;if(d<17)gang=d<14?1:2;
   if(gang===2)return set(P.setz,.85*li);
   if(gang===1){var q=f*3-(f*3|0);set(P.stufe[1],(q<.35*Math.max(.3,n)?.72:1.06)*li);if(H.rau(x/14,y/10,51)<.2)mal(.86);return O}
   if(f<rf){set(P.setz,(.72+.5*f/rf)*li);var ju=(u*(1+r*.03)+r*17)/58;if((ju-(ju|0))*58<1.6)mal(.75);if(f>rf-.07)set(P.kante,li);return O}
   var g2=(f-rf)/(1-rf),J=Math.floor((u*(1+r*.03)+r*17)/58),jo=(u*(1+r*.03)+r*17)-J*58;
   set(P.stufe[(H.hs(J,r,52)*2.99)|0],li*(n>0?1.04-.22*g2:.86+.2*g2));if(jo<1.6||(n<=0&&f<.1))mal(.74);if(n<=0&&f>.92)set(P.kante,li*.95);
   if(r===0&&(J%5+5)%5<3&&g2<.74&&jo>2){set(P.rot[1+((J&1)^1)],li*(g2<.12?1.22:g2>.62?.72:1));if(jo<5||jo>54)mal(.75)}// rote Polster der Dauerkarten
   if(H.hs(x>>1,y>>1,53)<.05)mal(.9);return O}
  var q0=(s-REIHEN)*32,nord=n>.2,D=nord?44:12;
  var zi=Math.floor(u*1.35/15),unten=D+H.hs(zi,1,54)*7-(H.hs(zi,2,54)<.05?-12:0),oben=(nord?132:104)+H.hs(zi,3,54)*9;
  if(q0<unten){if(!nord)return set(P.setz,.6);if(q0<7)return set(P.kante,li);var ab=((u*1.35)%50+50)%50,bo=q0-7,off=ab>11&&bo<31-Math.max(0,Math.abs(ab-30.5)-9)*1.1;
   if(off)return set([18,11,10],1+bo*.012);if(q0>D-5)return set(P.dunkel,.8);ziegel(H,u*1.35,q0,55);if(ab<3)mal(1.15);return O}
  if(q0<oben){var z=Math.floor((q0-D)/11),zo=(q0-D)-z*11,zu=u*1.35+(z&1)*7,zb=Math.floor(zu/15);zu-=zb*15;
   if(P.stil==='lehm'){var st=Math.floor(u/62)&1;set(st?P.rot[2]:[208,158,72],[.8,.93,1.04,1.13,1.02,.9][(((u%62)+62)%62)/10.4|0]*(q0<D+9?.8:1)*(Math.floor((q0+u*.2)/17)&1?1:.965)*li);if(((u%62)+62)%62<2)mal(.7);if(H.hs(Math.floor(u/40),q0/26|0,58)<.05)mal(.86);return O}
   if(H.hs(zb,z,56)<.012)return set(P.dunkel,1);
   var c=P.stil==='holz'?(H.hs(zb,z,57)<.4?P.rot:P.block):P.rot;set(c[(H.hs(zb,z,59)*3.99)|0],li*(nord?1:.92)*(zo<2?.62:zo>8.5?1.16:1));if(zu<1.6)mal(.72);if(H.rau(x/16,y/12,60)>.83)misch([74,92,48],.5);return O}
  if(q0<oben+14)return set(P.dunkel,1);
  var gr=H.rau(x/40,y/26,61)*.6+H.hs(x>>1,y>>1,62)*.55;if(q0<oben+70){// Pflaster ums Haus
   var py=Math.floor(y/16),px=x+(py&1)*15,pb=Math.floor(px/30);px-=pb*30;if(y-py*16<1.6||px<1.6)return set(P.fuge,.8);return set(P.block[(H.hs(pb,py,63)*3)|0],.82)}
  return set(P.gras[Math.min(2,gr*2.6|0)],1)},1);
 draussen(g,H)}
function draussen(g,H){var R=H.R;
 function zypresse(x,y,h){if(P.stil==='lehm'){for(i=0;i<h;i+=4)R(g,x-3+Math.sin(i/30)*4,y-i,7,4,(i>>2)&1?'#8a6238':'#6f4c2a');for(var k=0;k<9;k++){var w=k/8*PI*1.3-.45;for(i=0;i<34;i+=3)R(g,x+Math.cos(w)*i,y-h-Math.sin(w)*i*.8+i*i*.018,5,4,(k&1)?'#4f7a34':'#2f5a2a')}return}for(var i=0;i<h;i+=3){var b=Math.sin(Math.pow(i/h,.7)*PI)*h*.14+2;R(g,x-b,y-h+i,b*2,3,'#1f3a20');R(g,x-b,y-h+i,b*.9,3,H.hs(x,i,70)<.5?'#2f5530':'#3a6536')}R(g,x-3,y,6,8,'#3b2718')}
 function turm(x,y){var c=H.leinwand(96,130),q=c.getContext('2d');H.flaeche(q,8,52,80,78,function(a,b){mauer(H,a+x,130-b);return a>62?mal(.72):O},1);R(q,34,76,14,22,'#120b0a');dach(q,H,0,8,96,48);R(q,46,0,4,12,'#3b2718');g.drawImage(c,x,y)}
 turm(46,-236);turm(1938,-236);zypresse(180,-166,86);zypresse(1902,-150,96);zypresse(26,-60,90);zypresse(2056,-70,84);}
// Kleines Ziegeldach von vorn, unten ausgefranst
function dach(q,H,x,y,b,h){H.flaeche(q,x,y,b,h+10,function(a,c){var t=(c-y)/h,e=b*.5*(1-Math.min(1,t))*.62,l=x+e,r=x+b-e;if(a<l||a>=r)return null;var z=Math.floor((c-y)/9),zu=a+(z&1)*6,zb=Math.floor(zu/12);if(c-y>h-6+H.hs(zb,y,72)*12)return null;zu-=zb*12;
  if(H.hs(zb,z,73+(x|0))<.02)return set(P.dunkel,1);set(P.rot[(H.hs(zb,z,74)*3.99)|0],(a>x+b*.6?.82:1.08)*((c-y)-z*9<1.8?.6:(c-y)-z*9>7?1.14:1));if(zu<1.5)mal(.7);return O},1)}
// Holztafel, Zeilen [Text, Größe, Farbe], (x,y) = Mitte oben. Gibt die Höhe zurück
function tafel(g,H,x,y,z,b,art){var h=10,i;for(i=0;i<z.length;i++)h+=z[i][1]*.86;h=Math.round(h);var R=H.R,l=Math.round(x-b/2),m=art==='messing',f=m?['#4a3413','#a98236','#d3ac57','#7f5f26']:['#1d110a','#d9c69a','#efe0b8','#a48d5f'];
 R(g,l-3,y-3,b+6,h+6,f[0]);R(g,l,y,b,h,f[1]);R(g,l,y,b,2,f[2]);R(g,l,y+h-3,b,3,f[3]);
 for(i=0;i<b*h/90;i++)R(g,l+3+H.hs(i,l,75)*(b-14),y+4+H.hs(i,l,76)*(h-9),3+H.hs(i,l,77)*8,1,f[H.hs(i,l,78)<.5?2:3]);
 [[3,4],[b-5,4],[3,h-7],[b-5,h-7]].forEach(function(p){R(g,l+p[0],y+p[1],2,2,f[0])});
 var ty=y+3;for(i=0;i<z.length;i++){H.schrift(g,z[i][0],x,ty,z[i][1],z[i][2]||(m?'#2c1c08':'#3a130c'));ty+=z[i][1]*.86}return h}

// ── Boden ──
var TON8={stein:[1,1,1],lehm:[1.02,1.01,.95],holz:[.965,.95,.945]};
var GLATT={stein:[205,161,131],lehm:[208,164,122],holz:[198,152,122]};   // KP9: glatter Sand, Grundton je Baustil
function boden(g,H){var GL=H.w.kp9?GLATT[P.stil]||GLATT.stein:null;
 var SV=STRAHL.map(function(a){var x=Math.cos(a)*FX,y=Math.sin(a)*FY*1.45,l=hyp(x,y);return[x/l,y/l]});
 var sand=P.sand,lp=[.30,.50,.69,.86],RQ=[0,0,0],SR=H.w.kp8&&self.AT3SANDRELIEF?self.AT3SANDRELIEF.baue(H,{farbe:'rost',ton:TON8[P.stil]||TON8.stein,seed:17,x0:CX-930,y0:CY-538,b:1860,h:1076,rand:function(x,y){return hyp((x-CX)/930,(y-CY)/537)}}):null;   // KP8: Sand mit Relief, sonst wie vorher
 H.flaeche(g,CX-930,CY-538,1860,1076,function(x,y){
  var ex=(x-CX)/930,ey=(y-CY)/537;if(ex*ex+ey*ey>1)return null;
  var X=(x-CX)/FX,Y=(y-CY)/FY,r=Math.sqrt(X*X+Y*Y),a=Math.atan2(Y,X),n1=H.rau(x/120,y/74,11),n2=H.rau(x/31,y/21,12),n3=H.rau(x/8,y/6,13),k1=H.hs(x,y,14),k2=H.hs(x>>1,y>>1,15);
  var L=r+(n1-.5)*.17+(n2-.5)*.05+(n3-.5)*.008,k=L<lp[0]?4:L<lp[1]?3:L<lp[2]?2:L<lp[3]?1:0;
  var w=(n2*.55+n3*.45+(k2-.5)*.22)*5|0;
  if(GL){H.glatt(x,y,GL,RQ);set(RQ,1);var gd0=lp[0]-r-(n1-.5)*.13-(n2-.5)*.02;if(gd0>0){var gt=Math.min(1,gd0*14);O[0]*=1-.15*gt;O[1]*=1-.21*gt;O[2]*=1-.23*gt}}   // KP9: nur der alte Blutfleck, weicher Rand, kein Relief
  else if(SR){SR.an(x,y,RQ);set(RQ,1.03-Math.min(k,3)*.02);
   var rd=(lp[0]-L)*620+(k2-.5)*9;if(rd>0){var rt=Math.min(1,.62+rd/70)*(.84+n2*.3);O[0]*=1-.19*rt;O[1]*=1-.27*rt;O[2]*=1-.29*rt;if(rd<7)mal(.88)}else if(rd>-30&&k2>.93+rd*-.002){O[0]*=.86;O[1]*=.76;O[2]*=.73}}   // der große alte Blutfleck in der Mitte: Relief bleibt sichtbar, eingetrockneter ausgefranster Rand, Spritzer davor
  else set(sand[k],.945+w*.022+(k1-.5)*.035);
  if(k&&!SR&&!GL){var d=(lp[4-k]-L)*620;if(Y<.05?d<5:d<3)mal(Y<.05?(d<2.5?.84:.92):1.09)}// Kante der oberen Schicht: oben im Schatten, unten im Licht
  if(SR||GL);else if(k2<.008)mal(.88);else if(k2>.988)mal(1.1);
  var ca=X/(r||1),sn=Y/(r||1),RL=hyp(ca*FX,sn*FY),yy=(y-CY)*1.45,xx=x-CX,i,q;
  // Rinnen zur Mitte: halb verschüttet, ruhig
  if(!GL&&r>.1&&r<RINNE-.012)for(i=0;i<STRAHL.length;i++){var vx=SV[i][0],vy=SV[i][1],la=xx*vx+yy*vy;if(la<0)continue;q=Math.abs(xx*vy-yy*vx);if(q>15)continue;
   var zu=H.rau(la/60,i*9,16)+(n3-.5)*.25,deck=zu>.58?.12:zu>.42?.36:.62,fu=(la%44);
   if(q<8){misch(P.fuge,deck*.62);if(q>5)mal(1-.16*deck)}else{misch(P.block[2],deck*.5);if(fu<2)mal(1-.22*deck);if(q>13)mal(1-.2*deck)}break}
  // Abfluss in der Mitte
  if(r<.105){q=r/.105;var gx=Math.abs((x-CX)%13);if(q>.76){misch(P.block[1],.36);if(Math.abs(((a+PI)*9)%3-.05)<.12)mal(.86);if(q>.97||q<.79)mal(.82)}else if(gx<4.5)misch([96,82,76],.42);else misch([66,34,28],.36+.1*n3)}
  // Ringrinne mit Einfassung
  q=(r-RINNE)*RL;var br=9+3*Math.abs(ca);if(q>-br-7&&q<br+7){var u=bogen(a),ub=Math.floor(u/36),uo=u-ub*36;
   if(Math.abs(q)<br){var sch=q*(Y<0?-1:1);set(P.fuge,.92+n3*.14);misch([96,26,20],.3+.4*n2);if(sch>br-4)mal(.55);else if(sch<3-br)mal(1.25);if(n2>.64)misch(sand[1],.75)}
   else{set(P.block[1+(H.hs(ub,q>0?1:0,17)*2.9|0)],.93+(k1-.5)*.06);if(uo<1.8)mal(.68);if(Math.abs(q)>br+5.4)mal(.76);if(n3+n2>1.28)misch(sand[1],.85)}
   for(i=0;i<GITTER.length;i++){var gd=(a-GITTER[i])*RL*1.05;if(Math.abs(gd)<34&&Math.abs(q)<br+4){var ba=((gd+34)%9);if(Math.abs(gd)>30||Math.abs(q)>br)set([72,70,70],1.05);else if(ba<4.4)set([86,82,80],ba<1.4?1.35:1);else set([24,12,12],1);if(H.hs(x>>1,y>>1,18)<.12)misch([122,62,38],.6)}}}
  // Schlagschatten der Mauer (Licht von links oben), Kante folgt den Zinnen
  if(r>.84){var sh=((bogen(a)%46)+46)%46<24?50:38,wx=(x-18-CX)/926,wy=(y-sh-784)/534;if(wx*wx+wy*wy>1){O[0]=O[0]*.69|0;O[1]=O[1]*.7|0;O[2]=O[2]*.72|0}}
  // blutiger Saum am Wandfuß
  if(r>1&&n3*.6+k2*.5>.72)misch([104,30,22],.45);return O},1);
 // Trittspuren und Kiesel
 var z=H.zufall(21);for(var i=0;i<(SR||GL?0:230);i++){var a=z()*TAU,r=Math.sqrt(z())*.86,p=amBoden(a,r),k=z()<.5?1:-1;for(var j=0;j<4;j++){var x=p[0]+j*17*k,y=p[1]+j*5*(z()-.4)+(j&1)*7;if(hyp((x-CX)/FX,(y-CY)/FY)>.87)break;H.R(g,x,y,7,3,'rgba(96,58,40,.13)');H.R(g,x+(k>0?-4:8),y+1,3,2,'rgba(96,58,40,.13)');H.R(g,x+1,y+3,5,1,'rgba(255,225,190,.16)')}}
 for(i=0;i<(GL?0:170);i++){a=z()*TAU;r=.55+z()*.44;p=amBoden(a,r);var b=2+z()*4;H.R(g,p[0],p[1]+b*.6,b+1,2,'rgba(50,20,12,.3)');H.R(g,p[0],p[1],b,b*.7,P.h.block[(z()*4)|0])}
 flecken(g,H)}
// Alte Flecken: Sand dunkler gefärbt (multiplizieren), Rand ausgefranst wie außen
function fleck(g,H,x,y,b,h,k,st){g.save();g.globalCompositeOperation='multiply';H.flaeche(g,Math.round(x-b*1.5),Math.round(y-h*1.5),Math.round(b*3),Math.round(h*3),function(X,Y){var dx=(X-x)/b,dy=(Y-y)/h,d=Math.sqrt(dx*dx+dy*dy),w=H.rau(X/13,Y/10,k)*.5+H.rau(X/5,Y/4,k+1)*.25,q=d+w-.38+H.hs(X>>1,Y>>1,k+2)*.42*Math.max(0,d-.3);if(q>1)return null;var t=q>.86?1-.24*st:q>.55?1-.36*st:1-.3*st;return set([255*(.36+.64*t),255*t*(1-.02*st),255*t*(1-.04*st)],1)},1);g.restore()}
var BERUEHMT=[[-2.72,'f1',52,26],[-.42,'f2',52,26],[2.42,'f3',58,34],[.72,'f4',50,30],[1.32,'f5',46,28],[-1.57,'f6',0,0]];
function flecken(g,H){var z=H.zufall(22),i,p;
 for(i=0;i<(H.w.kp9?0:9);i++){p=amBoden(z()*TAU,.32+z()*.42);fleck(g,H,p[0],p[1],24+z()*34,13+z()*18,100+i*5,.42)}
 BERUEHMT.forEach(function(B,i){p=amBoden(B[0],.79);var R=H.R,t=H.t(B[1]),b=t.length*6.6+16,q=amBoden(B[0],.79);if(B[2])fleck(g,H,p[0],p[1],B[2],B[3],200+i*5,.85);
  // Kreidekreis, an Stellen verwischt
  var kx=(B[2]||44)*1.32,ky=(B[3]||24)*1.36;for(var a=0;a<TAU;a+=.035)if(H.rau(a*5,i,79)>.3){R(g,q[0]+Math.cos(a)*kx,q[1]+Math.sin(a)*ky,3,2,'rgba(244,232,208,.55)')}
  plakette(g,H,q[0],q[1]+ky+7,t,b)});
 // Der Fleck des Senators: groß, links unten
 p=amBoden(3.02,.7);fleck(g,H,p[0],p[1],82,46,300,.95);for(a=0;a<TAU;a+=.024)if(H.rau(a*6,9,79)>.26)H.R(g,p[0]+Math.cos(a)*106,p[1]+Math.sin(a)*62,3,2,'rgba(244,232,208,.55)');
 tafel(g,H,p[0],Math.round(p[1]+72),[[H.t('senator1'),16],[H.t('senator2'),16],[H.t('senator3'),16,'#4a2408']],186,'messing');
 // Kranz von den Fans, rechts am Rand
 p=amBoden(.13,.80);for(var a=0;a<TAU;a+=.3){var x=p[0]+Math.cos(a)*20,y=p[1]+Math.sin(a)*13;H.R(g,x-4,y-1,10,7,'#23401f');H.R(g,x-3,y-2,6,4,H.hs(a*10,1,80)<.4?'#b5331f':'#4c7434')}
 H.R(g,p[0]-46,p[1]+22,114,17,'#1d110a');H.R(g,p[0]-45,p[1]+22,112,15,'#e6d6b0');H.schrift(g,H.t('wreath'),p[0]+11,p[1]+21,16,'#5a1a12')}
function plakette(g,H,x,y,t,b){H.R(g,x-b/2-1,y-1,b+2,18,'#4a3413');H.R(g,x-b/2,y,b,16,'#b08a40');H.R(g,x-b/2,y,b,1,'#dcb864');H.R(g,x-b/2,y+14,b,2,'#80602a');H.R(g,x-b/2+2,y+7,2,2,'#4a3413');H.R(g,x+b/2-4,y+7,2,2,'#4a3413');H.schrift(g,t,x,y-1,16,'#2c1c08')}

// ── Wand, Tore, Balkon, Tafeln ──
function wand(g,H){
 H.flaeche(g,CX-964,130,1928,1200,function(x,y){var A=(x-CX)/W0.rx,B=(y-W0.cy)/W0.ry;if(A*A+B*B<=1)return null;A=(x-CX)/962;B=(y-728)/596;if(A*A+B*B>1)return null;
  var v=loese(W0,x,y,.5);if(v<0)v=0;if(v>1)v=1;var a=winkel(W0,x,y,v),u=bogen(a),h=v*118,li=.93+.13*Math.cos(a)*-1*-1,n=-Math.sin(a);
  if(n<.02)return set(P.rot[0],h%24<2?.5:.72);
  var pi=((u%168)+168)%168;
  if(h<9){mauer(H,u*.7,h+3);mal(.72)}
  else if(h<74){mauer(H,u,h);if(pi<16){set(P.block[3],pi<2||pi>13?.8:1.02);if(h>66)set(P.rot[2],1)}}
  else if(h<80)set(P.kante,h>78?.8:1.02);
  else if(h<112){ziegel(H,u,h,49);if(pi<16&&P.stil!=='holz')mal(1.18)}
  else set(P.kante,h>116?1.06:.88);
  mal(li);
  // Spritzer, unten dicht, oben einzeln
  var sp=H.rau(u/16,h/14,64)*.75+H.hs(u>>1,h>>1,65)*.45;if(h<80&&sp>.62+h/115)misch([110,16,14],.8);
  if(h>66&&h<74)mal(.86);return O},1);
 // Krone: Abdeckung oben auf der Mauer
 H.flaeche(g,CX-990,100,1980,680,function(x,y){var A=(x-CX)/962,B=(y-728)/596;if(A*A+B*B<=1)return null;A=(x-CX)/986;B=(y-(y<748?748:728))/644;if(A*A+B*B>1)return null;var u=bogen(Math.atan2((y-748)/644,(x-CX)/986)),o=((u%46)+46)%46;set(P.stufe[2],.95+H.hs(x>>1,y>>1,66)*.07);if(o<1.6)mal(.74);return O},1);
 for(var a=-PI+.02,u0=0;a<-.02;){var p=ring(W0,1,a);if(!imTor(p[0])&&Math.abs(p[0]-CX)>136)zinne(g,H,p[0],p[1]+2,0);a+=46/hyp(962*Math.sin(a),596*Math.cos(a))}
 schnapp.vor=1;
 TORE.forEach(function(x,i){tor(g,H,x,i,0)});
 balkon(g,H);bilder(g,H);
 vorne(g,H)}
function imTor(x){return Math.abs(x-TORE[0])<104||Math.abs(x-TORE[1])<104}
function zinne(g,H,x,y,sued){var R=H.R,F=P.h,b=24,h=sued?20:17;x=Math.round(x-b/2);y=Math.round(y);
 if(P.stil==='holz'){for(var i=0;i<2;i++){var X=x+i*12;R(g,X-1,y-h+3,13,h-2,'#22100b');R(g,X,y-h+5,11,h-5,F.rot[1+i]);R(g,X+2,y-h+1,7,4,F.rot[2]);R(g,X+4,y-h-2,3,3,F.rot[3]);R(g,X,y-h+5,2,h-5,F.rot[3])}return}
 R(g,x-1,y-h-1,b+2,h+2,P.stil==='lehm'?'#5a3a20':'#2a0d0b');
 if(P.stil==='lehm'){R(g,x,y-h+6,b,h-6,F.block[2]);R(g,x+4,y-h,b-8,7,F.block[3]);R(g,x,y-5,b,3,F.rot[2]);R(g,x+b-5,y-h+6,5,h-6,F.block[0]);R(g,x-1,y-h-1,4,6,F.stufe[1]);R(g,x+b-3,y-h-1,4,6,F.stufe[1]);return}
 for(i=0;i<h-6;i+=5){R(g,x,y-h+6+i,b,4,F.rot[(H.hs(x,i,81)*3)|0]);R(g,x+((i/5)&1?7:14),y-h+6+i,1,4,'#4a1610')}R(g,x,y-h,b,6,F.kante);R(g,x,y-h+5,b,1,F.setz);R(g,x+b-3,y-h+6,3,h-6,F.rot[0])}
// Flaches Bild spaltenweise an die Rundung der Wand setzen: Unterkante auf dem Wandfuß
function schraeg(g,c,x,hoch){var b=c.width,l=Math.round(x-b/2);for(var i=0;i<b;i++)g.drawImage(c,i,0,1,c.height,l+i,Math.round(fuss(l+i))-c.height-(hoch||0),1,c.height)}
var TURM=[];
function torbild(H,i,auf){var B=186,Z=212,c=H.leinwand(B,Z),q=c.getContext('2d'),R=H.R;
 if(TURM[i])q.drawImage(TURM[i],0,0);else{H.flaeche(q,0,0,B,Z,function(x,y){var h=Z-y,dx=Math.abs(x-B/2),bo=h<62?56:62+Math.sqrt(Math.max(0,56*56-dx*dx))*.72;
  if(h>196){var zi=(x%31);if(zi>19)return null;ziegel(H,x,h,82);if(h>207)set(P.kante,1);return O}
  if(dx<56&&h<(h<62?63:bo)&&(h<62||h<62+Math.sqrt(Math.max(0,56*56-dx*dx))*.72))return set([16,8,8],1+Math.max(0,(40-h))*.03);
  var d2=hyp(dx,Math.max(0,(h-62)/.72));if(d2<69){var w=h<62?Math.floor(h/13):Math.floor(Math.atan2(h-62,x-B/2)*5.1)+60;set((w&1)?P.rot[2]:P.kante,1);if(d2>67||d2<57.5)mal(.7);return O}
  if(h>188)return set(P.rot[2],h>194?1.2:h<190?.7:1);
  mauer(H,x+i*400,h);if(x<5||x>B-6)mal(x<5?1.12:.72);
  if(h<34&&H.rau(x/9,h/8,83)+H.hs(x>>1,h>>1,84)*.4>.62+h/70)misch([110,16,14],.75);return O},1);TURM[i]=H.leinwand(B,Z);TURM[i].getContext('2d').drawImage(c,0,0)}
 // Gitter: im Bogen beschnitten, auf = Punkte hochgezogen
 q.save();q.beginPath();q.moveTo(B/2-56,Z);q.lineTo(B/2-56,Z-62);q.ellipse(B/2,Z-62,56,40,0,PI,TAU);q.lineTo(B/2+56,Z);q.clip();
 for(var x=B/2-52;x<B/2+56;x+=17){R(q,x-1,0,9,Z-auf-5,'#0d0707');R(q,x,0,7,Z-auf-6,'#5b5654');R(q,x,0,2,Z-auf-6,'#8d8783');R(q,x+1,Z-auf-6,5,4,'#8d8783');R(q,x+2,Z-auf-2,3,2,'#b7b0aa');if(H.hs(x,i,85)<.8)R(q,x,Z-auf-24,7,18,'#6e1512')}
 for(var y=Z-26-auf;y>90;y-=24){R(q,B/2-56,y-1,112,9,'#0d0707');R(q,B/2-56,y,112,6,'#6a6461');R(q,B/2-56,y,112,2,'#97908b');for(x=B/2-49;x<B/2+56;x+=17)R(q,x,y+2,2,2,'#2c2726')}q.restore();
 // Namensschild über dem Bogen
 if(i){tafel(q,H,B/2,Z-187,[[H.t('torB'),26],[H.t('torB2'),16,'#6a1a12']],136)}else tafel(q,H,B/2,Z-180,[[H.t('torA'),32]],136);
 return c}
function tor(g,H,x,i,auf){merke('tor'+i,x-60,fuss(x)-150,120,190);schraeg(g,torbild(H,i,auf),x)}
// Ausschnitt des Grundbilds merken, damit bewegte Teile einen vollen Hintergrund haben
function merke(n,x,y,b,h,H){x=Math.round(x);y=Math.round(y);var c=new OffscreenCanvas(b,h);c.getContext('2d').drawImage(basis.canvas,x,y+260,b,h,0,0,b,h);schnapp[n]={c:c,x:x,y:y,b:b,h:h}}
function balkon(g,H){var R=H.R,F=P.h,x=CX,i;
 // Konsolen
 for(i=-1;i<2;i++){R(g,x+i*84-13,128,26,34,'#2a1a14');R(g,x+i*84-11,128,22,14,F.block[3]);R(g,x+i*84-8,142,16,10,F.block[2]);R(g,x+i*84-5,152,10,8,F.block[1])}
 // Rückwand mit Vorhang, Boden
 H.flaeche(g,x-118,-22,236,104,function(X,Y){var w=Math.sin((X-x)/7.5+Math.sin(Y/30)*.6);return set(P.rot[w>.45?1:0],Y<2?.42:w<-.6?.5:.78)},1);R(g,x-128,72,256,14,F.holz[1]);for(i=0;i<16;i++)R(g,x-128+i*16,72,1,14,F.holz[0]);
 // Goldstuhl
 R(g,x-24,2,48,72,'#3a2408');R(g,x-22,4,44,68,'#c9a03c');R(g,x-22,4,44,4,'#f2d678');R(g,x-16,12,32,30,'#8a1f18');R(g,x-16,12,32,3,'#b5331f');R(g,x-28,-6,12,12,'#e0bb55');R(g,x+16,-6,12,12,'#e0bb55');R(g,x-6,-10,12,14,'#f2d678');R(g,x-18,44,36,10,'#a52a1e');R(g,x-28,40,8,30,'#a37c28');R(g,x+20,40,8,30,'#a37c28');
 // Tischchen mit Krug
 R(g,x-92,46,38,5,F.holz[2]);R(g,x-88,51,5,22,F.holz[0]);R(g,x-63,51,5,22,F.holz[0]);R(g,x-84,30,12,16,'#9a5a34');R(g,x-82,26,8,5,'#7a4426');R(g,x-68,38,9,8,'#d8b24c');
 // Brüstung mit Tuch und Goldfransen
 R(g,x-134,82,268,48,'#1d0b08');R(g,x-132,84,264,8,F.kante);R(g,x-132,90,264,2,F.setz);H.flaeche(g,x-132,92,264,34,function(X,Y){var w=Math.sin((X-x)/12);return set(P.rot[w>.5?3:w>-.4?2:1],Y<95?.7:1)},1);for(i=0;i<44;i++)R(g,x-132+i*6,122+(H.hs(i,1,86)*3|0),4,8,i&1?'#e0bb55':'#b48a30');
 // Pfosten und Dach
 [-126,116].forEach(function(d){R(g,x+d-1,-24,12,110,'#2c1a08');R(g,x+d,-24,10,108,'#b98d34');R(g,x+d,-24,3,108,'#ecca6a');R(g,x+d-3,-24,16,6,'#ecca6a');R(g,x+d-3,78,16,6,'#ecca6a')});
 R(g,x-134,-38,268,18,'#1d0b08');dach(g,H,x-150,-92,300,62);R(g,x-4,-108,8,20,'#e0bb55');R(g,x-8,-102,16,8,'#f2d678');
 merke('daumen',x+42,6,74,82);daumen(g,H,x+42,6,0);
 var t=H.t('thumb');tafel(g,H,x,98,[[t,24]],196)}
// Geschnitzter Holzdaumen auf der Brüstung: zeigt nach unten, will hoch, schafft es nicht
function daumen(g,H,x,y,hub){var R=H.R,a=['#3a2210','#a8733f','#c99556','#7c5229'];R(g,x+30,y+58,14,20,a[0]);R(g,x+32,y+58,10,20,a[3]);var Y=y+16-hub*.4;
 R(g,x+10,Y-2,54,36,a[0]);R(g,x+12,Y,50,32,a[1]);R(g,x+12,Y,50,4,a[2]);for(var i=1;i<4;i++)R(g,x+38,Y+i*8,24,2,a[3]);R(g,x+36,Y+3,2,27,a[3]);R(g,x+56,Y+4,6,26,a[3]);
 R(g,x+10,Y+30,24,28-hub,a[0]);R(g,x+12,Y+28,20,28-hub,a[1]);R(g,x+12,Y+28,5,28-hub,a[2]);R(g,x+16,Y+46-hub,12,8,'#f0d3a0');
 R(g,x+4,Y+6,8,20,'#8a8480');R(g,x+4,Y+6,8,3,'#b8b2ac');R(g,x+48,Y-6,2,8,'#8a8480');R(g,x+46,Y-8,6,3,'#b8b2ac')}
// Rotes Banner mit Goldring, w = Welle
function banner(g,H,x,y,w,b,h){for(var i=0;i<b;i++){var d=Math.sin(i/6+w)*2.4,e=h-(Math.abs(i-b/2)<8?10-Math.abs(i-b/2):0)+(H.hs(i>>2,x|0,87)*4|0);H.R(g,x+i,y+d*.4,1,e+d,Math.cos(i/6+w)>.35?P.h.rot[3]:Math.cos(i/6+w)>-.5?P.h.rot[2]:P.h.rot[1]);H.R(g,x+i,y+e+d-4,1,3,'#d8b24c');
  var r=hyp(i-b/2+.5,0);for(var k=-9;k<10;k++){var q=hyp(r,k);if(q<9&&q>5.4)H.R(g,x+i,y+h*.42+k+d,1,1,'#e8c45c')}}H.R(g,x-4,y-4,b+8,5,'#2c1a08');H.R(g,x-3,y-4,b+6,3,'#b98d34')}
var FAHNEN=[404,680,1330,1676],ZAHL=[1240,40];
function wo(x,v){return Math.round(fuss(x)-v)}
function stamm(H){return 143+(H.hs(H.seed&65535,3,90)*110|0)}// Stammgäste je Ort verschieden
function zaehl(g,H,x,y,n,um){// Zähltafel: drei Klappen, um = Klappe der letzten Stelle halb umgelegt
 var R=H.R,s=String(n);while(s.length<3)s='0'+s;R(g,x,y,136,72,'#1d110a');R(g,x+2,y+2,132,68,P.h.holz[1]);R(g,x+2,y+2,132,3,P.h.holz[2]);H.schrift(g,H.t('left'),x+68,y+4,20,'#f0dfb4');
 for(var i=0;i<3;i++){var X=x+17+i*36;R(g,X-1,y+25,32,40,'#0d0705');R(g,X,y+26,30,38,'#e2d2a6');R(g,X,y+26,30,2,'#f6ebc8');H.schrift(g,s[i],X+15,y+23,44,'#7e1c14');R(g,X,y+45,30,1,'#8d7a50');if(i===2&&um){R(g,X,y+45-(um===1?14:0),30,um===1?14:12,'#bfae80');R(g,X,y+45+(um===1?-14:11),30,2,'#fff4d0')}}}
function kette(g,H,x,y,l,w){for(var i=0;i<l;i+=7){var d=Math.sin(w)*i*i/l*.16;H.R(g,x+d-3,y+i,6,8,'#1c1615');H.R(g,x+d-2,y+i+1,4,6,(i/7)&1?'#8f8782':'#5f5956')}d=Math.sin(w)*l*.16;H.R(g,x+d-10,y+l,20,14,'#1c1615');H.R(g,x+d-9,y+l+1,18,12,'#6d6662');H.R(g,x+d-9,y+l+1,18,3,'#a19993');H.R(g,x+d-4,y+l+5,8,5,'#1c1615')}
function bilder(g,H){var i;
 FAHNEN.forEach(function(x,i){merke('fahne'+i,x-22,wo(x,112)-8,44,92);banner(g,H,x-17,wo(x,112),0,34,66)});
 // Dauerkarten, links vom Balkon
 var y=wo(800,92);tafel(g,H,800,y,[[H.t('season1'),28],[H.t('season2'),18,'#5c4020']],190);
 merke('zahl',ZAHL[0]-68,wo(ZAHL[0],100),136,72);zaehl(g,H,ZAHL[0]-68,wo(ZAHL[0],100),stamm(H),0);
 merke('kette',998-24,126,48,112);kette(g,H,998,134,72,0);
 // Särge auf Vorrat und das Schild NEXT wie draußen, gleich neben dem Tor für Neue
 for(i=0;i<3;i++){var a=i===2?1400:1374+i*52,b=Math.round(fuss(a))+(i===2?-22:5)-(i?0:3);H.R(g,a-27,b-24,56,27,'#1d110a');H.R(g,a-25,b-22,52,12,P.h.holz[2]);H.R(g,a-25,b-10,52,11,P.h.holz[0]);H.R(g,a-21,b-17,44,1,P.h.holz[1]);H.R(g,a-1,b-20,3,8,'#d8b24c');H.R(g,a-5,b-18,11,3,'#d8b24c')}
 tafel(g,H,1400,Math.round(fuss(1400))-84,[[H.t('next'),26]],66);
 // Verstopfter Abfluss: Gitter bei GITTER[3], Gaius klemmt drin (Sandale und Helmbusch), Schild daneben
 var p=amBoden(GITTER[3],RINNE);KLOTZ.x=p[0];KLOTZ.y=p[1];fleck(g,H,p[0]-6,p[1]+8,74,34,400,1);
 merke('abfluss',p[0]-48,p[1]-34,96,60);abfluss(g,H,0);
 var sx=1790,sy=Math.round(fuss(1790)-92);H.R(g,sx-4,sy+40,8,66,'#24150c');H.R(g,sx-3,sy+40,5,65,P.h.holz[1]);tafel(g,H,sx,sy,[[H.t('drain1'),22],[H.t('drain2'),22],[H.t('drain3'),22,'#9c2618']],134);
 // Splash Zone, links auf Pfosten
 sx=286;sy=Math.round(fuss(286)-78);H.R(g,sx-4,sy+30,8,64,'#24150c');H.R(g,sx-3,sy+30,5,63,P.h.holz[1]);tafel(g,H,sx,sy,[[H.t('usual1'),24],[H.t('usual2'),24]],168);for(i=0;i<16;i++)H.R(g,sx+(i&1?70:-83)+H.hs(i,1,88)*9,sy+3+H.hs(i,2,88)*42,2+H.hs(i,3,88)*4,2+H.hs(i,4,88)*3,'rgba(140,20,16,.75)')}
function abfluss(g,H,i){var x=Math.round(KLOTZ.x),y=Math.round(KLOTZ.y),R=H.R,k;
 R(g,x-34,y-19,68,38,'#1a0e0c');R(g,x-32,y-17,64,34,'#77706c');R(g,x-32,y-17,64,2,'#a39b95');R(g,x-28,y-13,56,26,'#3a0a0b');R(g,x-28,y+3,56,10,'#5c1213');
 for(k=0;k<6;k++){R(g,x-25+k*10,y-13,5,26,'#5f5855');R(g,x-25+k*10,y-13,2,26,'#8f8782')}
 // Sandale, Sohle nach oben, und roter Helmbusch
 R(g,x-24,y-12,14,24,'#24120a');R(g,x-22,y-10,10,20,'#b07c48');R(g,x-22,y-10,3,20,'#d09c60');R(g,x-26,y-3,18,4,'#5e3a1c');R(g,x-20,y+5,6,3,'#7c5229');
 for(k=0;k<13;k++){var h=20-Math.abs(k-6)*1.5+(i%3===1&&k&1?2:0);R(g,x-1+k*2,y-4-h,2,h,k&1?'#d4492c':'#8f2015')}R(g,x-3,y-5,30,6,'#2c1a08');R(g,x-2,y-4,28,4,'#d8b24c');R(g,x+2,y+1,20,8,'#8a7a5c');R(g,x+2,y+1,20,2,'#b9a67e');
 // Blasen
 if(i)[[-5,9,1],[-38,12,3],[36,6,2],[8,17,4]].forEach(function(b,j){var r=(i+b[2])%5,q=2+r*1.6;if(!r)return;if(r<4){R(g,x+b[0]-q-1,y+b[1]-q,q*2+2,q*2,'#3c0a0a');R(g,x+b[0]-q,y+b[1]-q-1,q*2,q*2+2,'#3c0a0a');R(g,x+b[0]-q,y+b[1]-q,q*2,q*2,'#94201b');R(g,x+b[0]-q+1,y+b[1]-q+1,2,2,'#e88a78')}else for(k=0;k<5;k++)R(g,x+b[0]-10+k*5,y+b[1]-8-(k&1)*5,2,2,'#94201b')})}

// ── Vorn: Zinnen und Rückseite der südlichen Mauer ──
var SCHILDER=[[1040,'splash',26,250],[640,'card',18,196],[1430,'seat',20,150]];
function vorne(g,H){for(var a=.06;a<PI-.05;){var p=ring(W0,1,a);zinne(g,H,p[0],p[1]+9+6*Math.sin(a),1);a+=46/hyp(962*Math.sin(a),596*Math.cos(a))}
 SCHILDER.forEach(function(S){var q=(S[0]-CX)/962,y=Math.round(728+596*Math.sqrt(1-q*q))+22;
  if(S[1]==='splash')tafel(g,H,S[0],y,[[H.t('splash'),28]],S[3]);else{tafel(g,H,S[0],y,[[H.t(S[1]+'1'),S[2]],[H.t(S[1]+'2'),S[2],'#5c4020']],S[3])}
  if(S[1]==='card')for(var i=0;i<10;i++){var X=S[0]-92+i*19;H.R(g,X,y+43,15,13,'#1d110a');H.R(g,X+1,y+44,13,11,'#efe0b8');if(i<9){H.R(g,X+4,y+46,7,5,'#a52a1e');H.R(g,X+6,y+51,3,3,'#a52a1e')}}})}
function vorn(g,H){// aus dem fertigen Grundbild: Mauerkrone außerhalb der Innenkante, dann Zinnen und Schilder darüber
 var c=H.leinwand(2080,220),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(basis.canvas,0,1192+260,2080,220,0,0,2080,220);var I=q.getImageData(0,0,2080,220),d=I.data;
 for(var y=0,o=3;y<220;y++)for(var x=0;x<2080;x++,o+=4){var A=(x-CX)/962,B=(y+1192-728)/596,C=(x-CX)/976,D=(y+1192-728)/612;if(A*A+B*B<1||C*C+D*D>1)d[o]=0}
 q.putImageData(I,0,0);g.drawImage(c,0,1192);vorne(g,H)}

// ── Plätze ──
function plaetze(H){var L=[];for(var r=0;r<REIHEN;r++){for(var a=-PI+(r&1)*.012;a<PI;){var s=r+(Math.sin(a)<0?.62:.55),p=ring(T0,s,a),x=p[0],y=p[1]+3,da=30*(H.figur?H.figur.weit:1)/hyp((T0.rx+T0.dx*s)*Math.sin(a),(T0.ry+T0.dy*s)*Math.cos(a));
  if(x>14&&x<2066&&y>-214&&y<1674&&!frei(x,y,a,H.figur))L.push({x:x,y:y,blick:a,reihe:r});a+=da}}return L}
function frei(x,y,a,N){for(var i=0;i<GANG.length;i++)if(Math.abs(a-GANG[i])*hyp(1130*Math.sin(a),790*Math.cos(a))<25)return true;
 if(Math.abs(x-CX)<164&&y>-90&&y<190)return true;if(N&&Math.abs(x-CX)<44&&y>-130&&y<0)return true;       // Knauf auf dem Logendach

 for(i=0;i<2;i++)if(Math.abs(x-TORE[i])<108&&y<fuss(x)&&y>fuss(x)-216)return true;
 for(i=0;i<SCHILDER.length;i++){var S=SCHILDER[i];if(y>1300&&Math.abs(x-S[0])<S[3]/2+(N?26:14)&&y<1300+(S[1]==='splash'?125:S[1]==='card'?140:122)+(N?30:0))return true}
 return false}

// ── Bewegte Teile (nur bei Einzug, Urteil, Sieg): jedes Bild bringt seinen Hintergrund mit ──
function leben(H){var L=[];function teil(n,z,fps,pause,f){var S=schnapp[n];L.push({x:S.x,y:S.y,b:S.b,h:S.h,n:z,fps:fps,pause:pause,male:function(g,i){g.drawImage(S.c,0,0);g.translate(-S.x,-S.y);f(g,i,S)}})}
 var hub=[0,5,12,9,16,13,4,0];TORE.forEach(function(x,i){teil('tor'+i,8,7,5+i*2,function(g,k){schraeg(g,torbild(H,i,hub[k]),x)})});
 FAHNEN.forEach(function(x,i){teil('fahne'+i,8,7,0,function(g,k){banner(g,H,x-17,wo(x,112),k/8*TAU,34,66)})});
 teil('zahl',12,3,2,function(g,k,S){var j=k/4|0,n=stamm(H)-j,m=k%4;zaehl(g,H,S.x,S.y,m===3?(j<2?n-1:n+2):n,m===2?1:m===3?2:0)});
 teil('kette',8,6,0,function(g,k){kette(g,H,998,134,72,k/8*TAU)});
 teil('abfluss',10,6,2,function(g,k){abfluss(g,H,k)});
 teil('daumen',8,6,4,function(g,k,S){daumen(g,H,S.x,S.y,[0,4,9,13,15,15,6,0][k])});
 return L}
self.AT3KAMPFPLATZ.melde({id:'ring',raenge:raenge,boden:boden,wand:wand,vorn:vorn,plaetze:plaetze,leben:leben});
})();
