// WAS DIE DATEI TUT: Kampfplatz „Sand Pit“ (KP2, KAMPFPLATZ_FAHRPLAN.md): Rund aus Trockenmauer mit Holzbänken, gestreifte Marktbude als Ehrenloge. Idee: Das ganze Geld ging in den Sand, für alles andere hat es nicht gereicht.
// Läuft nur im Hintergrundkern (kampfplatz.js). Reines Bild, keine Spielregel. Texte: sprache/kampfplatz-sand-en.json. Ansehen: node tools/kp-bild.cjs sand alles.
// Aufbau: Ringe aus Ellipsen (STUFE), Punkt für Punkt gefüllt: Sand, Mauer, Kranz, sechs Bankreihen, Außenmauer, Umland. Darauf gemalte Dinge. Vorn liegt der Mauerkranz vor den Figuren, dahinter sitzen Leute.
// Bewegtes (TEILE) malt sich auf eine Kopie des fertigen Grunds; Bild 0 ist die Ruhelage und steht auch im Grund. So springt nichts, wenn der Kampf beginnt.
(function(){
'use strict';
var K=self.AT3KAMPFPLATZ,F=K.MASS.FELD,CX=F.cx,TAU=Math.PI*2,REIHEN=6;
// Ellipse aus hinterster Zeile, vorderster Zeile und halber Breite
function E(h,v,rx){return{cy:(h+v)/2,ry:(v-h)/2,rx:rx}}
var STUFE=[E(244,1314,928),E(152,1310,936),E(128,1334,964)];
for(var i=1;i<=REIHEN;i++)STUFE.push(E(128-38*i,1334+42*i,964+44*i));
STUFE.push(E(-146,1588,1234),E(-168,1612,1262));
var AUSSEN=STUFE.length-1;
function mass(e,x,y){var a=(x-CX)/e.rx,b=(y-e.cy)/e.ry;return Math.sqrt(a*a+b*b)}
function hinten(e,x){var a=(x-CX)/e.rx;return a*a>=1?e.cy:e.cy-e.ry*Math.sqrt(1-a*a)}   // Zeile der Ellipse hinten bei x
// Bogenlänge je Winkel, damit Steine überall gleich breit sind
var BOGEN=(function(){var t=new Float32Array(4097),e=STUFE[1],s=0;for(var i=0;i<4096;i++){t[i]=s;var a=i/4096*TAU-Math.PI;s+=Math.hypot(e.rx*Math.sin(a),e.ry*Math.cos(a))*TAU/4096}t[4096]=s;return t})();
function bogen(a){var q=(a+Math.PI)/TAU*4096,i=q|0;if(i>4095)i=4095;return BOGEN[i]+(BOGEN[i+1]-BOGEN[i])*(q-i)}
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function ton(c,f){return[Math.min(255,c[0]*f)|0,Math.min(255,c[1]*f)|0,Math.min(255,c[2]*f)|0]}
function L(s){return s.split(' ').map(rgb)}

// ── Farben je Baustil, abgenommen vom Bild auf der Weltkarte ──
var FARBEN={
 stein:{mauer:L('#a69f95 #8f887e #7f7870 #b9b1a4 #97897a #77706a'),fuge:rgb('#2c2723'),kranz:L('#d2cbbe #c4bcae #dcd6ca #b9b1a4'),holz:L('#b18346 #a3763c #bd8f50 #97692f #c49a5c'),spalt:rgb('#412614'),
  land:L('#536f26 #48621f #5f7c2c #3f571b'),weg:L('#9e774f #8d6843 #7e5836'),stoff:['#b8351f','#f6ecd0','#8c1a10','#d8c499'],flick:'#c3a347',pfosten:'#69421c',moos:rgb('#5d6b38')},
 lehm:{mauer:L('#c0a071 #b89766 #c7a87a #b08e5e'),fuge:rgb('#5f3d23'),kranz:L('#dcc79c #d4bd8f #e2cfa8 #ccb482'),holz:L('#b79664 #aa8956 #c1a06d #9f7d4b #c9aa78'),spalt:rgb('#4e3320'),
  land:L('#bd9c6b #b3915f #c7a878 #a88655'),weg:L('#a27b50 #946e46 #87633e'),stoff:['#c3a347','#9a7a28','#6c5213','#f0c868'],flick:'#b8351f',pfosten:'#69421c',moos:rgb('#a8883f')},
 holz:{mauer:L('#8c602e #7e5526 #99692f #744d22 #a2743a'),fuge:rgb('#2a180a'),kranz:L('#b18346 #a3763c #bf9150 #97692f'),holz:L('#a97b40 #9b6e36 #b58747 #8c602e #bc9052'),spalt:rgb('#38200f'),
  land:L('#486423 #3f581d #54712a #374e19'),weg:L('#8d6843 #7e5836 #6f4c2d'),stoff:['#d9b64e','#c3a347','#9a7a28','#f0c868'],flick:'#6f8c39',pfosten:'#482a10',moos:rgb('#486423')}};

// ── Schrift: 5 × 7 Punkte, fünf Spalten je Zeichen, immer scharf ──
var ZEICHEN={'!':'00005f0000',"'":'0000070000',',':'0050300000','-':'0808080808','.':'0060600000','/':'2010080402',':':'0036360000',
 0:'3e5149453e',1:'00427f4000',2:'4261514946',3:'2141454b31',4:'1814127f10',5:'2745454539',6:'3c4a494930',7:'0171090503',8:'3649494936',9:'064949291e',
 A:'7e1111117e',B:'7f49494936',C:'3e41414122',D:'7f4141221c',E:'7f49494941',F:'7f09090901',G:'3e4149497a',H:'7f0808087f',I:'00417f4100',J:'2040413f01',K:'7f08142241',L:'7f40404040',M:'7f020c027f',
 N:'7f0408107f',O:'3e4141413e',P:'7f09090906',Q:'3e4151215e',R:'7f09192946',S:'4649494931',T:'01017f0101',U:'3f4040403f',V:'1f2040201f',W:'3f4038403f',X:'6314081463',Y:'0708700807',Z:'6151494543'};
function breite(s){return s.length*6-1}
function schreib(g,s,x,y,k,f){g.fillStyle=f;for(var i=0;i<s.length;i++){var z=ZEICHEN[s[i]];if(!z)continue;for(var a=0;a<5;a++){var v=parseInt(z.substr(a*2,2),16);for(var b=0;b<7;b++)if(v>>b&1)g.fillRect(x+(i*6+a)*k,y+b*k,k,k)}}}

self.AT3KAMPFPLATZ.melde((function(){
var H,P,R,stil,flick={},planken,TEILE=[],GRUND;
// Punktbild aus Zeilen: Buchstabe → Farbe
function bild(g,z,x,y,k,f){for(var j=0;j<z.length;j++)for(var i=0;i<z[j].length;i++){var c=f[z[j][i]];if(c){g.fillStyle=c;g.fillRect(x+i*k,y+j*k,k,k)}}}
function linie(g,x0,y0,x1,y1,d,f){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/2|0;g.fillStyle=f;for(var i=0;i<=n;i++)g.fillRect(Math.round((x0+(x1-x0)*i/(n||1))/2)*2-d/2,Math.round((y0+(y1-y0)*i/(n||1))/2)*2-d/2,d,d)}
// Brett mit Maserung, Nägeln und dunkler Unterkante
function brett(g,x,y,b,h,c,s){c=typeof c==='string'?rgb(c):c;for(var j=0;j<h;j+=2)for(var i=0;i<b;i+=2){var q=H.hs((i/14|0)+(H.hs(j,s,3)*9|0),j,s),t=.94+q*.12;if(j<2)t=1.16;if(j>=h-2)t=.62;if(i<2||i>=b-2)t*=.8;var k=ton(c,t);g.fillStyle='rgb('+k+')';g.fillRect(x+i,y+j,2,2)}}
// Schild: Bretter mit Schrift, leicht schief (neig = Punkte über die ganze Breite)
function schild(g,x,y,text,k,o){o=o||{};var Z=text.split('|'),b=0;Z.forEach(function(z){b=Math.max(b,breite(z))});b=b*k+(o.rand||8)*2;if(b&1)b++;var zh=9*k+2,h=Z.length*zh+8;h+=h&1;
 var c=H.leinwand(b,h),q=c.getContext('2d'),bh=Math.ceil(h/(o.bretter||2)/2)*2;for(var j=0,n=0;j<h;j+=bh,n++)brett(q,(n%2)*2,j,b-2-(n%2)*2,Math.min(bh,h-j),o.holz||'#d8bc86',n+x);
 Z.forEach(function(z,i){schreib(q,z,o.links?(o.rand||8):Math.round((b-breite(z)*k)/2),6+i*zh,k,o.farbe||'#2a180a')});
 if(!o.ohne){q.fillStyle='#3a332d';[[5,5],[b-9,5],[5,h-9],[b-9,h-9]].forEach(function(p){q.fillRect(p[0],p[1],3,3)})}
 x-=b/2|0;var nei=o.neig||0;g.fillStyle='rgba(20,12,6,.4)';for(var i=0;i<b;i+=2){var dy=Math.round(nei*i/b/2)*2;if(!o.frei)g.fillRect(x+i+4,y+dy+6,2,h);}
 for(i=0;i<b;i+=2){dy=Math.round(nei*i/b/2)*2;g.drawImage(c,i,0,2,h,x+i,y+dy,2,h)}return[x,y,b,h]}

// ── Bänke: je Reihe ungleich lange Bretter, einige fehlen ──
var GANG=[-2.32,-.36,.72,2.42];
function gang(a,rx){for(var i=0;i<GANG.length;i++)if(Math.abs(a-GANG[i])*rx<27)return true;return false}
function plane(){planken=[];var S=(H.seed%997)*131;for(var r=0;r<REIHEN;r++){var T=new Int16Array(4096),B=[],e=STUFE[3+r],a=0,n=0;while(a<4096){var l=(90+H.hs(n,r,71)*130)/((e.rx+e.ry)/2)/TAU*4096|0,x=H.hs(n,r,72);
   B.push({t:x*5|0,h:.9+H.hs(n,r,73)*.2,weg:H.hs(n+S,r,74)<.075&&!((r===1||r===3)&&a>2900&&a<3400),grau:H.hs(n,r,75)<.1});for(var i=a;i<Math.min(4096,a+l);i++)T[i]=n;a+=l;n++}planken.push({T:T,B:B})}}
function planke(r,a){var p=planken[r],q=((a+Math.PI)/TAU*4096|0)&4095;return{b:p.B[p.T[q]],naht:p.T[q]!==p.T[(q+1)&4095]}}

// ── Mauerstein an Stelle u (Bogenlänge), v (0 Fuß … 1 Kante) ──
function mauer(u,v,h,x,y,s,lagen){var c,k,n;
 if(stil==='holz'){var w=22,i=Math.floor(u/w+H.hs(0,y>>4,s)*.05),m=u/w-i;c=P.mauer[H.hs(i,3,s)*5|0];k=m<.1?.45:m<.3?1.1:m<.62?1.2:m<.85?.92:.7;var z=H.hs(i,(y/10|0)+(H.hs(i,x>>1,s)>.8?1:0),s+1);k*=.92+z*.14;
  if(Math.abs(v-.72)<.05||Math.abs(v-.22)<.05){c=rgb('#5f4526');k=.8+.4*H.hs(x>>2,y>>1,s)}if(H.hs(i,8,s)<.06&&v>.85)return P.fuge;if(v<.12)k*=.75;return ton(c,k)}
 if(stil==='lehm'){n=H.rau(u/26,v*5,s);var g=H.rau(u/110,v*2.2,s+4);if(g>.71){var l=Math.floor(v*8),j=Math.floor((u+(l&1)*17)/34),fu=(u+(l&1)*17)/34-j,fv=v*8-l;if(fu<.09||fv<.2)return ton(P.fuge,1.25);return ton(rgb('#a5683f'),.85+H.hs(j,l,s)*.35)}
  if(g>.685)return ton(P.fuge,1.5);if(Math.abs(H.rau(u/38,v*3.2,s+9)-.5)<.012)return ton(P.fuge,1.6);k=.88+n*.2+H.hs(x>>1,y>>1,s)*.07;if(v<.16)k*=.8;return ton(P.mauer[H.rau(u/70,v*3,s+2)*4|0],k)}
 var lv=v*lagen+(H.rau(u/38,1,s)-.5)*.7,la=Math.max(0,Math.min(lagen-1,Math.floor(lv))),fv2=lv-la,g0=46+la%2*9,q=u/g0+H.hs(la,5,s),j2=Math.floor(q),l2=j2+H.hs(j2,la,s)*.5,r2=j2+1+H.hs(j2+1,la,s)*.5;if(q<l2){j2--;r2=l2;l2=j2+H.hs(j2,la,s)*.5}
 var du=(q-l2)*g0,dr=(r2-q)*g0,dv=fv2*h/lagen,db=(1-fv2)*h/lagen;if(H.hs(j2,la,s+3)<.03)return ton(P.fuge,.6+.3*(dv<4));
 if(du<2.4||dv<2.2)return P.fuge;if((du<5&&dv<5)||(dr<3&&db<3))return ton(P.fuge,1.3);
 c=P.mauer[H.hs(j2,la,s+1)*6|0];k=.93+H.hs(x>>1,y>>1,s)*.08+H.rau(x/7,y/5,s)*.1;if(db<4)k*=1.17;else if(dv<6)k*=.76;if(dr<4)k*=.84;
 if(H.rau(u/60,v*3,s+6)>.74&&H.hs(x>>1,y>>1,s+7)<.6)return ton(P.moos,.85+H.hs(x>>1,y>>1,3)*.3);return ton(c,k)}
function kranz(u,t,x,y,s){var g0=74,q=u/g0,j=Math.floor(q),l=j+H.hs(j,1,s)*.45,r=j+1+H.hs(j+1,1,s)*.45;if(q<l){j--;r=l;l=j+H.hs(j,1,s)*.45}var du=(q-l)*g0,c=P.kranz[H.hs(j,2,s)*4|0],k=.94+H.hs(x>>1,y>>1,s)*.07+H.rau(x/9,y/6,s)*.08;
 if(du<3)return P.fuge;if(du<6)k*=1.1;if((r-q)*g0<4)k*=.85;if(t<.16)k*=1.12;if(t>.86)k*=.62;
 if(stil==='holz')k*=.9+.2*H.hs(j,(t*7)|0,s);else if(H.hs(j,4,s)<.12&&H.rau(x/8,y/8,s)>.62)return ton(c,.72);return ton(c,k)}

// ── Umland, Außenmauer und Bänke ──
function land(x,y){var n=H.rau(x/60,y/40,21),m=H.rau(x/13,y/9,22),d=mass(STUFE[AUSSEN],x,y),w=H.rau(x/90,y/70,23),k=.93+H.hs(x>>1,y>>1,24)*.14;
 if(d<1.05+w*.05||w>.83)return ton(P.weg[(m*3)|0],k);if(H.hs(x>>2,y>>2,25)<.05)k*=1.25;if(H.hs(x>>1,y>>2,26)<.07)k*=.75;return ton(P.land[Math.min(3,(n*.5+m*.5)*4|0)],k)}
function stand(x,y){var i=2,m=mass(STUFE[2],x,y);if(m<1)return null;var m2;for(i=3;i<=AUSSEN;i++){m2=mass(STUFE[i],x,y);if(m2<1)break;m=m2}
 if(i>AUSSEN){if(y>STUFE[AUSSEN].cy&&mass(STUFE[AUSSEN],x,y-44)<1){var aa=Math.atan2((y-44-STUFE[AUSSEN].cy)/STUFE[AUSSEN].ry,(x-CX)/STUFE[AUSSEN].rx),v=1-(y-CX*0-(STUFE[AUSSEN].cy+STUFE[AUSSEN].ry*Math.sqrt(Math.max(0,1-Math.pow((x-CX)/STUFE[AUSSEN].rx,2)))))/44;return ton(mauer(bogen(aa)*1.3,Math.max(0,Math.min(1,v)),44,x,y,31,3),.8)}return land(x,y)}
 var e=STUFE[i],a=Math.atan2((y-e.cy)/e.ry,(x-CX)/e.rx),t=(m-1)/((m-1)+(1-m2)),s=-Math.sin(a),k=.95+H.hs(x>>1,y>>1,41)*.09;
 if(i===AUSSEN)return kranz(bogen(a)*1.3,s>0?t:1-t*.8,x,y,51);
 if(i===AUSSEN-1)return s>.1?ton(mauer(bogen(a)*1.3,t,46*s,x,y,52,3),t<.15?.55:.8):P.spalt;
 var r=i-3;
 if(gang(a,e.rx)){var st=t*2%1,c=P.kranz[H.hs(r*2+(t*2|0),GANG.length,44)*4|0];return ton(c,(st<.22?.42:st>.82?.98:.76+H.rau(x/9,y/7,45)*.12)*k*.92)}
 var p=planke(r,a),b=p.b,tief=s>0?.24*s:0,sitz=.32+tief;                       // Fußraum, Vorderbrett, Sitzbrett
 if(t<.32){var f=ton(P.spalt,(t<.1?.75:1)*(1+H.rau(x/16,y/9,42)*.5));return f}
 if(b.weg){if(t>.93||Math.abs((bogen(a)/58)%1-.5)<.06)return ton(P.holz[3],.62*k);return ton(P.spalt,.62)}
 if(p.naht)return ton(P.spalt,.8);var c2=b.grau?(stil==='holz'?rgb('#8f8a7c'):rgb('#a08c6c')):P.holz[b.t],mz=H.hs((x+y*(Math.abs(s)<.7?0:0))/18|0,Math.floor(t*9)+r*9,43);
 if(stil==='lehm'&&!b.grau){if(t<sitz)return ton(P.mauer[b.t%4],.72*k);return ton(P.kranz[b.t%4],(t>.93?.7:t<sitz+.09?1.06:.88+mz*.07)*k*.95)}
 if(t<sitz)return ton(c2,(t<.37?.45:.62)*k);if(t<sitz+.08)return ton(c2,1.16*b.h);if(t>.93)return ton(c2,.55);
 return ton(c2,(Math.abs(t-sitz-(1-sitz)*.5)<.035?.72:.93+mz*.13)*b.h*k)}

// ── Sand: geharkte Bögen, um Vergrabenes herum in Ringen ──
// [Bild, Winkel, Anteil vom Feldrand (1 = Rand), Halbmesser der Ringe]
var FUNDE=[['sandale',-2.75,.86,74],['helm',.52,.84,84],['schwert',2.62,.8,80],['bein',-.33,.85,88],['krug',1.95,.86,72],['schild',3.05,.72,86],['zahn',-1.18,.8,46],['zahn',2.25,.6,44],['sandale',.98,.87,72],['wuerfel',-.62,.62,44],['kranz',-2.05,.74,66],['loeffel',.12,.56,48],['speer',1.42,.9,58],['zahn',-2.45,.5,42]];
var BILD={
 sandale:['..oooo......','.obbbbo.....','obbsbbbo....','obsbsbbboo..','obbsbbbbbbo.','.obbsbbbbbo.','..oobbbbbo..','....ooooo...'],
 helm:['....rrrrrr....','..rrrRrrRrrr..','.rrRrrrrrrRrr.','...ommmmmmo...','..omMMmmmmmo..','.omMMmmmmmddo.','.omMmmmmmmddo.','ommmmmmmmmmddo','oo..........oo'],
 schwert:['....ogo...','....oGo...','....obo...','....oho...','....obo...','.oggggggo.','.ooooooooo','...oMmo...','...oMmo...','...oMmdo..','...oMmdo..'],
 bein:['..........oo..','........oobbo.','oo....oobhbbo.','obboobbhbbo...','obhbbhbbbo....','oshbbbbo......','osbbbo........','obboo.........','.oo...........'],
 krug:['..ooooo...','.occcceo..','.oCoooeo..','..occeooo.','.occcceo.o','occCcceeo.','occCccceeo','ocCccccceo'],
 schild:['.....oooooooo.....','...oorrrrrrrroo...','..orrrrRgRrrrrdo..','.orrrrrgggrrrrddo.','orrrrRgggggRrrrddo','orrrrrrgggrrrrrddo','oddrrrrrgrrrrrdddo'],
 zahn:['.ww..','wwww.','wwwwo','w.wo.'],
 wuerfel:['owwwwo....','wkwwwk....','wwwwwo.oww','wkwwko.wkw','owwwwo.owo'],
 kranz:['...ll..ll...','.lLl....lLl.','lLl......lLl','lL........Ll','lLl.......l.','.lLl........','..lLl..lLl..','....llll....'],
 loeffel:['oo........','obbo......','obbboooo..','.oobbbbbbo','....oooooo'],
 speer:['......oo','.....oMo','....oMdo','...oMdo.','..obdo..','.obo....','obo.....']};
var FARB={o:'#5b4329',G:'#e6c766',b:'#9a6a3c',s:'#6f4726',h:'#b98a55',r:'#a5432f',R:'#c05a41',m:'#a7977a',M:'#cfc4a8',d:'#7d6b51',g:'#c3a047',l:'#7c8344',L:'#98a05a',c:'#b5794a',C:'#cf9665',e:'#8d5833',w:'#ece2c6',k:'#4a3a2a'};
var BUCKEL=[[-2.9,.62,72,20,-.1],[.78,.68,78,21,.12],[1.72,.72,70,19,-.06]];   // sauber überharkte Hügel, etwa mannslang
var ORT;
// Der Seed des Orts mischt, was wo liegt, und rückt es ein wenig
function ort(){var W=H.zufall(5),gross=[],klein={zahn:1,wuerfel:1,loeffel:1};FUNDE.forEach(function(f){if(!klein[f[0]])gross.push(f[0])});for(var i=gross.length-1;i>0;i--){var j=W()*(i+1)|0,t=gross[i];gross[i]=gross[j];gross[j]=t}
 var q=0;ORT=FUNDE.map(function(f0){var f=[klein[f0[0]]?f0[0]:gross[q++],f0[1]+(W()-.5)*.12,f0[2]+(W()-.5)*.03,f0[3]];return{n:f[0],x:Math.round((CX+Math.cos(f[1])*F.rx*f[2])/2)*2,y:Math.round((F.cy+Math.sin(f[1])*F.ry*f[2])/2)*2,r:f[3]}});
 BUCKEL.forEach(function(b){ORT.push({x:CX+Math.cos(b[0])*F.rx*b[1],y:F.cy+Math.sin(b[0])*F.ry*b[1],r:b[2]+62,bx:b[2],by:b[3],w:b[4]})})}
var ZINKE=12,BASIS=[212,186,135];
function rille(d){var q=d/ZINKE;q-=Math.floor(q);return q<.2?-15:q<.36?-6:q<.62?3:q<.84?10:3}
function sandfeld(g){var RX=300,RY=104,faecher=[];
 for(var j=-1;j<13;j++){faecher[j+1]=[];for(var i=-1;i<9;i++)faecher[j+1][i+1]={x:i*RX+(j&1?RX/2:0)+(H.hs(i,j,61)-.5)*90,y:200+j*RY+(H.hs(i,j,62)-.5)*36,r:190+H.hs(i,j,63)*46}}
 var e=STUFE[0];
 H.flaeche(g,CX-e.rx-4,e.cy-e.ry-4,e.rx*2+8,e.ry*2+8,function(x,y){var m=mass(e,x,y);if(m>1.004)return null;
  var wx=(H.rau(x/70,y/50,64)-.5)*16,h=0,rand=0,ring=0,X=x+wx,Y=y+(H.rau(x/60,y/60,65)-.5)*10,am=1;
  if(m>.93){var tief=(1-m)*(F.rx*.75);h=rille(tief+2);rand=m>.985?-14:0}
  else{var J=Math.floor((y-200)/RY)+1,best=null,bd=0;                          // der vorderste Harkenbogen liegt oben
   for(var j=J+2;j>=J-3&&!best;j--){var zeile=faecher[j+1];if(!zeile)continue;var nah=1e9;for(var i=0;i<zeile.length;i++){var f=zeile[i],dx=X-f.x,dy=(Y-f.y)*1.55;if(dy>30)continue;var d=Math.sqrt(dx*dx+dy*dy);if(d<f.r&&d<nah){best=f;bd=d;nah=d}}}
   if(best){h=rille(bd);var zu=best.r-bd;if(zu<5)h=13;else if(zu<9)h=-9}else h=rille(Y*1.2)}
  if(m>.915&&m<=.93)h=m>.925?-10:12;
  for(var n=0;n<ORT.length;n++){var o=ORT[n],ax=x-o.x,ay=y-o.y;if(Math.abs(ax)>o.r+20||Math.abs(ay)>o.r)continue;
   if(o.bx){var bx=ax*Math.cos(o.w)+ay*Math.sin(o.w),by=-ax*Math.sin(o.w)+ay*Math.cos(o.w),q=Math.sqrt(bx*bx/(o.bx*o.bx)+by*by/(o.by*o.by));if(q<1){ring=1;h=(by<-o.by*.25?15:by>o.by*.45?-17:5)*(1-q*q*.4)+rille(bx*1.1+200)*.45}else{var ab=(q-1)*o.by*1.5;if(ab<40){ring=1;h=rille(ab);if(ab<7&&by>0)h-=16}}}
   else{var dd=Math.sqrt(ax*ax+ay*ay*2.1)+wx*.3;if(dd<o.r){ring=1;h=dd<o.r*.34?-3:rille(dd+4);if(o.r-dd<4)h=12}}}
  // zertretene Stellen: Rillen verlieren sich
  var z=H.rau(x/120,y/80,66);am=z>.62&&!ring?Math.max(.12,1-(z-.62)*6):1;if(z>.66)h+=(H.rau(x/11,y/7,67)-.5)*16*(1-am);
  var gross=(H.rau(x/260,y/170,68)-.5)*15,korn=(H.hs(x>>1,y>>1,69)-.5)*11,s=H.hs(x>>1,y>>1,70),w=h*am+gross+korn+rand;
  if(s>.9955)w+=26;else if(s<.004)w-=34;
  // Schatten der hinteren Mauer am Fuß, gerastert
  var hoch=y-hinten(e,x);if(y<e.cy){var tr=hoch/30;if(tr<.55||(tr<1&&((x>>1)+(y>>1)&1)))w-=34}
  return[BASIS[0]+w,BASIS[1]+w*.97,BASIS[2]+w*.86]},2)}
// KP8: Sand mit Relief (sandrelief.js). Fehlt die Datei oder mit ?kp8=0: Harkenbild wie vorher (sandfeld)
var TON8={stein:[1,1,1],lehm:[1.02,.965,.9],holz:[.965,.965,.97]};
function RELIEF(){return H.w.kp8&&self.AT3SANDRELIEF}
function reliefsand(g,ton8){var e=STUFE[0],x0=CX-e.rx-4,y0=e.cy-e.ry-4,b=e.rx*2+8,h=e.ry*2+8,q=[0,0,0],S=RELIEF().baue(H,{farbe:'gold',ton:ton8,x0:x0,y0:y0,b:b,h:h,rand:function(x,y){return mass(e,x,y)},dinge:ORT});
 H.flaeche(g,x0,y0,b,h,function(x,y){if(mass(e,x,y)>1.004)return null;S.an(x,y,q);if(mass(e,x-26,y-40)+(H.hs(x>>1,y>>1,71)-.5)*.012>1){q[0]*=.66;q[1]*=.66;q[2]*=.75}return q},2)}   // Schlagschatten der Mauer
// KP9: glatte Fläche ohne Harkenbild, Hügel und Spuren, nur der Schlagschatten der Mauer. Kante an = Fund liegt am Rand, die Mitte bleibt leer
var GLATT={stein:[212,184,136],lehm:[215,179,125],holz:[205,177,131]};
function glattsand(g){var e=STUFE[0],c=GLATT[stil]||GLATT.stein,q=[0,0,0];H.flaeche(g,CX-e.rx-4,e.cy-e.ry-4,e.rx*2+8,e.ry*2+8,function(x,y){if(mass(e,x,y)>1.004)return null;H.glatt(x,y,c,q);if(mass(e,x-26,y-40)>1){q[0]*=.72;q[1]*=.72;q[2]*=.78}return q},2)}
function amRand(o){var a=(o.x-CX)/F.rx,b=(o.y-F.cy)/F.ry;return a*a+b*b>.6}
function flecken(g){[[-2.2,.55,34],[.35,.72,42],[1.2,.6,30],[2.8,.45,26]].forEach(function(f,n){var d=(H.hs(n,H.seed,82)-.5)*.7,x=CX+Math.cos(f[0]+d)*F.rx*f[1],y=F.cy+Math.sin(f[0]+d)*F.ry*f[1];   // alte Flecken, überharkt und fast weg
  for(var j=-f[2];j<f[2];j+=2)for(var i=-f[2]*2;i<f[2]*2;i+=2){var q=Math.sqrt(i*i/4+j*j)/f[2]+(H.rau((x+i)/12,(y+j)/9,80+n)-.5)*.9;if(q<.8&&H.hs(i,j,81)<.75-q*.5){g.fillStyle='rgba(120,52,30,.2)';g.fillRect(Math.round((x+i)/2)*2,Math.round((y+j)/2)*2,2,2)}}})}

// ── Innenmauer und Mauerkranz (hinten im Grund, vorne vor den Figuren) ──
function innen(x,y){var a=mass(STUFE[0],x,y),b=mass(STUFE[1],x,y),c=mass(STUFE[2],x,y);if(c>=1)return null;var e=STUFE[1],w=Math.atan2((y-e.cy)/e.ry,(x-CX)/e.rx),s=-Math.sin(w);
 if(b>=1){var t=(b-1)/((b-1)+(1-c));return kranz(bogen(w),s>0?t:t<.2?.9:t,x,y,11)}
 if(a<1)return null;var v=(a-1)/((a-1)+(1-b)),k=v>.88?.6:v<.1?.7:1;return ton(mauer(bogen(w),v,92*Math.max(.25,s),x,y,12,5),k)}

// ── Dinge ──
var BESETZT=[];                                       // hier sitzt niemand: [x0,y0,x1,y1]
function frei(x0,y0,x1,y1){BESETZT.push([x0,y0,x1,y1])}
function pfosten(g,x,y0,y1,b,c){brettH(g,x,y0,b,y1-y0,c||P.pfosten)}
function brettH(g,x,y,b,h,c){c=typeof c==='string'?rgb(c):c;for(var j=0;j<h;j+=2)for(var i=0;i<b;i+=2){var t=(i<2?1.25:i>=b-2?.55:.95)*(.92+H.hs(i>>1,(j/12|0)+x,90)*.16);g.fillStyle='rgb('+ton(c,t)+')';g.fillRect(x+i,y+j,2,2)}}
function steinklotz(g,x,y,b,h,s){var c=stil==='stein'?2:1;H.flaeche(g,x,y,b,h,function(X,Y){if(X<x+2||X>=x+b-2)return P.fuge;return ton(mauer(X-x+s*97,1-(Y-y)/h,h,X,Y,s,Math.max(2,Math.round(h/24))),X>x+b*.7?.8:1.06)},2)}

// Budendach mit Streifen und ausgefranstem Rand; w = Flattern (0 = Ruhe)
function dach(g,x,y,b,h,schraeg,w){var S=P.stoff,q=26;for(var i=0;i<b;i+=2){var st=Math.floor(i/q)&1,f0=S[st],dk=S[st+2],fr=H.hs(i>>2,7,91),welle=w?Math.sin(i/21+w*TAU/6)*5:Math.sin(i/30)*2,ein=schraeg*(1-i/b*2);
  for(var j=0;j<h;j+=2){var X=x+i+Math.round((h-j)*0/2)*2,t=j/h,l=x+schraeg*(1-t),r=x+b-schraeg*(1-t);if(x+i<l||x+i>=r)continue;var z=H.hs(i>>1,j>>1,92);g.fillStyle=j<3?S[1]:z<.05?dk:t<.12?dk:f0;if(stil==='holz'){g.fillStyle=(H.hs(i>>1,(j/10|0)*3+(z>.7?1:0),93)<.3)?S[2]:H.hs(i>>1,j>>3,94)<.4?S[1]:S[0]}g.fillRect(x+i,y+j,2,2)}
  var lang=18+Math.round((fr*8+welle)/2)*2+(((i%q)>5&&(i%q)<q-6)?6:0);if(H.hs(i/q|0,8,95)<.12)lang-=12;for(j=0;j<lang;j+=2){g.fillStyle=j<4?'#2a0f0a':j>lang-4?dk:(stil==='holz'?(H.hs(i>>1,j>>2,96)<.5?S[2]:S[1]):f0);if(j<4&&stil!=='stein')g.fillStyle=S[2];g.fillRect(x+i,y+h+j,2,2)}}
 // Flicken in falscher Farbe
 H.R(g,x+b*.62,y+h*.35,26,20,P.flick);H.R(g,x+b*.62,y+h*.35,26,2,'#6d440e');H.R(g,x+b*.24,y+h*.6,18,14,P.flick);for(i=0;i<26;i+=6){H.R(g,x+b*.62+i,y+h*.35-2,2,4,'#3a2a08');H.R(g,x+b*.62+i,y+h*.35+18,2,4,'#3a2a08')}}
function loge(g){var x=1420,b=230,u=190;frei(x-34,-120,x+b+34,232);
 H.R(g,x-4,100,b+8,u-86,'#24140a');for(var i=0;i<5;i++)brett(g,x-4,100+i*5,b+8,6,P.holz[i%5],i+3);          // Podest
 for(i=0;i<b+8;i+=23)brettH(g,x-4+i,124,23,70,P.holz[(i/23|0)%5]);H.R(g,x-4,122,b+8,4,'#2a180a');H.R(g,x-4,190,b+8,4,'#1c0f06');
 pfosten(g,x+2,-40,124,10);pfosten(g,x+b-12,-40,124,10);
 for(i=x+12;i<x+b-12;i+=2)for(var j=-18;j<100;j+=2){g.fillStyle=((i>>1)+(j>>1))%7?'#3a2415':'#442b1a';g.fillRect(i,j,2,2)}  // Rückwand aus Sackleinen
 // der einzige Stuhl mit Lehne, vergoldet, ein Bein kürzer
 var s=x+b/2-32;H.R(g,s,18,64,74,'#6c5213');H.R(g,s+4,22,56,66,'#c3a347');H.R(g,s+10,30,44,48,'#8c1a10');H.R(g,s+10,30,44,4,'#b8351f');H.R(g,s-4,12,12,12,'#f0c868');H.R(g,s+56,12,12,12,'#f0c868');for(i=0;i<3;i++)H.R(g,s+18+i*12,48,3,3,'#f0c868');
 H.R(g,s-6,72,76,18,'#b8351f');H.R(g,s-6,72,76,4,'#e05a34');H.R(g,s-6,88,76,4,'#5d0b07');H.R(g,s-6,92,8,18,'#9a7a28');H.R(g,s+62,92,8,12,'#9a7a28');H.R(g,s+58,104,16,6,'#a69f95');
 // Klapphocker für die übrigen Ehrengäste, Weinkrug
 H.R(g,x+28,82,34,6,'#b18346');linie(g,x+32,88,x+56,108,4,'#69421c');linie(g,x+56,88,x+32,108,4,'#69421c');bild(g,BILD.krug,x+b-56,78,3,FARB);
 schild(g,x+b/2,134,H.t('vip'),2,{neig:3,holz:'#e2cfa0'})}
function logendach(g,i){dach(g,1396,-104,278,74,30,i)}

function tor(g){frei(884,-40,1196,250);var y=246;
 H.R(g,960,96,160,y-96,'#0e0c0b');
 // links Stalltür, rechts eine Haustür, die jemandem fehlt
 for(var i=0;i<4;i++)brettH(g,962+i*19,104,19,y-104,P.holz[i]);brett(g,962,122,76,10,'#7e5836',1);brett(g,962,208,76,10,'#7e5836',2);linie(g,968,206,1032,134,6,'#69421c');
 brettH(g,1042,104,76,y-104,stil==='lehm'?'#4d7f86':'#5b7a4a');[[1050,114],[1084,114],[1050,170],[1084,170]].forEach(function(p){H.R(g,p[0],p[1],26,44,'#2f4428');H.R(g,p[0]+3,p[1]+3,23,41,stil==='lehm'?'#5d9199':'#6c8c58')});H.R(g,1046,164,6,8,'#f0c868');schreib(g,H.t('nummer'),1072,160,1,'#f6ecd0');
 H.R(g,1038,104,4,y-104,'#0e0c0b');
 steinklotz(g,912,84,50,168,61);steinklotz(g,1118,84,50,168,62);H.R(g,906,74,62,12,'rgb('+P.kranz[0]+')');H.R(g,1112,74,62,12,'rgb('+P.kranz[2]+')');H.R(g,906,84,62,3,'#3e3934');H.R(g,1112,84,62,3,'#3e3934');
 brett(g,896,50,288,26,P.holz[0],5);H.R(g,896,76,288,4,'#24140a');
 // Schild: SAND ist vergoldet, PIT ist mit dem Rest der Farbe gemalt
 var b=244,x=1040-b/2;pfosten(g,x+16,-26,54,8);pfosten(g,x+b-24,-26,54,8);brett(g,x,-30,b,36,'#d8bc86',7);brett(g,x+4,6,b-6,32,'#cfae74',8);
 var k=6;schreib(g,H.t('sand'),x+17,-17,k,'#6d440e');schreib(g,H.t('sand'),x+15,-19,k,'#f0c868');schreib(g,H.t('sand'),x+15,-19,k,'#d79f2c');for(i=0;i<12;i++)H.R(g,x+16+H.hs(i,1,97)*138,-18+H.hs(i,2,97)*38,4,2,'#fff0b0');
 schreib(g,H.t('pit'),x+178,-2,3,'#5c5650');H.R(g,x+182,20,2,9,'#5c5650');H.R(g,x+198,20,2,5,'#5c5650');
 // Fußmatte im Sand
 for(var j=0;j<20;j+=2)for(i=0;i<128;i+=2){g.fillStyle=((i>>1)+(j>>1))&1?'#8d6843':'#9e774f';g.fillRect(976+i+(j>>2),254+j,2,2)}schreib(g,H.t('matte'),986,260,1,'#2a180a')}
function schaedel(g,i){var a=[0,2,4,2,0,-2,-4,-2][i]||0;linie(g,896,72,896+a/2,92,2,'#d8c499');bild(g,['.wwwww.','wwwwwww','wkkwkkw','wkkwkkw','wwwkwww','.wwwww.','.wkwkw.'],885+a,90,3,{w:'#e8dfc8',k:'#24140a'});H.R(g,885+a+18,96,3,12,'#b9ac8c')}

function stundenglas(g,i){var x=786,y=52,o=i<9?i:0;g.save();   // läuft in neun Bildern durch, dann dreht es sich
 if(i>=9){g.translate(x+26,y+44);g.rotate((i-8)*Math.PI/4);g.translate(-x-26,-y-44)}
 H.R(g,x,y,52,8,'#8c602e');H.R(g,x,y+80,52,8,'#8c602e');H.R(g,x,y,52,2,'#d8ac64');H.R(g,x+2,y+8,4,72,'#69421c');H.R(g,x+46,y+8,4,72,'#69421c');
 for(var j=0;j<72;j+=2){var w=2+Math.abs(j-36)*.52,ob=j<36;H.R(g,26+x-w-2,y+8+j,w*2+4,2,'#dcebe6');H.R(g,26+x-w,y+8+j,w*2,2,'#9db5ae');var voll=ob?j>8+o*3.1:j>70-o*3.1+Math.abs(0);if(i>=9)voll=!ob&&j>42;if(voll)H.R(g,26+x-w,y+8+j,w*2,2,j%6?'#d8b36a':'#c09a55')}
 if(i>0&&i<9)H.R(g,x+25,y+44,2,34,'#d8b36a');g.restore()}

function rechen(g,i){var x=400,y=404,W=[-14,-14,-13,-8,4,24,52,84,80,84,84,84,84,60,30,6,-10,-17,-13][i]*Math.PI/180,l=138,s=Math.sin(W),c=Math.cos(W);   // fällt um, liegt, schnellt von selbst wieder hoch
 var ex=x+s*l,ey=y-c*l;linie(g,x+6,y+4,ex+8,ey+8,4,'rgba(20,12,6,.28)');linie(g,x,y,ex,ey,6,'#69421c');linie(g,x-1,y-1,ex-1,ey-1,2,'#c49a5c');
 var qx=c,qy=s*.7;linie(g,ex-qx*26,ey-qy*26,ex+qx*26,ey+qy*26,6,'#482a10');for(var n=-26;n<=26;n+=8)linie(g,ex+qx*n,ey+qy*n,ex+qx*n+s*10,ey+qy*n-c*10,4,'#8c8378')}

function hose(g,i){var x=606,y=-236;pfosten(g,x,y-8,-92,8);H.R(g,x-2,y-14,12,8,'#c3a347');   // die Vereinsfahne war einmal eine Unterhose
 for(var a=0;a<78;a+=2){var w=Math.round(Math.sin(a/13-i*TAU/6)*(a/78)*6/2)*2,lo=a<26||a>50?52:26;if(a>=26&&a<32)lo=32;if(a>46&&a<=50)lo=32;for(var j=0;j<lo;j+=2){var s=Math.sin(a/13-i*TAU/6+1),f=j<7?(a%6<2?'#8c1a10':'#b8351f'):(a>30&&a<46&&j>14&&j<23&&(a+j)%4)?'#b9a06a':s>.45?'#fbf6e6':s<-.5?'#cdc3a6':'#e8dfc5';if(j>=lo-2)f='#a99d7c';if(a>58&&a<70&&j>26&&j<38)f=(a===60||a===68||j===28||j===36)?'#5c5650':'#7a93a0';if(j>9&&j<lo-6&&f!=='#7a93a0'){var ha=a%18,hj=(j+(a/18|0)%2*8)%18;if((hj===2&&(ha===2||ha===8))||(hj===4&&ha>0&&ha<11)||(hj===6&&ha>2&&ha<9)||(hj===8&&ha>3&&ha<7))f='#c2412f'}g.fillStyle=f;g.fillRect(x+8+a,y+w+j,2,2)}}}

function wippe(g,i){var x=690,y=26,n=[0,0,8,18,26,22,26,26,26,10,-5,3][i];frei(604,-50,776,52);   // Bank kippt, sobald niemand mehr draufsitzt
 H.R(g,x-6,y+2,12,22,'#482a10');H.R(g,x-10,y+22,20,4,'#24140a');for(var a=-66;a<66;a+=2){var dy=Math.round(a/66*n/2)*2;var c=P.holz[1],k=.93+H.hs(a>>3,3,98)*.14;H.R(g,x+a,y-4+dy,2,2,'rgb('+ton(c,1.2)+')');H.R(g,x+a,y-2+dy,2,8,'rgb('+ton(c,k)+')');H.R(g,x+a,y+6+dy,2,4,'rgb('+ton(c,.5)+')')}}

function zelt(g,i){var x=168,y=52,r=112,h=196,S=stil==='holz'?['#8a8276','#6f675c','#4e473e','#5d564b']:stil==='lehm'?['#5a4a3a','#b8351f','#3a2e24','#8c1a10']:['#b8351f','#f6ecd0','#8c1a10','#d8c499'];
 for(var j=0;j<h;j+=2){var t=j/h,w=t<.66?8+Math.pow(t/.66,1.25)*(r-8):r-6,dz=t<.66?0:1;for(var a=-w;a<w;a+=2){var q=Math.asin(Math.max(-1,Math.min(1,a/w)))/Math.PI*8+20.5,st=Math.floor(q)&1,sh=a/w>.45;g.fillStyle=S[st+(sh||dz&&H.hs(a>>1,j>>1,99)<.2?2:0)];if(q%1<.08)g.fillStyle=S[2];g.fillRect(Math.round((x+a)/2)*2,y-h+j,2,2)}}
 for(a=-r-6;a<r+6;a+=2){var f=H.hs(a>>2,4,99)*8+(Math.floor((a+200)/18)&1?8:0);H.R(g,x+a,y-h*.34,2,6+f,S[Math.floor((a+200)/18)&1]);H.R(g,x+a,y-h*.34+4+f,2,4,S[2])}
 H.R(g,x-22,y-54,44,54,'#0e0c0b');for(j=0;j<54;j+=2)H.R(g,x-22,y-54+j,Math.round(j/7)*2,2,S[1]);H.R(g,x+30,y-34,22,18,P.flick);schild(g,x+70,y-22,H.t('haken'),1,{neig:-3});frei(20,-150,320,70)}
// Kampftag: Fahnen beider Schulen auf der Außenmauer, blau links, rot rechts, eine hängt verkehrt herum
function schulfahnen(g){[[736,0],[856,0],[1224,1],[1344,1]].forEach(function(f,n){var x=f[0],y=Math.round(hinten(STUFE[AUSSEN],x)/2)*2+6,S=f[1]?['#b8351f','#8c1a10']:['#3f6fae','#274d80'],o=y-112;pfosten(g,x,o,y,6);H.R(g,x-20,o+6,46,4,'#482a10');
 for(var a=0;a<42;a+=2){var l=62+(Math.abs(a-20)<6?-12:0)+H.hs(a>>1,n,120)*6;for(var j=0;j<l;j+=2){var m=n===3?60-j:j,kr=Math.hypot(a-20,m-26),z=(kr>7&&kr<12)||(kr<3)||(m>40&&m<44&&a>8&&a<32);g.fillStyle=z?'#f6ecd0':(a%14<3||j<2)?S[1]:S[0];g.fillRect(x-18+a,o+10+j,2,2)}}})}
function wimpel(g,i){var x=168,y=-210;pfosten(g,x-2,y,-140,4);for(var a=0;a<44;a+=2){var w=Math.round(Math.sin(a/8-i*TAU/4)*a/44*3)*2,h=20*(1-a/44)+2;H.R(g,x+2+a,y+4+w+(20-h)/2,2,h,a%16<8?'#b8351f':'#8c1a10')}}

function graeber(g){for(var i=0;i<9;i++){var x=1740+(i%5)*66+(i>4?30:0),y=-112+(i>4?72:0)+H.hs(i,1,100)*12,h=30+H.hs(i,2,100)*14;H.R(g,x-4,y+h,34,16,'#5f3d23');H.R(g,x-4,y+h,34,3,'#7e5836');
  if(stil==='stein'||i%3===0){H.R(g,x,y,24,h+2,'#7f7870');H.R(g,x+2,y-4,20,4,'#a69f95');H.R(g,x,y,4,h,'#c4bcae');H.R(g,x+20,y,4,h,'#5c5650');for(var m=0;m<2+i%3;m++)H.R(g,x+7+m*4,y+8,2,9,'#3e3934')}else{brettH(g,x+8,y+12,8,h-10,'#69421c');brett(g,x-2,y-2,28,18,'#8c602e',i);H.R(g,x+4,y+3,16,2,'#3a2415');H.R(g,x+4,y+8,10,2,'#3a2415')}}
 var u=66;pfosten(g,1826,-6,u,8);pfosten(g,1980,0,u+22,8);schild(g,1908,-14,H.t('sieger'),3,{neig:7,holz:'#cdbb95',frei:1})}
function wettbude(g){var x=404,y=-196;H.R(g,x,y+30,124,82,'#3e3934');H.R(g,x+6,y+36,112,36,'#1c0f06');for(var i=0;i<6;i++){H.R(g,x+14+i*18,y+58,10,10,i%2?'#c3a347':'#f0c868');H.R(g,x+14+i*18,y+58,10,2,'#fff0b0')}brett(g,x-4,y+70,132,10,P.holz[2],3);for(i=0;i<124;i+=21)brettH(g,x+i,y+80,Math.min(21,124-i),34,P.holz[i%5]);
 for(i=0;i<9;i++){var o=H.hs(i,1,101)*8|0;brettH(g,x-12+i*17,y-4+o%5,17,36+(o&~1),P.holz[(i*2)%5])}H.R(g,x-8,y+34,140,4,'#1c0f06');schild(g,x+62,y+84,H.t('wette'),2,{neig:-3,bretter:1})}
function baum(g,x,y,h,s){var j,a,w;if(stil==='lehm'){for(j=0;j<h;j+=2)H.R(g,x+Math.round(Math.sin(j/h*1.6+s)*5)*2,y-j,10,2,(j>>2)%2?'#7e5836':'#5f3d23');var tx=x+Math.round(Math.sin(1.6+s)*5)*2+4;
   for(a=0;a<9;a++){var r=a/9*TAU+.2;for(j=0;j<58;j+=2){var X=tx+Math.cos(r)*j,Y=y-h+Math.sin(r)*j*.45+j*j/95-6;H.R(g,Math.round(X/2)*2,Math.round(Y/2)*2,4,8-(j>>4)*2+((j>>1)&1)*3,(j>>1)&1?'#3b5517':a%2?'#536f26':'#273e0d')}}H.R(g,tx-8,y-h,18,12,'#5f3d23');return}
  H.R(g,x-5,y-14,10,14,'#482a10');for(j=0;j<h;j+=2){var t=j/h;w=stil==='holz'?((t*5)%1*.55+.45)*t*h*.3+3:Math.sin(Math.min(1,t*1.12)*Math.PI*.86+.12)*h*.15+2;for(a=-w;a<w;a+=2){var z=H.hs((x+a)>>1,(y+j)>>2,102);g.fillStyle=a>w*.35?'#172907':z<.3?'#273e0d':z>.86&&a<0?'#6f8c39':a<-w*.3?'#486423':'#3b5517';if(Math.abs(a)>w-3&&z<.4)continue;g.fillRect(Math.round((x+a)/2)*2,y-10-h+j,2,2)}}}
function sack(g,x,y,b,h,s,text){for(var j=0;j<h;j+=2){var e=Math.sqrt(Math.max(0,1-Math.pow((j-h/2)/(h/2+3),4)))*b/2;for(var a=-e;a<e;a+=2){var z=H.hs((x+a)>>1,(y+j)>>1,s),k=(j<6?1.12:j>h-8?.72:1)*(a>e*.6?.82:1)*(.95+z*.1);if(((a>>1)+(j>>1))%4===0)k*=.93;g.fillStyle='rgb('+ton([196,170,118],k)+')';g.fillRect(Math.round((x+a)/2)*2,y+j,2,2)}}
 H.R(g,x-b/2-2,y+4,4,10,'#8a7349');H.R(g,x+b/2-2,y+4,4,10,'#8a7349');if(text)text.split('|').forEach(function(z,i){schreib(g,z,Math.round(x-breite(z)/2),y+8+i*9,1,'#6d2414')})}
function saecke(g){frei(1196,20,1330,170);var x=1262,y=112;H.R(g,x-64,y+30,132,8,'#1c0f06');sack(g,x-32,y,58,34,3,H.t('sack'));sack(g,x+30,y+4,58,34,4);sack(g,x,y-28,58,34,5,H.t('sack'));
 for(var i=0;i<70;i++){var a=H.hs(i,1,103)*44;H.R(g,x+44+a*.7,y+36+H.hs(i,2,103)*5-(44-a)*.12,2,2,i%3?'#d8b36a':'#e8cf94')}}   // ein Sack hat ein Loch, das ist das Teuerste hier
function tafel(g){schild(g,1284,170,H.t('rechnung'),1,{holz:'#3e3934',farbe:'#e8dfc5',bretter:1,links:1,neig:10,rand:10})}
function wandschilder(g){var e=STUFE[1];
 schild(g,664,hinten(e,664)+18,H.t('import'),2,{neig:-22,holz:'#e2cfa0'});
 schild(g,824,hinten(e,824)+22,H.t('glas'),1,{neig:-6});
 schild(g,506,hinten(e,506)+20,H.t('rechen'),1,{neig:-16,holz:'#cfae74'});
 var x=1716,y=Math.round(hinten(STUFE[1],x));schild(g,x,y-66,H.t('zahn'),2,{neig:30,holz:'#e2cfa0'});pfosten(g,1650,y-20,y+20,6);pfosten(g,1776,y+6,y+62,6);frei(1624,y-70,1800,y+4);
 schild(g,1452,212,H.t('strich'),1,{neig:7,holz:'#5c5650',farbe:'#efe6d0',bretter:1,ohne:1});
 // Zahnglas am Mauerfuß unter dem Schild
 x=1706;y=Math.round(hinten(STUFE[0],x)/2)*2-26;H.R(g,x,y,30,36,'#8fa59d');H.R(g,x+2,y+2,26,32,'#b9cdc5');H.R(g,x-2,y-4,34,6,'#8c602e');for(var i=0;i<26;i++)H.R(g,x+4+(H.hs(i,1,104)*10|0)*2,y+14+(H.hs(i,2,104)*9|0)*2,3,3,i%4?'#f6ecd0':'#d8c499');H.R(g,x+4,y+4,2,26,'#e6f2ee');
 schild(g,430,-14,H.t('sitz'),1,{neig:-6});frei(370,-50,490,30)}

// Schrift auf den vordersten Bänken, dem Bogen nach
function bankschrift(g,s,mitte,r,k){var b=breite(s)*k,e=STUFE[2+r],d=STUFE[3+r],c=H.leinwand(b,7*k),q=c.getContext('2d');schreib(q,s,0,0,k,'#f0e2bd');for(var i=0;i<b;i+=2){var x=mitte-b/2+i,a=Math.pow((x-CX)/e.rx,2),y=e.cy+e.ry*Math.sqrt(1-a)*1+20;g.drawImage(c,i,0,2,7*k,x,Math.round(y/2)*2,2,7*k)}}

// Dinge auf der vorderen Brüstung
function vorneDinge(g){function yv(x){var e=STUFE[2],a=(x-CX)/e.rx;return Math.round((e.cy+e.ry*Math.sqrt(1-a*a))/2)*2}
 bild(g,BILD.krug,820,yv(820)-34,3,FARB);bild(g,BILD.sandale,1210,yv(1210)-26,3,FARB);
 var x=1010,y=yv(x)-16;H.R(g,x,y,44,10,'#c09a55');for(var i=0;i<22;i++)H.R(g,x+4+H.hs(i,1,105)*34,y-2-H.hs(i,2,105)*6*(1-Math.abs(i-11)/14),4,4,i%3?'#d8b36a':'#e8cf94')
 bild(g,['.wwww.','wwwwww','.wwww.','..ww..','..ww..','..ww..','.wwww.','wwwwww','.ww.w.'],1480,yv(1480)-28,2,{w:'#e8dfc8'});}

function teil(x,y,b,h,n,fps,pause,male){TEILE.push({x:x,y:y,b:b,h:h,n:n,fps:fps,pause:pause,male:male})}
function anfang(h){H=h;stil=h.stil;P=FARBEN[stil]||FARBEN.stein;TEILE=[];BESETZT=[];plane();ort()}

return{id:'sand',
 raenge:function(g,h){anfang(h);H.flaeche(g,0,-260,2080,1940,stand,2);
  if(stil==='lehm')[[330,-70,120,1],[1700,-90,130,2],[60,130,150,3]].forEach(function(b){baum(g,b[0],b[1],b[2],b[3])});
  else[[320,-150,96,1],[352,-96,118,2],[1640,-136,104,3],[1690,-92,128,4],[20,-80,130,5],[2050,150,120,6]].forEach(function(b){baum(g,b[0],b[1],b[2],b[3])});
  wettbude(g);graeber(g);zelt(g);
  bankschrift(g,H.t('bank'),1040,1,2);bankschrift(g,H.t('bank2'),700,3,2);frei(880,1380,1200,1408);frei(560,1430,840,1478)},
 boden:function(g){var KR=RELIEF()?TON8[stil]||TON8.stein:null,GL=!!H.w.kp9;if(GL)glattsand(g);else{if(KR)reliefsand(g,KR);else sandfeld(g);flecken(g)}ORT.forEach(function(o){if(!o.n||GL&&!amRand(o))return;var b=BILD[o.n],k=o.n==='zahn'||o.n==='wuerfel'?2:o.n==='schild'||o.n==='helm'||o.n==='bein'?4:3,x=o.x-(b[0].length*k>>1),y=o.y-(b.length*k>>1);
   for(var i=-2;i<b[0].length*k+4;i+=2){var t=H.hs(i,o.x,110)*6;H.R(g,x+i+2,y+b.length*k-2,2,4+t*.5,KR?'#a48151':'#a88d5e')}
   bild(g,b,x,y,k,FARB);if(o.n==='schild'||o.n==='helm'||o.n==='krug'||o.n==='speer'||o.n==='schwert')for(i=-4;i<b[0].length*k+4;i+=2){t=4+Math.round(H.hs(i,o.x,111)*4)*2;H.R(g,x+i,y+b.length*k-t+2,2,t,i%6?KR?'#c6a26b':'rgb(214,188,137)':KR?'#dcbc84':'rgb(226,202,152)')}})},
 wand:function(g){H.flaeche(g,0,120,2080,1220,innen,2);
  wandschilder(g);if(H.w.spiele)schulfahnen(g);tor(g);loge(g);saecke(g);tafel(g);
  frei(320,240,420,320);teil(300,250,300,196,19,9,5,rechen);teil(1390,-112,290,120,6,7,0,logendach);teil(612,-10,160,72,12,9,6,wippe);teil(756,38,112,116,12,4,1,stundenglas);teil(596,-252,100,72,6,7,0,hose);teil(160,-216,60,80,4,6,0,wimpel);teil(872,66,54,52,8,6,2,schaedel);
  frei(760,20,860,160);
  // Grund unter jedem Teil merken, dann die Ruhelage hineinmalen
  TEILE.forEach(function(T){var c=H.leinwand(T.b,T.h);c.getContext('2d').drawImage(g.canvas,T.x,T.y+260,T.b,T.h,0,0,T.b,T.h);T.grund=c});TEILE.forEach(function(T){T.male(g,0)})},
 vorn:function(g){H.flaeche(g,0,1192,2080,150,function(x,y){if(mass(STUFE[1],x,y)<1)return null;return innen(x,y)},2);vorneDinge(g)},
 plaetze:function(){var A=[],r,a,N=H.figur,W=N?N.weit:1;for(r=0;r<REIHEN;r++){var e=STUFE[2+r],d=STUFE[3+r];for(a=-Math.PI+(r%2)*.012;a<Math.PI;){var s=-Math.sin(a),t=s>0?.5+.2*s:.92,rx=e.rx+(d.rx-e.rx)*t,ry=e.ry+(d.ry-e.ry)*t,cy=e.cy+(d.cy-e.cy)*t,x=CX+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;a+=(y>1040?35:29)*W/Math.hypot(rx*Math.sin(a),ry*Math.cos(a));
    if(x<14||x>2066||y<-226||y>1640||gang(Math.atan2((y-d.cy)/d.ry,(x-CX)/d.rx),d.rx-10)||planke(r,Math.atan2((y-d.cy)/d.ry,(x-CX)/d.rx)).b.weg)continue;
    if(BESETZT.some(function(b){return x>b[0]-14&&x<b[2]+14&&y>b[1]&&y<b[3]+(N?76:34)}))continue;
    if(y>1180&&mass(STUFE[2],x,y-(N?66:40))<1.004)continue;                         // Kopf würde hinter der Brüstung verschwinden
    A.push({x:x,y:y,blick:Math.atan2((y-F.cy)/F.ry,(x-F.cx)/F.rx),reihe:r})}}return A},
 leben:function(){return TEILE.map(function(T){return{x:T.x,y:T.y,b:T.b,h:T.h,n:T.n,fps:T.fps,pause:T.pause,male:function(g,i){g.drawImage(T.grund,0,0);g.translate(-T.x,-T.y);T.male(g,i)}}})}
}})())})();
