// WAS DIE DATEI TUT: Boden des Spielfelds (GEBAEUDE_FAHRPLAN.md, Schritt GL1): Wiese, Wege, Hofplatz, Schmiedehof, Übungsplatz und die Straße bis durch den Markt. Ersetzt den Boden aus boden.js.
// · Nur Zeichnung: Wegverlauf, Wegnetz, Gehkarte, Sperrflächen, Türen und Plätze kommen unverändert aus boden.js (L4BODEN.seg, .knoten, .kanten) und orte.js. Mauer, Bäume, Büsche und Felsen kommen aus boden.js und gelaende.js (GL2).
// · Alles liegt in den Bodenkacheln (L4.bodenMaler 'gl1-boden'), je Bild kostet es nichts. Gemalt wird in einen Punktpuffer (feste Farben je Punkt, keine Verläufe, keine halb durchsichtigen Flächen).
// · Wiese: hohe und kurze Stellen, Halme je Kästchen (Lage, Form und Höhe aus Zufall je Weltpunkt, nichts wiederholt sich), Blumen und Klee in Nestern, kahle Stellen, Steine, Schatten an Häusern und Mauer.
// · Wege: je Stück ein Verkehrswert (LAST): viel begangen = breit, hell, viele Spuren; wenig = Gras in der Mitte. Karrenspuren, Fußspuren, Pfützen, Bretter, Trittsteine, Stufen. Vor jeder Tür liegt, was zum Haus gehört.
// · Plätze: Platten in gemischten Größen ohne Reihenmuster, gesprungen, abgesackt, fehlend; wo die Leute wirklich gehen (Kanten des Wegnetzes) glatt und mit Sand in den Fugen, sonst Gras und Moos.
// · Vorarbeit (Abstände zu Wegen und Plätzen im Raster 4 × 4, Platten, Einzelteile) in kleinen Häppchen über maler.vor, danach Stücke zu 512 × STUECK Punkten (kern.js, L4.stueck).
// Funde am Boden: FUNDE (Lage und Text). Nichts im Spielstand. Notausschalter ?gl1=0: Boden wie vorher. Werkzeug tools/gl1-boden.cjs, Test tests/at3-gl1.cjs.
(function(root){
'use strict';
var L4=root.L4,B=root.L4BODEN;if(!L4||!B||!B.hilfe||!L4.bodenMaler)return;
if(/[?&]gl1=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var STUECK=8,MARKTSTUECK=32,noise=B.hilfe.noise,ih=B.hilfe.ih,MA=L4.mauer,SEG=B.seg,HOCH=L4.H,BREIT=L4.W,MV=!!L4.MV;
function hs(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function rgb(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return rgb(parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16))}
function mal(c,f){var r=(c&255)*f,g=(c>>>8&255)*f,b=(c>>>16&255)*f;return rgb(r>255?255:r|0,g>255?255:g|0,b>255?255:b|0)}
function L(a){return a.map(hex)}

// ── Farben (wenige, dicht beieinander: der Boden bleibt ruhiger als die Häuser) ──
var GRAS=L(['#5a6a32','#657638','#70813e','#7c8b45','#8a944f']),HALM=L(['#435426','#4d602b','#5b6f33','#6b7f3a','#7c8f45','#94a254','#aeb566']),SAUM=hex('#4a5a28'),
 SAND=L(['#b48d59','#c09963','#caa46d','#d4b07a']),SANDK=hex('#a27c4b'),SANDH=hex('#dfc08d'),LIPPE=hex('#7d6039'),LIPPE2=hex('#9c7848'),
 ERDE=L(['#8a7048','#977c50','#a4895a']),MATSCH=L(['#5f4a2d','#6d5535','#7a603d']),FUGE=L(['#7b6b4a','#867552']),
 HOFP=L(['#b3a583','#ab9d7c','#bbad8b','#a4977a','#b7a67f','#aca286']),SCHP=L(['#9a9280','#8f8877','#a49c88','#878070','#968c78']),STRP=L(['#a89a7a','#9e9172','#b2a483','#94886c']),
 STEIN=L(['#8b8671','#9d9782','#b3ad96','#cbc5ad']),STEINS=hex('#5b5a40'),HOLZ=L(['#7a5f3d','#876944','#6c5335','#917349']),HOLZD=hex('#43321e'),HOLZH=hex('#ae8f60'),
 WASSER=L(['#5a6c6d','#6f8486','#8ba09f','#c2d2cc']),RUSS=hex('#3d372f'),GRUEN=hex('#6b7843'),MOOS=hex('#7b8450'),KREIDE=hex('#ece5d0'),EISEN=L(['#4c4d4f','#74777a','#a4a8aa','#d5d8d6']);

// ── Punktpuffer eines Stücks ──
var tc=null,tg=null,ti=null,U=null,PX=0,PY=0,PW=0,PH=0,KL=null;
function P(x,y,w,h,c){x=Math.round(x)-PX;y=Math.round(y)-PY;w=w<1?1:Math.round(w);h=h<1?1:Math.round(h);var x1=x+w,y1=y+h;if(x<0)x=0;if(y<0)y=0;if(x1>PW)x1=PW;if(y1>PH)y1=PH;for(;y<y1;y++)for(var o=y*PW+x,e=y*PW+x1;o<e;o++)U[o]=c}
function dunkel(x,y,w,h,f){x=Math.round(x)-PX;y=Math.round(y)-PY;var x1=x+w,y1=y+h;if(x<0)x=0;if(y<0)y=0;if(x1>PW)x1=PW;if(y1>PH)y1=PH;for(;y<y1;y++)for(var o=y*PW+x,e=y*PW+x1;o<e;o++){var c=U[o];U[o]=(255<<24|((c>>>16&255)*f>>8)<<16|((c>>>8&255)*f>>8)<<8|((c&255)*f>>8))>>>0}}
function linie(x0,y0,x1,y1,c,b,h){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)P(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,b||1,h||b||1,c)}
// unregelmäßiger Fleck: f(x, y, Breite, Zeile −1…1)
function fleck(x,y,rx,ry,s,f){for(var yy=-ry;yy<=ry;yy++){var Y=Math.round(y+yy);if(Y<PY-1||Y>PY+PH)continue;var k=1-yy*yy/(ry*ry+.5);if(k<=0)continue;var w=rx*Math.sqrt(k),l=Math.round(w+(hs(s+yy*3.1)-.5)*rx*.35),r=Math.round(w+(hs(s+yy*1.7+9)-.5)*rx*.35);if(l+r>0)f(x-l,y+yy,l+r+1,yy/ry)}}
// kleine Schrift 3 × 5 aus ganzen Punkten
var ZE={A:'25755',C:'34443',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',L:'44447',M:'57755',N:'65555',O:'75557',R:'65655',S:'34216',U:'55557',W:'55775',Y:'55222',_:'00007','.':'00002','1':'26222','2':'61247','3':'61216','4':'55711','5':'74616','6':'34757','7':'71222','8':'75757','9':'75716'};
function text(s,x,y,c){for(var i=0;i<s.length;i++,x+=4){var z=ZE[s[i]];if(s[i]==='M'){P(x,y,1,5,c);P(x+4,y,1,5,c);P(x+1,y+1,1,1,c);P(x+3,y+1,1,1,c);P(x+2,y+2,1,1,c);x+=2}else if(z)for(var r=0;r<5;r++)for(var b=0;b<3;b++)if(+z[r]>>(2-b)&1)P(x+b,y+r,1,1,c)}}

// ── Abstände (Raster 4 × 4): Punkte innerhalb der Kante, 80 = Kante, 4 je Punkt ──
var MS=4,MW=Math.ceil(BREIT/MS),MH=Math.ceil(HOCH/MS),WEG=new Uint8Array(MW*MH),FL=new Uint8Array(MW*MH),WER=new Uint8Array(MW*MH);
function bil(a,x,y){var fx=x/MS-.5,fy=y/MS-.5,xi=fx|0,yi=fy|0,tx=fx-xi,ty=fy-yi;if(fx<0){xi=0;tx=0}if(fy<0){yi=0;ty=0}if(xi>=MW-1){xi=MW-2;tx=1}if(yi>=MH-1){yi=MH-2;ty=1}var i=yi*MW+xi,p=a[i],q=a[i+1],r=a[i+MW],s=a[i+MW+1];return(p+(q-p)*tx+(r-p)*ty+(p-q-r+s)*tx*ty)/4-20}
function zelle(x,y){var xi=x/MS|0,yi=y/MS|0;if(xi<0)xi=0;if(yi<0)yi=0;if(xi>=MW)xi=MW-1;if(yi>=MH)yi=MH-1;return yi*MW+xi}
function wegTief(x,y){return bil(WEG,x,y)}
function flTief(x,y){return bil(FL,x,y)}
// wie viel gelaufen wird, je Weg (Nummer in boden.js, WEGE): 0 fast nie … 1 Hauptstraße
var LAST=[1,.85,.85,.62,.5,.8,.8,.75,.55,.35,.85,.75,.7,.35,.75,.3,.4,.5,.3,.6,.25],SPUR=[1,.8,.8,.5,.4,.7,.9,.7,.5,.3,.8,.5,.7,.3,.8,.5,.3,.3,.5,.4,.3];
function last(s){var v=LAST[s.wi];return v==null?.5:v}
var HOF=L4.ortVon('courtyard').poly,ESSE=L4.ortVon('forge'),SHOF=(function(){var h=ESSE&&ESSE.hof;return h?[h.x-6,h.y-4,h.x+h.w+8,h.y-2,h.x+h.w+4,h.y+h.h-10,h.x+h.w*.6,h.y+h.h+6,h.x+12,h.y+h.h+2,h.x-4,h.y+h.h*.5]:null})();
var UEB={x:760,y:1078,rx:112,ry:74},HOFY0=540,UEBY0=998;
function polyTief(p,x,y){var c=false,b=1e9;for(var i=0,j=p.length-2;i<p.length;j=i,i+=2){var ax=p[j],ay=p[j+1],dx=p[i]-ax,dy=p[i+1]-ay,t=((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;var ex=ax+dx*t-x,ey=ay+dy*t-y,d=ex*ex+ey*ey;if(d<b)b=d;if((p[i+1]>y)!==(ay>y)&&x<(ax-p[i])*(y-p[i+1])/(ay-p[i+1])+p[i])c=!c}return(c?1:-1)*Math.sqrt(b)}
function setzT(v){v=(v+20)*4;return v<0?0:v>255?255:v|0}
// GB14: ab = schon gemalte Rasterzeilen, höchstens n weitere; gibt zurück, wo es weitergeht (0 = fertig)
function segMaske(i,ab,n){var s=SEG[i],r=s.b/2,u=r+22,x0=Math.max(0,(Math.min(s.ax,s.bx)-u)/MS|0),x1=Math.min(MW-1,(Math.max(s.ax,s.bx)+u)/MS|0),y0=Math.max(0,(Math.min(s.ay,s.by)-u)/MS|0),y1=Math.min(MH-1,(Math.max(s.ay,s.by)+u)/MS|0),dx=s.bx-s.ax,dy=s.by-s.ay,l=dx*dx+dy*dy||1;
 for(var y=y0+ab,ende=Math.min(y1,y+n-1);y<=ende;y++)for(var x=x0;x<=x1;x++){var mx=x*MS+2,my=y*MS+2,t=((mx-s.ax)*dx+(my-s.ay)*dy)/l;t=t<0?0:t>1?1:t;var ex=s.ax+dx*t-mx,ey=s.ay+dy*t-my,v=setzT(r-Math.sqrt(ex*ex+ey*ey)),o=y*MW+x;if(!v)continue;
  if(s.tramp?v>WEG[o]&&WEG[o]<84:v>WEG[o]){WEG[o]=v;WER[o]=i+1}}return ende<y1?ab+n:0}
function flMaske(p,y0,y1,x0,x1){for(var y=y0;y<y1;y++)for(var x=x0;x<x1;x++){var d=typeof p==='function'?p(x*MS+2,y*MS+2):polyTief(p,x*MS+2,y*MS+2),v=setzT(d);if(v>FL[y*MW+x])FL[y*MW+x]=v}}
function uebung(x,y){var a=(x-UEB.x)/UEB.rx,b=(y-UEB.y)/UEB.ry,q=Math.sqrt(a*a+b*b);return(1-q)*78}

// ── Einzelteile: Listen je Ebene, nach y geordnet in festen Feldern ──
var EB=[[],[],[]],FEST=[null,null,null];     // 0 Spuren im Weg, 1 Platten, 2 alles, was darauf liegt
function teil(e,art,x,y,s,a,b){if(e===2&&art!==A_FUND&&!(art===A_PFUETZE&&s===1))for(var i=0;i<FUNDE.length;i++){var f=FUNDE[i];if(Math.abs(x-f.x)<f.r[0]&&y>f.y-f.r[1]&&y<f.y+f.r[1]+8)return}EB[e].push([art,Math.round(x),Math.round(y),s||0,a||0,b||0])}
// Fachsortieren nach y in Häppchen zu 400 Teilen
function festmachen(e){var Z=null,F,i=0,A,z=0;return function(){var k,q,j,ende;if(!F){A=EB[e];var n=A.length;Z=Z||new Int32Array(HOCH+202);for(k=Math.min(n,z+800);z<k;z++)Z[A[z][2]+101]++;if(z<n)return false;for(k=1;k<Z.length;k++)Z[k]+=Z[k-1];F={n:n,art:new Uint8Array(n),x:new Int16Array(n),y:new Int16Array(n),s:new Int16Array(n),a:new Int16Array(n),b:new Int16Array(n)};return false}
 for(ende=Math.min(F.n,i+400);i<ende;i++){q=A[i];j=Z[q[2]+100]++;F.art[j]=q[0];F.x[j]=q[1];F.y[j]=q[2];F.s[j]=q[3];F.a[j]=q[4];F.b[j]=q[5]}if(i<F.n)return false;FEST[e]=F;EB[e]=[];return true}}
var ART=[],HOEHE=[],BR=[];function art(oben,unten,seite,male){ART.push(male);HOEHE.push([oben,unten]);BR.push(seite);return ART.length-1}
function teile(e){var F=FEST[e],lo=0,hi=F.n,y0=PY-70;while(lo<hi){var m=lo+hi>>1;if(F.y[m]<y0)lo=m+1;else hi=m}
 for(var i=lo;i<F.n&&F.y[i]<PY+PH+70;i++){var a=F.art[i],y=F.y[i],x=F.x[i];if(y+HOEHE[a][1]<PY||y-HOEHE[a][0]>=PY+PH||x+BR[a]<PX||x-BR[a]>=PX+PW)continue;ART[a](x,y,F.s[i],F.a[i],F.b[i])}}

// Karrenspur: ein kurzes Stück Rinne, unten heller Rand
var A_RINNE=art(1,3,3,function(x,y,s,a){P(x-1,y,3,2,a?LIPPE:SANDK);P(x-1,y+2,3,1,SANDH)});
// Fuß: a = Richtung (0 waagrecht, 1 senkrecht), b = Art (0 Sandale, 1 Holzbein, 2 dunkel auf Platten, 3 Pfote)
var A_FUSS=art(2,4,4,function(x,y,s,a,b){var c=b===2?FUGE[0]:SANDK;if(b===1){P(x,y,2,2,LIPPE);return}if(b===3){P(x,y+1,3,2,LIPPE2);P(x-1,y,1,1,LIPPE2);P(x+1,y-1,1,1,LIPPE2);P(x+3,y,1,1,LIPPE2);return}if(a){P(x,y,2,4,c);P(x,y+4,2,1,SANDH)}else{P(x,y,4,2,c);P(x,y+2,4,1,SANDH)}});
// Steine: s Form, a Größe 0 Kiesel … 3 Brocken
var A_STEIN=art(9,5,12,function(x,y,s,a){var f=hs(s);if(a===0){P(x,y+1,3,1,STEINS);P(x,y,f>.5?3:2,1,STEIN[2]);return}if(a===1){P(x,y+2,5,1,STEINS);P(x,y,5,2,STEIN[1]);P(x+1,y-1,3,1,STEIN[2]);P(x+1,y,2,1,STEIN[3]);return}
 var rx=a===2?6:9,ry=a===2?3:5;fleck(x+1,y+2,rx,ry,s,function(X,Y,w){P(X,Y,w,1,STEINS)});fleck(x,y,rx,ry,s,function(X,Y,w,q){P(X,Y,w,1,q<-.45?STEIN[3]:q<.25?STEIN[2]:STEIN[1]);P(X+w-2,Y,2,1,STEIN[0])});if(a===3){P(x-3,y-1,4,1,STEIN[0]);P(x+1,y,1,2,STEIN[0]);P(x-6,y+1,4,2,MOOS)}});
// Grasbüschel am Wegrand, an Hauswänden und in Fugen: a Höhe, b Halme
var A_BUSCH=art(15,2,12,function(x,y,s,a,b){for(var j=0;j<b;j++){var hx=(hs(s+j)-.5)*b*1.5,l=a*(.55+hs(s+j*3)*.6),n=hx*.25,h=hs(s+j*7)>.5?3:2;for(var k=0;k<l;k++)P(x+hx+n*k/l,y-k,1,1,HALM[k<1?0:k>l-2?h+2:h])}});
var BLUET=L(['#ede6cb','#dcc14c','#bd5746','#8f7fb0']);
var A_BLUME=art(8,2,4,function(x,y,s,a){var h=2+(hs(s)*3|0);P(x,y-h,1,h+1,HALM[1]);P(x+1,y-1,1,1,HALM[2]);if(a===0){P(x-1,y-h-1,3,1,BLUET[0]);P(x,y-h-2,1,3,BLUET[0]);P(x,y-h-1,1,1,BLUET[1])}else{P(x,y-h-1,2,2,BLUET[a]);P(x,y-h-1,1,1,mal(BLUET[a],1.18))}});
var A_KLEE=art(3,3,5,function(x,y,s){var c=hs(s)>.5?hex('#5a7a3c'):hex('#4f6f37');P(x,y,2,2,c);P(x+3,y,2,2,c);P(x+1,y-2,2,2,c);P(x+2,y+1,1,2,HALM[0]);P(x+1,y-2,1,1,HALM[4])});
var A_PFUETZE=art(9,10,26,function(x,y,s,a,b){fleck(x,y+1,a+4,b+2,s+5,function(X,Y,w){P(X,Y,w,1,MATSCH[2])});fleck(x,y,a+1,b+1,s,function(X,Y,w){P(X,Y,w,1,MATSCH[0])});fleck(x,y+1,a,b,s,function(X,Y,w,q){P(X,Y,w,1,q<-.3?WASSER[0]:WASSER[1]);if(q>.1)P(X+w*.2,Y,w*.35,1,WASSER[2])});P(x-a*.4,y-1,5,1,WASSER[3]);P(x+a*.3,y+1,3,1,WASSER[3])});
// Holz quer zum Weg: a, b = halbe Länge × 16 in x und y
var A_BRETT=art(16,16,20,function(x,y,s,a,b){var dx=a/16,dy=b/16,c=HOLZ[hs(s)*4|0],q=Math.abs(dx)>Math.abs(dy),bw=q?1:5,bh=q?5:1;linie(x-dx+1,y-dy+2,x+dx+1,y+dy+2,HOLZD,bw,bh);linie(x-dx,y-dy,x+dx,y+dy,c,bw,bh);linie(x-dx,y-dy,x+dx,y+dy,HOLZH,1,1);
 if(!q)linie(x-dx+4,y-dy,x+dx+4,y+dy,HOLZD,1,1);if(hs(s*3)>.6)linie(x-dx*.4+2,y-dy*.4+2,x+dx*.5+2,y+dy*.5+2,HOLZD,1,1);P(x-dx*.8+1,y-dy*.8+1,1,1,EISEN[2]);P(x+dx*.8+1,y+dy*.8+1,1,1,EISEN[2])});
var A_TRITT=art(6,7,10,function(x,y,s){var rx=6+(hs(s)*3|0),ry=3+(hs(s*2)*2|0);fleck(x,y+2,rx+1,ry,s,function(X,Y,w){P(X,Y,w,1,STEINS)});fleck(x,y,rx,ry,s,function(X,Y,w,q){P(X,Y,w,1,q<-.6?STEIN[3]:STEIN[2]);P(X+w-2,Y,2,1,STEIN[1])});if(hs(s*5)>.55)linie(x-2,y-2,x+2,y+2,STEIN[0]);P(x-rx,y+1,3,1,MOOS)});
var A_STUFE=art(20,22,22,function(x,y,s,a,b){var dx=a/16,dy=b/16,q=Math.abs(dx)>Math.abs(dy),c=STEIN[1+(hs(s)*2|0)],k=1-hs(s*3)*.16,f=function(o,w,c){if(q)linie(x-dx*k,y-dy*k+o,x+dx,y+dy+o,c,2,w);else linie(x-dx*k+o,y-dy*k,x+dx+o,y+dy,c,w,2)};f(0,8,LIPPE);f(0,7,STEIN[0]);f(0,5,c);f(0,1,STEIN[3]);if(hs(s*7)>.6)P(x+dx*.4,y+dy*.4,3,3,STEIN[0]);if(hs(s*5)>.6)P(x-dx*.6,y-dy*.6,3,2,MOOS)});
// Kleinkram vor den Häusern: s wählt die Form
var A_HALM=art(4,4,8,function(x,y,s){var r=hs(s)*3.1,l=4+hs(s*2)*5,ca=Math.cos(r),sa=Math.sin(r)*.55,c=hex(['#dcc27c','#c7a55c','#ad8745'][hs(s*3)*3|0]);linie(x,y+1,x+ca*l,y+sa*l+1,LIPPE2);linie(x,y,x+ca*l,y+sa*l,c)});
var A_RUSS=art(6,6,16,function(x,y,s,a){fleck(x,y,a,Math.max(1,a*.42|0),s,function(X,Y,w){dunkel(X,Y,w,1,176)});if(hs(s)>.45){P(x,y,2,2,RUSS);P(x,y,1,1,EISEN[1])}if(hs(s*2)>.6)P(x+4,y+1,1,1,RUSS)});
var A_KOHLE=art(3,3,5,function(x,y,s){P(x,y+1,4,1,LIPPE);P(x,y-1,3,2,RUSS);P(x,y-1,1,1,EISEN[1]);if(hs(s)>.6)P(x+4,y,1,1,hex('#c4622c'))});
var A_PFEIL=art(8,8,14,function(x,y,s,a){var r=(hs(s)-.5)*1.1+(hs(s*2)>.5?Math.PI:0),ca=Math.cos(r),sa=Math.sin(r)*.6,l=a||16,f=hex(['#b8473a','#ddd3b2','#3f6f88'][hs(s*3)*3|0]);linie(x,y+1,x+ca*l,y+sa*l+1,LIPPE);linie(x,y,x+ca*l,y+sa*l,HOLZH);linie(x,y-1,x+ca*4,y+sa*4-1,f,1,3);if(l>10)P(x+ca*l,y+sa*l-1,2,2,EISEN[2])});
var A_FEDER=art(3,3,6,function(x,y,s){P(x,y,5,1,hex('#e4dcc2'));P(x+1,y-1,3,1,hex('#c9bd9c'));P(x+5,y+1,1,1,hex('#c9bd9c'))});
var A_KNOCHEN=art(3,4,7,function(x,y){P(x,y+1,8,2,LIPPE);P(x+1,y,6,1,KREIDE);P(x,y-1,2,3,KREIDE);P(x+6,y-1,2,3,KREIDE)});
var A_BLUT=art(3,3,6,function(x,y,s,a){var c=hex(hs(s)>.5?'#8d4a35':'#7d3f2e');P(x,y,a,a>2?2:1,c);if(a>2)P(x-1,y+1,1,1,c);if(hs(s*2)>.5)P(x+a+1,y+1,1,1,c)});
var A_BINDE=art(3,4,10,function(x,y,s){for(var i=0;i<12;i++)P(x+i,y+Math.round(Math.sin(i*.7+s)*1.2),1,2,i%4?hex('#ddd4bd'):hex('#b9ad92'));P(x+5,y,2,1,hex('#9a4a3a'))});
var A_SCHNIPSEL=art(2,2,4,function(x,y,s){P(x,y+1,3,1,LIPPE2);P(x,y-1,3,2,hex(['#c9b25a','#a8423a','#ddd3b2','#6c5590'][hs(s)*4|0]))});
var A_SPAN=art(2,2,5,function(x,y,s){linie(x,y+1,x+4,y+1+(hs(s)>.5?1:-1),LIPPE2);linie(x,y,x+4,y+(hs(s)>.5?1:-1),HOLZH)});
var A_KORN=art(3,3,7,function(x,y,s){for(var i=0;i<6;i++)P(x+(hs(s+i)-.5)*12,y+(hs(s+i*2)-.5)*5,2,1,hex('#dcbf73'))});
var A_BLATT=art(2,3,4,function(x,y,s,a){P(x,y+1,3,1,FUGE[0]);P(x,y,3,1,a?hex('#7a4a6a'):hex('#6e7f47'));P(x+1,y-1,1,1,a?hex('#a06a8c'):hex('#93a45f'))});
var A_RISSFELD=art(5,5,10,function(x,y,s){linie(x-7,y+(hs(s)-.5)*6,x,y,ERDE[0]);linie(x,y,x+7,y+(hs(s*2)-.5)*7,ERDE[0]);linie(x,y,x+(hs(s*3)-.5)*7,y+4,ERDE[0])});
// Schleifspur (Ketten, Fersen), senkrechte Besenstriche
var A_SCHLEIF=art(1,2,5,function(x,y,s,a){P(x,y,4,1,SANDK);if(a&&(x&3)===0)P(x+1,y-1,2,1,LIPPE2)});
var A_BESEN=art(4,5,8,function(x,y){for(var i=0;i<5;i++)linie(x+i*2,y-3,x+i*2-2,y+3,SAND[3])});

// ── Platten ──
var A_PLATTE=null,PLA=[];      // [x, y, w, h, begangen 0…9, Art, Saat]: 0 Hof, 1 Schmiedehof, 2 Straße
function platte(x,y,w,h,g,a,s){var F=a===1?SCHP:a===2?STRP:HOFP,q=hs(s*1.7),z=hs(s*3.1),c=F[q*F.length|0],ecke=g>5?2:1,f=1+(g-4)*.008,tief=z<.09,riss=z>.80,bruch=z>.70&&z<.76,x1=x+w,y1=y+h,i;
 if(tief)f*=.9;c=mal(c,f);var hell=mal(c,g>6?1.04:1.1),dunk=mal(c,.8),seite=mal(c,.89);
 P(x+ecke,y,w-2*ecke,h,c);P(x,y+ecke,w,h-2*ecke,c);if(ecke===2){P(x+1,y+1,w-2,h-2,c)}
 P(x+ecke,y,w-2*ecke,1,tief?dunk:hell);if(tief)P(x+1,y+1,w-2,1,seite);P(x,y+ecke,1,h-2*ecke,tief?seite:hell);P(x+ecke,y1-1,w-2*ecke,1,tief?hell:dunk);P(x1-1,y+ecke,1,h-2*ecke,seite);
 for(i=0;i<w*h/70;i++){var px=x+2+hs(s+i*2.3)*(w-5),py=y+2+hs(s+i*3.9)*(h-4);P(px,py,hs(s+i)>.6?2:1,1,seite)}
 if(riss&&w>11){var X=x+w*(.25+q*.5),Y=y;while(Y<y1){P(X,Y,1,1,dunk);P(X+1,Y,1,1,hell);if(hs(s+Y)>.5)X+=hs(s+Y*3)>.5?1:-1;Y++}if(w>18){X=x+w*(.25+q*.5);Y=y+h*.5;for(i=0;i<w*.4;i++){P(X+i,Y,1,1,dunk);if(hs(s+i*5)>.6)Y+=hs(s+i)>.5?1:-1}}}
 if(bruch){var n=Math.min(5,h-3);for(i=0;i<n;i++)P(x1-n+i,y1-1-i,n-i,1,g>4?SAND[1]:i<2?GRUEN:FUGE[0])}
 if(g<3&&hs(s*7)>.45){P(x+1,y1-2,2+hs(s)*w*.4,1,MOOS);if(hs(s*9)>.6)P(x,y+1,2,2,MOOS)}}
// Flächen mit gemischten Größen füllen: größtes passendes Rechteck aus Einheiten, kein Reihenmuster
var FORM=[[3,2],[2,2],[2,2],[3,1],[2,1],[2,1],[1,2],[2,3],[1,1],[2,1],[1,1]];
function pflastern(x0,y0,x1,y1,ex,ey,a,saat,gilt){var n=Math.ceil((x1-x0)/ex),m=Math.ceil((y1-y0)/ey),V=new Uint8Array(n*m),z=0,i=0;
 return function(){for(var ende=Math.min(n,i+12);i<ende;i++){if(V[z*n+i])continue;var k=0,f,s=ih(i+saat*91,z)*30000|0;for(var t=0;t<4;t++){f=FORM[ih(i+t*17+saat*91,z*3+t)*FORM.length|0];k=i+f[0]<=n&&z+f[1]<=m;for(var b=0;k&&b<f[1];b++)for(var c=0;c<f[0];c++)if(V[(z+b)*n+i+c]){k=0;break}if(k)break}if(!k)f=[1,1];
   for(b=0;b<f[1];b++)for(c=0;c<f[0];c++)V[(z+b)*n+i+c]=1;
   var l=hs(s)*2|0,o=hs(s*2)*2|0,x=x0+i*ex+l,y=y0+z*ey+o,w=f[0]*ex-l-1-(hs(s*3)*2|0),h=f[1]*ey-o-1-(hs(s*4)*1.6|0),g=gilt(x+w/2,y+h/2,s,w,h);if(g!=null)PLA.push([x,y,w,h,Math.max(0,Math.min(9,Math.round(g*9))),a,s])}
  if(i>=n){i=0;z++}return z>=m}}
// Wo wirklich gegangen wird: Abstand zu den Kanten des Wegnetzes über den Hof
var LAUF=(function(){var N={},A=[];B.knoten.forEach(function(k){N[k.id]=k});B.kanten.forEach(function(e){if(/^hof/.test(e[0])&&/^hof/.test(e[1]))A.push([N[e[0]],N[e[1]],1])});SEG.forEach(function(s){A.push([{x:s.ax,y:s.ay},{x:s.bx,y:s.by},last(s)])});return A})();
function begangen(x,y){var b=0;for(var i=0;i<LAUF.length;i++){var q=LAUF[i],a=q[0],dx=q[1].x-a.x,dy=q[1].y-a.y,l=dx*dx+dy*dy||1,t=((x-a.x)*dx+(y-a.y)*dy)/l;t=t<0?0:t>1?1:t;var ex=a.x+dx*t-x,ey=(a.y+dy*t-y)*1.25,v=(1-Math.sqrt(ex*ex+ey*ey)/44)*q[2];if(v>b)b=v}return b}
function frei(x,y,r){return wegTief(x,y)<-(r||4)&&flTief(x,y)<-(r||4)}
function unterHaus(x,y,m){var O=L4.orte();for(var i=0;i<O.length;i++){var o=O[i],r=o.rect;if(o.flach||o.offen&&o.id!=='slave-market')continue;if(x>r.x-m&&x<r.x+r.w+m&&y>r.y&&y<r.y+r.h-2)return true}return false}
function drinnen(x,y,m){return x>MA.x0+MA.d+m&&x<MA.x1-MA.d-m&&y>MA.y0+MA.d+m&&y<MA.y1-MA.d-m}
function markt(x,y){return MV&&y>1384&&y<2004&&x>36&&x<1566}

// ── Funde am Boden (schwarzer Humor, nur hier): nah = erst beim Heranzoomen zu lesen ──
var FUNDE=[{id:'schatz',x:1330,y:1215,r:[72,42],nah:0,text:'IOU'},{id:'huepfkasten',x:556,y:800,r:[20,54],nah:0,text:''},{id:'helm-im-matsch',x:1166,y:676,r:[20,11],nah:0,text:''},{id:'plattgefahren',x:1392,y:1130,r:[20,9],nah:0,text:''},
 {id:'galgen',x:1090,y:830,r:[30,20],nah:1,text:'MERC_'},{id:'inschrift',x:716,y:668,r:[38,16],nah:1,text:'GALLUS WAS HE'},{id:'papierboot',x:1208,y:884,r:[25,12],nah:1,text:'WILL'},{id:'glueck',x:660,y:532,r:[30,13],nah:1,text:''},{id:'haltungsnoten',x:968,y:838,r:[60,14],nah:1,text:'9 8 1'}];

function grossePlatte(x,y,w,h,c){P(x-1,y-1,w+3,h+3,FUGE[0]);P(x,y,w,h,c);P(x,y,w,1,mal(c,1.12));P(x,y,1,h,mal(c,1.06));P(x,y+h-1,w,1,mal(c,.78));P(x+w-1,y+1,1,h-1,mal(c,.88));for(var i=0;i<w*h/60;i++)P(x+2+hs(x+i*2.3)*(w-5),y+2+hs(y+i*3.9)*(h-4),1,1,mal(c,.9))}
function kreideL(x0,y0,x1,y1){var n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(var i=0;i<=n;i++){var x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);if(ih(x,y)>.13)P(x,y,1,1,KREIDE)}}
function kreideR(x,y,w,h){kreideL(x,y,x+w,y);kreideL(x,y+h,x+w,y+h);kreideL(x,y,x,y+h);kreideL(x+w,y,x+w,y+h)}
var GANG=null,FMAL={
 // Schatzsuche: Schritte im Zickzack, drei Löcher daneben, im vierten steht die Kiste. Drin liegt nur ein Zettel
 schatz:function(x,y){var K=GANG=GANG||kurve([[-66,30],[-44,34],[-30,16],[-46,-2],[-24,-16],[2,-4],[-4,22],[18,30],[34,12]]),i,q;for(i=0;i<K.length;i+=6){q=K[i];P(x+q[0],y+q[1]+(i%12?3:0),3,2,SAUM);P(x+q[0],y+q[1]+(i%12?3:0),2,1,ERDE[0])}
  [[-50,14],[-34,-24],[8,8]].forEach(function(h,j){fleck(x+h[0]+9,y+h[1]+4,8,4,j+3,function(X,Y,w,r){P(X,Y,w,1,r<-.2?ERDE[2]:ERDE[0])});fleck(x+h[0],y+h[1],8,4,j+7,function(X,Y,w,r){P(X,Y,w,1,r<-.4?MATSCH[0]:RUSS)});P(x+h[0]-5,y+h[1]+4,10,1,SANDH)});
  fleck(x+62,y+10,10,8,5,function(X,Y,w,r){P(X,Y,w,1,r<-.3?ERDE[2]:r<.4?ERDE[1]:ERDE[0])});fleck(x+40,y+6,19,11,9,function(X,Y,w,r){P(X,Y,w,1,r<-.6?MATSCH[0]:r<.8?RUSS:SANDH)});
  P(x+28,y-6,25,7,HOLZD);P(x+29,y-5,23,5,HOLZ[2]);P(x+29,y-5,23,1,HOLZH);P(x+28,y+1,25,12,HOLZD);P(x+30,y+2,21,3,RUSS);P(x+29,y+5,23,7,HOLZ[1]);P(x+29,y+5,23,1,HOLZH);P(x+33,y-5,2,17,EISEN[1]);P(x+46,y-5,2,17,EISEN[1]);P(x+30,y+2,21,3,RUSS);P(x+39,y+6,3,4,hex('#c9a24a'));
  P(x+32,y-3,17,9,LIPPE);P(x+32,y-4,16,9,hex('#e9dcb6'));P(x+32,y-4,16,1,hex('#f8efd2'));text('IOU',x+35,y-2,hex('#8a2a1e'));
  linie(x+66,y-18,x+62,y+3,HOLZH,2,1);linie(x+67,y-18,x+63,y+3,HOLZD);P(x+63,y-20,7,2,HOLZ[0]);P(x+59,y+3,7,5,EISEN[2]);P(x+59,y+3,7,1,EISEN[3])},
 // Hüpfkästchen: ab Kasten 4 nur noch ein Fuß und ein Holzbein, das letzte Feld ist ein Sarg
 huepfkasten:function(x,y){var F=[[-8,38,'1'],[-8,24,'2'],[-16,10,'3'],[0,10,'4'],[-8,-4,'5'],[-16,-18,'6'],[0,-18,'7']];F.forEach(function(f){kreideR(x+f[0],y+f[1],16,14);text(f[2],x+f[0]+2,y+f[1]+2,KREIDE)});
  kreideL(x-6,y-18,x-11,y-36);kreideL(x-11,y-36,x-5,y-46);kreideL(x-5,y-46,x+5,y-46);kreideL(x+5,y-46,x+11,y-36);kreideL(x+11,y-36,x+6,y-18);kreideL(x,y-42,x,y-28);kreideL(x-4,y-38,x+4,y-38);
  var f=function(a,b,h){P(x+a,y+b,h?3:3,h?3:5,FUGE[0]);if(!h)P(x+a,y+b+6,2,2,FUGE[0])};f(-4,41);f(2,42);f(0,28);f(-6,13);f(8,14);f(-1,0);f(4,4,1);f(-7,-13);f(8,-9,1)},
 // Eine Planke fehlt. Daneben schaut nur noch der Helmbusch aus dem Matsch
 'helm-im-matsch':function(x,y){fleck(x,y+2,19,8,3,function(X,Y,w){P(X,Y,w,1,MATSCH[2])});fleck(x,y+2,16,6,5,function(X,Y,w,r){P(X,Y,w,1,r<-.4?MATSCH[1]:MATSCH[0])});P(x-13,y+4,5,1,MATSCH[2]);P(x+7,y+5,6,1,MATSCH[2]);
  P(x-5,y-2,11,5,EISEN[0]);P(x-4,y-4,9,6,EISEN[1]);P(x-3,y-5,6,1,EISEN[2]);P(x-3,y-4,2,3,EISEN[3]);P(x-6,y+2,13,1,EISEN[0]);P(x-7,y+3,15,1,MATSCH[2]);P(x-1,y-10,3,6,hex('#a8342a'));P(x-2,y-9,1,4,hex('#8a2a22'));P(x+2,y-9,2,3,hex('#c04a38'));
  [[10,0],[13,-2],[9,3]].forEach(function(b){P(x+b[0],y+b[1],2,2,MATSCH[2]);P(x+b[0],y+b[1],1,1,SANDH)})},
 // Helm unter die Räder gekommen
 plattgefahren:function(x,y){fleck(x+1,y+2,12,4,2,function(X,Y,w){P(X,Y,w,1,LIPPE)});fleck(x,y,12,4,4,function(X,Y,w,r){P(X,Y,w,1,r<-.4?EISEN[2]:r<.4?EISEN[1]:EISEN[0])});P(x-11,y,24,2,EISEN[0]);P(x-6,y-3,5,1,EISEN[3]);P(x+3,y+2,6,1,EISEN[2]);P(x-3,y-1,3,1,RUSS);P(x+3,y-1,3,1,RUSS);
  for(var i=0;i<9;i++)P(x-16+hs(i)*8,y-4+hs(i*3)*7,2,1,hex('#a8342a'));P(x+15,y-2,3,2,EISEN[1])},
 // Kreide: Galgenraten, ein Buchstabe fehlt, die Schlinge ist frei
 galgen:function(x,y){grossePlatte(x-17,y-20,48,36,HOFP[3]);kreideL(x-14,y+12,x+2,y+12);kreideL(x-10,y+12,x-10,y-16);kreideL(x-10,y-16,x+8,y-16);kreideL(x-10,y-9,x-4,y-16);kreideL(x+8,y-16,x+8,y-9);kreideL(x+6,y-8,x+10,y-8);kreideL(x+5,y-7,x+5,y-4);kreideL(x+11,y-7,x+11,y-4);kreideL(x+6,y-3,x+10,y-3);text('MERC_',x+5,y+4,KREIDE)},
 // Eine Platte mit Inschrift. Der Steinmetz ist nicht fertig geworden
 inschrift:function(x,y){P(x-34,y-9,70,21,FUGE[0]);P(x-33,y-9,67,18,HOFP[2]);P(x-33,y-9,67,1,mal(HOFP[2],1.12));P(x-33,y+8,67,1,mal(HOFP[2],.78));P(x+33,y-8,1,16,mal(HOFP[2],.88));text('GALLUS WAS HE',x-28,y-2,mal(HOFP[2],1.14));text('GALLUS WAS HE',x-28,y-3,hex('#5e5440'));
  linie(x+23,y+2,x+29,y+7,hex('#5e5440'));linie(x+25,y+15,x+32,y+12,EISEN[1],1,2);P(x+32,y+11,2,2,EISEN[3]);P(x+10,y+13,10,2,HOLZ[0]);P(x+18,y+11,4,6,EISEN[0]);P(x+18,y+11,4,1,EISEN[2]);for(var i=0;i<6;i++)P(x+18+hs(i)*14,y+5+hs(i*2)*5,1,1,STEIN[3])},
 // Papierboot aus dem Testament
 papierboot:function(x,y){P(x-10,y+4,22,1,WASSER[2]);for(var i=0;i<6;i++){P(x-11+i,y-3+i,23-2*i,1,i?hex('#e9e2cc'):hex('#f6f0dc'))}P(x-6+0,y+2,12,1,hex('#c3b995'));for(i=0;i<6;i++)P(x-i*.8,y-9+i,1+i*1.7,1,hex('#d9d0b4'));P(x,y-9,1,6,hex('#f6f0dc'));text('WILL',x-7,y-3,hex('#6a4030'))},
 // Das vierblättrige Kleeblatt wurde gefunden. Das Glück hielt kurz
 glueck:function(x,y){for(var i=0;i<26;i++)ART[A_KLEE](Math.round(x+(hs(i*3)-.5)*46),Math.round(y+(hs(i*5)-.5)*20),i);P(x-1,y+1,1,4,HALM[1]);[[-5,-4],[1,-4],[-5,1],[1,1]].forEach(function(b){P(x+b[0]+1,y+b[1],3,4,hex('#7fa84a'));P(x+b[0],y+b[1]+1,5,2,hex('#7fa84a'));P(x+b[0]+1,y+b[1]+1,2,1,hex('#a9cc68'))});
  linie(x+8,y+5,x+24,y-1,SAUM,1,3);linie(x+8,y+3,x+24,y-3,EISEN[2],1,2);linie(x+8,y+3,x+24,y-3,EISEN[3]);P(x+24,y-4,2,1,EISEN[3]);linie(x-20,y+4,x-10,y+7,EISEN[2],1,2);P(x-21,y+1,2,7,hex('#b08a3c'));P(x-26,y+3,5,2,HOLZ[0])},
 // Eingeschlagene Platte, daneben die Noten der Jury
 haltungsnoten:function(x,y){var i;grossePlatte(x-19,y-13,38,26,HOFP[1]);for(i=0;i<9;i++){var a=i*.72,l=12+hs(i)*7,mx=x+Math.cos(a)*l*.55+hs(i*2)*2,my=y+Math.sin(a)*l*.35;linie(x,y,mx,my,FUGE[0]);linie(mx,my,x+Math.cos(a+.15)*l,y+Math.sin(a+.15)*l*.6,FUGE[0])}fleck(x,y,9,5,6,function(X,Y,w,r){P(X,Y,w,1,r<-.3?MATSCH[0]:r<.4?LIPPE:FUGE[1])});P(x-6,y+4,4,2,STEIN[2]);P(x+6,y-5,3,2,STEIN[2]);P(x+8,y+3,3,1,STEIN[3]);
  ['9','8','1'].forEach(function(z,j){kreideR(x+24+j*11,y-5,8,10);text(z,x+27+j*11,y-2,KREIDE)})}};
var A_FUND=art(50,55,72,function(x,y,s){FMAL[FUNDE[s].id](x,y)});
function kurve(Q){var o=[];for(var i=0;i<Q.length-1;i++){var a=Q[Math.max(0,i-1)],b=Q[i],c=Q[i+1],e=Q[Math.min(Q.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/1.6);
 for(var j=0;j<n;j++){var t=j/n,t2=t*t,t3=t2*t,q=function(k){return .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-a[k]-3*c[k]+e[k])*t3)};o.push([q(0),q(1)])}}return o}

// ── Vorarbeit: jede Aufgabe klein, gibt true zurück, wenn sie fertig ist ──
var JOBS=[];function job(f){JOBS.push(f)}function einmal(f){job(function(){f();return true})}
function jeder(n,k,f){var i=0;job(function(){for(var e=Math.min(n,i+k);i<e;i++)f(i);return i>=n})}
var KN={};B.knoten.forEach(function(k){KN[k.id]=k});
function tuer(id){var o=L4.ortVon(id);return o?o.tuer:null}
(function(){var REGEL=SEG.map(function(s,i){return i}).sort(function(a,b){return(SEG[a].tramp?1:0)-(SEG[b].tramp?1:0)});
 var si=0,sz=0;job(function(){sz=segMaske(REGEL[si],sz,6);if(!sz)si++;return si>=REGEL.length});
 var z0=L4.ortVon('courtyard').rect;function reihen(p,y0,y1){var a=Math.max(0,y0/MS|0),n=Math.ceil((y1-y0)/MS);jeder(n*4,1,function(i){var z=a+(i>>2),v=(i&3)*(MW>>2);flMaske(p,z,z+1,v,v+(MW>>2))})}
 reihen(HOF,z0.y-24,z0.y+z0.h+24);if(SHOF)reihen(SHOF,ESSE.hof.y-28,ESSE.hof.y+ESSE.hof.h+30);reihen(uebung,UEB.y-100,UEB.y+100);
 // Wie begangen ist der Hof (steht in WER, 200 + 0…50, nur im Inneren der Fläche)
 var hy=(z0.y/MS|0)-2,hn=Math.ceil(z0.h/MS)+4;if(SHOF){var sy=(ESSE.hof.y/MS|0)-2;hn+=hy-sy;hy=sy}
 jeder(hn*8,1,function(i){var y=hy+(i>>3),v=(i&7)*(MW>>3);for(var x=v;x<v+(MW>>3);x++){var o=y*MW+x;if(FL[o]>=104&&y*MS<990)WER[o]=200+Math.round(Math.max(0,Math.min(1,begangen(x*MS+2,y*MS+2)))*50)}});
 var baum=B.baum;function imKranz(x,y){var a=(x-baum.x)/(baum.rx+4),b=(y-baum.y)/(baum.ry+4);return a*a+b*b<1}
 function gehtHof(a){return function(x,y,s,w,h){var d=flTief(x,y);if(d<-13)return null;if(d<-1)return hs(s*13)>.83?0:null;if(a===0&&imKranz(x,y))return null;var g=begangen(x,y),k=hs(s*11);
  if(d<9&&k<.24)return null;if(g>.55&&noise(x*.021+3,y*.034+8)>.70){if(hs(s*17)>.55)teil(2,A_STEIN,x,y,s%997,hs(s*19)>.7?1:0);return null}if(k<(g>.8?.09:g<.15?.05:.025))return null;return g}}
 job(pflastern(z0.x-14,z0.y-12,z0.x+z0.w+14,z0.y+z0.h+12,11,9,0,1,gehtHof(0)));
 if(SHOF)job(pflastern(ESSE.hof.x-14,ESSE.hof.y-10,ESSE.hof.x+ESSE.hof.w+16,ESSE.hof.y+ESSE.hof.h+16,14,10,1,2,gehtHof(1)));
 function gehtWeg(fehlt,rand){return function(x,y,s){if(flTief(x,y)>-4)return null;var q=WER[zelle(x,y)],g=q&&q<200?SEG[q-1]:null;if(!g||g.u!==2||wegTief(x,y)<rand+hs(s*5)*4-(g.wi===0?3:0))return null;if(hs(s*11)<fehlt+(noise(x*.03+40,y*.03+12)>.70?.3:0))return null;return .62}}
 job(pflastern(740,1190,860,HOCH,9,8,2,3,gehtWeg(.07,1)));job(pflastern(880,356,1480,500,9,8,2,4,gehtWeg(.12,2)));
 var pn=0;A_PLATTE=art(1,30,48,function(x,y,s){var q=PLA[s];platte(q[0],q[1],q[2],q[3],q[4],q[5],q[6])});
 job(function(){for(var e=Math.min(PLA.length,pn+60);pn<e;pn++){var q=PLA[pn];teil(1,A_PLATTE,q[0],q[1],pn);if(q[4]<3&&q[5]!==2&&hs(q[6]*2.7)>.62)teil(2,A_BUSCH,q[0]-1,q[1]+q[3]+1,q[6],3+hs(q[6])*3,4)}return pn>=PLA.length});

 // Wege: Schritte, Büschel und Kiesel am Rand, Bretter, Trittsteine, Stufen
 jeder(SEG.length,1,function(si){var s=SEG[si],l=Math.hypot(s.bx-s.ax,s.by-s.ay);if(l<2)return;var ux=(s.bx-s.ax)/l,uy=(s.by-s.ay)/l,nx=-uy,ny=ux,sp=SPUR[s.wi]||.4,i,j,d,px,py;
  if(s.u!==3&&s.u!==4&&!(s.wi===0&&s.by>1376))for(i=0;i<l*sp/38;i++){var t=hs(si*13+i*2.1)*l,q=(hs(si*7+i*3.7)-.5)*s.b*.62,r=hs(i+si)>.5?1:-1,n=4+hs(i*5+si)*6|0;for(j=0;j<n;j++){d=t+r*j*9;if(d<0||d>l)break;px=s.ax+ux*d+nx*(q+(j&1?2.5:-2.5));py=s.ay+uy*d+ny*(q+(j&1?2.5:-2.5));if(flTief(px,py)>-6||wegTief(px,py)<4)continue;teil(2,A_FUSS,px,py,0,Math.abs(uy)>Math.abs(ux)?1:0,0)}}
  if(!(s.wi===0&&s.by>1376))for(d=0;d<l;d+=6)for(i=-1;i<2;i+=2){var z=hs(si*31+d*1.3+i);q=(s.b/2+1+z*5)*i;px=s.ax+ux*d+nx*q;py=s.ay+uy*d+ny*q;if(flTief(px,py)>-3||wegTief(px,py)>2||markt(px,py))continue;if(z>.42)teil(2,A_BUSCH,px,py,si*50+d,4+z*4,5+z*4);else if(z<.09)teil(2,A_STEIN,px,py+2,d,z<.03?1:0)}
  if(s.u<3)return;var st=s.u===3?7:s.u===4?13:10;for(d=st/2,j=0;d<l;d+=st,j++){px=s.ax+ux*d;py=s.ay+uy*d;if(flTief(px,py)>-5)continue;var H=s.b*(s.u===5?.5:.42)*(.86+hs(d+si)*.3);
   if(s.u===3){if(Math.hypot(px-1166,py-660)<9)continue;var w=(hs(d*3+si)-.5)*.35;teil(2,A_BRETT,px,py,d*7+si,(nx+ux*w)*H*16,(ny+uy*w)*H*16)}else if(s.u===4){var o=(j&1?1:-1)*4;teil(2,A_TRITT,px+nx*o,py+ny*o,d*3+si)}else teil(1,A_STUFE,px,py,d*3+si,nx*H*16,ny*H*16)}});
 // Karrenspur vom Tor zum Lagerhaus und weiter
 var RINNEN=[[[800,1224],[848,1214],[884,1186],[908,1148],[950,1124],[1040,1112],[1123,1112],[1200,1120],[1276,1133],[1408,1132]],[[822,1230],[868,1210],[900,1176],[930,1140],[985,1122],[1070,1118],[1140,1119],[1188,1124]]];jeder(2,1,function(wi){var K=kurve(RINNEN[wi]);for(var i=1;i<K.length;i++){var dx=K[i][0]-K[i-1][0],dy=K[i][1]-K[i-1][1],m=Math.hypot(dx,dy)||1;for(var z=-1;z<2;z+=2){if(noise(i*.03+wi*9,z+5)<.3)continue;var X=K[i][0]-dy/m*9*z,Y=K[i][1]+dx/m*7*z;if(wegTief(X,Y)>2)teil(0,A_RINNE,X,Y,i,wi?0:1)}}});
 // Pfützen: wo gefahren und gelaufen wird und der Boden tief ist
 einmal(function(){[[1208,884,21,8],[838,1172,12,4],[1434,1206,11,4],[1090,1127,14,4],[1276,1124,10,3],[893,1206,8,3],[512,735,11,4],[600,1118,10,4],[1452,1098,8,3],[300,1016,9,3],[1262,470,8,3]].forEach(function(p,i){teil(2,A_PFUETZE,p[0],p[1],i*7+1,p[2],p[3])})});
 // Wiese: Steine, nur wo weder Weg noch Haus ist
 jeder(620,20,function(n){var x=8+hs(n*3.7+1)*(BREIT-16),y=8+hs(n*5.3+2)*(HOCH-16);if(!frei(x,y,7)||unterHaus(x,y,8)||markt(x,y)||!drinnen(x,y,12)&&drinnen(x,y,-MA.d-10))return;var r=hs(n*1.9);teil(2,A_STEIN,x,y,n,r<.62?0:r<.86?1:r<.955?2:3)});
 // Grün am Fuß der Häuser und der Mauer
 var ORT=L4.orte().slice();jeder(ORT.length,1,function(oi){var o=ORT[oi];if(o.flach||o.offen&&o.id!=='slave-market')return;var r=o.rect,fy=r.y+r.h;for(var x=r.x+3;x<r.x+r.w-2;x+=6){var s=x*3+oi,y=fy+3+hs(s)*3;if(hs(s*2)>.3&&frei(x,y,0))teil(2,A_BUSCH,x,y,s,5+hs(s*3)*6,6);}
   for(var y2=fy-34;y2<fy;y2+=8)if(hs(y2+oi)>.4&&frei(r.x+r.w+4,y2,0))teil(2,A_BUSCH,r.x+r.w+3+hs(y2)*4,y2,y2+oi,6+hs(y2*3)*5,6)});
 jeder(420,30,function(n){var u=hs(n*2.3),x,y;if(n<170){x=MA.x0+MA.d+u*(MA.x1-MA.x0-2*MA.d);y=MA.y0+MA.d+3+hs(n)*5}else if(n<290){x=MA.x0+(n&1?MA.d+3+hs(n)*5:MA.x1-MA.x0-MA.d-3-hs(n)*5);y=MA.y0+MA.d+u*(MA.y1-MA.y0-2*MA.d)}else{x=MA.x0+u*(MA.x1-MA.x0);y=MA.y1+4+hs(n)*5}if(frei(x,y,2)&&!unterHaus(x,y,0))teil(2,A_BUSCH,x,y,n*3,6+hs(n*7)*6,7)});
 // Vor jeder Tür liegt, was zum Haus gehört
 function streu(a,id,n,rx,ry,ox,oy,o){o=o||{};einmal(function(){var t=tuer(id);if(!t)return;for(var i=0;i<n;i++){var w=hs(i*2.9+a*7)*6.283,r=Math.sqrt(hs(i*4.7+a)),x=t.x+(ox||0)+Math.cos(w)*r*rx,y=t.y+(oy||0)+Math.sin(w)*r*ry;if(unterHaus(x,y,2)||o.weg&&wegTief(x,y)<2&&flTief(x,y)<2)continue;teil(2,a,x,y,i*5+a,o.a?o.a(i):0,o.b||0)}})}
 function entlang(von,nach,schritt,f){einmal(function(){var a=KN[von],b=KN[nach];if(!a||!b)return;var l=Math.hypot(b.x-a.x,b.y-a.y),ux=(b.x-a.x)/l,uy=(b.y-a.y)/l;for(var d=0,i=0;d<l;d+=schritt,i++)f(a.x+ux*d,a.y+uy*d,i,-uy,ux,d/l)})}
 streu(A_RUSS,'forge',46,150,30,6,20,{a:function(i){return 5+hs(i*3)*11|0}});streu(A_KOHLE,'forge',34,120,46,10,30);entlang('fy','n0',5,function(x,y,i,nx,ny,t){if(hs(i)>t)teil(2,A_RUSS,x+(hs(i*3)-.5)*30,y,i,4+hs(i)*5)});entlang('fy','hofn',9,function(x,y,i){if(hs(i*7)>.4)teil(2,A_KOHLE,x+(hs(i*3)-.5)*26,y,i)});
 streu(A_PFEIL,'bowyer',13,110,30,8,18,{a:function(i){return i%4?16:8}});streu(A_FEDER,'bowyer',12,90,26,0,16);entlang('n2','t-bowyer',16,function(x,y,i){teil(2,A_FEDER,x,y+(hs(i)-.5)*26,i)});
 streu(A_HALM,'ludus',150,150,20,0,14);entlang('lud_w2','lud_w',4,function(x,y,i,nx,ny,t){if(hs(i)>t*.9)teil(2,A_HALM,x,y+(hs(i*3)-.5)*30,i)});
 streu(A_KNOCHEN,'barracks',5,70,22,20,24,{weg:1});streu(A_SCHNIPSEL,'barracks',9,80,24,20,22,{weg:1});
 streu(A_BLATT,'medicus',12,60,16,-20,10);entlang('t-medicus','mw',7,function(x,y,i,nx,ny,t){if(hs(i*3)>.25+t*.4)teil(2,A_BLUT,x+(hs(i)-.5)*7,y+(hs(i*2)-.5)*7,i,1+hs(i*5)*3|0)});einmal(function(){teil(2,A_BINDE,396,1024,1);teil(2,A_BINDE,530,1022,4)});
 streu(A_BLATT,'hall-of-dead',26,80,20,34,22,{a:function(){return 1}});entlang('nw','nw2',4,schleif);entlang('nw3','nw2',4,schleif);function schleif(x,y,i,nx,ny){teil(2,A_SCHLEIF,x+nx*4,y+ny*4,i,0);teil(2,A_SCHLEIF,x-nx*4,y-ny*4,i,0)}
 streu(A_BESEN,'armoury',14,60,12,0,20,{weg:1});
 streu(A_KNOCHEN,'beastrium',4,60,14,20,18,{weg:1});entlang('t-beastrium','hofne',11,function(x,y,i){teil(2,A_FUSS,x+(i&1?5:-3),y+(i&1?5:-4),i,0,3)});entlang('t-beastrium','og',12,function(x,y,i){teil(2,A_FUSS,x+(i&1?5:-3),y+(i&1?6:-3),i,0,3)});
 streu(A_SPAN,'training-cellar',26,90,18,-20,10);streu(A_FUSS,'training-cellar',44,100,16,-30,10,{weg:1});streu(A_HALM,'training-cellar',16,60,14,0,12);
 streu(A_SCHNIPSEL,'slave-market',46,200,18,-20,6);entlang('t-slave-market','tsw2',3,function(x,y,i){teil(2,A_SCHLEIF,x,y+9,i,1)});
 streu(A_KORN,'warehouse',22,110,16,20,10);streu(A_SPAN,'warehouse',18,130,18,0,12);
 // Übungsplatz: Fußabdrücke in Reih und Glied, einer steht immer falsch
 einmal(function(){for(var r=0;r<5;r++)for(var i=0;i<8;i++){var x=688+i*21+(hs(i+r*9)-.5)*3,y=1034+r*21+(hs(i*3+r)-.5)*3;if(r===2&&i===5){x+=9;y+=7}if(uebung(x,y)>8){teil(2,A_FUSS,x,y,0,1,0);teil(2,A_FUSS,x+4,y+1,0,1,0)}}for(i=0;i<16;i++)teil(2,A_RISSFELD,680+hs(i*3)*160,1022+hs(i*5)*110,i)});
 einmal(function(){FUNDE.forEach(function(f,i){teil(2,A_FUND,f.x,f.y,i)})});
 [0,1,2].forEach(function(e){job(festmachen(e))});einmal(function(){puffer(512,STUECK)});einmal(function(){tg.putImageData(ti,0,0)});jeder(168,1,warm)})();
var jn=0;function vor(){if(jn<JOBS.length&&JOBS[jn]())jn++;if(jn>=JOBS.length){JOBS.length=0;jn=0;return true}return false}

// ── Schatten: harte Kante, gezackt; das Licht kommt von links oben ──
// [links, rechts, Fuß der Vorderwand] wie gemalt (GB1 bis GB12, KHH)
var HAUS=[[246,440,383],[543,984,368],[985,1214,364],[1222,1496,370],[70,450,662],[970,1238,600],[1293,1537,612],[1190,1536,830],[97,520,962],[985,1312,1098],[143,547,1268]];
function schatten(){var i,x,y,D=168,a,b,y0=PY,y1=PY+PH,x0=PX,x1=PX+PW;
 for(i=0;i<HAUS.length;i++){var r=HAUS[i],fy=r[2],re=r[1];if(fy+10<y0||fy-40>y1||r[0]>x1||re+24<x0)continue;
  for(x=Math.max(r[0]+2,x0-3)&~3;x<Math.min(re+4,x1);x+=4)dunkel(x,fy-2,4,7+(ih(x>>2,i)*3|0),D);
  for(y=Math.max(y0,fy-36);y<Math.min(y1,fy+4);y++){a=Math.min(15,(y-fy+36)*.8)+(ih(y>>1,i+9)*3|0);dunkel(re+(y>=fy-2?4:0),y,a|0,1,D)}}
 var wx=MA.x0+MA.d+(root.L4GEL?14:0),wy=MA.y0+MA.d;   // GL2: Innenseite der Westmauer ist 14 Punkte breiter
 if(y1>wy&&y0<wy+14)for(x=Math.max(wx,x0&~3);x<Math.min(MA.x1-MA.d,x1);x+=4)dunkel(x,wy,4,9+(ih(x>>2,77)*3|0),D);
 if(x0<wx+30)for(y=Math.max(wy+10,y0);y<Math.min(MA.y1-MA.d,y1);y++)dunkel(wx,y,((y-wy)%20<9?22:14)+(ih(y>>1,5)*2|0),1,D);
 if(y1>MA.y1&&y0<MA.y1+10)for(x=Math.max(MA.x0,x0&~3);x<Math.min(MA.x1,x1);x+=4)if(x<B.tor.x0||x>B.tor.x1)dunkel(x,MA.y1,4,5+(ih(x>>2,78)*3|0),D);
 var T=B.tor;if(y1>T.y0-6&&y0<T.y1-2)dunkel(764,T.y0-6,76,T.y1-T.y0+4,150)}

// ── Klassen je Punkt: 0–4 Wiese (hoch … trocken), 10 Sand, 11 Trampelpfad, 12 Matsch, 13 Fuge Hof, 14 Übungsplatz, 15 Fuge Schmiedehof, 16 kahle Stelle ──
var OBEN=2,UNTEN=14,SEIT=8,VAL=null,LX=-1,LY=-1e9,LH=0;
function klassen(){var r=klassenStueck();while(!r.next().done);}
function* klassenStueck(){var w=PW+2*SEIT,h=PH+OBEN+UNTEN,bx,by,X,Y,o,dx,dy;if(!KL||KL.length<w*h){KL=new Uint8Array(w*h);VAL=new Uint8Array(w*h);LY=-1e9}
 // das Stück darüber war eben dran: seine unteren Zeilen übernehmen, nur die neuen rechnen
 var ab=0;if(LX===PX&&LY===PY-PH&&LH===PH){ab=OBEN+UNTEN;KL.copyWithin(0,PH*w,(PH+ab)*w);VAL.copyWithin(0,PH*w,(PH+ab)*w)}LX=PX;LY=PY;LH=PH;
 for(by=ab;by<h;by+=2){if((by&7)===6)yield;Y=PY-OBEN+by;var n0=0,n1=0;for(bx=0;bx<w;bx+=2){X=PX-SEIT+bx;if(!(bx&2)||!bx){n0=noise(X*.0105+3,(Y&~3)*.0155+7);n1=noise(X*.043+11,(Y&~3)*.061+2)}
  var n2=noise(X*.13+31,Y*.17+17),kl=0,v=0,z=zelle(X<0?0:X,Y<0?0:Y),wg=WEG[z],fl=FL[z],d=-20,f=-20,n3=0;
  if(wg||fl){n3=noise(X*.31+5,Y*.37+9);if(fl)f=flTief(X,Y)+(n2-.5)*8+(n3-.5)*5;if(wg)d=wegTief(X,Y)+2.5+(n2-.5)*9+(n3-.5)*6;if(MV&&wg&&Y>1376&&X>770&&X<838)d+=7}
  if(f>0){kl=Y<HOFY0?15:Y>UEBY0?14:13;var g=WER[z];v=g>=200?g-200:0;if(kl===14)v=f>16?2:f>6?1:0;if(kl===14)v+=n1>.6?1:0;else v=v>26||kl===15&&v>18?(n2+n3*.4>.74?4:3):n2>.52?(v<13?2:0):1}
  else if(d>0){var s=SEG[(WER[z]>=200?0:WER[z]-1)]||SEG[0],re=d/(s.b*.5),la=last(s);
   if(s.u===3){kl=12;v=n2<.4?0:n2<.62?1:2}
   else if(s.tramp){if((n2-.5)*1.5+(n3-.5)*.7+(re-.42)*.9*(la+.7)>0){kl=11;v=re>.75?2:n3>.5?1:0}else{kl=0;v=3}}
   else if(la<.45&&re>.62&&n2>.58){kl=0;v=3}
   else{kl=10;var t=re*.75*(la+.25)+(n1-.5)*.85+(n2-.5)*.45+.18;v=t<.22?0:t<.56?1:t<.92?2:3}}
  if(!kl){if(d<=0||!v){t=n0*.56+n1*.28+n2*.18-(X<MA.x0||X>MA.x1||Y<MA.y0||Y>MA.y1-MA.d?.05:0);v=t<.37?0:t<.475?1:t<.585?2:t<.69?3:4;
    if(d<-3&&f<-3&&noise(X*.0235+70,Y*.034+20)+(n2-.5)*.16>.872&&X>MA.x0&&X<MA.x1&&Y<MA.y1){kl=16;v=n2>.5?1:0}}if(kl!==16)kl=v}
  o=by*w+bx;KL[o]=KL[o+1]=KL[o+w]=KL[o+w+1]=kl;VAL[o]=VAL[o+1]=VAL[o+w]=VAL[o+w+1]=v}}}
function wiese(k){return k<5}
var FARBE=[];(function(){FARBE[10]=SAND;FARBE[11]=ERDE;FARBE[12]=MATSCH;FARBE[13]=[FUGE[0],FUGE[1],GRUEN,hex('#b69a69'),hex('#c1a574')];FARBE[14]=[ERDE[2],SAND[0],SAND[1],SAND[2]];FARBE[15]=[FUGE[0],mal(FUGE[0],.9),GRUEN,hex('#9a8258'),hex('#a48c60')];FARBE[16]=[ERDE[1],ERDE[2]]})();
function farben(){var w=PW+2*SEIT,x,y,o,p,k,v,r,c,a;for(y=0;y<PH;y++){o=(y+OBEN)*w+SEIT;p=y*PW;var z=(Math.imul(PY+y+1,2654435761)^Math.imul(PX+7,40503))|1;
 for(x=0;x<PW;x++,o++,p++){z^=z<<13;z^=z>>>17;z^=z<<5;r=z>>>0;k=KL[o];
  if(k<5){v=k;if(r<1.6e8)v=v?v-1:0;else if(r>4.2e9)v=v<4?v+1:4;c=GRAS[v];a=KL[o+w];if(a>=10&&a!==16&&a!==11)c=SAUM}
  else{v=VAL[o];c=FARBE[k][v];a=KL[o-w];if(a<5&&k!==16&&k!==11){c=LIPPE}else if(KL[o-2*w]<5&&k!==16&&k!==11)c=LIPPE2;else if(k===10||k===14||k===16||v>2){if(r<7e7)c=SANDK;else if(r>4.24e9)c=SANDH}else if(r<1.3e8)c=mal(c,.9)}
  U[p]=c}}}
// Halme, Blumen und Klee je Kästchen 7 × 5
var BUCHT=[[.9,6,4],[.72,4,3],[.42,3,2],[.26,2,1],[.3,2,2]];
function halme(){var w=PW+2*SEIT,h=PH+OBEN+UNTEN,c0=Math.floor((PX-SEIT)/7),c1=Math.ceil((PX+PW+SEIT)/7),r0=Math.floor((PY-OBEN)/5),r1=Math.ceil((PY+PH+UNTEN)/5);
 for(var r=r0;r<=r1;r++)for(var c=c0;c<=c1;c++){var q=ih(c,r),x=c*7+(ih(c+911,r)*7|0),y=r*5+(ih(c,r+733)*5|0),ox=x-PX+SEIT,oy=y-PY+OBEN;if(ox<0||oy<0||ox>=w||oy>=h)continue;var k=KL[oy*w+ox];if(k>4)continue;
  if(q>.80&&oy>=0){var fb=noise(x*.019+50,y*.026+80);if(fb>.66&&q>.87){ART[A_BLUME](x,y,c*7+r,(noise(x*.0065+9,y*.0065+4)*9|0)&3);continue}if(k>1&&noise(x*.023+20,y*.03+61)>.7){ART[A_KLEE](x,y,c*3+r);continue}}
  var b=BUCHT[k];if(q>b[0])continue;var n=k<2?3+(q*5|0)%3:2,l=b[1]+(ih(c+77,r)*b[2]|0),lo=HALM[k],mi=HALM[k+1],ho=HALM[Math.min(6,k+2)];
  for(var j=0;j<n;j++){var hx=x+(j-(n>>1))*(k<2?2:3)+(ih(c*5+j,r)>.5?1:0),ll=l-(j&1)*(k<2?2:1),nei=ih(c+j*31,r+5)>.5?1:-1;for(var i=0;i<ll;i++)P(hx+(i>ll*.6?nei:0),y-i,1,1,i===0?lo:i>=ll-1?ho:mi)}}}

// Aufwärmen: kleine Ecken ins Leere malen, damit der erste sichtbare Streifen nicht auf langsamem Code läuft
function puffer(w,h){tc=L4._leinwand(w,h);tg=tc.getContext('2d');ti=tg.createImageData(w,h);U=new Uint32Array(ti.data.buffer)}
function warm(n){var u=U,w=PW,h=PH,i=n/7|0;PW=64;PH=8;U=new Uint32Array(512);PX=i%3===1?0:420+i*83%700;PY=380+i*16*7%640;if(n%7===0){LY=-1e9;klassen()}else if(n%7===1)farben();else if(n%7===2)teile(0);else if(n%7===3)teile(1);else if(n%7===4)halme();else if(n%7===5)teile(2);else schatten();U=u;PW=w;PH=h}
L4.stueck={'mv-boden':MARKTSTUECK};   // der Marktboden wird unverändert gemalt, nur in kleineren Stücken
// GB14: schritte = dasselbe wie male, mit Pausen dazwischen (kern.js nimmt es, wenn es da ist)
function* schritte(g,x,y,w,h){if(!tc||tc.width!==w||tc.height!==h)puffer(w,h);
 while(!vor());
 if(PW!==w)LY=-1e9;delete WEITER[x+'/'+(y&~63)];PX=x;PY=y;PW=w;PH=h;yield* klassenStueck();yield;farben();yield;teile(0);yield;teile(1);yield;halme();yield;teile(2);yield;schatten();tg.putImageData(ti,0,0);g.drawImage(tc,x,y)}
L4.bodenMaler({id:'gl1-boden',z:0,stueck:STUECK,vor:vor,schritte:schritte,male:function(g,x,y,w,h){var r=schritte(g,x,y,w,h);while(!r.next().done);}});
// Was GL2 (gelaende.js) in den Boden legt, dazu Steinkranz und Eimer aus boden.js (ohne GL2 auch dessen Bäume), kommt über den neuen Boden
var NUR={baum:1,oliv:1,zyp:1,kranz:1,zypschatten:1,eimer:1};
// in Häppchen: nach 1,5 ms hört ein Stück auf und macht beim nächsten Mal weiter (WEITER: Streifen → nächster Eintrag)
function aufFund(x,y){return FUNDE.some(function(f){return Math.abs(x-f.x)<f.r[0]+8&&Math.abs(y-f.y)<f.r[1]+8})}   // kein Busch auf einem Fund
var WEITER={},uhr=function(){return root.performance.now()};
L4.bodenMaler({id:'gl1-baeume',z:.5,male:function*(g,x,y,w,h){var r,A=B.dekoListe,k=x+'/'+y,t0=uhr();for(var i=WEITER[k]||0;i<A.length;i++){var q=A[i];if(!q.male&&!NUR[q.t]||(q.t==='busch'||q.t==='fels')&&aufFund(q.x,q.y)||q.y1<y||q.y0>y+h||q.x1<x||q.x0>x+w)continue;g.save();r=B.dekoMalen(g,q);if(r&&r.next)yield* r;g.restore();if(uhr()-t0>1.5){WEITER[k]=i+1;return false}}delete WEITER[k]}});
L4.entferne('sf1-boden');
root.L4GL={funde:FUNDE,platten:PLA,last:LAST,uebung:UEB,vor:vor,begangen:begangen};
})(typeof self!=='undefined'?self:this);
