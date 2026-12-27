// WAS DIE DATEI TUT: 3D-Musterfigur, Schritt a (nur Probeseite figur3d-probe.html, das Spiel lädt sie nicht): baut aus den Daten eines Gladiators Kopf und Gesicht in 3D.
// Vorn liegt Bildpunkt für Bildpunkt das Originalgesicht aus face-shots.js (M.faceShot.paint, unverändert, nur der Kopf wird abgegriffen). Seiten, Hinterkopf, Ohren und Haar
// sind mit derselben Palette und Punktgröße dazugemalt: ein Bild von der Seite hell, eines dunkel (das Licht kommt wie im Original von links), eines von hinten.
// Das Netz ist ein Schädel mit Stirn, Augenhöhlen, Nase, Lippen, Kinn; Haar und Bart liegen als Schicht darauf. Lange Haare, Zopf, Zöpfe, Kamm, Knoten, Langbart sind eigene Teile.
// Maße: 1 Einheit = 1 Bildpunkt der Nahaufnahme. x nach rechts im Bild, y nach unten (0 = Scheitel), z zum Betrachter.
(function(root){
'use strict';
var BW=160,BH=144,OX=80,OY=30;      // Bildkachel; Ursprung des Kopfs darin (face-shots: cx 80, cy 10, dazu 20 Rand)
function hx(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}
function mix(a,b,k){var x=hx(a),y=hx(b);return'#'+x.map(function(v,i){return Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')}).join('')}
function farbe(c,f){return/^#[0-9a-f]{6}$/i.test(c||'')?c:f}
function kl(v,a,b){return Math.max(a,Math.min(b,v))}
function weich(a,b,v){v=kl((v-a)/(b-a),0,1);return v*v*(3-2*v)}
function hs(a,b){var n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
function lin(T,y){if(y<=T[0][0])return T[0][1];for(var i=1;i<T.length;i++)if(y<=T[i][0]){var a=T[i-1],b=T[i],u=(y-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u}return T[T.length-1][1]}
// weiche Linie durch Stützpunkte (Catmull-Rom), damit das Profil keine Ecken hat
function kurve(T,y){if(y<=T[0][0])return T[0][1];for(var i=1;i<T.length;i++)if(y<=T[i][0]){var p1=T[i-1],p2=T[i],p0=T[i-2]||p1,p3=T[i+1]||p2,h=p2[0]-p1[0],u=(y-p1[0])/h,m1=(p2[1]-p0[1])/((p2[0]-p0[0])||1)*h,m2=(p3[1]-p1[1])/((p3[0]-p1[0])||1)*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*p1[1]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*p2[1]+(u3-u2)*m2}return T[T.length-1][1]}

// ── Mienen: expression() des Spiels → Stimmung der Nahaufnahme. auf = Augenöffnung, falls anders als dort ──
var MIENEN={ruhig:{m:'calm'},wuetend:{m:'pain',auf:.62},angst:{m:'scared'},schmerz:{m:'pain'},schrei:{m:'roar',maul:1},bewusstlos:{m:'out'},tot:{m:'out',pale:.95},jubel:{m:'grin'},froh:{m:'confident'},muede:{m:'calm',auf:.5},fest:{m:'determined'}};
var AUSDRUCK={focused:'ruhig',angry:'wuetend',fear:'angst',pain:'schmerz',shout:'schrei',unconscious:'bewusstlos',dead:'tot',laugh:'jubel',happy:'froh',tired:'muede'};
var OFFEN={calm:1,confident:.75,grin:.45,determined:.8,scared:1.35,roar:.5,pain:.15,out:0};      // wie MOODS in face-shots.js

function same(g){var A=g.appearance||{},s=2166136261,q=String(A.faceSeed!=null?A.faceSeed:g.id!=null?g.id:'portrait'),i;for(i=0;i<q.length;i++)s=Math.imul(s^q.charCodeAt(i),16777619);return s>>>0}
function palette(g,pale){var A=g.appearance||{},sk=mix(farbe(A.skin,'#c19169'),'#c9c4b0',(pale||0)*.6),sh=mix(farbe(A.shade,'#875e43'),'#8a8778',(pale||0)*.6),h=farbe(A.hair,'#443025');
 return{outline:mix(sh,'#281b1b',.58),deep:mix(sh,'#3b2523',.4),shadow:mix(sh,'#794c3d',.2),half:mix(sk,sh,.38),skin:sk,warm:mix(sk,'#c98964',.25),light:mix(sk,'#f6d2a0',.3),bright:mix(sk,'#ffe0b2',.47),red:mix(sk,'#ad6054',.35),
  hair:h,hairDark:mix(h,'#100f13',.53),hairMid:mix(h,'#927255',.23),hairLight:mix(h,'#b79769',.36)}}
function flaeche(){var c=document.createElement('canvas');c.width=BW;c.height=BH;var q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;return q}

// ══════ Vorderseite: Originalgesicht ══════
// Der Kopf wird über den Haken onHead abgegriffen: dort ist er fertig gemalt, ohne Rumpf und Hintergrund. Zeit 13,26 = Lider zu, darüber kommen die Augen mit Blick
function vorn(M,g,K,o){o=o||{};var E=MIENEN[o.miene]||MIENEN.ruhig,q=flaeche(),t=13.2+.0+Math.floor((o.t||0)/4.4)*4.4,ziel=vorn.c||(vorn.c=document.createElement('canvas'));ziel.width=320;ziel.height=208;
 // Uhr so stellen, dass die Lider im Original zu sind, Schweiß und Tränen aber weiterlaufen
 t=4.4*(3+Math.floor(((o.t||0)*9)%40))+.05;
 M.faceShot.paint(ziel.getContext('2d'),320,208,{g:g,mood:E.m,yaw:o.yaw||0,clear:true,pale:E.pale||0,scar:(g.scars||[]).length>0,onHead:function(h){q.clearRect(0,0,BW,BH);q.drawImage(h.canvas,0,0)}},t);
 var auf=E.auf!=null?E.auf:OFFEN[E.m];if(auf>=.2||E.auf)augen(q,M,g,K,o,E.m,o.zu?0:auf);
 return q}
// Augen in denselben Kästchen wie eye() in face-shots.js, nur Blick und Lider frei (Vorbild augen() in gesicht.js)
function augen(q,M,g,K,o,mood,auf){var F=K.F,P=K.P;
 function R(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(OX+Math.round((o.yaw||0)*4)+x*K.sx+(o.yaw||0)*5),Math.round(OY+y*K.sy),Math.max(1,Math.round(w*K.sx)),Math.max(1,Math.round(h*K.sy)))}
 function auge(x,far){var w=(far?10:12)+(F.size-1)-(F.uneven&&far?Math.min(3,F.uneven):0)+(F.uneven>1&&!far?1:0),yy=27+(far?F.uneven:0),eh=auf<.2?0:Math.max(1,Math.round(auf*3)+(F.size===2&&auf>.5?1:0)+(F.bulge&&auf>.4?2:0)-(F.lid===1&&auf>.5?1:0));if(!eh)return;
  var gr=Math.max(1,Math.floor((w-5)/2)),dx=kl(Math.round((o.bx||0)*3)+(F.wall?(far?2:-2):0),-gr,gr);
  R(x+1,yy-1,w-2,eh+3,P.shadow);R(x,yy,w,1,P.deep);R(x+1,yy+1,w-2,eh,'#c6b89c');R(x+2,yy+1,w-4,Math.max(1,eh-1),'#e0d4b7');
  var kn=mood==='scared'||F.bulge,iw=kn?2:3,ix=x+Math.floor(w/2)-1+dx,ih=Math.min(eh,iw),iy=yy+1+kl(Math.floor((eh-ih)/2)+Math.round(o.by||0),0,Math.max(0,eh-ih));
  R(ix,iy,iw,ih,F.iris);R(ix+1,iy,1,ih,'#282c24');if(!kn)R(ix,iy,1,1,'#f5efcf');
  if(F.eyeBags){R(x+1,yy+eh+3,w-2,1,P.shadow);R(x+2,yy+eh+4,w-4,1,mix(P.shadow,'#6a4a6a',.35))}if(F.bulge)R(x+1,yy-1,w-2,1,P.deep);
  R(x,yy+1,1,Math.min(2,eh),P.red);R(x+w-1,yy+1,1,eh,P.deep);R(x+2,yy+eh+1,w-4,1,P.half);R(x+3,yy+eh+2,w-5,1,P.light);
  if(F.lid===-1&&eh>1){R(x+1,yy,w-2,2,P.half);R(x+1,yy+2,w-2,1,P.deep);R(x+2,yy-1,w-4,1,P.light)}else if(F.lid===1){R(x,yy,w,1,P.outline);R(x+w-2,yy-1,2,1,P.outline)}}
 auge(-22-F.gap,false);auge(9+F.gap,true)}

// ══════ Schädel ══════
// Umriss von vorn (Außenlinie aus face-shots.js), Profil von der Seite
var UML=[[-6,6],[-5,12],[-2,17],[0,20],[7,24.5],[14,28],[24,28.6],[34,29],[42,27.4],[49,26],[54,22],[59,18],[62,12.5],[65,6]];
var UMR=[[-6,7],[-5,12],[-2,17.5],[2,23],[8,26],[14,29],[26,28.7],[39,28],[45,26],[51,24],[55.5,20],[60,16],[62.5,11.5],[65,6]];
var FRONT=[[-6,-2],[-4,10],[0,19],[5,25],[11,29],[17,31],[22,31.4],[28,30],[34,30.4],[42,31],[48,31.4],[53,31],[57,30],[61,30],[64,27],[66,22]];
var HINTEN=[[-6,-6],[-4,-15],[0,-23.5],[5,-29.5],[11,-33.5],[18,-35.5],[26,-35.5],[34,-33],[41,-28.5],[46,-23.5],[50,-16],[54,-6],[58,4],[62,12],[66,18]];
var MITTE=[[-6,-4],[40,-4],[50,-2],[58,8],[66,20]];      // z der breitesten Stelle
var LANG={3:1,4:1},VOLL={1:1,2:1,3:1,4:1,6:1,8:1,9:1,11:1};
var DICKE={0:.5,1:1.6,2:2.4,3:2,4:2,5:0,6:2,7:0,8:1.6,9:2.6,10:1.6,11:1.8};

// ══════ Seiten und Hinterkopf malen ══════
function stift(q,K){var S={klasse:new Uint8Array(BW*BH)};
 S.poly=function(pts,c,kls,maske){var ps=pts.map(function(p){return[OX+p[0]*K.sx,OY+p[1]*K.sy]}),lo=1e9,hi=-1e9,i,j,y;ps.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])});
  for(y=Math.max(0,Math.floor(lo));y<Math.min(BH,Math.ceil(hi));y++){var xs=[];for(i=0,j=ps.length-1;i<ps.length;j=i++){var a=ps[j],b=ps[i];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]))}xs.sort(function(a,b){return a-b});
   for(i=0;i+1<xs.length;i+=2)for(var x=Math.max(0,Math.round(xs[i]));x<Math.min(BW,Math.round(xs[i+1]));x++)S.p(x,y,c,kls,maske)}};
 S.p=function(x,y,c,kls,maske){if(x<0||y<0||x>=BW||y>=BH)return;var k=y*BW+x;if(maske!=null&&S.klasse[k]!==maske)return;if(typeof c==='function'){c=c(x,y);if(!c)return}q.fillStyle=c;q.fillRect(x,y,1,1);if(kls!=null)S.klasse[k]=kls};
 S.R=function(x,y,w,h,c,kls,maske){var x0=Math.round(OX+x*K.sx),y0=Math.round(OY+y*K.sy);for(var i=0;i<Math.max(1,Math.round(w*K.sx));i++)for(var j=0;j<Math.max(1,Math.round(h*K.sy));j++)S.p(x0+i,y0+j,c,kls,maske)};
 return S}
