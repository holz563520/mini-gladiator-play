// NW109 Ono Pair (Doppelaxt 2+). Vorbild: Nyūbu-no-ono, die Ritualaxt der Yamabushi (Bergasketen Japans, nicht Bergleute): dünnes Blatt in der Form eines Lautenplektrums, das sich zur gerundeten Schneide weit öffnet, darin ein Herz („inome“, Eberauge) mit Bronzerand; Holzstiel mit vergoldeten Hülsen und einem schmalen, umlaufend gewickelten Metallband. Zwei solche Blätter Rücken an Rücken sind erfunden.
AT3ARSENALBILD.neu('nw109',{
 satz:'It has a heart. Two, in fact. Both are holes.',
 spitze:37,
 flaechen:[[9,14,28,10],[9,-23,28,10]],
 male(z,q){const R='#1c1f24',W='#5c3324',V='#87523a',X='#3a1e16',M='#7c8990',L='#b4c2c7',H='#f3faf9',D='#4c585f',N='#d2dddf',P='#97a5ab',G='#c8963e',C='#f6d88a',g='#80571f';
  // Stiel: dunkel gelacktes Holz, schmales Goldband in Schrauben darum, hinten vergoldete Hülse
  z.poly([[-17,-3],[-11,-3],[-11,-2],[34,-2],[34,3],[-11,3],[-11,4],[-17,4]],R);z.rect(-11,-1,44,3,W);z.rect(-11,-1,44,1,V);z.rect(-11,1,44,1,X);
  z.rect(-16,-2,5,5,G);z.rect(-16,-2,5,1,C);z.rect(-16,2,5,1,g);z.pix(-14,0,R);z.pix(-13,0,R);
  for(let x=-8;x<17;x+=6){z.pix(x,1,g);z.pix(x+1,0,G);z.pix(x+2,-1,C)}
  // zwei Plektrumblätter, gespiegelt; das obere fängt das Licht
  for(const s of[1,-1]){const o=s<0,p=(P,f)=>z.poly(P.map(([x,y])=>[x,o?1-y:y]),f),r=(x,y,b,h,f)=>z.rect(x,o?-y-h+1:y,b,h,f),d=(x,y,f)=>z.pix(x,s*y,f),l=(a,b,c,e,f)=>z.line(a,s*b,c,s*e,f);
   p([[18,3],[29,3],[31,7],[31,12],[33,16],[37,19],[37,21],[32,23],[27,24],[20,24],[15,23],[10,21],[10,19],[14,16],[16,12],[16,7]],R);
   p([[19,3],[28,3],[30,7],[30,12],[32,16],[36,20],[32,22],[27,23],[20,23],[15,22],[11,20],[15,16],[17,12],[17,7]],H);
   p([[19,3],[28,3],[30,7],[30,12],[32,16],[35,19],[31,20],[27,21],[20,21],[16,20],[12,19],[15,16],[17,12],[17,7]],N);
   p([[19,3],[28,3],[30,7],[30,12],[32,16],[33,18],[27,19],[20,19],[14,18],[15,16],[17,12],[17,7]],o?P:M);
   // Härtelinie in Wellen, wie bei japanischen Klingen
   for(let x=14;x<34;x++)d(x,(x<18||x>29?18:19)+(x%4<2?0:-1),D);
   // Kanten: links Licht, rechts Schatten
   l(17,7,17,12,L);l(17,12,14,17,L);l(29,7,29,12,D);l(30,13,32,17,D);
   // Herz: Bronzerand, dann ein echtes Loch, die Spitze zeigt zur Schneide
   r(20,8,7,5,G);r(21,7,2,1,C);r(24,7,2,1,C);r(21,13,5,1,G);r(22,14,3,1,g);d(23,15,g);r(20,8,1,4,C);r(26,9,1,4,g);
   for(const[x,y,b]of[[21,8,2],[24,8,2],[21,9,5],[21,10,5],[21,11,5],[22,12,3],[23,13,1]])z.loch(x,s*y,b,1)}
  // Scharte
  z.loch(30,-22,2,1);z.pix(30,-21,R);z.pix(31,-21,R);
  // Haus: Eisen mit Goldhülsen an beiden Enden, als Blüte gekerbt
  z.rect(17,-4,13,9,R);z.rect(20,-3,7,7,L);z.rect(20,-3,7,1,H);z.rect(20,3,7,1,D);z.rect(22,0,3,1,D);
  z.rect(18,-3,2,7,G);z.rect(18,-3,2,1,C);z.rect(18,3,2,1,g);z.rect(27,-3,2,7,G);z.rect(27,-3,2,1,C);z.rect(27,3,2,1,g);
  z.rect(31,-2,2,5,G);z.rect(31,-2,2,1,C);z.rect(31,2,2,1,g)}
});
