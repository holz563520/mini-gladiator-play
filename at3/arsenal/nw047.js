// NW047 Falcata (Gladius 2). Vorbild: Hiebschwert der Iberer, 5. bis 3. Jh. v. Chr.: Klinge neigt sich nach vorn, Schneide am Heft hohl, vorn mit Bauch, schmale Kehlungen am Rücken, vordere Rückenhälfte auch geschliffen; Griff hakt sich als Pferdekopf um die Hand, ein Kettchen schließt ihn.
// Der Haken ist tiefer als ein gewöhnlicher Knauf (Regel 9): genau an ihm erkennt man die Falcata.
AT3ARSENALBILD.neu('nw047',{
 satz:'The horse on the grip has seen things. Mostly wrists.',
 spitze:42,
 flaechen:[[11,-5,31,11]],
 male(z,q){const R='#211f1e',M='#97a3a5',L='#bac5c6',H='#f1f7f5',D='#58666a',B='#b17c3a',G='#edc277',T='#6d4720',K='#ddcda6',KD='#97815a';
  // Kettchen vom Pferdemaul zum Heft: einzelne Glieder
  for(let x=-3;x<9;x+=2){const y=x<1?8:x<6?7:6;z.pix(x,y,G);z.pix(x+1,y,T)}
  // Pferdekopf: der Hals biegt hinter der Hand nach unten, das Maul schaut zur Klinge, Ohr nach hinten, dunkle Mähne
  z.poly([[-7,-3],[-11,-3],[-14,-1],[-15,2],[-18,2],[-16,5],[-15,8],[-13,10],[-10,9],[-8,10],[-4,10],[-3,9],[-3,7],[-5,6],[-9,4],[-10,2],[-7,2]],R);
  z.poly([[-7,-2],[-11,-2],[-13,0],[-14,3],[-14,7],[-12,9],[-10,8],[-8,9],[-5,9],[-4,8],[-5,7],[-10,5],[-11,2],[-10,1],[-7,1]],B);
  z.line(-8,-2,-11,-2,G);z.line(-12,-1,-12,3,G);z.line(-14,2,-14,6,T);z.pix(-16,3,G);z.pix(-15,3,B);z.line(-9,6,-6,7,G);z.pix(-11,5,R);z.pix(-12,5,G);z.pix(-5,8,R);z.line(-9,8,-7,8,T);
  // Griff: Beinplatten mit zwei Nieten
  z.rect(-8,-2,16,5,R);z.rect(-8,-1,15,3,K);z.line(-8,-1,6,-1,'#f7eed3');z.line(-8,1,6,1,KD);z.pix(-5,0,T);z.pix(3,0,T);
  // Heft: schmales Bronzeband, unten zur Kette ausgezogen
  z.poly([[7,-5],[10,-5],[11,4],[10,7],[8,7],[7,3]],R);z.poly([[8,-4],[9,-4],[10,4],[9,6],[8,5]],B);z.line(8,-4,8,5,G);z.line(9,1,9,5,T);
  // Klinge: Rücken gewölbt, Schneide erst hohl, dann Bauch, Spitze auf der Achse
  z.poly([[10,-4],[18,-5],[27,-5],[34,-4],[40,-1],[42,0],[42,1],[39,4],[35,6],[30,6],[25,4],[20,1],[15,1],[11,3]],R);
  z.poly([[10,-3],[18,-4],[27,-4],[34,-3],[39,-1],[41,0],[41,1],[38,4],[34,5],[30,5],[25,3],[20,0],[15,0],[11,2]],M);
  // Kehlungen am Rücken
  z.line(11,-3,17,-4,D);z.line(18,-4,28,-4,D);z.line(13,-2,18,-2,D);z.line(18,-2,31,-2,D);z.line(18,-3,31,-3,L);
  // Schneide: innen hell gefast, außen blank; vorn auch der Rücken
  z.line(21,-1,25,2,L);z.line(25,2,30,3,L);z.line(30,3,34,3,L);z.line(34,3,38,1,L);
  z.line(11,1,15,-1,H);z.line(15,-1,19,-1,H);z.line(20,0,25,2,H);z.line(25,3,30,4,H);z.line(30,4,34,4,H);z.line(34,4,38,2,H);z.line(38,2,41,0,H);z.line(31,-4,34,-3,H);z.line(35,-3,40,-1,H)}
});