// Strähnen folgen einem Richtungsfeld ab dem Wirbel; Lichtsträhnen oben, dunkle unten und am Rand
function straehnen(S,K,n,dir,saat,o){var P=K.P;o=o||{};for(var i=0;i<n;i++){var x=hs(i,saat)*BW,y=hs(i+.5,saat+3)*BH,l=(o.l||5)+hs(i,saat+7)*(o.l||5),h=(y-OY)/60,r=hs(i,saat+11),c=r<(LANG[K.st]?.3:.5)+h*.25?P.hairDark:r<.93?P.hairMid:P.hairLight;
  for(var k=0;k<l;k++){S.p(Math.round(x),Math.round(y),c,null,o.kls||1);var d=dir((x-OX)/K.sx,(y-OY)/K.sy);x+=d[0];y+=d[1]}}}
function stoppel(x,y,d,N,P){var g=(x+y*2)%4===0,b=mix(N.half,P.hair,.3+d*.45);return d<.25?(g?b:mix(N.skin,P.hair,.14)):g?mix(b,P.hairDark,.28+d*.2):(x*3+y)%7===0?mix(b,P.hair,.5):b}
function locken(S,K,m){var P=K.P;for(var j=-3;j<18;j++)for(var i=-14;i<15;i++){var x=OX+i*6+(j&1?3:0)+Math.round(hs(i,j)*2-1),y=OY+j*5+Math.round(hs(j,i)*2-1);if(x<4||y<4||x>=BW-4||y>=BH-4||S.klasse[y*BW+x]!==1)continue;
  [[-2,-3,5,1,P.hairDark],[-3,-2,7,4,P.hairDark],[-2,2,5,1,P.hairDark],[-2,-2,4,3,P.hair],[-1,-2,2,1,P.hairLight],[1,0,2,1,P.hairMid],[-1,1,1,1,P.hairMid]].forEach(function(a){for(var u=0;u<a[2];u++)for(var v=0;v<a[3];v++)S.p(x+a[0]+u,y+a[1]+v,a[4],null,1)})}}

