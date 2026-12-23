// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, Schritt SF1): Boden, Wege, Hofplatz, Ringmauer, Tor zur Welt, Bäume, Steine, Bänke, Anschlagtafel.
// · Flaches wird in die Bodenkacheln gebacken (L4.bodenMaler 'sf1-boden', ersetzt 'platzhalter-boden'): Wiese aus Rauschen je Bildpunkt, Wege nach Regel 11
//   (krumm, wechselnde Breite, Untergründe Sand/ausgetretenes Gras/altes Pflaster/Bretter über Matsch/Trittsteine/Stufen am Hang, Fahrspuren, Pfützen,
//   Fußspuren, ausgefranste Grasränder), Hofplatz mit Pflaster, Schmiedehof mit alten Platten, Steinkranz des Olivenbaums, alles außerhalb der Mauer
//   (Bäume, Felsen, Büsche: dort läuft niemand). Wegform kommt aus einer kleinen Maske (400 × 400, einmal beim ersten Vorzeichnen gezeichnet und gelesen).
// · Hohes als wenige vorgezeichnete Bilder, sortiert nach der Fußlinie: Nordmauer (ein Bild), Seitenmauern (je 10 Stücke, damit Häuser an der Mauer richtig
//   liegen), Südmauer links und rechts (Außenseite, niedriger: 1,2 Figuren, damit Podest und Marktstand sichtbar bleiben), Tor zur Welt (Türme, Bogen, offene
//   Torflügel innen zerkratzt, außen frisch gestrichen, Fahnen ohne Tiere, Laternen, Schild), Olivenbaum, 3 Bänke, Anschlagtafel, 4 Zypressen innen.
// · Gehkarte: Wege und Plätze = 1, außerhalb der Mauer gesperrt (außer der Straße vor dem Tor), Seitenmauern innen 30 Punkte breiter gesperrt (keine Figur ragt
//   ins Mauerbild), Torflügel und Türme, Bänke, Tafel, Bäume gesperrt. Wegnetz (L4.wegnetz) aus denselben Linien wie die gemalten Wege, mit Trampelpfaden als Abkürzung.
// · Maße in Figurenhöhen (Regel 9, L4.MASS): Mauer 2,0 (Süd 1,2), Tortürme 2,5, Durchgang 1,2–1,9, Torflügel 1,35, Laternenflamme 1,3, Bank Sitz 0,25,
//   Tafel 1,25, Olivenbaum 3,6 (Krone ab 1,45), Zypresse 1,9.
// Notausschalter: ?sf1=0 (dann bleibt der Platzhalterboden aus SF0). Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var L4=root.L4;if(!L4||!L4.mauer)return;
var Q=root.location&&root.location.search||'';if(/[?&]sf1=0\b/.test(Q))return;
var K=1600/1254,k=function(v){return Math.round(v*K)};
var MASS=L4.MASS,MA=L4.mauer,GK=L4.gehkarte,ZE=GK.zelle,RAND=L4.RAND||16;
var HN=Math.round(MASS*2),HS=Math.round(MASS*1.2),D=MA.d;   // Mauerhöhe Nord/Seiten, Süd; Mauerdicke
var TOR={x0:k(600),x1:k(655)},TX=Math.round((TOR.x0+TOR.x1)/2);
var TORB={x0:700,x1:902,y0:MA.y1-D-11,y1:MA.y1+17,gx0:784,gx1:824};  // Torbau (Türme 700–766 und 836–902), Durchgang für Figuren 784–824

