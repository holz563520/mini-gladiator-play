// NW066 Falchion (Langschwert 2). Vorbild: Conyers-Falchion, England um 1260: gerader Rücken, einschneidig, die Klinge wird bis kurz vor die Spitze immer breiter und endet dort in einem runden Bauch wie ein Beil; Heft aus Bronze mit Wappenscheibe als Knauf, kurze Parierstange, deren Enden sich zur Klinge neigen, Griff aus Eschenholz.
AT3ARSENALBILD.neu('nw066',{
 satz:'Half sword, half butcher. The butcher half works weekends.',
 spitze:50,
 flaechen:[[14,-4,36,18]],
 male(z,q){const R='#23262a',M='#a9b5b9',H='#f0f7f6',D='#66757c',K='#8b999e',F='#cfdadb',L='#c4ced0',B='#b8863e',C='#ecca82',S='#7d5626',W='#a87c4c',V='#7c5631',X='#5a3c20';
  // Knauf: Bronzescheibe mit rotem Wappenschild
  z.poly([[-17,-3],[-14,-6],[-10,-6],[-7,-3],[-7,4],[-10,7],[-14,7],[-17,4]],R);z.poly([[-16,-2],[-13,-5],[-11,-5],[-8,-2],[-8,3],[-11,6],[-13,6],[-16,3]],B);
  z.line(-16,-2,-13,-5,C);z.line(-13,-5,-11,-5,C);z.line(-13,6,-11,6,S);z.line(-8,3,-11,6,S);
  // Wappen: roter Schild mit drei goldenen Löwen, so klein nur drei Striche
  z.poly([[-15,0],[-13,-3],[-10,-3],[-10,4],[-13,4],[-15,1]],'#a3352b');z.rect(-11,-2,1,2,C);z.rect(-11,2,1,2,C);z.rect(-13,0,1,2,C);
  // Griff: Eschenholz mit Maserung
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,W);z.line(-6,0,-2,0,V);z.line(0,1,4,1,V);z.line(-3,-1,2,-1,'#c79a64');z.pix(-5,1,X);z.pix(3,0,X);
  // Parierstange: Bronze, Enden zur Klinge geneigt
  z.poly([[7,-5],[9,-9],[14,-9],[14,-6],[12,-4],[12,5],[14,7],[14,10],[9,10],[7,6]],R);z.poly([[8,-5],[10,-8],[13,-8],[13,-7],[11,-5],[11,6],[13,8],[13,9],[10,9],[8,6]],B);z.line(8,-5,10,-8,C);z.line(8,-4,8,5,C);z.line(10,-4,10,5,S);
  // Klinge: Rücken gerade bis zur Spitze, die Schneide fällt zum Bauch ab (Kontur, helle Schneide, Fläche liegen als drei Schichten übereinander)
  z.poly([[12,-4],[46,-4],[48,-3],[50,-1],[50,1],[49,5],[47,9],[43,13],[38,14],[32,12],[24,7],[12,4]],R);
  z.poly([[12,-3],[46,-3],[48,-1],[49,0],[48,5],[46,8],[42,12],[38,13],[33,11],[24,6],[12,3]],H);
  z.poly([[12,-3],[46,-3],[47,-1],[48,1],[47,4],[45,8],[41,11],[38,12],[33,10],[24,5],[12,2]],M);
  // Rücken, flache Kehlung darunter, geschliffene Fase über der Schneide
  z.line(13,-3,45,-3,D);z.line(14,-1,37,-1,K);z.line(14,0,35,0,L);z.line(24,4,33,8,K);z.line(33,8,38,10,K);z.line(38,10,41,9,K);z.line(41,9,45,5,K);z.line(25,5,33,9,F);z.line(33,9,38,11,F);z.line(39,11,41,10,F);z.line(42,9,45,7,F);
  // Schmiedezeichen: Kreuz aus Messing
  z.rect(18,-1,3,1,C);z.rect(19,-2,1,3,C)}
});