// Seite: z waagrecht (Gesicht rechts). hell = seine rechte Seite (im Bild links, im Licht)
function seite(K,hell){var q=flaeche(),S=stift(q,K),P=K.P,F=K.F,st=K.st,bt=K.bt,N=hell?P:{outline:P.outline,deep:P.deep,shadow:mix(P.shadow,P.deep,.25),half:mix(P.half,P.shadow,.55),skin:P.half,warm:mix(P.warm,P.half,.45),light:P.warm,bright:P.light,red:mix(P.red,P.shadow,.3)};
 q.fillStyle=N.skin;q.fillRect(0,0,BW,BH);
 S.poly([[-46,-12],[-12,-12],[-20,4],[-22,30],[-14,46],[-10,60],[-46,60]],N.half);S.poly([[-46,6],[-34,6],[-30,30],[-24,46],[-14,60],[-46,60]],N.shadow);
 S.poly([[2,-8],[22,2],[24,12],[8,13],[-8,4]],N.light);S.poly([[6,-5],[17,1],[15,5],[4,2]],N.bright);
 S.poly([[9,15],[21,14],[22,23],[14,27],[8,23]],N.half);S.poly([[18,19],[27,18],[26,30],[19,29]],N.shadow);
 S.poly([[2,31],[14,29],[24,31],[25,36],[12,38],[2,36]],N.light);S.poly([[9,31],[19,31],[19,33],[8,34]],N.bright);
 S.poly([[3,38],[15,39],[24,40],[20,51],[12,52],[2,46]],N.half);S.poly([[8,41],[19,41],[16,49],[9,48]],N.shadow);
 S.poly([[-5,46],[3,47],[12,53],[24,57],[24,61],[10,57],[-6,51]],N.warm);S.poly([[-8,50],[4,53],[14,59],[28,63],[28,70],[-10,70]],N.shadow);S.poly([[-8,53],[6,57],[18,64],[18,70],[-10,70]],N.deep);
 if(F.chubby)S.poly([[6,34],[20,33],[24,42],[18,50],[6,46]],N.warm);if(F.pox)for(var i=0;i<16;i++)S.R(4+hs(i,3)*20,32+hs(i,5)*15,1,1,i%3?N.shadow:N.deep);
 // Hals (Teil „Hals“ liest darunter)
 S.poly([[-46,52],[34,52],[34,110],[-46,110]],N.half,0);S.poly([[-46,52],[-14,52],[-17,110],[-46,110]],N.shadow);S.poly([[-46,52],[34,52],[34,60],[10,64],[-8,60],[-46,56]],N.deep);
 S.poly([[-13,58],[-8,58],[5,82],[-1,82]],N.light);S.poly([[-8,58],[-6,58],[7,82],[5,82]],N.shadow);
 // Nase im Profil
 S.poly([[27,24],[34,24],[46,38],[46,47],[27,47]],N.half);S.poly([[31,24],[35,24],[46,38],[46,41],[38,39]],N.light);S.poly([[29,39],[35,38],[36,44],[30,46]],N.shadow);S.poly([[31,40],[34,39],[35,43],[31,44]],N.warm);S.R(35,43,4,1,N.deep);S.R(36,42,3,1,N.deep);S.poly([[36,39],[42,38],[42,41],[37,42]],F.redNose?mix(N.red,'#c24e44',.45):N.warm);
 // Haaransatz
 var yv=K.ansatz[hell?0:1],form=VOLL[st]||st===0?[[46,-20],[46,yv-3],[23,yv],[15,yv+3],[11,21],[10,33],[4,34],[4,25],[-3,21],[-10,24],[-12,40],[-15,49],[-20,56],[-27,58],[-46,58],[-46,-20]]:st===10?[[14,13],[12,21],[10,33],[4,34],[4,25],[-3,21],[-10,24],[-12,40],[-15,49],[-20,56],[-27,58],[-46,58],[-46,12],[-20,9]]:null;
 if(LANG[st])form=[[46,-20],[46,yv-3],[23,yv],[17,yv+4],[13,26],[12,40],[8,58],[-46,62],[-46,-20]];
 if(form){S.poly(form,P.hair,1);
  // ausgefranster Rand: je Spalte eine andere Länge
  if(!LANG[st])for(var z=-44;z<24;z++){for(var y=70;y>-8;y--){var X=Math.round(OX+z*K.sx),Y=Math.round(OY+y*K.sy);if(S.klasse[Y*BW+X]===1){var fr=Math.floor(hs(z,hell?2:9)*3);for(var f=1;f<=fr;f++)S.p(X,Y+f,z<-8||fr>1&&f<2?P.hairDark:P.hair,1);S.p(X,Y,P.hairDark,1);break}}}
  if(st===0){for(y=0;y<BH;y++)for(z=0;z<BW;z++)if(S.klasse[y*BW+z]===1){var yy=(y-OY)/K.sy,d=weich(4,22,yy+hs(z,y)*7);S.p(z,y,stoppel(z,y,d,N,P),1)}}
  else if(st===9)locken(S,K);
  else straehnen(S,K,LANG[st]?420:430,function(x,y){if(LANG[st]||st===11&&y>18)return[-.12+Math.sin(y*.2)*.15,1];if(st===8){var a=Math.atan2(8-y,-36-x);return[Math.cos(a),Math.sin(a)]}var b=Math.atan2(y+4,x+17);return st===2&&x>0?[.8,.55]:[Math.cos(b)*.9,Math.sin(b)*.9+.25]},hell?21:57,{l:LANG[st]?14:6});
  if(st===11)for(y=0;y<BH;y++)for(z=0;z<BW;z++){var yy2=(y-OY)/K.sy,zz=(z-OX)/K.sx,w=yy2-Math.abs(zz+4)*.12;if(S.klasse[y*BW+z]===1&&((Math.round(w*1)%6)+6)%6===0)S.p(z,y,P.hairDark,null,1)}
  // Lichtband oben, Schatten unten
  if(st!==0&&st!==9)for(z=-26;z<22;z++){var yb=Math.round(1+Math.pow(Math.abs(z+3)/13,2)*3);if(hs(z,5)<.75)S.R(z,yb,1,1+(hs(z,8)>.6?1:0),hell?P.hairLight:P.hairMid,null,1)}}
 if(st===5){S.poly([[-46,0],[-30,0],[-32,30],[-46,30]],mix(N.half,P.hair,.35))}
 // Bart: beginnt an der Kotelette und trifft vorn auf den gemalten Bart
 var B={1:[[4,31],[10,31],[13,41],[23,45],[46,45],[46,72],[22,66],[5,59],[-6,52],[-3,46]],3:[[27,54],[46,54],[46,72],[27,68]],5:[[27,54],[46,54],[46,72],[27,68]],6:[[-1,31],[8,27],[20,28],[27,32],[29,46],[24,57],[13,58],[4,54],[-3,46]]};B[2]=B[7]=[[4,29],[10,29],[13,38],[23,42],[46,46],[46,72],[22,67],[5,60],[-6,53],[-3,46]];
 if(B[bt]){if(bt===1){for(y=0;y<BH;y++);S.poly(B[1],function(x,y){return y%2===0&&(x+y%3)%3===0?mix(N.half,P.hair,.5):null},0)}
  else{S.poly(B[bt],P.hair,2);for(z=-10;z<30;z++)for(y=20;y<72;y++){X=Math.round(OX+z*K.sx);Y=Math.round(OY+y*K.sy);if(S.klasse[Y*BW+X]===2){if(hs(z,1)<.55)S.p(X,Y-1,P.hair,2);if(hs(z,4)<.6)S.p(X,Y,P.hairDark,2);break}}
   straehnen(S,K,420,function(x,y){return[.35,1]},hell?77:91,{l:3,kls:2});S.poly([[-8,52],[6,58],[22,64],[46,68],[46,76],[-10,76]],P.hairDark,null,2)}}
 // Ohr
 ohr(S,K,N,hell);
 return{q:q,k:S.klasse}}
