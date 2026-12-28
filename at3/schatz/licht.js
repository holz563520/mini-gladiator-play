// WAS DIE DATEI TUT: Raum und Licht der Schatzkammer (AT3 Schritte SC1 und SC3, SCHATZKAMMER_FAHRPLAN.md). self.AT3LICHT, nur Hauptkern, braucht schatz/haufen.js, zahlen.js und die Bausteine der Karten unter Tage (L4UBAU). Vom Spiel noch nicht geladen.
//  raum() → Erzeuger (Häppchen höchstens 4 ms), Ergebnis: Leinwand 780 × 1580 mit Rückwand, Boden, Mosaik MINE, Läufer und dem ganzen stehenden Fackelschein im Punktraster. Wird einmal beim Öffnen gemalt.
//  FACKELN = Lage der vier Fackeln [x, y, v] · fackel(bild 0–3) → Leinwand 44 × 84, Anker (22, 50) · TAKT = Folge der Bilder, 8 je Sekunde wie beim Baustein
//  schein(n 0–2) → Glut auf Wand und Boden in Viertelgröße (addiert), Glut auf dem Gold kommt aus AT3HAUFEN.male(stufe, 'schein') · funke(0–3) Goldglanz · blase, tropfen
//  schaden(stufe) → Erzeuger: Risse und Stützen ab Stufe 7, Ergebnis {boden:[{c, x, y, w, h}] (halb so groß gespeichert, ohne Glätten auf w × h malen), stuetzen:[{c, ax, ay, x, v, tief}]} in Bildpunkten. boden liegt auf dem Raum unter dem Gold, stuetzen stehen wie jedes andere Ding auf Tiefe v. Bis Stufe 6 leere Listen.
// Alles Licht ist vorgezeichnet. Im Bild bewegen sich nur kleine fertige Bilder.
(function(root){
'use strict';
var A=root.AT3HAUFEN,U=root.L4UBAU;if(!A||!U)return;var P=A.Pinsel,RM=A.RAMPE,O=A.O,hs=A.hs,B=780,H=1580,jetzt=function(){return performance.now()},HAPPEN=1.1;
var FACKELN=[[34,474,480],[746,474,480],[24,1168,1180],[756,1168,1180]],TAKT=[0,1,2,1,3,0,2,3];
var LICHT=[[34,452,340,.66],[746,452,340,.62],[24,1150,290,.52],[756,1150,290,.48],[390,230,430,.36],[390,1520,270,.46],[390,1010,460,.26]];
var F1=['#231c17','#3a3029','#54473b','#6d5d4c','#86745e','#a08c72'],F2=['#1b1714','#2b2521','#3f3630','#544941','#6a5d52','#827364'],MO=['#1c1512','#e0cfa2','#b98a34','#7e2a2c','#355a5e'];
function* raum(){var c=A.leinwand(B,H),g=c.getContext('2d',{willReadFrequently:true}),t0=jetzt(),i,x,y,a,b;
 var G=U.grundriss({w:390,h:790,seed:41,hallen:[{x:8,y:236,w:374,h:500,wand:1}],gaenge:[{p:[[195,700],[195,800]],b:96}]}),BI=[],bm=U.bodenMaler(G,{licht:[],pfuetzen:[]});yield;
 for(y=0;y<G.mh;y+=6){for(i=y;i<Math.min(G.mh,y+6);i++)G.zeile(i);yield}
 for(y=0;y<790;y+=16){g.save();g.beginPath();g.rect(0,y*2,B,32);g.clip();g.scale(2,2);bm(g,0,y,390,16);g.restore();yield}
 U.gewoelbe({bild:function(o){BI.push(o)},leben:function(){}},{id:'sc',x:8,w:374,fy:236,hoch:226,tiefe:30,seed:21,boegen:[8,382],fackeln:[]});
 for(i=0;i<BI.length;i++){var o=BI[i];if(!o.w)continue;g.save();g.translate(o.x*2,o.y*2);g.scale(2,2);g.beginPath();g.rect(0,0,o.w,o.h);g.clip();o.male(g);g.restore();yield}
 // Bodenbelag: große Platten im Schachbrett, ausgetreten vom Tor zum Haufen: je Platte ein Ton, Lichtkante, Schattenkante, wenige klare Risse
 var TW=66,TH=46,q;for(var r=0;r*TH<1000;r++){var y0=476+r*TH,h=Math.min(TH,1468-y0);if(h<=0)break;
  for(var s=-1;s<13;s++){var tx=-6+s*TW,z=hs(r*17+s*5.3),alt=(r+s)&1,R=alt?F1:F2,weg=Math.abs(tx+33-390)<110&&y0>1160?1:0,n=Math.min(4,2+(z>.7?1:0)-(z<.18?1:0)+weg),K=function(x,y,w,h2,c){g.fillStyle=c;var a=Math.max(18,x),e=Math.min(762,x+w);if(e>a)g.fillRect(a,y,e-a,Math.min(h2,y0+h-y))};
   K(tx,y0,TW,h,'#16120d');K(tx+2,y0+2,TW-2,TH-2,R[n]);K(tx+2,y0+2,TW-2,2,R[n+1]);K(tx+2,y0+2,2,TH-2,R[n+1]);K(tx+4,y0+TH-4,TW-4,4,R[n-1]);K(tx+TW-2,y0+4,2,TH-4,R[n-1]);
   for(i=0;i<3;i++)K(tx+8+(hs(z*91+i)*22|0)*2,y0+8+(hs(z*37+i*3)*13|0)*2,4+(i&1)*2,2,R[i?n-1:n+1]);
   if(z>.84){var kx=tx+16+(z*20|0)*2,kn=5+(hs(z*99)*5|0);for(i=0;i<kn;i++){K(kx,y0+8+i*4,2,4,'#16120d');kx+=hs(i+z*77)>.5?2:-2}}
   if(z>.42&&z<.435){K(tx+22,y0+18,22,10,'#451a14');K(tx+26,y0+16,14,14,'#451a14')}if(z>.3&&z<.312){K(tx+20,y0+20,16,4,'#cfc3a8');K(tx+18,y0+18,4,8,'#cfc3a8');K(tx+34,y0+18,4,8,'#b8ab90')}}
  yield}t0=jetzt();
 // ausgefranster Rand zum Fels
 for(y=476;y<1470;y+=8){var w1=16+hs(y*.7)*9,w2=16+hs(y*1.3+5)*9;g.fillStyle='#0b0807';g.fillRect(0,y,w1,8);g.fillRect(B-w2,y,w2,8);g.fillStyle='#2e2620';g.fillRect(w1,y,4,8);g.fillRect(B-w2-4,y,4,8);g.fillStyle='#463a30';if(hs(y)>.4){g.fillRect(w1,y,3,2);g.fillRect(B-w2-4,y,3,2)}}
 for(x=0;x<B;x+=10){if(x>290&&x<490)continue;g.fillStyle='#0b0807';g.fillRect(x,1468-hs(x)*9,10,24)}yield;
 // Mosaik: ein Kreis aus Steinchen, Wellenband, eine Münze, ein Wort
 var ms=new P(300,190),T=root.AT3ZAHLEN.punkte('MINE'),W=new Set();for(i=0;i<T.d.length;i+=2)for(a=0;a<6;a++)for(b=0;b<6;b++)W.add(((152-T.w*3+T.d[i]*6+a)>>1)+','+((128+T.d[i+1]*6+b)>>1));t0=jetzt();
 for(y=1;y<94;y++){for(x=1;x<149;x++){var ex=(x*2-150)/146,ey=(y*2-95)/91,d=Math.sqrt(ex*ex+ey*ey);if(d>1)continue;var stx=x/4|0,sty=y/4|0,nn=hs(stx*31+sty*7.7),an=Math.atan2(ey,ex),w0=W.has(x+','+y),fu=x%4===0||y%4===0;
   var fa=w0?3:d>.93?0:d>.77?(Math.sin(an*12+d*22)>0?4:1):d>.7?0:d>.64?2:1,col=[['#211916','#211916'],['#c4b083','#d8c698'],['#a06a18','#c88e29'],['#96222d','#b8383c'],['#2f5a60','#3f7278']][fa];ms.p(x*2,y*2,!w0&&nn>.975?'#211916':fu&&!w0?(fa===1?'#94825c':fa===4?'#234246':fa===2?'#6f4410':'#211916'):nn>.5?col[1]:col[0])}if(jetzt()-t0>HAPPEN){yield;t0=jetzt()}}
 g.fillStyle='rgba(16,11,8,.8)';for(y=0;y<186;y++){d=Math.sqrt(Math.max(0,1-Math.pow((y-93)/93,2)))*149;g.fillRect(390-d|0,1026+y,d*2|0,1)}g.drawImage(ms.bild(),240,1024);yield;
 // Sockel und Schatten am Wandfuß
 q=new P(B,30);q.stoff(16,0,748,16,['#2f2822','#4a4036','#6b5e50','#85765f','#a29176','#bba98a'],'stein',3);for(x=20;x<760;x+=74+hs(x)*20)q.r(x,0,2,16,'#17110d');q.r(16,16,748,2,O);g.drawImage(q.bild(),0,462);for(i=0;i<6;i++){g.fillStyle='rgba(8,5,3,'+(.42-i*.07)+')';g.fillRect(18,480+i*5,744,5)}yield;
 // Tor zum Komitee: Schwelle, Läufer mit Brandloch und Goldstaub, Pfosten
 q=new P(260,140);for(i=0;i<5;i++){var br=124+i*12,lx=130-br/2,ly=6+i*25;q.stoff(lx-16,ly,br+32,25,F1,'stein',i+2);q.r(lx-16,ly+21,br+32,4,'#120d0a');for(b=0;b<22;b++)for(a=0;a<br;a++)q.ton(lx+a|0,ly+b,['#3c0c14','#5a1520','#7a222d','#973440','#b04c54'],.62-(b>17?.4:0)+(b<2?.25:0));[[5,5],[br-10,5]].forEach(function(e){q.r(lx+e[0],ly,e[1],19,'#b07c1e');q.r(lx+e[0]+1,ly,2,19,'#f0c048')});for(a=18;a<br-16;a+=16){q.r(lx+a,ly+8,6,6,'#5a1520');q.r(lx+a+2,ly+6,2,10,'#c48a26');q.r(lx+a-2,ly+10,10,2,'#c48a26')}yield}
 q.kugel(150,46,9,5,['#120a08','#2a1410']);for(i=0;i<16;i++)q.r(70+hs(i)*120,8+hs(i*3)*110,3,2,'#f0c048');g.drawImage(q.bild(),260,1452);
 [[270,1],[510,-1]].forEach(function(e){var p=new P(44,130);p.zyl(10,18,24,104,['#2f2822','#4a4036','#6b5e50','#85765f','#a29176']);p.stoff(4,8,36,12,F1,'stein',4);p.stoff(4,112,36,14,F1,'stein',6);[44,76].forEach(function(y){p.r(10,y,24,2,'#241d18')});p.kugel(22,34,7,7,RM.knochen);p.r(18,32,3,4,O);p.r(24,32,3,4,O);p.r(20,38,5,2,O);g.drawImage(p.rand().bild(),e[0]-22,1412)});yield;
 // Kleinkram: Stroh, abgebrannte Fackel, Kreidestriche, ein Abdruck, wo früher eine Kiste stand
 for(i=0;i<34;i++){g.fillStyle=['#8a7a4a','#6b5c34','#a8965c'][i%3];g.fillRect(200+hs(i*3)*380|0,1340+hs(i*7)*110|0,6+hs(i)*9|0,2)}
 for(i=0;i<9;i++){g.fillStyle='rgba(222,212,190,.5)';g.fillRect(616+i*7+(i>4?5:0),676,2,16)}g.save();g.fillStyle='rgba(222,212,190,.5)';g.translate(612,692);g.rotate(-.4);g.fillRect(2,0,38,2);g.restore();
 root.AT3ZAHLEN.schreibe(g,'WE HAD MORE',330,1350,'rgba(222,212,190,.34)',2,'l');root.AT3ZAHLEN.schreibe(g,'BEFORE YOU',330,1374,'rgba(222,212,190,.34)',2,'l');root.AT3ZAHLEN.schreibe(g,'EXPENSES',250,1390,'rgba(236,226,204,.7)',2);yield;
 // stehendes Licht: Grundton plus Schein, neun Stufen im Punktraster, Schatten kühl, Schein warm
 for(y=0;y<H;y+=16){var Ih=Math.min(16,H-y),I=g.getImageData(0,y,B,Ih),D=I.data;for(b=0;b<Ih;b+=2){for(a=0;a<B;a+=2){var l=.58;for(i=0;i<LICHT.length;i++){var L=LICHT[i],dx=a-L[0],dy=(y+b-L[1])*.88,e2=dx*dx+dy*dy;if(e2<L[2]*L[2]){var k=1-Math.sqrt(e2)/L[2];l+=L[3]*k*k*(3-2*k)}}l=Math.min(1.34,l);var st=Math.round(l*8)/8,wr=.93+st*.14,wg=.95+st*.02,wb=1.12-st*.26;
    for(var j=0;j<2;j++)for(var k2=0;k2<2;k2++){var m=((b+j)*B+a+k2)*4;D[m]=D[m]*st*wr;D[m+1]=D[m+1]*st*wg;D[m+2]=D[m+2]*st*wb}}
   if(jetzt()-t0>HAPPEN&&b<Ih-2){yield;t0=jetzt()}}g.putImageData(I,0,y);yield;t0=jetzt()}
 return c}
function mix(c){return '#'+[1,3,5].map(function(i){return ('0'+Math.round((parseInt(c[0].substr(i,2),16)+parseInt(c[1].substr(i,2),16))/2).toString(16)).slice(-2)}).join('')}
// Fackel: Eisenkorb an der Wand, Flamme in vier Bildern aus Zungen, Funken
var FB=[];function fackel(n){if(FB[n])return FB[n];var q=new P(52,96),FL=['#8c2408','#c8440e','#ee7a1c','#fbb038','#ffe07a','#fffbd8'],i;q.zyl(23,50,6,38,['#1d1f23','#33373d','#4e545b','#6e757d']);q.r(16,84,20,6,'#33373d');q.r(16,84,20,1,'#6e757d');q.viel([[12,44],[40,44],[33,58],[19,58]],['#1d1f23','#33373d','#4e545b','#6e757d','#939aa1'],function(x){return .9-(x-12)/34});[16,24,32].forEach(function(x){q.r(x,45,2,12,'#121316')});q.r(10,42,32,4,'#4e545b');q.r(10,42,32,1,'#939aa1');q.rand();
 // Flamme: drei Zungen aus vier klaren Farben, je Bild andere Höhen
 var Z=[[22,34,16],[30,20,24],[18,28,30],[26,38,12]][n],F=['#c8440e','#ee7a1c','#fbb038','#fff0a0'];[[14,Z[0]],[22,Z[1]+10],[30,Z[2]]].forEach(function(e){F.forEach(function(f,k){var w=12-k*4+(k===3?2:0),hh=Math.round(e[1]*(1-k*.24)/2)*2;if(w<2)w=2;q.r(e[0]+k*2,42-hh,w,hh,f);if(k<2)q.r(e[0]+k*2+2,38-hh,Math.max(2,w-6),4,f)})});q.r(12,36,28,6,'#ee7a1c');q.r(18,36,16,6,'#fbb038');
 q.r([10,40,14,38][n],[8,14,4,20][n],2,2,'#fbb038');return FB[n]=q.bild()}
// Glut um die Fackeln, Viertelgröße, drei Bilder
var GL=[];function schein(n){if(GL[n])return GL[n];var w=84,I=new ImageData(w,w),d=new Uint32Array(I.data.buffer);for(var y=0;y<w;y++)for(var x=0;x<w;x++){var r=1-Math.hypot(x-42+(n-1),y-42)/(34+n*3);if(r<=0)continue;var k=Math.ceil(r*r*4.2);if(k)d[y*w+x]=(Math.min(4,k)*11<<24|0x002c78ff)>>>0}var c=A.leinwand(w,w);c.getContext('2d').putImageData(I,0,0);return GL[n]=c}
var FU=[];function funke(n){if(FU[n])return FU[n];var q=new P(28,28),r=[0,1,3,1][n];for(var i=-r;i<=r;i++){var c=Math.abs(i)<2?'#ffffff':'#fff4bc';q.r(12+i*2,12,2,2,c);q.r(12,12+i*2,2,2,c)}return FU[n]=q.bild()}
// fallende Münze in vier Lagen
var MU=[];function muenze(n){if(MU[n])return MU[n];var q=new P(16,16),A2=[['.222.','21002','200m2','.mmm.'],['.222.','200mm','.ddd.'],['22','10','0m','dd'],['.222.','200mm','.ddd.']][n],F={2:'#f8da76',1:'#fff4bc',0:'#e6b642',m:'#c88e29',d:'#6f4410'};A2.forEach(function(z,y){for(var x=0;x<z.length;x++)if(F[z[x]])q.r((8-z.length+x*2)+(z.length===2?0:-1),4+y*2,2,2,F[z[x]])});return MU[n]=q.rand().bild()}
// ══════ Schaden: Boden und Stützen halten den Reichtum nicht aus (ab Stufe 7) ══════
// Riss: gerade Stücke mit harten Knicken wie bei gebrochenem Stein, dunkler Spalt, helle Bruchkante; b = Breite am Anfang, läuft spitz aus, wenige kurze Äste
function riss(q,x,y,w,n,b,s,ast){for(var i=0,k=0,d=w,L=0,z=1;i<n;i++){if(L--<=0){L=2+(hs(s+i*3.3)*4|0);z=-z;d=w+z*(.25+hs(s+i*1.7)*.75);if(!ast&&k++&&k%3===0)riss(q,x,y,d+z*-1.1,5+hs(s+i)*6|0,Math.max(1,b*.45),s+i*11,1)}var br=Math.max(1,Math.round(b*(1-i/n)));x+=Math.cos(d)*4;y+=Math.sin(d)*4;q.r(x+br*2,y,2,4,L&1?'#8a7760':'#5f5143');q.r(x,y,br*2,4,'#080504');if(br>2)q.r(x,y,2,4,'#1c1512')}}
var RISSE={7:[[250,200,226,1240,[[96,4,1.9,40,7,3],[150,10,1.2,30,5,9]]],[190,190,470,1236,[[40,6,1.1,38,6,17]]],[190,170,150,604,[[170,164,-2.2,20,4,23]]]],
 8:[[300,150,150,1310,[[150,4,1.7,34,9,5],[210,30,.8,24,6,31]]],[240,150,430,1316,[[30,6,.9,40,8,12]]],[200,150,60,600,[[180,146,-2.5,26,5,23]]],[170,150,590,600,[[10,146,-.6,24,5,41]]]],
 9:[[180,120,40,520,[[166,116,-2.5,28,5,23]]],[160,120,590,520,[[6,116,-.7,28,5,41]]]],
 10:[[180,120,40,500,[[166,116,-2.5,30,6,23]]],[160,120,590,500,[[6,116,-.7,30,6,41]]]]};
// Verbau: drei Bohlen hinter zwei Pfosten, davor schräge Streben. p 0 hält noch, 1 platzt auf (mit Schenkelknochen geflickt), 2 ist untergegangen
function verbau(p){var q=new P(160,128),i,H0=RM.holz;[[12,34],[8,58],[14,82]].forEach(function(a,k){if(p&&k===1){q.stoff(8,a[1]+2,56,20,H0,'holz',4);q.viel([[64,a[1]+2],[74,a[1]+6],[66,a[1]+10],[78,a[1]+16],[64,a[1]+22]],H0,function(){return .5});q.stoff(98,a[1]-6,50,20,H0,'holz',9);q.viel([[98,a[1]-6],[88,a[1]],[96,a[1]+4],[86,a[1]+12],[98,a[1]+14]],H0,function(){return .4});
   for(i=0;i<16;i++){var x=70+hs(i*3)*26,y=a[1]-4+hs(i*7)*56;q.r(x,y,6,2,'#f8da76');q.r(x,y+2,6,2,'#c88e29');q.r(x,y+4,6,2,'#3b200b')}}else q.stoff(a[0],a[1],136-(k%2)*6,20,H0,'holz',k*5+3);[22,130].forEach(function(x){q.r(x,a[1]+8,4,4,'#939aa1')})});
 [[26,0],[120,1]].forEach(function(a){q.stoff(a[0],18,14,96,H0,'holz',a[1]+6);q.viel([[a[0],18],[a[0]+7,8],[a[0]+14,18]],H0,function(){return .9});q.r(a[0]-2,26,18,4,'#6e757d');q.r(a[0]-2,26,18,2,'#bcc2c7')});
 [[34,8],[126,146]].forEach(function(a,k){if(p&&k){q.li(a[0],50,a[1],118,'#8f8264',8);q.li(a[0],48,a[1],116,'#e8dfc2',4);q.kugel(a[0],48,8,7,RM.knochen);q.kugel(a[1],118,8,7,RM.knochen);q.r(130,78,14,6,'#701621')}else{q.li(a[0],46,a[1],120,'#38210f',10);q.li(a[0]-2,44,a[1]-2,118,'#86592f',6);q.li(a[0]-2,42,a[1]-2,116,'#bf9054',2)}});
 if(!p){q.r(60,60,40,18,O);q.r(62,62,36,14,'#e0d3ac');q.li(68,70,72,74,'#4ea56a',2);q.li(72,74,82,64,'#4ea56a',2);q.r(86,68,8,2,'#96222d')}
 return{c:q.rand().bild(),ax:80,ay:122}}
var STUETZEN={7:[[236,1262,0,0],[546,1262,0,0]],8:[[236,1388,1,0],[474,1392,0,0]],9:[[196,1310,1,46]],10:[]};
function* schaden(s){var E={boden:[],stuetzen:[]},i,j;for(i=0;i<(RISSE[s]||[]).length;i++){var R=RISSE[s][i],q=new P(R[0],R[1]);for(j=0;j<R[4].length;j++){var a=R[4][j];riss(q,a[0],a[1],a[2],a[3],a[4],a[5],a[2])}yield;E.boden.push({c:q.klein(),x:R[2],y:R[3],w:R[0],h:R[1]});yield}
 for(i=0;i<(STUETZEN[s]||[]).length;i++){var e=STUETZEN[s][i],v=verbau(e[2]);v.x=e[0];v.v=e[1];v.tief=e[3];E.stuetzen.push(v);yield}return E}
root.AT3LICHT={raum:raum,schaden:schaden,FACKELN:FACKELN,TAKT:TAKT,fackel:fackel,schein:schein,funke:funke,muenze:muenze};
})(self);
