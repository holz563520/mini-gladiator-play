// WAS DIE DATEI TUT: Doktor Hirnhammer in der Großaufnahme (Wünsche Thomas 28.12.2026): AT3DOKNAH.neu(mk, M). Aussehen nach seiner kleinen Figur auf dem Spielfeld, Stil genau wie die Gladiatoren.
// · Kopf, Augen, Nase, Mund und Mimik malt der gemeinsame Gesichtszeichner der Gladiatoren (face-shots.js, M.faceShot.paint, unverändert) mit eigenen Zügen: schielt, Säufernase, Zahnlücken, Goldzahn.
//   Darüber und darunter in derselben Machart (kantige Flächen, Licht von links, keine schwarzen Umrisse): weiße Haarwolken bis auf die Schultern, Glatze mit zwei Haaren, Stirnband mit Spiegel,
//   Brauen, Schnurrbart, Kragen und zugeknöpfter Kittel mit Blutspritzern, Brusttasche mit Werkzeug und einem Finger, Knöpfe aus Backenzähnen.
// · Wer sie zeigt: der Behandlungsstuhl (ludus/unten/kh-stuhl.js, Kampfkern) hängt sie als M.docNah an seine eigene Hülle, doktor.js fragt danach; die Sprechblasen der Medicus-Tutorials zeigen
//   ludus/doktor-kopf.png, einmal aus derselben Zeichnung gemalt (tools/doktor-nah.cjs kopf). Seit 28.12.2026 auch 1.0 und 2.0 (Thomas: überall): doktor.js baut sie beim ersten Bild selbst, die Datei steht in den Startlisten vor 'doktor'. Spricht er, bewegt sich der Mund (M.talkMouth).
// · kopf(t, o) → Leinwand 160 × 104 wie doctorBuf (o: mood, yaw, look, blood, hearts) · rumpf(q, x, y, ab, bis) malt den Kittel darunter weiter.
// · Leistung: Haare und Kittel einmal vorgezeichnet, je Bild ein Gesicht wie bei jedem Gladiator. Eigene feste Streuung, kein Spielzufall. Notausschalter ?dn=0.
(function(root){
'use strict';
var W=160,H=104,RH=160;
var HAAR=['#fbf9f1','#efece2','#dcd7c9','#bdb8aa','#989284','#726c60'],TUCH=['#f6f2e6','#ece8dc','#d8d2c3','#bfb8a6','#9d9686','#7d7667'],STAHL=['#f4f8f4','#cfd9d8','#a9b2b4','#7d8789','#4d5759'],BLUT=['#a8372f','#8f2a24','#6b2420'],HOLZ=['#7a6450','#5a4a3a','#3d3026'];
// Züge wie M.faceTraits, Gebiss wie g.teeth
var ZUEGE={q:0,iris:'#2d6a8a',gap:0,size:2,uneven:1,lid:0,wall:false,brow:0,browLow:false,browArch:true,nose:2,redNose:true,mouth:'line',lipOff:0,chin:1,jaw:0,ears:1,cheek:true,eyeBags:true};
var MANN={id:'dok-doctor',name:'Doctor Hippolytus Hirnhammer',age:63,potential:60,kills:0,scars:[],body:{},teeth:{missing:[2,5],gold:[6]},equipment:{weapon:null,secondary:null,shield:null,armor:{}},appearance:{skin:'#e0b08a',shade:'#a5744f',hair:'#d9d4c6',style:0,beard:0,cloth:'#ece8dc',faceSeed:'hirnhammer'}};
function hs(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function R(q,x,y,w,h,c){q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
// Kantige Fläche Zeile für Zeile, wie poly in face-shots.js
function poly(q,P,c){var y,i,j,lo=1e9,hi=-1e9;P.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])});for(y=Math.floor(lo);y<Math.ceil(hi);y++){var X=[];for(i=0,j=P.length-1;i<P.length;j=i++){var a=P[j],b=P[i];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))X.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]))}X.sort(function(u,v){return u-v});
  for(i=0;i+1<X.length;i+=2)if(X[i+1]>X[i])R(q,Math.ceil(X[i]),y,Math.floor(X[i+1])-Math.ceil(X[i])+1,1,c)}}
