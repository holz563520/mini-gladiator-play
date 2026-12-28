// WAS DIE DATEI TUT: The Next Village, der Weitschuss (BOGENTURNIER_FAHRPLAN.md, BS6). Meldet sich bei L4BOGEN (buehne.js) als 'village' an und spielt eine Runde aus AT3BOGEN.runde('village', …) ab. Rechnet nichts aus. Braucht rings.js (L4BOGEN.b6) vor sich.
//   Worauf man schaut: die Fahne, die am weitesten steckt. Sie ist als einzige hoch, golden und trägt den Kopf ihres Schützen. Jeder Schütze hat nur eine Fahne (seinen besten Pfeil), die anderen Pfeile stecken ohne Fahne.
//   Ein Schuss: x = Meter neben der Mitte (Seile bei 12 m links und rechts), y = Weite in Schritten, aus 'feld' oder 'daneben'. Außerhalb der Seile gibt es keine Fahne, der Pfeil steckt kahl im Acker.
//   Die Bahn liegt in die Tiefe (oben ist weit), die Kamera fliegt mit dem Pfeil: Wiese, Zaun, Wäscheleine, Stall mit Kuh (nur zu hören), Ortsschild, Lower Snide. Abstände gestaucht: bis 100 Schritte 1 Punkt je Schritt, bis 220 2,6, im Dorf 2.
//   Ab 220 Schritten antwortet das Nachbardorf: erst ein Brief (die Krähe bringt ihn), dann ein Pfeil zurück, dann die Kuh.
//   Dauer bei Tempo 1: 40 bis 80 s für 2 bis 12 Schützen (je Pfeil 20 s geteilt durch die Zahl der Schützen, 1,7 bis 6,5 s).
// Leistung: Platz einmal vorgezeichnet (3,6 MB) und bei frei() zurückgegeben, höchstens 60 lose Teile. Notausschalter ?bs=0, ?bs6=0. Texte sprache/bogen-rings-en.json (village.*).
(function(root){
'use strict';
const B=root.L4BOGEN,G=B&&B.b6;if(!G||G.dorf)return;G.dorf=1;
const W=B.werk,{R,schatten,text,brett,schild,pfahl,pfeil,leinwand,hs,kl,sanft,halb,zf,zw,eins,warte,O,HZ,SA,BLAU}=W,figur=B.figur,TT=G.TT;
const BR=300,HO=740,MX=150,Y0=650,SEIL=12,MW=3;
const yv=s=>{s=kl(s,0,322);return s<=100?Y0-s:s<=220?550-(s-100)*2.6:238-(s-220)*2},xv=m=>MX+kl(m,-20,20)*MW;
const FACKEL=[[60,668],[198,652],[122,262],[196,140],[108,560],[192,476],[108,392],[192,318],[108,190],[192,70]],RAUCH=[[62,48],[246,54],[50,150],[258,172]],WAESCHE=[[68,0],[84,1],[97,2]];
const DACH=[['#b85a3c','#9a4630','#d07050','#7a3424'],['#8a6a4a','#74583c','#a07e58','#5a4430'],G.STROH.slice().reverse()];

// ══════ Der Platz, einmal vorgezeichnet ══════
// Haus von schräg oben: Dach mit ausgefranster Traufe, darunter die Wand mit Tür, Fenster, Gebälk
function haus(g,x,y,w,h,s,o){o=o||{};const D=DACH[s%3],dh=Math.round(h*.58),stroh=s%3===2;schatten(g,x+w/2+3,y+h+1,w/2+2,4);
 R(g,x-.5,y+dh-3,w+1,h-dh+3.5,O);for(let j=0;j<h-dh;j++)for(let i=0;i<w;i+=1.5){const n=hs((i*2+s*13)|0,j+s);R(g,x+i,y+dh+j,1.5,1,n>.9?'#b9a882':n>.62?'#d8c8a0':n>.2?'#e6d8b4':'#f0e6c8')}
 for(let i=0;i<6;i++)R(g,x+2+hs(i,s+3)*(w-6),y+dh+3+hs(i,s+4)*(h-dh-6),1,3+hs(i,s)*4,'rgba(90,70,40,.3)');   // Regenspuren
 for(const q of[0,w-2.5,w*.5-1]){R(g,x+q,y+dh,2.5,h-dh,HZ[2]);R(g,x+q,y+dh,1,h-dh,HZ[1])}R(g,x,y+h-2,w,2,HZ[3]);
 const tx=x+w*(o.tuer||.25);R(g,tx-.5,y+h-15,9,15,O);R(g,tx,y+h-14.5,8,14.5,HZ[1]);R(g,tx,y+h-14.5,2,14.5,HZ[0]);R(g,tx+4,y+h-14.5,.5,14.5,HZ[3]);R(g,tx+6,y+h-8,1,1.5,'#c9ccd0');
 const fx=x+w*(o.fenster||.68);R(g,fx-.5,y+dh+5,10,9,O);R(g,fx,y+dh+5.5,9,8,o.zu?'#5a7a4a':'#2a2c38');if(o.zu){for(let i=0;i<4;i++)R(g,fx,y+dh+6.5+i*2,9,.5,'#3f5a34');R(g,fx+4,y+dh+5.5,1,8,O)}else{R(g,fx+1,y+dh+6.5,2,2,'#6a7a9a');R(g,fx-4,y+dh+5,4,9,O);R(g,fx-3.5,y+dh+5.5,3,8,'#5a7a4a');R(g,fx+9.5,y+dh+5,4,9,O);R(g,fx+10,y+dh+5.5,3,8,'#5a7a4a')}R(g,fx-1,y+dh+14,11,1.5,HZ[0]);
 // Dach: Reihen, die unterste hängt ungleich über, hier und da fehlt ein Ziegel
 for(let r=0;r*4<dh;r++){const yy=y+r*4,unten=(r+1)*4>=dh;for(let i=-2+(r&1)*2.5;i<w+1;i+=5){const n=hs(i+s*7|0,r+s),ueb=unten?1+hs(i|0,s+9)*3:0;if(unten&&n>.9)continue;R(g,x+i-.5,yy-.5,5.5,4.5+ueb+.5,O);R(g,x+i,yy,4.5,4+ueb,D[n>.8?3:n>.5?1:n>.15?0:2]);R(g,x+i,yy,4.5,1,D[2]);if(stroh)R(g,x+i+1+hs(i|0,r)*2,yy+1,.5,3,D[3])}}
 for(let i=0;i<w;i+=2)R(g,x+i,y+dh+1+hs(i|0,s+11)*2,2,1.5,'rgba(20,14,8,.4)');   // Schattenreihe unter der Traufe
 R(g,x-1,y-1.5,w+2,2.5,O);R(g,x-.5,y-1,w+1,1.5,D[3]);for(let i=0;i<w;i+=3)R(g,x+i,y-1,2,1,i%9?D[2]:D[0]);
 for(let i=0;i<9;i++){const mx=x+hs(i,s+40)*(w-8),my=y+3+hs(i,s+41)*(dh-8);for(let k=0;k<5;k++)R(g,mx+hs(k,i+s)*5,my+hs(k,i+s+1)*3,1.5,1,k&1?'#6d8a3a':'#4d6b2a')}
 for(let i=0;i<h-dh-3;i++){R(g,x+w*.5+2+i*.8,y+dh+1+i,2,1,HZ[2])}R(g,fx-1,y+dh+15.5,11,2.5,O);R(g,fx-.5,y+dh+16,10,1.5,HZ[1]);for(let i=0;i<5;i++){R(g,fx+i*2,y+dh+14.5-(i&1),1.5,1.5,i%3?'#c23a2a':'#f0c23e');R(g,fx+i*2+.5,y+dh+15.5,.5,1,'#4d6b2a')}
 {const kx=tx+12;R(g,kx-.5,y+h-8,8,8.5,O);R(g,kx,y+h-7.5,7,7.5,HZ[1]);R(g,kx,y+h-7.5,7,1,HZ[0]);R(g,kx,y+h-4,7,.5,HZ[3]);R(g,kx+3,y+h-7.5,.5,7.5,HZ[3]);R(g,tx-1,y+h,10,1.5,'#9a9484')}
 if(o.kamin){const cx=x+o.kamin[0],cy=y+o.kamin[1];R(g,cx-3.5,cy-7,7,9,O);R(g,cx-3,cy-6.5,6,8,'#9a8a7a');R(g,cx-3,cy-6.5,2,8,'#b9aa98');R(g,cx-3,cy-3,6,.5,'#6a5e52');R(g,cx-4,cy-8,8,2,O);R(g,cx-3.5,cy-7.5,7,1,'#6a5e52')}
 for(let i=0;i<(o.pfeile||0);i++)pfeil(g,x+6+hs(i,s+20)*(w-12),y+4+hs(i,s+21)*(dh-10),-1.3+hs(i,s+22)*.5,8,{st:1,f:[W.ROT,W.GELB,BLAU][(i+s)%3]});
 for(let i=0;i<w/4;i++)R(g,x+hs(i,s+30)*w,y+h-1+hs(i,s+31)*2,.5,2.5,i&1?'#5f7d33':'#7f9c46')}
function baum(g,x,y,r,s){schatten(g,x+2,y+r*.7,r*.9,4);R(g,x-2,y,4.5,r*.8,O);R(g,x-1.5,y,3.5,r*.8,HZ[2]);R(g,x-1.5,y,1,r*.8,HZ[1]);G.strauch(g,x,y-r*.3,r,r*.75,r*9,s);for(let i=0;i<r/2;i++)R(g,x-r+hs(i,s+5)*r*2,y-r*.6+hs(i,s+6)*r,1.5,1.5,'#a6c860')}
function stein(g,x,y,t){R(g,x-8,y-1,17,12,O);R(g,x-7,y,15,10.5,'#a9a693');R(g,x-7,y,15,1.5,'#cfccb8');R(g,x-7,y+8,15,2.5,'#7c7a6b');for(let k=0;k<5;k++)R(g,x-6+hs(k,y)*12,y+2+hs(k,y+1)*6,1.5,.5,k&1?'#8d8a7a':'#c0bdab');text(g,t,x+.5,y+1,'#1f1710');R(g,x-6,y+8,2,2,'#6d8a3a');for(let k=0;k<5;k++)R(g,x-9+k*4,y+10+hs(k,x)*2,.5,2.5,'#5f7d33')}
function zaun(g,x0,x1,y,s){for(let x=x0;x<x1;x+=14){R(g,x-.5,y-11,3.5,12,O);R(g,x,y-10.5,2.5,11.5,HZ[1]);R(g,x,y-10.5,1,11.5,HZ[0]);R(g,x+.5,y-6+hs(x,s)*3,1,2,HZ[3])}for(const q of[-8,-3]){for(let x=x0;x<x1;x+=14){if(hs(x,s+q)>.9)continue;const d=hs(x,s+1)>.8?1.5:0;R(g,x+2,y+q-.5+d,13,3,O);R(g,x+2,y+q+d,13,2,HZ[1+((x/14)&1)]);R(g,x+2,y+q+d,13,.5,HZ[0])}}for(let i=0;i<(x1-x0)/3;i++)R(g,x0+hs(i,s+2)*(x1-x0),y+hs(i,s+3)*2,.5,2.5,i&1?'#4d6b2a':'#7f9c46')}
function platz(){const tx=k=>TT('village.schild.'+k);return leinwand(BR,HO,g=>{G.wiese(g,BR,HO);const L=MX-SEIL*MW,RE=MX+SEIL*MW;
 // gemähte Bahn zwischen den Seilen: heller, mit Streifen der Sense
 for(let i=0;i<5200;i++){const x=L+2+hs(i,1)*(RE-L-4),y=240+hs(i,2)*(Y0-240);R(g,x,y,.5+hs(i,3)*2,.5,['#8fae52','#a6c060','#7f9c46','#b9cc74'][i&3])}for(let y=244;y<Y0;y+=9)for(let x=L+3;x<RE-3;x+=1.5)if(hs(x*2|0,y)>.72)R(g,x,y+Math.sin(x/9)*1.5,1.5,.5,'#6d8a3a');
 // Dorfstraße aus Kopfstein, in der Mitte ausgetreten
 for(let j=0;j<52;j++)for(let i=-1;i<27;i++){const x=L-8+i*4.4+(j&1)*2.2,y=30+j*4,n=hs(i+40,j);if(x<L-8+hs(j,5)*5||x>RE+4-hs(j,6)*5||y>238-hs(i,7)*6)continue;R(g,x,y,4.4,4,'#857d66');R(g,x+.5,y+.5,3.5,3,['#b4ac94','#a59d86','#c2baa2','#978f78'][n>.85?3:n>.55?1:n>.2?0:2]);if(n>.93)R(g,x+.5,y+2.5,2,1,'#6d8a3a');if(Math.abs(x-MX+Math.sin(y/17)*5)<9&&n>.3)R(g,x,y,4.4,4,n>.7?'#c8b98e':'#bfae82')}
 // Start: Sand, Kreidelinie, Fußspuren
 G.sand(g,60,Y0-6,240,HO,(x,y)=>y>Y0-2&&x>66&&x<234,3);for(let x=L-2;x<RE+2;x++)if(hs(x,2)>.15)R(g,x,Y0+1+hs(x>>3,3),1,1.5,'#f0e6cc');for(let i=0;i<14;i++){const x=110+hs(i,31)*70,y=662+hs(i,32)*60;R(g,x,y,2,3.5,'#a98348');R(g,x+2,y+.5,.5,3,'#dcc08a')}
 // zertretenes Gras um den Start und unter den Zuschauern
 for(let i=0;i<300;i++)R(g,30+hs(i,1)*240,Y0-14+hs(i,2)*12,1.5+hs(i,3)*3,.5,['#a08a4a','#8a7a3f','#b59a5c','#6f6a34'][i&3]);
 // Seile: rot-weiß, mit Pfosten, einer hängt schief
 for(const x of[L,RE]){for(let y=34;y<Y0+2;y++)R(g,x+Math.sin(y/13)*1.2-.5,y,1,1,(y>>2)%3?'#e8dcb4':'#b23c2a');for(let y=40;y<=Y0;y+=61)pfahl(g,x-1.5+(y===467?1.5:0),y+2,13,2.5)}
 // Steine mit Schritten, je 50
 for(const s of[50,100,150,200,250,300])stein(g,L-22,yv(s)-5,String(s));
 // ── Lower Snide: Häuser links und rechts der Straße ──
 haus(g,10,30,90,56,0,{kamin:[52,18],pfeile:2,zu:1,fenster:.7});haus(g,204,34,90,56,1,{kamin:[42,20],tuer:.5,fenster:.1,pfeile:1});haus(g,4,128,96,60,2,{kamin:[46,22],pfeile:3,fenster:.7});haus(g,210,150,86,60,3,{kamin:[48,22],tuer:.5,fenster:.1,zu:1,pfeile:2});
 pfahl(g,82,118,12,2.5);brett(g,53,94,60,21,tx('tage'),{g:'#c9b98a'});
 // Brunnen an der Straße
 {const x=204,y=112;schatten(g,x+11,y+14,12,4);for(let j=0;j<10;j++)for(let i=0;i<5;i++){const n=hs(i+60,j);R(g,x+i*4+(j&1)*2-1,y+2+j*1.2,4,1.5,O);R(g,x+.5+i*4+(j&1)*2-1,y+2.5+j*1.2,3,1,['#9a9484','#8a8474','#aaa493','#7a7466'][n>.8?3:n>.5?1:n>.2?0:2])}R(g,x+2,y,18,3,'#2a3a4a');R(g,x+4,y+.5,6,1,'#6a8aa0');pfahl(g,x,y+4,20,2);pfahl(g,x+19,y+4,20,2);R(g,x-1,y-18,24,3.5,O);R(g,x-.5,y-17.5,23,2.5,HZ[1]);R(g,x+10,y-15,.5,10,'#e8dcb4');R(g,x+8.5,y-6,4,4,O);R(g,x+9,y-5.5,3,3,HZ[0]);schild(g,tx('brunnen'),x+16,y+17)}
 pfahl(g,216,252,10,2.5);schild(g,tx('zurueck'),217,216,{g:'#c9b98a'});
 // Ortsschild bei 220 Schritten, von Pfeilen umstellt
 pfahl(g,66,yv(220)+22,30,3);pfahl(g,98,yv(220)+22,30,3);brett(g,54,yv(220)-18,60,29,tx('ort'),{g:'#e6dcc0',hell:'#fff6dc'});for(let i=0;i<5;i++)pfeil(g,58+i*11+hs(i,44)*4,yv(220)+18+hs(i,45)*10,1.1+hs(i,46)*.4,13,{st:1,f:i&1?W.GELB:W.ROT});pfeil(g,108,yv(220)-10,-.9,9,{st:1,f:W.ROT});
 // ── Land: Bäume, Stall mit Kuh (nur zu hören), Wäscheleine, Vogelscheuche, Zaun ──
 baum(g,64,326,14,71);baum(g,268,272,15,73);baum(g,22,480,18,75);baum(g,226,452,14,77);baum(g,264,540,14,79);G.strauch(g,244,636,9,6,44,83);G.strauch(g,28,612,9,6,44,85);
 // Stall: Bretterwand, dunkle Tür, Strohdach, Trog, Mist
 {const x=212,y=312;schatten(g,x+44,y+50,44,4);R(g,x-.5,y+22,81,28,O);for(let i=0;i<16;i++){R(g,x+i*5,y+22.5,4.6,27,HZ[1+(i%3?0:1)]);R(g,x+i*5,y+22.5,1,27,HZ[0]);R(g,x+i*5+2,y+28+hs(i,91)*14,1,5,HZ[3])}R(g,x+8,y+28,22,22,O);R(g,x+9,y+29,20,21,'#1a120c');R(g,x+9,y+29,20,2,'#2e2218');R(g,x+12,y+44,5,.5,'#4a3a22');
  for(let r=0;r<7;r++)for(let i=-3+(r&1)*2;i<83;i+=4){const n=hs(i+90,r),ueb=r===6?1+hs(i,92)*4:0;if(r===6&&n>.9)continue;R(g,x+i-.5,y+r*4-.5,4.5,5+ueb,O);R(g,x+i,y+r*4,3.5,4+ueb,G.STROH[n>.8?3:n>.5?2:n>.2?1:0]);R(g,x+i+1,y+r*4+1,.5,3,G.STROH[3])}for(let i=0;i<80;i+=2)R(g,x+i,y+29+hs(i,93)*2,2,1.5,'rgba(20,14,8,.4)');
  schild(g,tx('stall'),x+19,y+16);R(g,x+40,y+48,24,6,O);R(g,x+40.5,y+48.5,23,3,'#6a8aa0');R(g,x+40.5,y+51.5,23,2,HZ[2]);R(g,x+42,y+49,6,1,'#a8c8dc');for(let i=0;i<40;i++){const a=hs(i,95)*6.28,q=Math.sqrt(hs(i,96));R(g,x-6+Math.cos(a)*q*9,y+52+Math.sin(a)*q*4,2.5,1.5,['#5a4428','#6b5230','#4a3820','#7a6238'][i&3])}pfeil(g,x+70,y+12,-1.2,9,{st:1,f:W.GELB})}
 // Wäscheleine (die Wäsche flattert, gemalt wird sie bewegt)
 pfahl(g,57,486,34,3);pfahl(g,104,490,34,3);for(let i=0;i<=94;i++){const u=i/94;R(g,58+u*47,455+u*4+Math.sin(u*3.14)*4,.5,.5,'#e8dcb4')}schild(g,tx('waesche'),84,496);
 // Vogelscheuche mit Hut, voller Pfeile
 {const x=226,y=520;schatten(g,x,y+1,10,3);pfahl(g,x-1.5,y,34,3);R(g,x-15,y-27,30,3.5,O);R(g,x-14.5,y-26.5,29,2.5,HZ[1]);R(g,x-9,y-26,18,16,O);for(let j=0;j<15;j++){R(g,x-8.5,y-25.5+j,17,1,j%4===3?'#7e6a4a':'#9a8458');R(g,x-8.5,y-25.5+j,3,1,'#b49c6c')}R(g,x-3,y-18,4,4,'#6d7f94');R(g,x+3,y-14,3,3,'#a8483a');
  R(g,x-6,y-38,12,12,O);for(let j=0;j<11;j++){R(g,x-5.5,y-37.5+j,11,1,j%5===4?'#b99a5c':'#d9c083');R(g,x-5.5,y-37.5+j,2,1,'#ecd9a4')}R(g,x-3,y-34,1.5,1.5,O);R(g,x+1.5,y-34,1.5,1.5,O);R(g,x-2.5,y-30,5,.5,O);R(g,x-9,y-40,18,2.5,O);R(g,x-8.5,y-39.5,17,1.5,'#5a4428');R(g,x-5,y-45,10,5.5,O);R(g,x-4.5,y-44.5,9,5,'#6b5230');R(g,x-4.5,y-41,9,1,'#a8483a');
  for(let i=0;i<8;i++)R(g,x-15+(i&1)*27+hs(i,7)*3,y-27+hs(i,8)*5,.5,4,G.STROH[i&3]);[[-4,-20,-.6],[5,-16,-1.2],[-1,-33,-1],[7,-24,-.8]].forEach((q,i)=>pfeil(g,x+q[0],y+q[1],q[2],8,{st:1,f:[W.ROT,W.GELB,BLAU,W.ROT][i]}))}
 // Zaun des Bauern bei 60 Schritten, quer über alles, in der Bahn ein Loch
 zaun(g,0,L-4,yv(70),5);zaun(g,RE+6,BR,yv(70),9);schild(g,tx('zaun'),215,yv(70)-34);for(let i=0;i<3;i++)pfeil(g,58+i*18,yv(70)-6,-1.2+i*.2,8,{st:1,f:i&1?W.GELB:W.ROT});
 // Heuhaufen, Blumen
 for(const[x,y]of[[70,606],[222,402],[74,386]]){schatten(g,x,y+1,13,3.5);for(let j=0;j<16;j++){const w=5+j*.9+hs(j,x)*2;R(g,x-w-.5,y-16+j,2*w+1,1.5,O)}for(let j=0;j<16;j++){const w=5+j*.9+hs(j,x)*2;for(let i=-w;i<w;i+=1.5)R(g,x+i,y-16+j,1.5,1,G.STROH[(hs(i*2|0,j+x)*4)|0])}pfeil(g,x+3,y-9,-1.1,9,{st:1,f:W.ROT})}
 G.blumen(g,6,250,100,290,22,5);G.blumen(g,194,250,100,290,22,8);G.grasrand(g,60,Y0-8,180,6,60,3);
 // Tor über der Bahn kurz nach dem Start
 {const y=Y0-48;pfahl(g,L-9,y+26,34,4);pfahl(g,RE+5,y+26,34,4);R(g,L-12,y-12,RE-L+24,22,O);for(let i=0;i<3;i++){R(g,L-11,y-11+i*6.7,RE-L+22,6.5,HZ[1+i%2]);R(g,L-11,y-11+i*6.7,RE-L+22,1,HZ[0])}for(let i=0;i<22;i++)R(g,L-8+hs(i,71)*(RE-L+12),y-9+hs(i,72)*16,6,.5,HZ[3]);text(g,tx('tor'),MX+.5,y-11,'#1f1710',8);text(g,tx('tor'),MX,y-11.5,'#f3dfa8',8);text(g,tx('unter'),MX,y-.5,'#f0a890');pfeil(g,RE+10,y-4,-1,9,{st:1,f:W.GELB})}
 // Start: Fass, Schild, Tisch des Richters
 G.fass(g,104,671);schild(g,tx('start'),170,Y0+14);schild(g,tx('seil'),215,Y0-40);pfahl(g,213,Y0-2,10,2.5);
 {const tx0=204,ry=706;schatten(g,tx0+9,ry+1,12,3);R(g,tx0,ry-17,19,5,O);R(g,tx0+.5,ry-16.5,18,2,HZ[0]);R(g,tx0+.5,ry-14.5,18,2,HZ[2]);R(g,tx0+1,ry-12,2.5,13,O);R(g,tx0+15.5,ry-12,2.5,13,O);R(g,tx0+1.5,ry-12,1.5,12.5,HZ[1]);R(g,tx0+16,ry-12,1.5,12.5,HZ[1]);R(g,tx0+3,ry-21,8,5,O);R(g,tx0+3.5,ry-20.5,7,4,'#e6dcc0');for(let i=0;i<4;i++)R(g,tx0+4.5+i*1.5,ry-19.5,.5,2,'#7e2430');for(let i=0;i<3;i++){R(g,tx0+13+i,ry-22+i*.5,1,5,O);R(g,tx0+13.5+i,ry-23,2,2,['#c23a2a','#e8b43a','#4f86c0'][i])}}
 for(const f of FACKEL)pfahl(g,f[0],f[1],26,2)})}

function bau(K){G.n(1);K.spruch={};K.pf=[];K.fl={};K.wer=[];K.S={};K.pass=0;K.vorn=null;K.retour=[];K.dorfN=0;K.muh=-9;K.auf={};K.wind=0;K.stunde=G.stunde(K);K.kr={x:0,y:0,weg:1};K.hund={x:-30,y:700,p:9,weg:1};K.falter=[{x:120,y:560,b:40,h:20,s:1,f:'#f6ecd0'},{x:200,y:400,b:26,h:30,s:4,f:'#f0c23e'},{x:80,y:300,b:20,h:20,s:7,f:'#9cc4ea'}];
 K.welt={b:BR,h:HO};K.licht=G.lichter(FACKEL).concat([{get x(){const f=K.fl[K.vorn];return f?f.x:0},get y(){const f=K.fl[K.vorn];return f?f.y-14:0},r:80,an:()=>!!K.fl[K.vorn]},{get x(){return K.flug?K.flug.x:0},get y(){return K.flug?K.flug.y:0},r:70,an:()=>!!K.flug},{x:78,y:72,r:70},{x:224,y:194,r:70},{x:214,y:100,r:60}]);K.unten=()=>HO-K.schau().h/2;K.neu=()=>{if(K.pl&&!K.fliegt)K.sieh(MX,K.unten(),2,true)};
 const start=()=>{if(K.zu||K.pl)return;K.pl=platz();const neu=G.leute(K);[['v0',64,646,0],['v6',90,650,0],['v1',238,738,1]].forEach(q=>neu(q[0],q[0],q[1],q[2],{gast:1,li:!!q[3]}));neu('richter','richter',230,704,{li:true});neu('quintus','quintus',164,737,{});
  [[94,712],[73,724],[116,728]].forEach((q,i)=>neu('w'+i,'nero',q[0],q[1],{weg:1}));neu('s','nero',128,668,{weg:1});K.regie=W.regie(K,szenen(K));K.neu()};
 if(TT('village'))start();else G.txt().then(start)}
function reihe(K){const n=K.wer.length,L=K.leute;if(!n)return;for(let i=0;i<3;i++){const a=L['w'+i],w=K.wer[(K.dran+1+i)%n];if(n<2+i){a.weg=1;continue}a.weg=0;a.f=figur(String(w));a.ruhe=G.ruhe(a.f);a.wer=w}}
// Wer vorn liegt: bester Pfeil, dann der zweitbeste (wie die Rechnung)
function fuehrt(K){let b=null;const kl2=(p,q)=>{for(let i=0;i<3;i++){const d=(p[i]||0)-(q[i]||0);if(d)return d}return 0};for(const w of K.wer){const s=K.S[w];if(!s.w3.length)continue;if(!b||kl2(s.w3,b.w3)>0)b=s}return b&&b.w}

// Fahne: Stange, Tuch in den Farben der Federn; die führende ist hoch, golden und trägt den Kopf
function fahne(K,g,f,S,vorn){const u=sanft(kl((K.t-f.t0)/.3,0,1)),h=(vorn?30:15)*u,x=halb(f.x),y=halb(f.y);schatten(g,x,y+.5,4,1.5,.3);R(g,x-1,y-h-.5,2,h+1,O);R(g,x-.5,y-h,1,h,vorn?'#f6dc86':'#e6dcc0');if(u<1)return;const b=vorn?13:9,q=vorn?8:6;
 for(let i=0;i<b;i++){const w=Math.sin(K.t*(vorn?8:6)-i*.6+f.x)*i*.13;R(g,x+.5+i,y-h+w-.5,1,q+1,O)}for(let i=0;i<b-1;i++){const w=Math.sin(K.t*(vorn?8:6)-i*.6+f.x)*i*.13;R(g,x+.5+i,y-h+w,1,q,S.F[0]);R(g,x+.5+i,y-h+w+q/2-1,1,2,S.F[1]);if(vorn){R(g,x+.5+i,y-h+w,1,1,'#f6dc86');R(g,x+.5+i,y-h+w+q-1,1,1,'#f0c23e')}}
 if(S.eigen){R(g,x+2,y-h+2,2,2,'#fff')}if(vorn){R(g,x-2,y-h-3.5,4,3.5,O);R(g,x-1.5,y-h-3,3,2.5,'#f0c23e');R(g,x-.5,y-h-2.5,1,1,'#fff6d0');g.drawImage(S.karte,x-7,y-h+10,14,18);for(let i=0;i<4;i++){const a=K.t*2.4+i*1.57;R(g,x+Math.cos(a)*11,y-h+4+Math.sin(a)*5,1,1,'#fff6d0')}}}
function steckt(K,g,q){const u=K.t-q.t0,z=u<.5?Math.sin(u*70)*.16*(1-u/.5):0;pfeil(g,q.x,q.y,1.15+q.a+z,q.gilt?11:12,{st:1,f:q.gilt?q.F:['#8a8478','#b9b3a2']});if(!q.gilt)for(let i=0;i<7;i++){R(g,q.x+2.5+i-.5,q.y-9+i-.5,2,2,O);R(g,q.x+8.5-i-.5,q.y-9+i-.5,2,2,O)}if(!q.gilt)for(let i=0;i<7;i++){R(g,q.x+2.5+i,q.y-9+i,1,1,i&1?'#c23a2a':'#f0e6cc');R(g,q.x+8.5-i,q.y-9+i,1,1,i&1?'#f0e6cc':'#c23a2a')}}
function mal(K,g){if(!K.pl)return;G.grund(K,g,K.pl,BR,HO);
 // Wäsche: Hemd mit Löchern, Hose, Strumpf, Laken
 if(K.drin(82,474,60)){const wi=1+.6*Math.sin(K.t*.35)+K.wind;for(const[x,k]of WAESCHE){const y=455+(x-58)*.085+Math.sin((x-58)/47*3.14)*4,c=[['#e6dcc0','#c2b592'],['#8ea2b8','#6d7f94'],['#a8483a','#7e2f26'],['#d8c8e0','#b0a0b8']][k],hh=k===2?9:14,ww=k===0?13:k===1?10:5;for(let j=0;j<hh;j++){const s=Math.sin(K.t*2.6+x+j*.25)*j*.16*wi;R(g,x-ww/2+s-.5,y+j,ww+1,1,O);R(g,x-ww/2+s,y+j,ww,1,c[0]);R(g,x+ww/2-3+s,y+j,3,1,c[1]);if(k===1&&j>5)R(g,x-.5+s,y+j,1,1,O)}if(k===0)for(let i=0;i<9;i++){const j=3+hs(i,7)*10;R(g,x-4+hs(i,8)*8+Math.sin(K.t*2.6+x+j*.25)*j*.16*wi,y+j,1,1,'#4b5a2c')}R(g,x-4,y-1.5,1,3,HZ[0]);R(g,x+3,y-1.5,1,3,HZ[0])}}
 // Fliegen am Mist
 if(K.drin(206,364,30))for(let i=0;i<4;i++)R(g,206+Math.sin(K.t*2.3+i*2)*8,362+Math.cos(K.t*3.1+i)*4,1,1,'#1f1710');
 // Fenster im Dorf: nach einem Treffer geht eins auf
 for(const k in K.auf)if(K.t<K.auf[k]){const[x,y]=k==='0'?[73,67.5]:[218.6,190.5];R(g,x-.5,y-.5,10,9,O);R(g,x,y,9,8,'#f8d060');R(g,x+3,y+2,3,4,'#2a1a0e')}
 const S=[];for(const n in K.leute){const a=K.leute[n];if(!a.weg)S.push([a.y,()=>G.mann(K,g,a)])}for(const q of K.pf)if(!q.fahne&&K.drin(q.x,q.y,20))S.push([q.y,()=>steckt(K,g,q)]);for(const q of K.retour)S.push([q.y,()=>{pfeil(g,q.x,q.y,-1.9,13,{st:1,f:['#1f1710','#8e1f2a']});if(q.zettel){R(g,q.x+2,q.y-8,5,4,O);R(g,q.x+2.5,q.y-7.5,4,3,'#f6ecd0')}}]);
 for(const w in K.fl){const f=K.fl[w];if(K.drin(f.x,f.y-12,40))S.push([f.y+(K.vorn===w?.3:0),()=>fahne(K,g,f,K.S[w],K.vorn===w)])}if(!K.hund.weg)S.push([K.hund.y,()=>G.hundMalen(K,g,K.hund)]);if(!K.kr.weg)S.push([K.kr.y+30,()=>G.kraeheMalen(K,g,K.kr)]);S.sort((p,q)=>p[0]-q[0]);for(const s of S)s[1]();
 // Rauch aus den Kaminen
 for(const[x,y]of RAUCH)if(K.drin(x,y-20,40))for(let i=0;i<4;i++){const u=(K.t*.22+i/4+x*.01)%1,s=2+u*5;g.globalAlpha=.6*(1-u);R(g,x+Math.sin(u*6+i)*4+u*10*(1+K.wind)-s/2,y-8-u*30,s,s*.7,'#efe6d2');g.globalAlpha=1}
 for(const f of K.falter)G.falter(K,g,f);G.fackeln(K,g,FACKEL);G.leine(K,g,60,Y0+44,104,Y0+14,1);G.leine(K,g,196,Y0+14,240,Y0+40,3);
 // fliegender Pfeil mit Schatten am Boden: so sieht man, wie hoch er ist
 if(K.flug){const f=K.flug,c=Math.cos(f.a),q=Math.sin(f.a);schatten(g,f.bx,f.by,6,2,.3);for(let i=1;i<9;i++){const r=3-i*.25;R(g,f.x-c*(22+i*6)-r/2,f.y-q*(22+i*6)-r/2,r,r,'rgba(255,250,230,'+(.85-i*.09).toFixed(2)+')')}R(g,f.x-2,f.y-2,4,4,O);R(g,f.x-1.5,f.y-1.5,3,3,'#fff6d0');for(const d of[-.5,.5,0])pfeil(g,f.x+q*d,f.y-c*d,f.a,22,{f:f.F})}
 K.teileMalen()}
function takt(K,dt){if(!K.pl)return;G.leuteTakt(K);K.wind=Math.max(0,K.wind-dt*.8);if(K.regie&&!K.fliegt)K.regie(dt)}
function frei(K){G.n(-1);if(K.pl){K.pl.width=K.pl.height=1;K.pl=null}for(const w in K.S)K.S[w].karte.width=1;G.randFrei()}
function sperre(K){const A=[];if(K.flug)A.push({x:K.flug.x-20,y:K.flug.y-20,b:40,h:40});if(K.vorn&&K.fl[K.vorn]){const f=K.fl[K.vorn];A.push({x:f.x-9,y:f.y-36,b:26,h:40})}return A}

// ══════ Kleine Szenen ══════
function szenen(K){const S=(n,art,x,y,f,wenn)=>({n,art,x,y,f,wenn}),pose=function*(a,p,s,tk){if(!a.f.hat(p))return;a.p=p;let u=0;while(u<s){u+=yield;a.i=(u/(tk||.3)|0)%a.f.n(p)}a.p=null;a.i=0};
 return[
 S('hund','tier',128,668,function*(){const H=K.hund;H.weg=0;H.x=-20;H.y=704;H.maul=null;yield*G.hundGeh(K,H,140,660,40);H.p=5;yield*warte(.8);yield*G.hundGeh(K,H,150,Y0-110,70);H.maul=W.ROT;G.spricht(K,'richter','village.spricht.hund');yield*G.hundGeh(K,H,320,Y0-150,70);H.weg=1}),
 S('kraehe','tier',60,yv(60),function*(){const k=K.kr;k.weg=0;k.x=-20;k.y=520;yield*G.kraeheFlug(K,k,zw(20,90),yv(60)-11,1.4);yield*warte(5);yield*G.kraeheFlug(K,k,330,470,1.6);k.weg=1}),
 S('richter','rede',230,704,function*(){const a=K.leute.richter;yield*pose(a,'schreibt',1.4,.25);G.spricht(K,'richter','village.spricht.richter');yield*pose(a,'hebt',1.4,.3)}),
 S('quintus','rede',164,737,function*(){const a=K.leute.quintus;G.spricht(K,'quintus','village.spricht.quintus');yield*pose(a,'zeigt',1.8,.3);yield*pose(a,'reibt',1.2,.25)}),
 S('gast','rede',90,650,function*(){const n=eins(['v0','v6','v1']);G.spricht(K,n,'village.spricht.gast');yield*pose(K.leute[n],'lacht',1.4)}),
 S('welle','volk',64,646,function*(){for(const n of['v0','v6','v1']){const a=K.leute[n];a.p='jubel';a.takt=.16;a.hupf=3;a.bis=K.t+.9;yield*warte(.2)}}),
 S('wartet','rede',86,712,function*(){const a=K.leute.w0;if(a.weg)return;G.spricht(K,'w0','village.spricht.wartet');yield*pose(a,a.f.hat('gaehnt')?'gaehnt':a.f.hat('finger')?'finger':a.f.hat('winkt')?'winkt':'still',1.8)}),
 S('kuh','ding',232,350,function*(){K.sag('kuh',G.stapel(K,'village.spricht.kuh'),226,340,{s:1.6});yield*warte(1.6)}),
 S('wind','ding',82,470,function*(){K.wind=1.6;yield*warte(2)})]}

// ══════ Das Nachbardorf antwortet ══════ erst der Brief, dann ein Pfeil, dann die Kuh
function dorf(K,q){const n=++K.dorfN,k=q.x<MX?'0':'1',[hx,hy]=k==='0'?[78,68]:[224,186];K.auf[k]=K.t+2.2;K.sag('dorf',G.stapel(K,'village.spricht.dorf'),hx,hy,{s:1.8});K.spritz(hx,hy-30,4,['#efe6d2','#b9b3a2'],20,hy);
 if(n===1)K.lauf(function*(){const c=K.kr;if(!c.weg)return;yield*warte(1.2);c.weg=0;c.x=120;c.y=120;c.maul=(g,x,y)=>{R(g,x-3,y-1.5,6,4.5,O);R(g,x-2.5,y-1,5,3.5,'#f6ecd0');R(g,x-.5,y,1.5,1.5,'#b23c2a')};yield*G.kraeheFlug(K,c,236,678,K.per>3?2.2:1.2);c.maul=null;K.spritz(236,684,3,['#f6ecd0'],16,700);K.sag('richter',G.stapel(K,'village.spricht.brief'),()=>G.kopfOrt(K.leute.richter),0,{s:3});const r=K.leute.richter;r.p='hebt';r.takt=.3;r.bis=K.t+1.6;yield*warte(1);yield*G.kraeheFlug(K,c,330,560,1.4);c.weg=1});
 else K.lauf(function*(){yield*warte(.9);const zx=zw(110,190),zy=Y0-zw(8,22),d=K.per>3?1.3:.8;let u=0;while(u<d){u+=yield;const p=u/d;K.zurueck={x:150+(zx-150)*p,y:90+(zy-90)*p-Math.sin(p*3.14)*46}}K.zurueck=null;K.retour.push({x:zx,y:zy,zettel:n===2});if(K.retour.length>6)K.retour.shift();K.spritz(zx,zy,5,['#c9a24a','#8a7a3f'],28,zy+2);G.gaeste(K,'schreck',.9);K.wackel=.3;if(n>=3){K.sag('kuh','MOO!',226,340,{s:1.4});K.muh=K.t}K.sag('richter',TT('village.spricht.antwort')[n===2?0:n===3?1:n&1?1:2],()=>G.kopfOrt(K.leute.richter),0,{s:3})})}

// ══════ Eine Runde abspielen ══════
function*einPfeil(K,s,per){const a=K.leute.s,S=K.S[s.wer];let hop=0;if(a.wer!==s.wer){a.wer=s.wer;a.f=S.f;a.ruhe=G.ruhe(a.f);a.weg=0;a.ph=zf()*9;K.dran=K.wer.indexOf(s.wer);reihe(K);let u=0;hop=Math.min(.25,per*.1);while(u<hop){u+=yield;a.dy=-Math.sin(u/hop*3.14)*4}a.dy=0}
 const schuss=function*(e,T){K.eile=6;yield*G.zielen(a,T*.28);const p=G.abschuss(a),zx=xv(e.x),zy=yv(e.y),weit=Y0-zy,d=kl(T*.36,.42,2.2),H=30+weit*.16;let u=0,vx=p.x,vy=p.y;K.fliegt=1;K.eile=11;K.lauf(G.danach(a,T*.3,0));
   while(u<d){u+=yield;const q=Math.min(1,u/d),bx=p.x+(zx-p.x)*q,by=p.y+(zy-p.y)*q,x=bx,y=by-Math.sin(q*3.14)*H;K.flug={x,y,bx,by,a:q>.97?1.2:Math.atan2(y-vy,x-vx)||-1.5,F:S.F};vx=x;vy=y;K.sieh(MX,Math.min(K.unten(),by-K.schau().h*.16),2);
    if(by<490&&by>448)K.wind=Math.max(K.wind,1.4);if(by<340&&K.t-K.muh>9&&weit>300){K.muh=K.t;K.sag('kuh',G.stapel(K,'village.spricht.kuh'),226,340,{s:1.2})}}
   K.flug=null;const gilt=e.aus==='feld',q={x:zx,y:zy,F:S.F,t0:K.t,a:zw(-.15,.15),gilt,w:s.wer};K.pf.push(q);K.spritz(zx,zy,gilt?6:4,e.y>=220&&Math.abs(zx-MX)<50?['#b9b3a2','#8a8474','#e6dcc0']:['#c9a24a','#8a7a3f','#6d8a3a'],30,zy+2);return q};
 if(s.vorher){yield*schuss({x:s.vorher.x,y:s.vorher.y,aus:'daneben'},per*.75);G.gaeste(K,'lacht',.6);yield*warte(per*.1)}
 const q=yield*schuss(s,per*(s.vorher?.6:1)),alt=K.vorn;
 if(q.gilt){S.w3.push(s.wert);S.w3.sort((x,y)=>y-x);if(S.w3[0]===s.wert){const f=K.fl[s.wer];if(f)K.pf.forEach(p=>{if(p.fahne===f)p.fahne=null});q.fahne=K.fl[s.wer]={x:q.x,y:q.y,t0:K.t+.12}}K.vorn=fuehrt(K);
  if(K.vorn===s.wer&&S.w3[0]===s.wert){K.wackel=.35;G.gaeste(K,'jubel',1,3);K.lauf(function*(){yield*warte(.4);K.spritz(q.x,q.y-24,9,['#f0c23e','#fff6d0',S.F[0]],44,q.y+2)})}}
 else G.gaeste(K,'lacht',.8);
 if(s.y>=220)dorf(K,q);
 yield*warte(per*.2);K.fliegt=0;K.eile=per<2.6?16:7;K.sieh(MX,K.unten(),2);yield*warte(per*.16-hop)}
function zeig(K,runde){return G.txt().then(()=>{if(K.zu)return;const blau=K.vor.opt&&K.vor.opt.blau||[],wer=[];for(const s of runde.schuesse)if(!wer.includes(s.wer))wer.push(s.wer);for(const w of runde.platz||[])if(!wer.includes(w))wer.push(w);
 const{F,eigen}=G.farben(wer,blau);K.wer=wer;K.dran=-1;for(const w of wer)K.S[w]={w,F:F[w],f:figur(String(w)),karte:G.karte(w,F[w],eigen(w)),w3:[],eigen:eigen(w)};const n=wer.length||1,per=kl(20/n,1.7,6.5);K.per=per;
 return K.lauf(function*(){yield*warte(.8);let nr=null;for(const s of runde.schuesse){if(s.nr!==nr){nr=s.nr;K.pass++;if(K.pass>1)yield*warte(.8)}yield*einPfeil(K,s,per)}
  // Schluss: es gilt die Reihenfolge der Rechnung; die Kamera fliegt zur Siegerfahne
  K.bildSieger=K.vorn;const sieger=runde.platz&&runde.platz[0]!=null?runde.platz[0]:K.vorn;if(K.fl[sieger])K.vorn=sieger;K.aus_=1;const f=K.fl[K.vorn],S=K.S[K.vorn],a=K.leute.s;if(S){a.wer=S.w;a.f=S.f;a.ruhe=G.ruhe(a.f)}G.gaeste(K,'jubel',3.4,3);K.fliegt=1;K.eile=3.2;
  if(f)K.sieh(MX,Math.min(K.unten(),f.y+K.schau().h*.2),2);let u=0,k=.9;while(u<3.6){u+=yield;if(S&&a.f.hat('froh')){a.p='froh';a.i=(u*6|0)%a.f.n('froh');a.dy=-Math.abs(Math.sin(u*9))*5}if(f&&u>k){k+=.3;K.spritz(f.x+zw(-8,10),f.y-30,5,[S.F[0],'#f0c23e','#fff6d0'],40,f.y+2)}}a.p=null;a.dy=0;K.fliegt=0}).ende})}
function nach(K,g){if(K.zurueck){const z=K.zurueck;pfeil(g,z.x,z.y,1.55,17,{f:['#1f1710','#8e1f2a']})}}
function tipp(K,x,y){if(!K.pl)return;let nah=null;for(const n in K.leute){const a=K.leute[n];if(!a.weg&&Math.abs(x-a.x)<13&&y<a.y+3&&y>a.y-56&&(!nah||a.y>nah.y))nah=a}if(nah)return G.spricht(K,nah.n,'village.spricht.'+(nah.n==='richter'||nah.n==='quintus'?nah.n:nah.gast?'gast':'wartet'),{s:2.4});
 const sage=k=>K.sag('tipp',G.stapel(K,'village.tipp.'+k),x,y-4,{s:2.4});for(const w in K.fl)if(Math.hypot(x-K.fl[w].x-4,y-K.fl[w].y+10)<14)return sage('fahne');
 sage(Math.abs(x-92)<8?'stein':Math.abs(x-114)<6||Math.abs(x-186)<6?'seil':y<240&&(x<96||x>204)?'dorf':Math.abs(y-yv(70)+5)<9?'zaun':x<110&&Math.abs(y-468)<22?'waesche':x>208&&y>308&&y<366?'stall':'gras')}
B.buehne('village',{bau,zeig,frei,takt,mal,nach,sperre,tipp});
})(typeof self!=='undefined'?self:this);
