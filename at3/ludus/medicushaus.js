// WAS DIE DATEI TUT: Das neue Medicus-Haus (MEDICUS_FAHRPLAN.md, Schritt KHH): self.L4MEDHAUS. Eine alte Metzgerei, bei der nur das Schild gewechselt wurde: Holzschädel und mannsgroßer Hammer am Giebel.
// · Eine Zeichnung für außen und innen: INNEN malt den Raum (Bücher, Tresen, Treppe, Stuhl, Tür), VORN Dach, Giebel und Vorderwand mit echten Löchern für Schaufenster, Bogen und Fenster. Auf dem Spielfeld liegt
//   beides fertig übereinander in einem Bild, KH1 (Krankenhaus, Etage 0) ruft nur innen und leben. Alles in Weltpunkten des Spielfelds, innen/vorn/umfeld(g, x, y): x, y = Stelle, an die MASSE.x, MASSE.y kommt.
// · Bewegtes (TEILE): vorgezeichnete Streifen, deckend mit Raum dahinter und Wand davor, darum stimmt drunter und drüber von selbst; die Ruhelage steckt schon im festen Bild. Hammer, Kinnlade und Staub hängen
//   an einer Uhr (schlag), klopf() lässt ihn sofort schlagen (KH5). Weit herausgezoomt (unter FERN Weltmaßstab) bleiben nur Hammer, Rauch und Treppenlicht, die Kleinteile verlassen das Bild ganz.
// · Vorgezeichnet in Häppchen, höchstens 2 ms je Bild, erst wenn Boden und Häuser fertig sind; bis dahin steht ein einfaches Ersatzbild da. Nachts ist nur das Licht unten an.
// · Schilder und Aushänge sind nah antippbar und zeigen ihren Text in der Medicus-Karte (tippen.js), der Knopf darin bleibt derselbe. Texte sprache/medicushaus-en.json. Nichts im Spielstand.
// Notausschalter ?khh=0 (auch ?kh=0): altes Haus aus haeuser-west.js. Ohne markt.js (?mv=0) ebenso. Werkzeug tools/khh-haus.cjs.
(function(root){
'use strict';
var L4=root.L4,G0=root.L4MARKT,Z=G0&&G0.werk,D=root.document;if(!L4||!Z||!D||/[?&]khh?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,seil=Z.seil,zettel=Z.zettel,schatten=Z.schatten,shade=Z.shade,hs=Z.hs,O=Z.O,TAU=Math.PI*2;
var jetzt=function(){return root.performance.now()};
function pend(t){return Math.sin(t)}
function blatt(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').imageSmoothingEnabled=false;return c}
// Große Schrift: Kleinschrift 3 × 5 in ganzen Vielfachen, bleibt scharf
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}

// Schief, aber scharf: Spalten um ganze Punkte versetzt statt gedreht. male(g) malt ab 0, 0 mit 2 Punkten Rand
function schief(g,x,y,w,h,k,male){var c=blatt(w+6,h+6),q=c.getContext('2d'),i=0;q.translate(3,3);male(q);while(i<w+6){var d=Math.round((i-3-w/2)*k),j=i;while(j<w+6&&Math.round((j-3-w/2)*k)===d)j++;g.drawImage(c,i,0,j-i,h+6,x-3+i,y-3+d,j-i,h+6);i=j}c.width=0}
function kleinSchief(g,s,cx,y,c,mx,k){var x=Math.round(cx-kleinB(s)/2);for(var i=0;i<s.length;i++){var b=kleinB(s[i]);klein(g,s[i],x,y+Math.round((x+b/2-mx)*k),c,'left');x+=b+1}}      // Buchstabe für Buchstabe versetzt, keiner zerreißt

// ══════ Maße (Weltpunkte) ══════ Grundfläche x 95–515, Fußlinie 960, Türmitte 449 wie beim alten Haus
var MASSE={x:80,y:668,w:450,h:296,fy:960,raum:{x:106,y:864,w:398,h:92},empfang:{x:166,y:908,w:66,h:34},buecher:{x:108,y:868,w:46,h:66},treppe:{x:244,y:882,w:60,h:74},stuhl:{x:369,y:941},bank:{x:405,y:936,w:22,h:14},tuer:{x:428,y:887,w:42,h:73}};
var X=MASSE.x,Y=MASSE.y,W=MASSE.w,H=MASSE.h,FY=MASSE.fy,GX=200,GT=704,GB=858,GH=100;      // Giebel: Mitte, Spitze, Fuß, halbe Breite
var FEN={x:112,y:874,w:116,h:55},BOG={x:243,y:882,w:62,h:78,r:31},STF={x:324,y:878,w:80,h:51},TUER=MASSE.tuer;      // Schaufenster, Bogen, Fenster am Stuhl, Tür
function giebel(y){return GH*(y-GT)/(GB-GT)}
function first(x){return 779+Math.round(5*Math.sin(Math.PI*(x-225)/255))}

// ══════ Innenraum ══════ jede Funktion ein Häppchen
var BUCH=['#7c2f2a','#2f5561','#6d5a2a','#4a3560','#3d5a34','#8a5a2c','#23344e','#8c8064'];
function buchStehend(g,x,b,w,h,s){var c=BUCH[(hs(s)*8)|0];R(g,x-1,b-h-1,w+2,h+1,O);R(g,x,b-h,w,h,c);R(g,x,b-h,1,h,shade(c,1.4));if(w>2){R(g,x+w-1,b-h,1,h,shade(c,.65));R(g,x,b-h+2,w,1,'#c9a650');if(h>9)R(g,x,b-3,w,1,'#c9a650')}}
function buchLiegend(g,x,y,w,h,s){var c=BUCH[(hs(s)*8)|0];R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c);R(g,x,y,w,1,shade(c,1.45));R(g,x+w-2,y+1,2,Math.max(1,h-1),'#e4d6ac');if(h>3){R(g,x+3,y+1,1,h-1,'#c9a650');R(g,x+w-6,y+1,1,h-1,'#c9a650')}}
function glas(g,x,b,w,h,c,s){R(g,x-1,b-h-1,w+2,h+2,O);R(g,x,b-h,w,h,'#9fc4b8');R(g,x,b-h+3,w,h-3,c);R(g,x,b-h,1,h,'#e6f4ea');R(g,x+w-1,b-h+2,1,h-2,shade(c,.62));R(g,x-1,b-h-3,w+2,2,'#8a6236');R(g,x-1,b-h-3,w+2,1,'#c09258');
 if(s===1){oval(g,x+w/2,b-4,2,2,'#f3ead2');R(g,x+w/2,b-4,1,1,'#2a4a8a')}else if(s===2){R(g,x+2,b-6,2,5,'#e0b290');R(g,x+4,b-7,2,6,'#d3a07c');R(g,x+6,b-5,1,4,'#e0b290')}else if(s===3){for(var i=0;i<9;i++)R(g,x+1+(i*3)%(w-2),b-2-((i*2)%(h-6)),2,2,i&1?'#f6f0dc':'#d9cda8')}}
// Fliesen wie im Stuhlraum aus 1.0
function tafelwand(g,a,e){for(var y=a;y<e;y++)for(var x=0;x<11;x++){var xx=310+x*18-((y&1)?9:0),w=Math.min(17,504-xx),c=shade('#3b5047',.82+.34*hs(x*3.1+y*7.7));if(xx<310){w+=xx-310;xx=310}if(w<=0)continue;R(g,xx,869+y*5,w,4,c);R(g,xx,869+y*5,w,1,shade(c,1.22))}}
var INNEN=[
 function(g){var x,y;      // Decke und Rückwand links: vergilbte Streifentapete, die sich ablöst
  R(g,106,864,398,92,'#2a1e15');for(x=106;x<244;x++){var st=((x-106)/7|0)&1,c=st?'#6f7a52':'#808a5c';R(g,x,869,1,65,shade(c,.86+.1*Math.sin(x*.11)));}
  for(var i=0;i<34;i++){x=108+hs(i)*132;y=871+hs(i*3)*58;R(g,x,y,2+hs(i*7)*4,1,hs(i*5)>.5?'#5d6845':'#939c6a')}
  al(g,.5,function(){for(i=0;i<9;i++)oval(g,166+hs(i*9)*20,883+hs(i*4)*18,3+hs(i)*4,2,'#574a2c')});
  R(g,206,869,14,9,'#a89a78');R(g,206,869,14,1,'#5d4f34');for(i=0;i<14;i++)R(g,206+i,878-(i>>1),1,3,i&1?'#c4b68e':'#8b7f5e')},
 function(g){tafelwand(g,0,4)},function(g){tafelwand(g,4,8)},function(g){tafelwand(g,8,13)},
 function(g){var y;for(y=0;y<4;y++)R(g,310,872+y*17+hs(y)*5,194,1,'#25342e');[[334,884],[398,875],[412,902],[424,880],[489,896]].forEach(function(p,i){R(g,p[0],p[1],5,3,'#6d1a16');R(g,p[0]+1,p[1]+3,1,3+i,'#6d1a16')})},
 function(g){var x,y;      // Treppenhaus: Ziegel, Durchgang in der Rückwand
  for(y=0;y<14;y++)for(x=0;x<8;x++){var c=shade('#6a4a38',.7+.4*hs(x*5.1+y*2.3));R(g,242+x*9-((y&1)?4:0)+1,869+y*5,8,4,c)}
  for(y=0;y<8;y++){R(g,106,934+y*3,136,2,['#7a5532','#6e4b2b','#835d38'][y%3]);R(g,106,934+y*3,136,1,['#94693f','#87603a','#9d7246'][y%3]);R(g,106,936+y*3,136,1,'#3a2616');for(x=0;x<5;x++)R(g,108+hs(y*7+x)*130,934+y*3,1,2,'#3a2616')}
  R(g,106,932,136,3,'#4a3220');R(g,106,932,136,1,'#7d5834')},
 function(g){var x,y;      // Fliesenboden rechts mit Abfluss
  for(y=0;y<6;y++)for(x=0;x<17;x++){var h=[3,3,4,4,4,4][y],yy=934+[0,3,6,10,14,18][y],hell=(x+y)&1,xx=306+x*12-y*1.5,c=shade(hell?'#b7b299':'#5b6a62',.8+.25*hs(x*2.7+y*9));if(xx<306)xx=306;R(g,xx,yy,Math.min(12,504-xx),h,c);R(g,xx,yy,Math.min(12,504-xx),1,shade(c,1.15))}
  R(g,306,932,198,3,'#26332d');R(g,306,932,198,1,'#5c7268');al(g,.55,function(){oval(g,372,950,17,3,'#5a1712');oval(g,360,946,7,2,'#5a1712');R(g,388,948,12,1,'#5a1712')});oval(g,398,951,6,2,O);for(x=0;x<5;x++)R(g,394+x*2,950,1,3,'#8b8f86')},
 function(g){var i,r,x;      // Bücherwand bis unter die Decke, ein Stapel stützt den Balken
  R(g,107,868,28,66,O);R(g,108,868,26,66,'#3a2616');[[882,1],[896,2],[910,3],[922,4],[933,5]].forEach(function(b,k){R(g,108,b[0],26,2,'#8c6740');R(g,108,b[0],26,1,'#b18a58');x=109;while(x<131){var w=2+(hs(k*31+x)*3|0),h=7+(hs(k*17+x*3)*4|0);if(b[0]-h<869)h=b[0]-869;if(hs(k*7+x)>.9){x+=2;continue}buchStehend(g,x,b[0],Math.min(w,133-x),h,k*13+x);x+=w+1}});
  R(g,122,924,9,9,'#cbbf9a');R(g,123,926,7,1,'#7a2a1e');R(g,123,929,5,1,'#7a2a1e');      // noch eingeschweißt: How to Apologise to Widows
  linie(g,122,924,130,932,'#eef4ee',1)},
 function(g){      // Rückwand am Empfang: Diplome (eines ist eine Speisekarte), Schädelskizzen mit roten Fäden zur Walnuss
  [[153,882,13,10,'#e9dcb6'],[169,880,12,14,'#e2d4a4']].forEach(function(d,i){R(g,d[0]-1,d[1]-1,d[2]+2,d[3]+2,O);R(g,d[0],d[1],d[2],d[3],'#b08a3c');R(g,d[0]+1,d[1]+1,d[2]-2,d[3]-2,d[4]);for(var k=0;k<(d[3]-4)/2;k++)R(g,d[0]+3,d[1]+3+k*2,d[2]-6-(k&1)*2,1,'#7a6a4a');if(!i){linie(g,d[0]+1,d[1]+8,d[0]+11,d[1]+2,'#a8281e',1)}else R(g,d[0]+7,d[1]+10,2,2,'#a8281e')});
  [[154,898],[164,901],[175,898]].forEach(function(p,i){R(g,p[0],p[1],8,8,'#d8caa0');R(g,p[0],p[1],8,1,'#f3e8c6');oval(g,p[0]+3.5,p[1]+3.5,2,2,'#7a6a4a');R(g,p[0]+2,p[1]+3,1,1,'#d8caa0');R(g,p[0]+4,p[1]+3,1,1,'#d8caa0');linie(g,p[0]+4,p[1]+2,184,892,'#c8302a',1)});oval(g,185,892,2,2,'#6b4424');R(g,185,890,1,4,'#3a2212')},
 function(g){      // Preistafel hinter dem Tresen, Hakenstange der alten Metzgerei
  R(g,194,875,35,22,O);R(g,195,876,33,20,'#27332d');R(g,195,876,33,1,'#8a6236');klein(g,'SAW 5',197,878,'#f0ead8','left');klein(g,'SHARP 9',197,884,'#f0ead8','left');klein(g,'REFUND',197,890,'#b9b59f','left');R(g,196,892,25,1,'#e8503f');
  R(g,150,871,43,2,'#1d1a17');R(g,150,871,43,1,'#8a8f90')},
 function(g){var i,x;      // Tresen mit Kerben vom Beil, Glocke „Ring for Regret“, Trinkgeldglas voller Zähne, Gläser
  brett(g,164,908,70,5,'#a0713f',5);R(g,166,914,66,28,O);for(i=0;i<8;i++){R(g,167+i*8,914,7,27,['#6a3029','#74362d','#622b25'][i%3]);R(g,167+i*8,914,1,27,'#8f4a3c')}R(g,166,939,66,3,'#3a1a16');R(g,166,924,66,1,'#d9ab4c');for(i=0;i<7;i++)R(g,170+hs(i)*56,908,3,1,'#5a3a1e');al(g,.6,function(){R(g,206,909,12,2,'#5a1712');R(g,208,911,1,5,'#5a1712')});
  glas(g,167,908,9,11,'#6f9a6a',2);glas(g,216,908,11,10,'#c8d0b8',3);oval(g,204,906,3,2.4,O);R(g,202,904,5,3,'#d8a83c');R(g,202,904,2,1,'#fbe8a0');R(g,204,902,1,2,'#d8a83c')},
 function(g){treppeMalen(g,2)},
 function(g){var i;      // Lehrskelett aus Holz und Draht mit zu vielen Rippen, zwischen Treppe und Stuhl
  R(g,313,872,1,62,'#8a8f90');oval(g,313.5,878,4,4,O);oval(g,313.5,878,3,3,'#dccba0');R(g,312,878,1,1,O);R(g,315,878,1,1,O);R(g,312,881,4,1,'#8c7a50');R(g,313,883,1,30,'#cdb988');for(i=0;i<11;i++){R(g,309,884+i*2,9,1,i&1?'#cdb988':'#eadcb4');}R(g,310,908,7,3,'#dccba0');linie(g,309,885,307,903,'#cdb988',1);linie(g,318,885,320,903,'#cdb988',1);R(g,311,911,1,21,'#dccba0');R(g,316,911,1,21,'#dccba0');R(g,309,933,9,2,'#5d4028')},
 function(g){var i;      // Tafel „Patients / Cured“ wie in 1.0, Meißel nach Größe, Schädeltafel
  R(g,369,879,35,21,O);R(g,370,880,33,19,'#27332d');R(g,370,880,33,1,'#8a6236');klein(g,'PATIENTS',371,882,'#f0ead8','left');for(i=0;i<11;i++)R(g,372+i*2+(i>4?2:0)+(i>9?2:0),888,1,4,'#f0ead8');R(g,371,890,11,1,'#f0ead8');R(g,383,890,11,1,'#f0ead8');klein(g,'CURED',371,893,'#e0b040','left');R(g,394,895,5,1,'#e0b040');
  R(g,387,903,17,2,'#6b4a2c');R(g,387,903,17,1,'#a07a4a');for(i=0;i<5;i++){R(g,388+i*3,905,2,2+i,'#c04a34');R(g,388+i*3,907+i,2,3+i,'#aeb7b4');R(g,388+i*3,907+i,1,3+i,'#f2f8f2')}},
 function(g){R(g,350,941,44,7,O);R(g,351,942,42,5,'#8d8776');R(g,351,942,42,1,'#c9c2aa');stuhlMalen(g,369,941)},
 function(g){var i;      // Tür von innen: Kratzer in Kopfhöhe und tiefer. Uhr, die rückwärts läuft, Wartebank mit Kuhle
  R(g,425,884,48,72,O);for(i=0;i<6;i++){R(g,428+i*7,887,6,69,['#2f4a3e','#35523f','#2a4438'][i%3]);R(g,428+i*7,887,1,69,'#4a6a56')}[[433,908],[437,910],[441,907],[445,911],[452,930],[455,932],[458,929]].forEach(function(p){R(g,p[0],p[1],1,9,'#a9b89a')});R(g,428,899,42,2,'#1f1d1b');R(g,428,940,42,2,'#1f1d1b');R(g,431,922,4,5,'#c9a640');
  oval(g,416,882,7,7,O);oval(g,416,882,6,6,'#c9a640');oval(g,416,882,5,5,'#efe4c0');R(g,416,878,1,5,O);R(g,412,882,5,1,'#a8281e');klein(g,'21',413,884,'#8a7a5a','left');
  R(g,404,936,24,3,'#8c6740');R(g,404,936,24,1,'#b18a58');R(g,411,937,9,1,'#5a3f24');R(g,406,939,3,11,'#5d4028');R(g,423,939,3,11,'#5d4028');R(g,404,935,24,1,O);
  R(g,484,900,14,20,O);R(g,485,901,12,18,'#d8caa0');oval(g,491,907,4,4,'#8a7a52');for(i=0;i<6;i++)R(g,488+(i%3)*3,905+(i/3|0)*3,1,1,'#c8302a');R(g,489,912,5,3,'#8a7a52')},      // Schädeltafel mit den Stellen
 function(g){var i;      // Deckenbalken zuletzt, liegt vor allem
  R(g,106,864,398,5,'#4a2e1c');R(g,106,864,398,1,'#7a5232');R(g,106,868,398,1,O);for(i=0;i<16;i++)R(g,108+hs(i*3)*390,865+(i&1),6+hs(i)*12,1,'#35200f');R(g,104,864,2,96,'#35200f');R(g,504,864,2,96,'#35200f');R(g,104,956,140,4,'#4e483c');R(g,304,956,202,4,'#4e483c')}
];
// Treppe hinab: oben gefegt, mit jeder Stufe schmutziger, unten rotes Licht. l = Helligkeit 0 (aus) bis 5
function treppeMalen(g,l){var i,x,y=956,cx=274,rot=[0,.35,.6,.8,1,1.2][l];R(g,244,884,60,72,'#0d0806');
 for(i=0;i<60;i++){var d=Math.abs(i-29.5)/30,h=Math.round(30-30*Math.sqrt(1-d*d));R(g,244+i,883,1,h,'#4e362a');if(i%7===0)R(g,244+i,883,1,h,'#2e1d15')}
 if(l)for(i=0;i<26;i++){var v=1-i/26;R(g,cx-15-i*.1,908-i,31+i*.2,1,'rgb('+((165*v*rot+14)|0)+','+((44*v*v*rot+8)|0)+','+((18*v*rot+6)|0)+')')}
 for(i=0;i<10;i++){var w=29.5-i*1.62,ho=Math.max(3,8-i*.62),t=i/9,a=[168,150,116],b=[70,28,18],li=(l?1:.5)*(1-t*.45)+(l?rot*t*.55:0);y-=ho;var c='rgb('+[0,1,2].map(function(k){return Math.min(255,(a[k]+(b[k]-a[k])*t)*li)|0}).join(',')+')';
  R(g,cx-w,y,w*2,ho,c);al(g,.45,function(){R(g,cx-w,y+ho-2,w*2,2,'#0d0705')});al(g,.3,function(){R(g,cx-w,y,w*2,1,'#fff0cc')});
  for(x=0;x<i;x++){var q=hs(i*9+x)*(w*2-6);al(g,.6,function(){R(g,cx-w+q,y+1,2+hs(x+i)*4,1,x%3?'#3a1c10':'#6d1a16')})}
  R(g,244,y,30-w,ho,shade('#4a3428',.9-t*.5));R(g,cx+w,y,30-w,ho,shade('#4a3428',.75-t*.45))}
 linie(g,247,926,259,903,'#8c7448',1);linie(g,300,926,288,903,'#8c7448',1);R(g,246,922,2,22,'#6b4a2c');R(g,300,922,2,22,'#6b4a2c');
 al(g,.8,function(){R(g,266,934,3,2,'#6d1a16');R(g,268,937,2,1,'#6d1a16');R(g,281,922,3,2,'#6d1a16')});
 if(!l)al(g,.55,function(){R(g,244,883,60,73,'#050302')})}
// Der Stuhl von der Seite (Holz, rotes Kopfpolster mit Eisenkappen und Riemen wie in 1.0), x = Mitte, b = Boden
function stuhlMalen(g,x,b){var i;schatten(g,x+1,b,20,3,.5);
 R(g,x-16,b-59,10,46,O);R(g,x-15,b-58,8,45,'#8a5832');R(g,x-15,b-58,2,45,'#b87e4c');R(g,x-10,b-58,1,45,'#5a3519');R(g,x-8,b-56,1,43,'#6b4022');      // Lehne
 R(g,x-9,b-62,12,14,O);R(g,x-8,b-61,10,12,'#a8322c');R(g,x-8,b-61,10,2,'#d85c4c');R(g,x-8,b-51,10,2,'#6d1c1a');R(g,x-5,b-56,4,2,'#5a1614');R(g,x-17,b-61,8,3,O);R(g,x-16,b-61,7,2,'#a9b4b6');R(g,x-17,b-51,9,3,O);R(g,x-16,b-51,8,2,'#8b979b');
 R(g,x-6,b-46,3,13,'#c9b48a');R(g,x-5,b-46,1,13,'#8c7448');R(g,x-6,b-39,4,3,'#c9a640');      // Riemen, wartet
 R(g,x-6,b-32,22,5,O);R(g,x-5,b-31,20,3,'#a06a3c');R(g,x-5,b-31,20,1,'#cf9558');R(g,x+11,b-28,5,11,O);R(g,x+12,b-28,3,10,'#8a5832');      // Armlehne mit Handfessel
 R(g,x+4,b-34,5,9,O);R(g,x+5,b-34,3,8,'#6b3a24');R(g,x+5,b-31,3,2,'#e0b84a');
 R(g,x-16,b-19,35,7,O);R(g,x-15,b-18,33,5,'#9a6538');R(g,x-15,b-18,33,1,'#cf9558');al(g,.85,function(){R(g,x-3,b-18,11,2,'#6d1a16');R(g,x+4,b-16,2,6,'#6d1a16')});      // Sitz
 R(g,x-13,b-13,5,13,O);R(g,x-12,b-13,3,12,'#7a4c2a');R(g,x+12,b-13,5,13,O);R(g,x+13,b-13,3,12,'#7a4c2a');R(g,x+17,b-4,7,4,O);R(g,x+17,b-4,6,2,'#8b979b');
 for(i=0;i<6;i++)R(g,x-13,b-45+i*4,3,1,'#3e2210');      // Kerben je Patient
 R(g,x-4,b-9,10,9,O);R(g,x-3,b-8,8,8,'#7d898c');R(g,x-3,b-8,2,8,'#b9c4c4');R(g,x-3,b-8,8,1,'#6d1a16')}
// Hackbeil des Vorbesitzers, steckt im First
function hackbeil(g,x,y){R(g,x-1,y-24,24,17,O);R(g,x,y-23,22,15,'#aab4b4');R(g,x,y-23,22,2,'#e6eeec');R(g,x,y-12,22,4,'#7d888a');oval(g,x+4,y-19,1,1,O);R(g,x+21,y-22,19,7,O);R(g,x+22,y-21,17,5,'#8a5832');R(g,x+22,y-21,17,1,'#c08850');R(g,x+26,y-19,1,1,'#d8c070');R(g,x+34,y-19,1,1,'#d8c070');R(g,x+2,y-10,18,2,'#7a2018');R(g,x-3,y-8,28,3,'#1c0a08')}

// ══════ Vorderseite ══════ gezeichnet auf ein eigenes Blatt, die Löcher werden danach ausgestanzt
var PUTZ='#e0bd86',BALK='#53301c',DACH='#8b3329';
// Ortgang: steile Ziegelkante links oder rechts
function ortgang(g,s){for(var i=0;i<27;i++){var y=GT-2+i*6.2,b=giebel(y)+4,x=GX+s*b;R(g,x-5,y-1,11,9,'#35120e');var c=shade(DACH,(s<0?1.25:.92)*(.86+.26*hs(i*3+s)));if(hs(i*5.3+s*2)<.05)c='#1c110b';R(g,x-4,y,9,6,c);R(g,x-4,y,9,1,shade(c,1.4));R(g,x+s*5,y+2,2+hs(i*7+s)*2,4,shade(c,.7))}}
function giebelKorn(g,a,e){for(var i=a;i<e;i++){var y=GT+14+Math.sqrt(hs(i*1.3))*(GB-GT-16);var b=giebel(y)-6,k=hs(i*4.1);R(g,GX-b+hs(i*2.7)*(2*b-4),y,1+k*4,1,k>.6?shade(PUTZ,1.1):shade(PUTZ,k>.25?.9:.8))}}
function balken(g,x,y,w,h,s){brett(g,x,y,w,h,BALK,s,{ohneNagel:1})}
function schraeg(g,x0,y0,x1,y1,d){linie(g,x0,y0,x1,y1,O,d+2);linie(g,x0+1,y0+1,x1+1,y1+1,BALK,d);linie(g,x0+1,y0+1,x1+1,y1+1,'#7a4c2e',1)}
function putz(g,x,y,w,h,s,c){c=c||PUTZ;var i;R(g,x,y,w,h,c);for(i=0;i<w*h/26;i++){var k=hs(s+i*1.7);R(g,x+hs(s+i)*(w-4),y+hs(s+i*3.3)*(h-2),1+k*5,1,k>.6?shade(c,1.09):k>.25?shade(c,.92):shade(c,.82))}}
function putzTeil(x){return function(g){putz(g,x,858,26,102,11+x);al(g,.4,function(){for(var i=0;i<26;i+=2)R(g,x+i,858,2,5+hs(i+x)*3,'#3a2414')})}}
function fliesen(g,x,y,w,h,s){R(g,x-1,y-1,w+2,h+2,shade(PUTZ,.62));R(g,x,y,w,h,'#7a7a6a');for(var r=0;r*6<h;r++)for(var c=0;c*8<w+8;c++){var xx=x+c*8-(r&1)*4,ww=7;if(xx<x){ww-=x-xx;xx=x}ww=Math.min(ww,x+w-xx);if(ww<=0||hs(s+r*9+c)>.93)continue;var f=hs(s+c*3+r)>.86?'#a83a30':'#ece8d6';R(g,xx,y+r*6,ww,Math.min(5,h-r*6),shade(f,.88+.14*hs(s+r+c*7)));R(g,xx,y+r*6,ww,1,'#fffbea')}}
function ziegel(g,x,y,s,c){var k=hs(s),f=shade(c,.8+.34*k);R(g,x,y,9,8,shade(c,.38));R(g,x,y,8,7,f);R(g,x+1,y,6,1,shade(f,1.35));R(g,x,y+6,8,1,shade(f,.72));if(k>.93)R(g,x+2,y+2,4,3,'#73834a')}
function fassboden(g,x,y,r,s){oval(g,x,y,r+1,r+1,O);oval(g,x,y,r,r,'#9a7040');for(var i=-r;i<r;i+=4)R(g,x-Math.sqrt(r*r-i*i)+1,y+i,2*Math.sqrt(r*r-i*i)-1,1,'#5a3c20');oval(g,x-r*.3,y-r*.4,r*.35,1,'#c39458');R(g,x-r+2,y-1,1,2,'#c9cfcc');R(g,x+r-2,y,1,2,'#c9cfcc')}
function dachReihen(a,b){return function(g){for(var r=a;r<b;r++){var y=778+r*6,v=(y-778)/80,xr=482+v*36;for(var x=222+(r&1)*4;x<xr-3+hs(r*3)*4;x+=8){if(y<first(x)-3)continue;var s=r*71+x;if(hs(s*1.3)<.018){R(g,x,y,8,7,'#1c110b');R(g,x+1,y+5,6,1,'#4a3020');continue}ziegel(g,x,y,s,shade(DACH,1.08-.3*(x-222)/300))}}}}
var VORN=[
 function(g){for(var x=222;x<484;x++)R(g,x,first(x),1,82,'#4a1a14');for(var i=0;i<82;i++)R(g,470,778+i,10+i*.45,1,'#4a1a14')},
 dachReihen(0,1),dachReihen(1,2),dachReihen(2,3),dachReihen(3,4),dachReihen(4,5),dachReihen(5,6),dachReihen(6,7),dachReihen(7,8),dachReihen(8,9),dachReihen(9,10),dachReihen(10,11),dachReihen(11,12),dachReihen(12,13),dachReihen(13,14),
 function(g){var x,i;      // Firstziegel, Flicken: Fassböden und Sargbretter mit halben Namen, ausgefranste Traufe
  for(x=226;x<484;x+=7){var y=first(x)-3-(hs(x)>.8?1:0);if(hs(x*7)<.06)continue;R(g,x,y,8,6,O);R(g,x+1,y+1,6,4,shade(DACH,1.1));R(g,x+1,y+1,6,1,shade(DACH,1.55))}
  for(x=300;x<516;x+=8){var l=2+(hs(x*1.9)*4|0);if(hs(x*2.3)<.08)continue;R(g,x,858,8,l+1,'#35120e');R(g,x,858,7,l,shade(DACH,.72))}
  fassboden(g,417,828,11,1);fassboden(g,318,806,8,2);fassboden(g,484,842,7,3);
  schief(g,441,826,52,9,-.1,function(g){brett(g,0,0,52,9,'#a08a62',41)});kleinSchief(g,'HERE LIES GA',467,828,'#2a1a0e',467,-.1);schief(g,398,845,36,8,.08,function(g){brett(g,0,0,36,8,'#8d7a58',43)});kleinSchief(g,'IUS R.I.P',416,847,'#2a1a0e',416,.08);
  hackbeil(g,300,792);
  al(g,.28,function(){for(i=0;i<20;i++)R(g,300+hs(i)*190,790+hs(i*3)*60,3+hs(i*5)*8,1,'#c4d08a')})},
 function(g){      // Dachtafel und zwei Ofenrohre: eines grün angelaufen, eines mit Halswickel
  brett(g,328,820,2,26,'#5d4028',1);brett(g,382,822,2,26,'#5d4028',2);schief(g,322,809,66,28,.035,function(g){brett(g,0,0,66,28,'#d2ae70',51)});kleinSchief(g,'NO REFUNDS.',355,813,'#2f1c0e',355,.035);kleinSchief(g,'NO RETURNS.',355,821,'#2f1c0e',355,.035);kleinSchief(g,'NO RETURNING.',355,829,'#9a2a1c',355,.035);
  [[438,752,'#6c7568'],[456,761,'#7f8488']].forEach(function(p,i){R(g,p[0]-1,p[1],13,46-i*8,O);R(g,p[0],p[1],11,45-i*8,p[2]);R(g,p[0]+1,p[1],2,45-i*8,shade(p[2],1.45));R(g,p[0]+8,p[1],3,45-i*8,shade(p[2],.62));R(g,p[0]-3,p[1]-3,17,5,O);R(g,p[0]-2,p[1]-2,15,3,shade(p[2],1.2));R(g,p[0]+1,p[1]-2,9,1,O);[14,28].forEach(function(d){R(g,p[0],p[1]+d,11,1,shade(p[2],.5))});R(g,p[0]-4,p[1]+44-i*8,19,4,'#4a1a14')});
  R(g,455,768,13,8,'#f0ead8');R(g,455,770,13,1,'#b9ae92');R(g,455,773,13,1,'#b9ae92');R(g,466,774,5,9,'#e4dcc4');R(g,467,782,3,2,'#c4b89a');for(var k=0;k<9;k++)R(g,439+hs(k)*8,756+hs(k*3)*30,2,3,'#7fae4a')},
 function(g){for(var y=GT+4;y<GB;y++){var b=giebel(y);R(g,GX-b,y,2*b,1,PUTZ)}},
 function(g){giebelKorn(g,0,210)},function(g){giebelKorn(g,210,420)},
 function(g){
  fliesen(g,126,838,25,16,3);fliesen(g,252,826,17,13,8);
  schraeg(g,160,857,180,806,4);schraeg(g,236,857,218,806,4);balken(g,150,806,101,5,31);balken(g,131,826,5,31,35);balken(g,266,836,5,22,36)},
 function(g){ortgang(g,-1)},function(g){ortgang(g,1)},function(g){var i,y,s,b;for(s=-1;s<2;s+=2)for(i=0;i<25;i++){y=GT+8+i*6;b=giebel(y)-5;R(g,GX+s*b-2,y,5,7,O);R(g,GX+s*b-1,y,3,7,'#6b4024')}
  linie(g,GX-9,GT-14,GX+7,GT+8,O,6);linie(g,GX+7,GT-14,GX-9,GT+8,O,6);linie(g,GX-8,GT-13,GX+7,GT+8,'#7d4e2e',4);linie(g,GX+8,GT-13,GX-7,GT+8,'#8c5a34',4)},
 function(g){schaedelMalen(g)},function(g){schaedelKorn(g,738,751)},function(g){schaedelKorn(g,751,764)},function(g){schaedelKorn(g,764,777)},function(g){schaedelKorn(g,777,790)},function(g){schaedelGesicht(g)},
 function(g){var i;      // Galgen für den Hammer: Pfosten auf dem First, Strebe, Rolle
  balken(g,262,712,7,72,61);schraeg(g,268,776,292,790,3);schraeg(g,262,776,244,790,3);R(g,257,784,17,5,'#35120e');R(g,260,711,11,3,O);R(g,261,711,9,2,'#8a8f90');for(i=0;i<3;i++)seil(g,263,742+i*2,5,1);
  R(g,262,728,7,1,'#c9cfcc')},
 function ladenschild(g){      // altes Ladenschild: BUTCHER durchgestrichen, noch lesbar. Hinter dem neuen Brett steht MASTER
  brett(g,137,811,127,45,'#6d2a24',71);R(g,139,813,123,1,'#c99a44');R(g,139,853,123,1,'#c99a44');R(g,139,813,1,41,'#c99a44');R(g,261,813,1,41,'#c99a44');gross(g,'MASTER',GX,817,2,'#c99a44');
  gross(g,'BUTCHER',GX+1,835,2,'#3a120e');gross(g,'BUTCHER',GX,834,2,'#e2a94e');linie(g,164,840,236,838,'#fffbe8',1);klein(g,'SAME HOOKS. NEW MANAGEMENT.',GX,847,'#f6e9c0');
  [[143,806],[256,806]].forEach(function(p){R(g,p[0],p[1],3,7,O);R(g,p[0]+1,p[1],1,6,'#b8bdb8')})},
 putzTeil(97),putzTeil(123),putzTeil(149),putzTeil(175),putzTeil(201),putzTeil(227),putzTeil(253),putzTeil(279),putzTeil(305),putzTeil(331),putzTeil(357),putzTeil(383),putzTeil(409),putzTeil(435),putzTeil(461),putzTeil(487),
 function(g){var i;      // Metzgerfliesen im Sockel, die alte Inschrift im Mosaik
  fliesen(g,106,934,130,18,17);R(g,112,935,117,13,O);R(g,113,936,115,11,'#f2edda');gross(g,'FRESH DAILY',170,937,2,'#a5322a');fliesen(g,405,934,22,18,29);fliesen(g,472,930,33,22,33);
  R(g,95,951,420,9,O);for(i=0;i<30;i++){var x=96+i*14+hs(i)*3,c=shade('#8d8776',.8+.35*hs(i*3));if(x>512)break;R(g,x,952,Math.min(12,514-x),4,c);R(g,x,952,Math.min(12,514-x),1,shade(c,1.25));R(g,x-5>96?x-5:96,957,11,3,shade(c,.84))}},
 function(g){var i;      // Fachwerk
  balken(g,95,859,420,6,81);[[96,864,7,88],[232,866,8,86],[309,866,8,86],[409,866,8,86],[506,866,8,86]].forEach(function(p,i){balken(g,p[0],p[1],p[2],p[3],91+i*7)});balken(g,317,930,92,4,87);
  schraeg(g,474,879,502,867,3);R(g,470,866,3,86,O);R(g,471,866,1,86,BALK)},
 function(g){var i,x;      // Rinne aus Knochenleim-Dosen, hält mit Draht
  for(i=0,x=304;x<508;i++){var w=15+(hs(i*7)*7|0),y=861+(hs(i*3)*2|0),c=['#8f9694','#a88a5c','#7d8a86','#96745a'][i&3];R(g,x-1,y-1,w+2,8,O);R(g,x,y,w,6,c);R(g,x,y,w,1,shade(c,1.4));R(g,x,y+5,w,1,shade(c,.6));if(i%3===1){R(g,x+2,y+1,12,5,'#e6d9b0');klein(g,'GLU',x+3,y+1,'#6a2a1e','left')}R(g,x+w,y-2,1,10,'#3a3430');x+=w+1}
  R(g,508,862,9,7,O);R(g,509,863,7,5,'#8f9694');R(g,512,868,3,3,'#6d7472')},
 function(g){fensterRahmen(g,FEN,[150,190],'#7c2c26');      // Schaufenster: Rahmen, Sims mit Rostfahnen, Aufkleber
  for(var i=0;i<6;i++)R(g,118+hs(i)*104,932,1,3+hs(i*3)*6,'#8a4a2a')},
 function(g){var i,a;      // Bogen aus Bruchstein, Schlussstein mit Haken, Brett mit Pfeil
  for(i=0;i<=16;i++){a=Math.PI*i/16;var x=274-Math.cos(a)*36,y=913-Math.sin(a)*35,c=shade('#a29a84',.8+.35*hs(i*3));oval(g,x,y,5,5,O);oval(g,x,y,4,4,c);R(g,x-3,y-3,5,1,shade(c,1.25))}
  for(i=0;i<6;i++){[238,304].forEach(function(x,s){var c=shade('#a29a84',.78+.35*hs(i*5+s));R(g,x-1,914+i*8,8,8,O);R(g,x,914+i*8,6,7,c);R(g,x,914+i*8,6,1,shade(c,1.25))})}
  schief(g,240,865,68,16,-.03,function(g){brett(g,0,0,68,16,'#d9b572',55);R(g,4,3,1,9,'#9a2a1c');R(g,2,9,5,1,'#9a2a1c');R(g,3,10,3,1,'#9a2a1c')});kleinSchief(g,'DOWN - HEALING',277,867,'#2f1c0e',274,-.03);kleinSchief(g,'UP - RARELY',277,874,'#9a2a1c',274,-.03)},
 function(g){fensterRahmen(g,STF,[350],'#4f6b52');      // Fenster am Stuhl, darunter die Aushänge
  zettel(g,320,935,['BUY ONE','AMPUTATION','GET ONE.'],5,{rot:2});zettel(g,366,936,['2ND OPINION-','SAME','OPINION.'],5,{f:'#e2d0a0'})},
 function(g){tuerMalen(g)},
 function(g){      // Tafel mit der Null aus Messing
  R(g,473,875,36,45,O);R(g,474,876,34,43,'#8a6236');R(g,476,878,30,39,'#2c3731');klein(g,'DAYS',491,880,'#e8e2d2');klein(g,'WITHOUT',491,887,'#e8e2d2');klein(g,'DEATHS',491,894,'#e8e2d2');R(g,484,901,14,15,O);R(g,485,902,12,13,'#d9a93a');R(g,485,902,12,2,'#fbe490');R(g,488,905,6,7,O);R(g,489,905,5,6,'#2c3731');[[485,902],[496,902],[485,914],[496,914]].forEach(function(p){R(g,p[0],p[1],1,1,'#6a4a14')})}
];
function fensterRahmen(g,f,sp,c){R(g,f.x-6,f.y-5,f.w+12,f.h+10,O);R(g,f.x-5,f.y-4,f.w+10,f.h+8,c);R(g,f.x-5,f.y-4,f.w+10,1,shade(c,1.6));R(g,f.x-5,f.y-4,1,f.h+8,shade(c,1.4));R(g,f.x+f.w+3,f.y-4,2,f.h+8,shade(c,.6));R(g,f.x-1,f.y-1,f.w+2,f.h+2,O);f.sp=sp;f.c=c;brett(g,f.x-8,f.y+f.h+2,f.w+16,4,'#8c6740',f.x)}
function tuerMalen(g){var i,x=TUER.x,y=TUER.y,w=TUER.w,h=TUER.h;R(g,x-5,y-5,w+10,h+5,O);R(g,x-4,y-4,w+8,h+4,'#a29a84');R(g,x-4,y-4,w+8,1,'#cfc7ae');R(g,x-1,y-1,w+2,h+1,O);
 for(i=0;i<6;i++){var c=['#2f6b57','#35745c','#2a6150'][i%3];R(g,x+i*7,y,7,h,c);R(g,x+i*7,y,1,h,shade(c,1.4));R(g,x+i*7+6,y,1,h,shade(c,.55))}
 for(i=0;i<14;i++)R(g,x+2+hs(i)*36,y+4+hs(i*3)*62,2+hs(i*7)*3,1,'#1f4a3c');[14,54].forEach(function(d){R(g,x,y+d,w,3,'#1f1d1b');R(g,x,y+d,w,1,'#6a6f70')});      // Beulen: jemand wollte hinaus
 [[x+30,y+26],[x+9,y+40]].forEach(function(p){oval(g,p[0],p[1],3,3,'#24564a');R(g,p[0]-2,p[1]-2,3,1,'#5a9a80')});
 R(g,x+34,y+36,5,5,O);R(g,x+35,y+37,3,3,'#d8a83c');R(g,x+15,y+20,12,8,O);R(g,x+16,y+21,10,6,'#1a120c');[0,3,6].forEach(function(d){R(g,x+17+d,y+21,1,6,'#8a8f90')});
 zettel(g,x+6,y+31,['KNOCK.','HE DOES','TOO.'],5);oval(g,449,875,9,9,O);oval(g,449,875,8,8,'#f4efe0');R(g,443,873,13,5,'#2f8a48');R(g,447,869,5,13,'#2f8a48');R(g,443,873,13,1,'#5cb870');      // Kreuz über dem alten Schweinehaken
 R(g,448,884,2,4,'#b8bdb8');linie(g,449,888,453,891,'#b8bdb8',1);R(g,453,887,1,4,'#b8bdb8');R(g,x-5,y+h-2,w+10,2,'#6d6757')}
// Der Holzschädel: Bohlen, Eisenklammern, Stirnspiegel des Doktors, Kerben. Kinnlade getrennt (Teil „kiefer“)
function schaedelKorn(g,a,e){var x,y,cx=GX;for(y=a;y<e;y++){var b=y<781?32*Math.sqrt(Math.max(0,1-Math.pow((y-763)/26,2))):22;if(y>781)b=22;for(x=-b;x<b;x+=1){var n=hs((y*3+((x+40)/9|0)*17));if(((x+40)|0)%11===0)R(g,cx+x,y,1,1,'#a98852');else if(n>.8&&((x|0)&3)===0)R(g,cx+x,y,3,1,'#c9aa72');if(x>b-6)R(g,cx+x,y,1,1,'#b8965c');if(x<-b+3)R(g,cx+x,y,1,1,'#f2dcaa')}}}
function schaedelMalen(g){var x,y,cx=GX,h='#dcc08c';al(g,.35,function(){oval(g,cx+5,775,33,30,'#2a1a0c')});oval(g,cx,763,33,27,O);oval(g,cx,763,32,26,h);R(g,cx-23,781,46,11,O);R(g,cx-22,780,44,11,h);
}
function schaedelGesicht(g){var x,y,cx=GX;
 [[-13,1],[13,-1]].forEach(function(p,i){oval(g,cx+p[0],767,9,8,'#7d5f36');oval(g,cx+p[0]+p[1],768,8,7,'#1d110a');oval(g,cx+p[0]+p[1]*2,771,4,3,'#35170e')});R(g,cx-1,768,1,1,O);
 for(y=0;y<7;y++)R(g,cx-y*.6,774+y,1+y*1.2,1,'#1d110a');for(x=0;x<8;x++){R(g,cx-20+x*5,785,5,8,O);R(g,cx-19+x*5,785,4,x===5?3:7,x===2?'#d8a83c':'#f4e8c6');R(g,cx-19+x*5,785,4,1,'#fffae6')}
 R(g,cx-32,750,64,4,'#2b211b');R(g,cx-31,750,62,1,'#6a5648');oval(g,cx-4,749,8,8,O);oval(g,cx-4,749,7,7,'#b9c9cc');oval(g,cx-6,747,3,3,'#f2fafa');R(g,cx-5,748,3,3,O);      // Stirnspiegel
 linie(g,cx+8,738,cx+13,745,'#5a3f20',1);linie(g,cx+13,745,cx+10,749,'#5a3f20',1);linie(g,cx+13,745,cx+18,748,'#5a3f20',1);linie(g,cx-2,737,cx+2,741,'#5a3f20',1);oval(g,cx+1,737,11,2,'#8a6a3a');R(g,cx-8,736,18,1,'#6d4a24');      // Einschlagstelle
 linie(g,cx+14,751,cx+25,759,'#b89c78',5);linie(g,cx+25,750,cx+14,759,'#b89c78',5);linie(g,cx+14,750,cx+25,758,'#f6ecd4',4);linie(g,cx+25,749,cx+14,758,'#f6ecd4',4);R(g,cx+20,755,4,3,'#d8a898');for(x=0;x<4;x++)R(g,cx-27+x*3,757-x,1,4,'#6d4a24');
 [[-25,781],[22,781]].forEach(function(p){R(g,cx+p[0],p[1],4,7,'#6d7472');R(g,cx+p[0],p[1],4,1,'#c9cfcc')});R(g,cx-19,792,39,8,'#170c08')}
function kieferMalen(g,d){var cx=GX,x,y=792+d,h='#d2b47e';R(g,cx-22,y-4,5,8,O);R(g,cx+18,y-4,5,8,O);R(g,cx-20,y,41,13,O);R(g,cx-19,y,39,12,h);R(g,cx-19,y+8,39,4,'#b08f58');R(g,cx-21,y-3,3,8,h);R(g,cx+19,y-3,3,8,'#b08f58');R(g,cx-14,y+12,29,1,O);for(x=0;x<7;x++){R(g,cx-17+x*5,y-1,5,6,O);if(x!==4)R(g,cx-16+x*5,y-1,4,5,'#efe0ba')}R(g,cx-10,y+8,8,1,'#8f6f3e');R(g,cx+4,y+9,9,1,'#8f6f3e')}
// Löcher ausstanzen, danach Sprossen und Glanz auf die Scheiben
function stanzen(g){g.clearRect(FEN.x,FEN.y,FEN.w,FEN.h);g.clearRect(STF.x,STF.y,STF.w,STF.h);for(var i=0;i<BOG.w;i++){var d=Math.abs(i+.5-BOG.r)/BOG.r,o=Math.round(BOG.r-BOG.r*Math.sqrt(1-d*d));g.clearRect(BOG.x+i,BOG.y+o,1,BOG.h-o)}
 [FEN,STF].forEach(function(f){f.sp.forEach(function(x){R(g,x-1,f.y,4,f.h,O);R(g,x,f.y,2,f.h,f.c);R(g,x,f.y,1,f.h,shade(f.c,1.5))});al(g,.13,function(){for(var k=0;k<3;k++)for(var y=0;y<f.h;y++){var x=f.x+18+k*34+(f.h-y)*.5;if(x<f.x+f.w-7)R(g,x,f.y+y,k===1?6:3,1,'#fff8e0')}})});
 klein(g,'OPEN WIDE',FEN.x+42,FEN.y+42,'#fbf0c8','left');
 R(g,BOG.x,956,BOG.w,4,O);R(g,BOG.x,956,BOG.w,3,'#8d8776');R(g,BOG.x,956,BOG.w,1,'#c9c2aa');R(g,262,956,22,2,'#6d6757')}      // ausgetretene Schwelle
var VORN2=[function(g){stanzen(g)}];

// ══════ Umfeld ══════ einzelne Dinge vor dem Haus, jedes mit eigener Fußlinie: [Kennung, x, Fußlinie, Breite, Höhe, Zeichner(g) mit Fuß bei y = Höhe]
var UMFELD=[
 ['beet',106,990,84,42,function(g,w,h){var i;schatten(g,w/2+2,h-1,w/2,3,.3);brett(g,1,h-12,w-3,11,'#7d5834',7);R(g,3,h-14,w-7,4,'#3a2616');for(i=0;i<15;i++){var x=4+i*5.2,l=7+hs(i)*8;linie(g,x+1,h-13,x+1+(hs(i*3)-.5)*4,h-13-l,'#3f6a30',1);R(g,x-1,h-13-l*.6,3,1,'#6b9a44');R(g,x,h-14-l,3,2,['#a884c8','#e0c850','#7fae4a'][i%3])}
   [[20,-.12,25],[44,.1,29],[66,-.2,21]].forEach(function(s,k){var c=blatt(24,42),G=g;g=c.getContext('2d');g.translate(12,40);R(g,-4,-s[2],8,s[2],O);for(var y=0;y<s[2]-1;y++){R(g,-3,-s[2]+1+y,6,1,'#aeb7b6');R(g,-3,-s[2]+1+y,2,1,'#dfe6e2');if(y&1)R(g,3,-s[2]+1+y,1,1,'#7a8284')}R(g,-5,-s[2]-7,10,8,O);R(g,-4,-s[2]-6,8,6,'#a0683a');R(g,-2,-s[2]-4,4,2,'#3a2616');R(g,-6,-6,4,2,'#6b9a44');R(g,3,-10,4,2,'#6b9a44');g=G;for(var y2=0;y2<42;y2++)g.drawImage(c,0,y2,24,1,s[0]-12+Math.round((40-y2)*s[1]),h-13-40+y2,24,1)});klein(g,'HERBS. MOSTLY.',w/2,h-8,'#f3e2b8')}],
 ['kiste',192,986,50,30,function(g,w,h){schatten(g,w/2,h-1,w/2,3,.3);[[8,'#b98a5a',0],[18,'#6d7a8a',2],[29,'#a84a3a',1],[38,'#c8b48a',3]].forEach(function(p){var y=h-24+p[2];R(g,p[0]-1,y-1,8,10,O);R(g,p[0],y,6,9,p[1]);for(var i=0;i<3;i++){R(g,p[0]-1+i*2,y-4-(i&1),3,5,O);R(g,p[0]+i*2,y-3-(i&1),1,4,p[1])}R(g,p[0]+6,y+2,3,2,p[1]);R(g,p[0],y,1,8,shade(p[1],1.4))});
   brett(g,1,h-17,w-2,16,'#8c6740',13);klein(g,'LOST & FOUND',w/2,h-15,'#fbeecb');klein(g,'LEFT HANDS',w/2,h-8,'#f0c860')}],
 ['karre',312,992,60,30,function(g,w,h){karreMalen(g,h,0)}],
 ['bank',376,985,48,20,function(g,w,h){schatten(g,w/2,h-1,w/2,3,.28);R(g,5,h-12,5,12,O);R(g,6,h-12,3,11,'#5d4028');R(g,w-10,h-12,5,12,O);R(g,w-9,h-12,3,11,'#5d4028');brett(g,1,h-16,w-3,5,'#9a7044',19);R(g,16,h-17,15,2,'#6d4c2c');R(g,17,h-15,13,1,'#4a3018');klein(g,'SEAT 1',16,h-9,'#c9b48a','left')}],
 ['fass',474,985,40,34,function(g,w,h){schatten(g,w/2+2,h-1,14,3,.32);for(var i=0;i<25;i++){var b=11+Math.sin(i/24*Math.PI)*2.5;R(g,w/2-b-1,h-26+i,2*b+2,1,O);for(var j=-b;j<b;j++)R(g,w/2+j,h-26+i,1,1,shade('#5f7a5a',1.25-.55*(j+b)/(2*b)-((j+30|0)%6===0?.2:0)))}[3,19].forEach(function(y){R(g,w/2-13,h-26+y,26,2,'#33383a');R(g,w/2-13,h-26+y,8,1,'#9aa4a4')});oval(g,w/2,h-26,11,3,O);oval(g,w/2,h-26,10,2,'#3f6a6a');R(g,w/2-6,h-27,4,1,'#1a1410');R(g,w/2+2,h-26,5,1,'#1a1410');
   R(g,0,h-19,w,13,O);R(g,1,h-18,w-2,11,'#ece0ba');klein(g,'LEECHES',w/2,h-17,'#3a2414');klein(g,'PRE-OWNED',w/2,h-11,'#9a2a1c')}],
 ['weiser',84,982,28,42,function(g,w,h){brett(g,12,6,3,h-7,'#6b4a2c',23);schief(g,1,8,26,8,-.08,function(g){brett(g,0,0,26,8,'#b98f56',29);R(g,1,4,6,1,'#9a2a1c');R(g,2,3,1,3,'#9a2a1c')});kleinSchief(g,'EXIT',17,10,'#2f1c0e',14,-.08);brett(g,1,18,25,14,'#b98f56',37);klein(g,'FEET',13,19,'#3a2414');klein(g,'FIRST',13,26,'#3a2414')}]
];
function karreMalen(g,h,k){var i,b=[0,1,2,1][k];schatten(g,30,h-1,28,3,.3);oval(g,9,h-8,8,8,O);oval(g,9,h-8,7,7,'#7d5834');oval(g,9,h-8,5,5,'#2a1c10');for(i=0;i<4;i++)linie(g,9-Math.cos(i*.8)*5,h-8-Math.sin(i*.8)*5,9+Math.cos(i*.8)*5,h-8+Math.sin(i*.8)*5,'#8c6740',1);oval(g,9,h-8,1,1,'#c9cfcc');
 for(i=0;i<9;i++){R(g,7+i*.6,h-20+i,43-i*1.4,1,i<1?'#b18a58':i<8?'#8c6740':O)}R(g,6,h-21,45,1,O);R(g,43,h-12,4,11,O);R(g,44,h-12,2,10,'#5d4028');linie(g,49,h-19,58,h-22,O,3);linie(g,49,h-18,58,h-21,'#8c6740',1);
 for(i=0;i<34;i++){var y=h-21-Math.round((5+b*.6)*Math.sin(Math.PI*(i+2)/38)+2*Math.sin(i*.5)*(i>4&&i<30?1:0));R(g,11+i,y-1,1,h-19-y,O);R(g,11+i,y,1,h-18-y+((i*7)%5>2?1:0),shade('#ece4d0',1.02-.012*i-((i%9)===4?.12:0)))}      // Laken, das noch atmet
 R(g,46,h-24,7,4,O);R(g,46,h-24,6,3,'#6b3a24');R(g,51,h-25,2,4,'#8a4e30');al(g,.75,function(){oval(g,24,h-22,4,2,'#8a2a20');R(g,23,h-20,2,3,'#8a2a20')});linie(g,15,h-24,5,h-29,'#8c6740',1);R(g,3,h-30,5,2,'#a07a4a')}

// ══════ Bewegte Teile ══════
// id, q = Rechteck (Welt), n Einzelbilder, male(g, k) in Weltpunkten, innen = im Raum (nur dann auch in KH1), fps, folge(t) = Einzelbild, fern = bleibt weit weg
function verbandMalen(g,k){for(var i=0;i<4;i++){var x=154+i*11,p=pend(k/8*TAU+i*1.7)*2,l=[13,8,17,10,14,7][i],j;R(g,x,872,1,4,'#b8bdb8');linie(g,x,876,x+2,878,'#b8bdb8',1);R(g,x+3,875,1,3,'#b8bdb8');if(i===1){linie(g,x+1,878,x+1+p*.6,882,'#c9b48a',1);oval(g,x+1+p*.7,883+l*.3,3,l*.35,O);oval(g,x+1+p*.7,883+l*.3,2,l*.35-1,i===1?'#9a4a3c':'#c89a5c')}else for(j=0;j<l;j++){var xx=x+p*j/l;R(g,xx-1,878+j,5,1,j%4===3?'#bfb497':'#f2ecd8');if(i===2&&j>10&&j<14)R(g,xx,878+j,3,1,'#a8322a')}}}
function vorhangMalen(g,k){var auf=[0,0,0,0,4,9,13,7][k],b=27-auf,i;R(g,324,880,80,1,'#8a6236');for(i=0;i<b;i++){var f=Math.sin(i*.75+k*.8),u=929-Math.round(auf*.5*(i/b)+Math.abs(Math.sin(i*.4+k*.8))*2);R(g,324+i,881,1,u-881,shade('#e4d9b4',.88+.15*f-.12*i/b));if(i%7===5)R(g,324+i,881,1,u-881,'#a89c78')}
 for(i=0;i<b;i+=5)R(g,325+i,879,2,3,'#c9a640');var hx=324+Math.round(b*.42),hy=903;[[0,0,6,6],[-1,-5,1,6],[1,-7,1,8],[3,-7,1,8],[5,-5,1,6],[7,1,2,1]].forEach(function(p){if(p[0]+hx<324+b)R(g,hx+p[0],hy+p[1],p[2],p[3],'#b8322a')});R(g,hx+2,hy+6,1,9,'#b8322a');R(g,hx+4,hy+6,1,5,'#b8322a')}
function stapelMalen(g,k){var s=[0,1,2,1,0,-1,-2,-1][k],y=934,i=0;while(y>877){var h=3+(hs(i*3.7)*3|0),w=13+(hs(i*5.1)*5|0),v=(934-y)/60;y-=h+1;buchLiegend(g,136+(hs(i*7)-.5)*3+s*v*v*1.6,y,w,h,i*11+3);i++}R(g,141+s*1.6,y-3,6,3,O);R(g,142+s*1.6,y-3,4,2,'#e8dfc4');R(g,143+s*1.6,y-6,1,3,'#f6c64a')}
function blubberMalen(g,k){glas(g,178,908,12,17,'#9ac24a',0);for(var i=0;i<5;i++){var u=((k/6)+i*.23)%1;R(g,179+(i*5)%9,907-u*13,u>.6?2:1,u>.6?2:1,'#e4f5a8')}oval(g,184+[0,1,1,0,-1,-1][k],899+[0,-1,-1,0,1,1][k],3,3,'#f4eede');R(g,184+[1,2,2,1,-1,-1][k],899+[0,-1,-1,0,1,1][k],1,1,'#23406a')}
function laterneMalen(g,k){R(g,418,872,8,2,O);R(g,421,874,2,4,O);R(g,417,878,10,15,O);R(g,418,879,8,13,'#8a5a1e');R(g,419,880,6,11,['#e8a838','#f3bd4c','#d8962c','#fbd268'][k]);R(g,421,883+(k&1),2,6,'#fff6cc');R(g,416,877,12,2,'#4a443c');R(g,416,892,12,2,'#4a443c');R(g,421,879,1,3,'#4a443c')}
function schildMalen(g,k){var h=[20,19,13,5,2,9][k],y=811;R(g,146,y-1,108,h+2,O);R(g,147,y,106,h,'#e6d3a0');R(g,147,y,106,1,'#fff4d0');R(g,147,y+h-1,106,1,'#a88c54');if(h>10){g.save();g.translate(0,y+Math.round(3*h/20));if(k>1)g.scale(1,h/20);gross(g,'MEDICUS',GX+1,1,3,'#c4ab72');gross(g,'MEDICUS',GX,0,3,'#2b6a44');g.restore();R(g,152,y+h*.35,6,2,'#a5322a');R(g,154,y+h*.35-2,2,6,'#a5322a');R(g,242,y+h*.35,6,2,'#a5322a');R(g,244,y+h*.35-2,2,6,'#a5322a')}
 if(k===1){R(g,146,y+h+1,108,1,'#2a1a0c')}R(g,150,y-3,1,3,'#b8bdb8');R(g,249,y-3,1,3,'#b8bdb8')}
var LICHT=[2,3,4,3,5,2,3,1,4,2,3,5];
function lichtBild(t){var u=t%14,l=u>10.6&&u<12.1?(u>10.9&&u<11.8?0:1):LICHT[Math.floor(t*8)%12];return E.nacht&&l>1?Math.max(4,l):l}
var SCHUHE=[[262,940],[283,931],[270,925],[279,943],[266,931]];
function schuhe(g,t){var n=Math.floor((t+2.5)/14)%6;for(var i=0;i<n;i++){var p=SCHUHE[i];g.fillStyle=O;g.fillRect(p[0]-1,p[1]-1,8,4);g.fillStyle=i&1?'#8a5230':'#6b4436';g.fillRect(p[0],p[1],6,2);g.fillRect(p[0],p[1]-3,3,3)}}
// Der Hammer: Uhr eines Schlags. u = Sekunden im Umlauf → Hub 0…1; 6,4 s ruhig, ruckweise hoch, kurz warten, fallen
var UMLAUF=9.5,KLOPF=-99,KFLAG=false,SA={t:-1,hub:0,nach:9,akt:false};
function schlag(t){if(KFLAG){KFLAG=false;KLOPF=t}if(SA.t===t)return SA;SA.t=t;var u=t%UMLAUF,k=t-KLOPF;if(k>=0&&k<3)u=7.75+k;if(u>=UMLAUF)u=UMLAUF-.01;
 var hub,nach=9;if(u<6.2)hub=.05+.05*Math.sin(u*1.013);else if(u<7.6){var v=(u-6.2)/1.4;hub=.05+.95*(Math.floor(v*5)+Math.min(1,(v*5%1)*2.4))/5}else if(u<8)hub=1;else if(u<8.13)hub=1-Math.pow((u-8)/.13,2);else{nach=u-8.13;hub=nach<.3?.16*Math.sin(nach/.3*Math.PI):nach<.48?.05*Math.sin((nach-.3)/.18*Math.PI):Math.max(0,Math.min(.05,(nach-.48)*.05))}
 SA.hub=hub;SA.nach=nach;SA.akt=u>6||nach<1.35;return SA}
var KN=[1,4,4,3,1,3,2,1,0];      // Kinnlade nach dem Schlag
function kieferBild(t){var n=schlag(t).nach;return n<.72?KN[Math.min(8,Math.floor(n*12.5))]:0}
var TEILE=[
 {id:'verband',innen:1,q:[148,872,44,24],n:8,fps:6,male:verbandMalen,folge:function(t){return Math.floor(t*6)%8}},
 {id:'vorhang',innen:1,q:[323,878,29,52],n:8,fps:6,male:vorhangMalen,folge:function(t){var u=t%8.5;return u>6?[4,5,6,6,6,6,5,6,6,5,7,7,4,4,4][Math.min(14,Math.floor((u-6)*6))]:Math.floor(t*2)&3}},
 {id:'stapel',innen:1,q:[131,868,26,66],n:8,fps:5,male:stapelMalen,folge:function(t){var u=t%11;return u<5?[0,0,1,1,0,0,7,7][Math.floor(t*2)%8]:u<8.2?Math.floor((u-5)*5)%8:0}},
 {id:'glas',innen:1,q:[176,887,16,22],n:6,fps:6,male:blubberMalen,folge:function(t){return Math.floor(t*6)%6}},
 {id:'treppe',innen:1,fern:1,q:[244,883,60,73],n:6,fps:8,male:treppeMalen,ruhe:2,folge:lichtBild,ueber:schuhe},
 {id:'laterne',q:[416,872,12,22],n:4,fps:7,male:laterneMalen,folge:function(t){return[0,1,3,1,2,0,3,2,1][Math.floor(t*7)%9]}},
 {id:'schild',q:[146,807,108,28],n:6,fps:10,male:schildMalen,folge:function(t){var u=t%23;return u<16?(u%5<.4?1:0):u<16.4?2+Math.floor((u-16)*7.5):u<18.6?(u%.9<.5?4:3):u<19?[5,2,1,0][Math.floor((u-18.6)*10)]:0}},
 {id:'kiefer',q:[176,786,49,23],n:5,fps:2,male:kieferMalen,folge:kieferBild,tempo:function(t){return schlag(t).nach<1?20:2}},
 {id:'karre',eigen:1,q:[312,962,60,30],fy:992,n:4,fps:2,male:function(g,k){g.save();g.translate(312,962);karreMalen(g,30,k);g.restore()},folge:function(t){return[0,1,2,2,1,0,0,0][Math.floor(t*2)%8]}}
];

// ══════ Zusammensetzen ══════
var DACHENDE=1+VORN.findIndex(function(f){return f.name==='ladenschild'});      // so viele Schritte sind Dach und Giebel
function verschoben(L,g,x,y){g.save();g.translate(x-X,y-Y);L.forEach(function(f){g.save();f(g);g.restore()});g.restore()}
var RUHI=TEILE.filter(function(T){return T.innen}).map(function(T){return function(g){T.male(g,T.ruhe||0)}}),RUHV=TEILE.filter(function(T){return !T.innen&&!T.eigen}).map(function(T){return function(g){T.male(g,0)}});
function innen(g,x,y){verschoben(INNEN.concat(RUHI),g,x,y)}
function dach(g,x,y){var c=blatt(W,H);verschoben(VORN.slice(0,DACHENDE).concat(RUHV.slice(1)),c.getContext('2d'),0,0);g.drawImage(c,x,y);c.width=0}      // Giebel und Dach allein (Haus aufgeschnitten)
function vorn(g,x,y){var c=blatt(W,H),q=c.getContext('2d');verschoben(VORN.concat(VORN2,RUHV),q,0,0);g.drawImage(c,x,y);c.width=0;hammerRuhe(g,x-X,y-Y)}
function umfeld(g,x,y){UMFELD.forEach(function(u){g.save();g.translate(u[1]+x-X,u[2]-u[4]+y-Y);u[5](g,u[3],u[4]);g.restore()});matte(g,x-X,y-Y)}
function matte(g,dx,dy){g.save();g.translate(dx,dy);R(g,430,963,38,10,O);R(g,431,964,36,8,'#8a6a3c');for(var i=0;i<18;i++)R(g,431+i*2,964,1,8,'#7a5c32');R(g,429,965,1,7,'#a88a54');R(g,468,965,1,7,'#a88a54');klein(g,'TOO LATE',449,966,'#2a1a0c');g.restore()}

// Hammer: ein Bild, dann Punkt für Punkt gedreht (bleibt scharf). Drehpunkt am Pfosten (265, 718), Kopf über der Einschlagstelle
var HN=12,HQ=[176,670,98,70],HX=265,HY=718,HAMMER=null,HROH=null;
var HR=null;function hammerKopf(a,e){if(!HR){HR=blatt(98,60);R(HR.getContext('2d'),3,7,31,41,O)}var g=HR.getContext('2d');for(var j=a;j<e;j++)for(var i=0;i<29;i++){var v=1.24-.5*i/29;if(hs(i*13.1)>.72)v*=.88;if(hs(i*7+(j>>2)*3)>.93)v*=.75;R(g,4+i,8+j,1,1,shade('#a3703e',v))}}
function hammerRoh(){if(!HR)hammerKopf(0,39);var c=HR,g=c.getContext('2d'),i;R(g,34,24,62,7,O);R(g,34,25,61,5,'#8f6236');R(g,34,25,61,1,'#c4925a');R(g,34,29,61,1,'#5f3e20');for(i=0;i<9;i++)R(g,40+i*6,26+(i%3),4,1,'#75502c');seil(g,62,24,4,4);seil(g,76,24,3,4);      // Stiel
 [[12,5],[36,6]].forEach(function(b){R(g,3,b[0]-2,31,b[1],'#2b3033');R(g,3,b[0]-1,31,b[1]-2,'#6c777a');R(g,4,b[0]-1,9,1,'#c9d3d3');[7,18,28].forEach(function(x){R(g,x,b[0],2,2,'#23282a')})});R(g,4,44,29,3,'#5d2018');R(g,4,46,29,1,'#3a120e');R(g,10,41,2,4,'#7a2a1e');R(g,22,42,3,3,'#7a2a1e');klein(g,'DOSE',18,24,'#f6e4b0');klein(g,'DOSE',18,24,'#f6e4b0');
 oval(g,91,27.5,4,4,O);oval(g,91,27.5,3,3,'#8a8f90');R(g,90,27,2,2,O);R(g,16,3,5,5,O);R(g,17,2,3,4,'#8a8f90');var d=g.getImageData(0,0,98,60);c.width=0;HR=null;return d}
function hammerWinkel(k){return k/(HN-1)*.44}
function hammerBild(g,k,ox,oy,ya,ye){if(!HROH)HROH=hammerRoh();ya=ya||0;ye=ye||HQ[3];var a=hammerWinkel(k),ca=Math.cos(a),sa=Math.sin(a),w=HQ[2],h=ye-ya,id=g.createImageData(w,h),d=id.data,s=HROH.data;
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){var dx=x+.5+HQ[0]-HX,dy=y+ya+.5+HQ[1]-HY,u=Math.floor(dx*ca+dy*sa+91),v=Math.floor(-dx*sa+dy*ca+27.5);if(u<0||v<0||u>=98||v>=60)continue;var i=(v*98+u)*4,o=(y*w+x)*4;if(!s[i+3])continue;d[o]=s[i];d[o+1]=s[i+1];d[o+2]=s[i+2];d[o+3]=255}g.putImageData(id,ox,oy+ya)}
function hammerRuhe(g,dx,dy){var c=blatt(HQ[2],HQ[3]);hammerBild(c.getContext('2d'),0,0,0);g.drawImage(c,HQ[0]+dx,HQ[1]+dy);c.width=0}

// ══════ Streifen vorzeichnen und als Leben anmelden ══════
var E={bereit:false,bytes:0,schrittMax:0,bauMs:0,schritte:0,teile:0,fern:false,nacht:false},bau=[],offen0=L4._offen,alles0=L4._allesVorzeichnen,FERN=.62;      // Weltmaßstab (Bildpunkte je Weltpunkt), unter dem nur Großes sich bewegt
function bogen(w,h){E.bytes+=w*h*4;return blatt(w,h)}
// Streifen eines Teils: deckend = Raum dahinter, Teil, Wand davor. S = {R, F} Blätter in Hausgröße (F fehlt im Krankenhaus)
function streifen(T,S,liste){var q=T.q,c=T.c=bogen(q[2]*T.n,q[3]);for(var k=0;k<T.n;k++)(function(k){liste.push(function(){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);
  if(!T.eigen){if(S.R)g.drawImage(S.R,X,Y);if(!T.innen&&S.F)g.drawImage(S.F,X,Y)}T.male(g,k);if(T.innen&&S.F)g.drawImage(S.F,X,Y);g.restore()})})(k)}