function neu(mk,M){
 if(!M||!M.faceShot||!M.faceShot.paint)throw new Error('face-shots.js fehlt');
 // seine Züge nur für ihn, alle anderen wie bisher
 (function(alt){var T=Object.freeze(Object.assign({},alt&&alt.neutral||{},ZUEGE)),f=function(g){return g===MANN?T:alt?alt.apply(M,arguments):null};if(alt)Object.keys(alt).forEach(function(k){f[k]=alt[k]});f.neutral=alt&&alt.neutral||T;M.faceTraits=f})(M.faceTraits);

 // ── Haar: wilde Strähnen, die nach außen und unten stehen, wie das lange Haar in face-shots.js in drei Tönen. Kopfkoordinaten, Nullpunkt der Lage bei 80/20 ──
 // [Ansatz x, y, Spitze x, y, Breite], hinten zuerst
 var STRAEHNEN=[[24,50,41,76,9],[23,40,47,66,10],[24,30,49,50,10],[24,20,48,33,10],[23,12,45,17,9],[21,5,38,3,8],[24,44,34,79,9],[24,34,43,72,10],[25,24,47,58,11],[24,14,47,41,11],[22,7,43,25,10],[19,2,33,-4,6],[24,46,29,72,8],[25,36,38,63,9],[25,26,40,49,10],[24,16,40,32,10],[22,8,35,14,8],[25,40,31,58,7],[25,28,34,41,8],[24,18,33,25,7]];
 function haar(n){var c=mk(W,H+20),q=c.getContext('2d');[-1,1].forEach(function(s){var d=s>0?1:0;
   poly(q,[[19,-1],[31,4],[40,18],[43,38],[41,58],[32,72],[24,66],[23,40],[23,14]].map(function(p){return[80+s*p[0],20+p[1]]}),HAAR[4]);
   STRAEHNEN.forEach(function(l,i){var u=i*2+d,w=Math.sin(n*1.571+u*1.9),ax=l[0],ay=l[1]+hs(u)*3,bx=l[2]+w*1.1+hs(u+9)*3-1,by=l[3]+Math.cos(n*1.571+u*2.3)*.9+hs(u+5)*4-2,L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,b=l[4]/2,mx=ax+(bx-ax)*.55-nx*b*.5,my=ay+(by-ay)*.55-ny*b*.9-1;
    var F=function(k,v,z,c){poly(q,[[ax-nx*b*k+v,ay-ny*b*k],[mx-nx*b*k+v,my-ny*b*k],[bx-(bx-mx)*z,by-(by-my)*z],[mx+nx*b*k+v,my+ny*b*k],[ax+nx*b*k+v,ay+ny*b*k]].map(function(p){return[80+s*p[0],20+p[1]]}),c)};
    F(1.1,0,0,HAAR[3+d]);F(.82,-.4,.12,HAAR[(i%3===0?2:1)+d]);
    for(var k=1;k<4;k++){var a=.18+k*.2,e=a+.16;for(var g=a;g<e;g+=1/L)R(q,80+s*(ax+(mx-ax)*Math.min(1,g*1.8)+(g>.55?(bx-mx)*(g-.55)*2.2:0)+nx*(k-2)*1.4),20+ay+(my-ay)*Math.min(1,g*1.8)+(g>.55?(by-my)*(g-.55)*2.2:0)+ny*(k-2)*1.4,1,1,k===1?HAAR[0]:k===2&&!d?HAAR[0]:HAAR[3])}})});return c}
 var MAEHNE=[0,1,2,3].map(haar);

 // ── Kittel: große Flächen mit harter Kante, 160 hoch, der Stuhl zeigt auch den Teil unter der Großaufnahme ──
 var KITTEL=mk(W,RH);(function(q){var i,y,x,rand=function(y){return Math.min(62,22+Math.sqrt(Math.max(0,y-72))*7.1)+Math.max(0,y-104)*.1};
  for(y=72;y<RH;y++){var a=rand(y),L=80-a,B=a*2;R(q,L,y,B,1,TUCH[1]);R(q,L,y,B*.2,1,TUCH[0]);R(q,L,y,2,1,TUCH[2]);R(q,80+a*.42,y,a*.58,1,TUCH[2]);R(q,80+a*.8,y,a*.2,1,TUCH[3]);if(y<76)R(q,L,y,B,1,TUCH[y<74?3:2])}
  // Falten als Flächen
  poly(q,[[38,92],[42,90],[52,160],[44,160]],TUCH[2]);poly(q,[[42,90],[44,91],[55,160],[52,160]],TUCH[0]);poly(q,[[58,98],[61,97],[64,160],[57,160]],TUCH[2]);poly(q,[[118,86],[122,88],[116,160],[108,160]],TUCH[3]);poly(q,[[98,100],[100,99],[101,160],[95,160]],TUCH[3]);
  // Revers
  poly(q,[[60,74],[68,74],[77,94],[72,99],[62,90]],TUCH[3]);poly(q,[[60,74],[66,74],[74,93],[71,96],[62,88]],TUCH[0]);poly(q,[[100,74],[92,74],[83,94],[88,99],[98,90]],TUCH[4]);poly(q,[[99,74],[93,74],[85,93],[88,96],[96,88]],TUCH[2]);
  // Knopfleiste, Knöpfe aus Backenzähnen
  R(q,75,80,10,80,HOLZ[1]);R(q,75,80,2,80,HOLZ[0]);R(q,83,80,2,80,HOLZ[2]);[90,105,120,135,150].forEach(function(y){R(q,77,y,6,6,HOLZ[2]);R(q,78,y,4,3,'#e0d4b7');R(q,78,y,3,1,'#f0e8d0');R(q,81,y,1,3,'#b8a888');R(q,78,y+3,1,2,'#cfc09d');R(q,81,y+3,1,2,'#b8a888')});
  // Brusttasche: Skalpell, Säge und ein Finger, der nicht seiner ist
  R(q,107,85,3,10,STAHL[3]);R(q,107,85,1,9,STAHL[1]);R(q,112,88,4,7,'#a87a58');R(q,112,88,3,7,'#c9a184');R(q,112,88,2,2,'#e6dcbc');R(q,112,91,3,1,'#875e43');R(q,118,86,3,9,STAHL[2]);for(i=0;i<3;i++)R(q,121,87+i*2,1,1,STAHL[3]);
  R(q,103,94,20,15,TUCH[4]);R(q,103,94,19,14,TUCH[3]);R(q,103,94,19,3,TUCH[2]);R(q,103,97,19,1,TUCH[4]);R(q,111,97,2,6,BLUT[1]);R(q,112,103,1,4,BLUT[1]);
  // Flicken
  R(q,36,100,12,10,TUCH[3]);R(q,37,101,10,8,TUCH[2]);for(i=0;i<3;i++){R(q,38+i*3,99,1,3,HOLZ[1]);R(q,38+i*3,108,1,3,HOLZ[1])}
  // Spritzer wie auf der kleinen Figur
  for(i=0;i<34;i++){y=84+hs(i*3.7)*72;x=80-rand(y)+5+hs(i*9.1)*(2*rand(y)-12);if(Math.abs(x-80)<8)continue;var b=1+Math.floor(hs(i*2.3)*1.9);R(q,x,y,b,b+(i%3===0?1:0),BLUT[i%5===0?0:1])}
  [[54,94,5],[95,112,4],[44,124,5],[120,130,5]].forEach(function(s){R(q,s[0],s[1],s[2],s[2]-1,BLUT[1]);R(q,s[0]+1,s[1]-1,s[2]-2,s[2]+1,BLUT[1]);R(q,s[0]+1,s[1],2,1,BLUT[0]);R(q,s[0]+2,s[1]+s[2]-1,1,5,BLUT[1])});
 })(KITTEL.getContext('2d'));

 function kragen(q){q.drawImage(KITTEL,54,84,52,30,54,84,52,30);poly(q,[[58,77],[102,77],[104,86],[86,95],[74,95],[56,86]],TUCH[5]);poly(q,[[59,77],[68,80],[79,83],[78,93],[57,85]],'#d8cfb8');poly(q,[[59,77],[66,79],[64,87],[57,85]],'#e8e0cb');poly(q,[[101,77],[92,80],[81,83],[82,93],[103,85]],'#b8ae94');R(q,92,84,2,2,BLUT[1]);R(q,79,84,2,9,TUCH[5])}
 // Augen in der Machart von face-shots.js, nur größer und beide zur Nase: x innen/außen, offen 0 … 1
 function auge(q,x,y,w,h,innen,look,schreck,rechts){R(q,x+1,y-2,w-2,h+5,rechts?'#8f6244':'#b9855f');R(q,x-1,y,w+2,h,rechts?'#8f6244':'#b9855f');
  if(h<2){R(q,x,y,w,1,'#5f3d2c');R(q,x+2,y+1,w-4,1,'#9a6a4a');return}
  R(q,x+1,y-1,w-2,1,'#5f3d2c');R(q,x,y,w,h,'#c6b89c');R(q,x+1,y,w-2,h-1,rechts?'#e0d4b7':'#ece2c8');R(q,x+1,y,w-2,1,'#a8987c');if(h>4){R(q,rechts?x+w-3:x+1,y+2,2,1,'#c08a78');R(q,rechts?x+w-4:x+1,y+h-2,2,1,'#c08a78')}
  var g=schreck?3:Math.min(4,h),px=innen<0?x+1+Math.round(look):x+w-1-g+Math.round(look),py=y+Math.max(0,Math.round((h-g)/2));px=Math.max(x+1,Math.min(x+w-1-g,px));R(q,px,py,g,g,'#2d5a72');R(q,px+(g>2?1:0),py+(g>2?1:0),g>2?g-2:1,g>2?g-2:2,'#1c1a18');R(q,px,py,1,1,'#f5efcf');
  R(q,x+2,y+h,w-4,1,rechts?'#7a4c34':'#8f6244');R(q,x+2,y+h+2,w-4,1,'#8a5a50')}
 // Über dem Gesicht: Mund breit wie bei der kleinen Figur, Farben aus face-shots.js
 function mund(q,m,schreck){if(schreck)return;var spricht=rede>.06;var w=m==='confident'||m==='nervous'?12:15,a=50,b=m==='roar'?64:m==='confident'||m==='nervous'?55:58,i;if(spricht)b=Math.round(54+Math.min(1,rede)*9);poly(q,[[-w,a-1],[w,a-1],[w+1,a+1],[w-2,b-1],[w-6,b+1],[-w+6,b+1],[-w+2,b-1],[-w-1,a+1]],'#5f3d2c');poly(q,[[-w+1,a],[w-1,a],[w-2,b-2],[w-6,b],[-w+6,b],[-w+2,b-2]],'#32191a');
  if(b-a>6){R(q,-w+6,b-3,w*2-12,2,'#854943');R(q,-w+8,b-3,w*2-17,1,'#ac635a')}
  [[-w+2,4,5],[-w+8,4,4],[-w+13,5,5],[w-7,4,4]].forEach(function(z,i){var h=Math.min(z[2],b-a-1);R(q,z[0],a,z[1],h,i===3?'#c8921f':'#cfc09d');R(q,z[0],a,z[1]-1,h-1,i===3?'#e0b02a':'#ece0c0')});if(b-a>6){R(q,-5,b-3,3,2,'#cfc09d');R(q,4,b-3,3,2,'#cfc09d')}
  R(q,-w+6,b+1,w*2-12,1,'#a8604c')}
 // Große Säufernase in Hautfarbe: Rücken mit Höcker, der in die Brauen übergeht, schwere Spitze, breite Flügel, Nasenlöcher; Röte, Poren und Äderchen nur an der Spitze
 function nase(q){poly(q,[[-3,24],[3,24],[5,31],[6,36],[10,39],[12,43],[10,47],[5,48],[2,50],[-3,50],[-6,48],[-10,47],[-11,43],[-9,39],[-6,36],[-4,31]],'#8f6244');
  poly(q,[[-3,24],[2,24],[4,31],[5,36],[9,40],[11,43],[9,46],[4,47],[1,49],[-3,49],[-6,47],[-9,46],[-10,43],[-8,40],[-5,36],[-3,31]],'#d19c78');
  poly(q,[[1,24],[3,24],[5,31],[6,36],[10,40],[11,43],[9,46],[5,47],[5,42],[2,37]],'#a9744f');
  poly(q,[[-3,25],[0,25],[1,31],[2,37],[0,41],[-4,42],[-5,37],[-4,31]],'#e8bd97');R(q,-3,29,4,3,'#f0c9a4');
  poly(q,[[-5,38],[2,37],[6,41],[5,46],[1,48],[-3,48],[-6,45],[-7,41]],'#cb8a6e');poly(q,[[-5,39],[0,38],[1,42],[-2,45],[-6,43]],'#dda386');R(q,-4,39,3,2,'#f0c9a4');
  poly(q,[[3,40],[6,42],[5,46],[1,48],[2,44]],'#a8674e');
  R(q,-7,41,1,4,'#a9744f');R(q,6,41,1,4,'#865639');R(q,-9,41,2,1,'#e0b08a');R(q,-8,46,4,2,'#4a2c22');R(q,4,46,4,2,'#4a2c22');R(q,-3,49,5,1,'#865639');
  [[-3,43],[0,40],[2,45],[-5,42],[8,43],[-1,46],[4,42]].forEach(function(p){R(q,p[0],p[1],1,1,'#a8674e')});R(q,-8,43,2,1,'#b5604c');R(q,-7,44,1,1,'#b5604c');R(q,2,39,1,2,'#b5604c');R(q,3,41,1,1,'#b5604c');R(q,8,41,1,1,'#8a4a3a')}

 // ── Über dem Gesicht: Kopfkoordinaten von face-shots.js (Mitte 80, oben 10) ──
 function oben(q,T,t,yaw){var o=AKT,m=o.mood||'grin',schreck=m==='shock'||m==='scared',wild=m==='roar'||schreck,dx=Math.round(yaw*4),i,k,x,y;q.save();q.translate(0,-3);kragen(q);q.restore();q.save();q.translate(80+dx,10);
  var f=yaw*5,P=function(L,c,ab){poly(q,L.map(function(p){return[p[0]+(ab||0),p[1]]}),c)},sp=function(L){return L.map(function(p){return[-p[0],p[1]]})};
  // zwei letzte Haare, vernähte Stirn
  [[-4,0],[4,1.7]].forEach(function(h){for(k=0;k<7;k++){x=h[0]+Math.sin(t*2.2+h[1]+k*.3)*k*.3+(schreck?0:(h[0]<0?-1:1)*k*k*.06);R(q,x,-4-k,1,1,HAAR[k>4?3:1])}});
  [[11,-1],[12,0],[13,0],[14,1],[15,2],[16,3]].forEach(function(p){R(q,p[0],p[1],1,1,'#8a4a40')});R(q,12,-2,1,4,'#5a4038');R(q,15,0,1,4,'#5a4038');
  // Stirnband
  P([[-28,8],[-14,6],[0,7],[14,6],[28,8],[28,13],[14,11],[0,12],[-14,11],[-28,13]],'#2d2620');P([[-28,8],[-14,6],[-2,7],[-2,8],[-14,7],[-28,9]],'#5a4a3a');for(i=0;i<8;i++)R(q,-25+i*7,9,2,1,'#4a3d30');
  // Augen, Nase, Mund: Züge der kleinen Figur
  q.save();q.translate(Math.round(f),0);var zu=t%5.3<.13||t%8.9<.12,off=zu?0:schreck?1.25:m==='confident'?.75:m==='grin'?.85:m==='roar'?.7:.9,lk=(o.look||0)*2+Math.round(Math.sin(t*2.3)*.6);auge(q,-23,28-(schreck?2:0),15,Math.round(7.6*off),1,Math.min(0,lk+1),schreck,0);auge(q,7,27-(schreck?2:0),14,Math.round(6.6*off),-1,Math.max(0,lk+1),schreck,1);mund(q,m,schreck);q.restore();
  // buschige Brauen
  var bh=schreck?-3:m==='roar'?1:0,inn=m==='roar'?2:schreck?-1:0;[-1,1].forEach(function(s){var B=[[-25,22-inn],[-20,18],[-11,17],[-4,20+inn],[-5,24+inn],[-12,22],[-20,23],[-24,26-inn]],h=(s>0?-1:0)+bh,g=B.map(function(p){return[p[0]*(s<0?1:-1)+f,p[1]+h]});poly(q,g,HAAR[3+(s>0?1:0)]);poly(q,g.map(function(p,i){return[p[0],i>3?p[1]-2:p[1]]}),HAAR[s>0?1:0]);for(i=0;i<5;i++)R(q,(s<0?-22+i*4:6+i*4)+f,19+h+(i%2),1,3,HAAR[2+(i%2)])});
  // Schnurrbart: zwei Schwingen, die Spitzen zucken
  var zk=Math.round(Math.sin(t*5)*.8),auf=m==='grin'||m==='roar'?-3:schreck?3:-1;
  [[-1,zk],[1,-zk]].forEach(function(s){var S=function(L){return L.map(function(p){return[p[0]*s[0]+f,p[1]]})},e=44+auf+s[1],d=s[0]>0?1:0;poly(q,S([[0,45],[7,44],[14,46],[20,e+2],[23,e-2],[24,e+2],[20,e+7],[13,51],[5,51],[0,49]]),HAAR[4]);poly(q,S([[0,45],[7,44],[14,46],[20,e+2],[23,e-1],[20,e+5],[13,49],[5,49],[0,47]]),HAAR[1+d]);poly(q,S([[2,45],[7,44],[13,46],[17,46],[12,48],[4,47]]),HAAR[d]);for(i=0;i<4;i++)R(q,(3+i*4)*s[0]+f,46+(i>2?0:i%2),1,3,HAAR[3+d])});
  q.save();q.translate(Math.round(yaw*8)+2,-1);nase(q);q.restore();
  // Haar vor den Schläfen
  q.drawImage(MAEHNE[Math.floor(t*(wild?9:3.2))&3],-80,-20);
  // Spiegel, darin blinzelt etwas zurück
  var sx=Math.round(yaw*3),A=function(r,a,b){return[[-r*.42,-r],[r*.42,-r],[r,-r*.42],[r,r*.42],[r*.42,r],[-r*.42,r],[-r,r*.42],[-r,-r*.42]].map(function(p){return[p[0]+sx+(a||0),p[1]+9+(b||0)]})};
  poly(q,A(10),STAHL[4]);poly(q,A(9,-.5,-.5),STAHL[2]);poly(q,A(7),STAHL[3]);poly(q,A(6.4),'#b7c6c6');poly(q,[[sx-6,6],[sx-2,3],[sx+3,3],[sx-6,12]],'#e4ecea');poly(q,[[sx+6,10],[sx+6,13],[sx+2,15],[sx-2,15]],'#93a4a6');
if(t%7>.16){R(q,sx-4,6,8,5,'#5f6c6e');R(q,sx-3,7,6,3,'#ece2c8');R(q,sx-1+Math.round(Math.sin(t*1.3)*1.4),7,3,3,'#2d5a72');R(q,sx+Math.round(Math.sin(t*1.3)*1.4),8,1,1,'#1c1a18')}else R(q,sx-4,8,8,1,'#5f6c6e');
  if(o.blood)for(i=0;i<22;i++){x=-20+hs(i*4.1)*40;y=2+hs(i*7.3)*54;k=i%4?1:2;R(q,x+f,y,k,k,BLUT[i%3?1:0]);if(k>1)R(q,x+f,y+k,1,3+i%4,BLUT[1])}
  q.restore()}
 function unter(q){q.clearRect(0,0,W,H+40);q.drawImage(KITTEL,0,0)}

 var AKT={},rede=0,ZEIL=mk(W,H),z=ZEIL.getContext('2d',{willReadFrequently:false});
 function kopf(t,o){o=o||{};AKT=o;rede=+(o.talk==null?M.talkMouth&&M.talkMouth(MANN):o.talk)||0;var yaw=o.yaw==null?Math.sin(t*.8)*.25:o.yaw,k=Math.max(0,Math.min(1,t/5)),zoom=1/(1.12*(1+.07*k*k*(3-2*k)));
  M.faceShot.paint(z,W,H,{g:MANN,mood:o.mood||'grin',crossEyes:true,yaw:yaw,clear:true,zoom:zoom,shake:0,lines:0,team:2,talk:rede,scar:false,sink:3,blood:0,under:unter,onHead:oben},t);
  if(o.hearts)for(var i=0;i<3;i++){var n=(t*.6+i/3)%1,x=112+i*9+Math.sin(t*3+i)*3,y=26-n*24;z.globalAlpha=1-n;R(z,x,y,2,2,'#e2626c');R(z,x+3,y,2,2,'#e2626c');R(z,x,y+1,5,2,'#e2626c');R(z,x+1,y+3,3,1,'#e2626c');R(z,x+2,y+4,1,1,'#e2626c')}
  z.globalAlpha=1;return ZEIL}
 function rumpf(q,x,y,ab,bis){q.drawImage(KITTEL,0,ab,W,bis-ab,x,y+ab,W,bis-ab)}
 return{kopf:kopf,rumpf:rumpf}}
root.AT3DOKNAH={neu:neu};
})(typeof self!=='undefined'?self:globalThis);
