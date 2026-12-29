// WAS DIE DATEI TUT: Spielfeld 4.0, Phase ML „Still Life, Mostly“ (MALER_FAHRPLAN.md, Schritt ML3): die zwei Staffeleien am Markt und die Maler davor. self.L4MALER, reine Darstellung.
// · Hauptkern: Platz rechts der Straße zwischen Wegweiser und Stall (Boden, Schilder, Zaun „Unsold“, Töpfe, Modellhocker, Stuhl, Rahmen), zwei Staffeleien in drei Ausbaustufen, Leinwand, Tuch bei Nacht,
//   der Maler als echter Gladiator mit neun Haltungen. Feste Schnittstelle: plaetze [{nr, x, y, kunde}], haltung(nr, name), leinwand(nr, img), zaun(liste). Dazu besetze(nr, {pid | g, kleid} | null).
// · Kampfkern (dieselbe Datei, dort self.L4MALERKERN, gerufen von KK.malerbild): zeichnet Haltungen und Gang mit dem 1.0-Figurenzeichner; sechs Kleidungen, Pinsel und Palette kommen über die
//   vorhandenen Anschlüsse figureDecor und layerTap genau zwischen die Lagen der Figur (Rumpf → Kopf → Kleid → hinterer Unterarm mit Palette → vorderer Arm mit Ärmel → Pinsel). Seine Ausrüstung
//   wird nur im Bild weggelassen. Der Arm wird je Figur so gerechnet, dass die Pinselspitze den Punkt auf der Leinwand wirklich trifft: Kleine rücken näher heran und steigen auf eine Kiste,
//   Einarmige malen mit der anderen Hand (Palette um den Hals), ohne Hände malt der Mund.
// · Nachts hängt ein Tuch über der Leinwand und der Maler geht heim, außer jemand setzt ihn auf schlafen.
// · Leistung: ein drawImage je Maler und Bild, alles andere vorgezeichnet; außer Sicht wird nichts gerechnet. Der Gang ist ein eigener Streifen und wird nach der Ankunft wieder freigegeben.
// Nichts im Spielstand. Notausschalter ?ml3=0, ?ml=0. Texte: sprache/maler-en.json, Abschnitt „platz“.
(function(root){
'use strict';
// Lage: x, y = Fußpunkt des Malers (Mittelwert, je nach Größe rückt er einige Punkte), s = Staffelei, dir 0 schaut nach rechts, 1 nach links
var PLAETZE=[{nr:0,x:900,y:1776,kunde:{x:960,y:1790},s:{x:928,y:1772},dir:0},{nr:1,x:1048,y:1777,kunde:{x:991,y:1793},s:{x:1020,y:1773},dir:1}];
var LW={w:20,h:26,mitte:-34},FELD={x0:882,y0:1688,x1:1064,y1:1816};      // Leinwand: Mitte über dem Fuß der Staffelei
// Punkte auf der Leinwand (von der Mitte, Weltpunkte; x zeigt vom Maler weg)
var TUPF=[[-6,-6],[1,-2],[-3,4],[4,7],[-7,1]];
var BILD={warten:[0,2],messen:[2,2],malen:[4,5],tunken:[9,1],pruefen:[10,1],zeigen:[11,1],feilschen:[12,3],schlafen:[15,2]},NBILD=17,NGANG=8;
var HALTUNGEN=['leer','kommt','warten','messen','malen','zeigen','feilschen','ueben','schlafen'];
function kleidVon(k){k=+k||0;return k<20?0:k<40?1:k<60?2:k<80?3:k<95?4:5}
// Ablauf beim Malen: Zahlen = Tupfpunkt, 9 = Farbe holen, 8 = Kopf schief, begutachten. Jede Staffelei hat ihr eigenes Tempo und ihren eigenen Anfang
// ML6: Die Folge läuft nicht mehr im Kreis: zehn Achtergruppen, je Durchgang neu gemischt und versetzt, für jede Staffelei anders
var GRUPPEN=[[9,0,0,4,1,9,2,2],[8,8,9,3,1,9,4,0],[2,8,9,3,3,1,9,2],[4,4,8,8,8,9,1,0],[9,2,3,2,3,4,8,9],[0,1,0,8,9,4,4,4],[9,9,8,8,3,0,8,8],[1,4,2,0,9,3,1,8],[8,8,8,8,9,2,8,8],[9,3,4,3,9,0,1,2]];
function wuerfel(a,b){var h=Math.imul(a+17,374761393)^Math.imul(b+5,668265263);h=Math.imul(h^h>>>13,1274126177);return(h^h>>>16)>>>0}
function malSchritt(nr,ms){ms=Math.max(0,ms);var T=nr?430:365,i=Math.floor(ms/T)+(nr?11:0),b=Math.floor(i/8),r=Math.floor(b/10),G=GRUPPEN[(wuerfel(r,nr)%10+b%10*[1,3,7,9][wuerfel(r,nr+7)%4])%10];return{f:G[(i+wuerfel(b,nr+3)%8)%8],u:ms/T%1,i:i}}
// Bild im Streifen für eine Haltung nach ms
function bildVon(n,ms,nr){var i;if(n==='malen'||n==='ueben'){i=malSchritt(nr,ms).f;return i===9?9:i===8?10:4+i}
 if(n==='messen'){i=ms%3400;return i<1900?2:i<2900?3:2}if(n==='zeigen')return ms%5200>4300?10:11;if(n==='feilschen'){i=ms%6300;return i<1500?12:i<2600?13:i<3600?12:i<4300?0:i<5400?13:12}if(n==='einschlagen')return 14;
 if(n==='schlafen')return 15+(Math.floor(ms/1100)&1);return Math.floor(ms/(nr?820:700))&1}
var NODE=typeof module!=='undefined'&&module.exports;

// ═══════════════════════════════ Kampfkern: Figur, Kleidung, Pinsel ═══════════════════════════════
var O='#22150c',FARBE=['#b3261c','#2f5f9a','#d9a52c','#3f7d46','#e8e0cc','#7a3a7e'];
function zufall(s){return function(){s=(s*16807+11)%2147483647;return s/2147483647}}
var GLY={T:'111 010 010 010 010',U:'101 101 101 101 111',R:'110 101 110 101 101',N:'101 111 111 111 101',I:'1 1 1 1 1',P:'110 101 110 100 100',S:'011 100 010 001 110'};      // Kleinschrift 3 × 5 für den Aufdruck, im Kern gibt es markt.js nicht
function schrift(x,s,px,py,f){x.fillStyle=f;for(var i=0;i<s.length;i++){var Z=GLY[s[i]].split(' ');Z.forEach(function(q,r){for(var k=0;k<q.length;k++)if(q[k]==='1')x.fillRect(px+k,py+r,1,1)});px+=Z[0].length+1}}
function schriftB(s){return s.split('').reduce(function(a,c){return a+GLY[c].split(' ')[0].length+1},-1)}
// ML6: Marktkatze, die echte Katze aus katze.js in Hauskatzengröße. 16 Bilder: 0–7 Trab, 8 sitzt, 9 blinzelt, 10 und 11 schläft, 12 springt, 13 duckt sich, 14 und 15 putzt sich. Schaut nach rechts, Fuß bei (AX, AY)
var KAT={n:16,w:52,h:36,ax:24,ay:32,k:.31};
function katzenbild(K){var C=root.KATZE,X=C.create('serval',57),SS=6,W=KAT.w*SS,H=KAT.h*SS,e=new root.OffscreenCanvas(W,H),x=e.getContext('2d',{willReadFrequently:true}),c=new root.OffscreenCanvas(KAT.w*KAT.n,KAT.h),g=c.getContext('2d'),i,t,sz=C.szOf(X,C.shapeOf(X));
 for(i=0;i<KAT.n;i++){var ha=i<8||i===12?'stand':i<10||i>13?'sit':i===13?'crouch':'lie',a=C.actor(X,ha);if(i<8)C.go(a,'trot');if(i===12)C.go(a,'gallop');for(t=0;t<50;t++)C.step(a,1/30,t/30);if(i<8||i===12){a.gs=1;a.gb=1;a.cyc=i===12?.97:i/8;a.dist=0}
  a.over=[{he:.1},{he:.25,blink:1},{ne:1.25,he:.45,blink:1},{ne:1.32,he:.45,blink:1},null,null,{nx:9,ny:-24,na:1.2,he:.42,ne:.2,tongue:.6},{nx:11,ny:-28,na:1.4,he:.3,ne:.1,blink:1}][i-8]||null;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);C.draw(x,a,KAT.ax*SS,KAT.ay*SS,KAT.k*SS/sz,1,{time:i*.07,noShadow:true});
  var q=x.getImageData(0,0,W,H).data,o=g.createImageData(KAT.w,KAT.h),D=o.data,u,v,m,n,f,k,voll=[];
  for(v=0;v<KAT.h;v++)for(u=0;u<KAT.w;u++){var R0=0,G0=0,B0=0;n=0;for(m=0;m<SS*SS;m++){k=((v*SS+(m/SS|0))*W+u*SS+m%SS)*4;if(q[k+3]>120){n++;R0+=q[k];G0+=q[k+1];B0+=q[k+2]}}if(n<SS*SS*.38)continue;f=(v*KAT.w+u)*4;voll[f>>2]=1;var st=function(z){return Math.min(255,Math.round(z/n/14)*14)};D[f]=st(R0);D[f+1]=st(G0*.97);D[f+2]=st(B0*.9);D[f+3]=255}
  for(v=0;v<KAT.h;v++)for(u=0;u<KAT.w;u++){f=v*KAT.w+u;if(!voll[f]&&(u&&voll[f-1]||u<KAT.w-1&&voll[f+1]||v&&voll[f-KAT.w]||v<KAT.h-1&&voll[f+KAT.w])){D[f*4]=34;D[f*4+1]=21;D[f*4+2]=12;D[f*4+3]=255}}
  g.putImageData(o,i*KAT.w,0)}
 return K.zuschnitt(c,KAT.n,1,KAT.w,KAT.h,KAT.ax,KAT.ay,false)}
function kernbild(M,w,K){if(w&&w.katze)return{bilder:[katzenbild(K)]};K.schrift=schrift;K.breite=schriftB;var aus=(w&&w.gs||[]).slice(0,2).map(function(e){return e&&e.g?eine(M,e,!!w.gang,K):null});return{bilder:aus}}
function eine(M,e,gang,K){
 var g=JSON.parse(JSON.stringify(e.g)),kl=Math.max(0,Math.min(5,e.kleid|0)),d=e.dir?1:0,P=Math.PI,b=g.body||{},bk;for(bk in b)if(b[bk])b[bk].fracture=false;var weg=function(k){return!!(b[k]&&b[k].missing)};
 g.equipment={weapon:null,secondary:null,shield:null,armor:e.eigen&&g.equipment&&g.equipment.armor||{}};g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};
 if(!e.eigen)g.appearance=Object.assign({},g.appearance,{cloth:['#8a744c','#5a5348','#cfc4a2','#55728c','#4a2a5e','#7a1f24'][kl]});
 var haut=g.appearance.skin||'#b89066',dunkel=g.appearance.shade||'#7a5a3a',ohneR=weg('rs')||weg('rua')||weg('rfa')||weg('rh'),ohneL=weg('ls')||weg('lua')||weg('lfa')||weg('lh'),hand=!ohneR?'r':!ohneL?'l':'m';
 var ZW=112,ZH=120,AX=50,AY=100,eig=!!e.eigen,NG=eig?NGANG+2:NGANG,N=gang?NG*2:NBILD,c=new root.OffscreenCanvas(ZW*N,ZH),SS=3,ce=new root.OffscreenCanvas(ZW*SS,ZH*SS),x=ce.getContext('2d',{willReadFrequently:true}),cx=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;
 var R=function(a,y,ww,h,f){x.fillStyle=f;x.fillRect(a,y,ww,h)},poly=function(Q,f,rand){x.beginPath();Q.forEach(function(p,i){x[i?'lineTo':'moveTo'](p[0],p[1])});x.closePath();x.fillStyle=f;x.fill();if(rand!==0){x.strokeStyle=rand||O;x.lineWidth=1.7;x.lineJoin='round';x.stroke()}},
  strich=function(p,q,f,ww){x.strokeStyle=f;x.lineWidth=ww;x.lineCap='butt';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()};
 function ellb(s,h){var dx=h.x-s.x,dy=h.y-s.y,l=Math.hypot(dx,dy);if(l>=27.8)return{x:(s.x+h.x)/2,y:(s.y+h.y)/2};var a=Math.atan2(dy,dx)+Math.acos(Math.min(1,l/28));return{x:s.x+Math.cos(a)*14,y:s.y+Math.sin(a)*14}}
 // ── Kleid ── I: Kopf, Brust, Schultern in Figurenkoordinaten; sau = unterer Rand; flecke immer an derselben Stelle, damit nichts flimmert
 var SAU=[-13,-9,-11,-12,-18,-6][kl];
 function rumpf(I,b0,b1,y1,f){var c=I.chest,l=c.x-b0,r=c.x+b0;return poly([[l,c.y-5],[c.x-4,c.y-8],[c.x+4,c.y-8],[r,c.y-5],[r+.5,c.y+8],[b1+1,y1],[-b1-1,y1],[l-.5,c.y+8]],f)}
 function punkt(I,u,v,b0,b1,y1){var y=I.chest.y-3+(y1-I.chest.y+3)*v,mx=I.chest.x*(1-v),h=b0+(b1-b0)*v;return[mx+(u*2-1)*h*.86,y]}
 function flecke(I,n,s,F,b0,b1,y1,o){var z=zufall(s);for(var i=0;i<n;i++){var u=z(),v=z(),q=punkt(I,u,v,b0,b1,y1-3),k=1.7+(z()*2|0)*1.7,f=F[(z()*F.length)|0];R(q[0],q[1],k,1.7,f);if(o&&z()<.5)R(q[0]+.4,q[1]+1.7,1.7,2+z()*4,f)}}
 function schriftzug(I,s,dx,dy,f){var m=x.getTransform(),w=K.breite(s),px=Math.round((m.a*(I.chest.x*.5+dx)+m.e)/SS),py=Math.round((m.d*(I.chest.y+dy)+m.f)/SS);x.save();x.setTransform(SS,0,0,SS,0,0);K.schrift(x,s,px-Math.floor(w/2),py,f);x.restore()}
 function kleid(I){var c=I.chest,i;
  if(kl===0){rumpf(I,11.5,13.5,SAU,'#b2965c');R(c.x-10,c.y-3,2,30,'#cdb27a');for(i=0;i<22;i++){var q=punkt(I,(i*37%22)/22,(i*13%22)/22,11,13,SAU);R(q[0],q[1],1.7,1.7,i%3?'#8f7543':'#cbb078')}
   for(i=-13;i<13;i+=3.4)R(i,SAU-1,1.7,2+(i*7&3),'#8f7543');R(c.x-5,c.y-8,10,3,'#6e5730');R(c.x-4,c.y-8,8,2,haut);R(c.x+7,c.y-4,4,6,'#5d4828');flecke(I,15,31,FARBE,11,13,SAU,1);
   R(-13,-29,27,2,'#6e5730');R(3,-29,2,8,'#cbb078');R(6,-28,1.7,6,'#cbb078');schriftzug(I,'TUR',1,2,'#4a1c12');schriftzug(I,'NIPS',1,11,'#4a1c12')}
  else if(kl===1){rumpf(I,9.5,11,-20,'#5a5348');poly([[c.x-3,c.y-1],[c.x+8,c.y-1],[c.x+9.5,c.y+11],[12.5,SAU],[-6,SAU],[c.x-6.5,c.y+11]],'#cbbd9c');R(c.x-2,c.y,10,1.7,'#e6dcc0');strich({x:c.x-2,y:c.y},{x:c.x-5,y:c.y-8},'#8a7a58',2);strich({x:c.x+7,y:c.y},{x:c.x+3,y:c.y-8},'#8a7a58',2);
   R(-11,-30,23,2.4,'#8a7a58');
   var Z=zufall(77);for(i=0;i<17;i++){var u=Z(),v=Z();R(c.x*(1-v)-4+u*13,c.y+3+v*(SAU-c.y-7),1.7+(i%3)*1.4,1.7+(i%2),i%4===3?FARBE[(i>>1)%6]:i%2?'#7c1d16':'#a23a2a')}
   R(1,-25,9,8,'#a99a76');R(1,-25,9,1.7,'#8a7a58');R(6,-32,2,8,'#c9ced0');R(5.4,-33,3.4,4,'#4a2f1c')}      // Tasche mit Messer: man weiß nie
  else if(kl===2){rumpf(I,11,14,SAU,'#ddd2b0');R(c.x-10,c.y,2,26,'#f0e8cc');[-7,-2,3,8].forEach(function(a,j){strich({x:c.x*.6+a*.8,y:c.y+9+j%2*3},{x:a*1.15,y:SAU-2},'#b9ac86',1.4)});R(c.x-1,c.y-7,2,13,'#b9ac86');R(c.x-4,c.y-8,9,3,'#f0e8cc');R(-11.5,-31,24,2.4,'#7d5a34');flecke(I,9,53,FARBE,10,13,SAU,0)}
  else if(kl===3){rumpf(I,11,14,SAU,'#6d8fab');R(c.x-10,c.y,2.4,26,'#8fb0c8');[-8,-4,0,4,8].forEach(function(a){strich({x:c.x*.6+a*.8,y:c.y+7},{x:a*1.2,y:SAU-1},'#4f6f8a',1.3)});R(-13,SAU-2.4,27,2.4,'#e8e2cf');R(-11.5,-31,24,2.4,'#3b2a1c');R(3,-32,4,4.4,'#d8ac3c');
   poly([[c.x-7,c.y-7],[c.x+7,c.y-8],[c.x+9,c.y-4],[c.x+4,c.y-1],[c.x+7,c.y+7],[c.x+3,c.y+5],[c.x+1,c.y+8],[c.x,c.y-1],[c.x-7,c.y-3]],'#c23a2c');R(c.x-5,c.y-6,10,1.7,'#e2624c')}
  else if(kl===4){poly([[-12,-32],[12,-32],[14,SAU],[9,SAU+2],[5,SAU],[0,SAU+2],[-5,SAU],[-9,SAU+2],[-14,SAU]],'#3a2050');rumpf(I,11,10.5,-29,'#563078');R(c.x-9.5,c.y-2,2.4,18,'#7d50a4');R(c.x+1,c.y-6,2,22,'#2c1640');for(i=0;i<5;i++)R(c.x+1.2-c.x*i*.12,c.y-4+i*4.6,1.9,1.9,'#f0c64e');
   R(-11.5,-31,24,2.8,'#d8ac3c');[-9,-4,1,6].forEach(function(a){R(a,-27,2,SAU+24,'#d8ac3c')});R(c.x-6,c.y-9,13,3.4,'#f3ecd8');for(i=0;i<4;i++)R(c.x-6+i*3.4,c.y-6,1.7,1.7,'#f3ecd8');[[-6,5,1],[-3,8,2],[6,4,0],[5,9,1],[-7,12,2]].forEach(function(p){R(c.x+p[0],c.y+p[1],2,2,['#4fb6ad','#e86a4a','#f0c64e'][p[2]])})}
  else{rumpf(I,12,15,SAU,'#8e2028');R(c.x-10.5,c.y+4,2.4,27,'#b83a3c');strich({x:c.x+1,y:c.y+2},{x:2,y:SAU},'#4e0f16',2.4);for(i=0;i<6;i++)R(-1+c.x*.4+(i%2),c.y+10+i*5,1.7,1.7,'#f0c64e');
   for(i=-15;i<15;i+=3)R(i,SAU-3+(i&1),3.2,4,i%2?'#7a5a3c':'#9a7850');      // Pelz: Saum und Kragen
   poly([[c.x-14,c.y-5],[c.x-6,c.y-10],[c.x+7,c.y-10],[c.x+13,c.y-5],[c.x+11,c.y+2],[c.x+4,c.y+1],[c.x+2,c.y+5],[c.x-3,c.y+1],[c.x-12,c.y+3]],'#8a6846');for(i=0;i<9;i++)R(c.x-12+i*2.7,c.y-6+(i%3)*2,1.7,2.4,i%2?'#b3906a':'#6a4c30');
   for(i=0;i<8;i++){var t=i/7;R(c.x-7+t*14,c.y+1+Math.sin(t*P)*8,2.2,2.2,i%2?'#f6d873':'#c8952c')}R(c.x-2,c.y+8,5,5,O);R(c.x-1.3,c.y+8.7,3.6,3.6,'#f0c64e')}}
 function hinten(I){if(kl===1){poly([[-10,-32],[-22,-39],[-22,-28]],'#e6dcc0');poly([[-10,-30],[-20,-17],[-14,-15]],'#cbbd9c')}if(kl===5)poly([[I.chest.x-10,I.chest.y-4],[I.chest.x-3,I.chest.y-4],[-3,-5],[-15,-4],[-17,-8]],'#5e141b')}
 // ── Kopf ── Farbkleckse im Gesicht, Tuch, Barett, Feder, Lorbeer, zweiter Pinsel hinterm Ohr
 function kopfschmuck(I){var h=I.head,X=h.x,Y=h.y;if(weg('head'))return;
  if(kl===0){R(X+3,Y+4,1.9,1.9,'#2f5f9a');R(X-5,Y+1,1.9,3,'#b3261c')}
  else if(kl===1){R(X-5,Y+3,3,1.7,'#7c1d16')}
  else if(kl===2){poly([[X-9,Y-3],[X-8,Y-8],[X-3,Y-11],[X+4,Y-11],[X+8.5,Y-7],[X+9,Y-3]],'#a8482f');R(X-8,Y-4.6,16.4,1.9,'#7c2f1e');[[-5,-8],[0,-9.4],[4,-7]].forEach(function(p){R(X+p[0],Y+p[1],1.7,1.7,'#e8d9a8')});poly([[X-8,Y-5],[X-13,Y-2],[X-12,Y+3],[X-9,Y-1]],'#a8482f')}
  else if(kl>=3){var f=[0,0,0,'#7a1f2c','#2c1640','#4e0f16'][kl],l=[0,0,0,'#a63a48','#563078','#8e2028'][kl],br=kl===3?0:3;
   poly([[X-9,Y-4],[X-14-br,Y-7],[X-13-br,Y-11],[X-5,Y-14-br*.6],[X+5,Y-12.5],[X+10,Y-8],[X+9,Y-4]],f);R(X-10-br,Y-10.6,9+br,1.9,l);R(X-4,Y-12.4,6,1.7,l);R(X-8.5,Y-5,17.5,1.9,kl===5?'#d8ac3c':O);
   if(kl===3)R(X-3,Y-16,1.9,3,f);
   if(kl===4){[[-2,-13],[-6,-17],[-11,-20],[-17,-21],[-22,-19],[-26,-15]].forEach(function(p,i,A){if(!i)return;var q=A[i-1];strich({x:X+q[0],y:Y+q[1]},{x:X+p[0],y:Y+p[1]},O,6-i*.5);});[[-2,-13],[-6,-17],[-11,-20],[-17,-21],[-22,-19],[-26,-15]].forEach(function(p,i,A){if(!i)return;var q=A[i-1];strich({x:X+q[0],y:Y+q[1]},{x:X+p[0],y:Y+p[1]},i%2?'#f3ecd8':'#d8c8a0',3.6-i*.3)});R(X-3,Y-10,3.4,3.4,'#f0c64e')}
   if(kl===5)[[-8,-6,.2],[-5,-8.6,-.3],[-1,-10,-.8],[3,-9.6,-1.3],[7,-7.4,-1.8]].forEach(function(p){x.save();x.translate(X+p[0],Y+p[1]);x.rotate(p[2]);R(-1.2,-5,4.4,7.4,O);R(-.4,-4.2,2.8,5.8,'#6f9a3e');R(.6,-4.2,1.1,5.8,'#b6cf74');x.restore()})}
  if(kl>=2&&kl<4){x.save();x.translate(X-5,Y-1);x.rotate(-.5);R(-7,-1.2,13,2.4,O);R(-6.4,-.6,9,1.3,'#d8b06a');R(3,-1.4,4,2.8,'#2f5f9a');x.restore()}}
 // ── Ärmel ── über den ganzen Arm oder bis zum Ellbogen; fehlt der Unterarm, ist der Ärmel hochgesteckt
 var ARM=[null,null,['#ddd2b0','#f0e8cc','#b9ac86'],['#6d8fab','#8fb0c8','#4f6f8a'],['#563078','#7d50a4','#d8ac3c'],['#8e2028','#b83a3c','#7a5a3c']][kl];
 // PK7a: auf dem neuen Körper sitzen Schulter und Ellbogen, wo figur/maler.js sie hat (wie dieb-figur.js), sonst hätte er drei Arme
 function neuerArm(){var N=M.koerperNeu&&M.koerperNeu.gerade;return N&&N.F.wurzel?N.F:null}
 function aermel(seite,s,h,fern){if(!ARM||weg(seite+'s')||weg(seite+'ua'))return;var N7=neuerArm();if(N7)s=N7.wurzel[seite];var e=N7?M.figurTeile.ellbogen({root:s,target:h,seite:seite,winkel:N7.th}):ellb(s,h),kurz=weg(seite+'fa'),seg=function(p,q,w0,w1,f){var dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;poly([[p.x+nx*w0,p.y+ny*w0],[q.x+nx*w1,q.y+ny*w1],[q.x-nx*w1,q.y-ny*w1],[p.x-nx*w0,p.y-ny*w0]],f)};
  var f=fern?ARM[2]:ARM[0],weit=kl===4?6.4:5,k=kl===2?.45:.78,m={x:e.x+(h.x-e.x)*k,y:e.y+(h.y-e.y)*k};if(fern&&(kl>=4))f=kl===4?'#3a2050':'#5e141b';
  if(!kurz)seg(e,m,4.2,kl===5?6:kl===4?3.4:4.8,f);if(!fern||kl<6)seg(s,e,weit,4.6,f);if(kurz){R(e.x-3,e.y+1,6,1.7,ARM[2]);R(e.x,e.y,4,1.4,'#e8e8e0');return}
  if(!fern){R(s.x-3,s.y-3,5,2,ARM[1]);if(kl===4)[.25,.6].forEach(function(t){R(s.x+(e.x-s.x)*t-3,s.y+(e.y-s.y)*t-1,6,1.7,'#f3ecd8')})}
  if(kl>=2){var w=Math.atan2(h.y-e.y,h.x-e.x);x.save();x.translate(m.x,m.y);x.rotate(w);if(kl===5){R(-2.4,-6.4,4.8,12.8,O);R(-1.7,-5.7,3.4,11.4,'#9a7850');R(-1,-3,1.7,2.4,'#6a4c30')}else R(-1.4,-4.6,2.4,9.2,kl===3?'#e8e2cf':kl===4?'#f3ecd8':'#b9ac86');x.restore()}}
 function faust(h,fern){R(h.x-3.4,h.y-3,6.8,6,O);R(h.x-2.4,h.y-2,4.8,4,fern?dunkel:haut);R(h.x-2.4,h.y-2,4.8,1.2,'#eac39a')}
 // ── Pinsel ── von der Hand (oder dem Mund) genau bis zur Spitze
 function pinsel(h,z,mund,fb){var dx=z.x-h.x,dy=z.y-h.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,a=mund?0:5.5,s={x:h.x-ux*a,y:h.y-uy*a},b0={x:z.x-ux*5,y:z.y-uy*5},zw={x:z.x-ux*8,y:z.y-uy*8};
  strich({x:s.x-ux*.8,y:s.y-uy*.8},z,O,4);strich(s,zw,['#8a6238','#8a6238','#b98a4a','#d8b06a','#7a2a1c','#f0c64e'][kl],2.1);strich(zw,b0,kl?'#c9ced0':'#cbb078',2.6);strich(b0,z,fb||'#b3261c',3)}
 // ── Palette ── Dachziegel, Schild, richtige Palette; ohne zweite Hand hängt sie an einer Schnur vor dem Bauch
 function palette(q,w){x.save();x.translate(q.x,q.y);x.rotate(w||0);var i;
  if(kl<2){poly([[-9,-5],[8,-5],[9,-1],[8,5],[-9,5],[-10,0]],'#b0522e');R(-8,-4,16,1.9,'#d0774a');R(-8,3,16,1.7,'#84381c');R(8,-1,3,3,'#b0522e')}
  else if(kl<4){x.beginPath();x.ellipse(0,0,10.5,7.5,0,0,7);x.fillStyle=O;x.fill();x.beginPath();x.ellipse(0,0,9.2,6.2,0,0,7);x.fillStyle='#8a3a2c';x.fill();R(-9,-1,18,2,'#d9c08a');R(-1.4,-6,2.4,12,'#d9c08a');R(-2.4,-2.4,4.8,4.8,'#9aa19c')}
  else{x.beginPath();x.ellipse(0,0,11.5,7.6,-.1,0,7);x.fillStyle=O;x.fill();x.beginPath();x.ellipse(0,0,10.2,6.3,-.1,0,7);x.fillStyle=kl===5?'#d8ac3c':'#c08a4e';x.fill();R(-8,-4,9,1.4,kl===5?'#f6e08a':'#deb07a');R(-6,1.4,3,2.6,O)}
  [[-6,-3],[-1.6,-4.4],[3,-3.6],[6,-.6],[4,2.6]].forEach(function(p,j){R(p[0],p[1],2.6,2.2,FARBE[j])});x.restore()}
 // ── Haltungen ── l Vorlage, t tiefer, n Neigung, m vordere Hand, o hintere Hand, z Tupfpunkt, r/f Füße, k [Kopf drehen, x, y], a Augen zu, p Palette, q Pinsel [Spitze von der Hand]
 var W={l:0,t:0,n:0,r:[7,0],f:[-7,0],k:[0,0,0],m:[13,-30],o:[13,-38],p:1,q:[7,10]},H=[W,{m:[13,-29.4],t:.8,o:[13,-37.4]},{m:[31,-56],l:2,q:[1,-12],k:[-.06,0,0],a:2,o:[12,-37]},{m:[10,-61],l:-3,n:-.05,q:[-11,-5],a:1,k:[-.16,-1,0],o:[14,-38],r:[9,0]},
  {z:0,l:5},{z:1,l:7,r:[10,0]},{z:2,l:5},{z:3,l:8,r:[11,0]},{z:4,l:4},{m:[17,-42],l:2,q:[3,5],k:[.12,1,1],o:[17,-34]},{m:[8,-51],l:-5,n:-.03,q:[-6,-11],k:[.2,-1,1],r:[8,0],f:[-9,0]},{m:[29,-52],l:-3,n:-.03,q:[11,-6],o:[-14,-40],k:[-.1,0,0],hoch:1},
  {m:[24,-43],o:[8,-34],l:2,p:0,q:0},{m:[20,-70],o:[-17,-68],l:-4,n:-.05,p:0,q:0,k:[-.12,0,0],hoch:1},{m:[29,-40],o:[8,-34],l:7,n:.05,p:0,q:0},
  {l:4,t:3,n:.05,m:[14,-26],o:[14,-32],q:[4,11],k:[.4,3,4],a:1,r:[9,0],f:[-6,0]},{l:4.6,t:3.8,n:.055,m:[14,-25],o:[14,-31],q:[4,11],k:[.43,3.4,5],a:1,r:[9,0],f:[-6,0]}].map(function(h){return Object.assign({},W,h,h.z!=null&&hand!=='r'?{l:h.l+(hand==='l'?11:9),n:.05}:{})});
 var alt={sm:M.skillMoves,fd:M.figureDecor,lt:M.layerTap},lage=null,ergebnis=[],kiste=0,abst=27,I=null,F=null,kopfAn=0,done=0,i;
 function kopfDreh(){if(!F||!F.k)return;var h=I.head;x.translate(h.x+F.k[1],h.y+10+F.k[2]);x.rotate(F.k[0]);x.translate(-h.x,-h.y-10)}
 function figur(nr,ax,ay,extra,dir){I=null;done=0;kopfAn=0;var hR=null,hL=null,ziel=null;
  M.skillMoves=F?{active:true,motion:function(a,q,r){r.lean+=F.l;r.tilt+=F.n;return r},evade:function(){return{lift:F.t,feet:{r:{x:F.r[0]-9,y:F.r[1],toe:0},l:{x:F.f[0]+9,y:F.f[1],toe:0}}}},
   pose:function(a,q,o){var m=F.m,of=F.o,h;if(F.z!=null&&I){ziel=aufLeinwand(F.z);if(hand!=='m'){var s=I.shoulders[hand],dx=ziel.x-s.x,dy=ziel.y-s.y,l=Math.hypot(dx,dy)||1,r=Math.max(12,Math.min(27.4,l-12));h=[s.x+dx/l*r,s.y+dy/l*r];if(hand==='r')m=h;else{of=h;m=[8,-30]}}}
    else if(hand==='l'){of=F.m;m=[8,-30]}hR={x:m[0],y:m[1]};hL={x:of[0],y:of[1]};return q.hand==='l'?{main:{x:hL.x,y:hL.y},off:{x:hR.x,y:hR.y},angle:0}:{main:hR,off:hL,angle:0}}}:null;      // Linkshänder: der Zeichner tauscht die Hände danach noch einmal
  function aufLeinwand(z){var t=I.m,wx=(abst+TUPF[z][0])*(dir?-1:1),wy=LW.mitte-4+TUPF[z][1]+kiste,X=wx+ax-t.e,Y=wy+ay-t.f,de=t.a*t.d-t.b*t.c;return{x:(X*t.d-Y*t.c)/de,y:(Y*t.a-X*t.b)/de}}
  function anziehen(){if(done||!I)return;done=1;kleid(I);x.save();kopfDreh();kopfschmuck(I);x.restore()}
  if(!eig)M.layerTap=function(art){if(kopfAn&&art!=='head'){x.restore();kopfAn=0}if(!I)return;
   if(art==='head'&&F){x.save();kopfDreh();kopfAn=1}else if(art==='armLF')anziehen();
   else if(art==='armR'){anziehen();if(F&&done<2){done=2;if(!F.hoch){aermel('l',I.shoulders.l,hL,1);if(!ohneL&&hand==='r'&&F.p){palette({x:hL.x+3,y:hL.y-1},-.12);faust(hL,1)}}
     if(hand!=='r'&&F.p){var c0=I.chest;strich({x:c0.x-4,y:c0.y-7},{x:c0.x-4,y:-33},'#6e5730',1.4);strich({x:c0.x+5,y:c0.y-7},{x:c0.x+8,y:-33},'#6e5730',1.4);palette({x:c0.x*.5+3,y:-32},0)}}}};
  if(!eig)M.figureDecor=function(a,p){if(p.layer==='back'){I={head:{x:p.head.x,y:p.head.y},chest:{x:p.chest.x,y:p.chest.y},shoulders:{r:{x:p.shoulders.r.x,y:p.shoulders.r.y},l:{x:p.shoulders.l.x,y:p.shoulders.l.y}},m:(function(t){return{a:t.a/SS,b:t.b/SS,c:t.c/SS,d:t.d/SS,e:t.e/SS,f:t.f/SS}})(p.ctx.getTransform())};hinten(I);return}
   if(p.layer==='far'&&p.offHand){aermel('l',p.shoulders.l,p.offHand,1);return}if(p.layer!=='front'||!I)return;
   if(p.head.x!==I.head.x||p.head.y!==I.head.y)I.head={x:p.head.x,y:p.head.y};aermel('r',p.shoulders.r,p.mainHand,0);if(!ohneR)faust(p.mainHand);
   if(kl===5&&!ohneR){R(p.mainHand.x-.6,p.mainHand.y-3.4,3,1.9,'#f6d873');R(p.mainHand.x+.2,p.mainHand.y-4.4,1.7,1.7,'#4fd0c0')}
   if(!F){lage={s:I.shoulders,h:I.head,m:I.m,c:I.chest};return}
   if(F===H[2]&&hand!=='m'){var dh=hand==='r'?p.mainHand:p.offHand;R(dh.x-1.4,dh.y-7.6,3.6,5.6,O);R(dh.x-.6,dh.y-6.8,2,5,haut);if(hand==='r')return}
   if(F===H[3]&&hand!=='m'){var dq=hand==='r'?p.mainHand:p.offHand;R(dq.x-1,dq.y-6.4,3.4,4.6,O);R(dq.x-.4,dq.y-6,2,4.4,haut);return}
   if(!F.q&&F.z==null)return;var h0=hand==='r'?p.mainHand:hand==='l'?p.offHand:{x:p.head.x+4,y:p.head.y+6},z0=ziel||(hand==='m'?{x:h0.x+17,y:h0.y+(F.a?7:2)}:{x:h0.x+F.q[0],y:h0.y+F.q[1]}),fb=FARBE[F.z!=null?nr%5:0];
   if(hand==='l'){aermelVorn(p);faust(h0)}pinsel(h0,z0,hand==='m',fb);if(hand!=='m')R(h0.x-2,h0.y-1,4.2,2.6,haut)};
  function aermelVorn(p){aermel('l',p.shoulders.l,p.offHand,0)}
  try{M.renderLudusActors(x,[Object.assign({g:g,team:0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:dir?P:0,down:false,fallSide:-1,id:'ml-'+e.id,cool:0,phase:0,moveSpeed:0},F?{state:'guard',practice:true,closeCombat:true,armFront:!F.hoch,eyesClosed:F.a===1}:{state:'idle'},extra||{})])}
  finally{if(kopfAn){x.restore();kopfAn=0}}
  return ziel&&I?[Math.round((I.m.a*ziel.x+I.m.c*ziel.y+I.m.e-ax)*10)/10,Math.round((I.m.b*ziel.x+I.m.d*ziel.y+I.m.f-ay)*10)/10]:0}
 // Gezeichnet wird dreifach groß, dann bekommt jeder Bildpunkt die häufigste Farbe seiner neun: scharfe Punkte statt verwischter Ränder
 var RUND=cx.createImageData(ZW,ZH),Z9=new Int32Array(9);
 function zelle(n,f){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ZW*SS,ZH*SS);x.save();var ax=d&&!gang||gang&&n>=NG?ZW-AX:AX;x.setTransform(SS,0,0,SS,ax*SS,AY*SS);try{f(ax)}finally{x.restore()}
  var q=new Int32Array(x.getImageData(0,0,ZW*SS,ZH*SS).data.buffer),o=new Int32Array(RUND.data.buffer),W=ZW*SS,u,v,i,j,k,m,b;
  for(v=0;v<ZH;v++)for(u=0;u<ZW;u++){k=(v*SS)*W+u*SS;m=q[k+W+1];var leerN=0;for(i=0;i<9;i++){b=q[k+(i/3|0)*W+i%3];Z9[i]=b;if(!(b>>>24))leerN++}if(leerN===9){o[v*ZW+u]=0;continue}var best=0;for(i=0;i<9;i++){var z=0;for(j=0;j<9;j++)if(Z9[j]===Z9[i])z++;if(z>best||z===best&&Z9[i]===Z9[4]){best=z;m=Z9[i]}}o[v*ZW+u]=leerN>4?0:!(m>>>24)?q[k+W+1]:m}
  cx.putImageData(RUND,n*ZW,0)}
 try{
  // ML6 (eigen): der Gemalte in seinen eigenen Sachen, dazu zwei Bilder im Stehen: ruhig und mit der Hand am Kinn vor seinem Bild
  if(gang)for(i=0;i<N;i++)(function(i){var s=i%NG;F=s===9?Object.assign({},W,{l:2,p:0,q:0,m:[10,-50],o:[6,-33],k:[.14,1,1]}):null;zelle(i,function(ax){figur(0,ax,AY,s<NGANG?{state:'move',moveSpeed:40,phase:s/NGANG*2*P}:null,i>=NG?1:0)})})(i);
  else{
   // Abstand zur Leinwand: Reichweite der Hand (Schulter + Arm + Pinsel) bis zum fernsten Tupfpunkt. Reicht sie nicht mindestens 23 Punkte weit, steigt er auf eine Kiste
   F=H[4];zelle(0,function(ax){F=null;figur(0,ax,AY,null,0);var s=lage.m.a,v=lage.m.d,S=hand==='m'?{x:lage.h.x+4,y:lage.h.y+6}:lage.s[hand],L=hand==='r'?39.5:hand==='l'?46:38;
    var weit=function(k){var r=99;TUPF.forEach(function(t,j){var dy=(LW.mitte-4+t[1]+k)/v-S.y,q=L*L-dy*dy;r=Math.min(r,q>0?(S.x+H[4+j].l*.8+Math.sqrt(q))*s-t[0]:0)});return r};
    var best=0,q;for(kiste=0;kiste<=12&&weit(best)<23;kiste+=2)if(weit(kiste)>weit(best)+.4)best=kiste;kiste=best;abst=Math.round(Math.max(hand==='l'?18:20,Math.min(30,weit(kiste))))});cx.clearRect(0,0,ZW,ZH);
   for(i=0;i<N;i++)(function(i){F=H[i];zelle(i,function(ax){ergebnis[i]=figur(i,ax,AY,null,d)})})(i)}
 }finally{M.skillMoves=alt.sm;M.figureDecor=alt.fd;M.layerTap=alt.lt}
 // halb durchsichtige Ränder hart (Pixelstil), der weiche Schatten unter den Füßen bleibt
 var id=cx.getImageData(0,0,c.width,c.height),D=id.data,k;for(k=3;k<D.length;k+=4){var al=D[k];if(al&&al<255&&!(D[k-3]<60&&D[k-1]<60&&al<90))D[k]=al>120?255:0}cx.putImageData(id,0,0);
 if(gang){var t=new root.OffscreenCanvas(ZW*NG,ZH*2),q=t.getContext('2d');q.drawImage(c,0,0,ZW*NG,ZH,0,0,ZW*NG,ZH);for(i=0;i<NG;i++)q.drawImage(c,(NG+i)*ZW,0,ZW,ZH,i*ZW+2*AX-ZW,ZH,ZW,ZH);var zg=K.zuschnitt(t,NG,2,ZW,ZH,AX,AY,false);zg.id=e.id;zg.kleid=kl;return zg}
 var z=K.zuschnitt(c,NBILD,1,ZW,ZH,d?ZW-AX:AX,AY,false);z.id=e.id;z.kleid=kl;z.dir=d;z.kiste=kiste;z.abst=abst;z.hand=hand;z.spitze=ergebnis;return z}