// ── Zufall ohne Speicher ──
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function ih(x,y){var n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
var NT=new Float32Array(4096);for(var ni=0;ni<4096;ni++)NT[ni]=ih(ni,977);
function noise(x,y){var xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);var x0=xi&63,y0=yi&63,x1=(x0+1)&63,y1=(y0+1)&63,
 a=NT[y0*64+x0],b=NT[y0*64+x1],c=NT[y1*64+x0],d=NT[y1*64+x1];return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
function drin(p,x,y){var c=false;for(var i=0,j=p.length-2;i<p.length;j=i,i+=2){var xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}

// ── Wege (Skizzenpunkte 1254 × 1254; 't:<ort>' = Tür des Orts) ──
var J={draussen:[627,1230],torweg:[627,1120],gk:[622,955],
 sw1:[560,940],sw2:[485,915],sw3:[470,858],mw:[452,795],hofsw:[440,735],
 se1:[690,940],se:[714,888],se2:[716,820],hofse:[712,770],
 tsw:[560,1008],tsw2:[478,1014],tsw3:[390,1018],slavew:[200,1016],
 tse:[700,1014],tse2:[800,1020],tse3:[1040,1020],eo:[1110,1010],e3:[1125,940],e2:[1130,885],e1b:[1150,790],e1:[1170,725],lud_e:[1140,695],wh2:[1000,890],
 hofw:[420,640],w1:[395,600],w2:[330,568],medw:[240,800],medw2:[150,806],
 nw0:[405,520],nw:[398,445],nw2:[372,375],nw3:[320,350],
 hof:[620,620],hofn:[600,465],n0:[578,425],fy:[590,392],fy2:[700,370],n1:[780,318],n2:[985,308],bowe:[1140,312],
 stand:[930,1016],hofne:[760,500],hofe1:[850,560],hofe:[880,640],bst:[830,492],og:[992,495],og2:[992,400],lud_w:[925,688],lud_w2:[1010,692],
 t1a:[420,372],t1b:[500,385],t2a:[420,850],t3a:[930,505],t4a:[785,930],t4b:[720,985]};
// Untergrund: 0 Sand, 1 ausgetretenes Gras (Trampelpfad), 2 altes Pflaster in Resten, 3 Bretter über Matsch, 4 Trittsteine, 5 Stufen am Hang
var WEGE=[
 {u:2,b:46,p:['draussen','torweg','t:gate','gk'],spur:1},
 {u:0,b:40,p:['gk','sw1','sw2','sw3','mw','hofsw']},
 {u:0,b:40,p:['gk','se1','se','se2','hofse']},
 {u:0,b:28,p:['t:gate','tsw','tsw2','tsw3','t:slave-market','slavew']},
 {u:0,b:28,p:['t:gate','tse','tse2',L4.MV?'stand':'t:market-stall','tse3','eo','e3','e2','e1b','e1','lud_e','t:ludus']},
 {u:0,b:34,p:['se','t:warehouse','wh2','e2'],spur:1},
 {u:0,b:34,p:['hofw','w1','w2','t:barracks']},
 {u:0,b:30,p:['mw','t:medicus','medw','medw2']},
 {u:0,b:32,p:['w1','nw0','nw','nw2']},
 {u:5,b:30,p:['nw2','nw3','t:hall-of-dead']},
 {u:0,b:36,p:['hofn','n0','fy','t:forge']},
 {u:2,b:34,p:['fy','fy2','n1','t:armoury','n2','t:bowyer','bowe']},
 {u:0,b:34,p:['hofne','bst','t:beastrium','og','t:training-cellar']},
 {u:0,b:24,p:['og','og2','n2']},
 {u:0,b:32,p:['hofe','lud_w','lud_w2','t:ludus']},
 // Trampelpfade (Abkürzungen über die Wiese, im Wegnetz kürzer als der Umweg)
 {u:1,b:16,p:['nw3','t1a','t1b','fy'],tramp:1},
 {u:4,b:16,p:['t:medicus','t2a','sw3'],tramp:1},
 {u:3,b:20,p:['hofe1','t3a','og'],tramp:1},
 {u:1,b:16,p:['t:warehouse','t4a','t4b','t:gate'],tramp:1}];
if(L4.MV){J.draussen=[630,(L4.H-14)/K];J.markt=[630,1248];WEGE[0].b=58;WEGE[0].p.splice(1,0,'markt');WEGE.push({u:0,b:22,p:['markt','t:market-stall']});WEGE.push({u:1,b:15,p:['stand','wh2'],tramp:1})}   // MV0: breitere Straße nach Süden, Anschluss des Stands vor dem Tor, Trampelpfad über den alten Standplatz
// Kanten über den gepflasterten Hofplatz (nicht gemalt, der Platz ist ganz begehbar)
var HOFKANTEN=[['hof','hofn'],['hof','hofw'],['hof','hofsw'],['hof','hofse'],['hof','hofe'],['hofn','hofne'],['hofne','hofe1'],['hofe1','hofe'],['hofw','hofsw'],['hofsw','hofse'],['hofse','hofe']];

function pkt(n){if(n.slice(0,2)==='t:'){var o=L4.ortVon(n.slice(2));return o&&o.tuer?{id:'t-'+o.id,x:o.tuer.x,y:o.tuer.y}:null}var j=J[n];return{id:n,x:k(j[0]),y:k(j[1])}}
var SEG=[],knotenMap={},kanten=[];
function knoten(p){if(!knotenMap[p.id])knotenMap[p.id]={id:p.id,x:p.x,y:p.y};return knotenMap[p.id]}
WEGE.forEach(function(w,wi){var ps=w.p.map(pkt).filter(Boolean);for(var i=0;i<ps.length;i++)knoten(ps[i]);
 for(var i2=1;i2<ps.length;i2++){var a=ps[i2-1],b=ps[i2],br=Math.round(w.b*(.82+.36*hash(wi*31+i2*7.3)));   // Breite wechselt je Stück
  if(/^t-|^gk$|^hof|^fy$/.test(b.id)||/^t-|^gk$|^hof|^fy$/.test(a.id))br=Math.round(br*1.18);   // an Türen und Kreuzungen breiter (dort ist viel los)
  SEG.push({ax:a.x,ay:a.y,bx:b.x,by:b.y,b:br,u:w.u,spur:w.spur,tramp:w.tramp,wi:wi});kanten.push([a.id,b.id,1])}});
HOFKANTEN.forEach(function(e){knoten(pkt(e[0]));knoten(pkt(e[1]));kanten.push([e[0],e[1],1])});
// Türen ohne Weg (falls spätere Schritte Orte ergänzen) an den nächsten Knoten hängen
L4.orte().forEach(function(o){if(o.flach||o.beweglich||!o.tuer||knotenMap['t-'+o.id])return;var best=null,bd=1e18;for(var id in knotenMap){var q=knotenMap[id],d=(q.x-o.tuer.x)*(q.x-o.tuer.x)+(q.y-o.tuer.y)*(q.y-o.tuer.y);if(d<bd){bd=d;best=q}}
 knoten({id:'t-'+o.id,x:o.tuer.x,y:o.tuer.y});if(best)kanten.push(['t-'+o.id,best.id,1])});
var KNOTEN=[];for(var kid in knotenMap)KNOTEN.push(knotenMap[kid]);

// Abstand zum nächsten Weg minus halbe Breite (für Deko, die nicht auf Wegen liegen soll)
function wegAbstand(x,y){var best=1e9;for(var i=0;i<SEG.length;i++){var s=SEG[i],dx=s.bx-s.ax,dy=s.by-s.ay,l=dx*dx+dy*dy,t=l?((x-s.ax)*dx+(y-s.ay)*dy)/l:0;t=t<0?0:t>1?1:t;
 var ex=s.ax+dx*t-x,ey=s.ay+dy*t-y,d=Math.sqrt(ex*ex+ey*ey)-s.b/2;if(d<best)best=d}return best}

// MV0 (MARKT_FAHRPLAN.md): Vor der Südmauer liegt der Markt (Bild und Boden in ludus/markt.js). Hier nur: Straße bis zum Südrand, Platz begehbar, Bäume nur am Rand, alter Standweg ohne Stand
var MV=!!L4.MV;
// ── Flächen ──
var HOF=L4.ortVon('courtyard').poly;
var SHOF=(function(){var f=L4.ortVon('forge'),h=f&&f.hof;return h?[h.x-6,h.y-4,h.x+h.w+8,h.y-2,h.x+h.w+4,h.y+h.h-10,h.x+h.w*.6,h.y+h.h+6,h.x+12,h.y+h.h+2,h.x-4,h.y+h.h*.5]:null})();
var BAUM={x:905,y:730,rx:96,ry:32};   // Olivenbaum im Steinkranz (Skizze 710/572)
var BAENKE=[[700,918],[1040,790],[835,955]],TAFEL={x:580,y:700},ZYPRESSEN=[[561,552,1.0,3],[580,572,.85,9],[1512,1004,.9,5],[1500,1100,1.0,13]];

// ── Gehkarte ──
var gd=GK.d,GW=GK.b,GH=GK.h;
function zelle(cx,cy,v,nurFrei){if(cx<0||cy<0||cx>=GW||cy>=GH)return;var i=cy*GW+cx;if(nurFrei&&gd[i]!==0)return;gd[i]=v}
function gehRect(x,y,w,h,v,nurFrei){for(var cy=Math.max(0,Math.floor(y/ZE));cy<=Math.min(GH-1,Math.floor((y+h)/ZE));cy++)for(var cx=Math.max(0,Math.floor(x/ZE));cx<=Math.min(GW-1,Math.floor((x+w)/ZE));cx++){
 var mx=cx*ZE+ZE/2,my=cy*ZE+ZE/2;if(mx>=x&&mx<x+w&&my>=y&&my<y+h)zelle(cx,cy,v,nurFrei)}}
function gehPoly(p,v,nurFrei){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
 for(var cy=Math.max(0,Math.floor(y0/ZE));cy<=Math.min(GH-1,Math.floor(y1/ZE));cy++)for(var cx=Math.max(0,Math.floor(x0/ZE));cx<=Math.min(GW-1,Math.floor(x1/ZE));cx++)if(drin(p,cx*ZE+ZE/2,cy*ZE+ZE/2))zelle(cx,cy,v,nurFrei)}
function ellPoly(cx,cy,rx,ry){var p=[];for(var i=0;i<20;i++){var a=i/20*Math.PI*2;p.push(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry)}return p}
// Wege und Plätze bevorzugt (nur, wo frei)
SEG.forEach(function(s){var r=Math.max(ZE/2,s.b/2-4),x0=Math.min(s.ax,s.bx)-r,x1=Math.max(s.ax,s.bx)+r,y0=Math.min(s.ay,s.by)-r,y1=Math.max(s.ay,s.by)+r,dx=s.bx-s.ax,dy=s.by-s.ay,l=dx*dx+dy*dy;
 for(var cy=Math.max(0,Math.floor(y0/ZE));cy<=Math.min(GH-1,Math.floor(y1/ZE));cy++)for(var cx=Math.max(0,Math.floor(x0/ZE));cx<=Math.min(GW-1,Math.floor(x1/ZE));cx++){
  var mx=cx*ZE+ZE/2,my=cy*ZE+ZE/2,t=l?((mx-s.ax)*dx+(my-s.ay)*dy)/l:0;t=t<0?0:t>1?1:t;var ex=s.ax+dx*t-mx,ey=s.ay+dy*t-my;if(ex*ex+ey*ey<=r*r)zelle(cx,cy,1,true)}});
gehPoly(HOF,1,true);if(SHOF)gehPoly(SHOF,1,true);
// außerhalb der Mauer gesperrt, außer der Straße vor dem Tor (läuft nach dem Tor-Bild noch einmal: der Kern gibt beim Ersetzen die Sperrfläche des Platzhalters frei)
function aussenSperren(){for(var cy=0;cy<GH;cy++)for(var cx=0;cx<GW;cx++){var mx=cx*ZE+ZE/2,my=cy*ZE+ZE/2;if(mx<MA.x0||mx>=MA.x1||my<MA.y0||my>=MA.y1){if(my>=MA.y1-D&&mx>=TORB.gx0&&mx<TORB.gx1)gd[cy*GW+cx]=1;else if(MV&&my>=TORB.y1+12&&my<L4.H-6&&mx>=24&&mx<L4.W-24)gd[cy*GW+cx]=0;else gd[cy*GW+cx]=2}}
gehRect(TORB.x0-8,TORB.y0-4,TORB.gx0-TORB.x0+8,TORB.y1-TORB.y0+8,2);gehRect(TORB.gx1,TORB.y0-4,TORB.x1-TORB.gx1+8,TORB.y1-TORB.y0+8,2);gehRect(TORB.gx0,TORB.y0-4,TORB.gx1-TORB.gx0,TORB.y1-TORB.y0+8,1)}
aussenSperren();
// Seitenmauern: innen 30 Punkte breiter gesperrt, damit keine Figur seitlich ins Mauerbild ragt
gehRect(MA.x0+D,MA.y0+D,30,MA.y1-MA.y0-2*D,2);gehRect(MA.x1-D-37,MA.y0+D,37,MA.y1-MA.y0-2*D,2);
// Steinkranz, Bänke, Tafel, Zypressen
gehPoly(ellPoly(BAUM.x,BAUM.y,BAUM.rx+6,BAUM.ry+6),2);
BAENKE.forEach(function(b){gehRect(b[0]-30-RAND,b[1]-14,60+2*RAND,18,2)});gehRect(TAFEL.x-26-RAND,TAFEL.y-12,52+2*RAND,16,2);
ZYPRESSEN.forEach(function(z){var hb=Math.ceil(13*z[2])+8+RAND;gehRect(z[0]-hb,z[1]-8,2*hb,12,2)});

L4.wegnetz({knoten:KNOTEN,kanten:kanten});

// ── Malhilfen (aus ludus.js 1.0 übernommen: leafTree, cypress, olive, board; Pixelstil, nur beim Vorzeichnen) ──
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function ell(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,Math.PI*2);g.fill()}
function disc(g,x,y,r,c){g.fillStyle=c;var ri=Math.round(r);for(var dy=-ri;dy<=ri;dy++){var w=Math.round(Math.sqrt(Math.max(0,r*r-dy*dy)));g.fillRect(Math.round(x)-w,Math.round(y)+dy,w*2+1,1)}}
// GB14: gleiche Farben wie vorher, nur schnell (Farbe einmal zerlegt, Hex aus einer Tabelle): beim Vorzeichnen war das rund die Hälfte der Rechenzeit
var HEXT=[],FARBZ={},FARBS=new Map();(function(){for(var i=0;i<256;i++)HEXT.push((i<16?'0':'')+i.toString(16))})();
function shade(hex,f){var c=FARBZ[hex];if(c===undefined)c=FARBZ[hex]=/^#[0-9a-f]{6}$/i.test(hex)?[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]:null;if(!c||!(f>=0))return shade0(hex,f);
 var r=Math.round(c[0]*f),g=Math.round(c[1]*f),b=Math.round(c[2]*f);var k,s;if(r>255)r=255;if(g>255)g=255;if(b>255)b=255;k=r<<16|g<<8|b;s=FARBS.get(k);if(s===undefined){if(FARBS.size>20000)FARBS.clear();FARBS.set(k,s='#'+HEXT[r]+HEXT[g]+HEXT[b])}return s}
function shade0(hex,f){return'#'+[1,3,5].map(function(i){return('0'+Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16)).slice(-2)}).join('')}
function soft(g,a,f){g.save();g.globalAlpha=a;f();g.restore()}
var GRUEN={dark:'#2f4a2c',mid:'#46663a',light:'#628548',hi:'#86a65a',trunk:'#5a4330',trunkHi:'#7a5c40'},OLIV={dark:'#3c4c37',mid:'#5b6e4f',light:'#7f9168',hi:'#a7b58a',trunk:'#6a5840',trunkHi:'#8d7858'};
function leafTree(g,x,y,s,seed,pal){pal=pal||GRUEN;var Rk=26*s,top=y-34*s,i;
 soft(g,.28,function(){ell(g,x+Rk*.45,y+2,Rk*1.05,Rk*.38,'#1f1a12')});
 R(g,x-3*s,y-26*s,6*s,26*s,pal.trunk);R(g,x-3*s,y-26*s,2*s,26*s,pal.trunkHi);R(g,x-6*s,y-3*s,4*s,3*s,pal.trunk);R(g,x+2*s,y-3*s,5*s,3*s,pal.trunk);
 var balls=[];for(i=0;i<13;i++){var a=hash(seed+i*3.1)*Math.PI*2,d=hash(seed+i*7.7)*.62;balls.push([x+Math.cos(a)*Rk*d,top+Math.sin(a)*Rk*d*.78,Rk*(.42+hash(seed+i*1.9)*.22)])}
 balls.sort(function(a,b){return a[1]-b[1]});
 balls.forEach(function(b){disc(g,b[0]+2*s,b[1]+3*s,b[2],pal.dark)});balls.forEach(function(b){disc(g,b[0],b[1],b[2]*.9,pal.mid)});balls.forEach(function(b){disc(g,b[0]-b[2]*.25,b[1]-b[2]*.3,b[2]*.55,pal.light)});
 for(i=0;i<70*s;i++){var a2=hash(seed+i*.37)*Math.PI*2,d2=Math.sqrt(hash(seed+i*.91)),px=x+Math.cos(a2)*Rk*d2*.8,py=top+Math.sin(a2)*Rk*d2*.62,lit=(px-x)+(py-top)<-Rk*.2;R(g,px,py,s>1.4?2:1,s>1.4?2:1,lit?pal.hi:hash(i+seed)>.5?pal.dark:shade(pal.mid,.85))}
 for(i=0;i<40;i++){var a3=i/40*Math.PI*2;if(hash(seed+i)>.45)R(g,x+Math.cos(a3)*Rk*.9,top+Math.sin(a3)*Rk*.72,2,2,Math.sin(a3)>.2?pal.dark:pal.mid)}}