function ohr(S,K,N,hell){var F=K.F,g=K.ohr[hell?0:1],R=S.R,y=33-g*9,h=g*18;
 S.poly([[-7,y+1],[-3,y-1],[1,y],[3,y+4],[3,y+h*.55],[0,y+h*.8],[-1,y+h],[-4,y+h],[-6,y+h*.7],[-9,y+h*.4],[-9,y+4]],N.deep,3);
 S.poly([[-6,y+2],[-3,y],[0,y+1],[2,y+4],[2,y+h*.5],[-1,y+h*.75],[-2,y+h-1],[-4,y+h-1],[-5,y+h*.68],[-8,y+h*.4],[-8,y+4]],N.warm,3);
 S.poly([[-5,y+5],[-2,y+3],[0,y+5],[0,y+h*.5],[-3,y+h*.68],[-4,y+h*.5],[-6,y+h*.38]],N.shadow,3);R(-3,y+h*.36,2,3*g,N.deep,3);R(-6,y+3,1,4,N.light,3);R(-4,y+1,3,1,N.light,3);R(-1,y+h*.4,1,3,N.light,3);R(-3,y+h-3,2,2,N.red,3);
 if(F.cauli){R(-6,y+2,3,3,N.warm,3);R(-2,y+4,3,3,N.half,3);R(-5,y+7,2,3,N.light,3)}}
function hinten(K){var q=flaeche(),S=stift(q,K),P=K.P,st=K.st,x,y;q.fillStyle=P.half;q.fillRect(0,0,BW,BH);
 S.poly([[-20,-6],[-2,-8],[4,10],[-4,34],[-18,34],[-26,12]],P.skin);S.poly([[-14,-2],[-5,-4],[-3,6],[-12,9]],P.light);S.poly([[10,-6],[34,0],[34,60],[12,60],[17,24]],P.shadow);
 S.poly([[-34,50],[34,50],[34,110],[-34,110]],P.half);S.poly([[-14,46],[-5,46],[-6,110],[-24,110]],P.skin);S.poly([[5,44],[34,44],[34,110],[6,110]],P.shadow);S.R(-1,50,2,26,P.shadow);if(K.F.doubleChin||K.st===7){S.R(-11,52,22,1,P.deep);S.R(-10,53,19,1,P.warm)}
 var form=VOLL[st]||st===0?[[-40,-20],[40,-20],[40,50],[15,54],[11,58],[-11,58],[-15,54],[-40,50]]:st===10?[[-40,13],[-22,8],[0,14],[22,8],[40,13],[40,50],[15,54],[11,58],[-11,58],[-15,54],[-40,50]]:null;if(LANG[st])form=[[-40,-20],[40,-20],[40,64],[-40,64]];
 if(form){S.poly(form,P.hair,1);if(!LANG[st])for(x=0;x<BW;x++)for(y=BH-1;y>0;y--)if(S.klasse[y*BW+x]===1){var fr=Math.floor(hs(x,31)*4);for(var f=1;f<=fr;f++)S.p(x,y+f,P.hairDark,1);S.p(x,y,P.hairDark,1);break}
  if(st===0){for(y=0;y<BH;y++)for(x=0;x<BW;x++)if(S.klasse[y*BW+x]===1){var d=weich(4,24,(y-OY)/K.sy+hs(x,y)*7);S.p(x,y,stoppel(x,y,d,P,P),1)}}
  else if(st===9)locken(S,K);else straehnen(S,K,480,function(x,y){if(LANG[st])return[x*.004,1];if(st===8){var b=Math.atan2(10-y,3-x);return[Math.cos(b),Math.sin(b)]}var a=Math.atan2(y-4,x*1.2);return[Math.cos(a)*.7,Math.sin(a)*.8+.4]},44,{l:LANG[st]?15:7});
  if(st===11)for(y=0;y<BH;y++)for(x=0;x<BW;x++)if(S.klasse[y*BW+x]===1&&(Math.abs(x-OX)<1||((Math.round((y-OY)/K.sy-Math.abs(x-OX)*.35)%6)+6)%6===0))S.p(x,y,P.hairDark);
  if(st!==0&&st!==9&&st!==10)for(x=-20;x<16;x++){var yb=Math.round(3+Math.pow((x+3)/12,2)*3);if(hs(x,15)<.8)S.R(x,yb,1,1+(hs(x,18)>.5?1:0),x<4?P.hairLight:P.hairMid,null,1)}}
 return{q:q,k:S.klasse}}
