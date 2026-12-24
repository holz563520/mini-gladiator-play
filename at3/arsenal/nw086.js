// NW086 Bearded Axe (Axt 2). Vorbild: skeggöx der Wikinger, Petersen Typ C, 8.–10. Jh.: kleines Haus mit spitzen Lappen am Schaft, schmaler Hals, vorn zur scharfen Ecke ausgestellt, unten zieht die Klinge als langer Bart zur Hand zurück; in der Kehle dahinter hakt man Schilde ein oder fasst um.
AT3ARSENALBILD.neu('nw086',{
 satz:'The beard hooks shields. It has never been trimmed.',
 spitze:32,
 flaechen:[[2,8,30,13]],
 male(z,q){const R='#20252a',W='#9a7040',V='#c99f5f',X='#694625',M='#7c8a91',L='#a4b2b7',H='#eef6f5',D='#4d5a61',S='#d3dcd6',B='#5c2f24',C='#8c4c37';
  // Stiel: Esche, hinten leicht verdickt, Lederband für die Hand
  z.poly([[-15,-3],[-12,-3],[-9,-2],[31,-2],[31,3],[-9,3],[-12,4],[-15,4]],R);z.rect(-14,-2,3,5,W);z.rect(-11,-1,41,3,W);z.rect(-14,-2,3,1,V);z.rect(-11,-1,41,1,V);z.rect(-11,1,41,1,X);
  z.rect(-7,-2,13,5,R);z.rect(-7,-1,13,3,B);for(let x=-6;x<5;x+=3)z.line(x,1,x+2,-1,C);
  // Runen, eingebrannt
  z.pix(10,0,R);z.pix(12,0,R);z.pix(13,-1,R);z.pix(15,0,R);z.pix(17,0,R);z.pix(17,1,R);
  // Klinge: schmaler Hals, vorn bis zur scharfen Ecke ausgestellt, die Schneide ein flacher Bogen; der Bart zieht weit zur Hand zurück und hakt
  z.poly([[21,3],[27,3],[27,6],[29,10],[32,14],[32,16],[27,19],[18,20],[10,19],[5,16],[2,11],[2,9],[4,9],[8,12],[13,13],[18,11],[21,7]],R);
  z.poly([[22,3],[26,3],[26,6],[28,10],[31,14],[31,15],[27,18],[18,19],[10,18],[6,15],[3,11],[3,10],[8,13],[13,14],[19,12],[22,8]],H);
  z.poly([[22,3],[26,3],[26,6],[28,10],[30,14],[26,16],[18,17],[11,16],[7,14],[4,11],[8,13],[13,14],[19,12],[22,8]],M);
  z.line(22,4,22,8,L);z.line(21,9,19,12,L);z.line(18,12,13,14,L);z.line(26,4,26,7,D);z.line(27,8,29,12,D);
  z.line(11,16,18,17,D);z.line(18,17,26,16,D);z.line(26,16,29,14,D);
  // Silberfaden: zwei Ringe am Hals, darunter ein Dreieck wie auf den Fundstücken
  z.rect(23,7,3,1,S);z.rect(23,9,4,1,S);z.line(24,11,21,14,S);z.line(24,11,27,14,S);z.line(21,14,27,14,S);
  // Haus: spitze Lappen über und unter dem Stiel, Silberstreifen; der Stiel schaut vorn heraus
  z.poly([[18,-3],[21,-5],[26,-5],[28,-3],[28,4],[18,4],[20,2],[20,-1]],R);z.rect(21,-4,6,8,L);z.rect(21,-4,6,1,H);z.rect(20,-3,1,1,M);z.rect(20,2,1,1,M);z.rect(21,3,6,1,D);z.rect(22,-2,1,5,S);z.rect(25,-2,1,5,S);z.rect(23,-1,2,3,D)}
});