function cypress(g,x,y,s,seed,ohneSchatten){var H=96*s,Wc=13*s;if(!ohneSchatten)soft(g,.28,function(){ell(g,x+Wc*1.4,y+1,Wc*1.8,Wc*.5,'#1f1a12')});R(g,x-2*s,y-8*s,4*s,8*s,'#5a4330');
 for(var i=0;i<H;i+=2){var t=i/H,w=Wc*Math.sin(Math.PI*Math.pow(t,.62))*(1-t*.15)+(hash(seed+i)-.5)*2.2*s,yy=y-6*s-i;R(g,x-w,yy,w*2,2,'#2a4430');R(g,x-w,yy,w*.9,2,'#3b5a3a');if(i%6<2)R(g,x-w*.7,yy,w*.35,1,'#56794a');if(hash(seed+i*1.3)>.7)R(g,x+w*.3,yy,2,2,'#1f3426')}
 R(g,x,y-6*s-H,1,4,'#2a4430')}
function brett(g,cx,y,w,h,text,size){var x=Math.round(cx-w/2);R(g,x+1,y+1,w,h,'#1d140c');R(g,x,y,w,h,'#4b3424');R(g,x+1,y+1,w-2,h-2,'#6d4c32');for(var i=0;y+4+i*5<y+h-2;i++)R(g,x+1,y+4+i*5,w-2,1,'#5c4029');R(g,x+1,y+1,w-2,1,'#8f6a48');
 R(g,x+2,y+2,1,1,'#c9b071');R(g,x+w-3,y+2,1,1,'#c9b071');g.font='bold '+size+'px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#24180e';g.fillText(text,cx+1,y+h/2+1,w-4);g.fillStyle='#f0dfb0';g.fillText(text,cx,y+h/2,w-4)}

// ── Deko (flach, in den Boden gebacken) ──
var DEKO=[];
function deko(t,x,y,r,o){o=o||{};o.t=t;o.x=x;o.y=y;o.x0=x-(o.rl||r);o.x1=x+(o.rr||r);o.y0=y-(o.hoch||r);o.y1=y+(o.tief||r);DEKO.push(o);return o}
function innen(x,y,m){m=m||0;return x>MA.x0+D+m&&x<MA.x1-D-m&&y>MA.y0+D+m&&y<MA.y1-D-m}
function unterHaus(x,y){var os=L4.orte();for(var i=0;i<os.length;i++){var o=os[i];if(o.flach||o.beweglich)continue;var r=o.rect;if(x>r.x-6&&x<r.x+r.w+6&&y>r.y-6&&y<r.y+r.h+8)return true}return false}
function aufPlatz(x,y){return drin(HOF,x,y)||(SHOF&&drin(SHOF,x,y))||Math.pow((x-BAUM.x)/(BAUM.rx+14),2)+Math.pow((y-BAUM.y)/(BAUM.ry+14),2)<1}
(function(){var n,x,y,i,s;
 // Schatten der Nord- und Westmauer, Torgang
 deko('schatten',(MA.x0+MA.x1)/2,MA.y0+D+7,0,{rl:(MA.x1-MA.x0)/2,rr:(MA.x1-MA.x0)/2,hoch:7,tief:8,w:'n'});
 deko('schatten',MA.x0+D+5,(MA.y0+MA.y1)/2,0,{rl:5,rr:6,hoch:(MA.y1-MA.y0)/2,tief:(MA.y1-MA.y0)/2,w:'w'});
 deko('torgang',TX,(TORB.y0+TORB.y1)/2,0,{rl:36,rr:36,hoch:30,tief:30});
 deko('kranz',BAUM.x,BAUM.y,BAUM.rx+6,{rr:BAUM.rx+46,hoch:BAUM.ry+8,tief:BAUM.ry+34});
 ZYPRESSEN.forEach(function(z){deko('zypschatten',z[0],z[1],30,{sk:z[2]})});
 deko('eimer',878,1392,10,{hoch:10,tief:6});   // Farbeimer vor dem frisch gestrichenen Tor
 // Wiese innen: Blumen, gelbe Büschel, Kiesel (nicht auf Wegen, Plätzen oder unter Häusern)
 for(n=0;n<900;n++){x=MA.x0+D+8+hash(n*3.7+1)*(MA.x1-MA.x0-2*D-16);y=MA.y0+D+8+hash(n*5.3+2)*(MA.y1-MA.y0-2*D-16);
  if(aufPlatz(x,y)||unterHaus(x,y)||wegAbstand(x,y)<6)continue;var r=hash(n*1.9);
  deko(r<.42?'busch':r<.75?'blumen':r<.9?'kiesel':'klee',x,y,r<.42?9:6,{s:n})}
 // Fußspuren auf Sandwegen, Unkraut an Wegrändern
 SEG.forEach(function(sg,si){if(sg.u===3||sg.u===4)return;var l=Math.hypot(sg.bx-sg.ax,sg.by-sg.ay),m=Math.floor(l/70);for(var j=0;j<m;j++){var t=hash(si*13+j*2.1),px=sg.ax+(sg.bx-sg.ax)*t,py=sg.ay+(sg.by-sg.ay)*t,o=(hash(si+j*7)-.5)*sg.b*.4;
  deko('spuren',px-o*(sg.by-sg.ay)/l,py+o*(sg.bx-sg.ax)/l,14,{a:Math.atan2(sg.by-sg.ay,sg.bx-sg.ax)+(hash(j+si)>.5?Math.PI:0),s:si*31+j})}});
 // Pfützen (fest, an ausgetretenen Stellen)
 [[950,694,14,6],[622,972,12,5],[1125,945,11,5],[855,882,9,4],[700,945,8,3],[1000,880,10,4]].forEach(function(p,j){x=k(p[0]);y=k(p[1]);deko('pfuetze',x,y,p[2]+2,{rx:p[2],ry:p[3],s:j})});
 // Bretter über Matsch, Trittsteine, Stufen am Hang: entlang der Wegstücke
 SEG.forEach(function(sg,si){if(sg.u<3)return;var l=Math.hypot(sg.bx-sg.ax,sg.by-sg.ay),ux=(sg.bx-sg.ax)/l,uy=(sg.by-sg.ay)/l,st=sg.u===3?7:sg.u===4?13:9;
  for(var d=st/2;d<l;d+=st){var px=sg.ax+ux*d,py=sg.ay+uy*d;if(aufPlatz(px,py))continue;deko(sg.u===3?'planke':sg.u===4?'tritt':'stufe',px,py,sg.b/2+4,{ux:ux,uy:uy,b:sg.b,s:si*97+Math.round(d)})}});
 // Außen: Bäume, Zypressen, Felsen, Büsche (dort läuft niemand; Bäume im Süden nur so hoch, dass sie die Mauer nicht berühren)
 var AUSSEN=[['baum',625,52,1.25,11],['baum',1065,38,1.1,17],['oliv',1500,58,1.2,23],['oliv',180,46,1.0,29],['zyp',447,98,.85,31],['zyp',470,104,.8,37],['zyp',1245,96,.9,41],['zyp',1275,104,.8,43],
  ['zyp',20,420,.75,47],['zyp',18,880,.8,53],['zyp',1584,300,.75,59],['zyp',1586,760,.8,61],['zyp',1582,1240,.7,67],['zyp',20,1250,.75,71],
  ['baum',90,1480,1.35,73],['oliv',260,1540,1.2,79],['baum',470,1500,1.0,83],['oliv',640,1560,.9,89],['baum',1000,1500,1.15,97],['oliv',1180,1555,1.3,101],['baum',1420,1490,1.4,103],['oliv',1560,1580,.9,107],['baum',330,1590,.9,109],['baum',1300,1600,1.0,113]];
 if(MV)AUSSEN=AUSSEN.filter(function(a){return a[2]<1400}).concat([['baum',24,1560,1.0,73],['oliv',16,1700,.9,79],['baum',40,2010,1.35,83],['oliv',128,2040,1.0,89],['baum',1584,1640,.95,97],['oliv',1588,1830,.9,101],['baum',1556,2020,1.4,103],['oliv',1456,2044,1.05,107],['baum',1370,2060,.9,109]]);
 AUSSEN.forEach(function(a){var s2=a[3];if(a[0]==='zyp')deko('zyp',a[1],a[2],16*s2,{hoch:110*s2,tief:6,s:a[4],sk:s2});else deko(a[0],a[1],a[2],30*s2+6,{hoch:80*s2,tief:12,s:a[4],sk:s2})});
 for(n=0;n<520;n++){x=hash(n*7.1+5)*1600;y=hash(n*2.9+8)*(MV?2048:1600);if(innen(x,y,-D-14))continue;if(Math.abs(x-TX)<44&&y>MA.y1-10)continue;if(MV&&y>1480&&y<1990&&x>36&&x<1566)continue;var r2=hash(n*4.3);
  deko(r2<.12?'fels':r2<.5?'busch':r2<.8?'blumen':'kiesel',x,y,r2<.12?14:9,{s:n+3000,aussen:1})}
 DEKO.sort(function(a,b){return a.y1-b.y1});   // Tieferes über Höherem (Bäume vor Felsen dahinter)
})();