var RAUCH=[{id:'rauch-gruen',x:443,y:750,n:16,c:['#7f9a52','#a3b86c','#c9d89a'],a:.72},{id:'rauch-husten',x:461,y:759,n:24,c:['#8f8b80','#b4afa0','#dcd8c8'],a:.75,husten:1}],RQ=[46,62];
function rauchMalen(g,q,k){var n=q.husten?5:6;for(var i=0;i<n;i++){var p=q.husten?(k-[0,3,6,13,15][i])/13:(k/q.n+i/n)%1;if(p<=0||p>=1)continue;var x=10+p*20+Math.sin(p*7+i*2)*2.5*p,y=58-p*48-(q.husten?i%3*2:0),r=(q.husten?2:1.6)+p*(q.husten?5:6);g.globalAlpha=q.a*(1-p)*(p<.1?p*10:1);oval(g,x,y,r,r,q.c[i&1]);oval(g,x-r*.3,y-r*.35,r*.55,r*.5,q.c[2])}g.globalAlpha=1}
var RATTE=null;function ratteMalen(g,k){R(g,2,3,8,4,O);R(g,3,3,6,3,'#6b6058');R(g,3,3,5,1,'#8d8078');R(g,8,2,4,4,'#6b6058');R(g,9,1,1,2,'#c08a80');R(g,10,3,1,1,'#120c08');R(g,0,5,3,1,'#c08a80');R(g,3+(k?1:0),7,1,1,O);R(g,8-(k?1:0),7,1,1,O);oval(g,14,4,3,3,O);oval(g,14,4,2,2,'#f2ecd8');R(g,14,4,1,1,'#a89c7c');for(var i=0;i<9;i++)R(g,-i,7+((i+k*2)>>1&1),1,1,'#f2ecd8')}
// Anmelden an einer L4-Instanz K. x, y = Stelle von MASSE.x, MASSE.y in K; o.vorn = mit Vorderwand (Spielfeld); o.S = schon gemalte Blätter; o.fy = Fußlinie; o.liste = Vorzeichenliste
function anmelden(K,x,y,o){o=o||{};var dx=x-X,dy=y-Y,fy=o.fy==null?FY+dy:o.fy,mit=o.vorn!==false,A={teile:[],fern:false,weg:false},T0=TEILE.filter(function(T){return mit||T.innen}).map(function(T){return Object.assign({},T)}),liste=o.liste||[],S=o.S,eigen=!S;
 if(eigen){S={R:blatt(W,H),F:mit?blatt(W,H):null};liste.push(function(){verschoben(INNEN,S.R.getContext('2d'),0,0)});if(mit)liste.push(function(){verschoben(VORN.concat(VORN2),S.F.getContext('2d'),0,0)})}
 T0.forEach(function(T){streifen(T,S,liste)});
 function L(T,q,fps,f,ebene,male){var l={id:(o.kenn||'khh')+'-'+T.id,rect:{x:q[0]+dx,y:q[1]+dy,w:q[2],h:q[3]},fps:fps,ebene:ebene||'sortiert',male:male};if(l.ebene==='sortiert')l.fy=f;l.fps0=fps;l.fern=!!T.fern;A.teile.push(l);return l}
 T0.forEach(function(T,i){var q=T.q,qx=q[0]+dx,qy=q[1]+dy,w=q[2],h=q[3],l=L(T,q,T.fps,T.fy?T.fy+dy+.01:fy+.01+i*.0001,null,function(g,t){var k=T.folge(t);g.drawImage(T.c,k*w,0,w,h,qx,qy,w,h);if(T.ueber){g.save();g.translate(dx,dy);T.ueber(g,t);g.restore()}if(T.tempo&&!A.fern)l.fps=T.tempo(t)})});
 if(mit){
  var hc=null;if(!HROH){[0,8,16,24,32].forEach(function(a){liste.push(function(){hammerKopf(a,Math.min(39,a+8))})});liste.push(function(){HROH=hammerRoh()})}liste.push(function(){hc=bogen(HQ[2]*4,HQ[3]*3)});for(var k=0;k<HN;k++)(function(k){[0,24,47].forEach(function(a,i){liste.push(function(){hammerBild(hc.getContext('2d'),k,(k&3)*HQ[2],(k>>2)*HQ[3],a,[24,47,70][i])})})})(k);
  var hl=L({id:'hammer',fern:1},HQ,10,fy+.02,null,function(g,t){var s=schlag(t),k=Math.max(0,Math.min(HN-1,Math.round(s.hub*(HN-1)))),a=hammerWinkel(k),kx=HX-Math.cos(a)*73+Math.sin(a)*-24*-1,ky=HY-Math.sin(a)*73-Math.cos(a)*24;
   g.drawImage(hc,(k&3)*HQ[2],(k>>2)*HQ[3],HQ[2],HQ[3],HQ[0]+dx,HQ[1]+dy,HQ[2],HQ[3]);hl.fps=A.fern?(s.akt?9:1):s.akt?26:6});
  var st=null;liste.push(function(){st=bogen(3,3)});
  L({id:'staub'},[158,732,96,96],3,fy+.03,null,function(g,t){var n=schlag(t).nach;this.fps=A.fern?1e-6:schlag(t).nach<1.4?20:3;if(n>1.4)return;for(var i=0;i<16;i++){var a=hs(i*3.3)*TAU,v=14+hs(i*5)*34,px=GX+dx+Math.cos(a)*v*n*1.3+(hs(i)-.5)*30,py=738+dy-Math.abs(Math.sin(a))*v*n*.35+n*n*46;if(py>822+dy||px<160+dx||px>250+dx||py<734+dy)continue;g.globalAlpha=Math.max(0,.9-n*.6);g.fillStyle=i%3?'#ead9ae':'#b08f58';g.fillRect(Math.round(px),Math.round(py),i%4?1:2,i%4?1:2)}g.globalAlpha=1});
  RAUCH.forEach(function(q){var c=null;liste.push(function(){c=bogen(RQ[0]*q.n,RQ[1])});for(var k=0;k<q.n;k+=2)(function(k){liste.push(function(){[k,k+1].forEach(function(k){var g=c.getContext('2d');g.save();g.beginPath();g.rect(k*RQ[0],0,RQ[0],RQ[1]);g.clip();g.translate(k*RQ[0],0);rauchMalen(g,q,k);g.restore()})})})(k);
   L({id:q.id,fern:1},[q.x-10,q.y-58,RQ[0],RQ[1]],q.husten?7:6,0,'oben',function(g,t){var k=q.husten?Math.min(q.n-1,Math.floor((t%6.5)*7)):Math.floor(t*6)%q.n;g.drawImage(c,k*RQ[0],0,RQ[0],RQ[1],q.x-10+dx,q.y-58+dy,RQ[0],RQ[1])})});
  L({id:'tropfen'},[511,871,6,92],12,fy+.01,null,function(g,t){var u=t%2.6;if(u<.9){g.fillStyle='#c4dcd8';g.fillRect(513+dx,871+dy,1,u>.5?2:1)}else if(u<1.35){var v=(u-.9)/.45;g.fillStyle='#d8ecec';g.fillRect(513+dx,Math.round(872+dy+v*v*86),1,3)}else if(u<1.7){g.fillStyle='#d8ecec';g.fillRect(512+dx,961+dy,3,1);if(u<1.5){g.fillRect(511+dx,959+dy,1,1);g.fillRect(515+dx,958+dy,1,1)}}});
  L({id:'fliegen'},[326,952,36,22],12,992+dy+.02,null,function(g,t){g.fillStyle='#15100c';for(var i=0;i<5;i++){var q=t*(3+i)+i*2;g.fillRect(Math.round(344+dx+Math.sin(q)*12+Math.sin(q*2.7)*3),Math.round(962+dy+Math.cos(q*1.3)*7),1,1)}});
  liste.push(function(){RATTE=bogen(56,12);var g=RATTE.getContext('2d');for(var k=0;k<2;k++){g.save();g.translate(10+k*28,1);ratteMalen(g,k);g.restore()}});
  L({id:'ratte'},[228,956,86,13],12,966+dy,null,function(g,t){var u=(t+3)%19;if(u>3.6)return;var v=u<1.4?u/1.4*.5:u<2.2?.5:.5+(u-2.2)/1.4*.5,k=u>1.4&&u<2.2?0:Math.floor(t*12)&1;g.drawImage(RATTE,k*28,0,28,12,Math.round(228+dx+v*57),956+dy,28,12)})
 }
 if(eigen)liste.push(function(){[S.R,S.F].forEach(function(c){if(c)c.width=0})});
 A.auf=function(){A.weg=false;A.teile.forEach(function(l){if(!A.fern||l.fern)K.leben(l)})};
 A.zu=function(){A.weg=true;A.teile.forEach(function(l){K.entferne(l.id)})};
 A.weite=function(f){if(A.fern===f)return;A.fern=f;A.teile.forEach(function(l){if(l.fern)l.fps=f?3:l.fps0;      /* weit weg alle im selben Takt: weniger Bilder, in denen neu gemalt wird */
  else if(!A.weg){if(f)K.entferne(l.id);else{l.fps=l.fps0;K.leben(l)}}})};
 A.bytes=function(){return T0.reduce(function(a,T){return a+(T.c?T.c.width*T.c.height*4:0)},0)};
 A.ende=function(){A.zu();T0.forEach(function(T){if(T.c){E.bytes-=T.c.width*T.c.height*4;T.c.width=0}})};
 return A}
