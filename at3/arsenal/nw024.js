// NW024 Naue Two (Kurzschwert 1). Vorbild: Griffzungenschwert Typ Naue II, etwa 1300 bis 900 v. Chr.: Klinge, Griffzunge und Schultern aus einem Bronzeguss, gerade Schneiden, Rillen längs der Mitte; Griffschalen aus Holz mit vielen Nieten in den hochgezogenen Rändern, kein Querstück, Knauf als Fischschwanz.
AT3ARSENALBILD.neu('nw024',{
 satz:'Nine rivets. Civilisation collapsed anyway.',
 spitze:40,
 flaechen:[[15,-3,25,7]],
 male(z,q){const R='#2a2118',M='#a8794a',H='#e3c08c',L='#c4975f',D='#6f4a26',W='#5b3423',V='#8a583a',X='#3b2116',N='#ffe9a8';
  // Knauf: Fischschwanz, zwei Hörner nach hinten
  z.poly([[-14,-7],[-11,-7],[-7,-3],[-7,4],[-11,8],[-14,8],[-14,5],[-11,2],[-11,-1],[-14,-4]],R);
  z.poly([[-13,-6],[-11,-6],[-7,-2],[-7,3],[-11,7],[-13,7],[-13,5],[-10,2],[-10,-1],[-13,-4]],M);z.line(-12,-6,-8,-2,H);z.line(-12,6,-8,2,D);
  // Griff: Bronzeränder oben und unten, dazwischen Holzschalen, in der Mitte bauchig
  z.poly([[-8,-3],[-4,-4],[1,-4],[5,-3],[5,4],[1,5],[-4,5],[-8,4]],R);z.poly([[-8,-2],[-4,-3],[1,-3],[5,-2],[5,3],[1,4],[-4,4],[-8,3]],M);z.line(-7,-2,-4,-3,H);z.line(-4,-3,1,-3,H);z.line(-4,3,1,3,D);
  z.poly([[-9,-1],[-4,-2],[1,-2],[7,-1],[7,2],[1,3],[-4,3],[-9,2]],W);z.line(-7,-1,5,-1,V);z.line(-5,2,3,2,X);
  // Schultern: laufen schräg aus dem Griff heraus, die Holzschale endet im Bogen
  z.poly([[4,-3],[9,-7],[13,-7],[16,-4],[16,5],[13,8],[9,8],[4,4]],R);z.poly([[5,-2],[9,-6],[13,-6],[15,-4],[15,5],[13,7],[9,7],[5,3]],M);z.line(5,-3,9,-6,H);z.line(9,-6,12,-6,H);z.line(9,6,12,6,D);
  z.poly([[4,-1],[9,-5],[11,-5],[12,-3],[10,-1],[10,2],[12,4],[11,6],[9,6],[4,2]],W);z.line(6,-2,9,-5,V);z.pix(9,5,X);z.pix(8,4,X);
  // Klinge: gerade, gleich breit, erst ganz vorn spitz
  z.poly([[14,-3],[34,-3],[37,-2],[40,0],[40,1],[37,3],[34,4],[14,4]],R);z.poly([[13,-2],[34,-2],[37,-1],[39,0],[39,1],[37,2],[34,3],[13,3]],M);z.pix(39,0,L);
  z.line(15,-2,33,-2,H);z.line(34,-2,37,-1,H);z.line(15,2,33,2,D);z.line(34,2,36,2,D);
  // Mittelrippe zwischen zwei Rillen
  z.line(12,-1,33,-1,D);z.line(12,0,38,0,H);z.line(12,1,33,1,'#8d6433');
  // neun Niete: zwei je Schulter, vier im Griff, einer im Knauf
  for(const [x,y] of [[8,-4],[11,-5],[8,4],[11,5],[-6,0],[-3,0],[0,0],[3,0],[-9,0]])z.pix(x,y,N)}
});