// ── Maske (Wegform, Platzform, Fahrspuren) – einmal beim ersten Vorzeichnen ──
var MS=4,MW=Math.ceil(L4.W/MS),MH=Math.ceil(L4.H/MS),MSK=null;
function maske(){if(MSK)return MSK;var c=L4._leinwand(MW,MH),g=c.getContext('2d');
 function lesen(){var d=g.getImageData(0,0,MW,MH).data,a=new Uint8Array(MW*MH);for(var i=0;i<a.length;i++)a[i]=d[i*4];g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,MW,MH);return a}
 function los(){g.setTransform(1/MS,0,0,1/MS,0,0);g.lineCap='round';g.lineJoin='round'}
 function strich(sg,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(sg.ax,sg.ay);g.lineTo(sg.bx,sg.by);g.stroke()}
 function poly(p,c){g.fillStyle=c;g.beginPath();for(var i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](p[i],p[i+1]);g.closePath();g.fill()}
 var M={};
 los();g.globalCompositeOperation='lighter';[[16,.28],[7,.3],[0,.42]].forEach(function(z){SEG.forEach(function(sg){strich(sg,sg.b+z[0],'rgba(255,0,0,'+z[1]+')')})});M.weg=lesen();
 los();SEG.filter(function(s){return s.tramp}).concat(SEG.filter(function(s){return!s.tramp})).forEach(function(sg){strich(sg,sg.b+6,'rgb('+(sg.u*40+20)+',0,0)')});M.typ=lesen();
 los();g.globalCompositeOperation='lighter';[[10,.3],[4,.3],[0,.4]].forEach(function(z){g.strokeStyle='rgba(255,0,0,'+z[1]+')';g.lineWidth=z[0]||.1;poly(HOF,'rgba(255,0,0,'+z[1]+')');if(z[0]){g.beginPath();for(var i=0;i<HOF.length;i+=2)g[i?'lineTo':'moveTo'](HOF[i],HOF[i+1]);g.closePath();g.stroke()}});M.hof=lesen();
 if(SHOF){los();g.globalCompositeOperation='lighter';[[10,.3],[4,.3],[0,.4]].forEach(function(z){poly(SHOF,'rgba(255,0,0,'+z[1]+')');if(z[0]){g.strokeStyle='rgba(255,0,0,'+z[1]+')';g.lineWidth=z[0];g.beginPath();for(var i=0;i<SHOF.length;i+=2)g[i?'lineTo':'moveTo'](SHOF[i],SHOF[i+1]);g.closePath();g.stroke()}});M.shof=lesen()}else M.shof=new Uint8Array(MW*MH);
 los();SEG.forEach(function(sg){if(!sg.spur)return;var l=Math.hypot(sg.bx-sg.ax,sg.by-sg.ay),nx=-(sg.by-sg.ay)/l*9,ny=(sg.bx-sg.ax)/l*9;
  [1,-1].forEach(function(z){strich({ax:sg.ax+nx*z,ay:sg.ay+ny*z,bx:sg.bx+nx*z,by:sg.by+ny*z},3,'#ff0000')})});M.spur=lesen();
 var L=new Uint8Array(MW*MH);for(var yy=0;yy<MH;yy++)for(var xx=0;xx<MW;xx++){var z=0;for(var oy=-1;oy<=1&&!z;oy++)for(var ox=-1;ox<=1;ox++){var X=xx+ox,Y=yy+oy;if(X<0||Y<0||X>=MW||Y>=MH)continue;var j=Y*MW+X;if(M.weg[j]|M.hof[j]|M.shof[j]){z=1;break}}L[yy*MW+xx]=z?0:1}
 M.leer=L;MSK=M;return M}
function bil(a,x,y){var fx=x/MS-.5,fy=y/MS-.5,xi=Math.floor(fx),yi=Math.floor(fy),tx=fx-xi,ty=fy-yi;if(xi<0){xi=0;tx=0}if(yi<0){yi=0;ty=0}if(xi>=MW-1){xi=MW-2;tx=1}if(yi>=MH-1){yi=MH-2;ty=1}
 var i=yi*MW+xi,p=a[i],q=a[i+1],r=a[i+MW],s=a[i+MW+1];return(p+(q-p)*tx+(r-p)*ty+(p-q-r+s)*tx*ty)/255}
function nah(a,x,y){var xi=Math.min(MW-1,Math.max(0,Math.round(x/MS-.5))),yi=Math.min(MH-1,Math.max(0,Math.round(y/MS-.5)));return a[yi*MW+xi]}

// ── Farben ──
var GRAS=[[92,104,50],[108,121,57],[122,134,64],[136,146,72],[152,160,84]],TROCKEN=[158,146,88],ERDE=[172,142,94],
 SAND=[[201,166,107],[193,155,96],[210,178,122],[184,145,90]],RANDS=[168,132,82],
 PFL=[[200,180,138],[191,170,125],[181,160,114],[209,191,149],[171,150,106],[196,173,128]],FUGE=[128,111,80],
 PLATTE=[[178,166,140],[168,156,130],[188,176,150],[158,146,122],[172,158,128]],PFUGE=[112,100,80],MATSCH=[112,88,58];
var ZS=new Int32Array(64),tmpC=null,tmpG=null,tmpI=null,RUSS=(function(){var f=L4.ortVon('forge');return f?f.rect.y+f.rect.h+26:0})();   // Ruß vor der Esse

function px(d,o,c,f){d[o]=c[0]*f;d[o+1]=c[1]*f;d[o+2]=c[2]*f;d[o+3]=255}
// Kopfsteinpflaster je Bildpunkt: Reihen 7 hoch, Steine 8–14 breit, versetzt; Fugen, Licht oben, Schatten unten
var PZ={wy:-1,r:0,ly:0,off:0,bw:0,c:-1e9,t:0},PL={wy:-1,r:0,ly:0,off:0,bw:0,c:-1e9,t:0,z:0};   // Zeilen- und Steinwerte zwischengelagert
function pflaster(wx,wy,d,o,hell){var P=PZ;if(P.wy!==wy){P.wy=wy;P.r=Math.floor((wy+3)/7);P.ly=(wy+3)-P.r*7;P.off=Math.floor(ih(P.r,71)*13);P.bw=9+((ih(P.r,5)*5)|0);P.c=-1e9}
 var sx=wx+P.off,c=Math.floor(sx/P.bw),lx=sx-c*P.bw,ly=P.ly;if(c!==P.c){P.c=c;P.t=ih(P.r*31+c,13)}var t=P.t;
 if(lx===0||ly===0){px(d,o,FUGE,hell);return 1}if(t<.05){return 0}var col=PFL[(t*PFL.length)|0],f=hell*(ly===1?1.08:ly===6?.86:1)*(lx===1?1.04:lx===P.bw-1?.9:1);px(d,o,col,f);return 1}
function platten(wx,wy,d,o,hell){var P=PL;if(P.wy!==wy){P.wy=wy;P.r=Math.floor((wy+5)/12);P.ly=(wy+5)-P.r*12;P.off=Math.floor(ih(P.r,19)*23);P.bw=13+((ih(P.r,7)*9)|0);P.c=-1e9}
 var sx=wx+P.off,c=Math.floor(sx/P.bw),lx=sx-c*P.bw,ly=P.ly;if(c!==P.c){P.c=c;P.t=ih(P.r*17+c,29);P.z=ih(P.r*5+c,3);P.q=ih(P.r,c*3+1)}var t=P.t;
 if((lx===0&&P.z>.15)||(ly===0&&P.q>.1)){px(d,o,PFUGE,hell);return}var col=PLATTE[(t*PLATTE.length)|0],f=hell*(ly===1?1.06:ly===11?.9:1)*(t>.9&&(lx+ly)%5===0?.82:1);px(d,o,col,f)}

