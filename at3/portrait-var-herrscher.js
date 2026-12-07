// WAS DIE DATEI TUT: PV10 Varianten für Herrscher und Hof in den Profilbildern: Kronen und Herrschaftszeichen je Herrschaftssystem (8), Kleider, Thronsaal-Hintergründe,
// dazu Kammerschlüssel und Vorzimmer für den Hof. Daten (Anteile, Bedingungen, kleine Fassungen) in daten/portrait-var-herrscher.json, hier nur die Zeichner.
// Schnittstelle PV (BEWEGUNG_FAHRPLAN.md): beim Laden für jede Variante PORTRAIT.variante(v), fehlt PORTRAIT noch, landet v in root.PV_WARTE (PV0 holt sie nach).
// zeichne(Z) malt nur in der Ebene seines Felds (kopf → 'kopf', schmuck → 'vorn', kleidung → 'rumpf', hintergrund → 'hinten', 160 × 104), mit Z.form, Z.kasten, Z.toene,
// Z.zz(n) (fest je Person), kein Math.random, kein Zustand außerhalb. Farben nur aus AT3-64. Keine gemalten Menschen oder Tiere (Regel 22): Steckbriefe zeigen nur Schrift.
// Kosten: einmal je Person und Ebene (PB1 merkt die Ebenen), je Variante einige Hundert Pixelblöcke. Notausschalter: ?pv=0 (PV0) bzw. ?pv10=0 (nur diese Datei).
(function(root){
'use strict';
if(root.location&&/[?&]pv10=0/.test(root.location.search||''))return;
var EBENE={kopf:'kopf',schmuck:'vorn',kleidung:'rumpf',hintergrund:'hinten'};

function lade(){
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-herrscher.json'),'utf8'))}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-herrscher.json?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

// ── Werkzeug ──
function T(Z,c){return Z.toene(c)}
// Kopfmaße (face-shots.js head()) → Bildpunkte, x relativ zur Kopfmitte
function KR(Z){var X=Z.x0,k0=Z.ky(0);return function(x,y,w,h,c){Z.r(X+x,k0+y,w,h,c)}}
function KF(Z){var X=Z.x0,k0=Z.ky(0);return function(y0,y1,fn,Tn,o){Z.form(k0+y0,k0+y1,function(Y){var v=fn(Y-k0);return v?[X+v[0],X+v[1],v[2]?[X+v[2][0],X+v[2][1]]:null]:null},Tn,o)}}
function KK(Z){var X=Z.x0,k0=Z.ky(0);return function(x,y,w,h,Tn){Z.kasten(X+x,k0+y,w,h,Tn)}}
// Pixel einer Zeile mit gleicher Farbe zu einem Block zusammenfassen (spart Zeichenaufrufe beim ersten Bild)
function lauf(r,h){h=h||1;var lx=0,ly=0,lw=0,lc=null;function f(){if(lc)r(lx,ly,lw,h,lc);lc=null}
 return{p:function(x,y,c){if(c===lc&&y===ly&&x===lx+lw){lw++;return}f();lx=x;ly=y;lw=1;lc=c},f:f}}
// Scheibe mit Umriss, Licht links oben, Schatten rechts unten
function scheibe(r,cx,cy,rad,Tn){var x,y,d,L=lauf(r),R2=(rad+1)*(rad+1);for(y=-rad-1;y<=rad+1;y++)for(x=-rad-1;x<=rad+1;x++){d=x*x+y*y;if(d>R2)continue;var s=x+y;
  L.p(cx+x,cy+y,d>rad*rad?Tn.o:s<-rad*.6?Tn.l:s>rad*.6?Tn.d:Tn.m)}L.f();
 if(rad>1)r(cx-Math.ceil(rad/2),cy-Math.ceil(rad/2),1,1,Tn.h)}
// Hermelin: weiß mit schwarzen Schwanzspitzen (aus Ratte, wie bei PB1)
function hermelin(R,x0,x1,y,h,z){for(var x=x0;x<=x1;x++){R(x,y,1,h,(x+y)%2?'#f6ecd0':'#d2cbbe');if(x===x0||x===x1)R(x,y,1,h,'#8a7349')}R(x0,y+h,x1-x0+1,1,'#8a7349');
 for(x=x0+3;x<x1-1;x+=6){var dy=z(x)<.5?0:1;R(x,y+1+dy,1,2,'#0e0c0b');R(x-1,y+1+dy,1,1,'#0e0c0b')}}
// Kette auf der Brust: Linie y = 80 + (1 − x²/b²)·tief
function bogen(x,b,tief){return 80+Math.round((1-(x*x)/(b*b))*tief)}
function kordel(Z,b,tief,c,d){var r=Z.r,sx=Z.x0,Tn=T(Z,c);for(var x=-b;x<=b;x++){var y=bogen(x,b,tief);r(sx+x,y+1,1,d||1,Tn.o);r(sx+x,y,1,d||1,x%2?Tn.l:Tn.d)}}
// Grundkleid aus PB1 (Regel 17: vorhandenen Zeichner benutzen), nur mit anderer Art und Farbe
function grundkleid(Z,art,tuch){var P=root.PORTRAIT||root.AT3PORTRAIT,zg=P&&P._zeichner;var Zk=Object.create(Z);Zk.aus=Object.assign({},Z.aus,{kleidung:art,tuch:tuch});
 if(zg&&zg.kleid){zg.kleid(Zk);return}
 Z.form(80,103,function(y){var hw=Math.min(84,31+(y-80)*4.4);return[Z.x0-hw,Z.x0+hw]},T(Z,tuch),{lo:.2,hi:.66})}
function schulter(y){return Math.min(84,31+(y-80)*4.4)}
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1?21*Math.sqrt(1-u*u):0}

// ── Kopf: Kronen und Kopfzeichen je Herrschaftssystem ──
var Z_={};
Z_['lorbeer-gold']=function(Z,c){var R=KR(Z),F=KF(Z),K=KK(Z),Ga=T(Z,c[0]),Gb=T(Z,c[1]),P=T(Z,c[2]),s,i;
 F(9,22,function(y){return[29+(y-9)*.3,32+(y-9)*.45]},P,{unten:1});F(9,18,function(y){return[30+(y-9)*.7,33+(y-9)*.8]},P,{unten:1});   // Bandenden hinter dem Ohr
 F(8,11,function(){return[-29,29]},Ga,{unten:1});
 function blatt(x,y,s,Tn,hell){R(x-1,y-1,6,4,Tn.o);R(x,y,4,2,hell?Tn.l:Tn.m);R(s<0?x:x+3,y,1,1,Tn.h);R(s<0?x+3:x,y+1,1,1,Tn.d)}
 for(s=-1;s<=1;s+=2)for(i=8;i>=0;i--){var x=s<0?-(4+i*3)-4:4+i*3,y=3+Math.round(i*.7);blatt(x,y,s,i%2?Ga:Gb,i%3===0);blatt(x+(s<0?1:-1),y+5,s,i%2?Gb:Ga,false)}
 K(-2,4,4,4,T(Z,'#8c1a10'));R(-1,5,1,1,'#f6ecd0')};   // Rubin vorn, wo sonst der Senat sitzt

Z_.buegelkrone=function(Z,c){var R=KR(Z),F=KF(Z),K=KK(Z),Ga=T(Z,c[0]),Gb=T(Z,c[1]),Rt=T(Z,c[2]),a,x,y,p,pass;
 F(-10,4,function(y){var u=(4-y)/15,w=24*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[-w,w]},Rt,{glanz:1});   // Samtkappe
 for(pass=0;pass<2;pass++)for(var s=-1;s<=1;s+=2)for(a=0;a<=1.5708;a+=.06){x=Math.round(s*24*Math.cos(a));y=Math.round(3-14*Math.sin(a));
  if(pass===0)R(x-2,y-2,5,5,Ga.o);else{R(x-1,y-1,3,3,Ga.m);R(x-1,y-1,1,1,s<0?Gb.l:Ga.l);R(x+1,y+1,1,1,Ga.d)}}
 for(y=-12;y<=3;y++){R(-2,y,5,1,Ga.o);R(-1,y,3,1,y%3?Ga.m:Gb.l)}   // Mittelbügel
 for(p=-1;p<=1;p+=2)for(y=-8;y<=0;y+=4)R(p*14-1,y,2,2,Gb.h);   // Perlen auf den Bügeln
 var Ap=T(Z,c[0]);for(y=-18;y<=-12;y++)for(x=-3;x<=3;x++)if(x*x+(y+15)*(y+15)<=10)R(x,y,1,1,x<0?Ap.l:Ap.m);R(-4,-15,1,1,Ga.o);R(4,-15,1,1,Ga.o);
 R(-1,-23,2,5,Ga.o);R(-3,-21,6,2,Ga.o);R(0,-22,1,4,Gb.h);R(-2,-21,4,1,Gb.l);   // Kreuzchen auf dem Apfel (Zeichen eines erfundenen Gottes, wie alle)
 F(2,10,function(){return[-28,28]},Ga,{unten:1,glanz:1});
 for(x=-22,p=0;x<=20;x+=8,p++)K(x,4,4,4,p%2?T(Z,'#3c6b85'):Rt);R(-1,5,1,1,'#f6ecd0');
 hermelin(R,-29,28,10,3,function(n){return Z.zz(n+3000)})};

Z_.fuerstenhut=function(Z,c){var R=KR(Z),F=KF(Z),K=KK(Z),Rt=T(Z,c[0]),Ga=T(Z,c[1]),y;
 F(-10,4,function(y){var u=(4-y)/15,w=26*Math.sqrt(Math.max(0,1-u*u));return w<1?null:[-w,w]},Rt,{glanz:1});
 for(y=-9;y<=4;y+=3)R(-12+(y&1),y+1,1,2,Rt.d),R(11,y,1,2,Rt.d);   // Samtfalten
 for(y=-12;y<=3;y++){R(-2,y,5,1,Ga.o);R(-1,y,3,1,y%2?Ga.m:Ga.l)}   // halber Bügel, die andere Hälfte ist noch umstritten
 for(y=-17;y<=-12;y++)for(var x=-2;x<=2;x++)if(x*x+(y+14.5)*(y+14.5)<=7)R(x,y,1,1,x<0?Ga.l:Ga.m);
 for(x=-27;x<=25;x+=13)K(x,-1+Math.round(Math.abs(x)*.05),2,4,Ga);   // kurze Zinken über dem Stulp
 hermelin(R,-31,30,3,8,function(n){return Z.zz(n+3100)})};

Z_.eichenkranz=function(Z,c){var R=KR(Z),Ln=T(Z,c[0]),Lh=T(Z,c[1]),Ei=T(Z,c[2]),s,i;
 for(var x=-28;x<=28;x++){R(x,10,1,2,Ei.o);R(x,10,1,1,Ei.d)}
 function eiche(x,y,Tn){R(x-1,y-1,7,5,Tn.o);R(x,y,5,3,Tn.m);R(x+1,y,3,1,Tn.l);R(x+2,y+1,1,1,Tn.d);R(x-1,y+1,1,1,Tn.m);R(x+5,y+1,1,1,Tn.m)}   // Lappen links und rechts
 for(s=-1;s<=1;s+=2)for(i=7;i>=0;i--){var lx=s<0?-(3+i*3.5)-5:3+i*3.5,ly=4+Math.round(i*.8);eiche(Math.round(lx),ly,i%2?Ln:Lh);eiche(Math.round(lx)+(s<0?2:-2),ly+5,i%2?Lh:Ln)}
 for(s=-1;s<=1;s+=2){var ex=s*20;R(ex-2,13,4,5,Ei.o);R(ex-1,14,2,3,Ei.m);R(ex-2,12,4,2,Ln.d);R(ex-1,14,1,1,Ei.l)}};   // Eicheln, für schlechte Zeiten

Z_.ratsbarett=function(Z,c){var R=KR(Z),F=KF(Z),Sw=T(Z,c[0]),Sh=T(Z,c[1]),Go=T(Z,c[2]),x;
 F(-12,4,function(y){var u=(y+4)/8.5,w=37*Math.sqrt(Math.max(0,1-u*u));return w<2?null:[-w+5,w+5]},Sw,{glanz:1,lo:.3,hi:.7});   // schief und breit, wie es sich gehört
 for(x=-26;x<=36;x+=6)R(x,-3+Math.round(Z.zz(x+3200)*2),3,1,Sh.l);
 F(4,8,function(){return[-29,29]},Sh,{unten:1});
 for(x=-26;x<=24;x+=6){R(x-1,4,5,5,Go.o);R(x,5,3,3,Go.m);R(x,5,1,1,Go.h);R(x+2,7,1,1,Go.d)}
 R(30,-6,3,3,Go.o);R(31,-5,1,1,Go.h);for(var i=0;i<11;i++)R(31+i,-6-Math.round(i*.7),2,1,i%2?'#d2cbbe':'#a69f95')};   // Hutnadel mit Feder

Z_.mitra=function(Z,c){var R=KR(Z),F=KF(Z),Ws=T(Z,c[0]),Go=T(Z,c[1]),Rt=T(Z,c[2]),y,x,a;
  F(-28,8,function(y){var t=Math.min(1,(y+28)/22);return[-24*Math.pow(t,.6),24*Math.pow(t,.6)]},Ws,{unten:1,lo:.25,hi:.7});
 for(y=-26;y<=8;y++){R(-2,y,5,1,Go.o);R(-1,y,3,1,y%3?Go.m:Go.l)}   // Mittelborte
 F(3,8,function(){return[-24,24]},Go,{unten:1,glanz:1});
 var L=lauf(R);for(y=-15;y<=1;y++)for(x=-8;x<=8;x++){var d=x*x+(y+7)*(y+7);if(d>64)continue;
  if(d<=25)L.p(x,y,d>16?Go.o:x+y+7<-2?Rt.l:Rt.m);else if(d>=36&&((Math.atan2(y+7,x)*6/Math.PI+12)|0)%2===0)L.p(x,y,Go.l)}L.f();R(-2,-9,1,1,'#f6ecd0')};   // Sonne mit Strahlen

Z_.hornreif=function(Z,c){var R=KR(Z),F=KF(Z),Le=T(Z,c[0]),Kn=T(Z,c[1]),Rt=T(Z,c[2]),pass,t,s;
 for(pass=0;pass<2;pass++)for(s=-1;s<=1;s+=2)for(t=0;t<=1;t+=.025){var x=Math.round(s*(25+19*Math.sin(t*1.5708))),y=Math.round(5-20*Math.pow(t,1.3)),d=Math.max(1,Math.round(5.5*(1-t)+1));
  if(pass===0)R(x-d/2-1,y-1,d+2,3,Kn.o);else{var Tn=t>.8?T(Z,'#7f7870'):Kn;R(x-d/2,y,d,1,Tn.m);R(x-d/2,y,1,1,s<0?Tn.l:Tn.d);if(t<.8&&Math.round(t*40)%5===0)R(x-d/2,y,d,1,Tn.d)}}   // Rillen im Horn
 F(4,10,function(){return[-30,30]},Le,{unten:1});
 for(var x=-26,i=0;x<=24;x+=6,i++){var Tn=i%2?Rt:Kn;R(x-1,5,5,5,Tn.o);R(x,6,3,3,Tn.m);R(x,6,1,1,Tn.h)}};

Z_.beutekrone=function(Z,c){var R=KR(Z),Ga=T(Z,c[0]),Gb=T(Z,c[1]),Bl=T(Z,c[2]),x,y,k=.12,i;
 var Z5=[[-22,9],[-11,6],[0,12],[11,3],[22,8]];   // Zinken ungleich, einer abgebrochen
 for(i=0;i<5;i++){var zx=Z5[i][0],zh=Z5[i][1],b0=3+Math.round(zx*k);for(y=b0-zh;y<b0;y++){var w=Math.max(1,Math.round((y-(b0-zh))*.45));if(i===3)w=3;R(zx-w-1,y,w*2+3,1,Ga.o);R(zx-w,y,w*2+1,1,(y&1)?Ga.m:Gb.l);R(zx+w,y,1,1,Ga.d)}
  if(i!==3){R(zx-1,b0-zh-2,3,3,Ga.o);R(zx,b0-zh-1,1,1,Gb.h)}else{R(zx-2,b0-zh-1,2,1,Ga.o);R(zx+1,b0-zh-2,2,1,Ga.o)}}
 for(x=-27;x<=27;x++){var yo=3+Math.round(x*k);R(x,yo-1,1,9,Ga.o);R(x,yo,1,7,Ga.m);R(x,yo,1,1,Gb.h);R(x,yo+6,1,1,Ga.d);if(x>4&&x<9)R(x,yo+2,1,2,Ga.d)}   // Beule
 R(-16,3+Math.round(-15*k)+1,4,4,Bl.o);R(-15,3+Math.round(-15*k)+2,2,2,Bl.l);R(-4,3+1,4,4,Ga.o);R(-3,4+1,2,2,'#b8351f');R(13,3+Math.round(14*k)+1,4,4,Ga.o);R(14,3+Math.round(14*k)+2,2,2,'#0e0c0b');   // leere Fassung
 for(i=0;i<10;i++)R(23+Math.round(i*.6),2+i,1,1,'#a69f95');R(26,11,10,7,'#5a4a30');R(27,12,8,5,'#d8c499');R(28,13,5,1,'#3e3934');R(28,15,3,1,'#3e3934');R(27,12,1,1,'#5a4a30')};   // Preisschild

// ── Schmuck: Herrschaftszeichen auf der Brust (Ebene vorn) ──
Z_.halsplatte=function(Z,c){var r=Z.r,sx=Z.x0,Ga=T(Z,c[0]),Gb=T(Z,c[1]),x,y;
 Z.form(80,94,function(y){var iw=y<91?18*Math.sqrt(Math.max(0,1-((y-80)/11)*((y-80)/11))):0,hw=31-(y-80)*.75;return hw<=iw+1?null:[sx-hw,sx+hw,iw>1?[sx-iw,sx+iw]:null]},Ga,{unten:1,lo:.25,hi:.7});
 for(x=-28;x<=28;x+=5){var a=Math.atan2(10,x);for(var t=0;t<11;t++){var px=sx+Math.round(x*(1-t*.04)),py=80+Math.round(t*Math.sin(a)*1.1);if(Math.abs(px-sx)>kragen(py,0)+2&&py<95)r(px,py,1,1,Ga.d)}}   // Plattenfugen
 for(x=-30;x<=30;x+=3){y=Math.round(80+(1-x*x/961)*14);if(y<104)r(sx+x,y,2,2,Gb.h)}   // Perlrand
 Z.kasten(sx-3,88,6,6,T(Z,c[2]));r(sx-2,89,2,1,'#e05a34')};

Z_.wappenkette=function(Z,c){var r=Z.r,sx=Z.x0,Ga=T(Z,c[0]),Rt=T(Z,c[1]),Bl=T(Z,c[2]),x,y;
 for(x=-22;x<=22;x+=3){y=bogen(x,22,12);r(sx+x-1,y-1,4,3,Ga.o);r(sx+x,y,2,1,(x/3)%2?Ga.l:Ga.m)}
 Z.form(91,103,function(y){var w=y<98?7:7-(y-97)*1.2;return w<1?null:[sx-w,sx+w]},Rt,{unten:1,lo:.2,hi:.7});
 for(y=93;y<=99;y+=3)for(x=-6;x<=6;x++)if(y<98||Math.abs(x)<7-(y-97)*1.2)r(sx+x,y,1,1,(x+y)%3?Ga.m:Ga.l);   // drei Balken
 r(sx-1,101,2,1,Bl.l);r(sx-2,92,1,1,Rt.h)};

Z_.ordensstern=function(Z,c){var r=Z.r,sx=Z.x0,Si=T(Z,c[0]),Bl=T(Z,c[1]),Go=T(Z,c[2]),y,a,i;
 for(y=80;y<=95;y++)for(var s=-1;s<=1;s+=2){var x=sx+s*Math.round(20-(y-80)*1.25);r(x-1,y,4,1,Bl.o);r(x,y,2,1,y%2?Bl.m:Bl.l)}
 for(i=0;i<8;i++){a=i*Math.PI/4;var L=i%2?5:8;for(var t=0;t<=L;t++){var px=sx+Math.round(Math.cos(a)*t),py=96+Math.round(Math.sin(a)*t),w=t<L-2?2:1;r(px-1,py-1,w+1,w+1,Si.o)}}
 for(i=0;i<8;i++){a=i*Math.PI/4;L=i%2?4:7;for(t=0;t<=L;t++){px=sx+Math.round(Math.cos(a)*t);py=96+Math.round(Math.sin(a)*t);r(px,py,1,1,i<4?Si.l:Si.m)}}
 scheibe(r,sx,96,2,Go)};

Z_.rutenbuendel=function(Z,c){var r=Z.r,sx=Z.x0,Ei=T(Z,c[0]),Ho=T(Z,c[1]),Go=T(Z,c[2]),x,y;
 for(x=-20;x<=20;x+=2){y=bogen(x,20,9);r(sx+x,y+1,2,1,Go.o);r(sx+x,y,2,1,x%4?Go.l:Go.d)}
 for(x=-4;x<=4;x+=2){r(sx+x-1,88,3,16,Ho.o);r(sx+x,89,1,15,x<0?Ho.l:Ho.m)}
 for(y=91;y<=101;y+=5){r(sx-5,y,11,2,'#5d0b07');r(sx-5,y,11,1,'#8c1a10')}   // Riemen
 Z.form(86,95,function(y){return[sx-11+Math.abs(y-90.5)*.6,sx-4]},Ei,{unten:1,glanz:1});r(sx-4,86,2,3,Ho.o)};

Z_.muenzkette=function(Z,c){var r=Z.r,sx=Z.x0,Ga=T(Z,c[0]),Gb=T(Z,c[1]),Si=T(Z,c[2]),x,i=0;
 for(x=-24;x<=24;x+=5,i++){var y=bogen(x,24,11);scheibe(r,sx+x,y+1,2,i%3===1?Si:i%2?Gb:Ga)}
 scheibe(r,sx,96,5,Ga);r(sx-1,95,3,3,Ga.o);r(sx,96,1,1,'#24201d');r(sx-4,93,2,1,Gb.h)};   // Münze mit Loch, wie die Kasse

Z_.sonnenscheibe=function(Z,c){var r=Z.r,sx=Z.x0,Ga=T(Z,c[0]),Gb=T(Z,c[1]),Or=T(Z,c[2]),i;
 kordel(Z,16,8,'#482a10',1);
 for(i=0;i<16;i++){var a=i*Math.PI/8,L=i%2?12:14;for(var t=10;t<=L;t++){var py=95+Math.round(Math.sin(a)*t);if(py<103)r(sx+Math.round(Math.cos(a)*t),py,2,2,t===L?Ga.o:Ga.l)}}
 scheibe(r,sx,95,9,Ga);scheibe(r,sx,95,5,Gb);scheibe(r,sx,95,2,Or)};

Z_.zahnkette=function(Z,c){var r=Z.r,sx=Z.x0,Kn=T(Z,c[0]),Rt=T(Z,c[2]),x,i=0;
 kordel(Z,22,11,c[1],1);
 for(x=-20;x<=20;x+=4,i++){var y=bogen(x,22,11)+1;if(i%2){r(sx+x-1,y,3,3,Rt.o);r(sx+x,y,1,1,Rt.l);continue}
  var L=3+Math.round(Z.zz(x+3300)*3);for(var t=0;t<L;t++){var w=t<L-2?2:1;r(sx+x-1,y+t,w+2,1,Kn.o)}for(t=0;t<L-1;t++)r(sx+x,y+t,t<L-3?2:1,1,t?Kn.m:Kn.l)}
 for(var t2=0;t2<9;t2++){var w2=t2<6?3:t2<8?2:1;r(sx-w2,92+t2,w2*2+1,1,Kn.o);if(t2<8)r(sx-w2+1,92+t2,Math.max(1,w2*2-1),1,t2<2?Kn.l:Kn.m)}};   // die große Klaue in der Mitte

Z_.ringkette=function(Z,c){var r=Z.r,sx=Z.x0,Ga=T(Z,c[0]),Si=T(Z,c[1]),Rt=T(Z,c[2]),x,i=0;
 kordel(Z,24,12,'#482a10',1);
 for(x=-22;x<=22;x+=4,i++){var y=bogen(x,24,12)+2,Tn=i%3===2?Si:Ga;r(sx+x-2,y,5,5,Tn.o);r(sx+x-1,y,3,1,Tn.l);r(sx+x-2,y+1,1,3,Tn.m);r(sx+x+2,y+1,1,3,Tn.d);r(sx+x-1,y+4,3,1,Tn.d);
  if(i%4===1){r(sx+x-1,y-2,3,2,Rt.o);r(sx+x,y-2,1,1,Rt.l)}}};   // zwölf Familien, zwölf Ringe

Z_.kammerschluessel=function(Z,c){var r=Z.r,sx=Z.x0,Ga=T(Z,c[0]),Gb=T(Z,c[1]),Bl=T(Z,c[2]),y,x=sx+26;
 for(y=80;y<=88;y++){r(x-4+Math.round((y-80)*.3),y,3,1,Bl.o);r(x-3+Math.round((y-80)*.3),y,1,1,Bl.l)}
 r(x-6,87,12,4,Bl.o);r(x-5,88,4,2,Bl.m);r(x+1,88,4,2,Bl.m);r(x-1,87,2,4,Bl.d);   // Schleife
 for(y=-4;y<=4;y++)for(var dx=-4;dx<=4;dx++){var d=dx*dx+y*y;if(d<=20&&d>=6)r(x+dx,93+y,1,1,d>14?Ga.o:dx+y<0?Gb.l:Ga.m)}   // Reide
 r(x-2,97,4,7,Ga.o);r(x-1,97,2,7,Gb.l);r(x+2,100,4,3,Ga.o);r(x+2,101,3,1,Ga.m);r(x+2,98,3,1,Ga.o)};

// ── Kleidung (Ebene rumpf) ──
Z_.kaufherrenrobe=function(Z,c){var r=Z.r,sx=Z.x0,y,x;grundkleid(Z,'kittel-eng',c[0]);
 var Pz=T(Z,c[2]);Z.form(79,87,function(y){var hw=Math.min(56,schulter(y)+6),io=kragen(y,-5);return[sx-hw,sx+hw,io?[sx-io,sx+io]:null]},Pz,{lo:.25,hi:.7});
 for(x=-54;x<=54;x+=2){var lg=3+Math.round(Z.zz(x+3400)*4);r(sx+x,86,2,lg,Pz.o);r(sx+x,86,1,lg-1,Z.zz(x+3500)<.5?Pz.m:Pz.l)}   // Pelzkante, ausgefranst
 for(y=93;y<104;y+=4){r(sx-2,y,4,3,'#6d440e');r(sx-1,y,2,2,'#f0c868')}};

Z_.konsulstoga=function(Z,c){var r=Z.r,sx=Z.x0,Pu=T(Z,c[1]),y;grundkleid(Z,'toga',c[0]);
 for(y=80;y<104;y++){var x0=sx-48+(y-80)*1.5,xr=Math.round(x0+30+(y-80)*.6);r(xr-5,y,6,1,Pu.o);r(xr-4,y,4,1,y%3?Pu.m:Pu.l)}
 for(y=86;y<104;y++){var xs=sx+30+Math.round((y-86)*.4);r(xs,y,3,1,Pu.m);r(xs,y,1,1,Pu.l)}};   // Saum über der rechten Schulter

Z_.sonnenrobe=function(Z,c){var r=Z.r,sx=Z.x0,Go=T(Z,c[1]),Rt=T(Z,c[2]),y,s;grundkleid(Z,'tunika',c[0]);
 for(s=-1;s<=1;s+=2)for(y=83;y<104;y++){var x=sx+s*(26+Math.round((y-83)*.25));r(x-2,y,6,1,Go.o);r(x-1,y,4,1,y%4?Go.m:Go.l);if(y%4===1)r(x,y,2,1,Rt.m)}
 for(y=80;y<97;y++){var io=kragen(y,0);if(io){r(sx-io-5,y,2,1,Go.m);r(sx+io+3,y,2,1,Go.d)}}};

Z_.fellmantel=function(Z,c){var r=Z.r,sx=Z.x0,Fa=T(Z,c[1]),Fb=T(Z,c[2]),x,y;grundkleid(Z,'tunika-kurz',c[0]);
 for(y=88;y<102;y+=3){r(sx-5,y,3,1,'#24140a');r(sx+3,y,3,1,'#24140a');r(sx-2,y+1,4,1,'#9e774f')}   // Schnürung
 for(x=-80;x<=80;x+=2){if(Math.abs(x)<17)continue;var top=78+Math.abs(x)*.06,lg=7+Math.round(Z.zz(x+3600)*7),Tn=Z.zz(x+3700)<.5?Fa:Fb;r(sx+x,top,2,lg+1,Tn.o);r(sx+x,top,2,lg,Tn.m);r(sx+x,top,1,Math.max(1,lg-3),Tn.l)}};

Z_.flickenpurpur=function(Z,c){var r=Z.r,sx=Z.x0,i,x,y;grundkleid(Z,'tunika',c[0]);
 var F=[c[1],c[2],'#3b1032','#864075','#5e2250'];
 for(i=0;i<14;i++){var px=sx-62+Math.round(Z.zz(i+3800)*120),py=84+Math.round(Z.zz(i+3850)*12),pw=8+Math.round(Z.zz(i+3900)*9),ph=Math.min(5+Math.round(Z.zz(i+3950)*6),103-py);
  if(Math.abs(px+pw/2-sx)<kragen(py,0)+pw/2+2)continue;var Tn=T(Z,F[i%F.length]);r(px-1,py-1,pw+2,ph+2,Tn.o);r(px,py,pw,ph,Tn.m);r(px,py,pw,1,Tn.l);
  for(x=px;x<px+pw;x+=2){r(x,py-1,1,1,'#d8c499');r(x+1,py+ph,1,1,'#d8c499')}}   // Stiche, mal ordentlich, mal nicht
 r(sx+24,92,3,3,'#9c6a20');r(sx+25,93,1,1,'#f0c868')};   // der ehrlich gekaufte Knopf

// ── Hintergründe (Ebene hinten, 160 × 104) ──
Z_.thronsaal=function(Z,c){var r=Z.r,Pd=c[0],St=T(Z,c[1]),Go=T(Z,c[2]),x,y,s;
 r(0,0,160,104,Pd);for(x=28;x<132;x+=8){r(x,0,8,104,'#3b1032');r(x+2,0,3,104,'#5e2250');r(x+3,0,1,104,'#864075')}
 for(s=0;s<2;s++){var x0=s?136:4;r(x0,0,20,104,St.m);for(x=x0+2;x<x0+20;x+=4){r(x,6,1,90,St.d);r(x+1,6,1,90,St.l)}r(x0,0,1,104,St.o);r(x0+19,0,1,104,St.d);
  r(x0-3,0,26,6,St.l);r(x0-3,6,26,1,St.o);r(x0-3,96,26,8,St.m);r(x0-3,96,26,1,St.h)}   // Säulen
 r(46,10,68,94,Go.o);r(48,12,64,92,Go.m);r(48,12,64,1,Go.h);r(48,12,1,92,Go.l);r(111,13,1,91,Go.d);
 r(53,17,54,87,'#5d0b07');for(y=19;y<104;y+=8)for(x=55+((y/8)&1)*4;x<106;x+=8){r(x,y,2,2,'#8c1a10');r(x,y,1,1,'#b8351f')}   // Samt mit Rautenmuster
 for(y=0;y<12;y++){var w=Math.round(34*Math.sqrt(Math.max(0,1-((12-y)/12)*((12-y)/12))));r(80-w,y,w*2,1,y?Go.m:Go.o);r(80-w,y,1,1,Go.o);r(80+w-1,y,1,1,Go.o)}
 for(x=56;x<=104;x+=24)scheibe(r,x,3,2,Go);};

Z_.ratssaal=function(Z,c){var r=Z.r,Dk=T(Z,c[0]),Ho=T(Z,c[1]),Sa=c[2],x,y,i;
 r(0,0,160,104,Ho.m);for(y=2;y<70;y+=34)for(x=2;x<160;x+=26){r(x,y,24,32,Ho.d);r(x+2,y+2,20,28,Ho.m);r(x+2,y+2,20,1,Ho.l);r(x+2,y+29,20,1,Dk.o)}
 r(10,8,18,22,Dk.o);r(12,10,14,18,'#8ec0cc');r(12,10,14,3,'#f6ecd0');for(x=15;x<26;x+=4)r(x,10,1,18,Dk.o);r(12,18,14,1,Dk.o);   // hohes Fenster, vergittert
 for(y=70;y<=86;y+=14){r(0,y,160,5,Dk.o);r(0,y,160,1,Ho.l);r(0,y+1,160,3,Dk.m)}
 Z.form(52,79,function(y){var w=y<56?6:y<60?10:10-(y-60)*.12;return[22-w,22+w]},T(Z,'#955f3f'),{unten:1,glanz:1});r(17,53,4,1,'#0e0c0b');r(24,53,4,1,'#0e0c0b');   // Urne mit zwei Schlitzen
 r(120,8,34,44,Dk.o);r(122,10,30,40,'#24201d');for(i=0;i<26;i++){var tx=124+(i%7)*4,ty=13+((i/7)|0)*9;r(tx,ty,1,6,Sa);if(i%5===4)for(var k=0;k<5;k++)r(tx-15+k*3,ty+1+k,2,1,Sa)}
 for(i=0;i<8;i++){r(126+i,39+i,2,1,'#e05a34');r(133-i,39+i,2,1,'#e05a34')}};   // die eine Stimme, die nicht zählt

Z_.tempelhalle=function(Z,c){var r=Z.r,Sd=T(Z,c[0]),Sl=T(Z,c[1]),Go=T(Z,c[2]),x,y,i,s;
 r(0,0,160,104,Sd.m);for(y=0;y<104;y+=16){if(y+15<104)r(0,y+15,160,1,Sd.o);for(x=-((y/16)%2)*16;x<160;x+=32){if(Z.zz(x*7+y+4000)<.5)r(x,y,31,Math.min(15,104-y),Sd.l);if(x+31<160)r(x+31,y,1,15,Sd.o)}}
 var L=lauf(r,2);for(y=0;y<74;y+=2)for(x=38;x<123;x++){var dx=x-80,dy=y+1-32,d=dx*dx+dy*dy;if(d>42*42)continue;if(d>37*37){L.p(x,y,d>40*40?Sl.o:Sl.l);continue}
  var a=((Math.atan2(dy,dx)+Math.PI)*4/Math.PI)|0;L.p(x,y,d<12*12?'#f6ecd0':a%2?Go.m:'#f6ecd0')}L.f();   // Sonnenfenster in Doppelzeilen, 8 Strahlen
 for(s=0;s<2;s++){var bx=s?136:24;r(bx-1,70,3,34,'#6d440e');r(bx-1,70,1,34,'#9c6a20');
  Z.form(62,70,function(y){return[bx-11+(y-62)*.5,bx+11-(y-62)*.5]},T(Z,'#9c6a20'),{unten:1,glanz:1});
  for(i=0;i<9;i++){var fx=bx-7+i*2,fh=6+Math.round(Z.zz(i+s*20+4100)*10);r(fx,62-fh,2,fh,'#b8351f');r(fx,62-fh+3,2,Math.max(1,fh-5),'#e05a34');if(fh>9)r(fx,62-fh+6,1,fh-8,'#f0c868')}
  for(i=0;i<14;i++)r(bx-4+Math.round(Math.sin(i*.7+s)*4),44-i*3,3,2,i%2?Sl.m:Sl.d)}   // Rauch
 };

Z_.langhaus=function(Z,c){var r=Z.r,Dk=c[0],Ho=T(Z,c[1]),Hl=c[2],x,y,i;
 for(y=0;y<104;y+=12){r(0,y,160,12,Ho.m);r(0,y,160,2,Hl);if(y+10<104)r(0,y+10,160,2,Dk);for(i=0;i<4;i++)r(Math.round(Z.zz(y*3+i+4200)*156),y+4,4,3,Ho.d)}
 for(i=0;i<2;i++){var s=i?1:-1;for(var t=0;t<70;t+=2){var px=22+s*(t*.5-17),py=8+t;r(px,py,2,3,'#482a10')}r(22+s*18,6,4,4,'#a69f95');r(22+s*18,6,2,2,'#d2cbbe')}   // gekreuzte Speere
 var S=[[22,40,12,'#8c1a10'],[138,30,12,'#224a63']];
 S.forEach(function(q,j){scheibe(r,q[0],q[1],q[2],T(Z,q[3]));scheibe(r,q[0],q[1],3,T(Z,'#7f7870'));
  if(j===1)for(var k=0;k<8;k++)r(q[0]+3+k,q[1]-9+k+(k&1),1,1,'#0e0c0b')});   // einer mit Riss: der Besitzer hatte einen größeren
 r(30,66,3,30,'#482a10');for(i=0;i<5;i++){var fh=4+Math.round(Z.zz(i+4300)*6);r(28+i,64-fh,1,fh,i%2?'#e05a34':'#f0c868')}};

Z_.raubburg=function(Z,c){var r=Z.r,Dk=T(Z,c[0]),St=T(Z,c[1]),Pa=c[2],x,y,i;
 r(0,0,160,104,St.d);for(y=0;y<104;y+=13){r(0,y,160,1,St.l);if(y+12<104)r(0,y+12,160,1,Dk.o);for(x=-Math.round(Z.zz(y+4400)*10);x<160;){var w=14+Math.round(Z.zz(x*3+y+4450)*14);if(Z.zz(x+y+4500)<.5)r(x+1,y+1,w-2,11,St.m);if(x+w-1<160)r(x+w-1,y+1,1,11,Dk.o);x+=w}}   // grobe Steinwand
 for(i=0;i<2;i++){var px=8+i*18,py=12+i*8;r(px,py,20,26,'#8a7349');r(px+1,py+1,18,24,Pa);r(px+3,py+3,14,2,'#3e3934');for(y=py+8;y<py+22;y+=3)r(px+3,y,6+Math.round(Z.zz(y+i+4600)*8),1,'#5c5650');
  for(var k=0;k<6;k++){r(px+4+k*2,py+8+k*2,2,2,'#8c1a10');r(px+14-k*2,py+8+k*2,2,2,'#8c1a10')}r(px+9,py,2,2,'#7f7870')}   // Steckbriefe, durchgestrichen
 for(x=104;x<160;x+=2){y=20+Math.round((x-104)*.12);r(x,y,2,6,Dk.o);r(x,y+1,2,4,((x-104)/8|0)%2?'#8c1a10':'#d2cbbe')}r(102,16,6,14,'#3e3934');   // Zollschranke
 var Sk=T(Z,'#7e5836');[[132,68,13],[151,76,9]].forEach(function(q){for(y=q[1]-q[2];y<104;y++){var u=(y-(q[1]-q[2]))/(q[2]*1.6),w=Math.round(q[2]*Math.min(1,u*1.6)*(1-u*u*.25));if(w<1)continue;
   r(q[0]-w-1,y,w*2+3,1,Sk.o);r(q[0]-w,y,w,1,Sk.l);r(q[0],y,Math.max(1,w-2),1,Sk.m);r(q[0]+w-2,y,2,1,Sk.d)}
  r(q[0]-2,q[1]-q[2]-2,4,2,'#3e2016')});   // Beutesäcke
 for(i=0;i<6;i++)scheibe(r,112+Math.round(Z.zz(i+4700)*44),99+Math.round(Z.zz(i+4750)*4),1,T(Z,'#f0c868'));};

Z_.vorzimmer=function(Z,c){var r=Z.r,Pu=T(Z,c[0]),Ho=T(Z,c[1]),Go=T(Z,c[2]),x,y;
 r(0,0,160,104,Pu.m);for(x=0;x<160;x+=10){r(x,0,2,104,Pu.l);r(x+5,0,1,104,Pu.d)}
 r(48,2,64,102,Ho.o);for(var s=0;s<2;s++){var dx=50+s*31;r(dx,4,29,100,Ho.m);r(dx,4,29,1,Ho.l);r(dx,4,1,100,Ho.l);
  for(y=10;y<100;y+=30){r(dx+4,y,21,24,Ho.d);r(dx+5,y+1,19,22,Ho.m);r(dx+5,y+1,19,1,Ho.l)}}
 Z.kasten(75,58,3,6,Go);Z.kasten(82,58,3,6,Go);
 r(2,72,40,4,Ho.o);r(2,72,40,1,Ho.l);r(4,76,3,28,Ho.o);r(36,76,3,28,Ho.o);r(2,68,40,4,Ho.d);   // Wartebank, blank gesessen
 r(120,42,36,3,Ho.o);r(120,42,36,1,Ho.l);r(132,22,12,2,Ho.o);r(132,40,12,2,Ho.o);r(132,24,1,16,Ho.d);r(143,24,1,16,Ho.d);
 for(y=24;y<40;y++){var w=Math.max(1,Math.round(Math.abs(y-32)*.6));r(138-w,y,w*2,1,'#d2cbbe');if(y>35||y===25)r(138-w+1,y,Math.max(1,w*2-2),1,'#d8c499')}r(137,30,2,4,'#d8c499');   // Sanduhr
 };

// ── Minibild 80 × 100: eigene Hüte, wo die Formen aus KAPPE das Wesentliche verlieren (PV0: mini.hut als Funktion) ──
var MINIHUT={
 hornreif:function(k,o){var f=function(x,y,w,h,c){k.fillStyle=c;k.fillRect(x,y,w,h)},y=o.top+3,i;f(o.m-o.hw,y,o.hw*2,2,'#5f3d23');
  for(i=0;i<7;i++){var dy=Math.round(i*i*.18)+i;f(o.m-o.hw-1-i,y-dy,2,2,i>4?'#7f7870':'#d2cbbe');f(o.m+o.hw-1+i,y-dy,2,2,i>4?'#7f7870':'#d2cbbe')}
  for(i=-o.hw+2;i<o.hw-1;i+=4)f(o.m+i,y,2,1,'#d2cbbe')},
 mitra:function(k,o){var f=function(x,y,w,h,c){k.fillStyle=c;k.fillRect(x,y,w,h)},y;
  for(y=0;y<10;y++){var w=Math.max(1,Math.round((o.hw-1)*(.35+.65*y/9)));f(o.m-w,o.top-7+y,w*2,1,y?'#f6ecd0':'#a69f95');f(o.m+w-1,o.top-7+y,1,1,'#d2cbbe')}
  f(o.m-1,o.top-7,2,10,'#c3a347');f(o.m-o.hw+1,o.top+1,o.hw*2-2,2,'#c3a347');f(o.m-1,o.top-3,2,2,'#b8351f')}};

// ── Anmelden ──
var DATEN=lade(),LISTE=[];
(DATEN&&DATEN.varianten||[]).forEach(function(d){var fn=Z_[d.kurz];if(!fn)return;var c=d.farben||[],eb=EBENE[d.feld];
 var mini=MINIHUT[d.kurz]?Object.assign({},d.mini,{hut:MINIHUT[d.kurz]}):d.mini;
 var v={id:'herrscher:'+d.kurz,stand:d.stand,feld:d.feld,anteil:d.anteil,wenn:d.wenn||null,mini:mini,karte:d.karte,de:d.de,witz:d.witz,farben:c,
  zeichne:function(Z){if(!Z||Z.ebene!==eb)return;fn(Z,c)}};
 LISTE.push(v);var P=root.PORTRAIT;if(P&&typeof P.variante==='function')P.variante(v);else(root.PV_WARTE=root.PV_WARTE||[]).push(v)});
var A={varianten:LISTE,zeichner:Z_,EBENE:EBENE,daten:DATEN,MINIHUT:MINIHUT};
if(typeof module!=='undefined'&&module.exports&&root.PV_WARTE)A.PV_WARTE=root.PV_WARTE;   // Node: PV0 holt module.exports.PV_WARTE nach
root.PV_HERRSCHER=A;
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