// Hals von vorn: dieselben Flächen wie in face-shots.js, ohne Bart
function halsVorn(K){var q=flaeche(),S=stift(q,K),P=K.P;q.fillStyle=P.half;q.fillRect(0,0,BW,BH);S.poly([[-13,40],[12,40],[14,76],[23,83],[-23,83],[-15,76]],P.half);S.poly([[-14,57],[-3,63],[-3,78],[-16,79]],P.light);S.poly([[3,63],[40,50],[40,90],[6,83]],P.shadow);S.poly([[-14,40],[14,40],[14,61],[12,65],[1,70],[-11,65],[-14,61]],P.deep);
 if(K.g.stature==='sumo'||K.F.doubleChin){S.R(-13,66,26,1,P.shadow);S.R(-11,71,22,1,P.deep);S.R(-8,63,14,1,P.light)}return{q:q}}
// Haarbild für lose Teile (Strähnen, Zöpfe, Langbart)
function strang(K){var q=flaeche(),S=stift(q,K),P=K.P;S.klasse.fill(1);q.fillStyle=P.hair;q.fillRect(0,0,BW,BH);if(K.st===9)locken(S,K);else straehnen(S,K,620,function(x,y){return[Math.sin(y*.13+x*.2)*.2,1]},5,{l:13});
 if(K.st===11){for(var k=0;k<14;k++){var y=-4+k*7,c=k%2?P.hair:P.hairDark;for(var x=-46;x<13;x+=1)for(var v=0;v<8;v++){var b=((x+300)%9)-4;if(v-Math.abs(b)*.5>=0&&y+v-Math.abs(b)*.5<74)S.R(x,y+v-2,1,1,v<1.6+Math.abs(b)*.5?mix(P.hairDark,'#100f13',.3):c)}for(x=-46;x<13;x+=9)S.R(x+2,y+2,2,2,P.hairLight)}S.R(-60,74,73,3,'#6b4a2a');S.R(-60,75,73,1,'#8a6238');S.R(-60,77,73,20,P.hair)}
 return{q:q,k:S.klasse}}

// ══════ Netz ══════
function Netz(){this.p=[];this.n=[];this.t=[];this.m=[];this.i=[]}      // p Lage, n Richtung für die Wahl des Bilds, t Teil (0 Schädel, 1 lose Haare, 2 Hals, 3 Ohr, 4 Nase, 5 Ohr von hinten), m Mund, i Dreiecke
Netz.prototype.v=function(x,y,z,a,b,c,t,m){this.p.push(x,y,z);this.n.push(a,b,c);this.t.push(t);this.m.push(m||0);return this.t.length-1};
Netz.prototype.gitter=function(nu,nv,f,zu){var a=[],i,j;for(j=0;j<=nv;j++)for(i=0;i<=nu;i++)a.push(f(i/nu,j/nv));var o=a[0];for(j=0;j<nv;j++)for(i=0;i<nu;i++){var k=o+j*(nu+1)+i;this.i.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1)}};
// Schlauch entlang eines Wegs, W: [x,y,z,rx,rz]; perlen = Einschnürungen (Zopf)
Netz.prototype.schlauch=function(W,ns,nl,t,perlen,platt){var N=this;function an(u){u*=W.length-1;var i=Math.min(W.length-2,Math.floor(u)),f=u-i,r=[];for(var k=0;k<5;k++)r.push(kurve(W.map(function(w,j){return[j,w[k]]}),i+f));return r}
 N.gitter(ns,nl,function(u,v){var a=an(v),w=u*Math.PI*2,k=v===0||v===1?.05:1,e=an(Math.max(0,v-.03)),h=an(Math.min(1,v+.03)),T=[h[0]-e[0],h[1]-e[1],h[2]-e[2]],l=Math.hypot(T[0],T[1],T[2])||1;T=T.map(function(q){return q/l});var V=[0,-T[2],T[1]],vl=Math.hypot(V[1],V[2])||1;V[1]/=vl;V[2]/=vl;var U=[T[1]*V[2]-T[2]*V[1],-T[0]*V[2],T[0]*V[1]];if(perlen)k*=.78+.3*Math.abs(Math.sin(v*perlen*Math.PI));var s=Math.sin(w)*a[3]*k,c=Math.cos(w)*a[4]*k;return N.v(a[0]+U[0]*s,a[1]+U[1]*s+V[1]*c,a[2]+U[2]*s+V[2]*c,Math.sin(w),0,Math.cos(w),t)})};