if(NODE){module.exports={PLAETZE:PLAETZE,LW:LW,FELD:FELD,TUPF:TUPF,BILD:BILD,NBILD:NBILD,HALTUNGEN:HALTUNGEN,kleidVon:kleidVon,bildVon:bildVon,malSchritt:malSchritt};return}
if(!root.L4){root.L4MALERKERN={male:kernbild};return}

// ═══════════════════════════════ Hauptkern: der Platz ═══════════════════════════════
var L4=root.L4,LOC=root.location&&root.location.search||'';if(!L4.MV||!root.L4MARKT||!L4MARKT.werk||/[?&](ml|ml3)=0(?![0-9])/.test(LOC))return;
var D=root.document,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Wz=L4MARKT.werk,R=Wz.R,al=Wz.al,oval=Wz.oval,linie=Wz.linie,brett=Wz.brett,pfosten=Wz.pfosten,schatten=Wz.schatten,hs=Wz.hs,klein=Wz.klein,kleinB=Wz.kleinB,shade=Wz.shade,seil=Wz.seil,MASS=L4.MASS,TX=null;
var ZEIT=null,NACHT=null,jetzt=function(){return ZEIT!=null?ZEIT:root.performance.now()};
function nacht(){if(NACHT!=null)return NACHT;var G=root.L4GEB;return!!(G&&G.nacht&&G.nacht())}
var MESS={bereit:false,fehler:'',bilder:0,ms:0,max:0,bytes:0};
function blatt(w,h){MESS.bytes+=w*h*4;return Wz.leinwand(w,h)}
function mal(w,h,f){var c=blatt(w,h),g=c.getContext('2d');f(g);return c}
// Zettel mit eigener Farbe je Zeile, leicht zerknittert, oben ein Nagel
function zettel(g,x,y,Z,o){o=o||{};var w=0,h=Z.length*7+3;Z.forEach(function(z){w=Math.max(w,kleinB(z))});w+=6;R(g,x-1,y-1,w+2,h+2,'#24170c');R(g,x,y,w,h,o.f||'#eadfbd');R(g,x,y,w,1,'#fbf4dc');R(g,x+w-3,y+h-3,3,3,'#b9a878');R(g,x,y+h-1,w-3,1,'#cdbf98');Z.forEach(function(z,i){klein(g,z,x+3,y+2+i*7,(o.rot||[]).indexOf(i)>=0?'#a3271c':'#33220f','left')});if(!o.ohneNagel)R(g,x+w/2-1,y-2,2,2,'#8a2a1e');return w}
function tafel(g,cx,y,Z,c,s,hell){var w=0;Z.forEach(function(z){w=Math.max(w,kleinB(z))});w+=10;var h=Z.length*7+4,x=Math.round(cx-w/2);brett(g,x,y,w,h,c,s);Z.forEach(function(z,i){klein(g,z,cx+1,y+3+i*7,'#24150b');klein(g,z,cx,y+2+i*7,hell||'#f8e9bd')});return w}
var F6=FARBE;
function klecks(g,x,y,r,c,s){oval(g,x,y,r,Math.max(1,r*.55),shade(c,.82));oval(g,x-.5,y-.5,r*.8,Math.max(1,r*.4),c);for(var i=0;i<5;i++){var a=hs(s+i)*6.3,d=r*(1.3+hs(s+i*3)*1.3);R(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.55,1+(i&1),1,c)}}

