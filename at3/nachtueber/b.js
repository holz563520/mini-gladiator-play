// WAS DIE DATEI TUT: Bewegte Bilder der Überraschungen Gruppe B, Im Bett (Schritt NA18a, NACHTARBEIT_FAHRPLAN.md): die zehn aus dem Katalog und dazu toe-string und the-teeth.
// Schläfer, Geister, Lauscher und der Mann am Bett sind die echten Figuren (Bewohner und Trupp); gemalt sind nur Decken, Kissen, Rüstung, Flaschen und einzelne Füße und Arme eines Schläfers (Hautfarbe aus seiner Figur).
// Werkzeug und Regeln in ab-werk.js, angemeldet über AT3NACHTHAUS.ereignisbild.
(function(root){
'use strict';
var U=root.AT3UEBER;if(!U)return;var O=U.O,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,PI=Math.PI;
function Z(){return root.AT3INNEN.werk}
function poly(g,c,L){g.fillStyle=c;g.beginPath();L.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.fill()}
function kl(x,a,b){return x<a?a:x>b?b:x}
function nah(z,dx,dy,nr){return function(o){var B=U.bett(o,nr?o.nr:null);return{x:Math.round(B.x+B.r*(dx||0)),y:Math.round(B.y-26+(dy||0)),z:z||2}}}
// Der Mann, um den es geht, steht vor dem Bett bei u (0 Kopfende, 61 Fußende), die anderen warten seitlich
function amBett(u,dy,schaut,nr){return function(o){var B=U.bett(o,nr?o.nr:null),x=kl(B.u(u),26,494),s=x>B.x-4===(B.r>0)||u>30?B.r:-B.r,R=[];if(x+s*62>494||x+s*62<26)s=-s;var x0=s===B.r===(u>30)||u<30?x:B.u(u>30?0:61);[[31,17],[56,27],[80,15],[104,27]].forEach(function(q){R.push([kl(x0+s*q[0],26,494),B.y+q[1]+8,s>0?1:0])});return U.beim(o,[x,B.y+(dy==null?11:dy),schaut==null?(B.r>0?1:0):schaut],R)}}
function imBett(o,name,male,x,y){return U.stueck(o,name,62,40,male,x,y)}
// Laken und Decke im Stil der echten Betten: von x0 bis 58, Farbe f
function decke(g,R,Z,x0,f,hoch){for(var x=x0;x<58;x++){var u=(x-x0)/(58-x0),ob=10+3*u-(u>.82&&u<.95?3:0)-(hoch?hoch(x):0);R(g,x,ob-.5,1,35-ob,O);R(g,x,ob,1,34-ob,f[0]);R(g,x,ob,1,2,f[1]);R(g,x,30,1,4,f[2]);if(x%8===0)R(g,x,ob+4,1,30-ob-4,f[2]);if(x%8===1)R(g,x,ob+4,1,28-ob-4,f[1])}}
var ROT=['#8e2f2c','#b04a3e','#66201f'],BLAU=['#2f5a7a','#487c9c','#20405c'],GRUEN=['#5a6a3a','#7a8c50','#3e4a26'];
function laken(g,R,x1){R(g,1,9,58,25,O);R(g,2,10,56,23,'#e2d8bc');R(g,2,10,56,2,'#fff6de');R(g,2,30,56,3,'#b9b096');for(var i=0;i<12;i++)R(g,6+i*4.4,13+(i*7%13),3,.5,'#c4b998')}
function kissen(g,R,x,y,w,h,c){R(g,x-.5,y-.5,w+1,h+1,O);R(g,x,y,w,h,c||'#efe6cf');R(g,x,y,w,1.5,'#ffffff');R(g,x,y+h-2,w,2,'#b9b096');R(g,x+w*.45,y+3,1,h-6,'#cfc4a4');R(g,x-1.5,y+h/2-2,1.5,4,'#efe6cf');R(g,x+w,y+h/2-2,1.5,4,'#b9b096')}
function lage(B){return{x:B.x,fy:B.y+.5}}

// ── 11 Pillow Decoy ── vier Kissen und eine Melone mit Schlafmütze
U.bild('pillow-decoy',{nah:nah(2.5,2),leer:function(o){return[o.ziel]},platz:amBett(74,13),teile:function(o){var B=U.bett(o),T=o.t,R=U.farbe(o,B.x,B.y),c=imBett(o,'attrappe',function(g,R,Z){laken(g,R);kissen(g,R,2,9,18,18);// Melone
   Z.oval(g,12,17,9,8.5,O);Z.oval(g,12,17,8,7.5,'#5c8a3a');[-5,-1.5,2,5.5].forEach(function(d,i){R(g,12+d,10+abs(d)*.35,1.6,14-abs(d)*.7,'#2f5a22')});R(g,8,12,3,1,'#a8d070');
   [[21,10,13,17],[32,12,13,17],[43,11,13,18]].forEach(function(q,i){kissen(g,R,q[0],q[1],q[2],q[3],['#e8dcc0','#dfe2ea','#efe0d0'][i])});for(var x=38;x<58;x++){var ob=17+sin(x*.6)*1.5;R(g,x,ob-1,1,18-ob+18,O);R(g,x,ob,1,34-ob,x%7?ROT[0]:ROT[2]);R(g,x,ob,1,2,ROT[1])}R(g,35,16,4,18,O);R(g,36,17,3,16,'#e4dcc6')},B.x,B.y);
 return[{x:B.x,fy:B.y+.5,w:64,h:46,male:function(g){U.bettzeug(g,c,B,-1);// Gesicht mit Kohle, Mütze wippt
   var x=B.u(12),y=B.top+15.5,w=sin(T*2.4)*.16*B.r;R(g,x-5,y-1,3,1.2,O);R(g,x+2.4,y-1,3,1.2,O);R(g,x-3,y+4,1.2,1,O);R(g,x-2,y+4.8,4,1.2,O);R(g,x+2,y+4,1.2,1,O);
   g.save();g.translate(x,y-6);g.rotate(w*.4);for(var i=0;i<11;i++){var b=9*(1-i/12),d=-B.r*(i*i*.11)+w*i;R(g,d-b-.7,-i*1.3-.7,b*2+1.4,2.4,O)}for(i=0;i<11;i++){b=9*(1-i/12);d=-B.r*(i*i*.11)+w*i;R(g,d-b,-i*1.3,b*2,1.4,i&2?'#efe4c4':'#c8483c')}R(g,-10,.5,20,3.2,O);R(g,-9.5,1,19,2.2,'#f6efda');d=-B.r*13.5+w*12;R(g,d-3,-16.5,6,6,O);R(g,d-2.4,-16,4.8,4.8,'#ffffff');g.restore()}}]},vorn:function(g,o){U.fragt(g,o.m.x,o.m.y-60+sin(o.t*3),'?!','#ffe9a8',22)}});

// ── 12 Wrong Bed ── beim Gesinde liegt einer mit Lorbeerkranz, Seidenschuhen und Ring am Zeh
U.bild('wrong-bed',{nah:nah(2,0,0,1),statt:function(o){var q={};if(o.nr!=null)q[o.nr]=o.ziel;return q},platz:amBett(92,14,null,1),teile:function(o){var B=U.bett(o,o.nr),T=o.t,R=U.farbe(o,B.x,B.y),h=U.haut(o,o.ziel),w=sin(T*3)*.8;
 return[{x:B.x,fy:B.y+.5,w:84,h:50,male:function(g){// Lorbeer um den Kopf
   var x=B.u(9),y=B.top+13,i;for(i=0;i<9;i++){var a=PI*.42+i/8*PI*1.16,lx=x-1*B.r+cos(a)*B.r*8,ly=y+sin(a)*10;R(g,lx-2.4,ly-1.8,4.8,3.6,O);}for(i=0;i<9;i++){a=PI*.42+i/8*PI*1.16;lx=x-B.r+cos(a)*B.r*8;ly=y+sin(a)*10;R(g,lx-1.8,ly-1.2,3.6,1.2,'#fff0b0');R(g,lx-1.8,ly,3.6,1.2,i&1?'#e0b64c':'#c8962e')}
   // Seidendecke mit Wappenborte über der groben
   for(x=30;x<57;x++){R(g,B.u(x),B.top+13+sin(x*.4),1,13,x%6?'#7a3aa0':'#5a2478');R(g,B.u(x),B.top+13+sin(x*.4),1,1.2,'#b884d8');R(g,B.u(x),B.top+23,1,2,x&1?'#e0b64c':'#fff0b0')}
   U.sohlen(R,g,B.u(58),B.top+15,h,{zeh:w,ring:1});U.funkeln(g,B.u(58)-3,B.top+3,T)}},
  {x:B.u(58),fy:B.y+4,w:70,h:26,male:function(g){// goldene Pantoffeln neben Holzschuhen
   var s=U.stueck(o,'schuhe',70,18,function(g,R,Z){[[2,4],[17,5]].forEach(function(q){R(g,q[0]-1,q[1]-1,15,9,O);R(g,q[0],q[1],13,7,'#7a3aa0');R(g,q[0],q[1],13,1.2,'#b884d8');R(g,q[0]+6,q[1]+1,6,3,'#2a1238');R(g,q[0]-3,q[1]-4,5,5,O);R(g,q[0]-2,q[1]-3,3,4,'#e0b64c');R(g,q[0],q[1]+5,13,1.6,'#e0b64c')});[[38,6],[53,7]].forEach(function(q){R(g,q[0]-1,q[1]-1,14,9,O);R(g,q[0],q[1],12,7,'#a87446');R(g,q[0],q[1],12,1,'#d8a468');R(g,q[0]+5,q[1]+1,6,3,'#3a2416');R(g,q[0]+1,q[1]+4,3,1,'#6a4022')})},B.x,B.y);U.mal(g,s,B.x-35,B.y-4)}}]},vorn:function(g,o){var B=U.bett(o,o.nr);U.z(g,B.u(16),B.top-12-(o.t*6%10),8)}});

// ── 13 Dead Already ── Münzen auf den Augen, Blume in der Hand, und der Geist zuckt die Achseln
U.bild('dead-already',{nah:nah(2,6,-10),tot:function(o){return[o.ziel]},platz:amBett(80,14),teile:function(o){var B=U.bett(o),T=o.t,f=U.person(o,o.ziel,B.x,B.y,0),k=T%4.4,zuck=k>2.4&&k<3.6?1:0,di=B.r>0?0:1,x=B.u(38)+sin(T*.8)*4,y=B.top-2+sin(T*1.7)*2.5;
 function geist(col){return U.haltung(o,'geist'+col+di,f,col,di,'#bfe0ff')}function innen(col){var N=o.S.nu;if(N['gi'+col+di])return N['gi'+col+di];var b=o.blatt(f);if(!b)return null;var c=root.document.createElement('canvas'),q;c.width=b.cw;c.height=b.ch;q=c.getContext('2d');q.drawImage(b.bild,col*b.cw,di*b.ch,b.cw,b.ch,0,0,b.cw,b.ch);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(214,236,255,.66)';q.fillRect(0,0,b.cw,b.ch);q.globalCompositeOperation='destination-out';var v=q.createLinearGradient(0,b.ay-24/(b.k||1),0,b.ay+2);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=v;q.fillRect(0,0,b.cw,b.ch);return N['gi'+col+di]={c:c,b:b}}
 return[{x:B.x,fy:B.y+.5,w:66,h:50,male:function(g){var i;[7,12].forEach(function(u,j){var a=B.u(u+1.5),b=B.top+(j?16:11.5);R0(g,a-2.4,b-2.4,4.8,4.8,O);R0(g,a-1.8,b-1.8,3.6,3.6,'#e0b64c');R0(g,a-1.8,b-1.8,3.6,1,'#fff0b0')});
   // Lilie auf der Brust
   Z().linie(g,B.u(24),B.top+17,B.u(40),B.top+9,O,2.6);Z().linie(g,B.u(24),B.top+17,B.u(40),B.top+9,'#5c8a3a',1.4);[[0,0],[3,-2],[3,2],[5,0],[1,-3]].forEach(function(p){R0(g,B.u(40+p[0])-2,B.top+8+p[1]-2,4,4,O)});[[0,0],[3,-2],[3,2],[5,0],[1,-3]].forEach(function(p){R0(g,B.u(40+p[0])-1.4,B.top+8+p[1]-1.4,2.8,2.8,'#fff6ff')});R0(g,B.u(42)-1,B.top+7,2,2,'#e0b64c');
   for(i=0;i<8;i++){var v=(T*.22+i*.125)%1;g.globalAlpha=(1-v)*.35;R0(g,B.u(30)+(x-B.u(30))*v+sin(i*3+T)*5,B.top+12-v*20,3,3,'#cfe6ff')}g.globalAlpha=1}},
  {x:x,fy:B.y+6,w:60,h:90,male:function(g){U.schein(g,o,x,y-26,46,.4,'blau');var q=innen(zuck?11:k<1.2?10:8);if(!q)return;var b=q.b,s=(b.k||1);g.save();g.globalAlpha=.95;g.imageSmoothingEnabled=false;g.drawImage(q.c,Math.round((x-b.ax*s)*2)/2,Math.round((y+4-b.ay*s-(zuck?1.5:0))*2)/2,b.cw*s,b.ch*s);g.globalAlpha=1;
   // Heiligenschein, etwas schief
   var tp=o.S.nu.gtop;if(tp==null)tp=o.S.nu.gtop=root.AT3INNEN.kopf(b).top-72;g.translate(x+1,y+tp);g.rotate(.2+sin(T*2)*.06);R0(g,-8,-1.5,16,4,'rgba(90,60,10,.6)');R0(g,-7,-1,14,1,'#fff6c0');R0(g,-8,0,2,1.4,'#ffe07a');R0(g,6,0,2,1.4,'#ffe07a');R0(g,-7,1.4,14,1,'#e8b840');g.restore()}}];
 function R0(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}},vorn:function(g,o){U.fragt(g,o.m.x,o.m.y-60+sin(o.t*3),'...','#ffe9a8',22)}});

// ── 14 He Talks in His Sleep ── in der Blase: Schlüssel, unter dem Blumentopf, für die Truhe
U.bild('talks-asleep',{nah:nah(2,8,-14),platz:amBett(30,12),teile:function(){return[]},vorn:function(g,o){var B=U.bett(o),T=o.t,R=Z().R,s=(o.u||0)%6,w=84,x=kl(B.u(40)-w/2,B.x-62,B.x+62-w),y=B.top-50,i;U.blase(g,x,y,w,36,B.u(18),B.top+6);
  function an(a){return kl((s-a)*3,0,1)}var cx=x+w/2;
  g.save();g.beginPath();g.rect(x,y,w,36);g.clip();if(s<5.6){g.globalAlpha=an(.2);U.schluessel(g,x+5,y+13+sin(T*4)*.6,1);
   g.globalAlpha=an(1.4);for(i=0;i<3;i++)R(g,x+31+i,y+15+i,1.4,7-i*2,U.neu()?'#f0a030':'#5a1a2c');R(g,x+28,y+17.4,4,2,U.neu()?'#f0a030':'#5a1a2c');// Topf, hebt sich
   g.globalAlpha=an(1.8);var h=sin(T*2.4)>0?3:0;R(g,x+43,y+8-h,2.4,11,O);R(g,x+43.5,y+8-h,1.4,11,'#5c8a3a');[[-5,-8],[0,-11],[5,-8],[-3,-4],[3.5,-4]].forEach(function(p,j){R(g,x+44+p[0]-2.6,y+17+p[1]-h-2.6,5.4,5.4,O);R(g,x+44+p[0]-2,y+17+p[1]-h-2,4.2,4.2,j&1?'#5c8a3a':'#c8483c')});R(g,x+37,y+18-h,15,5,O);R(g,x+38,y+19-h,13,3,'#d07a54');R(g,x+38.5,y+22-h,12,9,O);R(g,x+39.5,y+22.5-h,10,7.5,'#a8583c');R(g,x+39.5,y+22.5-h,2,7.5,'#d07a54');if(h)U.schluessel(g,x+39,y+29,.5);
   g.globalAlpha=an(3);for(i=0;i<3;i++)R(g,x+58+i,y+15+i,1.4,7-i*2,'#5a1a2c');R(g,x+55,y+17.4,4,2,'#5a1a2c');
   g.globalAlpha=an(3.4);var a=s>4.2?5:0;R(g,x+62,y+15-a,19,7,O);R(g,x+63,y+16-a,17,5,'#a87446');R(g,x+63,y+16-a,17,1,'#e0b684');R(g,x+62,y+21,19,11,O);R(g,x+63,y+22,17,9,'#8a5530');R(g,x+69.5,y+20,4,5,O);R(g,x+70.3,y+21,2.4,3,'#e0b64c');if(a){R(g,x+64,y+19,15,3,'#ffe07a');U.funkeln(g,x+71,y+15,T)}g.globalAlpha=1}g.restore();
  // Lippen: kleine Laute vor dem Mund
  for(i=0;i<3;i++){var u=(T*1.1+i*.33)%1;g.globalAlpha=1-u;R(g,B.u(20)+B.r*(u*7),B.top+10-u*8-i,2.4,1.2,'#fff6d8');g.globalAlpha=1}
  // einer hält die Hand ans Ohr
  for(i=0;i<3;i++){u=(T*.8+i*.33)%1;var ex=o.m.x-B.r*(9+(1-u)*9),ey=o.m.y-44;g.globalAlpha=u;R(g,ex,ey-3-(1-u)*3,1.2,6+(1-u)*6,'#ffe07a');g.globalAlpha=1}}});

// ── 15 The Hand ── er hält fest, im Schlaf, und nennt ihn Mutter
U.bild('the-hand',{nah:nah(2.5,0,-4),platz:amBett(39,12),teile:function(o){var B=U.bett(o),T=o.t,R=U.farbe(o,B.x,B.y),h=U.haut(o,o.ziel),d=Z().shade(h,.72),l=Z().shade(h,1.2),z=sin(T*2.2)*1.2;
 return[{x:B.x,fy:B.y+15,w:70,h:60,male:function(g){// Arm aus der Decke bis ans Handgelenk
   var ax=B.u(19),ay=B.top+17,hx=o.m.x-B.r*(8-z*.4),hy=o.m.y-24+z*.5,i,n=26;for(i=0;i<=n;i++){var u=i/n,x=ax+(hx-ax)*u,y=ay+(hy-ay)*u-sin(u*PI)*5,b=u<.3?7:5;R(g,x-b/2-.7,y-b/2-.7,b+1.4,b+1.4,O)}for(i=0;i<=n;i++){u=i/n;x=ax+(hx-ax)*u;y=ay+(hy-ay)*u-sin(u*PI)*5;b=u<.3?7:5;R(g,x-b/2,y-b/2,b,b,u<.3?'#e8e0cc':h);R(g,x-b/2,y-b/2,b,1,u<.3?'#ffffff':l);R(g,x-b/2,y+b/2-1,b,1,u<.3?'#b9b096':d)}
   // Faust um das Handgelenk
   R(g,hx-5,hy-5,10,10,O);R(g,hx-4,hy-4,8,8,h);R(g,hx-4,hy-4,8,1.2,l);[-1.8,.4,2.6].forEach(function(q){R(g,hx-4,hy+q,8,.8,d)});R(g,hx-B.r*4-1.4,hy-5,2.8,5,h)}}]},vorn:function(g,o){var B=U.bett(o),T=o.t,R=Z().R,w=46,x=kl(B.u(18)-w/2,B.x-50,B.x+4),y=B.top-37;U.blase(g,x,y,w,23,B.u(15),B.top+5);Z().text(g,'mother?',x+w/2,y+11.5+sin(T*2)*.6,15,'#5a1a2c');U.schweiss(g,o.m.x,o.m.y-50,T);U.fragt(g,o.m.x+B.r*17,o.m.y-54+sin(T*9)*.8,'!','#ffb060',26)}});

// ── 16 Two to a Bed ── Kopf an Fuß: einer hat die Füße des anderen im Gesicht
U.bild('two-to-a-bed',{nah:nah(2.5,2),leer:function(o){return o.nr==null?[]:[o.nr]},platz:amBett(80,14),teile:function(o){var B=U.bett(o),T=o.t,R=U.farbe(o,B.x,B.y),h2=U.haut(o,o.nr),w=sin(T*2.6)>.75?sin(T*26)*.9:0,N=o.S.nu,k=N.kopf2;if(!k){var b=o.blatt({nr:o.nr});if(b){var q=root.AT3INNEN.kopf(b),c=U.stueck(o,'k2',26,26,function(g){g.scale(1,1);g.translate(1,25);g.rotate(-PI/2);g.imageSmoothingEnabled=false;g.drawImage(q.c,0,q.top,24,24,0,0,24,24)},B.x,B.y);k=N.kopf2=c}}
 return[{x:B.x,fy:B.y+.5,w:80,h:46,male:function(g){var x,i;// Zugedeckte Beine des Zweiten, Decke spannt sich über beide
   for(x=29;x<45;x++){var hb=5*sin((x-29)/16*PI);R(g,B.u(x),B.top+10-hb,1,3+hb,O);R(g,B.u(x),B.top+10.6-hb,1,2.6+hb,x%8===0?ROT[2]:ROT[0]);R(g,B.u(x),B.top+10.6-hb,1,1.4,ROT[1])}
   // Kissen und Kopf am Fußende
   R(g,B.r>0?B.u(43):B.u(61),B.top+4,18,21,O);R(g,(B.r>0?B.u(43):B.u(61))+1,B.top+5,16,19,'#e2d8bc');R(g,(B.r>0?B.u(43):B.u(61))+1,B.top+5,16,1.5,'#ffffff');if(k){g.save();g.imageSmoothingEnabled=false;g.translate(B.u(62),B.top+1+sin(T*1.4)*.5);g.scale(-B.r,1);g.drawImage(k,0,0,26,26);g.restore()}
   for(x=40;x<44;x++){R(g,B.u(x),B.top+7,1,18,'#e4dcc6')}
   // Füße im Gesicht
   U.sohlen(R,g,B.u(25),B.top+19,h2,{zeh:abs(w)*1.5+max(0,sin(T*3))})}}]},vorn:function(g,o){var B=U.bett(o),T=o.t,i;for(i=0;i<2;i++){var u=(T*.45+i*.5)%1;g.globalAlpha=1-u;U.z(g,B.u(54)+B.r*(4+u*8),B.top-6-u*16,6+u*4);g.globalAlpha=1}for(i=0;i<3;i++){u=(T*.6+i*.33)%1;g.globalAlpha=(1-u)*.9;var x=B.u(14)+sin(u*7+i)*3-3+i*3,R=Z().R;R(g,x,B.top+1-u*17,1.6,3,'#a8d070');R(g,x+1.4,B.top-1-u*17,1.6,3,'#a8d070');g.globalAlpha=1}}});

// ── 17 The Snoring Stops ── das letzte Z fällt herunter, und in den Türen stehen die anderen
U.bild('snoring-stops',{nah:function(){return{x:260,y:180,z:1}},platz:amBett(76,13),teile:function(o){var L=[],T=(o.u||0)%7,da=kl((T-3.7)*2.4,0,1)*kl((6.9-T)*3,0,1),W=o.S.P,A=o.andere.filter(function(nr){return o.blatt({nr:nr})}).slice(0,2);A.forEach(function(nr,i){var t=i?W.tuer:W.weiter,r=t[0]<260?1:-1,f=U.person(o,nr,t[0]-r*(1-da)*24,122,r>0?0:1);L.push({x:t[0],fy:119.5+i*.1,w:40,h:66,male:function(g){if(da<=0)return;var R=U.farbe(o,t[0],116);g.save();g.beginPath();g.rect(t[0]-17,50,34,68);g.clip();R(g,t[0]-17,50,34,68,'#120d16');U.figur(g,o,f,{x:f.x,y:120,di:f.di,col:Math.floor(o.t*1.4+i)%3===0?10:8});g.restore()}})});return L},vorn:function(g,o){var B=U.bett(o),t=o.t,T=(o.u||0)%7,R=Z().R,i,x0=B.u(18),y0=B.top-4;
  if(T<3.1)for(i=0;i<3;i++){var u=(T/1.05+i/3)%1;if(T/1.05+i/3<.35+i*.3)continue;g.globalAlpha=min(1,(1-u)*2.2);U.z(g,x0+B.r*u*26+sin(u*8)*3-8,y0-14-u*52,11+u*17,'#e8ecf6');g.globalAlpha=1}
  if(T>=2.9&&T<3.9){var q=kl((T-3.25)/.4,0,1);g.save();g.translate(x0+B.r*20,y0-52+q*q*70);g.rotate(q*1.1*B.r);U.z(g,-12,-12,26,'#e8ecf6');g.restore()}
  if(T>=3.9&&T<6.9){var a=min(1,(6.9-T)*2);g.globalAlpha=a;for(i=0;i<9;i++){var w=kl((T-3.9)*3,0,1);R(g,x0+B.r*20+(i-4)*5*w,B.y+8-sin(w*PI)*(8+i%3*5)+(i&1)*3,5-(i%3),2.5,'#e8ecf6')}U.fragt(g,x0,B.top-13,T<4.5?'.':T<5.1?'. .':'. . .','#cfe0ff',34);o.andere.filter(function(nr){return o.blatt({nr:nr})}).slice(0,2).forEach(function(nr,i){var p=i?o.S.P.tuer:o.S.P.weiter;if(T>4.5)U.fragt(g,p[0],56+sin(t*4+i),'?','#ffe07a',30)});U.schweiss(g,o.m.x,o.m.y-50,t);g.globalAlpha=1}}});

// ── 18 He Sleeps in Armour ── das Visier klappt bei jedem Atemzug
U.bild('sleeps-in-armour',{nah:nah(2.5,0),platz:amBett(84,13),teile:function(o){var B=U.bett(o),T=o.t,R=U.farbe(o,B.x,B.y),a=T*1.9,atem=max(0,sin(a)),c=imBett(o,'panzer',function(g,R,Z){var i;// Brustpanzer über der Decke
   R(g,19,7,24,24,O);R(g,20,8,22,22,'#8a92a4');R(g,20,8,22,2,'#d8deea');R(g,20,27,22,3,'#565c6c');R(g,30,8,1.5,22,'#5c6272');R(g,22,12,7,6,'#a8b0c2');R(g,33,12,7,6,'#a8b0c2');R(g,22,12,7,1.5,'#e8ecf4');R(g,33,12,7,1.5,'#e8ecf4');for(i=0;i<3;i++)R(g,22,20+i*2.6,18,.8,'#5c6272');[[20,8],[39,8],[20,27],[39,27]].forEach(function(p){R(g,p[0]+.5,p[1]+.5,2,2,'#e0b64c')});// Riemen
   R(g,24,29,3,6,O);R(g,24.5,29,2,5,'#6a4022');R(g,35,29,3,6,O);R(g,35.5,29,2,5,'#6a4022');R(g,23.5,31,4,3,'#e0b64c');R(g,34.5,31,4,3,'#e0b64c');
   // Schulterstück, Beinschienen, Eisenschuhe
   Z.oval(g,20,12,5,5,O);Z.oval(g,20,12,4,4,'#a8b0c2');R(g,18,9,3,1,'#e8ecf4');R(g,44,12,14,7,O);R(g,45,13,12,5,'#8a92a4');R(g,45,13,12,1,'#d8deea');R(g,44,21,14,7,O);R(g,45,22,12,5,'#7a8294');R(g,45,22,12,1,'#c8cedc');[13,22].forEach(function(y){R(g,49,y,1,5,'#565c6c');R(g,53,y,1,5,'#565c6c')})},B.x,B.y);
 return[{x:B.x,fy:B.y+.5,w:66,h:48,male:function(g){U.bettzeug(g,c,B,-2-atem*.8);R(g,B.r>0?B.u(57):B.u(64),B.top+8,7,8,O);R(g,(B.r>0?B.u(57):B.u(64))+1,B.top+9,5,6,'#8a92a4');R(g,B.r>0?B.u(57):B.u(64),B.top+17,7,8,O);R(g,(B.r>0?B.u(57):B.u(64))+1,B.top+18,5,6,'#8a92a4');
   // Helm um den Kopf: Glocke zum Kissen hin, Visier oben
   var x=B.u(9),y=B.top+13,i;for(i=0;i<20;i++){var v=(i-9.5)/10,b=Math.sqrt(max(0,1-v*v))*10;R(g,B.r>0?x-b-.8:x-6,y+v*11-.6,b+6.8,1.8,O)}for(i=0;i<19;i++){v=(i-9)/10;b=Math.sqrt(max(0,1-v*v))*9.4;R(g,B.r>0?x-b:x-5,y+v*11,b+5,1.2,i<5?'#d8deea':i>14?'#565c6c':'#8a92a4')}
   R(g,B.r>0?x-2:x-5,y-3.5,7,8,O);R(g,B.r>0?x-1:x-4,y-2.5,5,6,U.haut(o,o.ziel));R(g,x+B.r*1-1,y-1,2.4,1,O);
   g.save();g.translate(x-B.r*1,y-6);g.rotate(-B.r*(.15+atem*1.05));R(g,B.r>0?-1:-12,-2,13,10.5,O);R(g,B.r>0?0:-11,-1,11,8.5,'#a8b0c2');R(g,B.r>0?0:-11,-1,11,1.4,'#f0f4fa');for(i=0;i<4;i++)R(g,(B.r>0?2:-9.4)+i*2.2,2.4,1.2,4,O);g.restore();R(g,x-B.r*1-1.6,y-7.6,3.2,3.2,'#e0b64c');
   // roter Busch
   for(i=0;i<8;i++){R(g,x-B.r*(9+i*.6)-2.6,y-10+i*2.7+sin(T*2+i*.7)*.6,5.6,3.4,O)}for(i=0;i<8;i++){R(g,x-B.r*(9+i*.6)-2,y-9.6+i*2.7+sin(T*2+i*.7)*.6,4.4,2.6,i&1?'#c8483c':'#9a2e28')}}},
  {x:B.u(56),fy:B.y+3,w:34,h:44,male:function(g){var s=U.stueck(o,'schild',30,38,function(g,R,Z){Z.oval(g,15,19,14.5,18,O);Z.oval(g,15,19,13,16.5,'#8e2f2c');Z.oval(g,14,17,10,12,'#b04a3e');for(var i=0;i<10;i++){var a=i/10*PI*2;R(g,15+cos(a)*11.6-1,19+sin(a)*15-1,2,2,'#e0b64c')}R(g,14,4,2,30,'#e0b64c');R(g,4,18,22,2,'#e0b64c');Z.oval(g,15,19,5,5,O);Z.oval(g,15,19,4,4,'#e0b64c');R(g,13,16,2,2,'#fff6d0')},B.x,B.y);U.mal(g,s,B.u(34)-15,B.y-20)}}]},vorn:function(g,o){var B=U.bett(o),a=(o.t*1.9%(PI*2))/PI;if(a<1.25)U.z(g,B.u(12)+B.r*a*10-4,B.top-13-a*15,7+a*5)}});

// ── 19 The Empty Bed Is Warm ── Abdruck im Laken, Wärme steigt auf, Fußspuren leuchten zur Tür
U.bild('warm-bed',{nah:nah(2,8,0),leer:function(o){return[o.ziel]},platz:function(o){var B=U.bett(o);return U.beim(o,[kl(B.u(-14),26,494),B.y+16,B.r>0?0:1],[[kl(B.u(-34),26,494),B.y+34,B.r>0?0:1],[kl(B.u(-56),26,494),B.y+24,B.r>0?0:1]])},teile:function(o){var B=U.bett(o),T=o.t,R=U.farbe(o,B.x,B.y),c=imBett(o,'warm',function(g,R,Z){laken(g,R);kissen(g,R,2,10,17,20);// Kuhle im Kissen und Abdruck des Körpers
   Z.oval(g,11,20,6,6.5,'#b0a684');Z.oval(g,12,21,4.5,5,'#c4b998');Z.oval(g,28,21,9,7.5,'#b0a684');Z.oval(g,29,22,7.5,6,'#cabf9e');R(g,34,16,18,5,'#b0a684');R(g,35,17.5,16,3,'#cabf9e');R(g,34,23,18,5,'#b0a684');R(g,35,24.5,16,3,'#cabf9e');
   for(var x=30;x<58;x++){var u=(x-30)/28,ob=9-u*7+sin(x*.8)*1.2,un=ob+10+u*13;if(u<.25){ob+=6-u*20}R(g,x,ob-1,1,un-ob+2,O);R(g,x,ob,1,un-ob,x%6<2?BLAU[2]:BLAU[0]);R(g,x,ob,1,2,BLAU[1]);R(g,x,un-3,1,2,'#e4dcc6')}},B.x,B.y),w=o.S.P.weiter;
 return[{x:B.x,fy:B.y+.5,w:66,h:46,male:function(g){U.bettzeug(g,c,B,-1);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.22+.07*sin(T*2);U.schein(g,o,B.u(26),B.top+19,26,.34+.08*sin(T*2));g.restore()}},
  {x:B.x,fy:B.y+5,w:300,h:30,male:function(g){var ax=B.u(48),ay=B.y+16,ex=w[0],ey=124,n=17,i;for(i=0;i<n;i++){var u=i/(n-1),x=ax+(ex-ax)*u,y=ay+(ey-ay)*u+(i&1?3:-3)+sin(u*PI)*18,k=((T*.8-u*1.4)%1.9+1.9)%1.9,a=max(.4,1-k*.6);g.globalAlpha=a;var d=ex>ax?1:-1;R0(g,x-4.5,y-2.4,9,4.8,'#7a3410');R0(g,x-4,y-1.9,5.6,3.8,'#ff9a40');R0(g,x+(d>0?1.8:-4),y-1.9,2.2,3.8,'#ffe0a0');R0(g,x-(d>0?2:-1),y-1,2,2,'#ffc070');g.globalAlpha=1}}},
  {x:B.u(44),fy:B.y+6,w:30,h:14,male:function(g){var s=U.stueck(o,'pantoffel',18,12,function(g,R){R(g,0,2,17,9,O);R(g,1,3,15,7,'#b0453a');R(g,1,3,15,1.2,'#e07a64');R(g,1,4.5,6,4,'#3a1410');R(g,11,1,4,4,O);R(g,12,1.5,2.5,2.5,'#efe4c4')},B.x,B.y);U.mal(g,s,B.u(36)-9,B.y+1)}}];function R0(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}},vorn:function(g,o){var B=U.bett(o),T=o.t,i,k;for(i=0;i<5;i++){var x=B.u(14+i*8);for(k=0;k<9;k++){var u=((T*.45+i*.23)%1+k*.055);if(u>1)continue;g.globalAlpha=(1-u)*.85*min(1,u*5);Z().R(g,x+sin(u*13+i)*3,B.top+8-u*42,2,2.6,k&1?'#ffd090':'#ff9a50');g.globalAlpha=1}}U.fragt(g,o.m.x,o.m.y-60+sin(T*3),'?','#ffe9a8',26)}});

// ── 20 Sleeping Draught ── große leere Flasche, viele Becher, einer schläft gleich daneben
U.bild('sleeping-draught',{nah:function(o){var c=pl(o);return{x:c[0],y:c[1]-26,z:2.5}},leer:function(o){var nr=wer(o);return nr==null?[]:[nr]},platz:function(o){var c=pl(o);return U.beim(o,[c[0]-52,c[1]+6,0],[[c[0]-78,c[1]-6,0],[c[0]-100,c[1]+4,0]])},teile:function(o){var c=pl(o),x=c[0],y=c[1],T=o.t,nr=wer(o),L=[];
 L.push({x:x,fy:y,w:70,h:54,male:function(g){U.mal(g,U.stueck(o,'trank',72,66,function(g,R,Z){var i;R(g,4,61,64,4,'rgba(6,4,12,.42)');[[9,36],[57,36]].forEach(function(p){R(g,p[0]-1,p[1],7,28,O);R(g,p[0],p[1],5,27,'#6e3a24');R(g,p[0],p[1],1.4,27,'#a8603c')});R(g,2,31,68,9,O);R(g,3,32,66,7,'#8a5530');R(g,3,32,66,1.6,'#c8895a');for(i=0;i<8;i++)R(g,6+i*8,35+(i&1),6,.6,'#5a3018');
   // Flasche
   R(g,26,8,20,25,O);R(g,30,0,12,9,O);R(g,27,9,18,23,'#3a2a6a');R(g,27,9,3,23,'#6a54b0');R(g,42,9,3,23,'#241848');R(g,31,1,10,8,'#3a2a6a');R(g,31,1,2,8,'#7a64c4');R(g,29,29,14,2,'#8a5ac8');R(g,28,13,16,14,O);R(g,28.5,13.5,15,13,'#f2e8cc');
   // Etikett: Mond und Z
   Z.oval(g,33.5,20,4.5,4.5,'#5a4a9a');Z.oval(g,35.5,19,3.8,3.8,'#f2e8cc');R(g,38.5,16,4,1,'#5a4a9a');R(g,41,17,1,1,'#5a4a9a');R(g,40,18,1,1,'#5a4a9a');R(g,39,19,1,1,'#5a4a9a');R(g,38.5,20,4,1,'#5a4a9a');R(g,38,24,4.6,.8,'#5a4a9a');
   // Becher und Löffel
   [[7,24],[15,25],[50,24],[59,25]].forEach(function(p,i){R(g,p[0]-1,p[1]-1,8,9,O);R(g,p[0],p[1],6,7,'#a8742c');R(g,p[0],p[1],1.4,7,'#f0cc78');R(g,p[0],p[1],6,1,'#3a2a6a')});g.save();g.translate(18,38);g.rotate(1.25);R(g,-1,-1,22,3,O);R(g,0,-.5,20,1.6,'#c4c8d2');Z.oval(g,22,.5,4.5,3.4,O);Z.oval(g,22,.5,3.5,2.4,'#8a5ac8');g.restore()},x,y),x-36,y-62)}});
 if(nr!=null){var f=U.person(o,nr,x+44,y+1,1);L.push({x:x+44,fy:y-.5,w:40,h:50,male:function(g){U.schatten(g,x+44,y+1,22);var R=U.farbe(o,x+44,y);R(g,x+35,y-10,18,3,O);R(g,x+36,y-9.5,16,2,'#a47a46');R(g,x+37,y-7,3,8,O);R(g,x+48,y-7,3,8,O);U.figur(g,o,f,{x:x+42,y:y+1,di:1,col:9,dreh:-.26-sin(T*1.4)*.03,achse:-14})}})}
 return L},vorn:function(g,o){var c=pl(o),x=c[0],y=c[1],T=o.t,i,R=Z().R;for(i=0;i<16;i++){var u=(T*.32+i*.0625)%1;g.globalAlpha=(1-u)*.6;R(g,x+sin(u*7+i*.6)*(3+u*12)-2,y-63-u*24,4+u*3,3+u*2,i&1?'#b48aff':'#8a5ac8')}g.globalAlpha=1;var q=wer(o)!=null?[x+32,y-46]:[x+2,y-74];for(i=0;i<3;i++){u=(T*.35+i*.33)%1;g.globalAlpha=min(1,(1-u)*2);U.z(g,q[0]+u*10,q[1]-u*24,7+u*7);g.globalAlpha=1}}});
function pl(o){var N=o.S.nu||(o.S.nu={});return N.plT||(N.plT=o.frei(262,240,44))}
function wer(o){var N=o.S&&(o.S.nu||(o.S.nu={}));if(!N)return null;if(N.schl===undefined){var L=(o.nr!=null&&o.nr!==o.ziel?[o.nr]:[]).concat(o.andere).filter(function(nr){return o.blatt({nr:nr})});if(!L.length)return null;N.schl=L[0]}return N.schl}

// ── 64 The String on His Toe ── Schnur vom großen Zeh über zwei Rollen zu einer sehr großen Glocke
U.bild('toe-string',{nah:function(o){var B=U.bett(o),s=seite(o,B);return{x:Math.round((B.x+s)/2),y:88,z:1.75}},platz:function(o){var B=U.bett(o),s=seite(o,B),d=s>B.x?1:-1;return U.beim(o,[kl(s-d*32,26,494),B.y+13,d>0?0:1],[[kl(B.x-d*46,26,494),B.y+30,d>0?0:1],[kl(B.x-d*72,26,494),B.y+38,d>0?0:1]])},teile:function(o){var B=U.bett(o),T=o.t,R=U.farbe(o,B.x,B.y),gx=seite(o,B),d=gx>B.x?1:-1,h=U.haut(o,o.ziel),wild=o.gut===false,zup=wild?1:T%3<.5?sin(T%3/.5*PI):0,fx=B.u(57)-3,fy=B.top+4-zup*2.5,rx=fx+1,ry=17,w=(wild?sin(T*17)*.42:zup*.09*sin(T*22));
 function seil(g,a,b,c,e,bauch){var n=Math.ceil(Math.hypot(c-a,e-b)/2),i;for(i=0;i<=n;i++){var u=i/n;R(g,a+(c-a)*u-1.2,b+(e-b)*u+sin(u*PI)*(bauch||0)-1.2,2.8,2.8,O)}for(i=0;i<=n;i++){u=i/n;R(g,a+(c-a)*u-.6,b+(e-b)*u+sin(u*PI)*(bauch||0)-.6,1.6,1.8,i&1?'#fff2cc':'#d8b070')}}
 function rolle(g,x,y){Z().oval(g,x,y,5.5,5.5,O);var c=['#b98a3c','#8a5a34'];for(var i=0;i<8;i++){var a=i/8*PI*2+zup*.5;R(g,x+cos(a)*3.4-1,y+sin(a)*3.4-1,2.2,2.2,c[i&1])}R(g,x-1.2,y-1.2,2.4,2.4,'#fff0b0');R(g,x-1.5,y-12,3,8,O)}
 return[{x:(fx+gx)/2,fy:B.y+.6,w:abs(gx-fx)+60,h:130,male:function(g){U.sohlen(R,g,B.u(57),B.top+16-zup*1.5,h,{zeh:zup});seil(g,rx,fy+1,rx,ry+4);R(g,rx-3,fy+.5,6,3.5,O);R(g,rx-2.4,fy+1,4.8,2.4,'#fff2cc');seil(g,rx,ry-4,gx,ry-4,2);rolle(g,rx,ry);rolle(g,gx,ry);
   g.save();g.translate(gx,ry+4);g.rotate(w);seil(g,0,0,0,8);var i,n=15,b;for(i=0;i<n;i++){var u=i/(n-1);b=u<.12?5+u*30:u<.8?9+u*8:15.5+(u-.8)*32;R(g,-b-1,8+i*2.5-.7,b*2+2,3.6,O)}for(i=0;i<n;i++){u=i/(n-1);b=u<.12?5+u*30:u<.8?9+u*8:15.5+(u-.8)*32;R(g,-b,8+i*2.5,b*2,2.6,i===n-1||i===10?'#fff0b0':'#d8a83c');R(g,-b,8+i*2.5,b*.35,2.6,'#f6d880');R(g,b*.5,8+i*2.5,b*.5,2.6,'#9a6c22')}Z().text(g,'WAKE UP',0,33.5,10,'#3a1c08');Z().oval(g,-w*26,47.5,4.4,4.4,O);Z().oval(g,-w*26,47.5,3.4,3.4,'#6a4a1c');g.restore()}}]},vorn:function(g,o){var B=U.bett(o),gx=seite(o,B),T=o.t,i;if(o.gut===false)for(i=0;i<3;i++){var u=(T*1.6+i*.33)%1;g.save();g.globalAlpha=1-u;g.strokeStyle='#ffe07a';g.lineWidth=2;g.beginPath();g.ellipse(gx,46,24+u*30,20+u*22,0,0,PI*2);g.stroke();g.restore()}U.schweiss(g,o.m.x,o.m.y-50,T)}});
function seite(o,B){var a=B.u(60)+B.r*74;return a>470||a<50?B.u(60)-B.r*(a>470||a<50?96:0):a}

// ── 65 The Teeth in the Glass ── sein Gebiss klappert allein weiter
U.bild('the-teeth',{nah:function(o){var p=glas(o);return{x:Math.round((p[0]+U.bett(o).x)/2),y:p[1]-28,z:2.5}},platz:function(o){var B=U.bett(o),p=glas(o),d=p[0]>B.x?1:-1;return U.beim(o,[kl(p[0]+d*28,26,494),p[1]+3,d>0?1:0],[[kl(p[0]+d*56,26,494),p[1]+16,d>0?1:0],[kl(p[0]+d*82,26,494),p[1]+6,d>0?1:0]])},teile:function(o){var p=glas(o),x=p[0],y=p[1],T=o.t,k=T%2.2<1.2?abs(sin(T*13)):0,R=U.farbe(o,x,y);
 return[{x:x,fy:y,w:36,h:54,male:function(g){U.mal(g,U.stueck(o,'staender',36,28,function(g,R,Z){R(g,2,24,32,4,'rgba(6,4,12,.42)');[[5,8],[26,8]].forEach(function(q){R(g,q[0]-1,q[1],6,19,O);R(g,q[0],q[1],4,18,'#6e3a24');R(g,q[0],q[1],1,18,'#a8603c')});R(g,0,2,36,8,O);R(g,1,3,34,6,'#8a5530');R(g,1,3,34,1.4,'#c8895a');R(g,15,5,6,2,'#e0b64c')},x,y),x-18,y-26);
  // Glas, Wasser, Blasen
  var gy=y-48;R(g,x-12,gy-1,24,26,O);R(g,x-11,gy,22,24,'#a8c8dc');R(g,x-11,gy+5,22,19,'#4f8cb4');R(g,x-11,gy+5+sin(T*3)*.4,22,1.2,'#e8f8ff');for(var i=0;i<6;i++){var u=(T*.6+i*.17)%1;g.globalAlpha=.8;R(g,x-8+i*3+sin(u*8+i),gy+22-u*16,1.4,1.4,'#e8f8ff');g.globalAlpha=1}
  // Gebiss
  var m=gy+14.5,a=k*3.4;[-1,1].forEach(function(s){var yy=m+s*(1+a/2);R(g,x-8.6,s<0?yy-5.6:yy-.6,17.2,6.4,O);R(g,x-8,s<0?yy-5:yy+2,16,3.2,'#d8606c');R(g,x-8,s<0?yy-5:yy+4.4,16,.9,s<0?'#f09aa0':'#a83c4c');for(i=0;i<6;i++){R(g,x-7.6+i*2.6,s<0?yy-2.2:yy,2.2,i===4&&s<0?1.2:2.6,i===1&&s>0?'#ffd860':'#fffdf0')}});
  R(g,x-11,gy,2,24,'rgba(255,255,255,.4)');R(g,x-10,gy+2,1.2,18,'#ffffff');R(g,x+8,gy+3,1,14,'#dff2ff')}}]},vorn:function(g,o){var p=glas(o),T=o.t,i;if(T%2.2<1.2)[[-1,-5],[-1,3],[1,-5],[1,3]].forEach(function(q,i){var u=(T*4+i*.3)%1;Z().R(g,p[0]+q[0]*(16+u*4)-(q[0]<0?4:0),p[1]-36+q[1],4,1.6,'#ffe07a')});var B=U.bett(o),u=T*.4%1,R=Z().R;// eingefallener Mund beim Schnarchen: pfft
  g.globalAlpha=1-u;U.fragt(g,B.u(38)+B.r*u*8,B.top-4-u*13,'pfff','#e8ecf6',17);g.globalAlpha=1}});
function glas(o){var B=U.bett(o),x=B.u(-24);if(x<54||x>466)x=B.u(84);return[x,B.y+16]}
})(typeof self!=='undefined'?self:globalThis);