function kacheln(K,pale){var alt=K.P,B={};K.P=palette(K.g,pale);try{B.seiten=[seite(K,true),seite(K,false)];B.hinten=hinten(K);B.strang=strang(K);B.hals=halsVorn(K)}finally{K.P=alt}return B}
function blaesse(miene){var E=MIENEN[miene]||MIENEN.ruhig;return Math.max({scared:.35,out:.5}[E.m]||0,E.pale||0)}
function bauen(M,g){var A=g.appearance||{},s=same(g),W={sumo:[1.55,.95],giant:[1.18,1.2],dwarf:[1.28,.84]}[g.stature]||[1,1],K={g:g,sx:(.96+(s%9)*.01)*W[0],sy:(.98+((s>>>5)%5)*.01)*W[1],st:(A.style==null?1:A.style)%12,bt:(A.beard||0)%8,P:palette(g,0)};
 K.F=(M.faceTraits&&M.faceTraits(g))||{gap:0,size:1,uneven:0,lid:0,iris:'#6d7960',nose:1,chin:1,ears:1,jaw:0};var F=K.F,st=K.st,bt=K.bt,GN=g.nose;
 K.ohr=[-1,1].map(function(d){return F.ears===2||F.oneEar===d?1.18:F.ears===0?.72:.9});K.ohrAb=[-1,1].map(function(d){return F.ears===2||F.oneEar===d?8.5:F.ears===0?1.4:3.8});
 // Vorderbild einmal ruhig malen: Umriss über den Ohren und Haaransatz messen
 var bild=vorn(M,g,K,{}),D=bild.getImageData(0,0,BW,BH).data,haar=[K.P.hair,K.P.hairDark,K.P.hairMid,K.P.hairLight].map(hx);
 function px(x,y){var X=Math.round(OX+x*K.sx-.5),Y=Math.round(OY+y*K.sy-.5);if(X<0||Y<0||X>=BW||Y>=BH)return null;var k=(Y*BW+X)*4;return D[k+3]>200?[D[k],D[k+1],D[k+2]]:null}
 function istHaar(x,y){var c=px(x,y);return!!c&&haar.some(function(h){return Math.abs(h[0]-c[0])+Math.abs(h[1]-c[1])+Math.abs(h[2]-c[2])<4})}
 K.ansatz=[-1,1].map(function(d){var y=-4,n=0;for(var k=-4;k<32;k++)if(istHaar(d*22.5,k)){n=k;}else if(k>8&&n<k-2)break;return kl(n||12,9,24)});
 var oben=-5;for(var y=-22;y<2;y++){var n=0;for(var x=-16;x<=16;x++)if(px(x,y))n++;if(n>22){oben=y;break}}K.oben=oben;
 function breite(d,y){var T=d<0?UML:UMR,b=lin(T,y),yy=y;if(oben<-5&&y<8)b=lin(T,-5+(y-oben)*13/(8-oben));if(y<20&&st!==5){for(var x=31;x>b;x--)if(px(d*x,y)){b=Math.max(b,Math.min(31,x));break}}return b}
 var B0=kacheln(K,0);K.seiten=B0.seiten;K.hinten=B0.hinten;K.blass={0:B0};
 function kls(B,x,y){var X=kl(Math.round(OX+x*K.sx),1,BW-2),Y=kl(Math.round(OY+y*K.sy),1,BH-2),s=0;for(var i=-1;i<2;i++)for(var j=-1;j<2;j++){var c=B.k[(Y+j)*BW+X+i];if(c===1||c===2)s++}return s/9}
 function haarVorn(x,y){var s=0;for(var i=-1;i<2;i++)for(var j=-1;j<2;j++)if(istHaar(x+i,y+j))s++;return s/9}
 var dk=DICKE[st],bd={0:0,1:0,2:2.4,3:2,4:1.2,5:2,6:2.4,7:2.6}[bt];
 function SK(y){return F.jaw?F.jaw*(y<38?0:y<58?(y-38)/20:y<74?(74-y)/16:0):0}
 function nx(y){if(!GN)return 0;var k=GN.k!=null?GN.k:Math.abs(GN.bend||0),d=GN.dir||Math.sign(GN.bend||1)||1,t=GN.type||'schief';return t==='zickzack'?d*k*(y<35?Math.max(0,y-26)*.55:5-(y-35)*.95):t==='hoecker'?0:d*k*Math.max(0,y-30)*.8}
 // Gesichtsrelief: wie weit steht die Stelle vor oder zurück
 function relief(x,y){var z=0,a=Math.abs(x),e;z+=(F.ridge?3:1.9)*Math.exp(-Math.pow((y-22)/3.2,2))*weich(25,17,a)*(a<4?.6:1);e=Math.pow((a-15.5-F.gap*.5)/8.5,2)+Math.pow((y-29)/4.6,2);z-=(F.bulge?.8:3.1)*Math.exp(-e*1.1);
  z+=(F.cheek?2.2:1.3)*Math.exp(-Math.pow((a-18)/6,2)-Math.pow((y-36)/4,2));z-=(F.chubby?-1.8:1.7)*Math.exp(-Math.pow((a-16)/6,2)-Math.pow((y-46)/5,2));
  z+=1.7*Math.exp(-Math.pow(x/8,2)-Math.pow((y-52)/3.2,2));z+=(F.chin===0?-3:F.chin>=2?3.2:2)*Math.exp(-Math.pow(x/(F.chin>=2?10:7.5),2)-Math.pow((y-60)/4,2));return z}
 function nase(x,y){x-=nx(y);var b=lin(F.nose===2?[[24,2.6],[33,3.6],[38,7.5],[43,9.5],[47,8]]:F.nose===0?[[24,2.2],[35,3],[40,5.4],[44,5.6],[47,5]]:[[24,2.4],[35,3.4],[40,6.6],[44,7.4],[47,6]],y),h=kurve(F.nose===3?[[21,0],[25,1.6],[30,5.6],[36,8.2],[41,10],[44,7.5],[46.5,0]]:F.nose===2?[[22,0],[26,1.6],[33,4.6],[38,9.4],[42,11],[45,8],[47.5,0]]:[[22,0],[26,1.8],[33,5.2],[38,8.6],[41,9.6],[44,7],[46.2,0]],y);if(GN&&GN.type==='hoecker')h+=2.2*Math.exp(-Math.pow((y-31)/2.5,2));var u=Math.abs(x)/b;return u>=1.25?0:Math.max(0,h)*Math.pow(1-Math.pow(u/1.25,2),1.15)}
 var N=K.netz=new Netz(),NU=76,NV=60,TH=[];
 // Winkel: vorn dichter als hinten
 for(var i=0;i<=NU;i++){var u=i/NU*2-1;TH.push(Math.PI*(u+.16*Math.sin(u*Math.PI)*-1))}
 N.gitter(NU,NV,function(u,v){var th=TH[Math.round(u*NU)],vv=v<.5?.5*Math.pow(v*2,1.15):v,y=oben+(66-oben)*vv,yp=oben<-5&&y<8?-5+(y-oben)*13/(8-oben):y,s=Math.sin(th),c=Math.cos(th),d=s<0?-1:1,b=breite(d,y),z0=lin(MITTE,y),zf=kurve(FRONT,yp),zh=kurve(HINTEN,yp),e=c>0?2/2.5:2/2.15,
   x=d*b*Math.pow(Math.abs(s),e),z=c>0?z0+(zf-z0)*Math.pow(c,e):z0+(zh-z0)*Math.pow(-c,e);if(v===0||v===1){x*=.02;z=z0+(z-z0)*.02}
   var na=x/(b*b),nz=(z-z0)/Math.pow(c>0?zf-z0:zh-z0,2)*1,l=Math.hypot(na,nz)||1;na/=l;nz/=l;
   // Vorderbild nur, solange es nicht um die Kante gezogen wird
   var fr=c>0&&Math.abs(x)<b*.83?1:0,w=fr?weich(b*.83,b*.7,Math.abs(x)):0,t=0,mu=0,zs=z;
   if(c>0){z+=relief(x,y)*weich(0,.45,c);var no=nase(x,y);z+=no;if(no>.6&&Math.abs(x-nx(y))>1.6)t=4;mu=Math.exp(-Math.pow(x/10,4)-Math.pow((y-54.5)/6.5,4))}
   // Haar und Bart liegen als Schicht auf; die gemessene Breite enthält das Haar schon, darum Haut dort zurück
   var hv=c>0?haarVorn(x,y)*(w):0,B=K.seiten[d<0?0:1],hsd=c<-.45?kls(K.hinten,x,y):kls(B,zs,y),h=c>0?hv+hsd*(1-w):hsd,dd=y<26||c<.2?dk:bd,sch=kls(B,-4,y)*dk;if(y<22)x-=d*Math.min(sch,Math.abs(x))*Math.abs(s);x+=na*h*dd;z+=nz*h*dd;if(y<4&&!(v===0))y-=0;
   if(st===9&&h>.4){var bk=(hs(Math.round(x/5),Math.round(y/5)+Math.round(z/5)*7)-.4)*2.2;x+=na*bk;z+=nz*bk}
   return N.v((x+SK(y))*K.sx,y*K.sy,z*K.sx,na,0,fr&&c>0?1:c<0&&nz<-.72&&y<47?-1:0,t,mu)});
 // Hals bis zum Ansatz der Schultern
 var HB=[[40,12.5],[56,13.5],[66,14],[74,15.5],[78,18],[82,22.5]],HV=[[40,0],[56,6],[66,7],[76,7],[82,9]],HH=[[40,-24],[50,-25],[60,-23],[70,-23],[82,-27]];
 N.gitter(36,16,function(u,v){var th=(u*2-1)*Math.PI,y=40+42*v,s=Math.sin(th),c=Math.cos(th),b=lin(HB,y),z0=-8,x=b*Math.sign(s)*Math.pow(Math.abs(s),.92),z=c>0?z0+(lin(HV,y)-z0)*Math.pow(c,.9):z0-(lin(HH,y)-z0)*-1*Math.pow(-c,.9);return N.v(x*K.sx,y*K.sy,z*K.sx,s,0,c>.42?1:c<-.6?-1:0,2)});
 // Ohren: gewölbte Muschel mit Rand
 [-1,1].forEach(function(d){var g=K.ohr[d<0?0:1],ab=K.ohrAb[d<0?0:1],y0=33-g*9;if(LANG[st])ab+=1.2;N.gitter(18,7,function(u,v){var w=u*Math.PI*2,r=[1,1,.99,.93,.8,.6,.4,.02][Math.round(v*7)],a=[0,.55,.9,1.02,.86,.5,.32,.28][Math.round(v*7)],cz=-3,ry=9.2*g,rz=6*g,yy=Math.cos(w),zz=Math.sin(w),sp=yy<-.2?.75:1,y=33+yy*-ry*r*(yy<0?1.02:.98),z=cz+zz*rz*r*(yy<0?.62+.38*(1+yy):1)-1,xb=lin(d<0?UML:UMR,33)-1.5,kipp=(z+3)*-.22;return N.v(d*(xb+(ab+kipp)*a)*K.sx,y*K.sy,z*K.sx,d,0,v>.12&&v<.3&&zz>.2?1:0,v<.3?5:3)})});
 // ── lose Haare ──
 if(LANG[st]){// Vorhang von der einen Schläfe hinten herum zur anderen
  [0,1].forEach(function(innen){N.gitter(54,18,function(u,v){var th=(.40+u*1.2)*Math.PI,s=Math.sin(th),c=Math.cos(th),fr=hs(Math.round(u*54),7)*6,y=14+(61+(Math.abs(c)>.7?-4:0)-fr)*v,b=lin([[14,29.5],[30,32],[50,32.5],[77,30]],y),hi=lin([[14,-35.5],[26,-37.5],[45,-34.5],[60,-32],[77,-33]],y),z0=-6,wl=Math.sin(u*70)*.5,k=innen?.88:1,x=(b+wl)*k*s*(1),z=c>0?z0+17*Math.pow(c,.8)*k:z0+(hi+wl-z0)*k*Math.pow(-c,.86);return N.v(x*K.sx,y*K.sy,z*K.sx,s,0,c>.05?1:c,1)})})}
 if(st===4){N.schlauch([[0,2,-14,2,2],[0,-5,-15,5,5],[0,-9,-15,7.5,7],[0,-13,-15,6,6],[0,-16,-15,1,1]],14,10,1)}
 if(st===8)N.schlauch([[2,13,-30,2.5,2.5],[8,9,-36,3.4,3.4],[16,10,-39,5,5],[24,17,-37,5.6,6],[30,30,-31,5,6],[31,48,-27,4.2,5.4],[29,64,-25,3,3.8],[26.5,74,-24,1,1]],12,26,1);
 if(st===11)[-1,1].forEach(function(d){N.schlauch([[d*27,18,-1,3,3.5],[d*30,28,5,4.8,4.4],[d*30,46,7,4.8,4.4],[d*30,64,8,4.6,4.2],[d*29,75,8,2.8,2.8],[d*29,82,8,2.8,2.6]],10,44,1,9)});
 if(st===5){// Kamm von der Stirn bis in den Nacken, sitzt auf dem Schädelprofil
  var PR=[];for(var yk=12;yk>=-6;yk-=1.5)PR.push([kurve(FRONT,yk),yk]);for(yk=-6;yk<=44;yk+=2)PR.push([kurve(HINTEN,yk),yk]);var LP=[0];for(i=1;i<PR.length;i++)LP.push(LP[i-1]+Math.hypot(PR[i][0]-PR[i-1][0],PR[i][1]-PR[i-1][1]));var ges=LP[LP.length-1];
  var auf=function(l){l=kl(l,0,ges);for(var i=1;i<LP.length-1&&LP[i]<l;i++);var u=(l-LP[i-1])/(LP[i]-LP[i-1]);return[PR[i-1][0]+(PR[i][0]-PR[i-1][0])*u,PR[i-1][1]+(PR[i][1]-PR[i-1][1])*u]};
  N.gitter(8,46,function(u,v){var w=u*2-1,l=v*ges,m=auf(l),a=auf(l-7),b=auf(l+7),tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,nz=-ty/tl,ny=tx/tl,j=Math.round(u*8),ho=[-3,5,10,12.4,13,12.4,10,5,-3][j];if(ny>0&&m[1]<5&&Math.abs(tx)>Math.abs(ty)){nz=-nz;ny=-ny}if(m[1]>4&&nz*(m[0]+4)<0){nz=-nz;ny=-ny}
   ho=ho<0?ho:ho*lin([[0,.12],[.1,.6],[.24,1],[.55,1],[.85,.5],[1,.08]],v)+(j>2&&j<6?(hs(Math.round(v*46),3)-.5)*2.4:0);var x=[-5.5,-6.4,-5.4,-3,0,3,5.4,6.4,5.5][j];return N.v(x*K.sx,(m[1]+ny*ho)*K.sy,(m[0]+nz*ho)*K.sx,Math.sign(w),0,v<.3?1:Math.abs(w)<.8?-1:0,1)})}
 if(bt===7)N.schlauch([[0,49,17,20,12],[0,55,18,22,15],[0,62,19,20.5,14.5],[0,69,20.5,17,12],[0,76,22,12.5,9.5],[0,82,23,7,6.5],[0,87,23.5,1,1]],18,16,1);
 if(bt===5)N.schlauch([[0,56,29,6,4],[0,62,30,5.5,4.5],[0,68,30.5,3.8,3.6],[0,74.5,31,.8,.8]],10,8,1);
 if(bt===3)N.schlauch([[0,57,28,6,4],[0,63,28.5,5.5,4.5],[0,67.5,28.5,1.5,1.5]],10,6,1);
 if(F.doubleChin||g.stature==='sumo')N.schlauch([[0,50,6,14,13],[0,59,8,15.2,14.5],[0,66,6,13.8,13],[0,71.5,1,9,8]],20,9,0);
 return K}