// ── Boden: Farbkleckse, Pfoten bis zum Stall, der Umriss des letzten Modells ──
var BX=854,BY=1694,BW=262,BH=132;
function bodenMalen(g){var i,Z=[[36,86,5,0],[52,97,3,0],[70,88,4,1],[30,110,3,2],[84,104,3,3],[164,88,5,1],[186,99,4,5],[200,84,3,2],[176,112,3,0],[118,112,4,4],[140,120,2,3],[96,72,3,5],[205,117,3,1]];g.translate(0,0);
 for(i=0;i<150;i++){var x=hs(i*1.3+4)*210,y=62+hs(i*2.7+8)*62;al(g,.5,function(){R(g,x,y,1+hs(i)*2,1,hs(i*5)>.5?'#8a6a3e':'#d9bd86')})}      // zertretene Erde
 al(g,.22,function(){oval(g,38,84,20,7,'#3a2814');oval(g,196,84,20,7,'#3a2814');oval(g,118,98,34,8,'#3a2814')});
 al(g,.75,function(){[[103,103,8,1],[127,103,8,1],[100,104,3,1],[111,102,9,1],[136,105,5,1],[98,106,1,5],[141,106,1,4],[100,111,9,1],[112,112,8,1],[124,111,13,1],[138,110,3,1]].forEach(function(q){R(g,q[0],q[1],q[2],q[3],'#efe6cc')});oval(g,93,108,4,3,'#efe6cc');oval(g,93,108,3,2,'#a9875a')});
 klein(g,TX.boden,120,105,'#efe6cc');
 Z.forEach(function(q,j){klecks(g,q[0],q[1],q[2],F6[q[3]],j*7+3)});
 for(i=0;i<13;i++){var px=150+i*8.6,py=108-Math.sin(i*.42)*13-(i&1)*4,f=i<8?'#2f5f9a':'#5c7fa6';al(g,1-i*.055,function(){R(g,px,py,3,2,f);R(g,px-1,py-2,1,1,f);R(g,px+1,py-3,1,1,f);R(g,px+3,py-2,1,1,f)})}      // eine Katze ist durch Blau gelaufen
 for(i=0;i<4;i++)al(g,.8-i*.17,function(){oval(g,62+i*11,121-(i&1)*5,3,1.5,'#b3261c');R(g,57+i*11,120-(i&1)*5,2,2,'#b3261c')})}

