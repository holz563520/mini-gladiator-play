// WAS DIE DATEI TUT: Profilbild-Varianten nach Klima und Biom (AT3 Schritt PV12): Wüste (Turban, Wüstentuch, Burnus, Dünen, Sand), Schnee (Pelzmütze, Pelzmantel,
// Schneewald, Frost), Sumpf (Schilfhut, Schilfumhang, Moor, Mückenstiche), Küste (Südwester, Fischerhemd, Hafen, Salzkruste). Daten und Anteile in daten/portrait-var-klima.json,
// hier nur die Zeichner. Meldet jede Variante bei PORTRAIT.variante (PV0) an; fehlt PORTRAIT noch, kommt sie in root.PV_WARTE (PV0 holt sie nach).
// Wahl nur, wenn wenn.biom zum Ort der Person passt (sonst wie bisher). zeichne(Z) je Ebene: 'kopf' (Kopfbedeckung, Gesichtsspuren), 'rumpf' (Kleidung, Kleiderspuren),
// 'hinten' (Hintergrund 160 × 104, dunkler Rand wie PB1 hintergrund()). Farben nur aus AT3-64 (Test at3-pv12), Zufall nur aus Z.zz (fest je Person), kein Zustand.
// Kosten: einmal je Person und Ebene (PB1 zeichnet die Ebenen vor), Hintergrund rund 1.500 Pixelblöcke, Kopf und Kleid je wenige Hundert.
(function(root){
'use strict';
var DATEI='daten/portrait-var-klima.json';
function P(){return root.PORTRAIT||root.AT3PORTRAIT||null}
function T(Z,c){return Z.toene?Z.toene(c):P()._zeichner.toene(c)}
// Form mit eigenem Pixelstift (R verschiebt in Kopf- oder Rumpfmaße); ohne PB1-Werkzeug einfache Füllung
function F(R,y0,y1,fn,Tn,o){var p=P();if(p&&p._zeichner&&p._zeichner.form){p._zeichner.form(R,y0,y1,fn,Tn,o);return}
 for(var y=y0;y<=y1;y++){var s=fn(y);if(s)R(s[0],y,s[1]-s[0],1,Tn.m)}}
function kasten(R,x,y,w,h,Tn){R(x-1,y-1,w+2,h+2,Tn.o);R(x,y,w,h,Tn.m);R(x,y,w,1,Tn.l);R(x,y,1,h,Tn.l);R(x+w-1,y+1,1,h-1,Tn.d);R(x+1,y+h-1,w-1,1,Tn.d)}
function linie(R,x0,y0,x1,y1,c){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(var i=0;i<=n;i++)R(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,1,1,c)}
// Pixelstifte: Kopf (folgt der Kopfdrehung über x0, Gesicht über fx) und Rumpf (x relativ zur Mitte)
function RK(Z){return function(x,y,w,h,c){Z.r(Z.x0+x,Z.ky(y),w,h,c)}}
function RG(Z){return function(x,y,w,h,c){Z.r((Z.fx!=null?Z.fx:Z.x0)+x,Z.ky(y),w,h,c)}}
function RR(Z){return function(x,y,w,h,c){Z.r(Z.x0+x,y,w,h,c)}}
// Maße wie PB1 (portraitbild.js schulter, kragen)
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}
function kuppel(R,y0,y1,hw,Tn,o){F(R,y0,y1,function(y){var u=(y1-y)/(y1-y0+1),w=hw*Math.sqrt(Math.max(0,1-u*u));return[-w,w]},Tn,o||{glanz:1})}
function schlag(R,Z,y,hw){for(var x=-hw;x<hw;x++){R(x,y,1,1,Z.schatten);if((x+y)%2)R(x,y+1,1,1,Z.schatten)}}   // Schatten der Kopfbedeckung auf der Stirn
function hals(Z,R,tief){for(var y=80;y<104;y++){var ih=kragen(y,tief);if(!ih)break;R(-ih,y,ih*2,1,Z.haut);R(4,y,Math.max(1,ih-4),1,Z.schatten)}}
function rumpf(Z,R,Tn,tief){F(R,80,103,function(y){var hw=schulter(y),io=kragen(y,tief);return[-hw,hw,io?[-io,io]:null]},Tn,{lo:.2,hi:.66})}
// dunkler Rand wie PB1, damit das Gesicht vorn steht
function rand(Z){var q=Z.q;if(!q||!q.createRadialGradient)return;var g=q.createRadialGradient(74,44,18,80,52,104);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(8,6,4,.62)');
 q.save();q.setTransform(1,0,0,1,0,0);q.fillStyle=g;q.fillRect(0,0,160,104);q.restore()}
// Himmel: volle Zeilen, Übergang im Schachbrett (wenige Blöcke)
function himmel(r,y0,y1,a,b){var m=(y0+y1)>>1,y,x;for(y=y0;y<y1;y++)r(0,y,160,1,y<m?a:b);for(y=m-1;y<m+1;y++)for(x=(y&1);x<160;x+=2)if((y<m)===((x>>1)%2===0))r(x,y,1,1,y<m?b:a)}

var ZEICHNER={
 // ── Wüste ──
 turban:function(Z){if(Z.ebene!=='kopf')return;var R=RK(Z),Ta=T(Z,'#f6ecd0'),Tb=T(Z,'#d8c499'),Tc=T(Z,'#224a63'),x,y,k;
  schlag(R,Z,12,27);
  // Tuchende rechts hinter dem Ohr, ausgefranst
  F(R,4,30,function(y){var w=7-Math.max(0,y-20)*.3;return[29,29+w]},Tb,{lo:.2,hi:.6});for(x=29;x<36;x++)if(Z.zz(x)<.6)R(x,31,1,1+Math.round(Z.zz(x+40)*3),Tb.d);
  kuppel(R,-23,11,34,Ta);
  // Wickelbahnen: schräge Rillen, nur innerhalb der Kuppel
  for(k=0;k<7;k++)for(x=-33;x<=33;x+=5){y=-19+k*5+Math.round((x+33)*.2);if(y>10)continue;var u=(11-y)/35,w=34*Math.sqrt(Math.max(0,1-u*u));if(Math.abs(x)>w-2||Math.abs(x+5)>w-2)continue;
   R(x,y,5,1,Tb.d);R(x+1,y+1,3,1,Ta.l)}   // Rillen in Stücken zu 5, schräg versetzt
  for(x=-33;x<=33;x+=2)if(Z.zz(x+90)<.4)R(x,11,1,1,Tb.m);   // ungleicher Saum
  kasten(R,-3,-3,6,6,Tc);R(-2,-2,1,1,Tc.h);R(-5,3,10,1,Tb.d)},
 wuestentuch:function(Z){if(Z.ebene!=='kopf')return;var R=RK(Z),Ta=T(Z,'#d8c499'),Tb=T(Z,'#b49c6c'),To=T(Z,'#24201d'),x,s;
  schlag(R,Z,12,26);
  for(s=-1;s<=1;s+=2)F(R,6,64,function(y){var a=33+Math.min(5,(y-6)*.12),w=8+(y>36?(y-36)*.22:0);return s<0?[-a,-a+w]:[a-w,a]},s<0?Ta:Tb,{lo:.25,hi:.7});
  for(s=-1;s<=1;s+=2)for(x=0;x<15;x++){var fx=s<0?-38+x:24+x;if(Z.zz(x+(s+1)*20)<.7)R(fx,65,1,1+Math.round(Z.zz(x+70+s*5)*4),Tb.d)}   // Fransen
  kuppel(R,-14,10,32,Ta);
  for(x=-22;x<=22;x+=8)linie(R,x,-9+Math.abs(x)*.2,Math.round(x*1.15),6,Ta.d);
  F(R,2,4,function(){return[-31,31]},To,{unten:1});F(R,6,8,function(){return[-32,32]},To,{unten:1});R(-30,2,60,1,To.l);R(-31,6,62,1,To.l)},
 burnus:function(Z){var R=RR(Z),x,y,i;
  if(Z.ebene==='rumpf'){var Tb=T(Z,'#b49c6c'),Ts=T(Z,'#5f3d23'),Tk=T(Z,'#8a7349');
   hals(Z,R,-6);rumpf(Z,R,Tb,-6);
   for(i=0;i<4;i++){var sx=[-44,-30,26,40][i];for(y=80;y<104;y++){if(Math.abs(sx)+2>schulter(y)-1)continue;R(sx,y,3,1,Ts.m);R(sx,y,1,1,Ts.l);R(sx+2,y,1,1,Ts.d)}}
   // Kapuze im Nacken: Wulst um den Halsausschnitt
   F(R,77,88,function(y){var io=kragen(y,-6),aw=(io||0)+7-Math.max(0,y-84)*1.2;return aw<2?null:[-aw,aw,io?[-io,io]:null]},Tk,{lo:.2,hi:.6});
   for(y=79;y<88;y+=2){var io2=kragen(y,-6);if(io2)R(io2+3,y,1,1,Tk.d)}
   kasten(R,-2,93,4,4,T(Z,'#c8963e'));for(i=0;i<5;i++)R(-1,98+i,1,1,i%2?Ts.d:Ts.m)}},
 duene:function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,L,d;
  himmel(r,0,60,'#f0c868','#f6ecd0');
  for(y=-9;y<=9;y++){var w=Math.round(Math.sqrt(81-y*y));r(34-w,18+y,w*2,1,Math.abs(y)>7||w<3?'#e8cc70':'#f6ecd0')}   // tiefe Sonne
  L=[[50,.045,7,1.3,'#d8c499','#f6ecd0','#b49c6c'],[66,.06,6,4.1,'#b49c6c','#d8c499','#8a7349'],[84,.035,8,2.2,'#8a7349','#b49c6c','#5a4a30']];
  L.forEach(function(l){for(x=0;x<160;x++){y=Math.round(l[0]+Math.sin(x*l[1]+l[3])*l[2]+Math.sin(x*l[1]*2.7)*2);d=Math.cos(x*l[1]+l[3]);r(x,y,1,104-y,l[4]);r(x,y,1,1,l[5]);if(d<0)r(x,y+1,1,3,l[6])}});
  for(i=0;i<40;i++)r(Z.zz(i)*160,40+Z.zz(i+50)*18,2,1,'#e8cc70');   // Flimmern
  // halb versunkene Amphore
  var A=T(Z,'#9e774f');F(r,78,92,function(y){var w=y<81?2:y<84?3:6-Math.abs(y-89)*.4;return[124-w,124+w+2]},A,{lo:.2,hi:.6});r(122,76,6,2,'#5f3d23');r(127,80,4,1,'#5f3d23');
  for(x=114;x<138;x++)r(x,91+Math.round(Math.sin(x*.5)),1,2,'#8a7349');
  rand(Z)},
 sand:function(Z){var i,x,y;
  if(Z.ebene==='kopf'){var R=RG(Z);R(-3,38,6,5,'#e05a34');R(-2,39,2,1,'#f4c8a0');
   for(i=0;i<26;i++){x=-22+Z.zz(i)*44;y=i<12?20+Z.zz(i+30)*4:-2+Z.zz(i+30)*9;if(i<12&&Math.abs(x)<6)x+=x<0?-6:6;R(x,y,1,1,i%2?'#d8c499':'#b49c6c')}}
  else if(Z.ebene==='rumpf'){var Rr=RR(Z);for(i=0;i<30;i++)Rr(-44+Z.zz(i+100)*88,86+Z.zz(i+130)*17,1+(i%4?0:1),1,i%2?'#d8c499':'#b49c6c')}},
 // ── Schnee ──
 pelzmuetze:function(Z){if(Z.ebene!=='kopf')return;var R=RK(Z),Tf=T(Z,'#7e5836'),Tr=T(Z,'#8c1a10'),x,y,i,s;
  schlag(R,Z,13,27);
  for(s=-1;s<=1;s+=2){F(R,8,48,function(y){var w=y>40?9-(y-40)*.6:9;return s<0?[-37,-37+w]:[37-w,37]},Tf,{lo:.25,hi:.7});linie(R,s*33,48,s*31,62,'#3e3934')}
  kuppel(R,-20,2,25,Tr);
  F(R,-3,12,function(y){var w=y<3?27+(y+3)*1.3:35;return[-w,w]},Tf,{unten:1,lo:.2,hi:.7});
  for(i=0;i<80;i++){x=-34+Z.zz(i)*68;y=-1+Z.zz(i+100)*12;R(x,y,1,2,i%3?Tf.l:Tf.d)}
  for(s=-1;s<=1;s+=2)for(i=0;i<16;i++)R(s*(29+Z.zz(i+200+s)*7)-(s<0?1:0),12+Z.zz(i+230+s)*34,1,2,i%2?Tf.l:Tf.d);
  for(x=-33;x<=33;x+=2){var ob=Math.abs(x)>27?Math.round((Math.abs(x)-27)/1.3)-3:-3;R(x,ob-Math.round(Z.zz(x+300)*3),1,3,Tf.m);R(x,13,1,1+Math.round(Z.zz(x+350)*2),Tf.d)}},   // zottiger Rand
 pelzmantel:function(Z){if(Z.ebene!=='rumpf')return;var R=RR(Z),Tm=T(Z,'#5f3d23'),Tf=T(Z,'#c09a6c'),Tk=T(Z,'#d2cbbe'),y,i;
  hals(Z,R,2);rumpf(Z,R,Tm,2);
  F(R,77,97,function(y){var io=kragen(y,2),aw=(io||0)+17-Math.max(0,y-89)*2.2;return aw<3?null:[-aw,aw,io?[-io,io]:null]},Tf,{lo:.25,hi:.7});
  for(i=0;i<90;i++){y=78+Math.floor(Z.zz(i)*19);var io=kragen(y,2)||0,aw=io+17-Math.max(0,y-89)*2.2;if(aw<=io+1)continue;var x=io+Z.zz(i+70)*(aw-io);R(Z.zz(i+140)<.5?-x:x-1,y,1,2,i%3?Tf.l:Tk.m)}
  for(y=99;y<104;y+=4)kasten(R,-6,y,4,2,Tk);   // Knochenknebel unter dem Kragen
  for(y=78;y<97;y+=2){var io3=kragen(y,2)||0,aw3=io3+17-Math.max(0,y-89)*2.2;if(aw3>io3+2){R(-aw3-1-Math.round(Z.zz(y)*2),y,2,1,Tf.m);R(aw3-1+Math.round(Z.zz(y+9)*2),y,2,1,Tf.d)}}},
 schneewald:function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,k;
  himmel(r,0,70,'#6093a8','#8ec0cc');
  for(x=0;x<160;x+=2){y=Math.round(48-Math.abs(((x*1.3)%70)-35)*.6-Math.sin(x*.11)*3);r(x,y,2,70-y,'#a69f95');if(y<38)r(x,y,2,3,'#f6ecd0')}   // ferne Gipfel
  r(0,72,160,32,'#d2cbbe');for(i=0;i<40;i++)r(Z.zz(i)*160,73+Z.zz(i+40)*30,6+Z.zz(i+80)*10,1,i%3?'#f6ecd0':'#8ec0cc');
  [[14,30],[40,22],[64,34],[100,26],[128,20],[150,32]].forEach(function(b,j){var bx=b[0],top=b[1],h=78-top;r(bx-1,74,3,6,'#2a180a');
   for(k=0;k<3;k++){var y0=top+k*h/4,y1=y0+h/3;for(y=Math.round(y0);y<y1;y+=2){var w=Math.round((y-y0)*.55+2+k);r(bx-w,y,w*2+1,2,'#172907');r(bx-w,y,1,2,'#273e0d');
     if(y===Math.round(y0)+1||Z.zz(j*40+y)<.15)r(bx-w+1,y,Math.max(1,w),1,'#f6ecd0')}
    for(x=-k-6;x<=k+6;x+=3)if(Z.zz(j*90+k*9+x+20)<.6)r(bx+x,Math.round(y1)-1,1,1,'#d2cbbe')}});
  for(i=0;i<70;i++)r(Z.zz(i+300)*160,Z.zz(i+400)*100,1+(i%5?0:1),1+(i%5?0:1),'#f6ecd0');   // Schneefall
  rand(Z)},
 frost:function(Z){if(Z.ebene!=='kopf')return;var R=RG(Z),x,y;
  for(y=36;y<43;y++)for(x=0;x<9;x++)if((x+y)%2||y>37&&y<42&&x>1&&x<7){R(-21+x,y,1,1,'#e05a34');R(12+x,y,1,1,'#e05a34')}
  R(-3,39,6,6,'#b8351f');R(-2,40,2,1,'#e05a34');R(-1,46,1,3,'#d2cbbe');R(-1,46,1,1,'#f6ecd0');   // Eiszapfen
  for(x=-22;x<=22;x++){if(Math.abs(x)<7)continue;if(Z.zz(x+500)<.55)R(x,21+(Z.zz(x+520)<.5?0:1),1,1,'#f6ecd0')}},
 // ── Sumpf ──
 schilfhut:function(Z){if(Z.ebene!=='kopf')return;var R=RK(Z),Ta=T(Z,'#d8ac64'),Tb=T(Z,'#b18346'),x,y,k;
  linie(R,-24,10,-19,62,'#5f3d23');linie(R,24,10,19,62,'#5f3d23');
  schlag(R,Z,11,30);
  F(R,-34,9,function(y){var w=(y+34)/43*49;return w<1?null:[-w,w]},Ta,{lo:.3,hi:.72});
  for(k=-4;k<=4;k++)linie(R,0,-33,k*11.5,8,Tb.m);
  for(y=-28;y<=8;y+=4){var w=(y+34)/43*49;for(x=Math.round(-w)+1;x<w-1;x+=2)R(x,y,1,1,Tb.d)}
  for(x=-50;x<=50;x+=2)if(Z.zz(x+400)<.55)R(x,9,1,1+Math.round(Z.zz(x+460)*3),Tb.d);   // ausgefranster Rand
  kasten(R,-2,-37,4,4,Tb)},
 schilfumhang:function(Z){if(Z.ebene!=='rumpf')return;var R=RR(Z),Tk=T(Z,'#7e5836'),C=['#536f26','#6f8c39','#9a7a28','#3b5517'],x,y;
  hals(Z,R,-2);rumpf(Z,R,Tk,-2);
  for(x=-84;x<=84;x+=2){var ax=Math.abs(x),io=kragen(80,-2);if(ax<io+1)continue;var y0=80+Math.max(0,Math.ceil((ax-31)/4.4)),len=14+Math.round(Z.zz(x+600)*8);if(y0>101)continue;
   var c=C[Math.floor(Z.zz(x+700)*4)],ye=Math.min(104,y0+len);R(x,y0,2,ye-y0,c);R(x+1,y0,1,ye-y0,'#273e0d');R(x,Math.min(103,ye),1,1,'#172907')}
  for(x=-34;x<=34;x++){var ry=81+Math.round(Math.abs(x)*.05);if(Math.abs(x)<kragen(ry,-2)+1)continue;R(x,ry,1,2,x%3?'#8c602e':'#482a10')}},
 moor:function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i,h;
  himmel(r,0,64,'#7f7870','#a69f95');
  for(x=0;x<160;x+=3){h=8+Math.round(Z.zz(x)*10);r(x,58-h,3,h+6,'#3b5517')}   // ferner Waldrand im Nebel
  for(y=50;y<62;y+=3)for(x=(y&3);x<160;x+=4)r(x,y,3,1,'#a69f95');
  r(0,64,160,40,'#172907');for(i=0;i<36;i++)r(Z.zz(i+50)*160,66+Z.zz(i+90)*36,4+Z.zz(i+130)*10,1,i%2?'#3e3934':'#273e0d');
  for(x=112;x<128;x++)r(x,65+Math.round(Math.sin(x)*1),1,1,'#536f26');
  // toter Baum
  r(118,26,5,40,'#24140a');r(118,26,1,40,'#412614');linie(r,120,40,104,22,'#24140a');linie(r,121,34,138,18,'#24140a');linie(r,110,28,106,16,'#24140a');linie(r,132,24,140,26,'#24140a');
  for(y=66;y<90;y+=2)r(118+Math.round(Math.sin(y)*1),y,5,1,'#24140a');   // Spiegelung
  for(i=0;i<46;i++){x=Math.round(Z.zz(i+200)*160);h=14+Math.round(Z.zz(i+260)*26);var c=['#536f26','#6f8c39','#9a7a28'][i%3];var lean=(Z.zz(i+300)-.5)*.2,s3=Math.ceil(h/3);for(y=0;y<h;y+=s3)r(x+Math.round(y*lean),104-y-Math.min(s3,h-y),1,Math.min(s3,h-y),c);
   if(i%5===0)r(x-1+Math.round(h*(Z.zz(i+300)-.5)*.2),104-h-4,3,6,'#412614')}   // Rohrkolben
  r(60,48,2,2,'#b4cc6c');r(59,49,4,1,'#8fab50');   // Irrlicht
  for(y=70;y<74;y+=2)for(x=(y&2);x<160;x+=6)if(Z.zz(x+y*7)<.5)r(x,y,4,1,'#7f7870');
  rand(Z)},
 muecken:function(Z){var i,x,y;
  if(Z.ebene==='kopf'){var R=RG(Z);for(i=0;i<11;i++){x=-22+Z.zz(i)*44;y=10+Z.zz(i+30)*48;if(Math.abs(y-27)<5&&Math.abs(x)>6)y+=8;if(Math.abs(y-52)<3&&Math.abs(x)<10)y-=6;
   R(x,y,2,2,'#e05a34');R(x,y,1,1,'#f4c8a0');R(x+1,y+2,1,1,'#b8351f')}}
  else if(Z.ebene==='rumpf'){var Rr=RR(Z);for(i=0;i<4;i++){x=-12+Z.zz(i+60)*24;y=81+Z.zz(i+70)*8;Rr(x,y,2,2,'#e05a34');Rr(x,y,1,1,'#f4c8a0')}}},
 // ── Küste ──
 suedwester:function(Z){if(Z.ebene!=='kopf')return;var R=RK(Z),Ta=T(Z,'#c3a347'),Tb=T(Z,'#9a7a28'),y,s;
  linie(R,26,12,20,60,'#3a2a08');
  schlag(R,Z,11,28);
  for(s=-1;s<=1;s+=2)F(R,8,36,function(y){var o=31+(y-8)*.35,i=26+(y-8)*.2;return s<0?[-o,-i]:[i,o]},Tb,{lo:.25,hi:.7});
  kuppel(R,-13,8,29,Ta);
  F(R,6,10,function(y){var w=36-Math.abs(y-8)*2;return[-w,w]},Ta,{unten:1,glanz:1});
  for(y=-12;y<7;y++)R(0,y,1,1,Ta.d);
  for(y=0;y<5;y++)R(-18+y,-6+y,2,1,Ta.h);   // Glanz des Tranöls
  for(s=-1;s<=1;s+=2)for(y=12;y<37;y+=5)R(s*30+(s<0?-2:1),y,1,2,Tb.d)},
 fischerhemd:function(Z){if(Z.ebene!=='rumpf')return;var R=RR(Z),Tw=T(Z,'#d2cbbe'),Ts=T(Z,'#224a63'),x,y;
  hals(Z,R,-3);rumpf(Z,R,Tw,-3);
  for(y=83;y<104;y+=4){var hw=Math.round(schulter(y)-1),io=Math.ceil(kragen(y,-3)),g=io?io+2:0;R(-hw,y,hw-g,2,Ts.m);R(-hw,y,hw-g,1,Ts.l);R(g,y,hw-g,2,Ts.m);R(g,y+1,hw-g,1,Ts.d)}
  var Fl=T(Z,'#9e774f');kasten(R,22,94,7,5,Fl);for(x=22;x<29;x+=2)R(x,93,1,1,'#3e3934')},
 hafen:function(Z){if(Z.ebene!=='hinten')return;var r=Z.r,x,y,i;
  himmel(r,0,46,'#8ec0cc','#d2cbbe');
  [[30,12],[96,8],[136,16]].forEach(function(c){for(i=0;i<4;i++)r(c[0]+i*5-6,c[1]-(i%2)*2,12,4,'#d2cbbe');r(c[0]-6,c[1]+3,26,1,'#a69f95')});
  r(0,46,160,58,'#3c6b85');for(y=48;y<84;y+=3)for(i=0;i<5;i++)r(Z.zz(y*5+i)*160,y,3+Z.zz(y*5+i+200)*5,1,i%2?'#8ec0cc':'#224a63');
  r(0,46,160,1,'#6093a8');
  // fernes Segel
  for(y=0;y<10;y++)r(44,30+y,Math.round(y*.7)+1,1,'#d2cbbe');r(43,30,1,13,'#482a10');r(38,41,14,2,'#482a10');
  // Pfähle mit Netz
  [12,146].forEach(function(px){r(px-3,24,7,80,'#482a10');r(px-3,24,2,80,'#69421c');r(px-4,22,9,3,'#2a180a')});
  for(x=16;x<143;x+=6){var hy=28+Math.round(Math.sin((x-16)/127*Math.PI)*12);r(x,hy,1,1,'#9e774f');for(y=hy;y<hy+22;y+=4)r(x+((y-hy)%8?3:0),y,1,3,'#9e774f')}
  for(y=30;y<62;y+=5)for(x=16;x<143;x+=2)if(Z.zz(x*3+y)<.5){var top=28+Math.round(Math.sin((x-16)/127*Math.PI)*12);if(y>top&&y<top+22)r(x,y,1,1,'#7e5836')}
  // Steg
  for(y=86;y<104;y+=6){r(0,y,160,5,'#69421c');r(0,y,160,1,'#8c602e');r(0,y+5,160,1,'#2a180a');for(x=Z.zz(y)*30;x<160;x+=34)r(x,y+1,1,4,'#2a180a')}
  rand(Z)},
 salz:function(Z){var i,x,y;
  if(Z.ebene==='kopf'){var R=RG(Z);for(i=0;i<24;i++){x=-22+Z.zz(i)*44;y=i<10?20+Z.zz(i+30)*3:i<18?56+Z.zz(i+30)*10:-1+Z.zz(i+30)*8;if(i<10&&Math.abs(x)<6)x+=x<0?-6:6;
   R(x,y,1,1,i%3?'#f6ecd0':'#d2cbbe')}}
  else if(Z.ebene==='rumpf'){var Rr=RR(Z);for(i=0;i<3;i++){var y0=88+i*5;for(x=-46;x<46;x++)if((x+i)%3&&Z.zz(x+i*100+900)<.7)Rr(x,y0+Math.round(Math.sin(x*.2+i)*1.5),1,1,i%2?'#d2cbbe':'#f6ecd0')}}}
};

