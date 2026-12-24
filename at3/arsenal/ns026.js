// NS026 Hoplomachus Bowl (Kleiner Rundschild 2). Vorbild: der bronzene Gladiatorenschild aus Pompeji (rund, 35 cm, in der Mitte ein Medusenkopf, darum Olivenkränze mit Silber). Der Hoplomachus hielt in der Schildhand auch noch einen Dolch, darum schauen hinter der Schale Knauf und Klinge hervor.
AT3ARSENALBILD.neu('ns026',{
 satz:'Hides one arm and one dagger. Guess which one hurts.',
 umriss:(x,y)=>{if(x*x+y*y<=90)return true;const a=Math.abs(x);return y>0?y<=13&&a<=2||y===14&&a<=1||y===15&&a<1:y>=-12&&a<=1||y<=-12&&y>=-13&&a<=2},
 vorn(z,q){const M='#b9853c',L='#dca955',K='#f7dc92',G='#fff3c4',D='#875a27',T='#5c3a1c',S='#d5dcd6',V='#6f9079',f=z.farben;
  z.rect(-11,-14,23,31,D);
  // Dolch dahinter: Knauf oben, Klinge unten
  z.rect(-2,-13,5,2,L);z.pix(-1,-13,K);z.rect(-1,-11,3,2,'#6b452a');
  z.rect(-2,8,5,9,'#aebbc0');z.line(-1,8,-1,15,'#eef5f6');z.line(1,8,1,15,'#74848b');z.line(0,8,0,15,'#cdd8db');
  // flacher Rand, dann die tiefe Schale: Licht oben links, Schatten unten rechts
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(r>9.6)continue;
   if(r>7.5)z.pix(x,y,l>.9?K:l>-.2?L:M);else if(r>6.5)z.pix(x,y,l>.5?D:l>-.6?T:D);else z.pix(x,y,l>.8?L:l>-.5?M:D)}
  // Olivenkranz aus Silber
  for(const [x,y] of [[0,-6],[-3,-5],[3,-5],[-5,-3],[5,-3],[-6,0],[6,0],[-5,3],[5,3],[-3,5],[3,5],[0,6]])z.pix(x,y,S);
  // Medusa: Schlangenhaar, Gesicht, zwei Augen, offener Mund
  z.kreis(0,0,3,T);for(const [x,y] of [[-3,-1],[-2,-3],[0,-3],[2,-3],[3,-1],[-3,1],[3,1]])z.pix(x,y,V);
  z.rect(-2,-2,5,4,L);z.rect(-1,2,3,1,M);z.rect(-1,-2,3,1,K);z.pix(-1,-1,T);z.pix(1,-1,T);z.pix(0,0,K);z.rect(-1,1,3,1,'#7a2b20')},
 hinten(z,q){const f=z.farben,M='#8a6230',L='#b98a45',D='#5e4020',T='#3d2917';
  z.rect(-11,-14,23,31,D);
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(r>9.6)continue;if(r>7.5)z.pix(x,y,l>.2?L:M);else z.pix(x,y,l>.7?T:l>-.6?D:M)}
  // zwei Lederriemen für den Unterarm, davor der Dolch in der Hand
  for(const y of [-5,4]){z.rect(-5,y,11,2,f.leder);z.rect(-5,y+1,11,1,'#3f2c1f');z.pix(-5,y,L);z.pix(5,y,L)}
  z.rect(-2,-13,5,2,L);z.pix(-1,-13,'#f7dc92');z.rect(-1,-10,3,12,'#6b452a');z.line(-1,-10,-1,1,'#94653c');for(let y=-8;y<1;y+=2)z.pix(1,y,'#3f2716');
  z.rect(-3,2,7,2,L);z.line(-3,3,3,3,M);
  z.rect(-2,4,5,13,'#aebbc0');z.line(-1,4,-1,15,'#eef5f6');z.line(1,4,1,15,'#74848b');z.line(0,4,0,15,'#cdd8db')}
});