// ══════ Bilder zusammensetzen: 6 Kacheln nebeneinander (vorn, Seite hell, Seite dunkel, hinten, Strang, Hals vorn) ══════
// Vorn: der gemalte Umriss kommt weg (ihn zieht der Zeichner rund um die 3D-Form), leere Punkte werden aus der Zeile aufgefüllt und mit Deckkraft 128 markiert
function vornFertig(M,K,o){var q=vorn(M,K.g,K,o),P=palette(K.g,blaesse(o.miene)),I=q.getImageData(0,0,BW,BH),D=I.data,ol=hx(P.outline),mund=['#32191a','#854943','#ac635a',P.red].map(hx),x,y,k,d;      // Schweiß (grüner als rot) und Mund werden nie nach außen verlängert

 for(y=0;y<BH;y++){for(d=-1;d<2;d+=2){var c=-1;for(x=d<0?OX:OX;x>=0&&x<BW;x+=d){k=(y*BW+x)*4;var aus=D[k+3]<200,um=!aus&&Math.abs(D[k]-ol[0])+Math.abs(D[k+1]-ol[1])+Math.abs(D[k+2]-ol[2])<3&&Math.abs(x-OX)>17*K.sx;if(aus||um){if(c>=0){D[k]=D[c];D[k+1]=D[c+1];D[k+2]=D[c+2];D[k+3]=aus?128:255}}else if(D[k+1]<=D[k]&&!mund.some(function(h){return Math.abs(D[k]-h[0])+Math.abs(D[k+1]-h[1])+Math.abs(D[k+2]-h[2])<4}))c=k}}}
 for(x=0;x<BW;x++){var e=-1;for(y=0;y<OY+16;y++){k=(y*BW+x)*4;if(D[k+3]<200){continue}if(Math.abs(D[k]-ol[0])+Math.abs(D[k+1]-ol[1])+Math.abs(D[k+2]-ol[2])<3){if(e<0)e=y}else{if(e>=0)for(var j=e;j<y;j++){var m=(j*BW+x)*4;D[m]=D[k];D[m+1]=D[k+1];D[m+2]=D[k+2]}break}}}
 // ebenso der dunkle Rand von Haar und Bart: höchstens 3 bis 4 Punkte tief von außen
 var hd=hx(P.hairDark),hh=hx(P.hair),tief=new Uint8Array(BW*BH);for(var r=1;r<5;r++)for(y=1;y<(r<4?BH-1:OY+30);y++)for(x=1;x<BW-1;x++){k=y*BW+x;if(Math.abs(x-OX)>27*K.sx&&y>OY+20||K.bt===7&&y>OY+54)continue;if(tief[k]||D[k*4+3]<200||Math.abs(D[k*4]-hd[0])+Math.abs(D[k*4+1]-hd[1])+Math.abs(D[k*4+2]-hd[2])>3)continue;if([k-1,k+1,k-BW,k+BW].some(function(j){return r===1?D[j*4+3]<200:tief[j]===r-1}))tief[k]=r}
 if(K.bt===2||K.bt>5)for(y=OY+Math.round(30*K.sy);y<OY+58*K.sy;y++)for(d=-1;d<2;d+=2){var rd=Math.round(OX+d*lin(d<0?UML:UMR,(y-OY)/K.sy)*K.sx),tr=-1;for(j=0;j<9;j++){k=y*BW+rd-d*j;var hb=[P.hair,P.hairDark,P.hairMid].map(hx).some(function(h){return Math.abs(D[k*4]-h[0])+Math.abs(D[k*4+1]-h[1])+Math.abs(D[k*4+2]-h[2])<4});if(hb){tr=j;break}}if(tr>=0)for(j=-3;j<tr;j++)tief[y*BW+rd-d*j]=9}
 for(k=0;k<BW*BH;k++)if(tief[k]){D[k*4]=hh[0];D[k*4+1]=hh[1];D[k*4+2]=hh[2]}
 q.putImageData(I,0,0);return q}
