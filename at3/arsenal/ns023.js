// NS023 Parmula (Kleiner Rundschild 1). Vorbild: Schild des Thraex, rund 60 cm hoch, fast quadratisch und gewölbt wie ein abgesägtes Scutum, auf Statuetten ohne Buckel: verleimtes Holz, bespannt und bemalt, der Rand mit Leder umnäht.
AT3ARSENALBILD.neu('ns023',{
 satz:'A legion shield, minus the part that helped.',
 umriss:(x,y)=>Math.abs(x)<=9.5&&y<=10.05-x*x*.025&&y>=-8.6-x*x*.02,
 vorn(z,q){const f=z.farben,L='#8a5230',H='#c08a56',D='#4d2d1a',N='#ecd9ae',C='#e0c48c',R='#96382a',O='#c25a40',S='#6b241c';
  z.rect(-10,-11,21,23,L);
  // bemaltes Feld, beide Kanten im selben Bogen: der Schild ist um die Hochachse gewölbt, man sieht ihn leicht von oben
  for(let x=-7;x<=7;x++){const h=Math.abs(x)<2?7:Math.abs(x)<7?6:5;z.rect(x,Math.abs(x)<5?-6:-7,1,h+(Math.abs(x)<5?7:8),x<-5?'#d3b47c':x<-1?'#f2dfae':x<3?C:x<6?'#c5a26a':'#a98550')}
  // großer Ring in der Farbe des Hauses, Winkel in den Ecken
  z.kreis(0,1,5,D);z.kreis(0,1,4,R);z.line(-4,0,-2,-2,O);z.line(-2,-2,0,-3,O);z.line(4,2,2,4,S);z.line(2,4,0,5,S);
  z.kreis(0,1,2,D);z.kreis(0,1,1,f.stoff);z.pix(0,1,N);
  for(const s of [-1,1])for(const t of [-1,1]){const y=t<0?-6:5;z.pix(s*6,y,R);z.pix(s*5,y,R);z.pix(s*6,y-t,R)}
  // Lederrand: links und oben Licht, wenige grobe Stiche
  z.rect(-8,-9,1,18,H);for(let x=-7;x<=7;x++){const a=Math.abs(x);z.pix(x,a<5?-7:-8,H);z.pix(x,a<2?9:a<7?8:7,D)}z.rect(8,-8,1,17,D);
  for(const [x,y] of [[-8,-4],[-8,0],[-8,4],[8,-4],[8,0],[8,4],[-6,-8],[-3,-7],[0,-7],[3,-7],[6,-8],[-4,7],[0,8],[4,7]])z.pix(x,y,N)},
 hinten(z,q){const f=z.farben,W='#94704a',V='#b08a5c',X='#6b4c30',D='#55351f';
  z.rect(-10,-11,21,23,W);for(let x=-7;x<=7;x+=5)z.line(x,-10,x,10,X);for(let x=-5;x<=7;x+=5)z.line(x,-9,x,8,V);
  for(let x=-9;x<=9;x++){const h=Math.abs(x)<4?9:Math.abs(x)<7?8:7;z.rect(x,-11,1,Math.abs(x)<5?5:4,'#8a5230');z.rect(x,h,1,12-h,D)}z.rect(-10,-11,3,22,'#8a5230');z.rect(8,-11,3,22,D);
  // zwei Querleisten, dazwischen der senkrechte Griff
  for(const y of [-6,5]){z.rect(-7,y,15,2,V);z.rect(-7,y+2,15,1,X);z.pix(-5,y,f.kante);z.pix(5,y,f.kante)}
  z.rect(-1,-4,4,9,'#33231a');z.rect(-1,-4,3,9,f.leder);for(let y=-3;y<5;y+=2)z.line(-1,y,1,y,D)}
});
