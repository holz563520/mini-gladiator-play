// NW006 Seax (Dolch 2). Vorbild: Hiebmesser der Sachsen mit gebrochenem Rücken, 10. Jh. (Fund aus der Themse, London): gerade Schneide, Rücken wird nach vorn breiter und knickt dann hart zur Spitze ab, Hohlkehle, Bänder aus Kupfer- und Silberdraht, langer Griff aus Holz ohne Parierstange.
AT3ARSENALBILD.neu('nw006',{
 satz:'A kitchen knife with ambitions.',
 spitze:31,
 flaechen:[[7,-6,24,9]],
 male(z,q){const R='#1f2324',M='#8c999c',H='#eef4f4',D='#566468',K='#d08a4c',W='#7a4a2a',WH='#b87c48',WD='#4a2a18',B='#e3d6b4',BD='#a7946a';
  // Griff: sehr lang und schmal, ohne Parierstange, das Ende schräg geschnitten
  z.poly([[-22,-3],[-17,-3],[-15,-2],[5,-2],[5,3],[-13,3],[-16,5],[-20,5]],R);
  z.poly([[-21,-2],[-17,-2],[-15,-1],[4,-1],[4,2],[-14,2],[-16,4],[-19,4]],W);
  z.line(-20,-2,-17,-2,WH);z.line(-15,-1,3,-1,WH);z.line(-18,3,-16,3,WD);z.line(-14,1,3,1,WD);
  for(const x of [-12,-10,-8])z.rect(x,-1,1,3,WD);
  // Knochen: Kappe hinten, schmale Zwinge vorn
  z.poly([[-21,-2],[-18,-2],[-16,4],[-19,4]],B);z.line(-18,-1,-17,3,BD);z.rect(4,-3,3,6,R);z.rect(5,-2,1,5,B);z.pix(5,2,BD);
  // Klinge: Rücken läuft gerade und wird breiter, knickt hart ab und fällt schnurgerade zur Spitze
  z.poly([[7,-4],[15,-4],[15,-5],[21,-5],[21,-6],[24,-6],[27,-3],[31,0],[31,1],[28,3],[7,3]],R);
  z.rect(7,-3,8,5,M);z.rect(15,-4,6,6,M);z.poly([[21,-5],[24,-5],[26,-2],[30,0],[30,1],[27,2],[21,2]],M);
  z.rect(7,-3,8,1,D);z.rect(15,-4,6,1,D);z.rect(21,-5,3,1,D);
  z.line(23,-5,25,-3,H);z.line(25,-2,28,-1,H);z.line(23,-3,25,-1,'#b9c4c5');z.rect(7,0,19,1,'#b9c4c5');
  // Hohlkehle und Drahtband aus Kupfer und Silber
  z.rect(8,-2,14,1,D);for(let x=8;x<22;x+=3){z.rect(x,-1,2,1,K);z.pix(x+2,-1,'#f4e2c0')}
  // gerade Schneide
  z.rect(7,1,20,1,H);z.pix(27,0,H);z.pix(28,0,H);z.pix(29,0,H)}
});