// ── Schild am Pfahl ──
function schildMalen(g){schatten(g,52,60,10,3,.32);pfosten(g,45,4,60,4,3.1,-2);R(g,43,57,3,3,'#8f866c');R(g,49,58,4,3,'#a39a7e');
 tafel(g,45,3,[TX.name],'#8a5f34',21,'#fff0c4');R(g,3,2,5,3,'#b3261c');R(g,6,5,1,4,'#b3261c');R(g,80,13,4,2,'#2f5f9a');R(g,82,15,1,3,'#2f5f9a');tafel(g,48,18,TX.regeln,'#6d4a2a',33,'#e9d6a4');
 linie(g,46,33,62,41,'#4a3018',1);R(g,58,38,8,2,'#24170c');R(g,60,40,4,7,'#24170c');R(g,61,41,2,5,'#e0b060')}      // Laterne am kurzen Arm
// ── Zaun „Unsold“: sechs Haken, darunter der Rest vom Schützenfest ──
var ZX=922,ZY=1688,ZB=138,ZH2=46,ZAUN=[];
function zaunMalen(g){var i;g.clearRect(0,0,ZB+8,ZH2+4);schatten(g,74,ZH2-1,70,3,.26);[2,47,92,133].forEach(function(x,j){pfosten(g,x,j%2?3:0,ZH2-1,4,j*3.3+1,j===2?2:0)});
brett(g,1,32,ZB-3,3,'#6b4a2c',9);for(i=0;i<9;i++)brett(g,4+i*15+(i%3),9+(i*5%4),4,ZH2-13-(i*7%6),i%4===2?'#5d7a86':'#745230',i*5+2,{ohneNagel:1});
 for(i=0;i<6;i++){var x=1+i*22.8|0,y=14+(i*5%3),e=ZAUN[i];R(g,x+10,12,2,2,'#c9ced0');if(e&&e.img){linie(g,x+4,y+1,x+11,12,'#cdb27a',1);linie(g,x+18,y+1,x+11,12,'#cdb27a',1);R(g,x,y+1,22,28,'#24170c');g.drawImage(e.img,x+1,y+2,20,26)}
  else if(i===1||i===4){al(g,.55,function(){R(g,x+3,y+5,16,20,'#c9ab78');R(g,x+3,y+5,16,1,'#5d4028');R(g,x+3,y+5,1,20,'#5d4028')})}}      // heller Fleck: hier hing einmal etwas
 brett(g,0,2,ZB,10,'#9a7040',14);klein(g,TX.zaun,70,5,'#24150b');klein(g,TX.zaun,69,4,'#fff0c4')}