// Für KH1: K = Instanz der Etage, x, y = Stelle von MASSE.x, MASSE.y dort; o.vorn = false: nur was im Raum ist, o.sofort: ohne Häppchen, o.S = {R: schon gemalter Raum ohne Ruhelagen}, o.fertig(): alles vorgezeichnet (KH1). Meldet an, sobald alles vorgezeichnet ist. → {auf, zu, ende, weite, teile}
function leben(K,x,y,o){o=o||{};var B=[],A=anmelden(K,x,y,Object.assign({kenn:'khh-innen'},o,{liste:B,S:o.S||null})),aus=false,ende=A.ende;A.ende=function(){aus=true;B.length=0;ende()};
 (function weiter(){if(aus)return;var t0=jetzt();while(B.length&&(o.sofort||jetzt()-t0<2))B.shift()();if(B.length)root.requestAnimationFrame(weiter);else{A.auf();if(o.fertig)o.fertig()}})();return A}

// ══════ Auf dem Spielfeld ══════
var A0=null,C=blatt(W,H),SR=null,SF=null,NC=null;
(function(g){g.save();g.translate(-X,-Y);for(var y=GT;y<GB;y+=4)R(g,GX-giebel(y),y,2*giebel(y),4,PUTZ);R(g,298,779,185,80,'#7a2d25');R(g,97,858,416,102,PUTZ);R(g,FEN.x,FEN.y,FEN.w,FEN.h,'#2a1e15');R(g,STF.x,STF.y,STF.w,STF.h,'#2a1e15');R(g,BOG.x,BOG.y+12,BOG.w,BOG.h-12,'#1a0f0a');R(g,TUER.x,TUER.y,TUER.w,TUER.h,'#2f6b57');g.restore()})(C.getContext('2d'));      // Ersatzbild, bis das Haus fertig ist
L4.bild({id:'khh-haus',ort:'medicus',x:X,y:Y,w:W,h:H,fy:FY,img:C,fuss:{x:95,y:870,w:420,h:90}});
L4.bild({id:'khh-matte',x:428,y:962,w:43,h:12,ebene:'boden',male:function(g){matte(g,-428,-962)}});
UMFELD.forEach(function(u){var b={id:'khh-'+u[0],x:u[1],y:u[2]-u[4],w:u[3],h:u[4]+2,fy:u[2],fuss:{x:u[1],y:u[2]-8,w:u[3],h:8},male:function(g){u[5](g,u[3],u[4])}};if(u[0]==='karre')b.id='khh-karren';L4.bild(b);L4.gehkarte.setze({x:u[1]-L4.RAND-4,y:u[2]-16,w:u[3]+2*L4.RAND+8,h:20},2)});
// Antippfläche und Anker folgen dem hohen Giebel, die Grundfläche (rect) bleibt
(function(){var o=L4.ortVon('medicus');if(!o)return;o.poly=[95,858,GX-12,GT-6,176,GT-28,212,GT-34,284,GT-6,286,780,484,778,520,858,524,995,83,995];o.anker={x:GX+20,y:690};o.box={x:83,y:690,w:441,h:305}})();
bau.push(function(){SR=blatt(W,H);SF=blatt(W,H)});
INNEN.forEach(function(f){bau.push(function(){verschoben([f],SR.getContext('2d'),0,0)})});VORN.concat(VORN2).forEach(function(f){bau.push(function(){verschoben([f],SF.getContext('2d'),0,0)})});
bau.push(function(){A0=anmelden(L4,X,Y,{S:{get R(){return SR},get F(){return SF}},liste:bau})});
function fertig(){if(E.bereit||bau.length)return;E.bereit=true;var g=C.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(SR,0,0);verschoben(RUHI,g,0,0);g.drawImage(SF,0,0);verschoben(RUHV,g,0,0);
 NC=blatt(320,60);E.bytes+=320*60*4;var n=NC.getContext('2d');n.translate(-112,-872);[FEN,STF].forEach(function(f){R(n,f.x,f.y,f.w,f.h,'#070a18')});n.globalCompositeOperation='destination-out';n.drawImage(SF,X,Y);n.globalCompositeOperation='source-over';R(n,419,880,6,11,'#1a1714');
 SR.width=SF.width=0;SR=SF=null;E.teile=A0.teile.length;A0.auf();weite();nachtPruefen();L4.neuZeichnen()}