// ── Boden malen (Streifen 512 × 64 in Weltpunkten) ──
var BODEN=L4.bodenMaler({id:'sf1-boden',z:0,male:function(g,x,y,w,h){var M=maske();
 if(!tmpC||tmpC.width!==w||tmpC.height!==h){tmpC=L4._leinwand(w,h);tmpG=tmpC.getContext('2d');tmpI=tmpG.createImageData(w,h)}
 var d=tmpI.data,leer=M.leer,bx,by,dx,dy,RF=RUSS;for(by=0;by<h;by++)ZS[by]=(Math.imul(y+by+1,2654435761)^Math.imul(x+7,40503))|1;
 // teure Werte (Rauschen, Masken) je 2 × 2-Block, Fransen und Muster je Bildpunkt
 for(by=0;by<h;by+=2){var cy=y+by+1,mrow=Math.min(MH-1,(cy/MS)|0)*MW;for(bx=0;bx<w;bx+=2){var cx=x+bx+1,n1=noise(cx*.022,cy*.022),n2=noise(cx*.1+31,cy*.1+17),hf=0,sh=0,c=0,u=0,sp=0;
  if(!leer[mrow+Math.min(MW-1,(cx/MS)|0)]){hf=bil(M.hof,cx,cy);sh=bil(M.shof,cx,cy);c=bil(M.weg,cx,cy);if(c>.04){u=Math.round((nah(M.typ,cx,cy)-20)/40);if(u<0)u=0;sp=bil(M.spur,cx,cy)}}
  for(dy=0;dy<2;dy++){var wy=y+by+dy,o=((by+dy)*w+bx)*4,zr=ZS[by+dy];for(dx=0;dx<2;dx++,o+=4){var wx=x+bx+dx;zr^=zr<<13;zr^=zr>>>17;zr^=zr<<5;var hh=(zr>>>0)/4294967296,hell=(wx>=MA.x0&&wx<MA.x1&&wy>=MA.y0&&wy<MA.y1)?1:.88;
   if(hf>.05&&hf+(n2-.5)*.4+(hh-.5)*.1>.52){   // Hofplatz
    if(n1+(hh-.5)*.06>.7){px(d,o,SAND[hh<.5?0:1],hell*(.97+n1*.05)*(hh<.03?.85:1));continue}   // ausgetretene Sandflecken
    if(pflaster(wx,wy,d,o,hell*(.94+n1*.1))){if(hh<.012)px(d,o,GRAS[2],hell);continue}px(d,o,SAND[1],hell);continue}
   if(sh>.05&&sh+(n2-.5)*.45+(hh-.5)*.1>.55){if(n1+(hh-.5)*.06>.64){px(d,o,SAND[hh<.5?0:3],hell*.94);continue}platten(wx,wy,d,o,hell*(wy<RF?.84+(wy-RF+26)*.004:.98)*(.95+n2*.08));continue}   // Schmiedehof
   if(c>.04){var e=c+(n2-.5)*.42+(hh-.5)*.12,grenz=u===1||u===4?.62:.55;   // Wege
    if(e>grenz){var dunk=e<grenz+.08?.86:1;
     if(u===1||u===4){if(hh<.18+n2*.25){px(d,o,GRAS[1+((n1*2)|0)],hell);continue}px(d,o,ERDE,hell*(.9+n1*.15)*dunk);continue}
     if(u===3){px(d,o,MATSCH,hell*(.85+n2*.25));continue}
     if(u===2&&n1>.42&&e>grenz+.1&&pflaster(wx,wy,d,o,hell*.92)){if(hh<.02)px(d,o,GRAS[1],hell);continue}
     var s2=SAND[(n1*3.99)|0],f=hell*dunk*(.95+n2*.1);if(hh<.035)f*=.82;else if(hh>.985)f*=1.12;
     if(sp>.45&&n2>.28)f*=.86;if(u===5&&e>grenz+.05)s2=SAND[2];px(d,o,s2,f);continue}
    if(e>.3){var tt=(e-.3)/(grenz-.3);if(hh<tt*.85){px(d,o,hh<tt*.4?ERDE:TROCKEN,hell*(.92+n2*.12));continue}}}
   // Wiese
   var gi=n1*2.6+n2*1.5+(hh-.5)*.9;gi=gi<0?0:gi>4?4:gi|0;var gc=GRAS[gi],tf=((zr>>>7)&1023)/1024;
   if(tf<.06)gc=GRAS[0];else if(tf>.975)gc=GRAS[4];else if(n1>.62&&hh<.25)gc=TROCKEN;
   d[o]=gc[0]*hell;d[o+1]=gc[1]*hell;d[o+2]=gc[2]*hell;d[o+3]=255}ZS[by+dy]=zr}}}
 tmpG.putImageData(tmpI,0,0);g.drawImage(tmpC,x,y);
 // Deko im Streifen
 for(var i=0;i<DEKO.length;i++){var q=DEKO[i];if(q.y1<y||q.y0>y+h||q.x1<x||q.x0>x+w)continue;dekoMalen(g,q)}}});
L4.entferne('platzhalter-boden');

function dekoMalen(g,q){var x=q.x,y=q.y,s=q.s||0,i;if(q.male)return q.male(g,q);   // GL2 (gelaende.js): neue Bäume, Büsche, Felsen, Mauerinnenseite statt der alten Bilder
 switch(q.t){
 case'busch':var dk=q.aussen?.82:1;for(i=0;i<5;i++)disc(g,x+(hash(s+i)-.5)*9,y+(hash(s+i*2)-.5)*4+1,2.5+hash(s+i*3)*2,shade('#5d6b2e',dk));for(i=0;i<5;i++)disc(g,x+(hash(s+i)-.5)*9-1,y+(hash(s+i*2)-.5)*4,2+hash(s+i*3)*1.5,shade(hash(s+i*5)>.4?'#b4a83a':'#8f9a3c',dk));
  for(i=0;i<4;i++)R(g,x+(hash(s+i*9)-.5)*8,y-2+(hash(s+i*4)-.5)*4,1,1,'#e6d468');break;
 case'blumen':for(i=0;i<6;i++){var bx=x+(hash(s+i*1.7)-.5)*12,by=y+(hash(s+i*2.3)-.5)*6;R(g,bx,by+1,1,2,'#4f6a2c');R(g,bx,by,1,1,hash(s+i)>.6?'#efe7c8':hash(s+i)>.25?'#e2c64a':'#c75a4a')}break;
 case'klee':for(i=0;i<4;i++)R(g,x+(hash(s+i)-.5)*8,y+(hash(s+i*3)-.5)*4,2,1,'#5c7a34');break;
 case'kiesel':R(g,x,y+1,4,2,'#6e6652');R(g,x,y,4,2,'#a39c86');R(g,x,y,2,1,'#c9c2aa');if(hash(s)>.5){R(g,x+5,y+2,2,1,'#8f887a')}break;
 case'fels':ell(g,x+2,y+3,12,5,'#4b5133');ell(g,x,y,11,7,'#77735f');ell(g,x-2,y-2,8,5,'#9a9580');R(g,x-4,y-5,5,1,'#bdb8a2');ell(g,x+8,y+2,5,3,'#86826d');break;
 case'spuren':var ca=Math.cos(q.a),sa=Math.sin(q.a);for(i=0;i<3;i++){var d=i*9-9;soft(g,.45,function(){R(g,x+ca*d-sa*3,y+sa*d+ca*3,2,1,'#8a6a40');R(g,x+ca*(d+4)+sa*3,y+sa*(d+4)-ca*3,2,1,'#8a6a40')})}break;
 case'pfuetze':ell(g,x,y+1,q.rx+2,q.ry+1,'#7b5e3a');ell(g,x,y,q.rx,q.ry,'#5d6a6c');ell(g,x-q.rx*.25,y-q.ry*.3,q.rx*.55,q.ry*.45,'#7f9294');R(g,x-q.rx*.5,y-q.ry*.4,3,1,'#c4d2cc');break;
 case'planke':if(hash(s)<.07)break;var nx=-q.uy,ny=q.ux,L=q.b*.36+hash(s*3)*3,c=hash(s*1.3)>.5?'#86704e':'#76603f';g.lineCap='butt';g.strokeStyle='#4a3a26';g.lineWidth=5;g.beginPath();g.moveTo(x-nx*L,y-ny*L+1);g.lineTo(x+nx*L,y+ny*L+1);g.stroke();
  g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.moveTo(x-nx*L,y-ny*L);g.lineTo(x+nx*L,y+ny*L);g.stroke();R(g,x-nx*(L-2),y-ny*(L-2)-1,1,1,'#c9c2aa');R(g,x+nx*(L-2),y+ny*(L-2)-1,1,1,'#c9c2aa');break;
 case'tritt':var o2=(Math.round(s)%2?1:-1)*4;ell(g,x-q.uy*o2+1,y+q.ux*o2+1,6,4,'#5f5a48');ell(g,x-q.uy*o2,y+q.ux*o2,6,4,'#9b9682');R(g,x-q.uy*o2-3,y+q.ux*o2-2,4,1,'#c2bda6');break;
 case'stufe':var nx2=-q.uy,ny2=q.ux,L2=q.b*.48;g.lineCap='butt';g.strokeStyle='#7d725c';g.lineWidth=3;g.beginPath();g.moveTo(x-nx2*L2,y-ny2*L2+2);g.lineTo(x+nx2*L2,y+ny2*L2+2);g.stroke();
  g.strokeStyle=hash(s)>.15?'#b9ae92':'#a49a80';g.lineWidth=4;g.beginPath();g.moveTo(x-nx2*L2,y-ny2*L2-1);g.lineTo(x+nx2*L2,y+ny2*L2-1);g.stroke();break;
 case'schatten':soft(g,.22,function(){if(q.w==='n'){for(i=0;i<3;i++)R(g,MA.x0,MA.y0+D+i*4,MA.x1-MA.x0,4,'#1d1a10')}else R(g,MA.x0+D,MA.y0+D,5,MA.y1-MA.y0-2*D,'#1d1a10')});break;
 case'torgang':soft(g,.32,function(){R(g,TOR.x0,TORB.y0-6,TOR.x1-TOR.x0,TORB.y1-TORB.y0+4,'#1d1a10')});break;
 case'kranz':soft(g,.22,function(){ell(g,x+40,y+10,100,22,'#1f1a12')});ell(g,x+3,y+4,BAUM.rx+3,BAUM.ry+3,'#4e4936');ell(g,x,y,BAUM.rx,BAUM.ry,'#857e68');ell(g,x,y-2,BAUM.rx-9,BAUM.ry-7,'#6e5a3c');ell(g,x,y-2,BAUM.rx-14,BAUM.ry-10,'#7d6744');
  for(i=0;i<54;i++){var a=i/54*Math.PI*2,sx=x+Math.cos(a)*(BAUM.rx-4),sy=y+Math.sin(a)*(BAUM.ry-3),st=['#b8b19a','#a8a189','#c6c0a8','#9a937c'][(hash(i*3.3)*4)|0];R(g,sx-4,sy-3,9,6,'#5f5946');R(g,sx-4,sy-4,8,5,st);R(g,sx-3,sy-4,5,1,'#dcd6be')}
  for(i=0;i<26;i++){var fx=x+(hash(i*5.1)-.5)*(BAUM.rx*1.5),fy=y-2+(hash(i*2.7)-.5)*BAUM.ry;if(Math.pow((fx-x)/(BAUM.rx-16),2)+Math.pow((fy-y+2)/(BAUM.ry-11),2)>1)continue;R(g,fx,fy,2,2,['#d86a8c','#e9d36a','#f0e9d0','#6f8b44'][i%4])}break;
 case'eimer':R(g,x-5,y-8,10,9,'#5a3a22');R(g,x-4,y-8,8,2,'#b8402e');R(g,x-5,y-9,10,1,'#3a2616');R(g,x+5,y-5,2,6,'#b8402e');soft(g,.6,function(){R(g,x+3,y+1,8,2,'#b8402e')});break;
 case'zypschatten':soft(g,.28,function(){ell(g,x+13*q.sk*1.4,y+1,13*q.sk*1.8,13*q.sk*.5,'#1f1a12')});break;
 case'baum':leafTree(g,x,y,q.sk,q.s);break;
 case'oliv':leafTree(g,x,y,q.sk,q.s,OLIV);break;
 case'zyp':cypress(g,x,y,q.sk,q.s);break}}