// ── Kleinigkeiten ──
function toepfeMalen(g){schatten(g,30,34,28,3,.3);brett(g,1,27,58,4,'#7d5834',8);R(g,5,31,4,4,'#5d4028');R(g,50,31,4,4,'#5d4028');
 [['#c62a1e','#e2543c'],['#7a241a','#94382a'],['#a01712','#d8402c']].forEach(function(f,i){var x=3+i*19,h=i===1?11:13,y=27-h;R(g,x,y,16,h,'#24170c');R(g,x+1,y+1,14,h-1,['#8f866c','#6f7a72','#a5623a'][i]);R(g,x+1,y+1,3,h-1,['#b9b096','#8f9a90','#c98254'][i]);R(g,x,y-1,16,3,'#24170c');R(g,x+1,y-1,14,2,f[0]);R(g,x+3,y-1,5,1,f[1]);R(g,x+11-i*3,y+2,2,4+i*2,f[0]);
  var t=TX.toepfe[i],w=kleinB(t)+2;R(g,x+8-w/2,y+h-7,w,7,'#eadfbd');klein(g,t,x+8,y+h-6,i===2?'#a3271c':'#33220f')});
 linie(g,38,12,44,-1,'#24170c',2);linie(g,39,12,45,0,'#c08a4e',1);R(g,43,0,3,3,'#e8e0cc');zettel(g,17,1,[TX.rot],{f:'#e9dcb6',rot:[0],ohneNagel:1})}
var MODELLE=[];
function hockerMalen(g,was){schatten(g,17,37,14,3,.32);linie(g,7,24,4,37,'#24170c',3);linie(g,26,24,29,37,'#24170c',3);linie(g,8,24,5,36,'#8c6740',1);linie(g,27,24,30,36,'#8c6740',1);linie(g,6,32,28,31,'#6b4a2c',1);brett(g,3,20,28,4,'#8c6740',12);
 if(was===0){linie(g,8,20,17,15,'#24170c',3);linie(g,17,15,26,20,'#24170c',3);linie(g,8,20,17,16,'#7a4a28',1);linie(g,17,16,26,20,'#7a4a28',1);R(g,15,14,5,4,'#24170c');R(g,16,15,3,2,'#d8ac3c')}
 else if(was===1){oval(g,17,13,7,6,'#24170c');oval(g,17,13,6,5,'#e6dcc4');oval(g,17,10,5,2.4,'#a04a86');R(g,16,18,2,2,'#cbbf9f');linie(g,17,7,13,1,'#4f6a2c',2);linie(g,17,7,18,0,'#6f8b44',2);linie(g,17,7,22,2,'#4f6a2c',2);R(g,13,13,2,1,'#5d4028');R(g,19,13,2,1,'#5d4028')}      // die Rübe hält länger still als jeder Mensch
 else if(was===2){R(g,11,3,9,17,'#24170c');R(g,12,4,7,15,'#6b4526');R(g,18,13,9,7,'#24170c');R(g,18,14,8,5,'#7d5430');R(g,12,4,2,14,'#94683c');R(g,11,2,9,2,'#8c6740');R(g,23,13,2,2,'#eac39a');R(g,14,8,3,1,'#cdb27a');R(g,14,11,3,1,'#cdb27a')}
 R(g,8,23,18,7,'#24170c');R(g,9,24,16,5,'#eadfbd');klein(g,TX.hocker,17,24,'#a3271c')}
function stuhlMalen(g){schatten(g,13,38,12,3,.3);R(g,2,1,3,37,'#24170c');R(g,3,2,1,35,'#a17848');R(g,19,2,3,20,'#24170c');R(g,20,3,1,18,'#8c6740');brett(g,4,3,15,3,'#8c6740',5);brett(g,4,9,15,3,'#7d5834',7);brett(g,2,20,21,4,'#8c6740',9);R(g,3,16,19,5,'#24170c');R(g,4,17,17,3,'#8e3a4e');R(g,5,17,8,1,'#b8566a');
 [[6,18],[10,17],[14,18],[17,17],[8,19],[12,19]].forEach(function(p){R(g,p[0],p[1],2,1,'#d9a052')});R(g,20,24,3,14,'#24170c');R(g,21,24,1,13,'#8c6740');linie(g,4,31,21,30,'#6b4a2c',1);linie(g,15,24,15,30,'#cdb27a',1);zettel(g,1,28,[TX.stuhl],{ohneNagel:1})}      // Katzenhaare, die Katze kommt mit ML6
