// NW023 Xiphos (Kurzschwert 1). Vorbild: Hoplitenschwert, 6.–5. Jh. v. Chr.: Eisenklinge als Blatt, schmale Taille am Heft und der Bauch weit vorn, kurzes Querstück, ovaler Holzgriff mit Stiften, flacher Scheibenknauf.
AT3ARSENALBILD.neu('nw023',{
 satz:'For when the spear breaks. The spear always breaks.',
 spitze:38,
 flaechen:[[14,-5,24,11]],
 male(z,q){const R='#26272a',M='#a3aeb0',H='#eaf2ef',D='#647176',B='#b5853c',G='#eec471',T='#73501f',W='#7b4a2a',V='#a86c40',X='#4e2d1a';
  // Knauf: flache Bronzescheibe hochkant
  z.rect(-12,-4,4,9,R);z.rect(-11,-3,2,7,B);z.line(-11,-3,-11,3,G);
  // Griff: Holz, in der Mitte bauchig, drei Stifte
  z.poly([[-8,-2],[-4,-3],[2,-3],[7,-2],[7,3],[2,4],[-4,4],[-8,3]],R);z.poly([[-8,-1],[-4,-2],[2,-2],[7,-1],[7,2],[2,3],[-4,3],[-8,2]],W);z.line(-7,-1,6,-1,V);z.line(-4,2,2,2,X);
  for(const x of [-6,0,5])z.pix(x,0,G);
  // Querstück: vorn breiter als hinten, Bronze
  z.poly([[6,-3],[8,-6],[12,-6],[12,7],[8,7],[6,4]],R);z.poly([[7,-3],[9,-5],[11,-5],[11,6],[9,6],[7,4]],B);z.line(8,-4,8,4,G);z.line(10,-5,10,5,T);
  // Blatt: Schultern, enge Taille, Bauch weit vorn, Spitze
  z.poly([[12,-4],[14,-3],[17,-2],[20,-2],[24,-4],[27,-5],[30,-5],[33,-4],[36,-1],[38,0],[38,1],[36,2],[33,5],[30,6],[27,6],[24,5],[20,3],[17,3],[14,4],[12,5]],R);
  z.poly([[12,-3],[14,-2],[17,-1],[20,-1],[24,-3],[27,-4],[30,-4],[33,-3],[36,0],[37,0],[37,1],[36,1],[33,4],[30,5],[27,5],[24,4],[20,2],[17,2],[14,3],[12,4]],M);
  z.line(12,-3,14,-2,H);z.line(15,-1,20,-1,H);z.line(21,-2,26,-4,H);z.line(27,-4,30,-4,H);z.line(31,-4,36,0,H);
  z.line(12,3,14,2,D);z.line(21,2,26,4,D);z.line(27,4,30,4,D);z.line(31,4,35,1,D);
  // Grat
  z.line(13,0,37,0,H);z.line(15,1,33,1,D)}
});