// ── Daten laden (Node: require; Kern und Hauptkern: synchron neben der Datei) und anmelden ──
var HIER=(function(){try{if(root.document&&root.document.currentScript&&root.document.currentScript.src)return root.document.currentScript.src}catch(e){}return root.location&&root.location.href||''})();
function lade(){if(typeof module!=='undefined'&&module.exports&&typeof require==='function'){try{return require('./'+DATEI)}catch(e){return null}}
 try{var x=new root.XMLHttpRequest(),u=HIER?new root.URL(DATEI,HIER).href:DATEI;x.open('GET',u,false);x.send(null);if(x.status===200||(x.status===0&&x.responseText))return JSON.parse(x.responseText)}catch(e){}return null}
function varianten(d){if(!d||!d.varianten)return[];return d.varianten.map(function(e){var k=String(e.id).split(':')[1],v={};for(var q in e)if(q!=='gruppe')v[q]=e[q];
 v.wenn=Object.assign({},e.wenn||{});if(e.gruppe)v.wenn.biom=(d.biome&&d.biome[e.gruppe]||[]).slice();v.zeichne=ZEICHNER[k];return v}).filter(function(v){return typeof v.zeichne==='function'})}
function melden(d){var L=varianten(d),p=P();L.forEach(function(v){if(p&&typeof p.variante==='function'){try{p.variante(v)}catch(e){}}else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});return L}
var DATEN=lade(),LISTE=melden(DATEN);
var A={name:'klima',schritt:'PV12',zeichner:ZEICHNER,daten:DATEN,liste:LISTE,varianten:varianten,melden:melden};
root.PV_KLIMA=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