function rahmenMalen(g){schatten(g,29,43,20,3,.3);var x=15,i;R(g,x,0,27,31,'#24170c');R(g,x+1,1,25,29,'#c8952c');R(g,x+1,1,25,1,'#f6e08a');R(g,x+1,1,1,29,'#f0c64e');R(g,x+4,4,19,23,'#7a5518');for(i=0;i<5;i++){R(g,x+3+i*5,2,2,1,'#fff0b0');R(g,x+3+i*5,28,2,1,'#8a6218')}[[0,0],[24,0],[0,28],[24,28]].forEach(function(p){R(g,x+p[0]-1,p[1]-1,5,5,'#24170c');R(g,x+p[0],p[1],3,3,'#f0c64e')});g.clearRect(x+5,5,17,21);R(g,x+5,5,17,1,'#24170c');R(g,x+5,5,1,21,'#24170c');
 var Z=TX.rahmen,w=Math.max(kleinB(Z[0]),kleinB(Z[1]))+6;zettel(g,Math.round(28-w/2),29,Z,{rot:[1],ohneNagel:1})}
function lappenMalen(g){schatten(g,16,14,15,3,.28);[[2,8,28,6,'#8a7a90'],[5,4,20,7,'#d8cdaa'],[14,6,16,6,'#7a3a4e'],[9,2,9,4,'#efe6cc']].forEach(function(q,i){R(g,q[0]-1,q[1]-1,q[2]+2,q[3]+2,'#24170c');R(g,q[0],q[1],q[2],q[3],q[4]);R(g,q[0]+1,q[1],q[2]-3,1,shade(q[4],1.2));for(var k=0;k<4;k++)R(g,q[0]+hs(i*4+k)*(q[2]-3),q[1]+1+hs(i+k*3)*(q[3]-2),2,1,F6[(i+k)%6])});R(g,5,10,8,1,'#d8ac3c');R(g,22,9,3,3,'#24170c');R(g,23,10,1,1,'#d8ac3c')}

// ── Staffeleien ── je Platz drei Stufen: Besenstiele, Holzbock, geschnitzt und vergoldet; Bild 52 × 76, Fußmitte (26, 72)
var SW=52,SH=76,SFX=26,SFY=72;
function stange(g,x0,y0,x1,y1,d,c){linie(g,x0-1,y0,x1-1,y1,'#24170c',d+2);linie(g,x0,y0,x1,y1,c,d);linie(g,x0,y0,x1,y1,shade(c,1.28),1)}
function staffelei(g,nr,st){var M=SFX,F=SFY,i;schatten(g,M+2,F,20,4,.34);
 if(st===0){stange(g,M,14,M+(nr?-3:4),F-6,2,'#5d4028');stange(g,M+2,8,M-15,F,2,nr?'#8f8a7a':'#a17848');stange(g,M-2,9,M+15,F-1,2,nr?'#a17848':'#7d5834');
  if(nr){R(g,M-7,2,12,3,'#24170c');for(i=0;i<5;i++)R(g,M-7+i*2.6,4,1,5,'#8a9298');R(g,M-6,3,10,1,'#8a9298');R(g,M+2,4,3,8,'#24170c');R(g,M+3,1,1,10,'#c9ced0')}      // Rechen und Speerschaft
  else{R(g,M-1,0,9,9,'#24170c');for(i=0;i<8;i++)R(g,M+i,1+(i*3%3),1,8-(i%3),i%2?'#d6b96e':'#aa8a44');R(g,M-7,3,7,6,'#24170c');for(i=0;i<6;i++)R(g,M-6+i,4+(i%2),1,5,i%2?'#8c6a3a':'#c0a058')}      // zwei Besen
  seil(g,M-2,9,5,3);stange(g,M-13,53,M+13,nr?52:54,2,'#7d5834');seil(g,M-14,52,3,2);seil(g,M+11,51,3,2)}
 else if(st===1){pfosten(g,M-1,4,F-7,3,nr+2,0);stange(g,M-6,10,M-16,F,3,nr?'#6f7f6a':'#8c6740');stange(g,M+6,10,M+16,F,3,nr?'#8c6740':'#7d5834');brett(g,M-9,7,18,4,nr?'#6a8a94':'#a17848',nr*7+3);brett(g,M-16,52,32,4,'#8c6740',nr*5+8);brett(g,M-13,62,26,3,'#6b4a2c',nr*3+4);
  [[-7,8],[6,8],[-13,53],[12,53]].forEach(function(p){R(g,M+p[0],p[1]+.5,2,2,'#c9ced0')});if(nr){R(g,M-3,2,7,5,'#24170c');R(g,M-2,3,5,3,'#c23a2c')}else{linie(g,M+12,56,M+13,63,'#cdb27a',1);R(g,M+10,63,7,5,'#24170c');R(g,M+11,64,5,3,'#d8cdaa')}}
 else{var H=nr?'#4a2c22':'#7a4a28',G='#e0b040',g2='#fbe592';stange(g,M,8,M,F-8,3,H);stange(g,M-6,12,M-15,F-3,3,H);stange(g,M+6,12,M+15,F-3,3,H);[-1,1].forEach(function(s){for(i=0;i<5;i++)R(g,M+s*(7+i*1.7)-1,18+i*10,3,2,i%2?g2:G);R(g,M+s*15-3,F-5,7,5,'#24170c');R(g,M+s*15-2,F-4,5,3,G);R(g,M+s*15-2,F-2,1,2,'#24170c');R(g,M+s*15+1,F-2,1,2,'#24170c');oval(g,M+s*9,9,4,4,'#24170c');oval(g,M+s*9,9,3,3,G);R(g,M+s*9-1,8,2,2,H)});      // Löwenfüße und Schnecken
  R(g,M-9,7,19,6,'#24170c');R(g,M-8,8,17,4,G);R(g,M-8,8,17,1,g2);if(nr){oval(g,M,4,4,4,'#24170c');oval(g,M,4,3,3,'#efe6cc');R(g,M-2,4,1,1,'#24170c');R(g,M+1,4,1,1,'#24170c');R(g,M-1,7,3,1,'#efe6cc')}else{for(i=0;i<7;i++){var a=Math.PI*(1.05+i*.15);R(g,M+Math.cos(a)*7-1,8+Math.sin(a)*7,3,2,'#24170c');R(g,M+Math.cos(a)*7,8+Math.sin(a)*7,2,1,g2)}}
  R(g,M-17,51,35,6,'#24170c');R(g,M-16,52,33,4,G);R(g,M-16,52,33,1,g2);for(i=0;i<8;i++)R(g,M-14+i*4,54,2,1,'#8a6218')}}
// Leinwand samt Rahmen, Zettel oder Tuch; ein Bild je Staffelei, neu gemalt nur bei einer Änderung
var CW=52,CH=54;
function leinwandMalen(p){var g=p.lwc.getContext('2d'),x=16,y=5,st=p.stufe;g.clearRect(0,0,CW,CH);var i;
 if(p.tuch){for(i=0;i<30;i++){var u=30+Math.round(Math.sin(i*.9+p.nr*2)*1.6+hs(i+p.nr*9)*2);R(g,x-5+i,y-4,1,u+2,'#24170c');R(g,x-5+i,y-3,1,u,shade(p.nr?'#8c8fa0':'#c9b98e',.8+.24*Math.sin(i*.75+p.nr)))}[[3,8,2],[15,18,0],[22,6,1],[9,21,3]].forEach(function(q){R(g,x-5+q[0],y+q[1],3,2,F6[q[2]])});if(p.nr){R(g,x+3,y+7,7,7,'#6d5a7a');R(g,x+3,y+7,7,1,'#a99ab4')}return}
 var c=['#8f7543','#a17848','#e0b040'][st];R(g,x-2,y-2,24,30,'#24170c');R(g,x-1,y-1,22,28,c);R(g,x-1,y-1,22,1,shade(c,1.35));R(g,x-1,y+26,22,1,shade(c,.7));if(st===2)[[0,0],[19,0],[0,25],[19,25]].forEach(function(q){R(g,x-1+q[0],y-1+q[1],3,3,'#fff0b0')});
 var im=p.bild;if(im){g.drawImage(im,x,y,LW.w,LW.h);if(p.extra)p.extra.forEach(function(q){R(g,x+q[0],y+q[1],q[2],q[3],q[4])})}else{R(g,x,y,20,26,st?'#ece3c8':'#cdb888');for(i=0;i<34;i++)R(g,x+(i*7%20),y+(i*11%26),1,1,st?'#ddd2b2':i%2?'#b8a272':'#dccaa0')}
 if(st===0)[[3,-2],[16,-2],[-2,20],[20,8]].forEach(function(q){R(g,x+q[0],y+q[1],2,2,'#c9ced0')});
 if(p.h==='leer'){var Z=TX.frei[p.nr],w=0;Z.forEach(function(z){w=Math.max(w,kleinB(z))});zettel(g,Math.round(26-(w+6)/2),p.nr?14:21,Z,{rot:[Z.length-1]})}}
function neuLeinwand(p){leinwandMalen(p);var b=p.lwb;b._zi=null;b._zq=null;L4.neuStelle({x:b.x,y:b.y,w:b.w,h:b.h})}
// Probebild, bis ML2 echte malt: eine Kohlezeichnung, die mit f = 0 … 1 wächst
function probe(nr,f){var p=P[nr];if(!p)return false;var c=p.probe||(p.probe=blatt(20,26)),g=c.getContext('2d'),S=[],K='#2a2420',i;R(g,0,0,20,26,'#d9c598');for(i=0;i<20;i++)R(g,(i*7)%20,(i*11)%26,1,1,'#c4ad7c');
 S.push([14,1,5,4,'#d9a52c'],[15,2,1,1,K],[17,2,1,1,K],[13,6,1,1,'#d9a52c']);[[6,3,7,1],[5,4,1,6],[13,4,1,6],[6,10,7,1]].forEach(function(q){S.push(q.concat(K))});S.push([5,2,9,2,nr?'#c9a04a':'#6d3a1c'],[7,6,1,1,K],[11,5,1,2,K],[8,8,4,1,'#b3261c'],[9,11,1,7,K],[4,12,5,1,K],[10,13,6,1,K],[3,11,1,1,K],[2,12,2,1,K],[3,13,1,1,K],[8,18,1,5,K],[7,22,2,1,K],[10,18,1,4,K],[11,22,3,1,K],[16,7,1,7,'#2f5f9a'],[15,13,3,1,'#2f5f9a'],[1,24,18,1,'#3f7d46'],[2,20,3,2,'#b3261c'],[1,22,2,1,'#b3261c']);
 for(i=0;i<S.length*Math.max(0,Math.min(1,f));i++)R(g,S[i][0],S[i][1],S[i][2],S[i][3],S[i][4]);p.bild=c;neuLeinwand(p);return true}

