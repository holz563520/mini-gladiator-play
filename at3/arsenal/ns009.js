// NS009 Lantern Shield (Buckler 2+). Vorbild: italienische Laternenschilde des 16. Jh., vor allem der geschwärzte Stahlbuckler der Higgins-Sammlung in Worcester (um 1550–1600): hochkantes Fenster mit Klappe, dahinter eine Blendlaterne. Die Klappe steht hier offen über den Rand, der Kamin mit Tragring ragt oben heraus; die Flamme flackert.
(function(){
const teller=(x,y)=>x*x+y*y<=53;
const kamin=(x,y)=>y>=-10&&y<=-5&&Math.abs(x-1)<=(y===-10?3:y===-9?4:2)||y>=-13&&y<=-11&&Math.abs(x-1)<=(y===-13?1:2);
const klappe=(x,y)=>x>=-10&&x<=-3&&y>=-4&&y<=4&&!(x<=-10&&Math.abs(y)===4);
const D='#262d33',M='#46525a',L='#6f7f88',H='#a9b9bf',X='#14181b',G='#c8963e',g='#80571f',K='#ffe2a0',W='#a8642e';
AT3ARSENALBILD.neu('ns009',{
 satz:'Lets them see exactly who is killing them.',
 // Kamin und Klappe gerundet, weil die Nahaufnahme feiner abfragt als in ganzen Bildpunkten
 umriss:(x,y)=>{const a=Math.round(x),b=Math.round(y);return teller(x,y)||kamin(a,b)||klappe(a,b)},
 vorn(z,q){
  // Kamin aus Messing hinter dem Schild: Haube, Schlitze, Tragring
  for(let y=-13;y<=-5;y++)for(let x=-3;x<=5;x++)if(kamin(x,y))z.pix(x,y,y<=-10?(x<1?K:G):x<1?K:x<2?G:g);
  z.pix(1,-12,X);
  // geschwärzter Stahl, Rand blank gestoßen
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)if(teller(x,y)){const r=Math.hypot(x,y),l=(-x-y)/(r||1);z.pix(x,y,r>5.6?(l>.7?H:l>-.4?L:M):l>.5?M:'#39444b')}
  // Lichtschein auf dem Stahl, Fensterrahmen, Glut
  z.rect(5,-3,1,7,W);z.rect(-1,-5,5,1,W);z.rect(-1,5,5,1,W);
  z.rect(-2,-4,7,9,X);z.rect(-1,-3,5,7,'#e07b22');z.rect(0,-3,3,7,'#ffc044');z.rect(0,-1,3,4,'#ffe88a');z.rect(1,0,1,3,'#fffbe0');z.pix(1,3,'#6a3a1c');
  // offene Klappe: innen spiegelblank, mit Riegel und zwei Scharnieren
  z.rect(-10,-4,8,9,D);z.rect(-9,-3,6,7,L);z.rect(-9,-3,6,1,H);z.rect(-5,-2,2,5,'#e3b36a');z.rect(-6,-1,1,3,'#b9a27c');z.rect(-9,3,6,1,M);z.pix(-8,0,G);z.pix(-8,1,g);z.rect(-3,-2,1,2,G);z.rect(-3,2,1,2,G);z.pix(-3,-2,K);z.pix(-3,2,K)},
 hinten(z,q){const f=z.farben;
  z.rect(3,-4,8,10,D);z.rect(4,-3,6,8,M);z.rect(4,-3,6,1,L);z.pix(8,0,H);
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)if(teller(x,y)){const r=Math.hypot(x,y),l=(-x-y)/(r||1);z.pix(x,y,r>6?(l>.3?L:M):l>.2?'#6b2f2c':'#4e2020')}
  // Laterne sitzt innen: Messinggehäuse mit Lichtschlitzen und Kamin
  for(let y=-13;y<=-5;y++)for(let x=-5;x<=3;x++)if(kamin(-x,y))z.pix(x,y,y<=-10?(x<0?K:G):x<-1?K:x<0?G:g);
  z.pix(-1,-12,X);z.rect(-4,-6,7,11,X);z.rect(-3,-6,5,10,G);z.rect(-3,-6,1,10,K);z.rect(1,-6,1,10,g);for(const y of[-5,-3])z.rect(-2,y,3,1,'#ffc044');
  // Griff quer vor der Laterne, vom Ruß geschwärzt
  z.rect(-6,-2,13,5,X);z.rect(-6,-1,13,3,f.leder);z.rect(-6,-1,13,1,'#a8754c');for(const x of[-2,0,2])z.line(x,-1,x,1,'#4a3020');for(const x of[-6,6])z.pix(x,0,H)},
 // Flamme: vier Stellungen, auf ganzen Bildpunkten
 lebt(ctx,t,pose){const k=Math.floor(t*9),n=(k*7+(k*k)%5)%4;
  if(pose.hinten){if(n&1)return;ctx.fillStyle='#fff0b0';ctx.fillRect(-2.5,-5.5,3,1);return}
  const s=[0,1,0,-1][n],h=[0,1,2,1][n];ctx.fillStyle='#e07b22';ctx.fillRect(-.5,-3.5,3,2);ctx.fillStyle='#ffe88a';ctx.fillRect(.5+s,-1.5-h,1,h+1);if(n===2){ctx.fillStyle='#fffbe0';ctx.fillRect(-.5,-.5,3,1)}}
});
})();