L4._offen=function(){return(offen0?offen0():0)+bau.length};
L4._allesVorzeichnen=function(){if(alles0)alles0();while(bau.length)bau.shift()();fertig()};
function weite(){if(!A0||!E.bereit)return;var k=L4.kamera();if(!k.cw)return;var s=k.z*k.dpr,f=E.fern?s<FERN*1.1:s<FERN;if(f!==E.fern){E.fern=f;A0.weite(f)}}
function kern(){var S=root.AT3SPIEL;try{return S&&S.kern?S.kern():null}catch(e){return null}}
var NACHT=null;function stunde(){var k=kern(),z=k&&k.zustand;return z&&z.tick!=null?((z.tick|0)%12000)/500:12}
function nachtPruefen(){var h=stunde(),n=NACHT==null?h<6.3||h>=19.6:NACHT;if(!E.bereit||n===E.nacht)return;E.nacht=n;if(n)L4.bild({id:'khh-nacht',x:112,y:872,w:320,h:60,fy:FY+.015,img:NC,fuss:{x:112,y:950,w:300,h:8}});else L4.entferne('khh-nacht')}      // nachts brennt nur das Licht unten
var langsam=0;function takt(){if(!L4.laeuft||!L4.laeuft()){setTimeout(takt,500);return}
 if(bau.length){if(!offen0||offen0()===0){var t0=jetzt();while(bau.length&&jetzt()-t0<1)bau.shift()();var d=jetzt()-t0;E.bauMs+=d;E.schritte++;E.schrittMax=Math.max(E.schrittMax,d)}root.requestAnimationFrame(takt);return}
 fertig();weite();if(++langsam%8===0)nachtPruefen();setTimeout(takt,250)}