// ═══════ Die beiden Maler ═══════
var P=PLAETZE.map(function(q){return{nr:q.nr,o:q,h:'leer',t:0,wer:null,b:null,gang:null,holt:0,stufe:0,kleid:0,tuch:false,bild:null,x:q.x,y:q.y,weg:null,wohin:'',heim:false,sicht:-1e9}});
function gladDaten(id){var S=root.AT3SPIEL,k=S&&S.kern?S.kern():null;return k&&k.glaDaten?k.glaDaten({person:id}).then(function(r){return r&&r.g||null}):Promise.resolve(null)}
function zu(b){if(b&&b.bild){MESS.bytes-=b.bytes;if(b.bild.close)b.bild.close();b.bild=null}}
function stehX(p){return p.o.s.x+(p.o.dir?1:-1)*(p.b?p.b.abst:28)}
// wer: {pid} (Daten holt der Weltkern) oder {g} (1.0-Gladiator), dazu kleid 0–5 oder k (Können); null = Platz frei, er geht heim. o.sofort: steht gleich da
function besetze(nr,wer,o){var p=P[nr];if(!p)return Promise.resolve(false);o=o||{};var lauf=++p.holt;
 if(!wer){p.wer=null;if(p.h!=='leer'&&!o.sofort&&!p.heim&&sieht(p)&&p.gang!==0)gehe(p,'leer');else leer(p);return Promise.resolve(true)}
 var kl=wer.kleid!=null?Math.max(0,Math.min(5,wer.kleid|0)):wer.k!=null?kleidVon(wer.k):-1,neu=!p.wer||p.wer.id!==(wer.pid||wer.g&&wer.g.id);
 return Promise.resolve(wer.g||gladDaten(wer.pid)).then(function(g){if(!g)throw new Error('no data '+wer.pid);if(lauf!==p.holt)return false;if(kl<0)kl=kleidVon((g.mal&&g.mal.k||0)/10);      // Können aus dem Gladiator selbst (g.mal in Zehnteln, ML1)
  if(!neu&&p.b&&p.kleid===kl&&!wer.g){p.wer.g=g;return true}
  if(!neu&&p.b&&p.steigt===kl&&!wer.g)return true;      // ML6: sein Aufstieg läuft schon
  return Wz.frage('malerbild',{gs:[{id:nr,g:g,kleid:kl,dir:p.o.dir}]}).then(function(r){var b=r.bilder[0];if(!b)throw new Error('malerbild');if(lauf!==p.holt){if(b.bild.close)b.bild.close();return false}
   // ML6: Steigt er auf, wechselt das Kleid erst mitten in der Szene. Fällt sie aus, ruft sie tausch trotzdem
   var id=wer.pid||g.id,tausch=function(){if(p.steigt!==kl||!p.b||!p.wer||p.wer.id!==id){if(b.bild.close)b.bild.close();return false}return anziehen(b)};
   if(!neu&&p.b&&kl>p.kleid&&!o.sofort&&root.L4MALERLEBEN){p.steigt=kl;if(root.L4MALERLEBEN.aufstieg(nr,kl,tausch))return true;p.steigt=0}
   return anziehen(b)});
  function anziehen(b){
   zu(p.b);p.b=b;MESS.bytes+=b.bytes;p.wer={id:wer.pid||g.id,g:g,name:g.name};p.fig.name=g.name;p.kleid=kl;p.steigt=0;if(p.gang)zu(p.gang);p.gang=null;var s=kl>>1;if(s!==p.stufe){p.stufe=s;var q=p.sc.getContext('2d');q.clearRect(0,0,SW,SH);staffelei(q,nr,s);p.sb._zi=null;p.sb._zq=null;L4.neuStelle({x:p.sb.x,y:p.sb.y,w:SW,h:SH})}
   if(neu&&!o.sofort&&!nacht())setze(p,'kommt');else{p.weg=null;if(p.h==='leer'||p.h==='kommt')setze(p,'warten');hinstellen(p)}neuLeinwand(p);L4.neuZeichnen();return true}}).catch(function(e){MESS.fehler=String(e&&e.message||e);if(root.console)console.warn('ML3:',e);return false})}
function leer(p){p.h='leer';p.pose=null;p.steigt=0;p.extra=null;p.weg=null;hinstellen(p);p.heim=false;p.bild=null;p.mb='';zu(p.b);p.b=null;if(p.gang)zu(p.gang);p.gang=null;p.kleid=0;if(p.stufe){p.stufe=0;var q=p.sc.getContext('2d');q.clearRect(0,0,SW,SH);staffelei(q,p.nr,0);p.sb._zi=null;p.sb._zq=null;L4.neuStelle({x:p.sb.x,y:p.sb.y,w:SW,h:SH})}modell();neuLeinwand(p)}
// Stellt ihn an seinen Platz; die Lage der Figur gehört dazu, sonst gilt er weiter als außer Sicht
function hinstellen(p){p.x=stehX(p);p.y=p.o.y;if(p.fig){p.fig.x=p.x;p.fig.y=p.fig.fy=p.y}L4.neuZeichnen()}
function sieht(p){return jetzt()-Math.max(p.sicht,UHR)<2500}
// Weg vom Tor neben der Straße, links am Wegweiser vorbei; der zweite geht vor den Staffeleien her
function pfad(p){var x=stehX(p),y=p.o.y;return p.nr?[[826,1400],[826,1700],[846,1786],[876,1824],[1056,1824],[1058,1800],[x,y]]:[[826,1400],[826,1700],[852,1784],[x,y]]}
function gehe(p,ziel){var W=pfad(p),L=[0],i;if(ziel!=='da')W.reverse();for(i=1;i<W.length;i++)L.push(L[i-1]+Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]));p.weg={W:W,L:L,t:jetzt(),ziel:ziel,li:0};p.x=W[0][0];p.y=W[0][1];if(p.fig){p.fig.x=p.x;p.fig.y=p.fig.fy=p.y}
 if(!p.gang&&p.wer||!p.gang&&p.b&&p.letzt){var w=p.wer||p.letzt,b0=p.b;p.gang={laedt:1};Wz.frage('malerbild',{gs:[{id:p.nr,g:w.g,kleid:p.kleid}],gang:1}).then(function(r){var b=r.bilder[0];if(!b)return;if(p.b!==b0||!p.weg){if(b.bild.close)b.bild.close();if(p.gang&&p.gang.laedt)p.gang=null;return}p.gang=b;MESS.bytes+=b.bytes;p.weg.t=jetzt()}).catch(function(e){MESS.fehler=String(e&&e.message||e);if(p.weg)p.weg.t=-1e9})}}
function da(p){var z=p.weg&&p.weg.ziel;p.weg=null;if(p.gang)zu(p.gang);p.gang=null;if(z==='leer'){leer(p);return}if(z==='heim'){p.heim=true;hinstellen(p);return}hinstellen(p);p.heim=false;if(p.h==='kommt')p.h='warten';if(p.danach){p.h=p.danach;p.danach=''}p.t=jetzt();modell()}
function setze(p,n){if(p.wer)p.letzt=p.wer;p.t=jetzt();if(n==='kommt'){p.h=n;p.heim=false;gehe(p,'da')}else{p.h=n;if(p.weg&&p.weg.ziel==='da')da(p)}modell();L4.neuZeichnen()}
function haltung(nr,n){var p=P[nr];if(!p||HALTUNGEN.indexOf(n)<0&&n!=='einschlagen')return false;if(n==='leer'){leer(p);return true}if(!p.b)return false;if(n==='schlafen'&&p.heim)p.heim=false;if(n!=='kommt'&&(p.heim||p.weg)){p.danach=n;return true}      // unterwegs oder nachts daheim: gilt, sobald er wieder dasteht
 var war=p.h==='leer';if(p.h!==n||n==='kommt'||n==='messen')setze(p,n);if(war)neuLeinwand(p);return true}
function leinwand(nr,img){var p=P[nr];if(!p)return false;p.bild=img||null;if(!img){p.mb='';p.extra=null}neuLeinwand(p);return true}
// ML2: das kleine Gemälde (20 × 26) aus dem Hintergrundkern; null, solange es keins gibt
function gemaelde(b,f){return Wz.frage('malbild',{bild:b,gross:0,fort:f}).then(function(r){return r&&r.img||null}).catch(function(e){MESS.fehler=String(e&&e.message||e);return null})}
// Bild auf der Staffelei samt Fortschritt; gefragt wird nur alle 4 %, eine Anfrage zugleich
function malt(nr,b,f){var p=P[nr];if(!p||!b)return Promise.resolve(false);var ek=b.nr+':'+b.seed;if(p.ek!==ek){p.ek=ek;p.extra=null}var s=b.nr+':'+b.seed+':'+Math.round((f==null?1:f)*25);if(p.mb===s||p.mbl)return Promise.resolve(true);p.mbl=1;return gemaelde(b,f==null?1:f).then(function(img){p.mbl=0;if(!img)return false;p.mb=s;leinwand(nr,img);return true})}
function zaun(L){ZAUN=(L||[]).slice(0,6).map(function(e){return e&&e.img?e:e&&e.width?{img:e}:e?{b:e,img:null}:null});zaunMalen(ZC2.getContext('2d'));ZBILD._zi=null;ZBILD._zq=null;L4.neuStelle({x:ZX,y:ZY,w:ZB,h:ZH2});
 // nur Angaben (Spielstand z.ml.zaun): das Gemälde malt ML2 im Hintergrundkern
 ZAUN.forEach(function(e){if(!e||e.img||!e.b)return;gemaelde(e.b,1).then(function(img){if(img&&ZAUN.indexOf(e)>=0){e.img=img;zaunMalen(ZC2.getContext('2d'));ZBILD._zi=null;ZBILD._zq=null;L4.neuStelle({x:ZX,y:ZY,w:ZB,h:ZH2})}})});return true}
var MB=null,MODELL=-1,OHNE=false;function modell(){var n=OHNE?3:P[0].h==='ueben'?1:P[1].h==='ueben'?2:0;if(n===MODELL||!MB)return;MODELL=n;MB.img=MODELLE[n];MB._zi=null;MB._zq=null;L4.neuStelle({x:MB.x,y:MB.y,w:MB.w,h:MB.h})}
var ZZZ=[0,0,5, 3,1,1, 2,2,1, 1,3,1, 0,4,5];
// Ein Stück weiter auf seinem Weg (nur aus der Uhrzeit gerechnet); false = angekommen
function rueck(p,t){var w=p.weg,s=(t-w.t)*.062,L=w.L,k=1;if(s>=L[L.length-1]||s<0){da(p);return false}while(L[k]<s)k++;var u=(s-L[k-1])/(L[k]-L[k-1]||1),A=w.W[k-1],B=w.W[k];p.x=A[0]+(B[0]-A[0])*u;p.y=A[1]+(B[1]-A[1])*u;if(Math.abs(B[0]-A[0])>3)w.li=B[0]<A[0]?1:0;p.fig.x=p.x;p.fig.y=p.fig.fy=p.y;return true}
function maleMaler(p){return function(g){var t0=root.performance.now(),t=jetzt();p.sicht=t;if(p.h==='leer'||p.heim||!p.b)return;g.imageSmoothingEnabled=false;
 var b=p.b,x=stehX(p),y=p.o.y,i,w=p.weg;
 if(w){var G=p.gang;if(G&&G.bild){if(rueck(p,t)){x=p.x;y=p.y;i=Math.floor((t-w.t)*.062/5.2)%NGANG;
    g.drawImage(G.bild,i*G.cw,w.li*G.ch,G.cw,G.ch,Math.round(x-G.ax),Math.round(y-G.ay),G.cw,G.ch);mess(t0);return}}
  else{if(w.t<0||!G)da(p);else if(w.ziel==='da')return}
  if(p.h==='leer'||p.heim||!p.b)return}
 p.fig.x=x;p.fig.y=p.fig.fy=y;i=p.pose?p.pose.b:bildVon(p.h,t-p.t,p.nr);var rx=0,ry=0;if(p.pose){rx=Math.round(p.pose.dx||0);ry=Math.round(p.pose.h||0)}var K=b.kiste;if(K){R(g,x-12,y-K,24,K+1,'#24170c');R(g,x-11,y-K+1,22,K-1,'#a17848');R(g,x-11,y-K+1,22,1,'#d0a468');R(g,x-4,y-K+1,1,K-1,'#5d4028');R(g,x+4,y-K+1,1,K-1,'#5d4028')}
 if(p.pose&&p.pose.a){g.save();g.translate(x+rx,y-K-ry);g.rotate(p.pose.a);g.drawImage(b.bild,i*b.cw,0,b.cw,b.ch,-b.ax,-b.ay,b.cw,b.ch);g.restore()}
 else g.drawImage(b.bild,i*b.cw,0,b.cw,b.ch,x-b.ax+rx,y-K-b.ay-ry,b.cw,b.ch);
 if(i>=4&&i<9&&b.spitze[i]&&!rx&&!ry){var m=malSchritt(p.nr,t-p.t),q=b.spitze[i],r=m.u<.5?1:2,c=F6[i%5];R(g,x+q[0]-(p.o.dir?r:0),y-K+q[1],r+1,1+(m.u>.3?1:0),c)}      // frischer Tupfer unter der Spitze
 if(p.h==='schlafen')for(var j=0;j<3;j++){var v=((t-p.t)/3400+j/3)%1,a=v<.15?v/.15:v>.75?(1-v)/.25:1,zx=Math.round(x+(p.o.dir?-10:6)+(p.o.dir?-1:1)*v*8),zy=Math.round(y-K-54-v*26);g.globalAlpha=Math.max(0,a);for(var o=0;o<2;o++){g.fillStyle=o?'#f6eed6':O;for(var z=0;z<ZZZ.length;z+=3)g.fillRect(zx+ZZZ[z]+(o?0:1),zy+ZZZ[z+1]+(o?0:1),ZZZ[z+2],1)}g.globalAlpha=1}
 mess(t0)}}
