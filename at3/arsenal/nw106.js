// NW106 Danish Pair (Doppelaxt 2). Vorbild: dänische Langaxt, Petersen Typ M, 10.–11. Jh. (Langeid, Birka): schmaler Hals, hauchdünnes, sehr breites Blatt mit spitzen Hörnern und aufgesetzter Stahlschneide, spitze Lappen am Haus, Stiel unter dem Kopf mit Messingblech umwickelt; hier zwei solche Blätter Rücken an Rücken.
AT3ARSENALBILD.neu('nw106',{
 satz:'Thin enough to shave with. Twice, if you survive the first.',
 spitze:36,
 flaechen:[[6,8,30,15],[6,-22,30,15]],
 male(z,q){const R='#1f252b',W='#6f4a2c',V='#96693f',X='#48301c',M='#8e9ca3',L='#b9c6ca',H='#f3faf8',D='#5b6970',G='#c9973c',C='#f2d27e',S='#8a5f22',N='#ccd8da',A='#9dadb3';
  // Stiel: lange Esche, hinten verdickt
  z.poly([[-17,-3],[-14,-3],[-12,-2],[33,-2],[33,3],[-12,3],[-14,4],[-17,4]],R);z.rect(-16,-2,3,5,W);z.rect(-13,-1,45,3,W);z.rect(-16,-2,3,1,V);z.rect(-13,-1,45,1,V);z.rect(-13,1,45,1,X);z.pix(-3,0,X);z.pix(2,0,X);z.pix(-8,0,X);
  // Messingband unter dem Kopf
  z.rect(8,-3,11,7,R);z.rect(9,-2,10,5,G);z.rect(9,-2,10,1,C);z.rect(9,2,10,1,S);z.rect(9,-2,1,5,C);for(let x=11;x<19;x+=3){z.pix(x,0,S);z.pix(x+1,0,C)}
  // zwei Blätter, gespiegelt; das obere fängt das Licht, das untere liegt im Schatten des Stiels
  for(const s of[1,-1]){const o=s<0,p=(P,f)=>z.poly(P.map(([x,y])=>[x,s*y]),f),l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f);
   p([[21,3],[27,3],[27,8],[29,11],[33,14],[36,15],[36,17],[33,19],[28,21],[21,22],[14,21],[9,19],[6,16],[6,14],[11,14],[17,12],[21,8]],R);
   p([[22,3],[26,3],[26,8],[28,12],[32,15],[35,16],[32,18],[28,20],[21,21],[14,20],[10,18],[7,15],[11,15],[18,13],[22,8]],H);
   // aufgeschweißter Stahlstreifen, eine Spur dunkler als die Schneide
   p([[22,3],[26,3],[26,8],[28,12],[32,15],[34,16],[31,17],[27,19],[21,20],[15,19],[11,17],[8,15],[11,15],[18,13],[22,8]],N);
   p([[22,3],[26,3],[26,8],[28,12],[31,15],[27,17],[21,18],[15,17],[12,15],[18,13],[22,8]],o?A:M);
   // Schweißnaht: gestrichelt
   for(const[x,y]of[[13,16],[15,17],[17,17],[19,18],[21,18],[23,18],[25,17],[27,17],[29,16]])z.pix(x,s*y,D);
   // dünn getrieben: heller Grat vom Hals ins Blatt, dunkle Kehlen daneben
   l(24,4,24,14,o?H:L);l(23,9,20,13,L);l(18,14,14,15,L);l(26,5,26,8,D);l(27,10,30,14,D)}
  // eine Scharte im unteren Blatt
  z.loch(17,21,2,1);z.pix(17,20,R);z.pix(18,20,R);
  // Haus mit spitzen Lappen
  z.poly([[18,-3],[21,-5],[27,-5],[30,-3],[29,0],[30,4],[27,5],[21,5],[18,4],[19,0]],R);z.rect(21,-4,6,9,L);z.rect(21,-4,6,1,H);z.rect(21,4,6,1,D);z.rect(19,-2,2,1,M);z.rect(19,3,2,1,M);z.rect(27,-2,2,1,M);z.rect(27,3,2,1,M);z.rect(23,-1,2,3,D)}
});