if(root.requestAnimationFrame)setTimeout(takt,200);

// ══════ Antippen der Schilder ══════
var TX=null;if(root.fetch)root.fetch(BASIS+'../sprache/medicushaus-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('KHH texts:',e)});
var SCHILDER=[['hammer',186,GT-10,70,40],['schaedel',168,737,64,70],['schild',138,812,125,43],['beil',299,760,42,20],['dachtafel',322,809,66,28],['sarg',441,824,52,13],['rohre',434,748,38,46],['buecher',112,874,42,55],['haken',154,871,74,20],['glaeser',164,892,66,38],['mosaik',112,935,117,13],['pfeil',240,866,67,15],['treppe',246,884,58,72],['stuhl',324,878,80,51],['aushang1',318,934,44,24],['aushang2',366,934,50,24],['null',473,875,36,45],['kreuz',440,866,18,26],['tuer',428,892,42,66],['matte',430,962,38,12],['rinne',304,860,212,9],['beet',106,948,84,42],['kiste',192,956,50,30],['karre',312,962,60,30],['bank',376,965,48,20],['fass',474,951,40,34],['weiser',84,940,28,42]];
function schildBei(px,py){var z=L4.kamera().z||1,p=Math.min(16,11/z),best=null,bd=1e9;for(var i=0;i<SCHILDER.length;i++){var s=SCHILDER[i];if(px<s[1]-p||px>s[1]+s[3]+p||py<s[2]-p||py>s[2]+s[4]+p)continue;var dx=Math.max(s[1]-px,0,px-s[1]-s[3]),dy=Math.max(s[2]-py,0,py-s[2]-s[4]),d=Math.hypot(dx,dy)*1000+s[3]*s[4]*.01;if(d<bd){bd=d;best=s[0]}}return best}
var ESC=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})},zuletzt={};
// Karte des Hauses mit dem Text des Schilds statt Name und Spruch, Knopf des Medicus bleibt
function lesen(id){var T=TX&&TX[id],K=root.L4TIPPEN,e=D.querySelector('#ludus4 .l4karte');if(!T||!K||!K.karte||!e||!K.karte('medicus',false))return false;var n=zuletzt[id]=((zuletzt[id]==null?-1:zuletzt[id])+1)%T.zeilen.length,k=e.querySelector('.l4zu');
 [].slice.call(e.querySelectorAll(':scope>b,:scope>br,:scope>span,:scope>.l4schild,:scope>.l4tafel,:scope>.leise')).forEach(function(q){q.remove()});if(k)k.insertAdjacentHTML('afterend','<b>'+ESC(T.name)+'</b><p class="l4schild">'+ESC(T.zeilen[n])+'</p>');e.dataset.khh=id;if(id==='hammer'||id==='schaedel')klopf();return true}
