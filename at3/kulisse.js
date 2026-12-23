// WAS DIE DATEI TUT: Passende Hintergründe hinter den Gesichtern (AT3 Schritt GS5): hinter dem Gesicht eines Gladiators (gesicht.js) steht der Ort, an dem er gerade ist, statt immer der Arenamauer.
// Zwei Teile in einer Datei (wie gesicht.js):
//  · Kampfkern (Hintergrund): AT3KULISSEKERN.lege(k,id,yaw,deckung) legt die Kulisse hinter das fertige Gesicht. Jede wird einmal gezeichnet (188 × 104, je 14 Punkte Rand für die Kopfdrehung),
//    gemerkt (höchstens 12) und danach nur hingelegt. Wandmuster aus portraitbild.js (hintergrund), Farben und Formen aus den Räumen, die es schon gibt: Sklavenmarkt (haeuser-west.js),
//    Schmiede (haeuser-ost.js), Hof, Olivenbaum und Fahnen (boden.js), Medicus-Haus (medicushaus.js), Kaserne und Trainingskeller (unten/bausteine.js). Kein Mensch, kein Tier.
//  · Hauptkern: wo steht er? gladiator(id,wo) (Ludus, Tagesplan), park(id) (Karte), fest(name). Jede gibt eine Funktion zurück, die nahaufnahme.js zweimal je Sekunde fragt; '' = Arenamauer.
//    Gegner in der Aufstellung bekommen ihre Kulisse in gesicht.js knapp() aus der Herkunft (at3Herkunft), damit gehört sie zum Merkschlüssel des Standbilds.
// Die Kulisse folgt nur Ort und Tageszeit, nie Talent, Werten oder Charakter: Ungeprüfte verraten nichts. Ruhiger und dunkler als das Gesicht, dunkler Rand, dunkler Hof um den Kopf.
// Nichts gespeichert, kein Spielzufall, keine Wirkung auf Werte oder Kämpfe. Zahlen sind Vorschläge (Regel 11). Notausschalter ?gs5=0 (Arenamauer wie GS4).
(function(root){
'use strict';
var KERN=typeof root.importScripts==='function', NODE=typeof module!=='undefined'&&module.exports;
if(root.AT3KULISSE&&!KERN)return;
// n = draußen, also mit eigener Nacht (Kennung + '-n')
var LISTE={markt:{n:1},untersuchung:{},uebung:{n:1},schmiede:{n:1},hof:{n:1},keller:{},kaserne:{},kerker:{},krankenhaus:{},weg:{n:1},arbeit:{n:1},dorf:{n:1},stadt:{n:1},hafen:{n:1},wildnis:{n:1}};
function gibt(id){var m=/^([a-z]+)(-n)?$/.exec(id||'');return !!(m&&LISTE[m[1]]&&(!m[2]||LISTE[m[1]].n))}

// ══════ Kampfkern: zeichnen ══════
var B=188,H=104,RAND=14,MAX=12,MERK=new Map(),STAT={gezeichnet:0,gelegt:0,ms:0};
var O='#1d130b',HOLZ=['#6b4a2c','#7d5834','#8c6740','#5d4028'],STEIN=['#5e5247','#675a4d','#54493f','#716253','#4c4239'],FUGE='#2c2520',HELL=['#a89c80','#b5a98c','#998d73','#beb294'],
 PFL=['#a8905e','#b39a67','#9a8355','#bda473'],GRAU=['#77706a','#827b73','#6a645e','#8b847a'],DACH=['#9a3f2a','#a94a31','#86341f','#b4553a'],EISEN=['#3a3a3e','#6a6b71','#8f9096'],ROT='#8c241c',GOLD='#c49a3c',TUCH='#d2c6a4';
// Schrift 3 × 5, nur was auf den Schildern steht
var BU={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222','0':'25552','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34652','7':'71122','?':'61202','!':'22202','.':'00002','-':'00700','/':'11244',':':'02020',' ':'00000'};
function mix(a,b,k){function p(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}var x=p(a),y=p(b);return'#'+x.map(function(v,i){return Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')}).join('')}
function zf(a,b){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>13;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>15;h=Math.imul(h,0x27D4EB2F);return((h^h>>>16)>>>0)/4294967296}
// Zeichner einer Kulisse: x von −14 bis 174, sichtbar sind 0 bis 160, auf schmalen Karten 20 bis 140; der Kopf deckt etwa 47 bis 113 ab, die Schultern alles ab Zeile 84
function zeichner(q,n){var Z={n:n,q:q};
 function r(x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
 Z.r=r;
 // Wandmuster aus portraitbild.js in eigenen Farben; die 28 Punkte über 160 hinaus gespiegelt, damit keine Naht entsteht
 Z.muster=function(art,f,y,h){var P=root.AT3PORTRAIT,c=new root.OffscreenCanvas(160,104);if(P&&P._zeichner)P._zeichner.hintergrund({hintergrund:art,f:f,h:7919,roh:true},c);else{var k=c.getContext('2d');k.fillStyle=f[1];k.fillRect(0,0,160,104)}
  y=y||0;h=h||H-y;q.drawImage(c,0,0,160,h,-RAND,y,160,h);q.save();q.translate(292,0);q.scale(-1,1);q.drawImage(c,132,0,28,h,118,y,28,h);q.restore()};
 // Mauer oder Pflaster aus einzelnen Steinen
 Z.steine=function(x0,y0,w,h,F,fuge,bw,bh,s){r(x0,y0,w,h,fuge);for(var y=y0,j=0;y<y0+h;y+=bh,j++)for(var x=x0-(j&1)*bw*.5-zf(j,s)*3,i=0;x<x0+w;i++){var b=bw-3+Math.floor(zf(i*7+j,s+3)*6),c=F[Math.floor(zf(i,j*31+s)*F.length)],a=Math.max(x0,x),e=Math.min(x0+w,x+b-1),hh=Math.min(bh-1,y0+h-y);if(e>a){r(a,y,e-a,hh,c);r(a,y,e-a,1,mix(c,'#fff0d0',.12))}x+=b}};
 Z.kasten=function(x,y,w,h,c){r(x-1,y-1,w+2,h+2,O);r(x,y,w,h,c);r(x,y,w,1,mix(c,'#fff0d0',.22));r(x+w-1,y+1,1,h-1,mix(c,'#140c08',.3));r(x,y+h-1,w,1,mix(c,'#140c08',.3))};
 Z.linie=function(x0,y0,x1,y1,c,d,hang){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(var i=0;i<=n;i++){var u=i/n;r(x0+(x1-x0)*u,y0+(y1-y0)*u+(hang||0)*4*u*(1-u),d||1,d||1,c)}};
 Z.seil=function(x0,y0,x1,y1,hang){Z.linie(x0,y0+1,x1,y1+1,O,3,hang);Z.linie(x0,y0,x1,y1,'#a88c58',2,hang);var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(var i=0;i<n;i+=3){var u=i/n;r(x0+(x1-x0)*u,y0+(y1-y0)*u+hang*4*u*(1-u),1,2,'#6f5932')}};
 Z.kette=function(x,y,n){for(var i=0;i<n;i++){var a=y+i*4;if(i&1){r(x+1,a,1,5,EISEN[2]);r(x+2,a,1,5,EISEN[0])}else{r(x,a,4,5,O);r(x,a,3,4,EISEN[1]);r(x+1,a+1,1,2,O);r(x,a,1,3,EISEN[2])}}};
 Z.schrift=function(s,x,y,c){for(var i=0;i<s.length;i++){var g=BU[s[i]]||BU[' '];for(var j=0;j<5;j++){var v=+g[j];for(var k=0;k<3;k++)if(v&(4>>k))r(x+i*4+k,y+j,1,1,c)}}};
 // Schild aus Brettern: Zeilen je höchstens 6 Zeichen, damit es auf schmalen Karten zu lesen ist
 Z.schild=function(x,y,L,c,f){var w=0;L.forEach(function(s){w=Math.max(w,s.length*4+3)});var h=L.length*7+3;Z.kasten(x,y,w,h,c||HOLZ[2]);r(x+1,y+1,1,1,EISEN[2]);r(x+w-2,y+1,1,1,EISEN[2]);L.forEach(function(s,i){Z.schrift(s,x+2+Math.floor((w-3-s.length*4+1)/2),y+2+i*7,f||'#2a180c')});return w};
 Z.gras=function(y0,h,s){r(-RAND,y0,B,h,'#5e6b34');for(var i=0;i<B*h/9;i++)r(-RAND+zf(i,s)*B,y0+zf(i,s+1)*h,1+zf(i,s+2)*3,1,zf(i,s+3)<.5?'#6d7a3e':'#4e5b2b')};
 Z.himmel=function(h){var a=n?'#4a5a80':'#7fa0ac',b=n?'#6a7698':'#a9b8ac',y;for(y=0;y<h;y+=4){var k=y/h;r(-RAND,y,B,4,mix(a,b,Math.round(k*5)/5));for(var x=-RAND+(y%8?0:2);x<174;x+=4)if(Math.floor(k*5)!==Math.floor((k+4/h)*5))r(x,y+3,2,1,mix(a,b,Math.round(k*5+1)/5))}
  if(n){for(var i=0;i<26;i++)r(-RAND+zf(i,91)*B,zf(i,92)*h,1,1,'#ffffff')}else for(i=0;i<3;i++){var cx=[4,128,60][i],cy=[9,5,1][i];r(cx,cy,26,3,'#c4cabc');r(cx+5,cy-2,14,2,'#c4cabc');r(cx+3,cy+3,18,1,'#98aaa6')}};
 Z.zypresse=function(x,y,h){for(var i=0;i<h;i++){var u=i/h,w=Math.round(1+9*Math.sin(Math.min(1,u*1.25)*Math.PI*.62)+zf(i,x)*2);r(x-w/2-1,y-h+i,w+2,1,O);r(x-w/2,y-h+i,w,1,'#36523c');r(x-w/2,y-h+i,w*.35,1,'#4a6a4c')}r(x-1,y,3,4,'#4a3423')};
 // Laub in Ballen: Umriss, Schatten, Grund, Licht links oben
 Z.laub=function(L,F){[[1.5,0,O],[0,0,F[0]],[-1.6,-1.2,F[1]],[-4.2,-2.6,F[2]]].forEach(function(e,j){L.forEach(function(b){var R=b[2]+e[0];if(R<1)return;for(var y=-R;y<=R;y++){var w=Math.sqrt(R*R-y*y)*1.25;r(b[0]+e[1]-w,b[1]+e[1]*.8+y,w*2+zf(y+50|0,j)*1.5,1,e[2])}})})};
 Z.dach=function(x,y,w,h,schraeg){for(var j=0;j*4<h;j++){var a=x+(schraeg||0)*(1-j*4/h),e=x+w-(schraeg||0)*(1-j*4/h);for(var i=0,u=a-(j&1)*3;u<e;u+=6,i++){var c=DACH[Math.floor(zf(i,j+x|0)*4)],l=Math.max(a,u),rr=Math.min(e,u+5);if(rr>l){r(l,y+j*4,rr-l,4,c);r(l,y+j*4+3,rr-l,1,'#5a2013')}}}
  for(i=0;i<w;i+=6)r(x+i,y+h-1,5,1+Math.round(zf(i,x|0)*2),DACH[Math.floor(zf(i,5)*4)]);r(x,y+h+2,w,1,'#2a1710')};
 Z.fenster=function(x,y,w,h){r(x-1,y-1,w+2,h+2,O);r(x,y,w,h,n?'#e8b45a':'#2c241e');r(x+w/2-.5,y,1,h,HOLZ[3]);r(x,y+h/2,w,1,HOLZ[3]);r(x-2,y+h,w+4,2,HOLZ[2]);if(n)Z.licht.push([x+w/2,y+h/2,20,.5])};
 Z.licht=[];Z.fackel=function(x,y){r(x-1,y,3,12,O);r(x,y,1,11,HOLZ[1]);r(x-2,y-1,5,2,EISEN[0]);r(x-2,y-6,5,5,'#b4481e');r(x-1,y-8,3,6,'#e0902c');r(x,y-6,1,3,'#ffe08a');Z.licht.push([x,y-5,40,.62])};
 Z.lampe=function(x,y){r(x+2,y-4,1,4,EISEN[0]);r(x-1,y-1,7,10,O);r(x,y,5,8,n?'#f0b848':'#6e6148');r(x+2,y,1,8,EISEN[0]);if(n)Z.licht.push([x+2,y+4,34,.6])};
 return Z}

var BILD={
 // Sklavenmarkt: Bretterwand, rot-weißes Sonnendach, Seil, Ketten mit Handschellen
 markt:function(Z){var r=Z.r,i,x;Z.muster('bretter',['#3f2814','#69491f','#8c602e']);
  r(-RAND,63,B,5,O);r(-RAND,64,B,3,HOLZ[1]);r(-RAND,64,B,1,HOLZ[2]);
  for(x=-RAND,i=0;x<174;x+=11,i++){var c=i&1?TUCH:'#a3352c';r(x,0,11,11,c);r(x,0,1,11,mix(c,'#140c08',.2));r(x,11,10,3+Math.round(zf(i,3)*2),mix(c,'#140c08',.16))}r(-RAND,10,B,1,'#6e2018');r(-RAND,17,B,2,'rgba(20,12,6,.5)');
  Z.seil(-RAND,24,46,21,7);Z.seil(112,20,174,27,6);
  r(27,31,8,3,O);r(28,31,6,2,EISEN[1]);Z.kette(29,33,6);[[24,56],[33,56]].forEach(function(p){r(p[0]-1,p[1],9,9,O);r(p[0],p[1]+1,7,7,EISEN[1]);r(p[0],p[1]+1,7,1,EISEN[2]);r(p[0]+2,p[1]+3,3,3,'#3a2814')});r(30,55,4,2,EISEN[0]);
  Z.kette(-3,29,8);Z.linie(121,24,121,33,'#a88c58');Z.linie(137,24,137,33,'#a88c58');Z.schild(118,33,['AS IS']);Z.schild(118,47,['ONE','OWNER'],'#b79a62','#6e1a14');
  for(i=0;i<5;i++)r(8+i*3-(i===4?14:0),40+(i===4?4:0),i===4?16:1,i===4?1:9,'#c9b98e');      // fünf Striche Kreide: verkauft
  Z.lampe(150,22)},
 // Untersuchungsraum im Medicus-Haus: petrolfarbene Bretter, Messlatte, Säge, Zange und Hammer, Kreidetafel
 untersuchung:function(Z){var r=Z.r,i,y;Z.steine(-RAND,0,B,H,['#2f4a4a','#365452','#2a4242','#3c5c58'],'#1a2a2a',20,8,5);r(-RAND,70,B,3,O);r(-RAND,71,B,H,'#4a5c56');for(i=0;i<B/8;i++)for(y=0;y<4;y++)if((i+y)&1)r(-RAND+i*8,74+y*8,8,8,'#2c3a38');
  // Messlatte: eine Marke, die niemand erreichen will
  Z.kasten(27,2,9,74,'#b79a62');for(i=0;i<18;i++)r(27,5+i*4,i%5===0?6:3,1,'#3a2612');Z.schrift('6',32,14,'#3a2612');Z.schrift('5',32,34,'#3a2612');Z.schrift('4',32,54,'#3a2612');r(20,27,22,3,O);r(21,27,20,2,ROT);
  Z.kasten(-8,14,26,22,'#24302c');Z.schrift('EYES 2',-7,17,'#c8c8b8');Z.schrift('EARS 1',-7,25,'#c8c8b8');Z.linie(-6,33,14,32,'#9aa396');
  // Leiste mit Instrumenten
  r(112,17,64,4,O);r(112,17,64,3,HOLZ[1]);[118,128,137,150,162].forEach(function(x){r(x,20,1,3,EISEN[2])});
  r(116,23,5,9,O);r(117,23,3,8,HOLZ[2]);r(114,31,9,25,O);r(115,32,6,23,'#8f9a98');r(115,32,1,23,'#b8c2bc');for(i=0;i<8;i++)r(121,33+i*3,2,1,'#8f9a98');r(116,48,4,7,'#7a2a22');      // Säge, benutzt
  r(126,22,5,30,O);r(127,23,3,28,HOLZ[1]);r(123,48,11,9,O);r(124,49,9,7,HOLZ[0]);r(124,49,9,1,HOLZ[2]);      // Holzhammer: die Betäubung
  Z.linie(136,24,140,42,EISEN[2],2);Z.linie(141,24,137,42,EISEN[1],2);r(135,42,3,8,EISEN[1]);r(140,42,3,8,EISEN[2]);
  Z.schild(118,60,['NEXT!'],'#d2c096','#7a1a14');Z.kasten(148,34,16,22,'#8fa58c');r(151,38,10,14,'#5c7a5a');r(153,42,5,5,'#d8d2b4');r(155,44,1,1,'#1d130b');Z.licht.push([20,-4,60,.3])},
 // Krankenhaus unter Tage: gekalkte Steine, Vorhang mit rotem Handabdruck wie oben im Haus, Regal, Krücke, Bett
 krankenhaus:function(Z){var r=Z.r,i,x;Z.steine(-RAND,0,B,H,['#6c6a5e','#757266','#626056','#7c796b'],'#403e36',22,11,9);r(-RAND,0,B,4,'#33291f');for(i=0;i<4;i++)r(-8+i*52,0,7,8,HOLZ[3]);
  r(-RAND,9,60,3,O);r(-RAND,10,60,1,EISEN[2]);for(x=-12,i=0;x<44;x+=7,i++){r(x,12,7,58-(i%3),'#a49c80');r(x,12,2,58-(i%3),'#b8b094');r(x+5,12,2,58-(i%3),'#827b64');r(x+3,10,1,3,EISEN[0])}r(-13,70,57,1,'#4e4a3c');
  var hx=26,hy=34;r(hx,hy+7,11,10,ROT);r(hx-3,hy+8,3,3,ROT);r(hx-4,hy+6,2,3,ROT);for(i=0;i<4;i++)r(hx+i*3,hy+(i===0||i===3?2:0),2,8,ROT);r(hx+2,hy+17,1,7,ROT);r(hx+7,hy+17,1,12,ROT);r(hx+7,hy+30,1,2,ROT);
  r(112,27,62,4,O);r(112,27,62,3,HOLZ[1]);[[115,'#6b8a5c'],[123,'#8a5a3a'],[131,'#5a7a86'],[146,'#6b8a5c'],[156,'#8a7a3a']].forEach(function(f){r(f[0]-1,15,7,12,O);r(f[0],17,5,10,f[1]);r(f[0]+1,14,3,3,'#b8a070');r(f[0],17,1,9,mix(f[1],'#ffffff',.3))});
  Z.schild(118,35,['BED 7','FREE','AGAIN'],'#c4b48a','#2a180c');
  r(118,62,60,3,O);r(118,63,60,1,HOLZ[2]);r(116,58,4,28,O);r(117,59,2,26,HOLZ[1]);r(121,65,56,9,'#a49c80');r(121,65,56,1,'#c2ba9c');r(121,72,56,2,'#7a2a22');      // Bett, frisch bezogen, fast
  Z.linie(150,34,158,60,HOLZ[2],2);r(145,32,9,2,HOLZ[2]);Z.licht.push([60,-6,70,.26])},
 // Kaserne: brauner Stein, Stockbetten mit bunten Decken, Kerze, Tage an der Wand gezählt
 kaserne:function(Z){var r=Z.r,i;Z.steine(-RAND,0,B,H,STEIN,FUGE,24,12,13);
  function bett(x,y,w,c){r(x,y,w,16,'#1a130d');r(x+2,y+6,13,7,'#b8aa84');r(x+2,y+6,13,1,'#d0c49c');for(var u=0;u<w-16;u++){var h=7+Math.round(Math.sin(u*.21)*1.5+zf(u,x|0));r(x+16+u,y+14-h,1,h,u%9===0?mix(c,'#140c08',.25):c);r(x+16+u,y+14-h,1,1,mix(c,'#fff0d0',.2))}r(x,y+14,w,5,O);r(x,y+15,w,3,HOLZ[1]);r(x,y+15,w,1,HOLZ[2])}
  bett(-14,20,58,'#5a4a78');bett(-14,46,58,'#4c6a50');bett(116,20,60,'#7a4238');bett(116,46,60,'#46607a');r(26,52,5,4,'#8a7a4a');Z.linie(27,53,31,55,'#d8c499');
  [[40,8],[114,8]].forEach(function(p){r(p[0]-1,p[1],7,80,O);r(p[0],p[1]+1,5,79,HOLZ[1]);r(p[0],p[1]+1,1,79,HOLZ[2]);r(p[0]-1,p[1]-2,7,3,HOLZ[0])});
  Z.schild(9,3,['SHH!'],HOLZ[2]);for(i=0;i<9;i++)r(123+i*3+(i>4?3:0),6,1,7,'#a89c84');Z.linie(121,11,137,8,'#a89c84');      // gezählte Tage, dann hört es auf
  r(150,38,6,2,EISEN[0]);r(152,33,2,5,'#d8d0b0');r(152,30,2,3,'#ffc860');Z.licht.push([153,31,42,.5]);Z.licht.push([20,-8,50,.2])},
 // BG7 Zelle im Encore Wing: grober Stein, Wandbrett mit Kerze, Kette, gezählte Tage, Stroh
 kerker:function(Z){var r=Z.r,i;Z.steine(-RAND,0,B,H,STEIN,FUGE,20,11,71);r(-RAND,0,B,5,'#17120f');for(i=0;i<26;i++)r(-RAND+zf(i,3)*B,20+zf(i,4)*70,2+zf(i,5)*5,1,'#3c4a34');
  r(-10,42,42,5,O);r(-9,43,40,3,HOLZ[1]);r(-9,43,40,1,HOLZ[2]);r(-6,47,3,5,O);r(24,47,3,5,O);r(17,34,5,8,'#e6dcc0');r(17,34,1,8,'#fff6da');r(15,41,9,2,'#7a5c20');r(19,28,2,5,'#ffc860');r(19,29,1,3,'#fff2b0');Z.licht.push([19,29,46,.55]);
  r(0,37,10,5,O);r(1,38,8,3,'#8a6a44');Z.kette(136,10,9);r(132,46,11,8,O);r(133,47,9,6,EISEN[1]);r(135,49,5,4,'#17120f');
  for(i=0;i<9;i++)r(116+i*3+(i>4?3:0),66,1,8,'#a89c84');Z.linie(114,72,129,68,'#a89c84');for(i=0;i<46;i++)r(-RAND+zf(i,8)*B,90+zf(i,9)*13,5,1,i&1?'#a08c52':'#6f6138')},
 // Trainingskeller: brauner Stein, Fackel, Strohpuppe mit Eimerhelm, Ständer mit Holzwaffen
 keller:function(Z){var r=Z.r,i,y;Z.steine(-RAND,0,B,H,STEIN,FUGE,26,12,21);r(-RAND,0,B,3,'#17120f');r(-RAND,76,B,30,'#3a2c1e');for(i=0;i<40;i++)r(-RAND+zf(i,5)*B,76+zf(i,6)*10,4,1,'#8a7a4a');
  // Strohpuppe
  r(30,54,5,26,O);r(31,54,3,26,HOLZ[1]);r(10,34,44,5,O);r(11,35,42,3,HOLZ[1]);for(i=0;i<5;i++){r(8-i%2,32+i*2,6,1,'#c9a24a');r(48+i%2,32+i*2,3,1,'#c9a24a')}
  r(22,30,21,27,O);r(23,31,19,25,'#8f7440');for(i=0;i<22;i++)r(23+zf(i,1)*17,31+zf(i,2)*24,2,1,zf(i,3)<.5?'#ab8c4e':'#6e5830');r(23,42,19,2,'#5a4024');Z.kasten(27,46,7,6,'#5c6a70');Z.linie(35,33,41,40,'#3a2612');
  r(23,12,19,18,O);r(24,13,17,16,EISEN[1]);r(24,13,3,16,EISEN[2]);r(37,13,4,16,EISEN[0]);r(26,20,5,2,O);r(33,20,5,2,O);r(23,12,19,2,EISEN[2]);Z.linie(22,14,32,5,EISEN[0]);Z.linie(32,5,42,14,EISEN[0]);      // Eimer als Helm
  // Ständer
  r(113,60,60,5,O);r(113,61,60,3,HOLZ[1]);r(113,30,60,4,O);r(113,31,60,2,HOLZ[1]);[118,128,138,148,160].forEach(function(x,j){var l=[46,40,52,44,48][j],o=70-l;r(x-1,o,5,l,O);r(x,o+1,3,l-2,HOLZ[2]);r(x,o+1,1,l-2,'#a88050');if(j%2===0){r(x-4,56,11,4,O);r(x-3,57,9,2,HOLZ[1])}else{r(x-2,o-5,7,8,O);r(x-1,o-4,5,6,EISEN[1])}});
  Z.fackel(144,16);Z.schild(-10,8,['HIT','HIM'],'#24302c','#c8c8b8')},
 // Schmiede auf dem Spielfeld: grauer Bruchstein, glühende Esse, Hufeisen, Zange, Amboss
 schmiede:function(Z){var r=Z.r,i;Z.steine(-RAND,0,B,H,GRAU,'#3f3a35',15,8,31);r(-RAND,0,B,9,O);r(-RAND,0,B,8,HOLZ[3]);for(i=0;i<8;i++){r(-10+i*24,0,1,8,O);r(-RAND+i*24,2,20,1,HOLZ[1])}
  r(110,20,64,54,O);r(111,21,64,53,'#98917f');Z.steine(111,21,64,8,HELL,'#5a5446',14,8,3);r(118,30,60,40,'#140c08');r(121,56,54,14,'#7a2410');r(124,54,48,8,'#c24a16');for(i=0;i<16;i++)r(122+zf(i,8)*48,51+zf(i,9)*11,3,3,zf(i,7)<.4?'#ffc850':'#e87820');r(118,68,60,3,EISEN[0]);Z.licht.push([146,54,54,.6]);
  Z.schild(120,8,['HOT','TOO'],HOLZ[2]);
  r(-RAND,20,58,4,O);r(-RAND,21,58,2,HOLZ[1]);
  [[24,26],[36,30]].forEach(function(p){r(p[0],p[1],9,10,O);r(p[0]+1,p[1]+1,7,8,EISEN[1]);r(p[0]+3,p[1]+3,3,8,'#5e5850');r(p[0]+1,p[1]+1,1,7,EISEN[2]);r(p[0]+4,p[1]-4,1,4,EISEN[2])});
  Z.linie(12,24,16,50,EISEN[1],2);Z.linie(18,24,14,50,EISEN[2],2);r(12,48,3,8,EISEN[1]);r(16,48,3,8,EISEN[1]);Z.linie(0,24,0,54,HOLZ[2],3);r(-5,50,13,8,O);r(-4,51,11,6,EISEN[1]);
  r(16,60,32,9,O);r(17,61,30,6,EISEN[1]);r(17,61,30,1,EISEN[2]);r(10,61,8,4,EISEN[1]);r(26,68,14,9,EISEN[0]);r(20,76,26,10,HOLZ[0]);r(20,76,26,1,HOLZ[2])},      // Amboss; das zweite Hufeisen passt zu keinem Pferd
 // Übungsplatz: helle Ludusmauer, rote Fahnen mit Goldkreuz, Holzschwerter in der Tonne, zerhackter Pfahl
 uebung:function(Z){var r=Z.r,i;Z.himmel(26);Z.steine(-RAND,18,B,34,HELL,'#6e654f',16,8,41);for(i=0;i<9;i++){r(-RAND+i*22,11,13,8,'#6e654f');r(-RAND+i*22,11,12,7,HELL[i%4])}Z.gras(52,14,3);Z.steine(-RAND,64,B,40,PFL,'#6f5d38',12,6,43);
  [22,128].forEach(function(x,j){r(x-1,5,5,78,O);r(x,6,3,77,HOLZ[1]);r(x,6,1,77,HOLZ[2]);r(x-3,2,9,3,GOLD);r(x,-1,3,9,GOLD);r(x+2,13,17,23,O);r(x+3,14,15,21,'#96281f');r(x+3,14,3,21,'#a93a2c');for(i=0;i<5;i++)r(x+3+i*3,35,2,1+Math.round(zf(i,j)*3),'#96281f');r(x+8,21,5,5,GOLD);if(j)r(x+13,28,4,5,'#7d2018')});
  r(33,50,13,30,O);r(34,51,11,29,HOLZ[1]);r(34,51,2,29,HOLZ[2]);for(i=0;i<8;i++)Z.linie(35,54+i*3,38+zf(i,2)*6,53+i*3+zf(i,3)*3,'#3a2612');      // Pfahl: hat bisher jeden Kampf gewonnen
  Z.linie(116,38,121,62,'#a88050',2);Z.linie(124,36,124,62,HOLZ[2],2);r(112,42,9,2,HOLZ[0]);r(121,41,8,2,HOLZ[0]);r(112,60,20,22,O);r(113,61,18,20,HOLZ[0]);r(113,61,3,20,HOLZ[2]);r(113,65,18,2,EISEN[1]);r(113,75,18,2,EISEN[1]);Z.schild(118,66,['SORRY'],HOLZ[2])},
 // Hof: Olivenbaum im Steinkranz, weißes Haus mit rotem Dach, Pflaster, Bank
 hof:function(Z){var r=Z.r,i;Z.himmel(34);Z.gras(32,26,9);r(110,22,70,34,O);r(111,22,70,33,'#b8ab8a');for(i=0;i<14;i++)r(112+zf(i,4)*56,24+zf(i,5)*28,5,1,'#a3967a');Z.dach(106,4,76,18,6);Z.fenster(120,30,10,13);Z.fenster(146,30,10,13);r(110,53,70,4,'#8a8068');
  Z.steine(-RAND,56,B,48,PFL,'#6f5d38',13,6,51);
  r(12,38,9,26,O);r(13,38,7,26,'#6a5238');r(13,38,2,26,'#83694a');Z.linie(16,44,30,30,'#6a5238',3);Z.laub([[0,22,12],[17,15,14],[33,24,10],[-9,30,8],[24,29,9]],['#3f5a44','#56745a','#6f8c6a']);r(-10,62,50,7,O);r(-9,62,48,6,'#8f887a');for(i=0;i<8;i++)r(-9+i*6,62,1,6,'#5e584c');r(-9,62,48,1,'#aaa392');
  Z.kasten(114,64,46,4,HOLZ[2]);r(118,69,3,10,HOLZ[0]);r(152,69,3,10,HOLZ[0]);Z.schild(125,56,['WET'],'#c4b48a','#7a1a14')},      // frisch gestrichen, womit auch immer
 // Parkweg: Kies, Hecke, Zypressen, Wegweiser
 weg:function(Z){var r=Z.r,i;Z.himmel(44);Z.zypresse(4,56,50);Z.zypresse(158,56,46);Z.zypresse(40,54,30);for(i=0;i<34;i++){var x=-RAND+i*6;r(x,42-zf(i,3)*4,7,20,O)}for(i=0;i<34;i++){x=-RAND+i*6;var y=43-zf(i,3)*4;r(x,y,6,20,'#46603a');r(x,y,4,2,'#5d7a4a');r(x+zf(i,6)*4,y+6+zf(i,7)*8,2,1,'#34492c')}
  Z.gras(60,44,7);for(i=0;i<44;i++){var w=60+i*2.2;r(80-w/2,60+i,w,1,i%3?'#a08a5e':'#94804f')}for(i=0;i<60;i++)r(30+zf(i,1)*100,64+zf(i,2)*40,2,1,'#786640');
  r(128,20,6,66,O);r(129,21,4,65,HOLZ[1]);r(129,21,1,65,HOLZ[2]);Z.schild(118,27,['ARENA'],HOLZ[2]);Z.schild(120,41,['EXIT?'],HOLZ[2]);Z.schild(118,55,['GRAVE'],'#b79a62');
  r(27,44,5,40,O);r(28,45,3,39,EISEN[0]);Z.lampe(27,34)},
 // Arbeitsplatz: Gerüst, Bretterstapel, Steinquader am Seil, Tafel
 arbeit:function(Z){var r=Z.r,i,j;Z.himmel(54);Z.gras(52,14,15);r(-RAND,62,B,44,'#8a7048');for(i=0;i<60;i++)r(-RAND+zf(i,1)*B,63+zf(i,2)*40,3,1,zf(i,3)<.5?'#9c8154':'#745c38');
  Z.steine(108,30,70,36,HELL,'#6e654f',14,8,61);for(i=0;i<6;i++)r(108+i*13,26-(i*5%7),12,8,HELL[i%4]);      // angefangene Mauer
  [-4,24,44,116,148].forEach(function(x){r(x-1,0,5,82,O);r(x,0,3,82,HOLZ[1]);r(x,0,1,82,HOLZ[2])});r(-RAND,20,62,5,O);r(-RAND,21,62,3,HOLZ[2]);r(108,14,70,5,O);r(108,15,70,3,HOLZ[2]);Z.linie(-2,56,24,24,HOLZ[0],2);[[24,20],[44,20],[116,14],[148,14]].forEach(function(p){r(p[0]-1,p[1]-1,5,7,'#a88c58');r(p[0]-1,p[1]+1,5,1,'#6f5932')});
  Z.linie(34,0,34,36,'#a88c58',2);Z.kasten(27,36,15,12,'#98917f');r(27,41,15,1,'#a88c58');r(34,36,1,12,'#a88c58');      // hängt genau über der Pause
  for(i=0;i<4;i++)for(j=0;j<2;j++){r(-12+j*20+i%2*3,62+i*5,24,5,O);r(-11+j*20+i%2*3,62+i*5,22,4,HOLZ[(i+j)%3])}Z.schild(122,40,['SAFE','DAYS','0'],'#24302c','#c8c8b8')},
 // Dorf: Strohdächer, Lehm, Zaun, Hügel, Brunnen
 dorf:function(Z){var r=Z.r,i,j;Z.himmel(44);for(i=0;i<B;i++){var h=12+Math.sin(i*.045)*7+Math.sin(i*.11)*2;r(-RAND+i,46-h,1,h+6,'#5f7050')}Z.gras(48,56,19);
  function huette(x,w,y){r(x-1,y,w+2,34,O);r(x,y,w,33,'#96764c');for(var k=0;k<16;k++)r(x+zf(k,x)*w*.9,y+zf(k,x+1)*30,4,1,'#84663e');r(x,y+10,w,2,'#5a4024');r(x+w*.5,y,2,33,'#5a4024');for(j=0;j<22;j++){var b=j*.9;r(x-6-b*.35+4,y-20+j,w+4+b*.7,1,j%5===4?'#6e5a30':'#9a8248')}for(k=0;k<w+12;k+=2)r(x-6+k,y+1,2,1+Math.round(zf(k,x)*4),k%4?'#9a8248':'#7c6838');for(k=0;k<26;k++)r(x-4+zf(k,2)*(w+6),y-18+zf(k,3)*17,1,3,'#b59c5c')}
  huette(-12,48,34);huette(120,56,30);r(18,44,10,23,O);r(19,45,8,22,'#2c1e14');Z.fenster(128,40,8,8);for(i=0;i<16;i++){r(-RAND+i*12,66,4,18,O);r(-RAND+i*12,67,3,16,HOLZ[2])}r(-RAND,71,B,3,HOLZ[1]);Z.linie(110,71,122,76,HOLZ[1],3);Z.schild(120,52,['POP','31'],HOLZ[2]);Z.linie(121,65,130,61,'#7a1a14')},      // Einwohner durchgestrichen
 // Stadt: Säulen, Bogen des Aquädukts, helle Häuser mit roten Dächern, Wäscheleine
 stadt:function(Z){var r=Z.r,i,j;Z.himmel(60);r(-RAND,12,B,5,'#8f866e');for(i=0;i<6;i++){r(-10+i*32,17,8,30,'#9c937a');r(-10+i*32,17,2,30,'#b0a78c');for(j=0;j<6;j++){r(-2+i*32,17+j,6-j,1,'#9c937a');r(22+i*32-(6-j),17+j,6-j,1,'#9c937a')}}r(-RAND,11,B,1,'#b5ab90');for(i=0;i<8;i++){var hh=8+zf(i,5)*12;r(40+i*10,60-hh,11,hh+16,HELL[i%4]);r(40+i*10,58-hh,11,3,DACH[i%4]);r(43+i*10,64-hh,3,4,'#4a4236')}
  r(-RAND,40,60,66,O);r(-RAND,40,59,66,'#b8a988');Z.dach(-20,26,68,15,4);Z.fenster(4,50,9,12);Z.fenster(28,50,9,12);r(110,46,70,60,O);r(111,46,70,60,'#a8926e');Z.dach(108,32,72,15,4);Z.fenster(144,56,9,12);
  r(117,20,14,3,'#c0b699');r(119,23,10,60,O);r(120,23,8,60,'#b5ab90');r(120,23,2,60,'#cbc2a6');r(125,23,1,60,'#8f866e');r(117,80,14,4,'#c0b699');
  Z.linie(-10,46,46,44,'#6f5932',1,3);[[2,TUCH],[14,'#8a4a3c'],[27,'#6a7f86'],[38,TUCH]].forEach(function(t,k){r(t[0],48,8,10+k%2*3,t[1]);r(t[0],48,1,10,mix(t[1],'#ffffff',.25))});r(16,52,2,2,'#5a1410');r(-RAND,74,B,30,'#8a7d62');Z.schild(127,70,['TAX'],'#c4b48a','#7a1a14')},
 // Hafen: Wasser, Masten, Netz, Kisten, Poller
 hafen:function(Z){var r=Z.r,i,j;Z.himmel(40);r(-RAND,38,B,30,'#4e7478');for(i=0;i<70;i++)r(-RAND+zf(i,1)*B,39+zf(i,2)*27,4+zf(i,3)*7,1,zf(i,4)<.5?'#648a8a':'#3e6066');
  [[10,1],[142,-1]].forEach(function(p){var x=p[0];r(x-1,0,5,48,O);r(x,0,3,48,HOLZ[1]);r(x-22,8,48,3,HOLZ[0]);r(x-20,11,44,15,'#a89c7c');r(x-20,11,44,2,'#8c8064');for(j=0;j<3;j++)r(x-6+j*14,11,1,15,'#8c8064');Z.linie(x+1,0,x+30*p[1],44,'#6f5932');r(x-24,46,54,3,HOLZ[2]);for(j=0;j<10;j++)r(x-23+j,49+j,52-2*j,1,j%4?HOLZ[0]:HOLZ[3])});
  r(-RAND,64,B,40,HOLZ[0]);for(i=0;i<16;i++)r(-RAND+i*12,64,1,40,O);r(-RAND,64,B,2,HOLZ[2]);for(i=0;i<9;i++){Z.linie(22+i*3,50,16+i*4,70,'#8c7a50');Z.linie(16,52+i*2,46,51+i*2,'#8c7a50')}Z.kasten(118,56,20,17,HOLZ[2]);Z.linie(119,57,137,72,HOLZ[0]);Z.kasten(136,62,18,14,HOLZ[1]);Z.schild(118,40,['FISH?'],'#c4b48a','#2a180c')},
 // Wildnis: Berge, dunkle Tannen, Findlinge, Rinderschädel am Pfahl, erloschenes Feuer
 wildnis:function(Z){var r=Z.r,i,j;Z.himmel(50);for(i=0;i<B;i++){var h=Math.max(20-Math.abs(i-40)*.6,28-Math.abs(i-128)*.7,6)+zf(i>>1,3)*2;r(-RAND+i,46-h,1,h,'#68706c');if(h>19)r(-RAND+i,46-h,1,3,'#a8aca2')}
  function tanne(x,y,s){for(var k=0;k<4;k++)for(j=0;j<s*.34;j++){var w=1+k*s*.045+j*.42;r(x-w-1,y-s+k*s*.22+j,w*2+2,1,O);r(x-w,y-s+k*s*.22+j,w*2,1,'#32483a');r(x-w,y-s+k*s*.22+j,w*.6,1,'#425c48')}r(x-1,y-2,4,7,'#3a2818')}
  [[-8,58,44],[8,60,56],[34,58,46],[118,60,50],[140,58,58],[162,60,48]].forEach(function(t){tanne(t[0],t[1],t[2])});Z.gras(58,46,23);[[14,72,17,'#6e6a60'],[150,72,20,'#66625a']].forEach(function(s){for(j=0;j<s[2]*.7;j++){var w=Math.sqrt(1-Math.pow(1-j/(s[2]*.7),2))*s[2];r(s[0]-w,s[1]-s[2]*.7+j,w*2,1,s[3]);r(s[0]-w,s[1]-s[2]*.7+j,w*.6,1,'#857f72')}});
  r(125,36,5,48,O);r(126,37,3,47,HOLZ[1]);r(119,26,17,8,O);r(120,27,15,6,'#c2b696');r(122,33,11,11,O);r(123,33,9,10,'#c2b696');r(123,33,2,10,'#d6ccae');r(123,31,3,3,O);r(129,31,3,3,O);r(126,38,3,2,O);Z.linie(119,28,113,20,'#a89c7c',2);Z.linie(136,28,141,20,'#a89c7c',2);Z.schild(24,58,['CAMP'],HOLZ[2]);Z.linie(22,62,46,59,'#7a1a14')}      // Zeltplatz, Bewertung geändert
};
var DUNKEL={kerker:'#9a9088',untersuchung:'#a2a8a4',krankenhaus:'#8c897c',kaserne:'#b0a59a',keller:'#aea296',markt:'#a4988e',schmiede:'#949088'};
function male(id){var m=/^([a-z]+)(-n)?$/.exec(id),n=!!m[2],c=new root.OffscreenCanvas(B,H),q=c.getContext('2d'),Z,g;q.imageSmoothingEnabled=false;q.translate(RAND,0);Z=zeichner(q,n);BILD[m[1]](Z);
 // ruhiger und dunkler als das Gesicht: Ton des Orts, nachts blau, dann die Lichter, dunkler Hof um den Kopf und dunkler Rand
 q.globalCompositeOperation='multiply';q.fillStyle=n?'#444c6a':DUNKEL[m[1]]||'#928d84';q.fillRect(-RAND,0,B,H);q.globalCompositeOperation='lighter';
 Z.licht.forEach(function(l){g=q.createRadialGradient(l[0],l[1],1,l[0],l[1],l[2]);g.addColorStop(0,'rgba(190,110,40,'+l[3]*.62+')');g.addColorStop(.5,'rgba(120,62,20,'+l[3]*.3+')');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(-RAND,0,B,H)});q.globalCompositeOperation='source-over';
 g=q.createRadialGradient(80,46,26,80,46,60);g.addColorStop(0,'rgba(10,7,5,.55)');g.addColorStop(1,'rgba(10,7,5,0)');q.fillStyle=g;q.fillRect(-RAND,0,B,H);
 g=q.createRadialGradient(80,46,54,80,52,104);g.addColorStop(0,'rgba(8,6,4,0)');g.addColorStop(1,'rgba(8,6,4,.6)');q.fillStyle=g;q.fillRect(-RAND,0,B,H);return c}
function kulisse(id){var c=MERK.get(id);if(c){MERK.delete(id);MERK.set(id,c);return c}if(!gibt(id))return null;var t=root.performance.now();c=male(id);STAT.gezeichnet++;STAT.ms+=root.performance.now()-t;
 while(MERK.size>=MAX){var k=MERK.keys().next().value,a=MERK.get(k);MERK.delete(k);a.width=1}MERK.set(id,c);return c}
// hinter das fertige Gesicht (Leinwand 320 × 208, Umgebung durchsichtig); deckung < 1 beim Überblenden: erst die neue, danach die alte darunter
// eng (kleines Standbild, Ausschnitt 72 breit): beide Hälften 20 Punkte zur Mitte gerückt, die Naht liegt hinter dem Kopf; so sieht man auch dort, wo er herkommt
function lege(k,id,yaw,deckung,eng){var c=kulisse(id);if(!c)return false;STAT.gelegt++;var dx=Math.max(-RAND,Math.min(RAND,Math.round(-yaw*11)));k.save();k.setTransform(2,0,0,2,0,0);k.imageSmoothingEnabled=false;k.globalCompositeOperation='destination-over';k.globalAlpha=deckung==null?1:deckung;if(eng){k.drawImage(c,0,0,74,H,6,0,74,H);k.drawImage(c,114,0,74,H,80,0,74,H)}else k.drawImage(c,dx-RAND,0);k.restore();return true}
if(KERN){root.AT3KULISSEKERN={gibt:gibt,lege:lege,stat:STAT,merk:MERK,MAX:MAX,LISTE:LISTE};return}

// ══════ Hauptkern: wo ist er? ══════
var AUS=!!(root.location&&/[?&]gs[345]=0(?![0-9])/.test(root.location.search||''));
var TAT={sparren:'uebung',schmied:'schmiede',keller:'keller',schlafen:'kaserne',medicus:'krankenhaus'};      // alles andere (Bank, Olivenbaum, reden, schlendern, unterwegs) = Hof
function nacht(min){var h=((min%1440)+1440)%1440/60;return h<6.3||h>=19.6}      // wie der Markt (marktleben.js istNacht)
function minute(){var S=root.AT3SPIEL,L=root.L4LEUTE,q;if(S&&S.tick!=null)return Math.floor(S.tick*1440/12000);q=L&&L.quelle&&L.quelle();return q?q.uhr:720}
function draussen(id){return LISTE[id]&&LISTE[id].n&&nacht(minute())?id+'-n':id}
// p Zustand aus der Übersicht (gladiatoren.js), l Lage {tat, weg} aus dem Tagesplan (leute.js wo)
function ausLage(p,l){p=p||{};if(p.u&&p.ua)return'untersuchung';if(p.ruht||p.bett)return'krankenhaus';if(p.fuhre)return'weg';if(!l||!l.tat)return'';return l.weg?'hof':TAT[l.tat]||'hof'}
function gladiator(id,wo){return function(){var S=root.AT3SPIEL,p=S&&S.glad&&S.glad.per&&S.glad.per[id],L=root.L4LEUTE,a=wo&&wo(),k;if(a)return draussen(a);k=ausLage(p,L&&L.wo&&L.wo(id));return k?draussen(k):''}}
// auf der Karte: 9 arbeiten, 10 tragen (gang.js TAT); ist er aus dem Meldefenster gelaufen, bleibt der letzte Ort
function park(id){var letzt='weg';return function(){var K=root.AT3KARTE,f=K&&K.tun&&K.tun('person',id);if(f)letzt=f.tat===9||f.tat===10?'arbeit':'weg';return draussen(letzt)}}
function fest(name){return function(){return draussen(name)}}
var A={AUS:AUS,LISTE:LISTE,gibt:gibt,nacht:nacht,ausLage:ausLage,gladiator:gladiator,park:park,fest:fest};
if(NODE)module.exports=A;else root.AT3KULISSE=A;
})(typeof self!=='undefined'?self:this);