// ── Mauer ──
var STEIN=['#c9bfa0','#bdb393','#b2a888','#d2c9aa','#a89e80','#c2b897'],MOERTEL='#7d7461';
function quader(g,x0,y0,w,h,seed,f,klein){R(g,x0,y0,w,h,shade(MOERTEL,f));var rh0=klein?6:9;
 for(var row=0,yy=y0;yy<y0+h;row++){var rh=rh0+Math.floor(hash(seed+row*5.3)*3);
  for(var xx=x0-Math.floor(hash(seed+row)*12),kk=0;xx<x0+w;kk++){var bw=(klein?9:13)+Math.floor(hash(seed+row*17+kk*3.1)*(klein?7:13)),t=hash(seed+row*7.7+kk*1.3),c=STEIN[(t*STEIN.length)|0];
   var a=Math.max(x0,xx+1),b=Math.min(x0+w,xx+bw),hh=Math.min(rh-1,y0+h-yy-1);
   if(b>a&&hh>0){if(t<.025)R(g,a,yy+1,b-a,hh,shade('#3f382b',f));else{R(g,a,yy+1,b-a,hh,shade(c,f));R(g,a,yy+1,b-a,1,shade(c,f*1.12));R(g,a,yy+hh,b-a,1,shade(c,f*.85));if(t>.93)R(g,a+2,yy+3,Math.min(5,b-a-3),1,shade('#6e6552',f))}}
   xx+=bw}yy+=rh}}
function efeu(g,x,y,lang,seed){for(var i=0;i<lang;i+=2){var w=4+Math.round(hash(seed+i)*6)-i*.12;if(w<1)break;R(g,x-w/2+(hash(seed+i*3)-.5)*4,y+i,w,2,hash(seed+i*5)>.5?'#4f6d34':'#3c5a2c');if(hash(seed+i*7)>.8)R(g,x+(hash(seed+i)-.5)*6,y+i,1,1,'#7f9b4c')}}
function zinne(g,x,yTop,b,tief,hoch,f){R(g,x,yTop,b,tief,shade('#d8cfb2',f));R(g,x,yTop+tief,b,hoch,shade('#a99f82',f));R(g,x,yTop+tief,b,1,shade('#c9bfa0',f));R(g,x+b-1,yTop,1,tief+hoch,shade('#8a8068',f))}
var ZH=12;   // Zinnenhöhe
// Nordmauer: Außenkante oben (Zinnen nach Norden), sichtbar die Innenseite
(function(){var x0=MA.x0,w=MA.x1-MA.x0,top=MA.y0-HN-ZH,fy=MA.y0+D;
 L4.bild({id:'sf1-mauer-nord',x:x0,y:top,w:w,h:fy-top,fy:fy,ebene:'sortiert',fuss:{x:x0,y:MA.y0,w:w,h:D},male:function(g){var oy=ZH;
  quader(g,0,oy,w,D,11,1.1,true);for(var zx=4;zx<w-10;zx+=22)zinne(g,zx,oy-ZH+0,12,5,ZH,1);
  quader(g,0,oy+D,w,HN,17,1);R(g,0,oy+D,w,2,'#5f5848');
  for(var i=0;i<9;i++){var ex=40+hash(i*9.1)*(w-80);efeu(g,ex,oy+D+2,28+hash(i*3)*40,i*13)}
  for(var j=0;j<14;j++){var rx=hash(j*4.4+2)*w,ry=oy+D+10+hash(j*2.2)*(HN-20);R(g,rx,ry,1,6,'#5f5848');R(g,rx+1,ry+5,1,5,'#5f5848')}
  R(g,0,oy+D+HN-3,w,3,'#5a5040')}})})();
// Seitenmauern: oben laufende Mauerkrone, nach Süden auf Südmauerhöhe abgestuft; 10 Stücke je Seite
function seitenHoehe(y){var a=MA.y1-D-100,b=MA.y1-D;return y<a?HN:y>=b?HS:Math.round(HN+(HS-HN)*(y-a)/(b-a))}
[['w',MA.x0],['o',MA.x1-D]].forEach(function(s){var y0=MA.y0+D,y1=MA.y1-D,n=10,st=Math.ceil((y1-y0)/n);
 for(var i=0;i<n;i++){(function(a,b,seite,x0,idx){var top=a-seitenHoehe(a)-ZH,unt=b;
  L4.bild({id:'sf1-mauer-'+seite+idx,x:x0,y:top,w:D,h:unt-top,fy:b,ebene:'sortiert',fuss:{x:x0,y:a,w:D,h:b-a},male:function(g){var vor=null;
   for(var wy=a;wy<b;wy++){var r=wy-seitenHoehe(wy)-top;if(vor!==null&&r>vor+1){quader(g,0,vor+1,D,r-vor-1,idx*7+wy,.86,true)}   // Stufe: Stirnfläche
    var t=hash(Math.floor(wy/7)*3.1+idx+(seite==='o'?50:0)),c=STEIN[(t*STEIN.length)|0];R(g,0,r,D,1,(wy%7===0)?shade(MOERTEL,1.1):shade(c,1.1));
    if((wy%7)!==0&&hash(wy*1.7+(seite==='o'?9:0))>.88)R(g,(hash(wy)*D)|0,r,5,1,shade(MOERTEL,1.1));vor=r}
   var zx=seite==='w'?0:D-8;for(var zy=a;zy<b;zy+=20){var zr=zy-seitenHoehe(zy)-top;zinne(g,zx,zr-ZH,8,6,ZH,1)}
   if(b>=MA.y1-D-2)quader(g,0,b-HS-top,D,HS,idx+90,.92,true)}})})(y0+i*st,Math.min(y1,y0+(i+1)*st),s[0],s[1],i)}});
// Südmauer links und rechts vom Torbau: Außenseite zum Betrachter, Zinnen vorn.
// SF9 (Wunsch Thomas 14.12.2026): Vor dem Sklavenmarkt ist die Südmauer eingestürzt (Ruine RU, nur 0,5 Figuren hoch, Bruchkanten zu beiden Seiten),
// damit Händler, Kandidaten und Gekaufte im Gang zwischen Podest und Mauer ganz sichtbar sind. Fußlinien-Regel unverändert: Die Mauer liegt weiter über allem,
// was nördlich davon steht, ist dort aber niedriger als jede Fußlinie im Gang (gesperrt ab RU.sperre). Notausschalter ?sf9=0 (volle Mauer wie SF1).
var RU=(function(){var aus=/[?&]sf9=0(&|$)/.test((root.location&&root.location.search)||'');
 return aus?null:{a:100,b:640,ub:30,h:Math.round(MASS*.5),sperre:MA.y1-D-Math.round(MASS*.5)-1}})();
function suedHoehe(x){if(!RU)return HS;var u=RU.ub,d=HS-RU.h;
 if(x<RU.a-u||x>=RU.b+u)return HS;
 if(x<RU.a){var k=Math.floor((RU.a-x)/(u/3));return RU.h+Math.round(d*[.22,.5,.78][Math.min(2,k)])}   // Bruchkante West: drei Stufen
 if(x>=RU.b){var k2=Math.floor((x-RU.b)/(u/3));return RU.h+Math.round(d*[.25,.55,.8][Math.min(2,k2)])}   // Bruchkante Ost
 for(var i=0;i<RU.luecken.length;i++){var l=RU.luecken[i];if(x>=l[0]&&x<l[0]+l[1])return RU.h-l[2]}   // ausgebrochene Steine in der Krone
 return RU.h}