var treffer0=L4.treffer;L4.treffer=function(px,py){var t=treffer0(px,py);if(!TX||t&&(t.figur||t.ort.id!=='medicus'&&!t.ort.flach)||L4.kamera().z<1.1)return t;var s=schildBei(px,py);return s?{figur:{id:'medicus',khh:s,tippen:function(){if(!lesen(s)&&L4.karte)L4.karte('medicus')}}}:t};
function klopf(){KFLAG=true;return true}

root.L4MEDHAUS={MASSE:MASSE,innen:innen,vorn:vorn,dach:dach,umfeld:umfeld,leben:leben,klopf:klopf,schritte:{innen:INNEN.concat(RUHI),vorn:VORN.concat(VORN2),raum:INNEN,ruhe:RUHI,dach:VORN.slice(0,DACHENDE).concat(RUHV.slice(1),[function(g){hammerRuhe(g,0,0);balken(g,95,859,420,6,81)}])},mess:E,nacht:function(n){NACHT=n;nachtPruefen()},
 teile:function(){return A0?A0.teile:[]},schilder:SCHILDER,schildBei:schildBei,lesen:lesen,schlag:function(t){SA.t=-1;var s=schlag(t);return{hub:s.hub,nach:s.nach}},texte:function(){return TX},bytes:function(){return E.bytes+W*H*4+UMFELD.reduce(function(a,u){return a+u[3]*(u[4]+2)*4},0)}};
})(typeof self!=='undefined'?self:this);
