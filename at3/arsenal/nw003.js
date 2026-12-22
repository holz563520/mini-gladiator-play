// NW003 Pugio (Dolch 1). Vorbild: Dolch der Legionäre, 1. Jh.: breites Blatt mit Taille und erhabener Mittelrippe, gerades Querstück mit Nieten, runde Scheibe mitten im Griff, runder Knauf.
AT3ARSENALBILD.neu('nw003',{
 satz:'Standard issue. Popular with senators, briefly.',
 spitze:28,
 flaechen:[[10,-5,18,11]],
 male(z,q){const R='#2a2826',M='#9aa6a8',H='#e6efec',D='#5f6c70',B='#a07038',G='#dcae68',T='#64431f';
  // Griff: schmal, mit der Scheibe in der Mitte
  z.rect(-9,-2,16,5,R);z.rect(-9,-1,16,3,B);z.line(-9,-1,6,-1,G);z.line(-9,1,6,1,T);
  z.poly([[-1,-4],[2,-4],[4,-2],[4,3],[2,5],[-1,5],[-3,3],[-3,-2]],R);z.rect(-1,-3,3,7,B);z.rect(-2,-2,5,5,B);z.line(-1,-3,1,-3,G);z.pix(0,0,T);
  // Knauf: runde Scheibe mit Niet
  z.poly([[-12,-4],[-9,-4],[-7,-2],[-7,3],[-9,5],[-12,5],[-14,3],[-14,-2]],R);z.rect(-12,-3,3,7,B);z.rect(-13,-2,5,5,B);z.line(-12,-3,-10,-3,G);z.pix(-13,-2,G);z.pix(-11,0,T);z.line(-11,3,-10,3,T);
  // Querstück: breit, flach, zwei Nieten
  z.rect(6,-5,4,11,R);z.rect(7,-4,2,9,B);z.rect(7,-4,1,9,G);z.pix(8,-3,H);z.pix(8,3,H);
  // Blatt: breite Schultern, Taille, Bauch, lange Spitze
  z.poly([[10,-5],[12,-5],[14,-3],[16,-3],[18,-5],[21,-4],[25,-2],[28,0],[28,1],[25,3],[21,5],[18,6],[16,4],[14,4],[12,6],[10,6]],R);
  z.poly([[10,-4],[12,-4],[14,-2],[16,-2],[18,-4],[20,-4],[25,-1],[27,0],[27,1],[25,2],[20,5],[18,5],[16,3],[14,3],[12,5],[10,5]],M);
  z.line(10,-4,11,-4,H);z.line(12,-3,13,-2,H);z.line(14,-2,15,-2,H);z.line(16,-3,18,-4,H);z.line(18,-4,20,-4,H);z.line(21,-3,25,-1,H);
  z.line(10,4,11,4,D);z.line(12,3,13,2,D);z.line(14,2,15,2,D);z.line(16,3,18,4,D);z.line(18,4,20,4,D);z.line(21,3,24,1,D);
  // Mittelrippe, darunter ihr Schatten
  z.line(10,1,22,1,D);z.line(10,0,27,0,H)}
});