if(RU){RU.luecken=[];for(var li=0,lx=RU.a+18;lx<RU.b-30;li++){lx+=26+Math.round(hash(li*3.3+5)*58);RU.luecken.push([lx,9+Math.round(hash(li*1.7)*10),hash(li*4.1)>.5?7:5])}}
[['links',MA.x0,TORB.x0],['rechts',TORB.x1,MA.x1]].forEach(function(s,si){var x0=s[1],w=s[2]-s[1],top=MA.y1-D-HS-ZH,fy=MA.y1,ruine=si===0&&RU;
 L4.bild({id:'sf1-mauer-sued-'+s[0],x:x0,y:top,w:w,h:fy-top,fy:fy,ebene:'sortiert',fuss:{x:x0,y:MA.y1-D,w:w,h:D},male:function(g0){var oy=ZH,g=g0,voll=null;
  if(ruine){voll=root.document.createElement('canvas');voll.width=w;voll.height=fy-top;g=voll.getContext('2d')}
  quader(g,0,oy,w,D,23+si,1.1,true);quader(g,0,oy+D,w,HS,29+si,1);
  for(var i=0;i<5;i++)efeu(g,30+hash(i*5.7+si)*(w-60),oy+D+2,18+hash(i+si)*26,i*7+si*50);
  for(var j=0;j<8;j++){var rx=hash(j*4.1+si)*w;R(g,rx,oy+D+HS-6-hash(j)*6,2,6+hash(j)*6,'#4f6a2c');R(g,rx+3,oy+D+HS-4,1,4,'#6f8b44')}   // Unkraut am Fuß
  R(g,0,oy+D+HS-2,w,2,'#5a5040');
  if(!ruine){for(var zx=si?6:4;zx<w-10;zx+=22)zinne(g,zx,oy+D-ZH-6,12,6,ZH,1);return}
  // Ruine: je Spalte das volle Mauerbild um (HS − Höhe) nach unten versetzt (Krone + oberer Teil der Stirn), Zinnen nur auf voller Höhe
  for(var x=0;x<w;x++){var hh=suedHoehe(x0+x),d=HS-hh;g0.drawImage(voll,x,0,1,oy+D+hh,x,d,1,oy+D+hh)}
  for(var zx2=4;zx2<w-10;zx2+=22){var ok=true;for(var q=zx2;q<zx2+12;q++)if(suedHoehe(x0+q)<HS)ok=false;if(ok)zinne(g0,zx2,oy+D-ZH-6,12,6,ZH,1)}
  var ry=function(x){return oy+HS-suedHoehe(x0+x)};   // Bildzeile der Ruinenkrone an Spalte x
  // Bruchkanten: dunkle Fugen und abgebrochene Quaderstümpfe an den Stufen
  for(var x2=1;x2<w;x2++){var a=ry(x2-1),b=ry(x2);if(a===b)continue;var hx=a<b?x2-1:x2,o=Math.min(a,b),dh=Math.abs(a-b);   // Stirnfläche der höheren Seite über der niedrigeren Krone
   R(g0,a<b?hx-1:hx,o,2,dh,'#a49a7c');R(g0,a<b?hx:hx+1,o,1,dh,'#8a8068');R(g0,a<b?x2:x2-1,o+dh,1,2,'#6a6150')}
  // Schutt auf der Krone und am Fuß außen, Unkraut in den Ritzen, ein Brettflicken mit Schild (schwarzer Humor, Regel 10)
  for(var k=0;k<46;k++){var sx=RU.a-x0-20+hash(k*7.3)*(RU.b-RU.a+40),c=STEIN[(hash(k*2.1)*STEIN.length)|0],sw=3+(hash(k*1.9)*6|0),sh=2+(hash(k*3.3)*3|0),cy=ry(sx|0)+2+hash(k*5.5)*(D-6);
   R(g0,sx,cy,sw,sh,shade(c,.95));R(g0,sx,cy,sw,1,shade(c,1.15));R(g0,sx,cy+sh,sw,1,'#6a6150')}
  for(var k2=0;k2<26;k2++){var ux=RU.a-x0+hash(k2*4.9)*(RU.b-RU.a);R(g0,ux,ry(ux|0)+D-3-(hash(k2)*4|0),1,3+(hash(k2)*4|0),k2%3?'#4f6a2c':'#6f8b44')}
  // Notreparatur: drei schief angenagelte Bretter über einem Loch in der Stirn, daneben Schild und Kreide
  var px=Math.round((RU.a+RU.b)/2-x0+60),py=ry(px)+D;R(g0,px+4,py+5,40,12,'#3a3328');
  [[0,4,50,0],[2,10,46,1],[-2,16,52,-1]].forEach(function(b3,bi){var bx=px+b3[0],by=py+b3[1];for(var q=0;q<b3[2];q++){var yy=by+Math.round(b3[3]*q/b3[2]*2);R(g0,bx+q,yy,1,5,bi===1?'#7a5a36':'#6d4c32');if(q%9===3)R(g0,bx+q,yy+1,1,1,'#5c4029')}
   R(g0,bx,by,b3[2],1,'#9a7a50');R(g0,bx+2,by+2,1,1,'#2a2a2a');R(g0,bx+b3[2]-3,by+2+b3[3],1,1,'#2a2a2a')});
  brett(g0,px+90,py+4,72,12,'Repairs Pending',7);
  R(g0,px+60,py+18,60,9,'#d6ccae');g0.font='bold 7px "AT3 Text",monospace';g0.textAlign='center';g0.textBaseline='top';g0.fillStyle='#3a3328';g0.fillText('since Lanista #3',px+90,py+19,58)}})});
// Gang hinter der Ruine: nur bis knapp vor die Ruinenkrone begehbar, sonst verdeckte sie die Füße
if(RU)GK.setze({x:RU.a-RU.ub-8,y:RU.sperre,w:RU.b-RU.a+2*RU.ub+16,h:MA.y1-D-RU.sperre},2);

// ── Tor zur Welt ──
L4.bild({id:'sf1-tor',ort:'gate',x:TORB.x0-8,y:TORB.y0-130-ZH-4,w:TORB.x1-TORB.x0+16,h:TORB.y1-(TORB.y0-130-ZH-4)+4,fy:TORB.y1,ebene:'sortiert',
 fuss:{x:TORB.x0,y:TORB.y0,w:TORB.x1-TORB.x0,h:TORB.y1-TORB.y0},male:function(g){var ox=TORB.x0-8,top=TORB.y0-130-ZH-4,Y=function(v){return v-top},X=function(v){return v-ox};
  var HT=130,HA=118,tief=TORB.y1-TORB.y0,fy=TORB.y1;
  // Bogenstück (zwischen den Türmen), etwas niedriger
  quader(g,X(TOR.x0),Y(TORB.y0-HA),TOR.x1-TOR.x0,tief,41,1.1,true);quader(g,X(TOR.x0),Y(fy-HA),TOR.x1-TOR.x0,HA,43,1);
  var mx=X(TX),fs=Y(fy-64),rr=(TOR.x1-TOR.x0)/2;
  for(var xx=TOR.x0;xx<TOR.x1;xx++){var dx=xx+.5-TX,bo=Math.sqrt(Math.max(0,rr*rr-dx*dx)),y0=Math.round(fs-bo);g.clearRect(X(xx),y0,1,Y(fy)-y0+2);
   R(g,X(xx),y0,1,6,'#3a3226');R(g,X(xx),y0-5,1,5,hash(Math.floor((xx-TOR.x0)/7))>.5?'#d6cdb0':'#bdb393')}   // Leibung dunkel, Bogensteine hell
  R(g,mx-4,fs-rr-8,9,9,'#d8cfb2');R(g,mx-4,fs-rr-8,9,1,'#ece4c8');R(g,mx-4,fs-rr,9,1,'#8a8068');   // Schlussstein
  // Türme
  [[TORB.x0,TOR.x0],[TOR.x1,TORB.x1]].forEach(function(t,ti){var w=t[1]-t[0];quader(g,X(t[0]),Y(TORB.y0-HT),w,tief,51+ti,1.12,true);quader(g,X(t[0]),Y(fy-HT),w,HT,57+ti,1);
   for(var zx=t[0]+3;zx<t[1]-8;zx+=17){zinne(g,X(zx),Y(TORB.y0-HT)-ZH,10,5,ZH,1.04);zinne(g,X(zx),Y(fy-HT)-ZH-4,10,6,ZH,1)}
   R(g,X(t[0]),Y(fy)-3,w,3,'#5a5040');efeu(g,X(ti?t[1]-10:t[0]+10),Y(fy-HT)+4,40+ti*14,77+ti)});
  // Torflügel nach außen offen, flach an den Türmen: innen zerkratzt, Kante frisch gestrichen
  [[TOR.x0-34,1],[TOR.x1,-1]].forEach(function(t,ti){var x=X(t[0]),y=Y(fy-70),w=34,h=70;R(g,x,y,w,h,'#5e4630');for(var i=0;i<w;i+=5)R(g,x+i,y,1,h,'#47331f');
   R(g,x,y+9,w,3,'#3b3b36');R(g,x,y+h-14,w,3,'#3b3b36');for(var n=0;n<5;n++)R(g,x+3+n*6,y+10,2,2,'#8a8a80');
   for(var gr=0;gr<4;gr++){var gx=x+5+hash(gr*3+ti)*(w-14),gy=y+18+hash(gr*7+ti)*(h-36);for(var s2=0;s2<4;s2++)for(var l=0;l<9;l++)R(g,gx+s2*2+l*.35,gy+l,1,1,'#a68a68')}   // Kratzspuren von innen
   var kx=t[1]>0?x:x+w-3;R(g,kx,y,3,h,'#c4452f');R(g,kx,y,3,1,'#e0705a');R(g,kx+1,y+h,1,3,'#c4452f');R(g,kx+(t[1]>0?1:0),y+h*.4,1,5,'#c4452f')});   // frische Farbe mit Tropfen
  // Fahnen ohne Tiere: gekreuzte Schwerter im Lorbeer
  [TORB.x0+33,TORB.x1-33].forEach(function(cx){var x=X(cx)-14,y=Y(fy-124),w=28,h=40;R(g,x-2,y-2,w+4,3,'#4b3424');R(g,x,y,w,h,'#a8342a');R(g,x,y,w,2,'#d6a442');R(g,x,y+h-2,w,2,'#d6a442');R(g,x+2,y,2,h,'#8e2a22');
   g.fillStyle='#a8342a';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w/2,y+h+8);g.lineTo(x+w,y+h);g.closePath();g.fill();
   var c=x+w/2,m=y+h/2;for(var i=-7;i<=7;i++){R(g,c+i,m+i,1,1,'#e8dcb0');R(g,c-i,m+i,1,1,'#e8dcb0')}R(g,c-9,m+6,4,1,'#6b4a2a');R(g,c+6,m+6,4,1,'#6b4a2a');
   for(var j=0;j<7;j++){R(g,c-11+j*.5,m-6+j*2,2,1,'#c9b04a');R(g,c+10-j*.5,m-6+j*2,2,1,'#c9b04a')}});
  // Laternen an den Außenkanten, Flamme auf 1,3 Figuren
  [TORB.x0+4,TORB.x1-4].forEach(function(cx,li){var x=X(cx),y=Y(fy-Math.round(MASS*1.3));R(g,x+(li?-6:0),y-12,6,2,'#2a2620');R(g,x-4,y-10,9,2,'#2a2620');R(g,x-4,y-8,9,13,'#2a2620');R(g,x-3,y-7,7,11,'#e8b44a');R(g,x-1,y-4,3,5,'#fff0b0');R(g,x-4,y+5,9,2,'#2a2620');
   soft(g,.25,function(){disc(g,x,y-2,11,'#f3c25a')})});
  // Schilder
  brett(g,mx,Y(fy-HA)+3,TOR.x1-TOR.x0+12,13,'GATE TO THE WORLD',8);
  g.save();g.translate(X(TOR.x1+33),Y(fy-78));g.rotate(-.06);brett(g,0,0,58,10,'EXIT AT YOUR OWN RISK',6);g.restore()}});