function mess(t0){t0=root.performance.now()-t0;MESS.bilder++;MESS.ms+=(t0-MESS.ms)/Math.min(MESS.bilder,120);if(t0>MESS.max)MESS.max=t0}
// Tag und Nacht: abends Tuch drüber und heim, morgens zurück; wer nicht zu sehen war, ist einfach da oder fort. Dazu die Laterne am Schild
var UHR=-1e9,SCHEIN=null,LX=841+61,LY=1678+41;
function uhr(g){var n=nacht(),t=jetzt(),frisch=t-UHR<2500;UHR=t;P.forEach(function(p){var tu;if(p.weg){if(!frisch)da(p);else if(p.gang&&p.gang.bild)rueck(p,t);else if(p.weg.t<0||!p.gang)da(p)}if(p.b&&n&&p.h!=='schlafen'&&!p.heim&&!p.weg&&!p.bleibt){if(frisch){p.danach=p.h==='kommt'?'warten':p.h;gehe(p,'heim')}else{p.danach=p.h==='kommt'?'warten':p.h;p.heim=true}}
  else if(p.b&&!n&&p.heim){var d=p.danach;if(frisch){p.h='kommt';p.heim=false;gehe(p,'da');p.danach=d}else{p.heim=false;p.danach='';p.t=t}}
  tu=n&&(!p.b||p.heim||p.h==='schlafen');if(tu!==p.tuch){p.tuch=tu;neuLeinwand(p)}});
 if(n){R(g,LX,LY,2,5,'#ffe08a');R(g,LX,LY+1,1,2,'#fff6d0');g.globalCompositeOperation='lighter';g.globalAlpha=.5+.08*Math.sin(t*.0091)+.07*Math.sin(t*.0037);g.drawImage(SCHEIN,LX-55,LY-34,112,76);g.globalAlpha=1;g.globalCompositeOperation='source-over'}}

// ── Anmelden ──
var ZC2=null,ZBILD=null;
function stelle(id,x,y,w,h,f,o){return L4.bild(Object.assign({id:id,x:x,y:y,w:w,h:h,fy:y+h-3,img:mal(w,h,f)},o||{}))}
function aufstellen(){L4.bild({id:'ml3-boden',ebene:'boden',x:BX,y:BY,w:BW,h:BH,img:mal(BW,BH,bodenMalen)});
 stelle('ml3-schild',841,1678,94,64,schildMalen,{fy:1738,fuss:{x:883,y:1733,w:12,h:6}});
 ZC2=mal(ZB,ZH2,zaunMalen);ZBILD=L4.bild({id:'ml3-zaun',x:ZX,y:ZY,w:ZB,h:ZH2,fy:ZY+ZH2-2,fuss:{x:ZX,y:ZY+ZH2-6,w:ZB,h:5},img:ZC2});
 for(var i=0;i<4;i++)MODELLE.push(mal(34,41,(function(i){return function(g){hockerMalen(g,i)}})(i)));MB=L4.bild({id:'ml3-modell',x:944,y:1717,w:34,h:41,fy:1755,img:MODELLE[0]});MODELL=0;
 stelle('ml3-toepfe',882,1781,60,38,toepfeMalen,{fy:1815});stelle('ml3-lappen',1018,1796,32,18,lappenMalen);stelle('ml3-rahmen',1066,1766,58,48,rahmenMalen,{fy:1809});stelle('ml3-stuhl',981,1714,27,42,stuhlMalen,{fy:1752});
 P.forEach(function(p){var s=p.o.s;p.sc=mal(SW,SH,function(g){staffelei(g,p.nr,0)});p.sb=L4.bild({id:'ml3-staffelei-'+p.nr,x:s.x-SFX,y:s.y-SFY,w:SW,h:SH,fy:s.y,fuss:{x:s.x-16,y:s.y-5,w:32,h:6},img:p.sc});
  p.lwc=blatt(CW,CH);p.lwb=L4.bild({id:'ml3-leinwand-'+p.nr,x:s.x-26,y:s.y+LW.mitte-13-5,w:CW,h:CH,fy:s.y+.5,img:p.lwc});leinwandMalen(p);
  p.fig=L4.figur({id:'ml3-maler-'+p.nr,name:'',x:p.o.x,y:p.o.y,fy:p.o.y,bw:96,bh:92,unten:6,tw:16,th:56,male:maleMaler(p),gleich:function(){return p.h==='leer'||p.heim||!p.b?0:null},tippen:function(){return API.tippen(p.nr)}})});
 SCHEIN=mal(112,76,function(g){for(var r=13;r>0;r--){g.globalAlpha=.035;g.fillStyle='#ffb84a';g.beginPath();g.ellipse(56,38,r*4.1,r*2.8,0,0,7);g.fill()}});
 L4.leben({id:'ml3-uhr',ebene:'oben',fps:8,rect:{x:LX-56,y:LY-36,w:114,h:80},male:uhr});
 [[ZX-2,1726,ZB+4,8],[883,1732,12,8],[944,1744,32,12],[974,1740,42,14],[880,1804,68,14],[1012,1798,46,14],[1060,1796,72,16],[900,1762,58,12],[990,1762,62,12],[888,1770,24,8],[1036,1770,24,8]].forEach(function(q){L4.gehkarte.setze({x:q[0],y:q[1],w:q[2],h:q[3]},2)});
 MESS.bereit=true;P.forEach(neuLeinwand)}
// ML4 ersetzt das durch Karte und Liste; bis dahin ein Spruch. Ohne wiederholten Spruch
function antippen(nr){var p=P[nr],L=TX.sprueche[p.h]||TX.sprueche.warten;if(!p.b||p.heim||!L4.zeige)return false;p.sp=((p.sp==null?-1:p.sp)+1)%L.length;return L4.zeige({x:p.x,y:p.y-MASS-12-p.b.kiste},L[p.sp],{ms:3400,breit:132})}
// ML1: at3:maler meldet die Staffeleien (Spielstand z.ml.S). Gleicher Mann, gleiche Kleidung: nichts tun
function vonMeldung(d){var S=d&&(d.S||d.staffeleien);if(!Array.isArray(S))return;[0,1].forEach(function(nr){var s=S[nr],p=P[nr],id=s&&s.pid||0;if(!id){if(p.wer||p.fragt){p.fragt=0;besetze(nr,null)}return}
  if(p.fragt===id&&s.kleid==null&&!p.b)return;p.fragt=id;besetze(nr,s.kleid!=null?{pid:id,kleid:s.kleid}:{pid:id},{sofort:UHR<0})})}
if(root.addEventListener)root.addEventListener('at3:maler',function(e){if(MESS.bereit)vonMeldung(e.detail);else API._spaeter=e.detail});
var API=root.L4MALER={plaetze:PLAETZE.map(function(q){return{nr:q.nr,x:q.x,y:q.y,kunde:q.kunde,staffelei:q.s}}),haltungen:HALTUNGEN,haltung:haltung,leinwand:leinwand,malt:malt,zaun:zaun,besetze:besetze,tippen:antippen,
 // ML6 (malerleben.js): pose(nr, {b: Bild im Streifen, dx, h, a}|null) legt sich über die Haltung · kleckse(nr, [[x, y, w, h, Farbe] …]) auf dem Übungsbild, bis das nächste beginnt · ohneModell(true) nimmt die Rübe vom Hocker
 pose:function(nr,o){var p=P[nr];if(p.pose!==o){p.pose=o||null;L4.neuZeichnen()}},kleckse:function(nr,L){var p=P[nr];if(!p.bild||!L)return false;p.extra=(p.extra||[]).concat(L).slice(-160);neuLeinwand(p);return true},ohneModell:function(an){OHNE=!!an;modell()},
 bild:function(nr){return P[nr].bild},extra:function(nr){return(P[nr].extra||[]).slice()},zaunListe:function(){return ZAUN},farben:F6,bleibt:function(nr,an){if(P[nr])P[nr].bleibt=!!an},kleidVon:kleidVon,probe:probe,meldung:vonMeldung,mess:MESS,texte:function(){return TX},
 lage:function(nr){var p=P[nr];return{haltung:p.h,x:p.x,y:p.y,wer:p.wer&&p.wer.id,kleid:p.kleid,stufe:p.stufe,geht:p.weg?p.weg.ziel:'',heim:p.heim,tuch:p.tuch,bereit:!!p.b,kiste:p.b?p.b.kiste:0,abst:p.b?p.b.abst:0,hand:p.b?p.b.hand:'',spitze:p.b?p.b.spitze:null,bytes:(p.b?p.b.bytes:0)+(p.gang&&p.gang.bytes||0),modell:MODELL}},
 _bild:function(nr){var p=P[nr];return bildVon(p.h,jetzt()-p.t,nr)},_probebild:function(nr){return P[nr].probe},_zeit:function(t){ZEIT=t;return t},_nacht:function(v){NACHT=v==null?null:!!v;return NACHT}};
API.bereit=root.fetch(BASIS+'../sprache/maler-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw Error('maler-en.json '+r.status);return r.json()}).then(function(j){TX=j.platz;aufstellen();var K=root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern();vonMeldung(API._spaeter||K&&K.zustand&&K.zustand.maler);return true}).catch(function(e){MESS.fehler=String(e&&e.message||e);if(root.console)console.warn('ML3 Maler:',e);return false});
})(typeof self!=='undefined'?self:this);
