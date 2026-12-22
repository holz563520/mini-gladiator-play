// NW043 Mainz Pattern (Gladius 1). Vorbild: Gladius Typ Mainz, frühe Kaiserzeit: breite Schultern, eingezogene Klinge, sehr lange dreieckige Spitze; Griff aus Knochen mit Fingerrillen, Kugelknauf und Querholz aus dunklem Holz.
AT3ARSENALBILD.neu('nw043',{
 satz:'Two feet of Roman foreign policy.',
 spitze:42,
 flaechen:[[12,-5,30,11]],
 male(z,q){const R='#25262a',M='#aab7bc',H='#f0f7f8',D='#66757c',B='#e2d3ab',C='#fbf2d6',S='#a88f62',W='#5a3524',V='#87563a',G='#d3a548';
  // Knauf: Holzkugel mit Messingknopf
  z.rect(-16,-1,2,3,G);z.poly([[-13,-4],[-10,-4],[-7,-2],[-7,3],[-10,5],[-13,5],[-15,3],[-15,-2]],R);z.poly([[-13,-3],[-10,-3],[-8,-2],[-8,3],[-10,4],[-13,4],[-14,3],[-14,-2]],W);z.line(-13,-3,-11,-3,V);z.line(-14,-2,-14,0,V);z.pix(-12,-2,'#b98058');
  // Griff: Knochen, vier Wülste für die Finger
  z.rect(-7,-2,13,5,R);for(let x=-7;x<6;x+=3){z.rect(x,-2,2,5,B);z.pix(x,-2,C);z.pix(x+1,-2,C);z.pix(x,2,S);z.pix(x+1,2,S);z.rect(x+2,-1,1,3,S)}
  // Querholz: gewölbt, vorn eine Messingplatte
  z.poly([[5,-4],[7,-6],[11,-6],[11,7],[7,7],[5,5]],R);z.poly([[6,-4],[8,-5],[10,-5],[10,6],[8,6],[6,5]],W);z.line(7,-4,7,4,V);z.rect(10,-5,1,11,G);
  // Klinge: breite Schultern, Taille, wieder breit, dann die lange Spitze
  z.poly([[11,-5],[14,-4],[18,-3],[22,-3],[26,-4],[29,-4],[36,-2],[42,0],[42,1],[36,3],[29,5],[26,5],[22,4],[18,4],[14,5],[11,6]],R);
  z.poly([[11,-4],[14,-3],[18,-2],[22,-2],[26,-3],[29,-3],[36,-1],[41,0],[41,1],[36,2],[29,4],[26,4],[22,3],[18,3],[14,4],[11,5]],M);
  z.line(11,-4,13,-4,H);z.line(14,-3,17,-2,H);z.line(18,-2,22,-2,H);z.line(23,-3,28,-3,H);z.line(29,-3,36,-1,H);z.line(36,-1,41,0,H);
  z.line(11,4,13,4,D);z.line(14,3,17,2,D);z.line(18,2,22,2,D);z.line(23,3,28,3,D);z.line(29,3,38,1,D);
  // Rautenquerschnitt: heller Grat, unten im Schatten
  z.line(12,0,41,0,H);z.line(12,1,35,1,D)}
});