aussenSperren();

// ── Olivenbaum im Steinkranz: knorriger Stamm, Krone ab 1,45 Figuren ──
L4.bild({id:'sf1-olive',x:BAUM.x-104,y:BAUM.y-200,w:208,h:206,fy:BAUM.y,ebene:'sortiert',fuss:{x:BAUM.x-BAUM.rx,y:BAUM.y-BAUM.ry,w:2*BAUM.rx,h:2*BAUM.ry},male:function(g){var cx=104,gy=200,P=OLIV,i;
 for(i=0;i<8;i++){var w=14-i*.6;R(g,cx-w/2+Math.sin(i*.9)*4,gy-8-i*10,w,11,P.trunk);R(g,cx-w/2+Math.sin(i*.9)*4,gy-8-i*10,3,11,P.trunkHi);R(g,cx+w/2-3+Math.sin(i*.9)*4,gy-8-i*10,2,11,shade(P.trunk,.7))}
 R(g,cx-12,gy-10,9,8,P.trunk);R(g,cx+5,gy-9,10,7,P.trunk);R(g,cx-4,gy-60,4,10,shade(P.trunk,.6));   // Wurzeln, Astloch
 [[-1,1],[1,1],[-.6,.8],[.7,.9]].forEach(function(a,j){for(var t=0;t<16;t++)R(g,cx+a[0]*t*2.6,gy-80-t*1.6*a[1]-j*3,5,4,P.trunk)});
 var balls=[];for(i=0;i<22;i++){var an=hash(37+i*3.1)*Math.PI*2,d=Math.sqrt(hash(41+i*7.7));balls.push([cx+Math.cos(an)*66*d,gy-136+Math.sin(an)*28*d,18+hash(43+i*1.9)*10])}
 balls.sort(function(a,b){return a[1]-b[1]});balls.forEach(function(b){disc(g,b[0]+3,b[1]+4,b[2],P.dark)});balls.forEach(function(b){disc(g,b[0],b[1],b[2]*.9,P.mid)});balls.forEach(function(b){disc(g,b[0]-b[2]*.25,b[1]-b[2]*.3,b[2]*.55,P.light)});
 for(i=0;i<260;i++){var a2=hash(53+i*.37)*Math.PI*2,d2=Math.sqrt(hash(59+i*.91)),px=cx+Math.cos(a2)*80*d2,py=gy-138+Math.sin(a2)*44*d2;R(g,px,py,2,1,(px-cx)+(py-gy+138)<-20?P.hi:hash(i)>.5?P.dark:shade(P.mid,.85))}
 for(i=0;i<60;i++){var a3=i/60*Math.PI*2;if(hash(61+i)>.4)R(g,cx+Math.cos(a3)*84,gy-138+Math.sin(a3)*48,3,2,Math.sin(a3)>.2?P.dark:P.mid)}   // ausgefranster Kronenrand
 for(i=0;i<9;i++)R(g,cx-60+hash(71+i)*120,gy-150+hash(73+i)*40,2,2,'#2f3a24')}});   // Oliven

// ── Bänke (Sitz 0,25, Lehne 0,5 Figuren), Anschlagtafel (1,25) ──
BAENKE.forEach(function(b,bi){L4.bild({id:'sf1-bank-'+bi,x:b[0]-32,y:b[1]-30,w:64,h:34,fy:b[1],ebene:'sortiert',fuss:{x:b[0]-30,y:b[1]-10,w:60,h:10},male:function(g){var s=Math.round(MASS*.25),l=Math.round(MASS*.5),y=30;
 soft(g,.28,function(){R(g,6,y-2,58,5,'#1f1a12')});
 [4,56].forEach(function(x){R(g,x,y-l,4,l,'#4a3424');R(g,x,y-s,4,s,'#5b4430')});R(g,2,y-l,60,4,'#7a5c3a');R(g,2,y-l,60,1,'#9a7a54');R(g,2,y-l+7,60,3,'#6a5034');
 R(g,2,y-s-4,60,5,'#8a6a44');R(g,2,y-s-4,60,1,'#b08c5c');R(g,2,y-s,60,2,'#5b4430');
 if(bi===0){R(g,20,y-s-3,3,1,'#3a2616');R(g,24,y-s-3,3,1,'#3a2616');R(g,28,y-s-3,3,1,'#3a2616');R(g,32,y-s-4,1,3,'#3a2616')}   // eingeritzte Striche
 if(bi===1){R(g,44,y-s-4,10,2,'#5b4430');R(g,40,y-s+1,8,2,'#7a5c3a')}   // gebrochenes Brett, mit Latte geflickt
 }})});
L4.bild({id:'sf1-tafel',x:TAFEL.x-30,y:TAFEL.y-70,w:60,h:74,fy:TAFEL.y,ebene:'sortiert',fuss:{x:TAFEL.x-26,y:TAFEL.y-8,w:52,h:8},male:function(g){var y=70,H=Math.round(MASS*1.25);
 soft(g,.28,function(){R(g,10,y-2,50,5,'#1f1a12')});R(g,6,y-H,4,H,'#4a3424');R(g,50,y-H,4,H,'#4a3424');R(g,6,y-H,2,H,'#6a5034');
 R(g,2,y-H-4,56,5,'#6a4a2c');R(g,4,y-H-6,52,3,'#8a6a44');for(var i=0;i<52;i+=4)R(g,4+i,y-H-2+(hash(i)>.5?1:0),3,2,'#5b3d24');   // Dächlein, ausgefranst
 R(g,4,y-H+2,52,32,'#5b4330');R(g,5,y-H+3,50,30,'#7a5c3a');
 [[8,y-H+5,14,12,'#e8dcb8'],[24,y-H+6,12,16,'#d8ccaa'],[38,y-H+4,14,10,'#efe6cc'],[10,y-H+19,16,12,'#e2d6b4'],[38,y-H+17,13,14,'#d0c29e']].forEach(function(p,j){R(g,p[0]+1,p[1]+1,p[2],p[3],'#3a2a1a');R(g,p[0],p[1],p[2],p[3],p[4]);
  for(var l=2;l<p[3]-2;l+=2)R(g,p[0]+2,p[1]+l,p[2]-4-hash(j*9+l)*4,1,'#8a7a5c');R(g,p[0]+p[2]/2,p[1],1,1,'#b8402e')});
 R(g,26,y-H+9,8,1,'#b8402e');R(g,26,y-H+12,6,1,'#b8402e')}});   // rot durchgestrichen
ZYPRESSEN.forEach(function(z,zi){var s=z[2];L4.bild({id:'sf1-zypresse-'+zi,x:z[0]-24,y:z[1]-Math.ceil(110*s),w:48,h:Math.ceil(110*s)+6,fy:z[1],ebene:'sortiert',fuss:{x:z[0]-8,y:z[1]-6,w:16,h:6},
 male:function(g){cypress(g,24,Math.ceil(110*s),s,z[3],true)}})});

root.L4BODEN={hilfe:{noise:noise,ih:ih,shade:shade},ruine:RU,suedHoehe:suedHoehe,male:BODEN.male,dekoMalen:dekoMalen,dekoListe:DEKO,wege:WEGE,seg:SEG,knoten:KNOTEN,kanten:kanten,deko:DEKO.length,baum:BAUM,baenke:BAENKE,tafel:TAFEL,zypressen:ZYPRESSEN,tor:TORB,hoehen:{nord:HN,sued:HS,tor:130},wegAbstand:wegAbstand};
})(typeof self!=='undefined'?self:this);