// Seiten: an der Naht laufen die Punkte des Vorderbilds je Zeile verschieden weit in die Seite hinein (nur gleiche Art auf gleicher Art)
function saetze(M,K,o){o=o||{};var pa=blaesse(o.miene),B=K.blass[pa]||(K.blass[pa]=kacheln(K,pa)),c=document.createElement('canvas');c.width=BW*6;c.height=BH;var q=c.getContext('2d',{willReadFrequently:true}),v=vornFertig(M,K,o||{}).getImageData(0,0,BW,BH),V=v.data;
 var haar=[K.P.hair,K.P.hairDark,K.P.hairMid,K.P.hairLight].map(hx);
 q.putImageData(v,0,0);B.seiten.forEach(function(S,n){var d=n?1:-1,I=S.q.getImageData(0,0,BW,BH),D=I.data;for(var y=0;y<BH;y++){var yy=(y-OY)/K.sy;if(yy<0||yy>62)continue;var b=lin(d<0?UML:UMR,yy)*.83*K.sx,z0=lin(MITTE,yy),zs=z0+(kurve(FRONT,yy)-z0)*Math.pow(1-Math.pow(.83,2.5),.4),X=Math.round(OX+d*b-(d<0?0:1)),kv=(y*BW+X)*4,ha=haar.some(function(h){return Math.abs(h[0]-V[kv])+Math.abs(h[1]-V[kv+1])+Math.abs(h[2]-V[kv+2])<4}),l=2+Math.floor(hs(y>>1,n+3)*7);if(V[kv+1]>V[kv])continue;      // Schweiß und Tränen laufen nicht in die Seite
   
   for(var i=-14;i<l;i++){var Z=Math.round(OX+zs*K.sx-i),k=(y*BW+Z)*4,art=S.k[y*BW+Z];if(Z<0||Z>=BW||i<0&&art===0&&zs*K.sx-i>27*K.sx||art===3)continue;if((art===1||art===2)!==ha||art===2&&i>1)continue;D[k]=V[kv];D[k+1]=V[kv+1];D[k+2]=V[kv+2]}}
  q.putImageData(I,BW*(n+1),0)});
 q.drawImage(B.hinten.q.canvas,BW*3,0);q.drawImage(B.strang.q.canvas,BW*4,0);q.drawImage(B.hals.q.canvas,BW*5,0);return c}
root.AT3FIGUR3D=Object.assign(root.AT3FIGUR3D||{},{kopf:{bauen:bauen,bilder:saetze,vorn:vorn,vornFertig:vornFertig,MIENEN:MIENEN,AUSDRUCK:AUSDRUCK,BW:BW,BH:BH,OX:OX,OY:OY}});
})(typeof window!=='undefined'?window:self);
