// NS084 Mycenaean Tower (Turmschild 1). Vorbild: der Turmschild der Schachtgräberzeit, 16. Jh. v. Chr., wie auf dem Löwenjagd-Dolch aus Mykene: mannshoch, rechteckig mit geraden Seiten, oben in der Mitte hochgewölbt, mehrere Lagen Rindshaut auf einem Holzrahmen, am Schulterriemen (Telamon) getragen, ohne Buckel.
AT3ARSENALBILD.neu('ns084',{
 satz:'This cow has now been killed forty times.',
 umriss:(x,y)=>{const a=Math.abs(x);return a<=11&&y>=-13&&y<=19||y<-13&&y>=-21&&a<=8.6*Math.sqrt(Math.max(0,1-Math.pow((y+13)/9,2)))},
 vorn(z,q){const f=z.farben,W='#e8d9ba',w='#d0bb94',s='#a98f69',B='#7a4427',b='#5a2f1c',h='#99603a',D='#3a2014',N='#f6ead0',R='#8c5a34',r='#5f3a22',G='#c79a4a',g='#8a6530',H='#f0cf83';
  z.rect(-12,-23,25,44,W);
  // Rundung der Haut über dem Rahmen
  for(let y=-22;y<=19;y++){z.rect(5,y,3,1,w);z.rect(8,y,4,1,s)}
  // Flecken des Fells, jeder mit hellem Haar links oben und dunklem Rand rechts unten
  const F=[[[-9,-10],[-4,-12],[-1,-9],[-2,-5],[-6,-3],[-9,-4]],[[2,-19],[6,-16],[7,-12],[4,-10],[1,-13]],[[3,-6],[8,-7],[10,-2],[7,2],[3,1],[1,-3]],[[-8,1],[-3,0],[-1,4],[-4,8],[-9,7]],[[2,7],[6,5],[10,8],[9,14],[4,15],[1,11]],[[-7,11],[-3,11],[-2,15],[-6,17],[-9,15]]];
  for(const P of F){z.poly(P.map(([x,y])=>[x+1,y+1]),b);z.poly(P,B);const [x,y]=P[0];z.line(x+1,y+1,x+3,y+(P[1][1]-y)*.6+1,h);z.pix(x+2,y+3,h);z.pix(x+3,y+4,h)}
  for(const [x,y] of [[-5,-15],[-4,-16],[0,-7],[-1,1],[0,2],[1,4],[-9,9],[9,4],[0,16],[-8,-1]])z.pix(x,y,B);
  // Haarstrich
  for(const [x,y] of [[-6,-1],[0,-10],[-2,9],[1,-2],[-3,-19],[-9,-12],[-4,18],[0,13]]){z.pix(x,y,N);z.pix(x,y+1,N)}
  // zwei Nähte, wo die Häute aneinanderstoßen, der Streifen in der Farbe des Hauses
  for(const y of [-14,4]){z.rect(-11,y,23,2,f.stoff);z.rect(-11,y+2,23,1,D);for(let x=-9;x<=9;x+=3){z.pix(x,y,N);z.pix(x+1,y+1,N)}}
  // umgenähter Rand: Riemenstiche, unten und rechts dunkler
  for(let y=-13;y<=19;y++){z.pix(-10,y,y%3?R:N);z.pix(10,y,y%3?r:s)}
  for(let x=-10;x<=10;x++){z.pix(x,18,x%3?r:s);if(Math.abs(x)>8)z.pix(x,-12,R)}
  // Bronzeband auf dem Bogen vor dem Gesicht
  for(let x=-8;x<=8;x++){const t=Math.round(-13-9*Math.sqrt(Math.max(0,1-x*x/74)));z.pix(x,t+1,g);z.pix(x,t+2,x<2?H:G);z.pix(x,t+3,x<4?G:g);z.pix(x,t+4,D)}
  for(const [x,y] of [[-5,-18],[0,-20],[5,-18]])z.pix(x,y+1,'#fff3c8')},
 hinten(z,q){const f=z.farben,W='#c4a274',V='#d9bc8e',X='#9a784d',D='#4a2f1b',H='#8a5b33',h='#b17e4b';
  z.rect(-12,-23,25,44,W);
  // Fleischseite der Haut mit Falten
  for(const [x,a,b] of [[-7,-10,-3],[-2,-16,-9],[4,-12,-5],[7,5,12],[-5,6,14],[2,8,16],[-8,1,4]]){z.line(x,a,x,b,X);z.line(x+1,a+1,x+1,b-1,V)}
  // Rahmen: Rute am Rand, zwei Längs- und zwei Querstäbe, mit Riemen gebunden
  for(let y=-13;y<=19;y++){z.pix(-10,y,h);z.pix(-9,y,H);z.pix(10,y,H);z.pix(9,y,h)}
  for(let x=-8;x<=8;x++){const t=Math.round(-13-9*Math.sqrt(Math.max(0,1-x*x/74)));z.pix(x,t+1,D);z.pix(x,t+2,h);z.pix(x,t+3,H)}
  for(const x of [-5,5]){z.rect(x,-17,2,36,H);z.line(x,-17,x,18,h)}
  for(const y of [-9,9]){z.rect(-10,y,21,2,H);z.line(-10,y,10,y,h);z.line(-10,y+2,10,y+2,D);for(const x of [-5,5]){z.line(x-1,y-1,x+2,y+2,V);z.line(x+2,y-1,x-1,y+2,V)}}
  // Schulterriemen schräg, Griff in der Mitte
  z.line(-8,-8,8,8,D);z.line(-8,-7,8,9,f.leder);z.line(-8,-6,8,10,D);
  z.rect(-4,-2,9,4,D);z.rect(-4,-2,9,3,f.leder);for(let x=-2;x<4;x+=2)z.line(x,-2,x,0,D)}
});
