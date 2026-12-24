// NW066 Falchion (Langschwert 2). Vorbild: Conyers-Falchion, England um 1260: gerader Rücken, einschneidig, die Klinge wird bis kurz vor die Spitze immer breiter und endet dort in einem runden Bauch wie ein Beil; Heft aus Bronze mit Wappenscheibe als Knauf, kurze Parierstange, deren Enden sich zur Klinge neigen, Griff aus Eschenholz.
AT3ARSENALBILD.neu('nw066',{
 satz:'Half sword, half butcher. The butcher half works weekends.',
 spitze:50,
 flaechen:[[14,-3,36,12]],
 male(z,q){const R='#23262a',M='#a9b5b9',H='#f0f7f6',D='#66757c',K='#8b999e',F='#cfdadb',L='#c4ced0',B='#b8863e',C='#ecca82',S='#7d5626',W='#a87c4c',V='#7c5631',X='#5a3c20';
  // Knauf: kleine Bronzescheibe mit rotem Wappenschild
  z.poly([[-14,-2],[-12,-4],[-9,-4],[-7,-2],[-7,3],[-9,5],[-12,5],[-14,3]],R);z.poly([[-13,-1],[-12,-3],[-9,-3],[-8,-1],[-8,2],[-9,4],[-12,4],[-13,2]],B);
  z.line(-13,-1,-12,-3,C);z.line(-12,-3,-9,-3,C);z.line(-12,4,-9,4,S);z.pix(-8,2,S);z.rect(-12,-1,4,3,'#a3352b');z.pix(-11,-1,C);z.pix(-11,1,C);z.pix(-9,0,C);
  // Griff: Eschenholz mit Maserung, so breit wie die Faust
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,W);z.line(-6,0,-2,0,V);z.line(0,1,4,1,V);z.line(-3,-1,2,-1,'#c79a64');z.pix(-5,1,X);z.pix(3,0,X);
  // Parierstange: schlank, Bronze, Enden zur Klinge geneigt
  z.poly([[7,-4],[9,-6],[12,-6],[12,-4],[11,-3],[11,4],[12,5],[12,7],[9,7],[7,5]],R);z.rect(8,-4,3,9,B);z.rect(9,-5,3,1,C);z.rect(9,6,3,1,B);z.rect(9,5,2,1,B);z.line(8,-4,8,4,C);z.line(10,-3,10,4,S);
  // Klinge: Rücken gerade bis zur Spitze, die Schneide fällt nur leicht zum Bauch ab (Kontur, helle Schneide, Fläche liegen als drei Schichten übereinander)
  z.poly([[11,-3],[46,-3],[48,-2],[50,0],[50,1],[48,4],[45,7],[41,8],[36,7],[26,4],[11,3]],R);
  z.poly([[12,-2],[46,-2],[48,-1],[49,0],[47,4],[44,6],[41,7],[36,6],[26,3],[12,2]],H);
  z.poly([[12,-2],[46,-2],[47,-1],[48,0],[46,4],[44,5],[41,6],[36,5],[26,2],[12,1]],M);
  // Rücken, flache Kehlung darunter, geschliffene Fase über der Schneide
  z.line(13,-2,45,-2,D);z.line(20,0,36,0,K);z.line(20,-1,38,-1,L);z.line(30,2,36,4,K);z.line(36,4,41,5,K);z.line(41,5,44,4,K);
  // Schmiedezeichen: Kreuz aus Messing
  z.rect(16,0,3,1,C);z.rect(17,-1,1,3,C)}
});
